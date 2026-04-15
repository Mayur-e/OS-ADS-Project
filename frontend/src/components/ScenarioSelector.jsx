import { useApp } from '../context/AppContext'
import { useToast } from '../hooks/useToast.jsx'
import { Icons } from './Icons'

const SCENARIOS = [
  {
    id: 'safe',
    label: 'Safe State',
    Icon: Icons.Safe,
    desc: '7 processes, 3 resources — no deadlock. DAG, safe for Topo Sort.',
    color: 'emerald',
  },
  {
    id: 'deadlock',
    label: 'Deadlock',
    Icon: Icons.Deadlock,
    desc: 'P2→R1→P3→R2→P2 cycle. Deadlock detection will find the cycle.',
    color: 'red',
  },
  {
    id: 'complex',
    label: 'Complex Graph',
    Icon: Icons.Unknown,
    desc: '6 processes, 4 resources, 13 edges. Best for Dijkstra & Kruskal.',
    color: 'indigo',
  },
]

export default function ScenarioSelector() {
  const { state, loadScenario, clearAlgo } = useApp()
  const toast = useToast()

  const handleLoad = (id) => {
    loadScenario(id)
    clearAlgo()
    const s = SCENARIOS.find(s => s.id === id)
    toast.info(`Loaded scenario: ${s.label}`)
  }

  const colorMap = {
    emerald: { btn: 'border-emerald-700 text-emerald-400 hover:bg-emerald-900/60', active: 'bg-emerald-900/60 border-emerald-500' },
    red:     { btn: 'border-red-700     text-red-400     hover:bg-red-900/60',     active: 'bg-red-900/60     border-red-500'     },
    indigo:  { btn: 'border-indigo-700  text-indigo-400  hover:bg-indigo-900/60',  active: 'bg-indigo-900/60  border-indigo-500'  },
  }

  return (
    <div className="card">
      <div className="card-title flex items-center gap-2"><Icons.Box width={20} height={20} /> Scenario Presets</div>
      <div className="flex flex-col gap-2">
        {SCENARIOS.map(s => {
          const cls = colorMap[s.color]
          const isActive = state.scenario === s.id
          return (
            <button key={s.id}
                    onClick={() => handleLoad(s.id)}
                    className={`w-full text-left rounded-xl border px-3 py-2.5 transition-all duration-200
                                ${isActive ? cls.active : `bg-transparent ${cls.btn}`}`}>
              <div className="flex items-center gap-2 mb-0.5">
                <div className="w-5 h-5 flex-shrink-0">
                  <s.Icon width={20} height={20} />
                </div>
                <span className="font-semibold text-sm text-white">{s.label}</span>
                {isActive && <span className="ml-auto text-[10px] uppercase tracking-wider text-gray-500">active</span>}
              </div>
              <div className="text-gray-500 text-xs leading-snug">{s.desc}</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
