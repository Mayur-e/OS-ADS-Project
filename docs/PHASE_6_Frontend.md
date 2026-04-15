# Phase 6: React Frontend – Visualization Dashboard

> **Goal:** Build a professional React dashboard that displays the Process Tree (D3.js), Resource Allocation Graph (Cytoscape.js), and algorithm results. Every component reads live data from the PHP API.

---

## 6.1 Tech Stack

| Library | Purpose |
|---|---|
| React + Vite | UI framework |
| Axios | HTTP calls to PHP API |
| D3.js | Process Tree rendering |
| Cytoscape.js + react-cytoscapejs | Graph rendering |
| Tailwind CSS | Styling |

### Install dependencies
```bash
cd frontend
npm install axios d3 cytoscape react-cytoscapejs
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

---

## 6.2 File: `src/services/api.js`

```js
import axios from "axios";

const BASE = "http://localhost/api/index.php";

export const fetchTree      = ()          => axios.get(`${BASE}?action=tree`);
export const fetchGraph     = ()          => axios.get(`${BASE}?action=graph`);
export const fetchDeadlock  = (mode)      => axios.get(`${BASE}?action=deadlock&mode=${mode}`);
export const fetchDijkstra  = (src)       => axios.get(`${BASE}?action=dijkstra&src=${src}`);
export const fetchKruskal   = ()          => axios.get(`${BASE}?action=kruskal`);
export const fetchTopo      = ()          => axios.get(`${BASE}?action=topo`);
```

---

## 6.3 File: `src/components/Navbar.jsx`

```jsx
export default function Navbar() {
  return (
    <nav className="bg-gray-900 text-white px-6 py-4 flex items-center gap-4 shadow-lg">
      <span className="text-2xl">⚙️</span>
      <h1 className="text-xl font-bold tracking-wide">
        OS-ADS Simulation
      </h1>
      <span className="ml-auto text-sm text-gray-400">
        Process & Resource Management using Trees + Graphs
      </span>
    </nav>
  );
}
```

---

## 6.4 File: `src/components/ProcessTreeView.jsx`

```jsx
import { useEffect, useRef } from "react";
import * as d3 from "d3";

// ─────────────────────────────────────────
//  Converts flat tree JSON from C++ into
//  D3 hierarchy and renders it as SVG
// ─────────────────────────────────────────
export default function ProcessTreeView({ data }) {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const width  = 560;
    const height = 400;
    const margin = { top: 30, right: 20, bottom: 20, left: 40 };

    // Clear previous render
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width",  width)
      .attr("height", height);

    const root = d3.hierarchy(data);
    const treeLayout = d3.tree()
      .size([width - margin.left - margin.right,
             height - margin.top  - margin.bottom]);

    treeLayout(root);

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // ── Links ──
    g.selectAll(".link")
      .data(root.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 2)
      .attr("d", d3.linkVertical()
        .x(d => d.x)
        .y(d => d.y)
      );

    // ── Nodes ──
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", d => `translate(${d.x},${d.y})`);

    node.append("circle")
      .attr("r", 18)
      .attr("fill", d => d.depth === 0 ? "#6366f1" : "#1e293b")
      .attr("stroke", "#6366f1")
      .attr("stroke-width", 2);

    node.append("text")
      .attr("dy", "0.35em")
      .attr("text-anchor", "middle")
      .attr("fill", "white")
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .text(d => `P${d.data.id}`);

    node.append("title")
      .text(d =>
        `PID: ${d.data.id}\nName: ${d.data.name || "—"}\nPriority: ${d.data.priority}`
      );

  }, [data]);

  return (
    <div className="bg-gray-800 rounded-xl p-4 shadow-inner">
      <h2 className="text-white font-semibold mb-3 text-sm uppercase tracking-widest">
        🌳 Process Tree
      </h2>
      {data
        ? <svg ref={svgRef} className="w-full" />
        : <p className="text-gray-400 text-sm">Loading tree...</p>
      }
    </div>
  );
}
```

---

## 6.5 File: `src/components/GraphView.jsx`

```jsx
import CytoscapeComponent from "react-cytoscapejs";

// ─────────────────────────────────────────
//  Converts C++ graph JSON to Cytoscape
//  elements format
// ─────────────────────────────────────────
function transformToCytoscape(graphData) {
  if (!graphData) return [];

  const elements = [];

  graphData.nodes.forEach(n => {
    elements.push({
      data: {
        id:    String(n.id),
        label: n.label,
        type:  n.type       // 'process' or 'resource'
      }
    });
  });

  graphData.edges.forEach(e => {
    elements.push({
      data: {
        source: String(e.source),
        target: String(e.target),
        label:  `w=${e.weight}`
      }
    });
  });

  return elements;
}

const stylesheet = [
  {
    selector: "node[type='process']",
    style: {
      "background-color": "#6366f1",
      "label":            "data(label)",
      "color":            "#fff",
      "font-size":        "12px",
      "font-weight":      "bold",
      "text-valign":      "center",
      "text-halign":      "center",
      "width":            40,
      "height":           40,
      "shape":            "ellipse",
    }
  },
  {
    selector: "node[type='resource']",
    style: {
      "background-color": "#f59e0b",
      "label":            "data(label)",
      "color":            "#000",
      "font-size":        "12px",
      "font-weight":      "bold",
      "text-valign":      "center",
      "text-halign":      "center",
      "width":            44,
      "height":           28,
      "shape":            "rectangle",
    }
  },
  {
    selector: "node.deadlock",
    style: { "background-color": "#ef4444" }
  },
  {
    selector: "node.mst",
    style: { "border-color": "#22c55e", "border-width": 3 }
  },
  {
    selector: "edge",
    style: {
      "width":              2,
      "line-color":         "#4b5563",
      "target-arrow-color": "#4b5563",
      "target-arrow-shape": "triangle",
      "curve-style":        "bezier",
      "label":              "data(label)",
      "font-size":          "10px",
      "color":              "#9ca3af",
    }
  },
  {
    selector: "edge.deadlock",
    style: {
      "line-color":         "#ef4444",
      "target-arrow-color": "#ef4444",
    }
  },
  {
    selector: "edge.mst",
    style: {
      "line-color":         "#22c55e",
      "target-arrow-color": "#22c55e",
      "width":              3,
    }
  }
];

export default function GraphView({ graphData, highlights }) {
  const elements = transformToCytoscape(graphData);

  // Apply CSS classes for highlights
  if (highlights?.deadlockCycle) {
    // Mark cycle nodes and edges
    highlights.deadlockCycle.forEach(nodeId => {
      const el = elements.find(e => e.data.id === String(nodeId));
      if (el) el.classes = "deadlock";
    });
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 shadow-inner">
      <h2 className="text-white font-semibold mb-3 text-sm uppercase tracking-widest">
        🔗 Resource Allocation Graph
      </h2>
      {graphData
        ? (
          <CytoscapeComponent
            elements={elements}
            stylesheet={stylesheet}
            layout={{ name: "cose", animate: true }}
            style={{ width: "100%", height: "380px" }}
          />
        )
        : <p className="text-gray-400 text-sm">Loading graph...</p>
      }
    </div>
  );
}
```

---

## 6.6 File: `src/components/AlgorithmResults.jsx`

```jsx
export default function AlgorithmResults({ result, type }) {
  if (!result) return null;

  const baseClass = "bg-gray-900 rounded-lg p-4 text-sm font-mono";

  // ── Deadlock ──
  if (type === "deadlock") {
    return (
      <div className={`${baseClass} border ${result.deadlock
        ? "border-red-500" : "border-green-500"}`}>
        <div className={`font-bold text-lg mb-2 ${result.deadlock
          ? "text-red-400" : "text-green-400"}`}>
          {result.deadlock ? "⚠ DEADLOCK DETECTED" : "✓ SAFE STATE"}
        </div>
        <p className="text-gray-300">{result.explanation}</p>
        {result.cycle?.length > 0 && (
          <div className="mt-2 text-red-300">
            Cycle nodes: {result.cycle.join(" → ")}
          </div>
        )}
      </div>
    );
  }

  // ── Dijkstra ──
  if (type === "dijkstra") {
    return (
      <div className={`${baseClass} border border-indigo-500`}>
        <div className="font-bold text-indigo-400 text-base mb-3">
          📍 Shortest Paths
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-gray-400 border-b border-gray-700">
              <th className="text-left py-1">Node</th>
              <th className="text-left py-1">Min Distance</th>
            </tr>
          </thead>
          <tbody>
            {result.distances?.map(d => (
              <tr key={d.node} className="border-b border-gray-800">
                <td className="py-1 text-white">{d.label}</td>
                <td className="py-1 text-indigo-300">
                  {d.distance === -1 ? "∞ (unreachable)" : d.distance}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // ── Kruskal ──
  if (type === "kruskal") {
    return (
      <div className={`${baseClass} border border-green-500`}>
        <div className="font-bold text-green-400 text-base mb-3">
          🌐 MST Edges (Kruskal)
        </div>
        {result.edges?.map((e, i) => (
          <div key={i} className="text-gray-300 mb-1">
            {e.labelU} ─── {e.labelV}
            <span className="text-green-400 ml-2">(cost={e.weight})</span>
          </div>
        ))}
        <div className="mt-3 font-bold text-yellow-400">
          Total Cost: {result.totalCost}
        </div>
      </div>
    );
  }

  // ── Topo ──
  if (type === "topo") {
    return (
      <div className={`${baseClass} border border-yellow-500`}>
        <div className="font-bold text-yellow-400 text-base mb-3">
          🔁 Execution Order (Topological Sort)
        </div>
        <div className="text-gray-300 flex flex-wrap gap-1 items-center">
          {result.order?.map((item, i) => (
            <span key={i}>
              <span className="bg-gray-700 px-2 py-1 rounded text-white">
                {item.label}
              </span>
              {i < result.order.length - 1 && (
                <span className="text-gray-500 mx-1">→</span>
              )}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
```

---

## 6.7 File: `src/components/ControlPanel.jsx`

```jsx
import { useState } from "react";
import { fetchDeadlock, fetchDijkstra, fetchKruskal, fetchTopo } from "../services/api";

export default function ControlPanel({ onResult, onHighlight }) {
  const [dijkstraSrc, setDijkstraSrc] = useState(1);
  const [loading, setLoading]         = useState("");

  const run = async (label, fn) => {
    setLoading(label);
    try {
      const res = await fn();
      onResult({ type: label, data: res.data });
      if (label === "deadlock" && res.data.deadlock) {
        onHighlight({ deadlockCycle: res.data.cycle });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading("");
    }
  };

  const btnBase = "px-4 py-2 rounded-lg font-semibold text-sm transition-all disabled:opacity-40";

  return (
    <div className="bg-gray-800 rounded-xl p-4 shadow-inner">
      <h2 className="text-white font-semibold mb-4 text-sm uppercase tracking-widest">
        ⚡ Algorithm Controls
      </h2>

      <div className="flex flex-wrap gap-3">

        {/* Deadlock — Demo (no deadlock) */}
        <button
          className={`${btnBase} bg-gray-700 hover:bg-red-600 text-white`}
          disabled={loading === "deadlock"}
          onClick={() => run("deadlock", () => fetchDeadlock("demo"))}
        >
          {loading === "deadlock" ? "Running..." : "🔍 Detect Deadlock (Safe)"}
        </button>

        {/* Deadlock — Actual deadlock */}
        <button
          className={`${btnBase} bg-red-700 hover:bg-red-500 text-white`}
          disabled={loading === "deadlock"}
          onClick={() => run("deadlock", () => fetchDeadlock("deadlock"))}
        >
          ⚠ Trigger Deadlock Scenario
        </button>

        {/* Dijkstra */}
        <div className="flex items-center gap-2">
          <label className="text-gray-400 text-sm">Source:</label>
          <input
            type="number"
            value={dijkstraSrc}
            onChange={e => setDijkstraSrc(Number(e.target.value))}
            className="w-16 bg-gray-700 text-white rounded px-2 py-1 text-sm"
            min={1}
          />
          <button
            className={`${btnBase} bg-indigo-700 hover:bg-indigo-500 text-white`}
            disabled={loading === "dijkstra"}
            onClick={() => run("dijkstra", () => fetchDijkstra(dijkstraSrc))}
          >
            {loading === "dijkstra" ? "Running..." : "📍 Run Dijkstra"}
          </button>
        </div>

        {/* Kruskal */}
        <button
          className={`${btnBase} bg-green-700 hover:bg-green-500 text-white`}
          disabled={loading === "kruskal"}
          onClick={() => run("kruskal", () => fetchKruskal())}
        >
          {loading === "kruskal" ? "Running..." : "🌐 Run Kruskal (MST)"}
        </button>

        {/* Topo Sort */}
        <button
          className={`${btnBase} bg-yellow-700 hover:bg-yellow-500 text-white`}
          disabled={loading === "topo"}
          onClick={() => run("topo", () => fetchTopo())}
        >
          {loading === "topo" ? "Running..." : "🔁 Topological Sort"}
        </button>

      </div>
    </div>
  );
}
```

---

## 6.8 File: `src/pages/Dashboard.jsx`

```jsx
import { useEffect, useState } from "react";
import { fetchTree, fetchGraph }   from "../services/api";
import ProcessTreeView             from "../components/ProcessTreeView";
import GraphView                   from "../components/GraphView";
import ControlPanel                from "../components/ControlPanel";
import AlgorithmResults            from "../components/AlgorithmResults";
import Navbar                      from "../components/Navbar";

export default function Dashboard() {
  const [treeData,   setTreeData]   = useState(null);
  const [graphData,  setGraphData]  = useState(null);
  const [algoResult, setAlgoResult] = useState(null);
  const [highlights, setHighlights] = useState({});

  // Load initial data from C++ engine via PHP
  useEffect(() => {
    fetchTree()  .then(r => setTreeData(r.data));
    fetchGraph() .then(r => setGraphData(r.data));
  }, []);

  const handleResult = ({ type, data }) => {
    setAlgoResult({ type, data });
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />

      <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Process Tree */}
        <ProcessTreeView data={treeData} />

        {/* Resource Allocation Graph */}
        <GraphView graphData={graphData} highlights={highlights} />

        {/* Control Panel — spans full width */}
        <div className="xl:col-span-2">
          <ControlPanel
            onResult={handleResult}
            onHighlight={setHighlights}
          />
        </div>

        {/* Algorithm Results — spans full width */}
        {algoResult && (
          <div className="xl:col-span-2">
            <AlgorithmResults
              result={algoResult.data}
              type={algoResult.type}
            />
          </div>
        )}

      </div>
    </div>
  );
}
```

---

## 6.9 File: `src/App.jsx`

```jsx
import Dashboard from "./pages/Dashboard";

export default function App() {
  return <Dashboard />;
}
```

---

## 6.10 Tailwind Config

```js
// tailwind.config.js
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 6.11 Final Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│  ⚙️  OS-ADS Simulation          Process & Resource Mgmt      │
├────────────────────────────┬────────────────────────────────┤
│                            │                                │
│   🌳 Process Tree           │   🔗 Resource Allocation Graph │
│   (D3.js hierarchy SVG)    │   (Cytoscape.js DAG)          │
│                            │                                │
│   P1                       │   P1●──→■R1──→●P2             │
│  /  \                      │   P2●──→■R2──→●P1  ← CYCLE?  │
│ P2   P3                    │                                │
│                            │                                │
├────────────────────────────┴────────────────────────────────┤
│  ⚡ Algorithm Controls                                        │
│  [Detect Deadlock] [⚠ Trigger] [📍 Dijkstra src=1] [🌐 MST] │
├─────────────────────────────────────────────────────────────┤
│  Result: ⚠ DEADLOCK DETECTED                                 │
│  Cycle: P1 → R1 → P2 → R2 → P1                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 6.12 Run Frontend

```bash
cd frontend
npm run dev
# → http://localhost:5173
```

---

## ✅ Phase 6 Complete → Proceed to Phase 7: Testing & Scenarios
