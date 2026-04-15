import MetricsStrip from '../components/MetricsStrip'
import ScenarioSelector from '../components/ScenarioSelector'
import InputPanel from '../components/InputPanel'
import ProcessTreeView from '../components/ProcessTreeView'
import GraphView from '../components/GraphView'
import ControlPanel from '../components/ControlPanel'
import AlgorithmStepper from '../components/AlgorithmStepper'
import NodeModal from '../components/NodeModal'

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* ── Sticky Navbar ── */}
      <nav className="sticky top-0 z-40 bg-gray-900/90 backdrop-blur border-b border-gray-800 px-4 py-3">
        <div className="max-w-screen-2xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">OS</div>
          <div className="min-w-0">
            <div className="text-white font-bold text-base leading-none">OS-ADS Simulation</div>
            <div className="text-gray-500 text-xs">Process &amp; Resource Management via Trees + Graphs</div>
          </div>
          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <span className="badge-safe">● JS Engine Active</span>
            <span className="badge-safe hidden sm:inline-flex">● React + D3 + Cytoscape</span>
          </div>
        </div>
      </nav>

      <div className="max-w-screen-2xl mx-auto px-4 py-5 space-y-5">

        {/* ── Metrics Strip ── */}
        <MetricsStrip />

        {/* ── Main 3-column layout ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[300px_1fr_340px] gap-5 items-start">

          {/* ── LEFT: Input + Scenarios ── */}
          <div className="flex flex-col gap-4">
            <ScenarioSelector />
            <InputPanel />
          </div>

          {/* ── CENTER: Visualizations ── */}
          <div className="flex flex-col gap-5">
            <ProcessTreeView />
            <GraphView />
          </div>

          {/* ── RIGHT: Controls + Stepper ── */}
          <div className="flex flex-col gap-4">
            <ControlPanel />
            <AlgorithmStepper />
          </div>
        </div>

        {/* ── Footer ── */}
        <footer className="text-center text-gray-700 text-xs py-4 border-t border-gray-900">
          OS-ADS Project · C++ Engine · PHP REST API · React Dashboard · DFS · Dijkstra · Kruskal · Topo Sort
        </footer>
      </div>

      {/* ── Node Detail Modal (overlay) ── */}
      <NodeModal />
    </div>
  )
}
