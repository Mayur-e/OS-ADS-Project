export default function Navbar() {
  return (
    <nav className="bg-gray-950/90 backdrop-blur-md border-b border-gray-800 px-6 py-4
                    flex items-center gap-4 shadow-2xl sticky top-0 z-50">
      {/* Logo / Icon */}
      <div className="flex items-center justify-center w-9 h-9 rounded-xl
                      bg-indigo-600 shadow-lg shadow-indigo-500/30">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
        </svg>
      </div>

      {/* Title */}
      <div>
        <h1 className="text-white font-bold text-lg tracking-tight">OS Simulation</h1>
        <p className="text-gray-500 text-xs">Process &amp; Resource Management using Trees + Graphs</p>
      </div>

      {/* Status pills */}
      <div className="ml-auto flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-800
                        rounded-full px-3 py-1 text-xs text-emerald-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          C++ Engine Active
        </div>
        <div className="hidden md:flex items-center gap-1.5 bg-indigo-950/60 border border-indigo-800
                        rounded-full px-3 py-1 text-xs text-indigo-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
          React + D3 + Cytoscape
        </div>
      </div>
    </nav>
  )
}
