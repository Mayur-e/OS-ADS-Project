import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useApp } from '../context/AppContext'
import { useToast } from '../hooks/useToast.jsx'

function buildTree(processes) {
  const root = processes[1]
  if (!root) return null

  function buildNode(id) {
    const p = processes[id]
    if (!p) return null
    const children = Object.values(processes)
      .filter(c => c.parentId === id)
      .map(c => buildNode(c.id))
      .filter(Boolean)
    return { id: p.id, name: p.name, priority: p.priority, children }
  }
  return buildNode(1)
}

export default function ProcessTreeView() {
  const { state, selectNode } = useApp()
  const toast = useToast()
  const svgRef = useRef(null)
  const [collapsed, setCollapsed] = useState({})
  const { processes, algoState } = state

  const highlights = algoState.highlights || {}
  const grayNodes  = highlights.grayNodes  || []
  const blackNodes = highlights.blackNodes || []
  const pathNodes  = highlights.pathNodes  || []
  const cycleNodes = highlights.cycleNodes || []

  useEffect(() => {
    const rawData = buildTree(processes)
    if (!rawData || !svgRef.current) return

    // Apply collapsed state
    function applyCollapsed(node) {
      if (collapsed[node.id]) {
        return { ...node, _children: node.children, children: [] }
      }
      return { ...node, children: (node.children || []).map(applyCollapsed) }
    }
    const treeData = applyCollapsed(rawData)

    const container = svgRef.current.parentElement
    const W = container.clientWidth  || 600
    const H = 400
    const margin = { top: 30, right: 20, bottom: 20, left: 20 }
    const iW = W - margin.left - margin.right
    const iH = H - margin.top  - margin.bottom

    d3.select(svgRef.current).selectAll('*').remove()

    const svg = d3.select(svgRef.current)
      .attr('width', W).attr('height', H)
      .append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    const root = d3.hierarchy(treeData)
    const layout = d3.tree().size([iW, iH - 20])
    layout(root)

    // ── Edges ──────────────────────────────────────────────
    svg.selectAll('.link')
       .data(root.links()).enter()
       .append('path').attr('class','link')
       .attr('d', d3.linkVertical().x(d => d.x).y(d => d.y))
       .attr('fill','none')
       .attr('stroke', d => {
         const src = `p${d.source.data.id}`, tgt = `p${d.target.data.id}`
         if (cycleNodes.includes(src) && cycleNodes.includes(tgt)) return '#ef4444'
         if (pathNodes.includes(tgt))  return '#10b981'
         return '#334155'
       })
       .attr('stroke-width', d => {
         const tgt = `p${d.target.data.id}`
         if (cycleNodes.includes(tgt) || pathNodes.includes(tgt)) return 2.5
         return 1.5
       })
       .attr('stroke-dasharray', '6,4')
       .attr('stroke-linecap', 'round')

    // ── Nodes ──────────────────────────────────────────────
    const node = svg.selectAll('.node')
      .data(root.descendants()).enter()
      .append('g').attr('class','node')
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('cursor','pointer')
      .on('click', (event, d) => {
        selectNode(`p${d.data.id}`)
        event.stopPropagation()
      })
      .on('contextmenu', (event, d) => {
        event.preventDefault()
        setCollapsed(prev => ({ ...prev, [d.data.id]: !prev[d.data.id] }))
        toast.info(collapsed[d.data.id] ? `Expanded P${d.data.id}` : `Collapsed P${d.data.id}`)
      })

    // Glow filter
    const defs = d3.select(svgRef.current).append('defs')
    const filter = defs.append('filter').attr('id','node-glow').attr('x','-60%').attr('y','-60%').attr('width','220%').attr('height','220%')
    filter.append('feGaussianBlur').attr('in','SourceGraphic').attr('stdDeviation','4').attr('result','blur')
    const merge = filter.append('feMerge')
    merge.append('feMergeNode').attr('in','blur')
    merge.append('feMergeNode').attr('in','SourceSourceGraphic')

    const nodeId = d => `p${d.data.id}`

    // Circle
    node.append('circle')
      .attr('r', d => d.data.id === 1 ? 22 : 17)
      .attr('fill', d => {
        const nid = nodeId(d)
        if (cycleNodes.includes(nid)) return '#ef4444'
        if (grayNodes.includes(nid))  return '#9ca3af'
        if (blackNodes.includes(nid)) return '#374151'
        if (pathNodes.includes(nid))  return '#10b981'
        if (d.data.id === 1)          return '#f59e0b'
        return '#4f46e5'
      })
      .attr('stroke', d => {
        const nid = nodeId(d)
        if (cycleNodes.includes(nid)) return '#fca5a5'
        if (d.data.id === 1)          return '#fbbf24'
        return '#818cf8'
      })
      .attr('stroke-width', d => d.data.id === 1 ? 3 : 1.5)
      .attr('filter', d => d.data.id === 1 || cycleNodes.includes(nodeId(d)) ? 'url(#node-glow)' : null)

    // ID label inside
    node.append('text')
      .attr('text-anchor','middle').attr('dy','0.35em')
      .attr('font-size', d => d.data.id === 1 ? '11px' : '9px')
      .attr('font-weight','bold')
      .attr('fill','white')
      .attr('font-family','Inter, sans-serif')
      .text(d => `P${d.data.id}`)

    // Name label below
    node.append('text')
      .attr('text-anchor','middle').attr('dy', d => d.data.id === 1 ? '38px' : '33px')
      .attr('font-size','9px')
      .attr('fill','#94a3b8')
      .attr('font-family','Inter, sans-serif')
      .text(d => d.data.name)

    // Collapse indicator
    node.filter(d => (d.data._children || []).length > 0)
      .append('text')
      .attr('text-anchor','middle').attr('dy', d => d.data.id === 1 ? '54px' : '46px')
      .attr('font-size','8px')
      .attr('fill','#6b7280')
      .text(d => `[+${(d.data._children || []).length}]`)

  }, [processes, collapsed, grayNodes, blackNodes, pathNodes, cycleNodes])

  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="card-title">🌳 Process Tree Hierarchy</div>
        <div className="flex items-center gap-3 text-xs text-gray-600">
          <span className="hidden sm:inline">👆 Click = details</span>
          <span className="hidden sm:inline">🖱️ Right-click = collapse</span>
          <span className="text-[10px] text-gray-700">D3.js · {Object.keys(processes).length} nodes</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500"></span>Root</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500"></span>Process</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500"></span>Cycle</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>Path</span>
        <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-gray-500"></span>DFS Gray</span>
      </div>

      <div className="w-full overflow-x-auto rounded-lg border border-gray-800 bg-gray-950/50">
        <svg ref={svgRef} className="w-full" style={{minHeight: '400px'}} />
      </div>

      <div className="text-center text-xs text-gray-600 mt-3 leading-relaxed">
        {Object.keys(processes).length} processes · 
        Right-click any node to collapse/expand subtree · 
        Click for node details
      </div>
    </div>
  )
}
