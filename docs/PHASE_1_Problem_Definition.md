# Phase 1: Problem Definition & System Design

> **Goal:** Clearly define what you're building, finalize architecture decisions, and set up the project skeleton before writing any algorithm code.

---

## 1.1 Problem Statement

Modern operating systems silently manage two overlapping concerns:

| Concern | OS Mechanism | This Project Models It Via |
|---|---|---|
| Process creation / termination | `fork()`, `exit()` | **Process Tree** |
| Resource ownership & requests | Mutex, semaphores | **Resource Allocation Graph** |

When these two systems interact incorrectly, classic OS failures occur:

- **Deadlock** – processes wait on each other forever (circular dependency)
- **Inefficient scheduling** – suboptimal execution order wastes CPU time
- **Resource fragmentation** – poor allocation raises system cost

This project simulates the above OS behavior using **Tree** and **Graph** data structures in C++, and applies four advanced algorithms to **detect**, **resolve**, and **optimize** system state.

---

## 1.2 Objectives

1. Represent process parent-child relationships using a **General Tree**
2. Represent process-resource dependencies using a **Directed Weighted Graph**
3. Detect deadlocks using **DFS cycle detection**
4. Determine safe execution order using **Topological Sort**
5. Find optimal resource access paths using **Dijkstra's Algorithm**
6. Minimize system connection cost using **Kruskal's Algorithm (MST)**
7. Visualize all of the above through a **React-based frontend dashboard**

---

## 1.3 System Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ ProcessTree  │  │  GraphView   │  │ ControlPanel  │  │
│  │  (D3.js)     │  │ (Cytoscape)  │  │  (Buttons)    │  │
│  └──────────────┘  └──────────────┘  └───────────────┘  │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (JSON)
┌────────────────────────▼────────────────────────────────┐
│                     PHP REST API                         │
│              backend/api/index.php                       │
└────────────────────────┬────────────────────────────────┘
                         │ shell_exec()
┌────────────────────────▼────────────────────────────────┐
│                   C++ Engine (core)                      │
│  ┌─────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │ ProcessTree │  │   Graph    │  │   Algorithms     │  │
│  │  .h / .cpp  │  │  .h / .cpp │  │   .h / .cpp      │  │
│  └─────────────┘  └────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

**Data Flow (one operation cycle):**
```
User clicks "Run Dijkstra"
  → React sends GET /api/index.php?action=dijkstra&src=1
    → PHP calls ./cpp/main dijkstra 1
      → C++ runs algorithm, prints JSON to stdout
    → PHP captures stdout, echoes JSON response
  → React parses JSON, updates GraphView component
```

---

## 1.4 Modules List

| Module | Language | Responsibility |
|---|---|---|
| `ProcessTree.h / .cpp` | C++ | Tree node struct, insert, delete, DFS, BFS |
| `Graph.h / .cpp` | C++ | Adjacency list, add/remove edges |
| `Algorithms.h / .cpp` | C++ | Deadlock detection, Dijkstra, Kruskal, Topo sort |
| `main.cpp` | C++ | CLI entry point, argument dispatch |
| `api/index.php` | PHP | REST bridge between frontend and C++ binary |
| `ProcessTree.jsx` | React | Tree visualization using D3.js |
| `GraphView.jsx` | React | Graph visualization using Cytoscape.js |
| `ControlPanel.jsx` | React | Buttons to trigger algorithms |
| `Dashboard.jsx` | React | Layout page composing all components |
| `api.js` | JS | Axios service layer |

---

## 1.5 Final Folder Structure

```
OS-ADS-Project/
│
├── backend/
│   ├── cpp/
│   │   ├── main.cpp
│   │   ├── ProcessTree.h
│   │   ├── ProcessTree.cpp
│   │   ├── Graph.h
│   │   ├── Graph.cpp
│   │   ├── Algorithms.h
│   │   ├── Algorithms.cpp
│   │   └── utils.h
│   │
│   ├── api/
│   │   └── index.php
│   │
│   └── data/
│       └── input.txt
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── ProcessTree.jsx
│       │   ├── GraphView.jsx
│       │   ├── ControlPanel.jsx
│       │   └── Navbar.jsx
│       ├── pages/
│       │   └── Dashboard.jsx
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       └── main.jsx
│
├── docs/
│   └── report.pdf
│
└── README.md
```

---

## 1.6 Data Representations

### Process (Tree Node)
```
Process {
  id       : int          // unique process ID
  children : Process*[]   // child processes (forked from this)
}
```

### Resource Allocation Graph Node Types
```
Node Type 1 → Process  (circle in diagram)
Node Type 2 → Resource (rectangle in diagram)

Edge Types:
  Process  → Resource  = REQUEST  edge  (P wants R)
  Resource → Process   = ASSIGNED edge  (R given to P)
```

### Edge (for Kruskal / Dijkstra)
```
Edge {
  u : int   // source node
  v : int   // destination node
  w : int   // weight / cost
}
```

---

## 1.7 Algorithm Summary

| Algorithm | Input | Output | Time Complexity |
|---|---|---|---|
| DFS Cycle Detection | Directed Graph | Deadlock: Yes/No | O(V + E) |
| Topological Sort | DAG | Execution order | O(V + E) |
| Dijkstra's Shortest Path | Weighted Graph + source | Distance to all nodes | O((V + E) log V) |
| Kruskal's MST | Edge list | MST edges + total cost | O(E log E) |
| Tree DFS | Process Tree | Pre/post-order output | O(N) |
| Tree BFS | Process Tree | Level-order output | O(N) |

---

## 1.8 Deliverables for Phase 1

- [x] Final problem statement written
- [x] System architecture diagram finalized
- [x] Folder structure created on disk
- [x] All module names and responsibilities decided
- [x] Data structures defined (before any code)
- [x] Algorithm selection justified

---

## 1.9 Setup Commands (Do This Now)

```bash
# Create folder structure
mkdir -p OS-ADS-Project/backend/cpp
mkdir -p OS-ADS-Project/backend/api
mkdir -p OS-ADS-Project/backend/data
mkdir -p OS-ADS-Project/frontend/src/components
mkdir -p OS-ADS-Project/frontend/src/pages
mkdir -p OS-ADS-Project/frontend/src/services
mkdir -p OS-ADS-Project/docs

# Initialize React frontend
cd OS-ADS-Project/frontend
npm create vite@latest . -- --template react
npm install
npm install axios cytoscape react-cytoscapejs d3

# Create empty C++ files
cd ../backend/cpp
touch main.cpp ProcessTree.h ProcessTree.cpp Graph.h Graph.cpp Algorithms.h Algorithms.cpp utils.h
```

---

## ✅ Phase 1 Complete → Proceed to Phase 2: Tree Module
