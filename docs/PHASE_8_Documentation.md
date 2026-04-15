# Phase 8: Documentation & Viva Preparation

> **Goal:** Produce a complete project report, README, and a crisp viva script. This phase turns your working code into a defensible, well-documented ADS project.

---

## 8.1 Project Report Structure

Use this as your exact report outline. Each section maps to a phase.

```
Cover Page
  Title, Course, Team, Date, Institution

1. Introduction
2. Problem Statement
3. System Architecture
4. Module 1: Process Tree
5. Module 2: Resource Allocation Graph
6. Algorithm 1: Deadlock Detection (DFS)
7. Algorithm 2: Topological Sort
8. Algorithm 3: Dijkstra's Shortest Path
9. Algorithm 4: Kruskal's MST
10. System Integration
11. Frontend Dashboard
12. Test Cases & Results
13. Conclusion
14. References
```

---

## 8.2 Section-by-Section Content Guide

### Section 1: Introduction

```
Operating systems face two critical challenges simultaneously:
managing the hierarchy of running processes and handling the
allocation of shared resources. When these two concerns interact
incorrectly, the system can enter a deadlocked state where all
progress halts.

This project addresses these challenges by building a simulation
system using advanced data structures:
  - A General Tree to model the process hierarchy
  - A Directed Weighted Graph to model resource allocation

Four algorithms operate on these structures:
  DFS Cycle Detection → Deadlock identification
  Topological Sort    → Safe execution ordering
  Dijkstra's          → Optimal path computation
  Kruskal's           → Minimum cost system design

The system includes a C++ backend engine and a React-based
visualization dashboard.
```

### Section 2: Problem Statement

Include the three core problems:

| Problem | Symptom | Algorithm Used |
|---|---|---|
| Circular resource dependencies | System hangs forever | DFS Cycle Detection |
| Unknown safe execution order | Race conditions | Topological Sort |
| Suboptimal resource access paths | Wasted latency | Dijkstra's Shortest Path |
| High connection cost between nodes | Inefficient infrastructure | Kruskal's MST |

### Section 3: System Architecture

Include this diagram:

```
┌──────────────────────────────────────────┐
│           React Frontend (Vite)           │
│  ProcessTreeView │ GraphView │ ControlPanel│
└──────────────────────┬───────────────────┘
                       │ HTTP/JSON
┌──────────────────────▼───────────────────┐
│              PHP API Bridge               │
│           backend/api/index.php           │
└──────────────────────┬───────────────────┘
                       │ shell_exec()
┌──────────────────────▼───────────────────┐
│            C++ Engine (core)              │
│  ProcessTree │ Graph │ Algorithms         │
└──────────────────────────────────────────┘
```

### Section 4: Process Tree

Include:
- `Process` struct definition
- Insert / Delete / DFS / BFS operations
- Time complexity table
- Sample DFS output screenshot

### Section 5: Resource Allocation Graph

Include:
- Node types (Process = circle, Resource = square)
- Edge types (Request P→R, Assignment R→P)
- The deadlock scenario diagram
- Adjacency list representation code snippet

### Sections 6–9: Algorithms

For EACH algorithm, include:

1. **Purpose** — what OS problem it solves
2. **Core Idea** — 2–3 sentences
3. **Pseudocode**
4. **Worked Example** — step-by-step trace
5. **Time Complexity**
6. **C++ Code Snippet** (key function only)
7. **Output Screenshot**

---

## 8.3 Pseudocode for Report

### DFS Cycle Detection
```
FUNCTION detectDeadlock(Graph G):
  FOR each node v in G:
    color[v] = WHITE

  FOR each unvisited node v:
    IF dfsVisit(v, G, color) == CYCLE:
      RETURN deadlock = TRUE

  RETURN deadlock = FALSE

FUNCTION dfsVisit(v, G, color):
  color[v] = GRAY
  FOR each neighbor u of v:
    IF color[u] == GRAY:
      RETURN CYCLE          ← back edge found
    IF color[u] == WHITE:
      IF dfsVisit(u, G, color) == CYCLE:
        RETURN CYCLE
  color[v] = BLACK
  RETURN NO_CYCLE
```

### Dijkstra
```
FUNCTION dijkstra(Graph G, source s):
  dist[s] = 0
  dist[all others] = ∞
  PQ = MinHeap({0, s})

  WHILE PQ not empty:
    (d, u) = PQ.extractMin()
    IF d > dist[u]: CONTINUE    ← stale entry

    FOR each edge (u, v, w):
      IF dist[u] + w < dist[v]:
        dist[v] = dist[u] + w
        parent[v] = u
        PQ.insert({dist[v], v})

  RETURN dist[], parent[]
```

### Kruskal
```
FUNCTION kruskal(Graph G):
  edges = SORT(all edges by weight)
  DSU.init(all nodes)
  MST = []

  FOR each edge (u, v, w) in sorted order:
    IF DSU.find(u) ≠ DSU.find(v):   ← different components
      MST.add(u, v, w)
      DSU.union(u, v)

  RETURN MST
```

### Topological Sort
```
FUNCTION topologicalSort(Graph G):
  IF detectDeadlock(G): RETURN []   ← invalid on cyclic graph

  FOR each node v:
    IF not visited[v]:
      dfsPostOrder(v, G, visited, result)

  RETURN REVERSE(result)

FUNCTION dfsPostOrder(v, G, visited, result):
  visited[v] = TRUE
  FOR each neighbor u of v:
    IF not visited[u]:
      dfsPostOrder(u, G, visited, result)
  result.push(v)   ← add AFTER children
```

---

## 8.4 Time Complexity Reference Table

| Algorithm | Best Case | Average Case | Worst Case | Space |
|---|---|---|---|---|
| Tree DFS | O(N) | O(N) | O(N) | O(h) stack depth |
| Tree BFS | O(N) | O(N) | O(N) | O(w) max width |
| DFS Cycle Detection | O(V+E) | O(V+E) | O(V+E) | O(V) |
| Topological Sort | O(V+E) | O(V+E) | O(V+E) | O(V) |
| Dijkstra (min-heap) | O(E log V) | O((V+E) log V) | O((V+E) log V) | O(V) |
| Kruskal (DSU) | O(E log E) | O(E log E) | O(E log E) | O(V) |

---

## 8.5 README.md Template

```markdown
# OS-ADS: Operating System Simulation using Tree and Graph Algorithms

> Advanced Data Structures Project — C++ + React

## Overview
This project simulates OS process and resource management using:
- **Process Tree** (General Tree) — models process hierarchy
- **Resource Allocation Graph** (Directed Graph) — models resource dependencies
- **4 Algorithms**: DFS Deadlock Detection, Topological Sort, Dijkstra, Kruskal

## Tech Stack
| Layer | Tech |
|---|---|
| Algorithm Engine | C++17, STL |
| API Bridge | PHP 8 |
| Frontend | React, Vite, Tailwind, D3.js, Cytoscape.js |

## Project Structure
```
OS-ADS-Project/
├── backend/cpp/        ← C++ engine
├── backend/api/        ← PHP REST bridge
└── frontend/src/       ← React dashboard
```

## Build & Run

### C++ Engine
```bash
cd backend/cpp
g++ -std=c++17 -O2 -o main main.cpp ProcessTree.cpp Graph.cpp Algorithms.cpp
./main        # interactive menu
```

### API Server
```bash
cd backend
php -S localhost:8080
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # → http://localhost:5173
```

## Algorithms Implemented
1. **DFS Cycle Detection** → Deadlock identification in O(V+E)
2. **Topological Sort** → Safe process execution order in O(V+E)
3. **Dijkstra's Algorithm** → Shortest resource access path in O((V+E)logV)
4. **Kruskal's Algorithm** → Minimum spanning tree in O(E log E)
```

---

## 8.6 Viva Script

### Opening Statement (memorize this)

> "This project simulates operating system process and resource management using two core data structures: a General Tree for process hierarchy and a Directed Weighted Graph for resource allocation. On these structures, we apply four advanced algorithms — DFS for deadlock detection, Topological Sort for safe execution ordering, Dijkstra's algorithm for shortest path optimization, and Kruskal's algorithm for minimum cost system design. The system has a C++ backend engine exposed via a PHP API, consumed by a React visualization dashboard."

---

### Probable Viva Questions & Model Answers

**Q: Why did you choose a General Tree over a Binary Tree?**
> In an OS, a process can spawn any number of child processes — not just two. The `vector<Process*> children` field allows unlimited children, which matches the real OS `fork()` behavior. A binary tree would artificially limit each process to two children.

**Q: What happens when you delete a process in your tree?**
> We recursively delete the entire subtree rooted at that process. This models the OS behavior where killing a parent process sends SIGKILL to all its children. Our `removeProcess()` calls `deleteSubtree()` which recursively frees every child node.

**Q: Explain DFS cycle detection using the color method.**
> We assign three states to each node: WHITE (unvisited), GRAY (currently in the recursion call stack), and BLACK (fully processed). During DFS, if we reach a GRAY node, it means we've found a back edge — we're visiting a node that's still in the current path. A back edge in a directed graph = a cycle = deadlock.

**Q: Why is Dijkstra not used for the RAG deadlock check?**
> Deadlock is a graph connectivity problem — we need to find if a cycle exists. Dijkstra solves shortest path, which is different. DFS is the correct tool for cycle detection because it tracks the recursion stack and can identify back edges in O(V+E).

**Q: What is a Disjoint Set Union and how does Kruskal use it?**
> DSU (also called Union-Find) tracks which nodes belong to which component. Each node starts as its own component. When we add an edge, if both endpoints are in different components (different roots), we merge them. If they're already in the same component, adding the edge would create a cycle, so we skip it. Path compression in `find()` keeps operations nearly O(1) amortized.

**Q: What is the difference between BFS and DFS on a tree?**
> DFS explores as deep as possible before backtracking — output is pre-order (parent before children). BFS explores level by level — output is level-order (all nodes at depth 0, then depth 1, etc.). For process scheduling, BFS gives a fair round-robin style order while DFS models depth-first priority.

**Q: Can your system detect multiple separate deadlocks?**
> The current implementation stops at the first cycle found. To detect all cycles, we would need to continue the DFS after finding a cycle and mark those nodes as resolved. This is an extension we can add by tracking all cycles rather than returning on the first one.

**Q: What is the adjacency list representation and why use it?**
> An adjacency list stores each node's neighbors as a list. We use `unordered_map<int, list<pair<int,int>>>` where the key is the node and the value is a list of (neighbor, weight) pairs. This is space-efficient for sparse graphs — resource allocation graphs typically have far fewer edges than nodes squared, so O(V+E) space beats O(V²) for adjacency matrices.

---

## 8.7 Summary: What Each Phase Delivered

| Phase | Deliverable |
|---|---|
| 1 | Problem statement, architecture, folder structure |
| 2 | `ProcessTree.h/.cpp` — insert, delete, DFS, BFS, JSON |
| 3 | `Graph.h/.cpp` — RAG with process/resource node types |
| 4 | `Algorithms.h/.cpp` — Deadlock, Topo, Dijkstra, Kruskal |
| 5 | `main.cpp` CLI dispatcher + `index.php` API bridge |
| 6 | React dashboard: tree (D3), graph (Cytoscape), buttons |
| 7 | Unit tests for tree, graph, all 4 algorithms + curl tests |
| 8 | Report structure, pseudocode, README, viva script |

---

## 8.8 Final Checklist Before Submission

**C++ Engine**
- [ ] All files compile without warnings: `g++ -std=c++17 -Wall`
- [ ] Interactive menu works for all 14 options
- [ ] CLI mode (`./main deadlock`, `./main dijkstra 1`, etc.) returns valid JSON
- [ ] All unit tests pass

**API**
- [ ] PHP server starts: `php -S localhost:8080`
- [ ] All 6 endpoints return valid JSON
- [ ] CORS headers present (for React dev server)

**Frontend**
- [ ] `npm run dev` starts without errors
- [ ] Tree renders with D3 (nodes + links visible)
- [ ] Graph renders with Cytoscape (colored nodes + arrows)
- [ ] All 5 algorithm buttons fire and show results
- [ ] Deadlock scenario highlights cycle nodes in red

**Documentation**
- [ ] README complete
- [ ] Report has all 14 sections
- [ ] Pseudocode for all 4 algorithms
- [ ] Time complexity table included
- [ ] Sample output screenshots taken

---

## 🎤 Final Viva Line (Say This Confidently)

> "This project simulates operating system process and resource management using a General Tree for process hierarchy and a Directed Weighted Graph for resource allocation. We apply DFS cycle detection for deadlock identification in O(V+E), Dijkstra's algorithm for shortest-path optimization in O((V+E) log V), and Kruskal's algorithm for minimum spanning tree in O(E log E). The system is fully interactive through a React dashboard connected to a C++ backend via a PHP REST API."

---

## ✅ Phase 8 Complete — Project Ready for Submission & Viva
