import { useApp } from '../context/AppContext'
import { useToast } from '../hooks/useToast.jsx'
import { Icons } from './Icons'

export default function NodeModal() {
  const { state, selectNode } = useApp()
  const { selectedNode, processes, resources, edges } = state
  const toast = useToast()

  if (!selectedNode) return null

  const isProcess  = selectedNode.startsWith('p')
  const isResource = selectedNode.startsWith('r')
  const id = parseInt(selectedNode.slice(1))

  const entity = isProcess ? processes[id] : resources[id]
  if (!entity) { selectNode(null); return null }

  const outEdges = edges.filter(e => e.source === selectedNode)
  const inEdges  = edges.filter(e => e.target === selectedNode)

  const labelFor = (nodeId) => {
    if (nodeId.startsWith('p')) { const p = processes[parseInt(nodeId.slice(1))]; return p ? `P${p.id} (${p.name})` : nodeId }
    if (nodeId.startsWith('r')) { const r = resources[parseInt(nodeId.slice(1))]; return r ? `R${r.id} (${r.name})` : nodeId }
    return nodeId
  }

  const edgeTypeLabel = { request: '→ asks for', assign: '→ holds', weighted: '→ (weighted)' }
  const edgeTypeLabelIn = { request: '← requested by', assign: '← assigned to', weighted: '← (weighted)' }

  const inCycle = state.algoState.highlights?.cycleNodes?.includes(selectedNode)
  const inPath  = state.algoState.highlights?.pathNodes?.includes(selectedNode)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
         onClick={() => selectNode(null)}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md
                      max-h-[80vh] overflow-y-auto fade-in"
           onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className={`px-6 py-4 rounded-t-2xl flex items-center gap-3 border-b
                         ${isProcess ? 'bg-indigo-950/50 border-indigo-800' : 'bg-amber-950/50 border-amber-800'}`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold
                           ${isProcess ? 'bg-indigo-700' : 'bg-amber-600'}`}>
            {isProcess ? `P${id}` : `R${id}`}
          </div>
          <div>
            <div className="text-white font-bold text-base">{entity.name}</div>
            <div className="text-gray-400 text-xs">{isProcess ? 'Process Node' : 'Resource Node'}</div>
          </div>

          {/* Status badges */}
          <div className="ml-auto flex flex-col gap-1 items-end">
            {inCycle && (
              <span className="badge-danger text-[10px] flex items-center gap-1">
                <Icons.Deadlock width={14} height={14} /> In Deadlock
              </span>
            )}
            {inPath && !inCycle && (
              <span className="badge-safe text-[10px] flex items-center gap-1">
                <Icons.Safe width={14} height={14} /> Shortest Path
              </span>
            )}
          </div>

          <button onClick={() => selectNode(null)}
                  className="ml-2 text-gray-500 hover:text-white transition-colors">
            <Icons.Close width={20} height={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4">
          {/* Properties */}
          <div>
            <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-2">Properties</div>
            <div className="bg-gray-800/60 rounded-xl p-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Node ID</span>
                <span className="text-white font-mono">{selectedNode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Name</span>
                <span className="text-white">{entity.name}</span>
              </div>
              {isProcess && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">PID</span>
                    <span className="text-indigo-400 font-mono">{entity.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Priority</span>
                    <span className="text-white">{entity.priority} / 10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Parent</span>
                    <span className="text-white">
                      {entity.parentId ? `P${entity.parentId} (${processes[entity.parentId]?.name || '?'})` : '— (root)'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Outgoing edges */}
          {outEdges.length > 0 && (
            <div>
              <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-2">
                Outgoing Edges ({outEdges.length})
              </div>
              <div className="space-y-1.5">
                {outEdges.map(e => (
                  <div key={e.id} className="flex items-center justify-between bg-gray-800/50 border border-gray-700
                                             rounded-lg px-3 py-2 text-xs">
                    <span className="text-gray-400">{edgeTypeLabel[e.edgeType] || '→'}</span>
                    <span className="text-white font-semibold">{labelFor(e.target)}</span>
                    <span className="text-gray-600 font-mono">w={e.weight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Incoming edges */}
          {inEdges.length > 0 && (
            <div>
              <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-2">
                Incoming Edges ({inEdges.length})
              </div>
              <div className="space-y-1.5">
                {inEdges.map(e => (
                  <div key={e.id} className="flex items-center justify-between bg-gray-800/50 border border-gray-700
                                             rounded-lg px-3 py-2 text-xs">
                    <span className="text-gray-400">{edgeTypeLabelIn[e.edgeType] || '←'}</span>
                    <span className="text-white font-semibold">{labelFor(e.source)}</span>
                    <span className="text-gray-600 font-mono">w={e.weight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {outEdges.length === 0 && inEdges.length === 0 && (
            <div className="text-center text-gray-600 text-sm py-3">No edges connected to this node.</div>
          )}

          {/* Dijkstra distance */}
          {state.algoState.type === 'dijkstra' && state.algoState.result && (
            <div>
              <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-2">Dijkstra Distance</div>
              <div className="bg-indigo-950/40 border border-indigo-800 rounded-xl px-3 py-2 text-sm text-center">
                {(() => {
                  const d = state.algoState.result.distances?.find(x => x.node === selectedNode)
                  return d ? (
                    <span className="text-indigo-300 font-mono text-lg font-bold">
                      {d.distance === -1 ? '∞ (unreachable)' : d.distance}
                    </span>
                  ) : <span className="text-gray-600">Not computed</span>
                })()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
