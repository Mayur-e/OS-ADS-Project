import { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext'
import { Icons } from './Icons'

const SPEEDS = { slow: 1800, medium: 900, fast: 350 }

export default function AlgorithmStepper() {
  const { state, setAlgoStep } = useApp()
  const { algoState } = state
  const { steps, currentStep, type, result } = algoState

  const [playing, setPlaying]   = useState(false)
  const [speed, setSpeed]       = useState('medium')
  const intervalRef             = useRef(null)
  const stepRef                 = useRef(currentStep)

  const total = steps.length

  // ── Stepper helpers ──
  const goTo = (n) => {
    const clamped = Math.max(0, Math.min(n, total - 1))
    setAlgoStep(clamped)
  }
  const next = () => goTo(currentStep + 1)
  const prev = () => goTo(currentStep - 1)

  // Keep ref in sync
  useEffect(() => {
    stepRef.current = currentStep
  }, [currentStep])

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        const nextStep = stepRef.current + 1
        if (nextStep >= total) {
          setPlaying(false)
        } else {
          setAlgoStep(nextStep)
        }
      }, SPEEDS[speed])
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [playing, speed, total, setAlgoStep])

  // Reset play state when algorithm changes
  useEffect(() => { setPlaying(false) }, [type])

  if (!type || total === 0) return null

  const curStep = steps[currentStep] || {}
  const prog    = total > 1 ? ((currentStep) / (total - 1)) * 100 : 0

  const typeLabel = { deadlock: 'DFS Deadlock', dijkstra: 'Dijkstra', kruskal: 'Kruskal MST', topo: 'Topo Sort' }[type]
  const typeColor = {
    deadlock: 'text-red-400 border-red-800 bg-red-950/30',
    dijkstra: 'text-indigo-400 border-indigo-800 bg-indigo-950/30',
    kruskal:  'text-emerald-400 border-emerald-800 bg-emerald-950/30',
    topo:     'text-amber-400 border-amber-800 bg-amber-950/30',
  }[type]

  return (
    <div className={`card border ${typeColor} fade-in`}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-6 h-6 flex-shrink-0">
          {type === 'deadlock' && <Icons.Search className="text-red-400" />}
          {type === 'dijkstra' && <Icons.Route className="text-indigo-400" />}
          {type === 'kruskal' && <Icons.Network className="text-emerald-400" />}
          {type === 'topo' && <Icons.Shuffle className="text-amber-400" />}
        </div>
        <div>
          <div className="text-white font-bold text-sm">{typeLabel} — Step-by-Step</div>
          <div className="text-gray-500 text-xs">Step {currentStep + 1} / {total}</div>
        </div>
        {curStep.isFinal && (
          <span className="ml-auto text-xs bg-emerald-900/60 border border-emerald-700 text-emerald-400 px-2 py-0.5 rounded-full">
            Final
          </span>
        )}
        {curStep.isError && (
          <span className="ml-auto text-xs bg-red-900/60 border border-red-700 text-red-400 px-2 py-0.5 rounded-full">
            Error
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-800 rounded-full mb-3 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-300"
             style={{
               width: `${prog}%`,
               background: type === 'deadlock' ? '#ef4444'
                         : type === 'dijkstra' ? '#6366f1'
                         : type === 'kruskal'  ? '#10b981'
                         :                       '#f59e0b',
             }} />
      </div>

      {/* Current step message */}
      <div className="bg-gray-950 border border-gray-800 rounded-xl p-3 mb-3 min-h-[52px] text-sm font-mono
                      text-gray-300 leading-relaxed fade-in">
        {curStep.message || '—'}
      </div>

      {/* Dijkstra distance table */}
      {type === 'dijkstra' && curStep.distanceTable && (
        <div className="mb-3">
          <div className="text-gray-600 text-[10px] uppercase tracking-wider mb-1.5">Distance Table</div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(curStep.distanceTable).map(([node, d]) => (
              <div key={node}
                   className={`px-2 py-1 rounded-lg text-xs font-mono border
                               ${curStep.pathNodes?.includes(node)
                                 ? 'bg-indigo-900/60 border-indigo-600 text-indigo-300'
                                 : 'bg-gray-800/60 border-gray-700 text-gray-400'}`}>
                <span className="text-gray-500">{node}:</span>{' '}
                {d === Infinity ? '∞' : d}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kruskal MST edges */}
      {type === 'kruskal' && curStep.mstEdges?.length > 0 && (
        <div className="mb-3">
          <div className="text-gray-600 text-[10px] uppercase tracking-wider mb-1.5">MST Edges ({curStep.mstEdges.length})</div>
          <div className="flex flex-wrap gap-1">
            {curStep.mstEdges.map((edgeId, i) => (
              <span key={edgeId} className="bg-emerald-900/60 border border-emerald-700 text-emerald-300 text-xs px-2 py-1 rounded-md font-mono">
                Edge {i + 1}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Rejected edges in Kruskal */}
      {type === 'kruskal' && curStep.rejectedEdges?.length > 0 && (
        <div className="mb-3">
          <div className="text-gray-600 text-[10px] uppercase tracking-wider mb-1.5">Rejected ({curStep.rejectedEdges.length})</div>
          <div className="flex flex-wrap gap-1">
            {curStep.rejectedEdges.map((edgeId, i) => (
              <span key={edgeId} className="bg-gray-800/60 border border-gray-700 text-gray-500 text-xs px-2 py-1 rounded-md font-mono line-through">
                Edge
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => goTo(0)} className="btn-gray px-3 py-1.5 text-xs flex items-center gap-1" title="Go to start">
          <Icons.SkipStart width={16} height={16} />
        </button>
        <button onClick={prev} disabled={currentStep === 0} className="btn-gray px-3 py-1.5 text-xs flex items-center gap-1">
          <Icons.Prev width={16} height={16} /> Prev
        </button>

        <button
          onClick={() => setPlaying(p => !p)}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2
                      ${playing ? 'bg-amber-700 text-white hover:bg-amber-600'
                                : 'bg-indigo-700 text-white hover:bg-indigo-600'}`}>
          {playing ? <><Icons.Pause width={16} height={16} /> Pause</> : <><Icons.Play width={16} height={16} /> Play</>}
        </button>

        <button onClick={next} disabled={currentStep === total - 1} className="btn-gray px-3 py-1.5 text-xs flex items-center gap-1">
          Next <Icons.Next width={16} height={16} />
        </button>
        <button onClick={() => goTo(total - 1)} className="btn-gray px-3 py-1.5 text-xs flex items-center gap-1" title="Go to end">
          <Icons.SkipEnd width={16} height={16} />
        </button>

        {/* Speed */}
        <div className="ml-auto flex items-center gap-1 text-xs text-gray-500">
          Speed:
          {['slow','medium','fast'].map(s => (
            <button key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-2 py-1 rounded-md capitalize transition-all
                                ${speed === s ? 'bg-gray-700 text-white' : 'text-gray-600 hover:text-gray-400'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
