import { Icons } from './Icons'

export default function AlgorithmResults({ result, type }) {
  if (!result) return null

  // ── Deadlock ──────────────────────────────────────
  if (type === 'deadlock') {
    return (
      <div className={`result-box fade-in ${result.deadlock
        ? 'border-red-700 bg-red-950/30' : 'border-emerald-700 bg-emerald-950/20'}`}>
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-6 h-6 flex-shrink-0 ${result.deadlock ? 'text-red-400' : 'text-emerald-400'}`}>
            {result.deadlock 
              ? <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>
              : <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
            }
          </div>
          <div>
            <div className={`font-bold text-base ${result.deadlock ? 'text-red-400' : 'text-emerald-400'}`}>
              {result.deadlock ? 'DEADLOCK DETECTED' : 'SYSTEM IS SAFE'}
            </div>
            <div className="text-gray-400 text-sm mt-0.5">{result.explanation}</div>
          </div>
        </div>
        {result.deadlock && result.cycle?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-red-800/50">
            <div className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Cycle Path</div>
            <div className="flex flex-wrap items-center gap-1">
              {result.cycle.map((nodeId, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="bg-red-900/60 border border-red-700 text-red-300 px-2 py-0.5 rounded-md text-xs font-mono">
                    {nodeId}
                  </span>
                  {i < result.cycle.length - 1 && (
                    <span className="text-red-600 text-xs">→</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // ── Dijkstra ──────────────────────────────────────
  if (type === 'dijkstra') {
    return (
      <div className="result-box fade-in border-indigo-700">
        <div className="flex items-center gap-2 mb-4">
          <Icons.Route width={24} height={24} className="text-indigo-400" />
          <span className="font-bold text-indigo-400 text-base">Shortest Paths from Source</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {result.distances?.map(d => (
            <div key={d.node}
                 className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2">
              <div className="text-white font-semibold text-sm">{d.label}</div>
              <div className={`text-lg font-bold mt-0.5 ${d.distance === -1
                ? 'text-gray-600' : 'text-indigo-400'}`}>
                {d.distance === -1 ? '∞' : d.distance}
              </div>
              <div className="text-gray-600 text-xs">
                {d.distance === -1 ? 'unreachable' : 'hops'}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Kruskal ──────────────────────────────────────
  if (type === 'kruskal') {
    return (
      <div className="result-box fade-in border-emerald-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icons.Network width={24} height={24} className="text-emerald-400" />
            <span className="font-bold text-emerald-400 text-base">Minimum Spanning Tree (Kruskal)</span>
          </div>
          <div className="bg-amber-950/60 border border-amber-700 rounded-lg px-3 py-1">
            <span className="text-amber-400 font-bold">Total Cost: </span>
            <span className="text-amber-300 font-mono text-lg">{result.totalCost}</span>
          </div>
        </div>
        <div className="space-y-1.5">
          {result.edges?.map((e, i) => (
            <div key={i}
                 className="flex items-center gap-3 bg-gray-900 border border-gray-800
                            rounded-lg px-3 py-2">
              <span className="text-gray-500 text-xs w-5">#{i+1}</span>
              <span className="text-white font-semibold">{e.labelU}</span>
              <span className="text-emerald-600">━━━</span>
              <span className="text-white font-semibold">{e.labelV}</span>
              <span className="ml-auto bg-emerald-900/50 border border-emerald-800
                               text-emerald-400 text-xs px-2 py-0.5 rounded-full font-mono">
                cost = {e.weight}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Topological Sort ──────────────────────────────
  if (type === 'topo') {
    return (
      <div className="result-box fade-in border-amber-700">
        <div className="flex items-center gap-2 mb-4">
          <Icons.Shuffle width={24} height={24} className="text-amber-400" />
          <span className="font-bold text-amber-400 text-base">Safe Execution Order (Topological Sort)</span>
        </div>
        {result.order?.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {result.order.map((item, i) => (
              <span key={i} className="flex items-center gap-2">
                <span className="relative">
                  <span className="bg-amber-950/70 border border-amber-700 text-amber-300
                                   px-3 py-1.5 rounded-lg font-mono font-semibold text-sm
                                   shadow-lg">
                    {item.label}
                  </span>
                  <span className="absolute -top-2 -left-1 bg-gray-900 border border-gray-700
                                   text-gray-500 text-[9px] px-1 rounded">
                    {i+1}
                  </span>
                </span>
                {i < result.order.length - 1 && (
                  <span className="text-amber-700 font-bold">→</span>
                )}
              </span>
            ))}
          </div>
        ) : (
          <div className="text-red-400 text-sm">
            ⚠️ Cannot determine order — a cycle (deadlock) exists in the graph.
          </div>
        )}
      </div>
    )
  }

  return null
}
