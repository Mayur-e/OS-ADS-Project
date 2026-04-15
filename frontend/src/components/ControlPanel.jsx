import { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'
import { useToast } from '../hooks/useToast.jsx'
import { Icons } from './Icons'
import { detectDeadlock, runDijkstra, runKruskal, runTopoSort } from '../services/algorithms'

export default function ControlPanel() {
  const { state, setAlgoResult, clearAlgo, loadScenario, exportState, importState, toggleSimMode } = useApp()
  const { processes, resources, edges, algoState, simMode } = state
  const toast = useToast()

  const [dijkstraSrc,  setDijkstraSrc]  = useState('p1')
  const [loading,      setLoading]      = useState(null)
  const simIntervalRef = useRef(null)
  const fileInputRef   = useRef(null)

  // ── Build node map ──
  const buildNodeMap = () => {
    const m = {}
    Object.values(processes).forEach(p => { m[`p${p.id}`] = `P${p.id}` })
    Object.values(resources).forEach(r => { m[`r${r.id}`] = `R${r.id}` })
    return m
  }

  const run = async (type, fn) => {
    setLoading(type)
    await new Promise(r => setTimeout(r, 60)) // tiny delay for UI update
    try {
      const result = fn()
      setAlgoResult({ type, ...result })
      toast.success(`${type} complete — ${result.steps?.length || 0} steps generated`)
    } catch (e) {
      toast.error(`Algorithm error: ${e.message}`)
    }
    setLoading(null)
  }

  const handleDeadlock = () => run('deadlock', () => {
    const nodeMap = buildNodeMap()
    return detectDeadlock(nodeMap, edges)
  })

  const handleDijkstra = () => run('dijkstra', () => {
    if (!dijkstraSrc) { throw new Error('Select a source node') }
    const nodeMap = buildNodeMap()
    if (!nodeMap[dijkstraSrc]) throw new Error(`Node ${dijkstraSrc} not found`)
    return runDijkstra(nodeMap, edges, dijkstraSrc)
  })

  const handleKruskal = () => run('kruskal', () => {
    const nodeMap = buildNodeMap()
    return runKruskal(nodeMap, edges)
  })

  const handleTopo = () => run('topo', () => {
    const nodeMap = buildNodeMap()
    return runTopoSort(nodeMap, edges)
  })

  const handleReset = () => {
    loadScenario(state.scenario)
    clearAlgo()
    toast.info('System reset to current scenario')
  }

  const handleClearAlgo = () => {
    clearAlgo()
    toast.info('Algorithm results cleared')
  }

  // ── Export ──
  const handleExport = () => {
    exportState()
    toast.success('State exported as os-ads-state.json')
  }

  // ── Import ──
  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        importState(data)
        toast.success('State imported successfully!')
      } catch {
        toast.error('Invalid JSON file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  // ── Live Simulation ──
  useEffect(() => {
    // Only run live simulation if NO algorithm is currently active/being stepped through
    if (simMode && !algoState.type) {
      simIntervalRef.current = setInterval(() => {
        const procs = Object.values(processes)
        const ress  = Object.values(resources)
        if (procs.length < 2 || ress.length < 1) return
        // Run deadlock detection every 3 seconds
        const nodeMap = buildNodeMap()
        const result = detectDeadlock(nodeMap, edges)
        setAlgoResult({ type: 'deadlock', ...result })
        toast.info(result.result.deadlock ? 'Sim: Deadlock found!' : 'Sim: Safe state', 2000)
      }, 3000)
    } else {
      clearInterval(simIntervalRef.current)
    }
    return () => clearInterval(simIntervalRef.current)
  }, [simMode, algoState.type])

  const allNodes = [
    ...Object.values(processes).map(p => ({ id: `p${p.id}`, label: `P${p.id} (${p.name})` })),
    ...Object.values(resources).map(r => ({ id: `r${r.id}`, label: `R${r.id} (${r.name})` })),
  ]

  const btnBase  = 'w-full rounded-xl px-4 py-2.5 font-bold text-sm transition-all duration-200 flex items-center gap-2 justify-center disabled:opacity-40'
  const spinning = (t) => loading === t

  return (
    <div className="flex flex-col gap-3">
      {/* ── Algorithm Controls ── */}
      <div className="card">
        <div className="card-title flex items-center gap-2"><Icons.Settings width={20} height={20} /> Algorithm Controls</div>

        {/* Deadlock */}
        <button id="btn-deadlock"
                className={`${btnBase} bg-red-700 hover:bg-red-600 text-white mb-2 transition-all-300`}
                onClick={handleDeadlock} disabled={!!loading}
                title="Detect cycles in Resource Allocation Graph using DFS">
          {spinning('deadlock') ? <Icons.AlertCircle width={18} height={18} className="animate-spin" /> : <Icons.Search width={18} height={18} />}
          Detect Deadlock (DFS)
        </button>

        {/* Dijkstra */}
        <div className="flex gap-2 mb-2">
          <select value={dijkstraSrc} onChange={e => setDijkstraSrc(e.target.value)}
                  className="bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2 text-sm flex-shrink-0
                             focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 
                             transition-all w-36">
            <option value="">Source node</option>
            {allNodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
          </select>
          <button id="btn-dijkstra"
                  className={`${btnBase} bg-indigo-700 hover:bg-indigo-600 text-white flex-1 transition-all-300`}
                  onClick={handleDijkstra} disabled={!!loading || !dijkstraSrc}
                  title="Find shortest paths from source node">
            {spinning('dijkstra') ? <Icons.AlertCircle width={18} height={18} className="animate-spin" /> : <Icons.Route width={18} height={18} />}
            Dijkstra
          </button>
        </div>

        {/* Kruskal */}
        <button id="btn-kruskal"
                className={`${btnBase} bg-emerald-700 hover:bg-emerald-600 text-white mb-2 transition-all-300`}
                onClick={handleKruskal} disabled={!!loading}
                title="Find Minimum Spanning Tree using Kruskal's algorithm">
          {spinning('kruskal') ? <Icons.AlertCircle width={18} height={18} className="animate-spin" /> : <Icons.Network width={18} height={18} />}
          Kruskal MST
        </button>

        {/* Topo */}
        <button id="btn-topo"
                className={`${btnBase} bg-amber-700 hover:bg-amber-600 text-white mb-3 transition-all-300`}
                onClick={handleTopo} disabled={!!loading}
                title="Find safe execution order using Topological Sort">
          {spinning('topo') ? <Icons.AlertCircle width={18} height={18} className="animate-spin" /> : <Icons.Shuffle width={18} height={18} />}
          Topological Sort
        </button>

        {/* Clear */}
        {algoState.type && (
          <button onClick={handleClearAlgo}
                  className="w-full rounded-xl px-3 py-2 border border-gray-700 text-gray-500 text-xs hover:bg-gray-800 transition-all-300 flex items-center gap-2 justify-center">
            <Icons.Close width={16} height={16} /> Clear Algorithm Results
          </button>
        )}
      </div>

      {/* ── System Controls ── */}
      <div className="card">
        <div className="card-title flex items-center gap-2"><Icons.Settings width={20} height={20} /> System Controls</div>

        <div className="flex flex-col gap-2">
          <button onClick={handleReset}
                  className="w-full rounded-xl px-4 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700
                             text-gray-300 text-sm font-semibold transition-all-300 flex items-center gap-2 justify-center"
                  title="Reset system to current scenario state">
            <Icons.Reset width={18} height={18} /> Reset to Scenario
          </button>

          <button onClick={handleExport}
                  className="w-full rounded-xl px-4 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700
                             text-gray-300 text-sm font-semibold transition-all-300 flex items-center gap-2 justify-center"
                  title="Export current state as JSON file">
            <Icons.Download width={18} height={18} /> Export State (JSON)
          </button>

          <button onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl px-4 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700
                             text-gray-300 text-sm font-semibold transition-all-300 flex items-center gap-2 justify-center"
                  title="Import previously saved state">
            <Icons.Upload width={18} height={18} /> Import State (JSON)
          </button>
          <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

          {/* Live Sim Toggle */}
          <button onClick={toggleSimMode}
                  className={`w-full rounded-xl px-4 py-2.5 border text-sm font-semibold transition-all-300 flex items-center gap-2 justify-center
                              ${simMode
                                ? 'bg-violet-900/40 border-violet-700 text-violet-300 hover:bg-violet-900/60 animate-glow'
                                : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'}`}
                  title="Enable live simulation mode - system updates automatically">
            {simMode ? <><Icons.Pause width={18} height={18} /> Stop Live Simulation</> : <><Icons.Play width={18} height={18} /> Live Simulation Mode</>}
          </button>
        </div>
      </div>

      {/* ── Algo Result Summary ── */}
      {algoState.result && <AlgoSummary algoState={algoState} />}
    </div>
  )
}

// ── Inline result summary ────────────────────────────────────
function AlgoSummary({ algoState }) {
  const { type, result } = algoState
  if (!result) return null

  if (type === 'deadlock') {
    return (
      <div className={`card border ${result.deadlock ? 'border-red-800 bg-red-950/20' : 'border-emerald-800 bg-emerald-950/20'} fade-in`}>
        <div className="text-xs font-bold mb-1 text-gray-400 uppercase tracking-wider">Deadlock Result</div>
        <div className={`text-base font-bold flex items-center gap-2 ${result.deadlock ? 'text-red-400' : 'text-emerald-400'}`}>
          {result.deadlock ? <Icons.Deadlock width={20} height={20} /> : <Icons.Safe width={20} height={20} />}
          {result.deadlock ? 'DEADLOCK DETECTED' : 'SAFE STATE'}
        </div>
        <div className="text-xs text-gray-500 mt-1">{result.explanation}</div>
      </div>
    )
  }

  if (type === 'kruskal' && result) {
    return (
      <div className="card border border-emerald-800 bg-emerald-950/20 fade-in">
        <div className="text-xs font-bold mb-1 text-gray-400 uppercase tracking-wider">MST Result</div>
        <div className="text-base font-bold text-emerald-400">Total Cost: {result.totalCost}</div>
        <div className="text-xs text-gray-500 mt-1">{result.edges?.length} edges in MST</div>
      </div>
    )
  }

  if (type === 'topo') {
    return (
      <div className="card border border-amber-800 bg-amber-950/20 fade-in">
        <div className="text-xs font-bold mb-1 text-gray-400 uppercase tracking-wider">Topo Sort Order</div>
        {result.order?.length > 0
          ? <div className="text-xs text-amber-300 font-mono">{result.order.map(n => n.label).join(' → ')}</div>
          : <div className="text-xs text-red-400">⚠️ Cycle detected — cannot sort</div>}
      </div>
    )
  }

  if (type === 'dijkstra' && result?.distances) {
    const reachable = result.distances.filter(d => d.distance !== -1)
    return (
      <div className="card border border-indigo-800 bg-indigo-950/20 fade-in">
        <div className="text-xs font-bold mb-2 text-gray-400 uppercase tracking-wider">Dijkstra Distances</div>
        <div className="grid grid-cols-2 gap-1.5">
          {result.distances.map(d => (
            <div key={d.node} className="flex justify-between bg-gray-800/50 border border-gray-700 rounded-lg px-2 py-1 text-xs">
              <span className="text-gray-400">{d.label}</span>
              <span className={d.distance === -1 ? 'text-gray-600' : 'text-indigo-300 font-mono font-bold'}>
                {d.distance === -1 ? '∞' : d.distance}
              </span>
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-600 mt-2">{reachable.length} reachable nodes</div>
      </div>
    )
  }

  return null
}
