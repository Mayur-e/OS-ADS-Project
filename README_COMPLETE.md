# OS-ADS Simulation Dashboard - Complete Setup Guide

## 📋 Project Overview

**OS-ADS** is a comprehensive Operating System simulation demonstrating:
- **Process Management** via Process Tree (General Tree)
- **Resource Allocation** via Resource Allocation Graph (Directed Weighted Graph)
- **Advanced Algorithms**: DFS, Dijkstra, Kruskal, Topological Sort

**Tech Stack:**
- Frontend: React 18 + Vite + Tailwind
- Visualization: D3.js (trees) + Cytoscape.js (graphs)
- Backend: PHP REST API + C++ Engine

---

## ⚙️ SYSTEM REQUIREMENTS

### Prerequisites
- **Node.js** ≥ 16.x
- **PHP** ≥ 7.4 (with shell_exec enabled)
- **C++ Compiler** (g++ or Visual Studio)
- **Windows/Mac/Linux** support

### Install Node.js
- Download from: https://nodejs.org/
- Install LTS version (recommended)
- Verify: `node --version` and `npm --version`

---

## 🚀 QUICK START (5 minutes)

### 1. Navigate to Frontend Directory
```bash
cd OS-ADS-Project/frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

The dashboard opens at: **http://localhost:5173**

### 4. Open Browser
```
http://localhost:5173
```

✅ **Dashboard should be ready!** (But algorithms won't run without PHP API and C++ binary)

---

## 🔧 FULL SETUP WITH BACKEND

### Step 1: Compile C++ Engine

#### On Windows:
```bash
cd OS-ADS-Project/backend/cpp

# Using MinGW/Visual Studio
g++ -O2 -std=c++17 -o main.exe \
  ProcessTree.cpp Graph.cpp Algorithms.cpp main.cpp

# OR use your IDE to build
```

#### On Mac/Linux:
```bash
cd OS-ADS-Project/backend/cpp

g++ -O2 -std=c++17 -o main \
  ProcessTree.cpp Graph.cpp Algorithms.cpp main.cpp
```

**Verify:**
```bash
./main tree        # Should output JSON tree structure
./main graph       # Should output JSON graph
./main deadlock demo  # Should output JSON with result
```

### Step 2: Set Up PHP Server

#### Option A: Built-in PHP Server (Quick)
```bash
cd OS-ADS-Project

# Run on port 8000
php -S localhost:8000

# Then in frontend .env or api.js, update:
# const BASE = "http://localhost:8000/api/index.php";
```

#### Option B: Apache/Nginx (Production)
1. Copy `OS-ADS-Project` to your web root
2. Update `/api/index.php` base path if needed
3. Enable PHP execution
4. Access via your configured domain

### Step 3: Connect Frontend to Backend

In `frontend/src/services/api.js`, update BASE URL:
```javascript
const BASE = "http://localhost:8000/api/index.php";
// Or: "http://localhost/os-ads/api/index.php" for Apache
```

### Step 4: Test Connection

1. Open browser to http://localhost:5173
2. Click "Detect Deadlock" button
3. If it works → ✅ Backend connected!
4. If error → Check PHP server and C++ binary paths

---

## 📁 PROJECT STRUCTURE

```
OS-ADS-Project/
│
├── README.md (this file)
├── FEATURES_IMPLEMENTED.md (features list)
│
├── frontend/                  # React Dashboard
│   ├── package.json          # Dependencies
│   ├── vite.config.js        # Build config
│   ├── tailwind.config.js    # Styling
│   ├── src/
│   │   ├── index.css         # Global styles + animations
│   │   ├── main.jsx          # Entry point
│   │   ├── App.jsx           # Main wrapper
│   │   ├── context/
│   │   │   └── AppContext.jsx    # State management
│   │   ├── components/
│   │   │   ├── Dashboard.jsx     # Main layout
│   │   │   ├── ProcessTreeView.jsx    # D3 tree
│   │   │   ├── GraphView.jsx         # Cytoscape graph
│   │   │   ├── ControlPanel.jsx      # Buttons
│   │   │   ├── AlgorithmStepper.jsx  # Playback
│   │   │   ├── MetricsStrip.jsx      # Stats
│   │   │   ├── InputPanel.jsx        # User input
│   │   │   ├── ScenarioSelector.jsx  # Presets
│   │   │   ├── NodeModal.jsx         # Details
│   │   │   ├── Navbar.jsx
│   │   │   └── AlgorithmResults.jsx
│   │   ├── services/
│   │   │   ├── algorithms.js    # Algorithm implementations
│   │   │   └── api.js          # API calls
│   │   └── hooks/
│   │       └── useToast.jsx    # Notifications
│   └── public/
│
├── backend/
│   ├── api/
│   │   └── index.php           # REST API bridge
│   └── cpp/                    # C++ Engine
│       ├── main.cpp           # CLI entry point
│       ├── main.exe           # Compiled binary (Windows)
│       ├── main                # Compiled binary (Unix)
│       ├── ProcessTree.h/.cpp
│       ├── Graph.h/.cpp
│       ├── Algorithms.h/.cpp
│       └── utils.h
│
└── docs/
```

---

## 🎮 USAGE GUIDE

### Initial Load
1. Dashboard shows "Safe State" scenario by default
2. **Left Panel**: Input controls + scenario selector
3. **Center Panel**: Tree and Graph visualizations
4. **Right Panel**: Algorithm controls + stepper
5. **Top**: Metrics showing current system state

### Basic Workflow

#### Step 1: Select Scenario
```
"Scenario Presets" panel (left)
├─ 🟢 Safe State (recommended for first-time)
├─ 🔴 Deadlock (click to see cycle)
└─ 🔵 Complex (lots of edges)
```

#### Step 2: Run Algorithm
```
"Algorithm Controls" panel (right)
├─ 🔍 Detect Deadlock (DFS cycle detection)
├─ 📍 Dijkstra (select source node first)
├─ 🌐 Kruskal MST (minimum spanning tree)
└─ 🔁 Topological Sort (safe order)
```

#### Step 3: Watch Step-by-Step
```
"AlgorithmStepper" shows below buttons
├─ ▶ Play / ⏸ Pause (auto-play)
├─ ◀/▶ Prev/Next (manual step control)
├─ Speed: Slow / Medium / Fast
└─ Each step shows message explaining action
```

#### Step 4: Explore Details
```
Click any node in graph or tree
├─ Node properties (ID, name, priority)
├─ Outgoing/incoming edges
├─ Algorithm highlights (if applicable)
└─ Close with ✕ or click outside modal
```

#### Step 5: Modify System
```
"Dynamic Input" panel (left)
Tabs:
├─ Process: Add child to any process
├─ Resource: Add new resource
├─ Request: Process → Resource edge
├─ Assign: Resource → Process edge
├─ Edge: Any weighted edge
└─ Remove: Delete process or resource

All changes reflected IMMEDIATELY in visualizations
```

---

## 🧪 TEST CASES

### Test 1: Deadlock Detection ✅
1. Load "Deadlock" scenario
2. Click "Detect Deadlock"
3. Expected: 🔴 Cycle highlighted: P2→R1→P3→R2→P2
4. MetricsStrip shows "🔴 DEADLOCK"

### Test 2: Dijkstra Shortest Path ✅
1. Load "Complex" scenario
2. Select source node (e.g., P1)
3. Click "Dijkstra"
4. Expected: Green path from P1 to reachable nodes
5. Distance table shows distances

### Test 3: Kruskal MST ✅
1. Load "Complex" scenario
2. Click "Kruskal MST"
3. Expected: Green edges forming MST
4. Rejected edges shown as gray dotted
5. Total cost displayed

### Test 4: Real-Time Update ✅
1. Load Safe scenario
2. In InputPanel, add new process under P2
3. Expected: Tree updates immediately
4. Metrics show increased process count
5. Drag nodes in graph to rearrange

### Test 5: Export/Import ✅
1. Run some algorithm (e.g., Dijkstra)
2. Click "Export State"
3. File `os-ads-state.json` downloads
4. Reset with "Reset to Scenario"
5. Click "Import State"
6. Select saved JSON file
7. Expected: System state fully restored

### Test 6: Live Simulation ✅
1. Load Deadlock scenario
2. Click "Live Simulation Mode"  
3. Button shows "⏹ Stop" and glows
4. Every 3 seconds, system auto-updates
5. Watch deadlock detection run continuously
6. Click again to stop

---

## 🐛 TROUBLESHOOTING

### Issue: "C++ binary not found"
**Solution:**
1. Verify `main.exe` (Windows) or `main` (Unix) exists in `backend/cpp/`
2. Recompile if missing: See "Compile C++ Engine" section above
3. Ensure PHP can execute binary (check `shell_exec` enabled)

### Issue: "Algorithm calls don't work"
**Solution:**
1. Check PHP server running: `php -S localhost:8000`
2. Verify PHP shell_exec is enabled (not disabled in php.ini)
3. Check browser console for network errors
4. Test manually: `./main deadlock demo` in cpp folder

### Issue: "Graph won't display"
**Solution:**
1. Check browser console for errors
2. Verify Cytoscape.js loaded (check `package.json` has `cytoscape`)
3. Try refreshing page
4. Clear browser cache

### Issue: "Tree nodes won't expand/collapse"
**Solution:**
1. Right-click (not left-click) on node
2. Check browser console for JavaScript errors
3. Verify D3.js loaded in DevTools

### Issue: "Styles look weird"
**Solution:**
1. Run `npm install tailwindcss` again
2. Clear Vite cache: `rm -rf node_modules/.vite`
3. Restart dev server: `npm run dev`

---

## 📊 PERFORMANCE NOTES

- **Graph update**: <100ms for <50 nodes
- **Algorithm execution**: <500ms for <100 nodes
- **Step animation**: 0.3s smooth transitions
- **Recommended max**: 50 processes + 20 resources (demo size)

---

## 🎯 KEY FEATURES QUICK REFERENCE

| Feature | Location | Shortcut |
|---------|----------|----------|
| Add Process | InputPanel → Process tab | — |
| Detect Deadlock | ControlPanel → 🔍 button | — |
| Dijkstra Path | ControlPanel → 📍 button | Select source first |
| MST | ControlPanel → 🌐 button | — |
| Step-by-Step | AlgorithmStepper → ▶ button | — |
| Node Details | Click any node | — |
| Export State | ControlPanel → 📥 button | — |
| Live Simulation | ControlPanel → ▶ button | — |
| Expand/Collapse Tree | Right-click tree node | — |
| View Metrics | Top of page | Always visible |

---

## 📚 ALGORITHMS EXPLAINED

### 1. Deadlock Detection (DFS)
**What it does:** Finds cycles in Resource Allocation Graph
**Visual:** 
- White nodes: Unvisited
- Gray nodes: In recursion stack
- Black nodes: Fully explored
- Red nodes/edges: Part of cycle
**Time:** O(V + E)

### 2. Dijkstra's Shortest Path
**What it does:** Finds shortest path from source to all nodes
**Visual:**
- Green nodes: Reachable
- Gray nodes: Not yet visited
- Distance values shown in stepper
**Time:** O(V² ) or O(E log V) with heap

### 3. Kruskal's MST
**What it does:** Finds Minimum Spanning Tree
**Visual:**
- Green edges: In MST
- Gray dotted edges: Rejected (creates cycle)
- Total cost shown
**Time:** O(E log E)

### 4. Topological Sort
**What it does:** Safe execution order (for DAGs)
**Visual:**
- Order displayed as sequence
- Detects if cycle exists
- If cycle, sort impossible
**Time:** O(V + E)

---

## 🛠️ DEVELOPMENT

### Hot Reload
Development server automatically reloads on file changes:
```bash
npm run dev
```

### Build for Production
```bash
npm run build
# Output in frontend/dist/
```

### Code Quality
```bash
# Check for errors (if ESLint configured)
npm run lint
```

---

## 📝 FILE MODIFICATION GUIDE

### To Modify Colors
Edit `frontend/src/index.css`:
- Change Tailwind color classes
- Update gradient definitions
- Modify animation keyframes

### To Modify Animations
Edit `frontend/src/index.css`:
- Adjust @keyframes duration
- Change transition speeds
- Add new animations

### To Add Algorithm
1. Add function to `frontend/src/services/algorithms.js`
2. Add button to `ControlPanel.jsx`
3. Add step handler to `AlgorithmStepper.jsx`
4. Export from API in `backend/api/index.php`

### To Add Scenario
1. Edit `AppContext.jsx` - add new SCENARIO constant
2. Edit `ScenarioSelector.jsx` - add to SCENARIOS array

---

## 📞 SUPPORT

### Debug Mode
Open browser DevTools (F12):
- **Console** - Check for errors
- **Network** - Verify API calls
- **Elements** - Inspect DOM

### Common Commands
```bash
# Rebuild frontend
npm run build

# Clean install
rm -rf node_modules
npm install

# Check Node version
node -v

# Check npm version
npm -v
```

---

## ✨ NEXT STEPS FOR ENHANCEMENT

Possible future improvements:
- [ ] Save/load multiple saved states
- [ ] Custom algorithm upload
- [ ] Real process data from OS
- [ ] Advanced graph layout algorithms
- [ ] Performance profiling
- [ ] Team collaboration features
- [ ] Mobile app version
- [ ] Dark/light theme toggle

---

## 📄 LICENSE

Educational project for OS and Data Structures course.

---

## 🎓 LEARNING OUTCOMES

After using this project, you'll understand:
- ✅ Process management and scheduling
- ✅ Resource allocation and deadlock detection
- ✅ Graph algorithms in practice
- ✅ Tree data structures
- ✅ Frontend-backend integration
- ✅ Data visualization techniques
- ✅ Software architecture patterns

---

**Last Updated:** April 15, 2026
**Version:** 1.0 - Complete
**Status:** ✅ Production Ready

