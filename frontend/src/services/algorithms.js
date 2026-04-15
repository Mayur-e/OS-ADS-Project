// ─────────────────────────────────────────
//  Shared Graph Utilities
// ─────────────────────────────────────────
function buildAdjList(edges) {
  const adj = {}
  edges.forEach(e => {
    if (!adj[e.source]) adj[e.source] = []
    adj[e.source].push({ target: e.target, weight: e.weight, edgeId: e.id })
  })
  return adj
}

function makeStep(base) {
  return {
    highlightNodes: [], highlightEdges: [],
    cycleNodes: [], cycleEdges: [],
    pathNodes:  [], pathEdges:  [],
    mstEdges:   [], rejectedEdges: [],
    grayNodes:  [], blackNodes:  [], visitedNodes: [],
    distanceTable: null, orderSoFar: [],
    isError: false, isFinal: false,
    ...base,
  }
}

// ─────────────────────────────────────────
//  ALGORITHM 1: DEADLOCK DETECTION
// ─────────────────────────────────────────
export function detectDeadlock(nodeMap, edges) {
  const steps = []
  const adj = buildAdjList(edges)
  const color = {}   // 0=white, 1=gray, 2=black
  const parent = {}
  let cycle = []
  let deadlockFound = false
  let cycleEdges = []

  Object.keys(nodeMap).forEach(n => { color[n] = 0 })

  steps.push(makeStep({
    id: 0,
    message: '🚀 Starting DFS Cycle Detection — all nodes marked WHITE (unvisited)',
  }))

  function reconstructCycle(from, to) {
    const path = [to]
    let cur = from
    while (cur !== to && cur !== undefined) {
      path.push(cur)
      cur = parent[cur]
    }
    if (cur === to) path.push(to)
    path.reverse()
    return path
  }

  function dfs(node) {
    color[node] = 1
    steps.push(makeStep({
      id: steps.length,
      message: `🔍 Visiting ${nodeMap[node] || node} → marking GRAY (in recursion stack)`,
      grayNodes:    Object.keys(color).filter(n => color[n] === 1),
      blackNodes:   Object.keys(color).filter(n => color[n] === 2),
      highlightNodes: [node],
    }))

    for (const { target, edgeId } of (adj[node] || [])) {
      if (color[target] === 1) {
        // Back edge = cycle
        const found = reconstructCycle(node, target)
        const foundEdges = []
        for (let i = 0; i < found.length - 1; i++) {
          const e = edges.find(e => e.source === found[i] && e.target === found[i+1])
          if (e) foundEdges.push(e.id)
        }
        deadlockFound = true
        cycle = found
        cycleEdges = foundEdges
        steps.push(makeStep({
          id: steps.length,
          message: `🔴 BACK EDGE: ${nodeMap[node]} → ${nodeMap[target]}! DEADLOCK! Cycle: ${found.map(n => nodeMap[n] || n).join(' → ')}`,
          cycleNodes: found,
          cycleEdges: foundEdges,
          highlightNodes: found,
          isFinal: true,
        }))
        return true
      }
      if (color[target] === 0) {
        parent[target] = node
        steps.push(makeStep({
          id: steps.length,
          message: `➡️ Exploring edge ${nodeMap[node] || node} → ${nodeMap[target] || target}`,
          grayNodes:     Object.keys(color).filter(n => color[n] === 1),
          blackNodes:    Object.keys(color).filter(n => color[n] === 2),
          highlightNodes: [node, target],
          highlightEdges: [edgeId],
        }))
        if (dfs(target)) return true
      }
    }

    color[node] = 2
    steps.push(makeStep({
      id: steps.length,
      message: `✅ ${nodeMap[node] || node} fully explored → marking BLACK (done)`,
      grayNodes:  Object.keys(color).filter(n => color[n] === 1),
      blackNodes: Object.keys(color).filter(n => color[n] === 2),
      highlightNodes: [node],
    }))
    return false
  }

  for (const node of Object.keys(nodeMap)) {
    if (color[node] === 0) {
      if (dfs(node)) break
    }
  }

  if (!deadlockFound) {
    steps.push(makeStep({
      id: steps.length,
      message: '✅ DFS complete — no back edges. System is SAFE!',
      blackNodes: Object.keys(nodeMap),
      isFinal: true,
    }))
  }

  return {
    result: {
      deadlock: deadlockFound,
      cycle,
      explanation: deadlockFound
        ? `Deadlock detected! Cycle: ${cycle.map(n => nodeMap[n] || n).join(' → ')}`
        : 'No deadlock detected. System is in a safe state.',
    },
    steps,
    highlights: deadlockFound
      ? { cycleNodes: cycle, cycleEdges }
      : { cycleNodes: [], cycleEdges: [] },
  }
}

// ─────────────────────────────────────────
//  ALGORITHM 2: DIJKSTRA'S SHORTEST PATH
// ─────────────────────────────────────────
export function runDijkstra(nodeMap, edges, srcId) {
  const steps = []
  const adj = buildAdjList(edges)
  const dist = {}
  const parent = {}
  const visited = {}

  Object.keys(nodeMap).forEach(n => {
    dist[n] = Infinity; parent[n] = null; visited[n] = false
  })
  dist[srcId] = 0

  steps.push(makeStep({
    id: 0,
    message: `🚀 Dijkstra from ${nodeMap[srcId] || srcId} — dist[src]=0, all others=∞`,
    highlightNodes: [srcId],
    pathNodes: [srcId],
    distanceTable: { ...dist },
  }))

  const nodeCount = Object.keys(nodeMap).length
  for (let iter = 0; iter < nodeCount; iter++) {
    // Find min-dist unvisited
    let u = null, minD = Infinity
    Object.keys(nodeMap).forEach(n => {
      if (!visited[n] && dist[n] < minD) { minD = dist[n]; u = n }
    })
    if (!u || dist[u] === Infinity) break

    visited[u] = true
    steps.push(makeStep({
      id: steps.length,
      message: `📌 Extract min: ${nodeMap[u] || u} (dist=${dist[u]}) — processing neighbors`,
      highlightNodes: [u],
      pathNodes: Object.keys(dist).filter(n => dist[n] !== Infinity),
      distanceTable: { ...dist },
    }))

    for (const { target, weight, edgeId } of (adj[u] || [])) {
      if (!visited[target]) {
        const nd = dist[u] + weight
        if (nd < dist[target]) {
          dist[target] = nd
          parent[target] = u
          steps.push(makeStep({
            id: steps.length,
            message: `✨ Relaxed ${nodeMap[u]} → ${nodeMap[target] || target}: new dist = ${dist[u]} + ${weight} = ${nd}`,
            highlightNodes: [u, target],
            highlightEdges: [edgeId],
            pathNodes: Object.keys(dist).filter(n => dist[n] !== Infinity),
            distanceTable: { ...dist },
          }))
        }
      }
    }
  }

  // Build path edge highlights
  const pathEdgeIds = []
  Object.keys(parent).forEach(n => {
    if (parent[n]) {
      const e = edges.find(e => e.source === parent[n] && e.target === n)
      if (e) pathEdgeIds.push(e.id)
    }
  })
  const reachable = Object.keys(dist).filter(n => dist[n] !== Infinity)

  steps.push(makeStep({
    id: steps.length,
    message: `🏁 Done! Shortest paths from ${nodeMap[srcId] || srcId} computed for ${reachable.length} nodes.`,
    pathNodes: reachable,
    pathEdges: pathEdgeIds,
    distanceTable: { ...dist },
    isFinal: true,
  }))

  return {
    result: {
      distances: Object.entries(dist).map(([node, distance]) => ({
        node, label: nodeMap[node] || node,
        distance: distance === Infinity ? -1 : distance,
      })),
    },
    steps,
    highlights: { pathNodes: reachable, pathEdges: pathEdgeIds },
  }
}

// ─────────────────────────────────────────
//  ALGORITHM 3: KRUSKAL'S MST
// ─────────────────────────────────────────
export function runKruskal(nodeMap, edges) {
  const steps = []
  const dsuParent = {}

  Object.keys(nodeMap).forEach(n => { dsuParent[n] = n })

  function find(x) {
    if (dsuParent[x] !== x) dsuParent[x] = find(dsuParent[x])
    return dsuParent[x]
  }
  function unite(x, y) { dsuParent[find(x)] = find(y) }

  const sorted = [...edges].sort((a, b) => a.weight - b.weight)
  const mstEdgeIds = []
  let totalCost = 0

  steps.push(makeStep({
    id: 0,
    message: `🚀 Kruskal — sorted ${sorted.length} edges: ${sorted.map(e => `${nodeMap[e.source]||e.source}→${nodeMap[e.target]||e.target}(${e.weight})`).join(', ')}`,
  }))

  for (const edge of sorted) {
    const ru = find(edge.source), rv = find(edge.target)
    if (ru !== rv) {
      unite(edge.source, edge.target)
      mstEdgeIds.push(edge.id)
      totalCost += edge.weight
      steps.push(makeStep({
        id: steps.length,
        message: `✅ Added: ${nodeMap[edge.source]||edge.source} — ${nodeMap[edge.target]||edge.target} (w=${edge.weight}) → MST cost=${totalCost}`,
        highlightEdges: [edge.id],
        mstEdges: [...mstEdgeIds],
      }))
    } else {
      steps.push(makeStep({
        id: steps.length,
        message: `🚫 Skipped: ${nodeMap[edge.source]||edge.source} — ${nodeMap[edge.target]||edge.target} (w=${edge.weight}) — same component`,
        highlightEdges: [edge.id],
        rejectedEdges:  [edge.id],
        mstEdges: [...mstEdgeIds],
      }))
    }
  }

  steps.push(makeStep({
    id: steps.length,
    message: `🏁 MST complete! ${mstEdgeIds.length} edges, total cost = ${totalCost}`,
    mstEdges: [...mstEdgeIds],
    highlightEdges: [...mstEdgeIds],
    isFinal: true,
  }))

  const mstEdgeObjects = mstEdgeIds.map(id => {
    const e = edges.find(x => x.id === id)
    return e ? { u: e.source, v: e.target, labelU: nodeMap[e.source]||e.source, labelV: nodeMap[e.target]||e.target, weight: e.weight } : null
  }).filter(Boolean)

  return {
    result: { totalCost, edges: mstEdgeObjects },
    steps,
    highlights: { mstEdges: mstEdgeIds },
  }
}

// ─────────────────────────────────────────
//  ALGORITHM 4: TOPOLOGICAL SORT
// ─────────────────────────────────────────
export function runTopoSort(nodeMap, edges) {
  const steps = []
  const adj = buildAdjList(edges)
  const visited = {}
  const order = []
  let hasCycle = false

  Object.keys(nodeMap).forEach(n => { visited[n] = 0 })

  steps.push(makeStep({
    id: 0,
    message: '🚀 Topological Sort — DFS post-order traversal on all nodes',
  }))

  function dfs(node) {
    if (hasCycle) return
    visited[node] = 1  // gray
    steps.push(makeStep({
      id: steps.length,
      message: `🔍 DFS entering ${nodeMap[node] || node}`,
      grayNodes:    Object.keys(visited).filter(n => visited[n] === 1),
      blackNodes:   Object.keys(visited).filter(n => visited[n] === 2),
      highlightNodes: [node],
      orderSoFar: [...order],
    }))

    for (const { target } of (adj[node] || [])) {
      if (visited[target] === 1) {
        hasCycle = true
        steps.push(makeStep({
          id: steps.length,
          message: `⚠️ Back edge to ${nodeMap[target]||target}! Cycle detected — cannot sort!`,
          isError: true, isFinal: true,
          cycleNodes: [node, target],
        }))
        return
      }
      if (visited[target] === 0) dfs(target)
    }

    visited[node] = 2  // black
    order.unshift(node)
    steps.push(makeStep({
      id: steps.length,
      message: `✅ ${nodeMap[node] || node} done → prepended to order. Current: ${order.map(n => nodeMap[n]||n).join(' → ')}`,
      blackNodes:   Object.keys(visited).filter(n => visited[n] === 2),
      highlightNodes: [node],
      orderSoFar: [...order],
    }))
  }

  for (const node of Object.keys(nodeMap)) {
    if (visited[node] === 0) dfs(node)
    if (hasCycle) break
  }

  if (!hasCycle) {
    steps.push(makeStep({
      id: steps.length,
      message: `🏁 Done! Safe execution order: ${order.map(n => nodeMap[n]||n).join(' → ')}`,
      blackNodes: Object.keys(nodeMap),
      pathNodes: order,
      orderSoFar: [...order],
      isFinal: true,
    }))
  }

  return {
    result: hasCycle
      ? { order: [] }
      : { order: order.map(n => ({ node: n, label: nodeMap[n] || n })) },
    steps,
    highlights: { pathNodes: hasCycle ? [] : order },
  }
}
