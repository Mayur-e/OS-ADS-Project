# 🖥️ OS-ADS: Operating System Advanced Data Structures Simulation

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D16.0-brightgreen)](https://nodejs.org/)
[![C++](https://img.shields.io/badge/C%2B%2B-14-blue)](https://cplusplus.com/)
[![React](https://img.shields.io/badge/react-18-blue)](https://react.dev/)
[![PHP](https://img.shields.io/badge/PHP-%3E%3D7.4-purple)](https://www.php.net/)

> **An interactive, full-stack simulation platform for operating system concepts using advanced data structures and algorithms.**

## 📋 Overview

**OS-ADS** is a comprehensive educational project that brings core operating system concepts to life through interactive visualizations and real-time algorithm execution:

- **Process Management** – Model parent-child process relationships using general trees
- **Resource Allocation** – Track process-resource dependencies using directed weighted graphs  
- **Deadlock Detection** – Identify circular dependencies using DFS cycle detection
- **Optimal Routing** – Find efficient resource paths using Dijkstra's algorithm
- **Safe Scheduling** – Determine execution orders using topological sort
- **Network Optimization** – Design minimum-cost connections with Kruskal's MST algorithm

Built with **C++ performance**, **PHP REST API**, and **React visualization** for a seamless full-stack learning experience.

---

## ⭐ Key Features

### 🎨 Interactive Visualizations
- Real-time tree rendering with **D3.js**
- Graph visualization with **Cytoscape.js**
- Animated algorithm step-by-step execution
- Dynamic highlighting for deadlock detection and MST results

### 🧠 Advanced Algorithms
| Algorithm | Use Case | Complexity |
|-----------|----------|-----------|
| **DFS Cycle Detection** | Deadlock identification | O(V + E) |
| **Dijkstra's Algorithm** | Shortest resource path | O((V + E) log V) |
| **Topological Sort** | Safe execution ordering | O(V + E) |
| **Kruskal's MST** | Minimum-cost connections | O(E log E) |

### 🚀 Modern Tech Stack
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Visualization:** D3.js + Cytoscape.js
- **Backend API:** PHP REST with CORS
- **Core Engine:** C++ 14 with optimizations
- **Build:** Vite (fast refresh, HMR)

### 🎓 Educational Value
- Perfect for OS courses and data structures learning
- Real-world problem-solving examples
- Full-stack development practice
- Interactive algorithm visualization

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────┐
│         React Frontend (Port 5173)               │
│  ┌────────────────────────────────────────────┐  │
│  │  Tree View (D3.js) │ Graph View (Cytoscape) │  │
│  │  Results Panel │ Control Panel              │  │
│  └────────────────────────────────────────────┘  │
└──────────────────┬───────────────────────────────┘
                   │ HTTP/REST
┌──────────────────▼───────────────────────────────┐
│     PHP REST API Bridge (Port 8000)              │
│   backend/api/index.php                         │
└──────────────────┬───────────────────────────────┘
                   │ shell_exec()
┌──────────────────▼───────────────────────────────┐
│      C++ Algorithm Engine (Compiled Binary)      │
│  ┌─────────────┐ ┌────────────┐ ┌───────────┐   │
│  │ ProcessTree │ │   Graph    │ │Algorithms │   │
│  │ (General)   │ │ (RAG/DAG)  │ │ (4 algos) │   │
│  └─────────────┘ └────────────┘ └───────────┘   │
└──────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
OS-ADS-Project/
├── backend/
│   ├── api/
│   │   └── index.php              # PHP REST API bridge
│   └── cpp/                       # C++ Core Engine
│       ├── ProcessTree.h/.cpp     # Process hierarchy (General Tree)
│       ├── Graph.h/.cpp           # Resource allocation graph
│       ├── Algorithms.h/.cpp      # All 4 algorithms
│       ├── main.cpp               # CLI dispatcher
│       ├── utils.h                # Utility functions
│       ├── test_tree.cpp          # Tree unit tests (4)
│       ├── test_graph.cpp         # Graph unit tests (4)
│       └── test_algorithms.cpp    # Algorithm tests (6)
│
├── frontend/                      # React + Vite
│   ├── src/
│   │   ├── components/            # React components
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProcessTreeView.jsx    # D3.js tree
│   │   │   ├── GraphView.jsx          # Cytoscape graph
│   │   │   ├── ControlPanel.jsx
│   │   │   ├── AlgorithmResults.jsx
│   │   │   └── ...
│   │   ├── services/
│   │   │   └── api.js             # Axios API layer
│   │   ├── pages/
│   │   │   └── Dashboard.jsx      # Main page
│   │   └── App.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── docs/                          # Documentation
    ├── PROJECT_REPORT.md
    └── CPP_CODE_EXPLANATION.md
```

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- **Node.js** ≥ 16.x
- **PHP** ≥ 7.4 (with `shell_exec` enabled)
- **C++ Compiler** (g++, clang, or MSVC)
- **Git**

### 1️⃣ Clone Repository
```bash
git clone https://github.com/yourusername/OS-ADS.git
cd OS-ADS-Project
```

### 2️⃣ Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 3️⃣ Start Development Server
```bash
npm run dev
```

### 4️⃣ Open Dashboard
Navigate to **`http://localhost:5173`** in your browser ✅

> Dashboard UI loads immediately! For full algorithm execution, follow the complete setup below.

---

## 🔧 Complete Setup (With Backend)

### Step 1: Compile C++ Engine

#### Windows
```powershell
cd OS-ADS-Project\backend\cpp

g++ -std=c++14 -O2 -Wall -o main.exe ^
  ProcessTree.cpp Graph.cpp Algorithms.cpp main.cpp

# Verify compilation
.\main.exe tree
```

#### macOS/Linux
```bash
cd OS-ADS-Project/backend/cpp

g++ -std=c++14 -O2 -Wall -o main \
  ProcessTree.cpp Graph.cpp Algorithms.cpp main.cpp

chmod +x main
./main tree
```

### Step 2: Verify C++ Binary

```bash
# Test tree generation (should output JSON)
./main tree

# Test graph generation
./main graph

# Test algorithm
./main deadlock demo
```

### Step 3: Start PHP Server

```bash
cd OS-ADS-Project

# Start on port 8000
php -S localhost:8000

# Keep this running in a separate terminal
```

### Step 4: Verify PHP Bridge

```bash
curl "http://localhost:8000/api/index.php?action=health"
# Should return: {"status":"ok"}
```

### Step 5: Make Sure Frontend Points to Backend

Verify in `frontend/src/services/api.js`:

```javascript
const BASE = "http://localhost:8000/api/index.php";
```

### Step 6: Start Frontend (in another terminal)

```bash
cd OS-ADS-Project/frontend
npm run dev
```

✅ **Full system ready at `http://localhost:5173`**

---

## 📖 Usage

### Dashboard Overview

1. **Navbar** – Project info, status indicators
2. **Process Tree** – Hierarchical process visualization (D3.js)
3. **Graph View** – Resource allocation graph (Cytoscape.js)
4. **Control Panel** – Algorithm buttons and settings
5. **Results** – Algorithm output and metrics

### Running Algorithms

1. **Select Scenario** – Choose from demo scenarios
2. **Click Algorithm Button** – e.g., "Check Safe State"
3. **Watch Animation** – Real-time visualization updates
4. **View Results** – Detailed algorithm output below
5. **Reset** – Start over with original state

### Example Scenarios

| Scenario | Description |
|----------|-------------|
| **Demo Tree** | Basic process hierarchy |
| **Demo Cycle** | Deadlock scenario (circular wait) |
| **Safe State** | Resource allocation in safe state |
| **Shortest Path** | Dijkstra origin selection |
| **MST** | Minimum spanning tree |

---

## 🧮 Algorithms Explained

### 1. DFS Deadlock Detection
**Problem:** Find circular resource dependencies  
**Solution:** 3-color DFS (WHITE → GRAY → BLACK)  
**Detects:** Back edges (GRAY → GRAY) = deadlock  
**Output:** Cycle path highlighted in red  
**Complexity:** O(V + E)

### 2. Topological Sort
**Problem:** Find safe execution order for processes  
**Solution:** Post-order DFS, reverse result  
**Fails:** If cycle detected (checked first)  
**Output:** Process execution sequence  
**Complexity:** O(V + E)

### 3. Dijkstra's Shortest Path
**Problem:** Find minimum-cost resource access  
**Solution:** Min-heap priority queue with relaxation  
**Output:** Distance table and paths  
**Complexity:** O((V + E) log V)

### 4. Kruskal's Minimum Spanning Tree
**Problem:** Minimize system connection costs  
**Solution:** Sort edges, greedily connect components (DSU)  
**Output:** MST edges with total cost  
**Complexity:** O(E log E)

---

## 🏷️ Data Structures

### Process Tree

```cpp
struct Process {
  int id;                    // PID (1 = init)
  string name;               // Process name
  int priority;              // Priority 1-10
  vector<Process*> children; // Child processes
};
```

**Real-world mapping:**
- `PID 1` = `init` (root, always exists)
- `P → Q fork()` = Q becomes child of P
- `P remove` = P and all descendants terminated

### Resource Allocation Graph (RAG)

```cpp
struct Graph {
  map<int, list<pair<int,int>>> adj;  // Adjacency list
  set<Edge> edges;                     // All edges
  map<int, NodeType> type;             // PROCESS or RESOURCE
};
```

**Semantics:**
- `Process ID` = 1–499
- `Resource ID` = 500+ (R1=500, R2=501, etc.)
- `P → R` = Process **requests** resource
- `R → P` = Resource **assigned** to process
- **Cycle** = P → R → P = Deadlock

---

## 📊 Testing

### Run All Tests

```bash
cd backend/cpp

# Tree tests
g++ -std=c++14 -o test_tree test_tree.cpp ProcessTree.cpp
./test_tree

# Graph tests
g++ -std=c++14 -o test_graph test_graph.cpp Graph.cpp
./test_graph

# Algorithm tests
g++ -std=c++14 -o test_algo test_algorithms.cpp \
  Graph.cpp Algorithms.cpp ProcessTree.cpp
./test_algo
```

### Test Coverage

- ✅ **14 unit tests** (all passing)
- ✅ Tree operations (add, remove, traversal)
- ✅ Graph operations (nodes, edges, removal)
- ✅ All 4 algorithms with various scenarios

---

## 🚀 Production Build

### Frontend

```bash
cd frontend
npm run build

# Output: dist/ folder
# Ready for deployment to any static host
```

### Deployment

1. **Frontend:** Deploy `dist/` to any static host (Vercel, Netlify, etc.)
2. **Backend:** Deploy `backend/` to server with PHP + C++ support
3. **Update API:** Set correct backend URL in environment

---

## 🐛 Troubleshooting

### Frontend won't load algorithms
- ✅ Verify PHP server running: `php -S localhost:8000`
- ✅ Check API URL in `frontend/src/services/api.js`
- ✅ Test API: `curl http://localhost:8000/api/index.php?action=tree`

### C++ compilation fails
- ✅ Check compiler: `g++ --version` (need C++14 or later)
- ✅ All files in same directory
- ✅ Try verbose: `g++ -v -std=c++14 -o main main.cpp ...`

### Binary won't execute
- ✅ Check permissions: `chmod +x backend/cpp/main` (Linux/Mac)
- ✅ Verify on Windows: `backend\cpp\main.exe tree`
- ✅ Check if binary exists: `ls -la backend/cpp/main`

### React dev server won't start
- ✅ Port 5173 in use? Change in `vite.config.js`
- ✅ Node version: `node --version` (need ≥16)
- ✅ Clean install: `rm -rf node_modules package-lock.json && npm install`

---

## 📚 Documentation
- **[CPP_CODE_EXPLANATION.md](docs/CPP_CODE_EXPLANATION.md)** – Code walkthroughs
- **Phase Documents** – Development milestones 

