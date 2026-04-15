import { createContext, useContext, useReducer, useCallback } from 'react'

// ─────────────────────────────────────────
//  Scenario Presets
// ─────────────────────────────────────────
const SAFE_STATE = {
  nextPid: 8, nextRid: 4,
  processes: {
    1: { id: 1, name: 'init',   priority: 10, parentId: null },
    2: { id: 2, name: 'bash',   priority: 5,  parentId: 1 },
    3: { id: 3, name: 'chrome', priority: 6,  parentId: 1 },
    4: { id: 4, name: 'vim',    priority: 3,  parentId: 2 },
    5: { id: 5, name: 'gcc',    priority: 4,  parentId: 2 },
    6: { id: 6, name: 'render', priority: 6,  parentId: 3 },
    7: { id: 7, name: 'gpu',    priority: 5,  parentId: 6 },
  },
  resources: {
    1: { id: 1, name: 'CPU' },
    2: { id: 2, name: 'RAM' },
    3: { id: 3, name: 'Disk' },
  },
  edges: [
    { id: 'e1',  source: 'p4', target: 'r1', weight: 2, edgeType: 'request' },
    { id: 'e2',  source: 'r1', target: 'p5', weight: 3, edgeType: 'assign'  },
    { id: 'e3',  source: 'p6', target: 'r2', weight: 1, edgeType: 'request' },
    { id: 'e4',  source: 'r3', target: 'p7', weight: 4, edgeType: 'assign'  },
    { id: 'e5',  source: 'p1', target: 'p2', weight: 1, edgeType: 'weighted' },
    { id: 'e6',  source: 'p1', target: 'p3', weight: 2, edgeType: 'weighted' },
    { id: 'e7',  source: 'p2', target: 'p4', weight: 3, edgeType: 'weighted' },
    { id: 'e8',  source: 'p2', target: 'p5', weight: 2, edgeType: 'weighted' },
    { id: 'e9',  source: 'p3', target: 'p6', weight: 4, edgeType: 'weighted' },
    { id: 'e10', source: 'p6', target: 'p7', weight: 1, edgeType: 'weighted' },
  ],
}

const DEADLOCK_STATE = {
  nextPid: 6, nextRid: 4,
  processes: {
    1: { id: 1, name: 'init', priority: 10, parentId: null },
    2: { id: 2, name: 'P2',   priority: 5,  parentId: 1 },
    3: { id: 3, name: 'P3',   priority: 5,  parentId: 1 },
    4: { id: 4, name: 'P4',   priority: 5,  parentId: 1 },
    5: { id: 5, name: 'P5',   priority: 5,  parentId: 1 },
  },
  resources: {
    1: { id: 1, name: 'R1' },
    2: { id: 2, name: 'R2' },
    3: { id: 3, name: 'R3' },
  },
  edges: [
    // ═══ DEADLOCK CYCLE: P2→R1→P3→R2→P2 ═══
    { id: 'e1', source: 'p2', target: 'r1', weight: 1, edgeType: 'request' },
    { id: 'e2', source: 'r1', target: 'p3', weight: 1, edgeType: 'assign'  },
    { id: 'e3', source: 'p3', target: 'r2', weight: 1, edgeType: 'request' },
    { id: 'e4', source: 'r2', target: 'p2', weight: 1, edgeType: 'assign'  },
    // ═══ SAFE EDGES (no cycle back) ═══
    { id: 'e5', source: 'p4', target: 'r1', weight: 2, edgeType: 'weighted' },
    { id: 'e6', source: 'p5', target: 'r3', weight: 1, edgeType: 'request' },
    { id: 'e7', source: 'r3', target: 'p4', weight: 1, edgeType: 'assign'  },
  ],
}

const COMPLEX_STATE = {
  nextPid: 7, nextRid: 5,
  processes: {
    1: { id: 1, name: 'init',    priority: 10, parentId: null },
    2: { id: 2, name: 'sched',   priority: 9,  parentId: 1 },
    3: { id: 3, name: 'net',     priority: 7,  parentId: 1 },
    4: { id: 4, name: 'worker1', priority: 5,  parentId: 2 },
    5: { id: 5, name: 'worker2', priority: 5,  parentId: 2 },
    6: { id: 6, name: 'proxy',   priority: 6,  parentId: 3 },
  },
  resources: {
    1: { id: 1, name: 'CPU0' },
    2: { id: 2, name: 'CPU1' },
    3: { id: 3, name: 'NIC'  },
    4: { id: 4, name: 'Disk' },
  },
  edges: [
    { id: 'e1',  source: 'p4',  target: 'r1',  weight: 1, edgeType: 'request' },
    { id: 'e2',  source: 'r1',  target: 'p5',  weight: 2, edgeType: 'assign'  },
    { id: 'e3',  source: 'p5',  target: 'r2',  weight: 2, edgeType: 'request' },
    { id: 'e4',  source: 'r2',  target: 'p4',  weight: 1, edgeType: 'assign'  }, // no cycle here (p4 doesn't request r2)
    { id: 'e5',  source: 'p6',  target: 'r3',  weight: 3, edgeType: 'request' },
    { id: 'e6',  source: 'r4',  target: 'p6',  weight: 1, edgeType: 'assign'  },
    { id: 'e7',  source: 'p1',  target: 'p2',  weight: 1, edgeType: 'weighted' },
    { id: 'e8',  source: 'p1',  target: 'p3',  weight: 3, edgeType: 'weighted' },
    { id: 'e9',  source: 'p2',  target: 'p4',  weight: 2, edgeType: 'weighted' },
    { id: 'e10', source: 'p2',  target: 'p5',  weight: 4, edgeType: 'weighted' },
    { id: 'e11', source: 'p3',  target: 'p6',  weight: 2, edgeType: 'weighted' },
    { id: 'e12', source: 'p4',  target: 'p6',  weight: 5, edgeType: 'weighted' },
    { id: 'e13', source: 'p5',  target: 'p6',  weight: 1, edgeType: 'weighted' },
  ],
}

// ─────────────────────────────────────────
//  Initial State
// ─────────────────────────────────────────
const initialState = {
  ...SAFE_STATE,
  scenario: 'safe',
  algoState: {
    type: null,
    running: false,
    currentStep: 0,
    steps: [],
    result: null,
    highlights: { cycleNodes:[], cycleEdges:[], pathNodes:[], pathEdges:[], mstEdges:[], grayNodes:[], blackNodes:[], visitedNodes:[] },
  },
  simMode: false,
  selectedNode: null,
}

// ─────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────
function getAllDescendants(processes, id) {
  const result = []
  const q = [id]
  while (q.length) {
    const cur = q.shift()
    Object.values(processes).forEach(p => {
      if (p.parentId === cur) { result.push(p.id); q.push(p.id) }
    })
  }
  return result
}

function edgeIdFor(s, t) {
  return `e-${s}-${t}-${Date.now()}-${Math.random().toString(36).slice(2,6)}`
}

// ─────────────────────────────────────────
//  Reducer
// ─────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case 'ADD_PROCESS': {
      const { parentId, name, priority } = action.payload
      const id = state.nextPid
      if (!state.processes[parentId]) return state
      return {
        ...state,
        nextPid: id + 1,
        processes: { ...state.processes, [id]: { id, name, priority, parentId } },
      }
    }

    case 'REMOVE_PROCESS': {
      const { id } = action.payload
      if (id === 1) return state  // protect root
      const toRemove = [id, ...getAllDescendants(state.processes, id)]
      const toRemoveSet = new Set(toRemove.map(i => `p${i}`))
      const processes = { ...state.processes }
      toRemove.forEach(i => delete processes[i])
      const edges = state.edges.filter(e => !toRemoveSet.has(e.source) && !toRemoveSet.has(e.target))
      return { ...state, processes, edges }
    }

    case 'ADD_RESOURCE': {
      const { name } = action.payload
      const id = state.nextRid
      return {
        ...state,
        nextRid: id + 1,
        resources: { ...state.resources, [id]: { id, name } },
      }
    }

    case 'REMOVE_RESOURCE': {
      const { id } = action.payload
      const nodeId = `r${id}`
      const resources = { ...state.resources }
      delete resources[id]
      const edges = state.edges.filter(e => e.source !== nodeId && e.target !== nodeId)
      return { ...state, resources, edges }
    }

    case 'ADD_EDGE': {
      const { source, target, weight, edgeType } = action.payload
      // Prevent duplicate
      const exists = state.edges.some(e => e.source === source && e.target === target)
      if (exists) return state
      const newEdge = { id: edgeIdFor(source, target), source, target, weight: Number(weight) || 1, edgeType }
      return { ...state, edges: [...state.edges, newEdge] }
    }

    case 'REMOVE_EDGE': {
      return { ...state, edges: state.edges.filter(e => e.id !== action.payload.id) }
    }

    case 'SET_ALGO_RESULT': {
      const { type, result, steps, highlights } = action.payload
      return {
        ...state,
        algoState: {
          type,
          running: false,
          currentStep: 0,
          steps: steps || [],
          result,
          highlights: highlights || initialState.algoState.highlights,
        }
      }
    }

    case 'SET_ALGO_STEP': {
      const step = action.payload
      return {
        ...state,
        algoState: {
          ...state.algoState,
          currentStep: step,
          highlights: {
            cycleNodes:   state.algoState.steps[step]?.cycleNodes   || [],
            cycleEdges:   state.algoState.steps[step]?.cycleEdges   || [],
            pathNodes:    state.algoState.steps[step]?.pathNodes    || [],
            pathEdges:    state.algoState.steps[step]?.pathEdges    || [],
            mstEdges:     state.algoState.steps[step]?.mstEdges     || [],
            rejectedEdges:state.algoState.steps[step]?.rejectedEdges|| [],
            grayNodes:    state.algoState.steps[step]?.grayNodes    || [],
            blackNodes:   state.algoState.steps[step]?.blackNodes   || [],
            visitedNodes: state.algoState.steps[step]?.visitedNodes || [],
            highlightNodes:state.algoState.steps[step]?.highlightNodes || [],
            highlightEdges:state.algoState.steps[step]?.highlightEdges || [],
          }
        }
      }
    }

    case 'CLEAR_ALGO': {
      return { ...state, algoState: initialState.algoState }
    }

    case 'LOAD_SCENARIO': {
      const scenarios = { safe: SAFE_STATE, deadlock: DEADLOCK_STATE, complex: COMPLEX_STATE }
      const s = scenarios[action.payload] || SAFE_STATE
      return { ...state, ...s, scenario: action.payload, algoState: initialState.algoState, selectedNode: null }
    }

    case 'TOGGLE_SIM_MODE': {
      return { ...state, simMode: !state.simMode }
    }

    case 'SELECT_NODE': {
      return { ...state, selectedNode: action.payload }
    }

    case 'IMPORT_STATE': {
      return { ...initialState, ...action.payload, algoState: initialState.algoState }
    }

    default:
      return state
  }
}

// ─────────────────────────────────────────
//  Context + Provider
// ─────────────────────────────────────────
const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const addProcess     = useCallback((p) => dispatch({ type: 'ADD_PROCESS',    payload: p }),     [])
  const removeProcess  = useCallback((id) => dispatch({ type: 'REMOVE_PROCESS', payload: { id } }), [])
  const addResource    = useCallback((r) => dispatch({ type: 'ADD_RESOURCE',    payload: r }),     [])
  const removeResource = useCallback((id) => dispatch({ type: 'REMOVE_RESOURCE',payload: { id } }), [])
  const addEdge        = useCallback((e) => dispatch({ type: 'ADD_EDGE',        payload: e }),     [])
  const removeEdge     = useCallback((id) => dispatch({ type: 'REMOVE_EDGE',    payload: { id } }), [])
  const setAlgoResult  = useCallback((p) => dispatch({ type: 'SET_ALGO_RESULT', payload: p }),     [])
  const setAlgoStep    = useCallback((s) => dispatch({ type: 'SET_ALGO_STEP',   payload: s }),     [])
  const clearAlgo      = useCallback(()  => dispatch({ type: 'CLEAR_ALGO' }),                     [])
  const loadScenario   = useCallback((s) => dispatch({ type: 'LOAD_SCENARIO',   payload: s }),     [])
  const toggleSimMode  = useCallback(()  => dispatch({ type: 'TOGGLE_SIM_MODE'}),                  [])
  const selectNode     = useCallback((n) => dispatch({ type: 'SELECT_NODE',     payload: n }),     [])
  const importState    = useCallback((s) => dispatch({ type: 'IMPORT_STATE',    payload: s }),     [])

  // ── Derived helpers ──────────────────────────────────────────
  const getNodeLabel = (nodeId) => {
    if (!nodeId) return '?'
    if (nodeId.startsWith('p')) {
      const pid = parseInt(nodeId.slice(1))
      return state.processes[pid] ? `P${pid} (${state.processes[pid].name})` : nodeId
    }
    if (nodeId.startsWith('r')) {
      const rid = parseInt(nodeId.slice(1))
      return state.resources[rid] ? `R${rid} (${state.resources[rid].name})` : nodeId
    }
    return nodeId
  }

  const getAllGraphNodes = () => {
    const nodes = {}
    Object.values(state.processes).forEach(p => { nodes[`p${p.id}`] = `P${p.id}` })
    Object.values(state.resources).forEach(r => { nodes[`r${r.id}`] = `R${r.id}` })
    return nodes
  }

  const exportState = () => {
    const exp = { processes: state.processes, resources: state.resources, edges: state.edges, nextPid: state.nextPid, nextRid: state.nextRid }
    const blob = new Blob([JSON.stringify(exp, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'os-ads-state.json'; a.click()
    URL.revokeObjectURL(url)
  }

  const value = {
    state, dispatch,
    addProcess, removeProcess,
    addResource, removeResource,
    addEdge, removeEdge,
    setAlgoResult, setAlgoStep, clearAlgo,
    loadScenario, toggleSimMode, selectNode,
    importState, exportState,
    getNodeLabel, getAllGraphNodes,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
