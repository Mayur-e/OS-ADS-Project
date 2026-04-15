import { useApp } from '../context/AppContext'
import { Icons } from './Icons'

export default function MetricsStrip() {
  const { state } = useApp()
  const { processes, resources, edges, algoState } = state

  const deadlockStatus = algoState.result?.deadlock !== undefined
    ? (algoState.result.deadlock ? 'DEADLOCK' : 'SAFE')
    : 'Unknown'

  const mstCost = algoState.type === 'kruskal' && algoState.result?.totalCost !== undefined
    ? algoState.result.totalCost
    : '—'

  const reqEdges  = edges.filter(e => e.edgeType === 'request').length
  const asgEdges  = edges.filter(e => e.edgeType === 'assign').length

  const metrics = [
    {
      key: 'processes',
      label: 'Processes',
      value: Object.keys(processes).length,
      Icon: Icons.Settings,
      sub: `Root: init (PID 1)`,
      color: 'indigo',
    },
    {
      key: 'resources',
      label: 'Resources',
      value: Object.keys(resources).length,
      Icon: Icons.Package,
      sub: `${reqEdges} req / ${asgEdges} assign`,
      color: 'amber',
    },
    {
      key: 'edges',
      label: 'Graph Edges',
      value: edges.length,
      Icon: Icons.Graph,
      sub: `${edges.filter(e => e.edgeType === 'weighted').length} weighted`,
      color: 'violet',
    },
    {
      key: 'deadlock',
      label: 'Deadlock Status',
      value: deadlockStatus,
      Icon: deadlockStatus === 'DEADLOCK' ? Icons.Deadlock : deadlockStatus === 'SAFE' ? Icons.Safe : Icons.Unknown,
      sub: algoState.type === 'deadlock' ? 'Last DFS result' : 'Run detection first',
      color: deadlockStatus === 'DEADLOCK' ? 'red' : deadlockStatus === 'SAFE' ? 'emerald' : 'gray',
    },
    {
      key: 'mst',
      label: 'MST Cost',
      value: mstCost,
      Icon: Icons.Network,
      sub: algoState.type === 'kruskal' ? `${algoState.result?.edges?.length || 0} MST edges` : 'Run Kruskal first',
      color: 'emerald',
    },
    {
      key: 'algo',
      label: 'Last Algorithm',
      value: algoState.type
        ? { deadlock:'DFS', dijkstra:'Dijkstra', kruskal:'Kruskal', topo:'Topo Sort' }[algoState.type]
        : 'None',
      Icon: Icons.Info,
      sub: algoState.steps?.length ? `${algoState.steps.length} steps` : '—',
      color: 'sky',
    },
  ]

  const colorMap = {
    indigo:  'bg-indigo-950/60 border-indigo-800 text-indigo-400',
    amber:   'bg-amber-950/60  border-amber-800  text-amber-400',
    violet:  'bg-violet-950/60 border-violet-800 text-violet-400',
    red:     'bg-red-950/60    border-red-700    text-red-400',
    emerald: 'bg-emerald-950/60 border-emerald-800 text-emerald-400',
    sky:     'bg-sky-950/60    border-sky-800    text-sky-400',
    gray:    'bg-gray-900/60   border-gray-700   text-gray-400',
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
      {metrics.map(m => (
        <div key={m.key}
             className={`rounded-xl border px-4 py-3 flex items-center gap-3 transition-all duration-300 ${colorMap[m.color]}`}>
          <div className="w-6 h-6 flex-shrink-0">
            <m.Icon width={24} height={24} />
          </div>
          <div className="min-w-0">
            <div className="text-gray-500 text-[10px] uppercase tracking-widest leading-none mb-0.5">{m.label}</div>
            <div className="text-white font-bold text-base leading-tight truncate">{String(m.value)}</div>
            <div className="text-gray-600 text-[10px] truncate mt-0.5">{m.sub}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
