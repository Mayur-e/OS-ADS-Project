import { useEffect, useRef } from 'react'
import cytoscape from 'cytoscape'
import { useApp } from '../context/AppContext'
import { Icons } from './Icons'

export default function GraphView() {
  const { state, selectNode } = useApp()
  const { processes, resources, edges, algoState } = state
  const cyRef = useRef(null)
  const cyInstance = useRef(null)

  const highlights = algoState.highlights || {}

  // ── Build Cytoscape elements ──────────────────────────────
  function buildElements() {
    const nodes = []
    const links = []

    Object.values(processes).forEach(p => {
      nodes.push({ data: { id: `p${p.id}`, label: `P${p.id}`, sublabel: p.name, type: 'process', pid: p.id, priority: p.priority } })
    })
    Object.values(resources).forEach(r => {
      nodes.push({ data: { id: `r${r.id}`, label: `R${r.id}`, sublabel: r.name, type: 'resource', rid: r.id } })
    })
    edges.forEach(e => {
      links.push({ data: { id: e.id, source: e.source, target: e.target, weight: e.weight, edgeType: e.edgeType } })
    })
    return [...nodes, ...links]
  }

  // ── Initialize Cytoscape ──────────────────────────────────
  useEffect(() => {
    if (!cyRef.current) return

    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      try {
        if (!cyRef.current) return // Double check in case component unmounted
        
        cyInstance.current = cytoscape({
          container: cyRef.current,
          elements:  buildElements(),
          wheelSensitivity: 0.1,
          autolock: false,
          style: getCyStyle({}),
          layout: { name: 'cose', idealEdgeLength: 140, nodeRepulsion: 8000, animate: true, animationDuration: 600, fit: true, padding: 40 },
        })

        // Click-to-select
        if (cyInstance.current) {
          cyInstance.current.on('tap', 'node', (evt) => {
            selectNode(evt.target.id())
          })
          // Unselect on background tap
          cyInstance.current.on('tap', (evt) => {
            if (evt.target === cyInstance.current) selectNode(null)
          })
        }
      } catch (e) {
        console.error('Cytoscape init error:', e)
      }
    }, 50)

    return () => { 
      clearTimeout(timer)
      try { 
        if (cyInstance.current) {
          cyInstance.current.destroy()
        }
      } catch (e) { 
        console.error('Destroy error:', e) 
      }
      cyInstance.current = null 
    }
  }, [])

  // ── Update elements when state changes ───────────────────
  useEffect(() => {
    if (!cyInstance.current) return
    try {
      const cy = cyInstance.current
      const elements = buildElements()
      const existingIds = new Set(cy.elements().map(e => e.id()))
      const newIds      = new Set(elements.map(e => e.data.id))

      // Remove deleted elements
      cy.elements().filter(e => !newIds.has(e.id())).remove()

      // Add new elements
      elements.forEach(el => {
        if (!existingIds.has(el.data.id)) {
          cy.add(el)
        }
      })

      cy.layout({ name: 'cose', idealEdgeLength: 140, nodeRepulsion: 7000, animate: true, animationDuration: 400, fit: false }).run()
      applyStyles()
    } catch (e) {
      console.error('Element update error:', e)
    }
  }, [processes, resources, edges])

  // ── Apply styles for highlights ───────────────────────────
  function applyStyles() {
    if (!cyInstance.current) return
    try {
      cyInstance.current.style(getCyStyle(highlights))
    } catch (e) {
      console.warn('Style apply error:', e)
    }
  }

  useEffect(() => { applyStyles() }, [highlights])

  function getCyStyle(h = {}) {
    const cycleNodes    = h.cycleNodes    || []
    const cycleEdges    = h.cycleEdges    || []
    const pathNodes     = h.pathNodes     || []
    const pathEdges     = h.pathEdges     || []
    const mstEdges      = h.mstEdges      || []
    const rejectedEdges = h.rejectedEdges || []
    const grayNodes     = h.grayNodes     || []
    const blackNodes    = h.blackNodes    || []
    const highlightEl   = [...(h.highlightNodes||[]), ...(h.highlightEdges||[])]

    return [
      // ── Base node ──
      {
        selector: 'node[type="process"]',
        style: {
          'label': 'data(label)',
          'text-valign': 'center',
          'text-halign': 'center',
          'color': '#fff',
          'font-size': '11px',
          'font-weight': 'bold',
          'font-family': 'Inter, sans-serif',
          'background-color': '#4f46e5',
          'border-color': '#818cf8',
          'border-width': 2,
          'width': 52, 'height': 52,
          'shape': 'ellipse',
          'transition-property': 'background-color border-color width height',
          'transition-duration': '0.3s',
        }
      },
      {
        selector: 'node[type="resource"]',
        style: {
          'label': 'data(label)',
          'text-valign': 'center',
          'text-halign': 'center',
          'color': '#fff',
          'font-size': '11px',
          'font-weight': 'bold',
          'font-family': 'Inter, sans-serif',
          'background-color': '#b45309',
          'border-color': '#f59e0b',
          'border-width': 2,
          'width': 58, 'height': 42,
          'shape': 'roundrectangle',
          'transition-property': 'background-color border-color',
          'transition-duration': '0.3s',
        }
      },
      // ── Base edge ──
      {
        selector: 'edge',
        style: {
          'label': 'data(weight)',
          'font-size': '9px',
          'color': '#64748b',
          'text-background-color': '#0f172a',
          'text-background-opacity': 0.8,
          'text-background-padding': '2px',
          'width': 1.5,
          'line-color': '#334155',
          'target-arrow-color': '#334155',
          'target-arrow-shape': 'triangle',
          'curve-style': 'bezier',
          'arrow-scale': 1.2,
          'transition-property': 'line-color target-arrow-color width',
          'transition-duration': '0.3s',
        }
      },
      {
        selector: 'edge[edgeType="request"]',
        style: { 'line-style': 'dashed', 'line-dash-pattern': [6, 3], 'line-color': '#6366f1', 'target-arrow-color': '#6366f1' }
      },
      {
        selector: 'edge[edgeType="assign"]',
        style: { 'line-color': '#f59e0b', 'target-arrow-color': '#f59e0b' }
      },

      // ── Cycle (deadlock) ──
      ...cycleNodes.map(id => ({
        selector: `#${id}`,
        style: {
          'background-color': '#ef4444',
          'border-color': '#fca5a5',
          'border-width': 3,
          'width': 62, 'height': 62,
        }
      })),
      ...cycleEdges.map(id => ({
        selector: `#${id}`,
        style: { 'line-color': '#ef4444', 'target-arrow-color': '#ef4444', 'width': 3 }
      })),

      // ── Shortest path ──
      ...pathNodes.filter(id => !cycleNodes.includes(id)).map(id => ({
        selector: `#${id}`,
        style: { 'background-color': '#059669', 'border-color': '#34d399', 'border-width': 2.5 }
      })),
      ...pathEdges.map(id => ({
        selector: `#${id}`,
        style: { 'line-color': '#10b981', 'target-arrow-color': '#10b981', 'width': 3 }
      })),

      // ── MST edges ──
      ...mstEdges.filter(id => !pathEdges.includes(id)).map(id => ({
        selector: `#${id}`,
        style: { 'line-color': '#10b981', 'target-arrow-color': '#10b981', 'width': 3 }
      })),
      ...rejectedEdges.map(id => ({
        selector: `#${id}`,
        style: { 'line-color': '#6b7280', 'target-arrow-color': '#6b7280', 'width': 1, 'line-style': 'dotted' }
      })),

      // ── DFS coloring ──
      ...grayNodes.filter(id => !cycleNodes.includes(id)).map(id => ({
        selector: `#${id}`,
        style: { 'background-color': '#6b7280', 'border-color': '#9ca3af' }
      })),
      ...blackNodes.filter(id => !cycleNodes.includes(id) && !pathNodes.includes(id)).map(id => ({
        selector: `#${id}`,
        style: { 'background-color': '#1f2937', 'border-color': '#374151' }
      })),

      // ── Generic highlight (current step) ──
      ...highlightEl.filter(id => !cycleNodes.includes(id) && !pathNodes.includes(id) && !grayNodes.includes(id)).map(id => ({
        selector: `#${id}`,
        style: { 'border-color': '#a78bfa', 'border-width': 3 }
      })),

      // ── Hover ──
      { selector: 'node:selected', style: { 'border-color': '#e2e8f0', 'border-width': 3 } },
    ]
  }

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="card-title flex items-center gap-2"><Icons.Graph width={20} height={20} /> Resource Allocation Graph</div>
        <span className="text-[10px] text-gray-600">Cytoscape.js · Drag nodes to rearrange</span>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-3 text-xs text-gray-500">
        <span><span className="inline-block w-3 h-3 rounded-full bg-indigo-500 mr-1 align-middle"></span>Process</span>
        <span><span className="inline-block w-3 h-2 rounded-sm bg-amber-600 mr-1 align-middle"></span>Resource</span>
        <span><span className="inline-block w-3 h-3 rounded-full bg-red-500 mr-1 align-middle"></span>Deadlock</span>
        <span><span className="inline-block w-3 h-3 rounded-full bg-emerald-600 mr-1 align-middle"></span>MST/Path</span>
        <span><span className="w-5 h-0.5 bg-indigo-500 inline-block mr-1 align-middle" style={{borderTop:'1px dashed #6366f1'}}></span>Request</span>
        <span><span className="w-5 h-0.5 bg-amber-500 inline-block mr-1 align-middle"></span>Assign</span>
      </div>

      <div ref={cyRef} className="flex-1 rounded-xl overflow-hidden bg-gray-950 border border-gray-800 min-h-[320px]" />

      <div className="text-center text-xs text-gray-700 mt-2">
        Click node for details · Drag to rearrange · Scroll to zoom
      </div>
    </div>
  )
}
