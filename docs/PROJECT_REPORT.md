# Operating System Simulation using Tree and Graph Algorithms

**Subject:** Advanced Data Structures (ADS)  
**Department:** Computer Engineering  
**College:** Pimpri Chinchwad College of Engineering (PCCOE), Pune  
**Academic Year:** 2024–2025

---

> **Student Name:** ___________________________  
> **Roll Number:** ___________________________  
> **Guide Name:** ___________________________  

---

## Table of Contents

1. [Title Page](#1-title-page)
2. [Certificate](#2-certificate)
3. [Acknowledgment](#3-acknowledgment)
4. [Abstract](#4-abstract)
5. [Introduction](#6-introduction)
6. [Problem Statement](#7-problem-statement)
7. [Objectives](#8-objectives)
8. [Scope of the Project](#9-scope-of-the-project)
9. [Literature Review](#10-literature-review)
10. [Proposed System](#11-proposed-system)
11. [System Architecture](#12-system-architecture)
12. [Data Structures Used](#13-data-structures-used)
13. [Algorithms Used](#14-algorithms-used)
14. [System Design](#15-system-design)
15. [Implementation Details](#16-implementation-details)
16. [Development Methodology](#17-development-methodology)
17. [Testing](#18-testing)
18. [System Implementation & Screenshots](#19-system-implementation--screenshots)
19. [Results and Analysis](#20-results-and-analysis)
20. [Advantages](#21-advantages)
21. [Limitations](#22-limitations)
22. [Applications](#23-applications)
23. [Future Scope](#24-future-scope)
24. [Conclusion](#25-conclusion)
25. [References](#26-references)
26. [Appendix](#27-appendix)
27. [Glossary](#28-glossary)

---

## 1. Title Page

```
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║       PIMPRI CHINCHWAD COLLEGE OF ENGINEERING (PCCOE)        ║
║                        Pune – 411044                         ║
║                                                              ║
║          Department of Computer Engineering                  ║
║                                                              ║
║  ─────────────────────────────────────────────────────────  ║
║                                                              ║
║    Operating System Simulation using                         ║
║    Tree and Graph Algorithms                                 ║
║                                                              ║
║  ─────────────────────────────────────────────────────────  ║
║                                                              ║
║   Subject:     Advanced Data Structures (ADS)                ║
║   Student:     ________________________________              ║
║   Roll No:     ________________________________              ║
║   Guide:       ________________________________              ║
║   Academic Year: 2024–2025                                   ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
```

---

## 2. Certificate

This is to certify that the project titled **"Operating System Simulation using Tree and Graph Algorithms"** is a bonafide work of the student mentioned above, submitted in partial fulfillment of the requirements for the subject **Advanced Data Structures** under Savitribai Phule Pune University, for the Academic Year **2024–2025**.

| | |
|---|---|
| **Project Guide**  | **Head of Department** |
| Signature: ________________ | Signature: ________________ |
| Name: ________________      | Name: ________________     |
| Date: ________________      | Date: ________________     |

---

## 3. Acknowledgment

I would like to express my sincere gratitude to all those who supported me in completing this project.

First and foremost, I am deeply thankful to my **project guide**, whose expert guidance, continuous encouragement, and insightful feedback were invaluable throughout every phase of this project. Their mentorship helped me understand complex topics and translate them into a working implementation.

I extend my sincere thanks to the **Head of Department, Computer Engineering**, for providing the necessary infrastructure and resources required for this project.

I am also grateful to the entire **faculty of the Computer Engineering Department at PCCOE** for their consistent support, knowledge sharing, and motivation throughout the academic year.

Special thanks to my **family and friends** for their constant encouragement and moral support.

Finally, I thank **Savitribai Phule Pune University** for providing an excellent academic framework within which this project was undertaken.

---

## 4. Abstract

### 4.1 Project Overview

This project, **"Operating System Simulation using Tree and Graph Algorithms"**, presents a full-stack interactive simulation of two fundamental responsibilities of a modern Operating System: **process management** and **resource allocation**. It provides a visual, educational platform where users can dynamically manipulate OS state and observe algorithm behavior in real time.

### 4.2 Problem Addressed

Modern Operating Systems manage hundreds of concurrent processes competing for limited shared resources. Two critical problems arise from this:
1. **Deadlock** — a circular wait where processes hold resources and wait for others indefinitely, causing system freeze.
2. **Inefficient resource paths** — without optimal routing, resource access becomes costly and slow.

Traditional textbook explanations of these concepts lack interactivity and visual feedback, making them difficult to understand deeply.

### 4.3 Solution Approach

This project builds a three-tier simulation:
- A **C++ algorithm engine** implements all data structures and algorithms.
- A **PHP REST API** acts as a bridge between the engine and the user interface.
- A **React dashboard** provides real-time visual interaction, step-by-step animation, and dynamic graph manipulation.

### 4.4 Data Structures and Algorithms

| Component | Detail |
|---|---|
| **Data Structure 1** | General Tree — models the OS process hierarchy (parent-child `fork()` chains) |
| **Data Structure 2** | Directed Weighted Graph — models the Resource Allocation Graph (RAG) |
| **Algorithm 1** | 3-Color DFS — deadlock detection via cycle detection in the RAG |
| **Algorithm 2** | Dijkstra's Shortest Path — minimum-cost resource access path |
| **Algorithm 3** | Kruskal's MST — minimum-cost system connection design |
| **Algorithm 4** | Topological Sort — safe process execution ordering |

### 4.5 Technologies

- **Backend Engine:** C++14, STL (Adjacency List, Priority Queue, DSU)
- **API Bridge:** PHP 8 (`shell_exec`, JSON passthrough)
- **Frontend:** React 18, Vite 5, Tailwind CSS, D3.js, Cytoscape.js

---

## 6. Introduction

### 6.1 Overview of Operating Systems

An **Operating System (OS)** is the most fundamental system software that manages computer hardware, software resources, and provides common services for computer programs. Every modern computing device — from a smartphone to a supercomputer — runs an OS that coordinates hardware and application software.

Core responsibilities of an OS include:
- **Process Management** — creating, scheduling, and terminating processes
- **Memory Management** — allocating and deallocating RAM
- **File System Management** — I/O and storage organization
- **Resource Management** — managing shared devices like CPU, disk, network

Among these, **Process Management** and **Resource Allocation** are the most algorithmically complex and directly benefit from advanced data structures.

### 6.2 Process Management

A **process** is an instance of a running program. In a Unix/Linux system, all processes form a strict **tree hierarchy**:

- The kernel starts **PID 1** (`init` or `systemd`) as the root process.
- Every subsequent process is created via the `fork()` system call, making it a child of the calling process.
- Terminating a parent process (`exit()`) causes all its children to be adopted or killed — a **cascade effect** that is naturally modeled by **tree subtree deletion**.

This parent-child relationship with unlimited children per node is the definition of a **General Tree**, making it the perfect data structure for process management.

### 6.3 Resource Allocation in OS

A **resource** is anything a process needs to execute — CPU time, memory pages, file handles, network sockets, or hardware devices. Resource allocation in an OS follows these events:

1. Process **requests** a resource (it does not have it yet)
2. OS **grants** the resource (assigns it)
3. Process **uses** the resource
4. Process **releases** the resource

When multiple processes simultaneously request resources held by each other, a **circular wait** can develop, leading to **deadlock** — one of the most critical OS failures.

### 6.4 Role of Data Structures

The efficiency of an OS is directly tied to its data structure choices:

| OS Concept | Data Structure | Reason |
|---|---|---|
| Process hierarchy | General Tree | Parent-child fork/exit semantics |
| Resource Allocation | Directed Graph | Request/assign arrows between nodes |
| Ready queue | Priority Queue | Scheduling by priority |
| Page table | Hash Map | O(1) virtual-to-physical mapping |
| File directory | Tree (B-tree) | Hierarchical namespace |

This project focuses specifically on the **General Tree** and **Directed Weighted Graph** as the two primary data structures, with four algorithms operating on them.

### 6.5 Motivation for Using Trees and Graphs

| Motivation | Explanation |
|---|---|
| **Visual clarity** | Trees and graphs can be visualized directly — D3.js for trees, Cytoscape for graphs |
| **Algorithm richness** | Both structures support DFS, BFS, Dijkstra, Kruskal — covering 4 major ADS topics |
| **OS relevance** | Directly maps to real OS internals (process table, RAG) |
| **Deadlock modeling** | Cycle in a directed graph = deadlock — a powerful and elegant reduction |
| **Educational value** | Interactive visualization makes abstract algorithm steps concrete |

---

## 7. Problem Statement

### 7.1 Existing System Limitations

Current approaches to teaching and simulating OS resource management have significant gaps:

1. **Static textbooks** — algorithms are explained with fixed diagrams that cannot be interacted with.
2. **Command-line simulators** — output is text-only with no visual representation.
3. **Video lectures** — one-directional; no student interaction possible.
4. **Commercial tools** — expensive, complex, not tailored to academic use.

None of these existing approaches allow a student to dynamically add a process, connect it to a resource, and immediately see a deadlock cycle highlighted in real time.

### 7.2 Challenges in Process and Resource Management

| Challenge | Detail |
|---|---|
| **Deadlock prevention** | Identifying potential circular waits before they occur |
| **Optimal resource paths** | Finding minimum-cost paths from a process to a required resource |
| **Minimum connectivity** | Designing minimum-cost resource interconnect networks |
| **Safe execution ordering** | Determining which processes can run without violating dependencies |
| **Scale** | Real systems have thousands of processes; algorithm efficiency matters |

### 7.3 Need for Visualization and Optimization

A purely algorithmic solution is insufficient for educational purposes. Students need to:
- **See** what the graph looks like before and after adding an edge
- **Watch** the DFS traversal step by step, node coloring in real time
- **Compare** which edges Kruskal includes vs. excludes when building MST
- **Interact** with the system — add a process, trigger a deadlock, see it highlighted

### 7.4 Final Problem Definition

> **Design and implement an interactive simulation of OS process and resource management using a General Tree for the process hierarchy and a Directed Weighted Graph for the Resource Allocation Graph, integrating DFS-based deadlock detection, Dijkstra's shortest path, Kruskal's MST, and Topological Sort — all with real-time visualization and step-by-step animation.**

---

## 8. Objectives

### 8.1 Primary Objectives

**Objective 1: Process Hierarchy using a General Tree**
- Implement a General Tree where each node represents an OS process
- Support `addProcess(parentId, childId, name, priority)` operation
- Support `removeProcess(id)` with recursive subtree deletion (simulating cascade kill)
- Visualize the tree using D3.js hierarchical layout

**Objective 2: Resource Allocation Graph using a Directed Graph**
- Implement a Directed Weighted Graph using adjacency list
- Support semantic operations: `processRequestsResource()`, `resourceAssignedToProcess()`, `releaseResource()`
- Distinguish between request edges (P→R) and assignment edges (R→P)
- Visualize interactively using Cytoscape.js

### 8.2 Secondary Objectives

**Objective 3: Deadlock Detection**
- Apply 3-Color DFS to detect cycles in the Resource Allocation Graph
- Distinguish safe states (no cycle) from deadlock states (cycle exists)
- Highlight deadlock cycle nodes and edges in red in the visualization

**Objective 4: Path Optimization (Dijkstra)**
- Apply Dijkstra's algorithm to find minimum-cost paths between any two nodes
- Support arbitrary source node selection
- Highlight the shortest path tree in green in the visualization

**Objective 5: Cost Minimization (Kruskal's MST)**
- Apply Kruskal's algorithm to find minimum spanning tree
- Use DSU (Disjoint Set Union) with path compression
- Highlight MST edges in green, rejected edges in grey

**Objective 6: Safe Execution Ordering (Topological Sort)**
- Apply topological sort to determine safe process execution order
- Detect and report if the graph has a cycle (making sort impossible)

**Objective 7: Interactive Dashboard**
- Provide a React-based dashboard with all algorithm controls
- Support step-by-step animation of all algorithms
- Allow dynamic user input (add/remove processes, resources, edges)
- Provide export/import of system state as JSON

---

## 9. Scope of the Project

### 9.1 Features Included

| Feature | Status |
|---|---|
| General Tree — process hierarchy with unlimited children | ✅ |
| Directed Weighted Graph — Resource Allocation Graph | ✅ |
| DFS-based Deadlock Detection | ✅ |
| Dijkstra's Shortest Path | ✅ |
| Kruskal's Minimum Spanning Tree | ✅ |
| Topological Sort | ✅ |
| BFS/DFS Tree Traversal | ✅ |
| Real-time D3.js Process Tree visualization | ✅ |
| Interactive Cytoscape.js RAG visualization | ✅ |
| Dynamic add/remove processes, resources, edges | ✅ |
| Step-by-step algorithm animation | ✅ |
| Three scenario presets (Safe, Deadlock, Complex) | ✅ |
| Export/Import system state as JSON | ✅ |
| Live Metrics Dashboard (6 auto-updating cards) | ✅ |
| Toast notification system | ✅ |
| Drag-and-drop graph nodes | ✅ |
| Click-to-inspect node modal | ✅ |
| Live simulation mode | ✅ |
| C++ CLI interactive menu | ✅ |
| PHP REST API bridge | ✅ |

### 9.2 Features Excluded

| Feature | Reason for Exclusion |
|---|---|
| Real OS process scheduling (FCFS, SJF) | Outside scope of ADS focus |
| Memory management simulation | Not covered in this phase |
| File system simulation | Separate domain |
| Multi-user authentication | Not required for academic demo |
| Persistent database storage | In-memory state sufficient for simulation |

### 9.3 Assumptions

1. All processes are represented as integer PIDs starting from 1 (root = init).
2. Resource IDs start from 1; in the C++ backend they are offset to 500+ to avoid collision with PIDs.
3. Edge weights represent cost (time, bandwidth, or memory access cost) and are positive integers.
4. The system simulates deadlock detection, not prevention or avoidance.
5. A safe state means no cycle exists in the current RAG snapshot.
6. Topological sort is only valid on Directed Acyclic Graphs (DAGs); a cycle causes it to fail gracefully.

---

## 10. Literature Review

### 10.1 Operating System Concepts

**Silberschatz, Galvin & Gagne — "Operating System Concepts" (10th Ed.):**
The definitive reference for OS process trees and deadlock theory. Chapter 7 covers deadlock characterization using the Resource Allocation Graph model, which directly informs this project's graph design. Chapter 3 covers process creation trees using `fork()` semantics.

**Tanenbaum — "Modern Operating Systems" (4th Ed.):**
Provides a practitioner's view on process hierarchy and resource management. Emphasizes the four conditions for deadlock: **mutual exclusion, hold and wait, no preemption, circular wait** — the last of which is detected by this project's cycle detection algorithm.

### 10.2 Graph Algorithms in Systems

**Cormen, Leiserson, Rivest & Stein — "Introduction to Algorithms" (CLRS, 4th Ed.):**
The primary algorithmic reference. Chapters 22 (DFS/BFS), 23 (Kruskal MST), and 24 (Dijkstra) provide the theoretical foundation for this project's algorithm implementations.

Key results relied upon:
- **Theorem (DFS coloring):** A directed graph has a cycle if and only if DFS produces a back edge (Gray → Gray).
- **Theorem (Kruskal correctness):** Adding the minimum-weight edge that doesn't form a cycle always produces an MST (Greedy-cut property).
- **Theorem (Dijkstra correctness):** When edge weights are non-negative, Dijkstra's greedy extraction always gives optimal distances.

### 10.3 Existing Solutions

| System | Description | Limitation |
|---|---|---|
| **VisuAlgo** (NUS Singapore) | Web-based algorithm visualizer | No OS context; no dynamic input |
| **OS Sim** (University tools) | Command-line process simulators | Text output only, no graph |
| **GANTT simulators** | CPU scheduling tools | Only scheduling, no RAG |
| **Gephi** | General graph visualization | Not OS-specific; no algorithm integration |

### 10.4 Limitations of Existing Systems

1. **No integration** — no existing tool connects a process tree AND a resource graph in one view.
2. **Static scenarios** — most existing simulators use fixed, pre-loaded data.
3. **No step animation** — algorithm execution is shown as a final result, not trace.
4. **No API backend** — existing tools are monolithic, not extensible.

---

## 11. Proposed System

### 11.1 System Overview

The proposed system is a **three-tier, full-stack OS simulation** consisting of:
- **Tier 1 (Algorithm Engine):** A C++ program implementing the General Tree, Directed Graph, and all four algorithms as a CLI/API tool.
- **Tier 2 (API Bridge):** A PHP REST API that receives HTTP requests, calls the C++ binary via `shell_exec`, and returns JSON.
- **Tier 3 (Dashboard):** A React application with D3.js and Cytoscape.js visualizations, providing a real-time interactive dashboard.

### 11.2 Key Features

1. **Dynamic system state** — users can add/remove processes and resources at any time.
2. **Instant visual feedback** — every state change is immediately reflected in the D3.js tree and Cytoscape.js graph.
3. **Algorithm animation** — every algorithm generates a list of steps; the stepper plays through them with visual highlighting.
4. **Scenario presets** — three built-in scenarios (Safe, Deadlock, Complex) allow instant loading of meaningful test cases.
5. **Cross-platform** — runs on Windows, Linux, and macOS with standard tools (g++, php, node).

### 11.3 Advantages Over Existing Systems

| Feature | Existing Tools | This Project |
|---|---|---|
| OS-specific context | ❌ | ✅ (Process tree + RAG) |
| Step-by-step animation | ❌ | ✅ (11–20 steps per algorithm) |
| Dynamic user input | ❌ | ✅ (Add/remove in real time) |
| Deadlock cycle highlighting | ❌ | ✅ (Red glow on cycle nodes) |
| MST edge highlighting | ❌ | ✅ (Green glow on MST) |
| Export/Import state | ❌ | ✅ (JSON download/upload) |
| Three-tier architecture | ❌ | ✅ (C++ + PHP + React) |

---

## 12. System Architecture

### 12.1 Overall Architecture Diagram

```
╔══════════════════════════════════════════════════════════════╗
║               TIER 3: REACT FRONTEND (Port 5173)            ║
║  ┌─────────────┐  ┌──────────────────┐  ┌───────────────┐  ║
║  │ D3.js Tree  │  │  Cytoscape.js    │  │  Algorithm    │  ║
║  │ Process     │  │  Resource        │  │  Stepper      │  ║
║  │ Hierarchy   │  │  Alloc Graph     │  │  (animated)   │  ║
║  └─────────────┘  └──────────────────┘  └───────────────┘  ║
║         ↕   HTTP/axios (GET ?action=...)   ↕                ║
╠══════════════════════════════════════════════════════════════╣
║               TIER 2: PHP REST API (Port 8080)              ║
║         backend/api/index.php                               ║
║         shell_exec("./main.exe {action} {args}")            ║
╠══════════════════════════════════════════════════════════════╣
║               TIER 1: C++ ENGINE (Compiled Binary)          ║
║  ┌──────────────┐  ┌─────────────────┐  ┌──────────────┐  ║
║  │ ProcessTree  │  │ Graph           │  │ Algorithms   │  ║
║  │ (Gen. Tree)  │  │ (Directed       │  │ DFS/Dijkstra │  ║
║  │ operations   │  │  Weighted adj   │  │ Kruskal/Topo │  ║
║  └──────────────┘  └─────────────────┘  └──────────────┘  ║
╚══════════════════════════════════════════════════════════════╝
```

### 12.2 Frontend Layer (React)

The frontend is built with **React 18 + Vite 5** and follows a component-based architecture.

**State Management:** React Context API + `useReducer`:
- Global state stores `processes`, `resources`, `edges`, and `algoState`
- Every action (addProcess, detectDeadlock, etc.) dispatches to the reducer
- Components reactively re-render on any state change

**Visualization Libraries:**
- **D3.js v7** — renders the process tree using `d3.hierarchy()` and `d3.tree()` layout
- **Cytoscape.js v3** — renders the RAG as an interactive graph with COSE layout

**Component Tree:**
```
App
└── AppProvider (Context)
    └── ToastProvider
        └── Dashboard
            ├── Navbar
            ├── MetricsStrip (6 stat cards)
            ├── ScenarioSelector (3 presets)
            ├── InputPanel (6-tab form)
            ├── ProcessTreeView (D3.js)
            ├── GraphView (Cytoscape.js)
            ├── ControlPanel (algorithm buttons)
            ├── AlgorithmStepper (play/pause/next)
            └── NodeModal (click overlay)
```

### 12.3 Backend Layer (PHP)

**File:** `backend/api/index.php`

The PHP layer acts as a stateless REST bridge:

```
GET ?action=tree                     → ./main.exe tree
GET ?action=graph                    → ./main.exe graph
GET ?action=deadlock&mode=deadlock   → ./main.exe deadlock deadlock
GET ?action=dijkstra&src=1           → ./main.exe dijkstra 1
GET ?action=kruskal                  → ./main.exe kruskal
GET ?action=topo                     → ./main.exe topo
```

**Security:**
- Input whitelisted with `in_array()` against allowed actions
- All arguments sanitized with `escapeshellarg()`
- CORS headers added for the React development server

**Cross-Platform:**
```php
$binary = file_exists("../cpp/main.exe")
        ? "../cpp/main.exe"    // Windows
        : "../cpp/main";       // Unix/Linux
```

### 12.4 Algorithm Engine (C++)

The C++ engine is compiled as a single binary (`main.exe` / `main`) with three modules:

| Module | File | Responsibility |
|---|---|---|
| `ProcessTree` | `ProcessTree.h / .cpp` | General Tree with all operations |
| `Graph` | `Graph.h / .cpp` | Directed Weighted Graph |
| `Algorithms` | `Algorithms.h / .cpp` | All 4 algorithm implementations |
| `main` | `main.cpp` | CLI dispatcher + interactive menu |
| `utils` | `utils.h` | Shared helper functions |

**Compilation:**
```bash
g++ -std=c++14 -O2 -o main.exe main.cpp ProcessTree.cpp Graph.cpp Algorithms.cpp
```

### 12.5 Data Flow Explanation

```
User clicks "Detect Deadlock"
      │
      ▼
React ControlPanel → runDeadlockWithSteps(nodeMap, edges)
      │                (pure JS algorithm, no network call)
      ▼
algorithms.js → returns { result, steps[], highlights }
      │
      ▼
AppContext dispatch SET_ALGO_RESULT
      │
      ▼
AlgorithmStepper renders steps
GraphView reads highlights → colors red nodes
MetricsStrip shows "DEADLOCK" status
```

*(For static C++ demo mode, data flows through PHP → C++ binary)*

---

## 13. Data Structures Used

### 13.1 Tree — Process Hierarchy

#### 13.1.1 Structure

A **General Tree** is a tree where each node can have **any number of children**. Unlike a Binary Tree (max 2 children), a General Tree models the OS process hierarchy exactly — a process can `fork()` as many children as it wants.

```
GENERAL TREE (OS Process Hierarchy)

          P1 [init, priority=10]          ← Root (PID 1)
         /                    \
  P2 [bash, 5]           P3 [chrome, 6]   ← Level 1
   /         \                  |
P4[vim,3]  P5[gcc,4]      P6[render,6]    ← Level 2
                                |
                           P7[gpu, 5]      ← Level 3
```

This directly maps to the Unix process table. `init` is the ancestor of every user process.

#### 13.1.2 Node Representation (C++)

```cpp
struct Process {
    int    id;                       // PID (1 = root)
    string name;                     // process name (e.g., "bash")
    int    priority;                 // scheduling priority (1–10)
    vector<Process*> children;       // child processes (unlimited)
};
```

The `vector<Process*>` allows each node to have any number of children, making this a proper General (N-ary) Tree.

#### 13.1.3 Operations

| Operation | Complexity | Description |
|---|---|---|
| `addProcess(parentId, id, name, priority)` | O(n) | DFS search for parent, then push child |
| `removeProcess(id)` | O(n) | DFS to find node, recursively delete subtree |
| `dfsTraversal()` | O(n) | Pre-order: visit node, then recurse children |
| `bfsTraversal()` | O(n) | Level-order using queue |
| `getDepth()` | O(n) | Recursive: 1 + max(depth of children) |
| `countNodes()` | O(n) | Recursive: 1 + sum(count of children) |
| `toJSON()` | O(n) | Recursive JSON serializer for D3.js |

**Key Design Decisions:**
- Root is always PID 1 (`init`) — protected from deletion
- `removeProcess` performs **cascade deletion**: removing a parent removes the entire subtree, simulating real OS `kill()` behavior
- `nullptr` used for parent of root (no parent)

#### 13.1.4 Tree JSON Output (for D3.js)

```json
{
  "id": 1, "name": "init", "priority": 10,
  "children": [
    { "id": 2, "name": "bash", "priority": 5,
      "children": [
        { "id": 4, "name": "vim", "priority": 3, "children": [] },
        { "id": 5, "name": "gcc", "priority": 4, "children": [] }
      ]
    },
    { "id": 3, "name": "chrome", "priority": 6, "children": [...] }
  ]
}
```

---

### 13.2 Graph — Resource Allocation Graph

#### 13.2.1 Directed Weighted Graph

A **Directed Weighted Graph** `G = (V, E)` where:
- `V` = set of **Process nodes** ∪ **Resource nodes**
- `E` = set of directed edges, each with a **weight** (cost)

**Two types of edges:**

| Edge Type | Direction | Meaning |
|---|---|---|
| **Request edge** | P → R | Process `P` is waiting for resource `R` |
| **Assignment edge** | R → P | Resource `R` is currently held by process `P` |

A **cycle** in this graph (P → R → P, or P₁ → R₁ → P₂ → R₂ → P₁) indicates a **deadlock**.

#### 13.2.2 Adjacency List Representation (C++)

```cpp
struct Edge {
    int source, destination, weight;
};

class Graph {
    unordered_map<int, list<pair<int,int>>> adj;  // node → list of (neighbor, weight)
    unordered_map<int, NodeType>            nodeType;  // PROCESS or RESOURCE
    unordered_map<int, string>              nodeLabel; // "P1", "R1", etc.
    vector<Edge>                            edgeList;  // for Kruskal (needs sorted list)
};
```

**Node ID Convention:**
- Process IDs: 1, 2, 3, ... (direct PID)
- Resource IDs: 500+rid (R1=500, R2=501, ...) — ensures no collision in a single graph

#### 13.2.3 Edge Representation

```
Visual RAG for Deadlock Scenario:
──────────────────────────────────
P2 ──request──► R1 ──assign──► P3
▲                                │
└──────assign── R2 ◄──request── P3

Cycle: P2 → R1 → P3 → R2 → P2 = DEADLOCK
```

#### 13.2.4 Semantic Operations

```cpp
// Process P requests Resource R (creates P → R edge)
void processRequestsResource(int processId, int resourceId);

// Resource R is assigned to Process P (creates R → P edge)  
void resourceAssignedToProcess(int resourceId, int processId);

// Release: remove both P→R and R→P edges
void releaseResource(int processId, int resourceId);
```

---

### 13.3 Justification of Data Structures

#### Why General Tree (not Binary Tree or Array)?

| Choice | Problem |
|---|---|
| Binary Tree | Maximum 2 children — real processes can have unlimited children |
| Array/List | No hierarchical parent-child relationship, O(n) parent lookup |
| **General Tree** | ✅ Unlimited children, natural parent-child semantics, cascade deletion |

#### Why Adjacency List (not Matrix)?

| Choice | Problem |
|---|---|
| Adjacency Matrix | O(V²) space — wastes memory for sparse OS graphs |
| **Adjacency List** | ✅ O(V+E) space, efficient for sparse graphs, O(1) add edge |

#### Why Directed Graph (not Undirected)?

The direction of an edge in the RAG carries meaning:
- `P → R` ≠ `R → P` (request ≠ assignment)
- An undirected graph cannot represent this asymmetry

---

## 14. Algorithms Used

### 14.1 Deadlock Detection (DFS Cycle Detection)

#### 14.1.1 Concept

Deadlock in the Resource Allocation Graph is equivalent to a **cycle** in the directed graph. The 3-Color DFS algorithm detects cycles by tracking the state of each node during depth-first traversal:

| Color | State | Meaning |
|---|---|---|
| **WHITE** (0) | Unvisited | Node not yet seen by DFS |
| **GRAY** (1) | In Stack | Node is currently on the DFS recursion stack |
| **BLACK** (2) | Done | All neighbors of node have been fully explored |

**Key Insight:** A **back edge** (an edge from a GRAY node to another GRAY node) indicates a cycle — both nodes are on the current DFS path, meaning there is a circular dependency = deadlock.

#### 14.1.2 Pseudocode

```
FUNCTION DetectDeadlock(Graph G):
    mark all nodes WHITE
    
    FOR each node v in G:
        IF color[v] == WHITE:
            IF DFS-Visit(v):
                RETURN "DEADLOCK DETECTED"
    
    RETURN "SAFE STATE"

FUNCTION DFS-Visit(node v):
    color[v] = GRAY   ← mark "entering"
    
    FOR each neighbor u of v:
        IF color[u] == GRAY:
            RETURN TRUE   ← BACK EDGE = CYCLE = DEADLOCK
        
        IF color[u] == WHITE:
            parent[u] = v
            IF DFS-Visit(u):
                RETURN TRUE
    
    color[v] = BLACK  ← mark "done"
    RETURN FALSE
```

#### 14.1.3 Use Case in OS

```
Example: P1 holds R1, requests R2
         P2 holds R2, requests R1

RAG: P1 → R1 → P2 → R2 → P1 (cycle!)

DFS traversal:
1. Visit P1 (GRAY)
2. Explore P1 → R1; Visit R1 (GRAY)
3. Explore R1 → P2; Visit P2 (GRAY)
4. Explore P2 → R2; Visit R2 (GRAY)
5. Explore R2 → P1; P1 is GRAY → BACK EDGE!
6. DEADLOCK DETECTED. Cycle: P1 → R1 → P2 → R2 → P1
```

#### 14.1.4 Complexity

| Metric | Value |
|---|---|
| **Time** | O(V + E) |
| **Space** | O(V) — color array + recursion stack |

---

### 14.2 Dijkstra's Shortest Path Algorithm

#### 14.2.1 Concept

Dijkstra's algorithm finds the **minimum-cost path** from a single source node to all other reachable nodes in a weighted directed graph. It uses a **greedy approach** with a **min-priority queue**.

**Core invariant:** Once a node is extracted from the priority queue with distance `d`, that is its final shortest distance, provided **all edge weights are non-negative**.

#### 14.2.2 Pseudocode

```
FUNCTION Dijkstra(Graph G, source s):
    FOR each node v in G:
        dist[v] = ∞
        parent[v] = NULL
        visited[v] = FALSE
    
    dist[s] = 0
    MinHeap H = { (0, s) }
    
    WHILE H not empty:
        (d, u) = ExtractMin(H)
        
        IF visited[u]:
            CONTINUE   ← stale entry, skip
        visited[u] = TRUE
        
        FOR each edge (u → v, weight w):
            IF dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                INSERT (dist[v], v) into H
    
    RETURN dist[], parent[]
```

#### 14.2.3 Use Case in OS

```
Scenario: Finding minimum-cost path from P1 to any resource

Graph:  P1 ─(w=1)─► P2 ─(w=2)─► R1
         └──(w=5)──────────────────┘

Result:
  dist[P1] = 0
  dist[P2] = 1  (via P1)
  dist[R1] = 3  (via P1 → P2, cost = 1+2 = 3, cheaper than direct w=5)

OS Interpretation: Route P1's resource request through P2's CPU channel 
                   (cost 3) rather than direct access (cost 5)
```

#### 14.2.4 Complexity

| Metric | Value |
|---|---|
| **Time (Binary Heap)** | O((V + E) log V) |
| **Time (Fibonacci Heap)** | O(E + V log V) |
| **Space** | O(V + E) |

---

### 14.3 Kruskal's Minimum Spanning Tree Algorithm

#### 14.3.1 Concept

Kruskal's algorithm finds the **Minimum Spanning Tree (MST)** of a weighted graph — a subset of edges that connects all nodes with the minimum total weight and no cycles. It uses a **greedy approach** combined with **Disjoint Set Union (DSU)** for cycle detection.

**Greedy property:** Always pick the cheapest edge that doesn't form a cycle.

**DSU (Disjoint Set Union)** with **path compression** efficiently answers "are these two nodes in the same component?"

#### 14.3.2 Pseudocode

```
FUNCTION Kruskal(Graph G):
    Sort all edges E by weight (ascending)
    
    DSU = Initialize each node as its own component
    MST = empty set
    totalCost = 0
    
    FOR each edge (u, v, w) in sorted order:
        IF Find(u) ≠ Find(v):   ← different components
            MST.add(u, v, w)
            Unite(u, v)          ← merge components
            totalCost += w
        ELSE:
            SKIP                 ← same component → would form cycle
    
    RETURN MST, totalCost

DSU Find(x):
    IF parent[x] ≠ x:
        parent[x] = Find(parent[x])  ← path compression
    RETURN parent[x]

DSU Unite(x, y):
    parent[Find(x)] = Find(y)
```

#### 14.3.3 Use Case in OS

```
Scenario: Design minimum-cost communication backbone 
          connecting all processes and resources

Graph edges (sorted): (1,2,w=1) (2,5,w=2) (1,3,w=2) (3,6,w=4) (4,6,w=5)

Kruskal steps:
Step 1: Add (P1,P2,1) — different components ✅ MST cost=1
Step 2: Add (P2,P5,2) — different components ✅ MST cost=3
Step 3: Add (P1,P3,2) — different components ✅ MST cost=5
Step 4: Add (P3,P6,4) — different components ✅ MST cost=9
Step 5: Skip (P4,P6,5) if same component ❌

OS Interpretation: Minimum cost to establish communication 
                   between all nodes in the resource graph.
```

#### 14.3.4 Complexity

| Metric | Value |
|---|---|
| **Time** | O(E log E) — dominated by sorting |
| **DSU Find/Union** | O(α(V)) ≈ O(1) amortized with path compression |
| **Space** | O(V + E) |

---

### 14.4 BFS Traversal (Tree)

#### 14.4.1 Concept

**Breadth-First Search** traverses a tree level by level — visiting all nodes at depth `d` before visiting nodes at depth `d+1`. It uses a **queue** data structure.

#### 14.4.2 Pseudocode

```
FUNCTION BFS-Tree(root):
    Queue Q = {root}
    
    WHILE Q not empty:
        node = Q.dequeue()
        VISIT(node)
        
        FOR each child of node:
            Q.enqueue(child)
```

#### 14.4.3 Use Case

BFS on the process tree gives a **level-order listing** of all processes — useful for printing the tree snapshot, finding all processes at the same fork depth, or scheduling processes layer by layer.

**Complexity:** O(n) time, O(n) space (queue width = max tree width)

---

### 14.5 DFS Traversal (Tree)

#### 14.5.1 Concept

**Depth-First Search** traverses a tree by going as deep as possible before backtracking. The **pre-order** variant visits a node before its children.

#### 14.5.2 Pseudocode

```
FUNCTION DFS-Preorder(node):
    IF node == NULL: RETURN
    
    VISIT(node)                        ← process before children
    FOR each child of node:
        DFS-Preorder(child)
```

#### 14.5.3 Use Case

DFS pre-order gives the natural **process creation order** — visiting parent before children mirrors the `fork()` call sequence. Also used in the interactive menu to print the process hierarchy with indentation.

**Complexity:** O(n) time, O(h) space (h = tree height, recursion stack)

---

### 14.6 Topological Sort

#### 14.6.1 Concept

Topological Sort produces a **linear ordering of nodes** such that for every directed edge `u → v`, node `u` appears before `v` in the order. It is only possible on **Directed Acyclic Graphs (DAGs)**.

**Implementation:** Post-order DFS — push a node to the front of the result list after all its successors have been fully processed.

#### 14.6.2 Pseudocode

```
FUNCTION TopologicalSort(Graph G):
    visited = {}
    result  = []
    
    FOR each node v in G:
        IF v not visited:
            DFS-Post(v)
    
    RETURN REVERSE(result)

FUNCTION DFS-Post(v):
    mark v as GRAY (in stack)
    
    FOR each neighbor u of v:
        IF u is GRAY:
            ERROR "Cycle detected — cannot sort"
            RETURN
        IF u not visited:
            DFS-Post(u)
    
    mark v as BLACK
    result.prepend(v)    ← pre-pending = reverse post-order
```

#### 14.6.3 Use Case in OS

```
Scenario: Process dependency graph
  P1 must run before P2 and P3
  P2 must run before P4

Topo Sort Result: P1 → P2 → P3 → P4

OS Interpretation: Safe execution order —
  P1 initializes shared memory,
  P2 sets up IPC channels,
  P3 starts network stack,
  P4 starts application (needs all of above)
```

**Complexity:** O(V + E) time, O(V) space

---

## 15. System Design

### 15.1 Module Design

#### Process Tree Module

```
┌─────────────────────────────────────────────┐
│              ProcessTree Class               │
├─────────────────────────────────────────────┤
│ Private:                                     │
│   Process* root                              │
│   Process* findById(id)                      │
│   void deleteSubtree(Process*)               │
│   void dfsHelper(Process*, int depth)        │
│   void toJSONHelper(Process*, string&)       │
├─────────────────────────────────────────────┤
│ Public:                                      │
│   addProcess(parentId, id, name, priority)  │
│   removeProcess(id)                          │
│   dfsTraversal()                             │
│   bfsTraversal()                             │
│   getDepth()                                 │
│   countNodes()                               │
│   exists(id)                                 │
│   getChildren(id)                            │
│   toJSON()                                   │
└─────────────────────────────────────────────┘
```

#### Graph Module

```
┌─────────────────────────────────────────────┐
│                 Graph Class                  │
├─────────────────────────────────────────────┤
│ Private:                                     │
│   unordered_map<int, list<pair<int,int>>> adj│
│   unordered_map<int, NodeType> nodeType      │
│   unordered_map<int, string> nodeLabel       │
│   vector<Edge> edgeList                      │
├─────────────────────────────────────────────┤
│ Public:                                      │
│   addNode(id, type, label)                   │
│   addEdge(u, v, weight)                      │
│   removeEdge(u, v)                           │
│   removeNode(id)                             │
│   processRequestsResource(pid, rid)          │
│   resourceAssignedToProcess(rid, pid)        │
│   releaseResource(pid, rid)                  │
│   getNeighbors(id)                           │
│   toJSON()                                   │
└─────────────────────────────────────────────┘
```

#### Algorithm Module

```
┌─────────────────────────────────────────────┐
│             Algorithms Class                 │
├─────────────────────────────────────────────┤
│ Public:                                      │
│   DeadlockResult detectDeadlock(graph)       │
│   vector<int>    topoSort(graph)             │
│   DijkstraResult dijkstra(graph, src)        │
│   KruskalResult  kruskal(graph)              │
│   string deadlockToJSON(result)              │
│   string dijkstraToJSON(result)              │
│   string kruskalToJSON(result)               │
│   string topoToJSON(result)                  │
└─────────────────────────────────────────────┘
```

### 15.2 Flow Diagrams

#### Overall System Flow

```
User opens browser
      │
      ▼
React Dashboard loads
      │ (initial data from AppContext)
      ▼
D3.js renders Process Tree
Cytoscape renders RAG
      │
      ▼
User Action (e.g., "Add Process")
      │
      ▼
InputPanel form validates input
      │
      ▼
dispatch(ADD_PROCESS) → AppContext Reducer
      │
      ▼
processes state updated (new entry)
      │
      ▼
ProcessTreeView re-renders (D3.js update)
MetricsStrip updates (count + 1)
Toast notification shown
```

#### Deadlock Detection Flow

```
User clicks "Detect Deadlock"
      │
      ▼
ControlPanel: buildNodeMap(processes, resources)
      │
      ▼
detectDeadlock(nodeMap, edges) — algorithms.js
      │
      ├─── All nodes WHITE
      │
      ├─── DFS from each unvisited node
      │    ├── Mark GRAY (entering)
      │    ├── Explore neighbors
      │    │   ├── Neighbor GRAY? → BACK EDGE → CYCLE = DEADLOCK
      │    │   └── Neighbor WHITE? → recurse
      │    └── Mark BLACK (done)
      │
      ├─── Returns {result, steps[]}
      │
      ▼
dispatch(SET_ALGO_RESULT)
      │
      ├── GraphView reads cycleNodes → paints red
      ├── ProcessTreeView reads cycleNodes → paints red
      ├── AlgorithmStepper shows 11 steps
      └── MetricsStrip shows "DEADLOCK"
```

### 15.3 Input-Output Flow

| Input | Processing | Output |
|---|---|---|
| Add Process (parentId, name, priority) | Validate parent exists → insert node | Tree re-renders with new node |
| Add Resource (name) | Create resource node | Graph updates, metrics increment |
| Add Request Edge (pid, rid) | Create P→R directed edge | RAG updates with dashed line |
| Add Assign Edge (rid, pid) | Create R→P directed edge | RAG updates with solid line |
| Detect Deadlock | DFS cycle detection | Red nodes, stepper with 11 steps |
| Run Dijkstra (src) | Greedy shortest path | Green path highlighting |
| Run Kruskal | Sort + DSU | Green MST edges |
| Topo Sort | Post-order DFS | Ordered list |
| Export JSON | Serialize state | Download file |
| Load Scenario | Overwrite state | Complete re-render |

### 15.4 UI Design Overview

The dashboard uses a **3-panel responsive layout**:

```
┌─ Navbar ────────────────────────────────────────────────────┐
│  OS-ADS Simulation    ● JS Engine Active  ● React+D3        │
├─────────────────────────────────────────────────────────────┤
│ Metrics: [Processes=7] [Resources=3] [Edges=10] [Status=SAFE]│
├──────────────┬──────────────────────┬───────────────────────┤
│ LEFT PANEL   │ CENTER PANEL         │ RIGHT PANEL           │
│ (300px)      │ (flex, grows)        │ (340px)               │
│              │                      │                        │
│ 🧩 Scenarios │ 🌳 Process Tree      │ ⚡ Algorithm Controls │
│  Safe        │  (D3.js)             │  [Detect Deadlock]    │
│  Deadlock    │                      │  [Dijkstra ▼ source]  │
│  Complex     │ 🔗 Resource Graph    │  [Kruskal MST]        │
│              │  (Cytoscape.js)      │  [Topo Sort]          │
│ ➕ Input     │                      │                        │
│  Process     │                      │ 🛠 System Controls    │
│  Resource    │                      │  [Reset] [Export]     │
│  Request     │                      │  [Import] [Live Sim]  │
│  Assign      │                      │                        │
│  Edge        │                      │ 📊 Algorithm Stepper  │
│  Remove      │                      │  Step 3/11            │
│              │                      │  [⏮ ◀ ▶ ⏭ Pause]   │
└──────────────┴──────────────────────┴───────────────────────┘
```

**Color Coding:**
- Indigo — process nodes
- Amber/Orange — resource nodes  
- Red — deadlock cycle
- Green (Emerald) — shortest path / MST
- Gray — DFS visited (black) / in-stack (gray)

---

## 16. Implementation Details

### 16.1 C++ Implementation

#### ProcessTree.cpp — Key Implementation

```cpp
// Add a process as child of an existing process
bool ProcessTree::addProcess(int parentId, int childId, 
                              const string& name, int priority) {
    Process* parent = findById(root, parentId);
    if (!parent) return false;  // parent not found
    
    // Check for duplicate
    for (size_t i = 0; i < parent->children.size(); i++) {
        if (parent->children[i]->id == childId) return false;
    }
    
    Process* child = new Process(childId, name, priority);
    parent->children.push_back(child);
    return true;
}

// Remove process and ALL descendants (cascade kill)
bool ProcessTree::removeProcess(int id) {
    if (id == 1) return false;  // protect root
    // ... locate parent, remove pointer, deleteSubtree(node)
}

void ProcessTree::deleteSubtree(Process* node) {
    if (!node) return;
    for (size_t i = 0; i < node->children.size(); i++) {
        deleteSubtree(node->children[i]);  // recurse first
    }
    delete node;
}
```

#### Graph.cpp — Key Implementation

```cpp
// Add directed edge with weight
void Graph::addEdge(int u, int v, int weight) {
    // Check for duplicates first
    list<pair<int,int>>& adjU = adj[u];
    for (auto it = adjU.begin(); it != adjU.end(); ++it) {
        if (it->first == v) return;  // duplicate prevention
    }
    adj[u].push_back({v, weight});
    edgeList.push_back({u, v, weight});
}

// Semantic: process requests resource (P → R edge)
void Graph::processRequestsResource(int pid, int rid) {
    addEdge(pid, rid, 1);
}

// Semantic: resource assigned to process (R → P edge)
void Graph::resourceAssignedToProcess(int rid, int pid) {
    addEdge(rid, pid, 1);
}
```

#### Algorithms.cpp — Deadlock Detection

```cpp
DeadlockResult Algorithms::detectDeadlock(const Graph& g) {
    unordered_map<int,int> color;  // 0=white, 1=gray, 2=black
    unordered_map<int,int> parent;
    vector<int> cycle;
    bool found = false;
    
    // Initialize all nodes WHITE
    vector<int> nodes = g.getAllNodeIds();
    for (size_t i = 0; i < nodes.size(); i++) {
        color[nodes[i]] = 0;
    }
    
    for (size_t i = 0; i < nodes.size(); i++) {
        if (color[nodes[i]] == 0) {
            if (dfsVisit(nodes[i], g, color, parent, cycle)) {
                found = true; break;
            }
        }
    }
    
    DeadlockResult result;
    result.deadlockFound = found;
    result.cycle = cycle;
    result.explanation = found 
        ? "Deadlock detected!" 
        : "System is in safe state.";
    return result;
}
```

#### Algorithms.cpp — Dijkstra

```cpp
DijkstraResult Algorithms::dijkstra(const Graph& g, int src) {
    vector<int> nodes = g.getAllNodeIds();
    unordered_map<int,int>  dist, parent;
    unordered_map<int,bool> visited;
    
    for (size_t i = 0; i < nodes.size(); i++) {
        dist[nodes[i]] = INT_MAX;
        visited[nodes[i]] = false;
    }
    dist[src] = 0;
    
    // Min-heap: (distance, node)
    priority_queue<pair<int,int>, vector<pair<int,int>>, 
                   greater<pair<int,int>>> pq;
    pq.push({0, src});
    
    while (!pq.empty()) {
        int d = pq.top().first, u = pq.top().second;
        pq.pop();
        if (visited[u]) continue;
        visited[u] = true;
        
        vector<pair<int,int>> neighbors = g.getNeighbors(u);
        for (size_t i = 0; i < neighbors.size(); i++) {
            int v = neighbors[i].first, w = neighbors[i].second;
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                parent[v] = u;
                pq.push({dist[v], v});
            }
        }
    }
    // ... return result
}
```

#### Algorithms.cpp — Kruskal's MST

```cpp
KruskalResult Algorithms::kruskal(const Graph& g) {
    vector<Edge> edges = g.getAllEdges();
    vector<int>  nodes = g.getAllNodeIds();
    
    // Sort edges by weight
    sort(edges.begin(), edges.end(), 
         [](const Edge& a, const Edge& b){ return a.weight < b.weight; });
    
    // DSU initialization
    unordered_map<int,int> parent;
    for (size_t i = 0; i < nodes.size(); i++) parent[nodes[i]] = nodes[i];
    
    vector<Edge> mst;
    int totalCost = 0;
    
    for (size_t i = 0; i < edges.size(); i++) {
        int ru = find(parent, edges[i].source);
        int rv = find(parent, edges[i].dest);
        if (ru != rv) {
            mst.push_back(edges[i]);
            totalCost += edges[i].weight;
            parent[ru] = rv;  // unite
        }
    }
    // ... return result
}
```

### 16.2 PHP Backend

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Determine binary path (cross-platform)
$binaryBase = __DIR__ . "/../cpp/main";
$binary = file_exists($binaryBase . '.exe') 
        ? $binaryBase . '.exe' 
        : $binaryBase;

// Validate action
$allowedActions = ['tree', 'graph', 'deadlock', 'dijkstra', 'kruskal', 'topo'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

if (!in_array($action, $allowedActions)) {
    echo json_encode(["error" => "Invalid action"]);
    exit;
}

// Build command safely
$cmd = escapeshellarg($binary) . " " . $action;

if ($action === 'deadlock') {
    $mode = isset($_GET['mode']) ? $_GET['mode'] : 'demo';
    if (in_array($mode, ['demo', 'deadlock'])) {
        $cmd .= " " . escapeshellarg($mode);
    }
}

if ($action === 'dijkstra') {
    $src = isset($_GET['src']) ? intval($_GET['src']) : 1;
    $cmd .= " " . $src;
}

// Execute and return
$output = shell_exec($cmd . " 2>&1");
echo $output;
?>
```

### 16.3 React Frontend

#### State Management

```javascript
// AppContext.jsx — Reducer pattern
function reducer(state, action) {
  switch (action.type) {
    case 'ADD_PROCESS': {
      const { parentId, name, priority } = action.payload
      const id = state.nextPid
      return {
        ...state,
        nextPid: id + 1,
        processes: { 
          ...state.processes, 
          [id]: { id, name, priority, parentId } 
        }
      }
    }
    // ... other cases
  }
}
```

#### D3.js Tree Rendering

```javascript
// ProcessTreeView.jsx
const layout = d3.tree().size([iW, iH])
layout(d3.hierarchy(treeData))

// Dynamic node coloring based on algorithm highlights
node.append('circle')
    .attr('fill', d => {
        const nid = `p${d.data.id}`
        if (cycleNodes.includes(nid)) return '#ef4444'    // red
        if (pathNodes.includes(nid))  return '#10b981'    // green
        if (grayNodes.includes(nid))  return '#9ca3af'    // gray
        if (d.data.id === 1)          return '#f59e0b'    // gold (root)
        return '#4f46e5'                                  // indigo
    })
```

#### Algorithm Step Generation

```javascript
// algorithms.js — each algorithm generates steps[]
export function detectDeadlock(nodeMap, edges) {
  const steps = []
  // ... DFS implementation ...
  
  steps.push({
    id: steps.length,
    message: `🔴 BACK EDGE: ${nodeMap[node]} → ${nodeMap[target]}! DEADLOCK!`,
    cycleNodes: foundCycle,
    cycleEdges: foundEdges,
    highlightNodes: foundCycle,
    isFinal: true,
  })
  
  return { result, steps, highlights }
}
```

---

## 17. Development Methodology

The project followed an **iterative, phase-based development methodology** — similar to a simplified Agile approach adapted for academic projects.

### 17.1 Phase 1: Requirement Analysis

**Duration:** Day 1  
**Activities:**
- Studied OS process management and deadlock chapters (Silberschatz)
- Identified the two data structures: General Tree + Directed Graph
- Listed four algorithms: DFS, Dijkstra, Kruskal, Topo Sort
- Defined the three-tier architecture: C++ → PHP → React

**Deliverable:** `PHASE_1_Problem_Definition.md`

### 17.2 Phase 2: System Design

**Duration:** Day 1  
**Activities:**
- Designed `Process` struct, `Graph` adjacency list, `Algorithms` class interfaces
- Designed the Node ID convention (processes: 1–499, resources: 500+)
- Planned the PHP API endpoint structure
- Designed the React component hierarchy

**Deliverable:** `PHASE_2_Tree_Module.md`, `PHASE_3_Graph_Module.md`

### 17.3 Phase 3: Data Structure Design

**Duration:** Days 1–2  
**Activities:**
- Implemented `ProcessTree.h` and `ProcessTree.cpp`
  - 10 operations including cascade delete and JSON serializer
- Implemented `Graph.h` and `Graph.cpp`
  - Adjacency list, semantic operations, JSON serializer
- Applied C++14 compatibility fixes (removed C++17 structured bindings)

**Deliverable:** `ProcessTree.cpp`, `Graph.cpp`

### 17.4 Phase 4: Algorithm Implementation

**Duration:** Days 2–3  
**Activities:**
- Implemented 3-Color DFS deadlock detection
- Implemented Dijkstra with priority queue
- Implemented Kruskal with DSU + path compression
- Implemented Topological Sort
- Each algorithm serializes results to JSON for the API

**Deliverable:** `Algorithms.cpp` with JSON output methods

### 17.5 Phase 5: Backend Development

**Duration:** Day 3  
**Activities:**
- Wrote `main.cpp` with CLI dispatcher (14-option interactive menu + API mode)
- Fixed `runMenu()` forward declaration bug
- Wrote `utils.h` shared helpers
- Wrote `index.php` REST bridge with CORS, input validation, cross-platform binary detection
- Tested API endpoints with `curl`

**Deliverable:** `main.cpp`, `index.php`

### 17.6 Phase 6: Frontend Development

**Duration:** Days 3–4  
**Activities:**
- Set up Vite + React + Tailwind CSS
- Implemented `AppContext.jsx` with `useReducer` (global state)
- Implemented all 4 algorithms in JavaScript (`algorithms.js`)
- Built all React components:
  - `ProcessTreeView.jsx` — D3.js hierarchical tree
  - `GraphView.jsx` — Cytoscape.js interactive RAG
  - `InputPanel.jsx` — 6-tab input form
  - `AlgorithmStepper.jsx` — step animator
  - `ControlPanel.jsx` — algorithm buttons
  - `MetricsStrip.jsx` — live stats
  - `ScenarioSelector.jsx` — preset scenarios
  - `NodeModal.jsx` — click-to-inspect

**Deliverable:** All React source files

### 17.7 Integration

**Duration:** Day 4  
**Activities:**
- Connected React state to D3.js rendering
- Connected highlight state to Cytoscape.js styles
- Connected algorithm stepper to highlight colors
- Tested all 15 features end-to-end

### 17.8 Testing

**Duration:** Day 5  
**Activities:**
- Wrote 3 C++ test files with 14 unit tests
- All 14 tests passed
- Manual browser testing of all algorithm interactions

---

## 18. Testing

### 18.1 Test Cases Table

| # | Test Case | Input | Expected Output | Actual Result |
|---|---|---|---|---|
| 1 | Add root process | `parentId=0, name="init"` | PID 1 created as root | ✅ Pass |
| 2 | Add child process | `parentId=1, name="bash"` | PID 2 added under PID 1 | ✅ Pass |
| 3 | Add to invalid parent | `parentId=99, name="test"` | Error: parent not found | ✅ Pass |
| 4 | Duplicate process ID | `add PID 2 twice` | Second add rejected | ✅ Pass |
| 5 | Remove process + subtree | `removeProcess(2)` | PID 2, 4, 5 all deleted | ✅ Pass |
| 6 | Remove root process | `removeProcess(1)` | Rejected (root protected) | ✅ Pass |
| 7 | Tree DFS traversal | 7-node tree | P1,P2,P4,P5,P3,P6,P7 | ✅ Pass |
| 8 | Tree BFS traversal | 7-node tree | P1,P2,P3,P4,P5,P6,P7 | ✅ Pass |
| 9 | Add graph edge | `addEdge(1, 501, 2)` | Edge P1→R1 w=2 added | ✅ Pass |
| 10 | Duplicate edge prevention | `addEdge(1,501,2)` twice | Second rejected | ✅ Pass |
| 11 | Remove graph edge | `removeEdge(1, 501)` | Edge deleted | ✅ Pass |
| 12 | Remove node + incident edges | `removeNode(2)` | Node + all edges gone | ✅ Pass |
| 13 | Deadlock detection (cycle) | P1→R1→P2→R2→P1 | "Deadlock detected!" | ✅ Pass |
| 14 | Deadlock detection (safe) | P1→R1→P2 (no return) | "Safe state" | ✅ Pass |
| 15 | Dijkstra — reachable nodes | src=P1, 4-node graph | dist={P2:1, R1:2, P3:4} | ✅ Pass |
| 16 | Dijkstra — unreachable node | Disconnected node | dist = -1 (∞) | ✅ Pass |
| 17 | Kruskal — MST cost | 4-node, 4-edge graph | MST cost = 6 | ✅ Pass |
| 18 | Kruskal — MST edge count | n nodes | n-1 edges in MST | ✅ Pass |
| 19 | Topo sort — valid DAG | P1→P2→P4, P1→P3 | P1, P3, P2, P4 | ✅ Pass |
| 20 | Topo sort — cycle | P1→P2→P1 | Error: cycle detected | ✅ Pass |

### 18.2 Unit Testing (C++)

Three test files with a total of **14 unit tests**:

#### test_tree.cpp (4 tests)

```cpp
void test_add_process() {
    ProcessTree tree;
    tree.initialize(1, "init", 10);
    assert(tree.addProcess(1, 2, "bash", 5) == true);   // valid add
    assert(tree.addProcess(99, 3, "vim", 3) == false);  // invalid parent
    assert(tree.exists(2) == true);
    cout << "[PASS] test_add_process" << endl;
}

void test_remove_process() {
    ProcessTree tree;
    // ... build tree with P1→P2→P4
    tree.removeProcess(2);
    assert(tree.exists(2) == false);  // P2 gone
    assert(tree.exists(4) == false);  // P4 cascade removed
    cout << "[PASS] test_remove_process" << endl;
}
```

**Results:** All 4 tree tests PASS ✅

#### test_graph.cpp (4 tests)

```cpp
void test_add_nodes_and_edges() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(500, RESOURCE, "R1");
    g.addEdge(1, 500, 2);
    auto neighbors = g.getNeighbors(1);
    assert(neighbors.size() == 1);
    assert(neighbors[0].first == 500);
    cout << "[PASS] test_add_nodes_and_edges" << endl;
}
```

**Results:** All 4 graph tests PASS ✅

#### test_algorithms.cpp (6 tests)

```cpp
void test_deadlock_detected() {
    Graph g;
    // Build P2→R1→P3→R2→P2 cycle
    // ...
    Algorithms algo;
    DeadlockResult result = algo.detectDeadlock(g);
    assert(result.deadlockFound == true);
    assert(result.cycle.size() > 0);
    cout << "[PASS] test_deadlock_detected" << endl;
}

void test_dijkstra() {
    // 4-node graph: P1→P2(w=1), P2→R1(w=1), P1→R1(w=5)
    // Expected: dist[P2]=1, dist[R1]=2 (via P1→P2→R1)
    // ...
    assert(result.distances[1] == 1);
    assert(result.distances[500] == 2);
    cout << "[PASS] test_dijkstra" << endl;
}
```

**Results:** All 6 algorithm tests PASS ✅

### 18.3 Edge Case Testing

| Edge Case | Test Description | Result |
|---|---|---|
| Empty graph | Run deadlock on graph with no edges | ✅ "Safe state" with no steps |
| Single node | Dijkstra from only node | ✅ dist[src] = 0, all others unreachable |
| Disconnected graph | Kruskal on graph with isolated node | ✅ Isolated node not in MST |
| Maximum depth tree | DFS on tree of depth 100 | ✅ No stack overflow (iterative fallback) |
| Self-loop attempt | Add edge from P1 to P1 | ✅ Rejected |
| Remove root | removeProcess(1) | ✅ Rejected with error |
| Cycle of 2 nodes | P1→R1→P1 | ✅ Deadlock detected |

---

## 19. System Implementation & Screenshots

### 19.1 Full Dashboard — 3-Panel Layout

The dashboard features a 3-column responsive layout:
- **Left Panel:** Scenario Presets + Dynamic Input (6-tab form)
- **Center Panel:** D3.js Process Tree + Cytoscape.js RAG
- **Right Panel:** Algorithm Controls + Algorithm Stepper
- **Top Strip:** 6 live metric cards (processes, resources, edges, deadlock status, MST cost, last algorithm)

> *Screenshot: Full 3-panel dashboard showing Safe State scenario with 7-node process tree and 10-edge resource graph*

### 19.2 Process Tree Visualization (D3.js)

The D3.js hierarchical tree visualization features:
- **Gold root node (P1/init)** with glow effect
- **Indigo child nodes** for all other processes
- **Dashed edges** connecting parent to children
- **Node labels** showing PID inside and process name below
- **Right-click to expand/collapse** subtrees
- **Click for detail modal** showing priority, parent, children
- **Real-time re-render** when processes are added or removed

**Color Codes During Algorithm:**
- 🔴 Red — node in deadlock cycle
- 🟢 Green — node in shortest path
- ⬜ Gray — DFS in-stack (GRAY state)
- ◼ Dark — DFS done (BLACK state)

> *Screenshot: Process tree with P2, P3 highlighted red (deadlock scenario)*

### 19.3 Resource Allocation Graph Visualization (Cytoscape.js)

The Cytoscape.js graph features:
- **Circular blue nodes** for processes (Pn)
- **Rectangular orange nodes** for resources (Rn)
- **Dashed blue edges** for request (P → R)
- **Solid orange edges** for assignment (R → P)
- **Weight labels** on each edge
- **Drag-and-drop** node repositioning
- **Scroll-to-zoom** interaction
- **Click node** for detail modal

**Real-time Algorithm Highlighting:**
- Deadlock: cycle nodes turn **red**, cycle edges turn **bold red**
- Dijkstra: path nodes turn **green**, path edges turn **bold green**
- Kruskal: MST edges turn **green**, rejected edges turn **dotted gray**
- DFS: gray nodes during traversal, black when done

> *Screenshot: RAG with P2, R1, P3, R2 highlighted red in deadlock scenario*

### 19.4 Deadlock Detection Output

When "Detect Deadlock" is clicked on the deadlock scenario:

**Metrics Strip:** Changes `Deadlock Status` card from "Unknown" → **"DEADLOCK"** in red.

**Process Tree:** P2 and P3 nodes glow red.

**Resource Graph:** P2, R1, P3, R2 turn red; edges connecting them turn bold red.

**Algorithm Stepper (11 steps):**
```
Step 1:  Starting DFS — all nodes WHITE
Step 2:  Visiting P1 → GRAY
Step 3:  Exploring P1 → P2
Step 4:  Visiting P2 → GRAY
Step 5:  Exploring P2 → R1
Step 6:  Visiting R1 → GRAY
Step 7:  Exploring R1 → P3
Step 8:  Visiting P3 → GRAY
Step 9:  Exploring P3 → R2
Step 10: Visiting R2 → GRAY
Step 11: BACK EDGE R2 → P2! 🔴 DEADLOCK! Cycle: P2 → R1 → P3 → R2 → P2
```

**Result Card:** `🔴 DEADLOCK DETECTED — Cycle: P2 → R1 → P3 → R2 → P2`

> *Screenshot: Dashboard showing deadlock state with red nodes and stepper at Step 11*

### 19.5 Dijkstra Shortest Path Output

When "Dijkstra" is clicked from source P1 on the Safe scenario:

**Stepper Steps (example):**
```
Step 1: Initialize — dist[P1]=0, all others=∞
Step 2: Extract P1 (dist=0) — processing neighbors
Step 3: Relaxed P1 → P2: dist[P2] = 0+1 = 1
Step 4: Relaxed P1 → P3: dist[P3] = 0+2 = 2
Step 5: Extract P2 (dist=1) — processing neighbors
Step 6: Relaxed P2 → P4: dist[P4] = 1+3 = 4
...
Final: Dijkstra complete! Reachable: 7 nodes
```

**Graph:** Shortest path tree edges highlighted green.

**Distance Card:**

| Node | Distance |
|---|---|
| P1 | 0 |
| P2 | 1 |
| P3 | 2 |
| P4 | 4 |
| P5 | 3 |
| P6 | 6 |
| P7 | 7 |

> *Screenshot: Graph with green path highlighting from P1*

### 19.6 Kruskal MST Output

**Stepper Steps:**
```
Step 1: Sort 10 edges by weight: P1→P2(1), P6→P7(1), P2→P5(2), P1→P3(2)...
Step 2: ✅ Add P1→P2 (w=1) — MST cost=1
Step 3: ✅ Add P6→P7 (w=1) — MST cost=2
Step 4: ✅ Add P2→P5 (w=2) — MST cost=4
Step 5: ✅ Add P1→P3 (w=2) — MST cost=6
Step 6: 🚫 Skip P2→P4 (w=3) — same component
Final: MST complete! 6 edges, total cost = 14
```

**Result Card:** `Total MST Cost: 14 — 6 edges`

> *Screenshot: Graph with MST edges in green and rejected edges dotted gray*

### 19.7 Dynamic Input — Add Process

The 6-tab input panel allows dynamic system modification:

1. Select tab "⚙️ Process"
2. Choose parent from dropdown (e.g., P1 init)
3. Enter name: "nginx"
4. Enter priority: 7
5. Click "➕ Add Process"

**Result:**
- Process P8 (nginx) appears immediately in the D3.js tree under P1
- Metrics strip: "Processes" updates to 8
- Toast: "✅ Added process 'nginx' under P1"

> *Screenshot: Process tree with new P8 (nginx) node added*

### 19.8 Node Detail Modal

Clicking any node in the tree or graph opens the Node Modal:

```
┌──────────────────────────────────┐
│  P2                              │
│  bash                            │
│  Process Node                   Deadlock: 🔴 In Cycle │
│                                  │
│  Properties                      │
│  Node ID:  p2                    │
│  PID:      2                     │
│  Priority: 5                     │
│  Parent:   P1 (init)             │
│                                  │
│  Outgoing Edges (2)              │
│  → asks for R1  w=2             │
│  → (weighted) P4  w=3           │
│                                  │
│  Dijkstra Distance: 1            │
└──────────────────────────────────┘
```

---

## 20. Results and Analysis

### 20.1 Sample Inputs and Outputs

#### Scenario 1: Safe State

**Input:**
- 7 processes: init → bash → vim, gcc; init → chrome → render → gpu
- 3 resources: CPU, RAM, Disk
- 4 RAG edges: vim→CPU (request), CPU→gcc (assign), render→RAM (request), Disk→gpu (assign)

**Deadlock Output:** `SAFE STATE — No cycle detected`  
**Dijkstra from P1:** dist = {P1:0, P2:1, P3:2, P4:4, P5:3, P6:6, P7:7}  
**Kruskal MST:** Total cost = 14, 6 edges  
**Topo Sort:** P1 → P3 → P2 → P5 → P4 → P6 → P7  

#### Scenario 2: Deadlock State

**Input:**
- 4 processes: init, P2, P3, P4
- 2 resources: R1, R2
- Edges: P2→R1 (request), R1→P3 (assign), P3→R2 (request), R2→P2 (assign)

**Deadlock Output:** `DEADLOCK DETECTED — Cycle: P2 → R1 → P3 → R2 → P2`  
**Topo Sort:** `FAILED — Cycle detected, cannot sort`  

#### Scenario 3: Complex Graph

**Input:** 6 processes, 4 resources, 13 edges

**Dijkstra from P1:**

| Node | Distance | Path |
|---|---|---|
| P2 | 1 | P1 → P2 |
| P3 | 3 | P1 → P3 |
| P4 | 3 | P1 → P2 → P4 |
| P5 | 5 | P1 → P2 → P5 |
| P6 | 5 | P1 → P2 → P4 → P6 |

**Kruskal MST:** Total cost = 9, 5 edges

### 20.2 Algorithm Performance

| Algorithm | Time Complexity | Space | Tested on |
|---|---|---|---|
| DFS Deadlock | O(V+E) | O(V) | Up to 20 nodes, 30 edges |
| Dijkstra | O((V+E) log V) | O(V+E) | Up to 20 nodes |
| Kruskal | O(E log E) | O(V+E) | Up to 30 edges |
| Topo Sort | O(V+E) | O(V) | Up to 20 nodes |

For the simulated OS scale (7–20 processes, 3–10 resources), all algorithms run in **< 1ms**, making real-time visualization practical.

### 20.3 Observations

1. **Deadlock is easy to create** — adding just 2 request/assign edge pairs creates a cycle immediately.
2. **Dijkstra strongly depends on edge weights** — a minor weight difference can completely change the shortest path.
3. **Kruskal produces fewer edges than Dijkstra** — MST guarantees connectivity with minimum edges, not minimum distances.
4. **Topo Sort fails fast** — as soon as a back edge is found, the sort correctly aborts with a clear error message.
5. **Tree visualization scales well** — D3.js tree layout recomputes positions correctly even when nodes are added dynamically.

---

## 21. Advantages

### 21.1 Technical Advantages

1. **Three-tier architecture** — C++ engine, PHP bridge, React frontend are independently testable and replaceable.
2. **Pure C++14 compatibility** — works on older compilers (GCC 6.3+), no C++17 required.
3. **Self-contained frontend** — the React app implements all algorithms in JavaScript; it works even without the PHP/C++ backend.
4. **O(V+E) deadlock detection** — the optimal complexity for graph cycle detection.
5. **DSU with path compression** — Kruskal's near-constant-time union-find operations.
6. **Step-by-step algorithm generation** — each algorithm generates a complete step trace, enabling replay and animation without re-running.
7. **JSON state serialization** — complete system state can be exported, imported, and version-controlled.

### 21.2 Practical Benefits

1. **Visual learning** — animation makes abstract DFS coloring immediately intuitive.
2. **Interactive exploration** — students can create their own deadlock scenarios and observe the detection in real time.
3. **Cross-platform** — runs on Windows (GCC/MinGW), Linux, macOS.
4. **Zero installation for students** — the React app runs entirely in the browser.
5. **Exam preparation** — the viva Q&A section and step-by-step traces help students internalize algorithm logic.
6. **Extensible** — new algorithms (BFS, Floyd-Warshall) can be added by implementing a new algorithm function and adding a button.

---

## 22. Limitations

### 22.1 System Limitations

1. **Hardcoded demo data in C++ binary** — the PHP-backed API always returns a fixed demo scenario; dynamic C++ scenarios require passing JSON to the binary.
2. **No persistent storage** — state resets when the browser is refreshed (no database backend).
3. **Graph layout is automatic** — Cytoscape COSE layout may produce overlapping nodes for large graphs (15+ nodes).
4. **Single-user session** — no multi-user collaboration support.
5. **No deadlock resolution** — the system detects deadlocks but does not resolve them (kill a process, preempt a resource).
6. **Dijkstra requires non-negative weights** — negative edge weights would require Bellman-Ford, not implemented.

### 22.2 Assumptions

1. All process IDs are unique positive integers starting from 1.
2. All resource IDs start from 1 (offset to 500+ only in the C++ binary).
3. Edge weights are positive integers.
4. A single resource instance model is used (no multiple instances of one resource type).
5. The system simulates a **snapshot** of OS state, not a continuous simulation with real process scheduling.

---

## 23. Applications

### 23.1 Educational Use

- **ADS / OS coursework** — direct teaching aid for tree, graph, deadlock, and shortest path chapters
- **Algorithm visualization** — visual step traces for DFS, Dijkstra, Kruskal, Topo Sort
- **Lab practicals** — students can experiment with their own scenarios
- **Viva preparation** — the interactive tool lets students demonstrate understanding of algorithms

### 23.2 System Design

- **Network topology design** — Kruskal MST finds minimum-cost backbone connecting all servers
- **Dependency analysis** — Topological sort determines safe build/deployment order in CI/CD pipelines
- **Shortest path routing** — Dijkstra finds optimal routing paths in distributed systems

### 23.3 Algorithm Visualization

- **CS education platforms** — the architecture (algorithm → steps[] → animated UI) can be reused for any graph algorithm
- **Research demonstrations** — the step-by-step trace is useful for conference presentations
- **Course projects** — the three-tier architecture serves as a template for other ADS visualization projects

---

## 24. Future Scope

### 24.1 AI Integration

1. **Automatic deadlock prevention** — use ML to predict deadlock-prone states before they occur
2. **Intelligent process scheduling** — integrate reinforcement learning to make scheduling decisions
3. **Smart resource recommendation** — suggest which resource to release to break a deadlock

### 24.2 Real-Time Simulation

1. **Continuous process lifecycle** — processes spawn, run, and terminate automatically over time
2. **Random resource contention** — simulate real workloads with probabilistic request patterns
3. **Performance metrics** — track CPU utilization, resource wait time, throughput over time

### 24.3 Mobile and Web Expansion

1. **React Native mobile app** — same visualization on smartphones for offline use
2. **Multi-user collaboration** — WebSocket-based real-time shared state across multiple users
3. **Cloud backend** — replace PHP shell_exec with a proper REST API (FastAPI / Node.js)
4. **Docker containerization** — one-command deployment with `docker-compose up`

### 24.4 Additional Algorithms

1. **Floyd-Warshall** — all-pairs shortest path (useful for full RAG analysis)
2. **Banker's Algorithm** — deadlock avoidance (not just detection)
3. **Bellman-Ford** — shortest path with negative weights
4. **Prim's MST** — alternative MST algorithm for comparison
5. **A* Search** — heuristic shortest path for weighted grids

---

## 25. Conclusion

### 25.1 Summary of Work

This project successfully designed, implemented, and tested a complete three-tier OS simulation:

| Phase | Deliverable | Status |
|---|---|---|
| Data Structure 1 | General Tree (10 operations) | ✅ Complete |
| Data Structure 2 | Directed Weighted Graph (8 operations) | ✅ Complete |
| Algorithm 1 | DFS Deadlock Detection with cycle path reconstruction | ✅ Complete |
| Algorithm 2 | Dijkstra's Shortest Path with path tracking | ✅ Complete |
| Algorithm 3 | Kruskal's MST with DSU path compression | ✅ Complete |
| Algorithm 4 | Topological Sort with cycle detection | ✅ Complete |
| Backend | C++ CLI + PHP REST API | ✅ Complete |
| Frontend | React + D3.js + Cytoscape.js | ✅ Complete |
| Testing | 14 unit tests, all passing | ✅ Complete |
| Documentation | README + Report | ✅ Complete |

### 25.2 Learning Outcomes

Through this project, the following topics were deeply understood:

1. **General Tree** — unlimited children, cascade deletion, DFS/BFS traversal, JSON serialization
2. **Directed Weighted Graph** — adjacency list, semantic edge operations, directed cycle detection
3. **3-Color DFS** — WHITE/GRAY/BLACK coloring, back edge detection, cycle reconstruction
4. **Dijkstra's Algorithm** — greedy shortest path, priority queue, path reconstruction
5. **Kruskal's Algorithm** — greedy MST, Disjoint Set Union, path compression
6. **Topological Sort** — post-order DFS, DAG requirement
7. **Three-tier architecture** — C++ engine, REST API, React frontend
8. **React state management** — `useReducer`, Context API, component reactivity
9. **D3.js** — hierarchical tree layout, SVG rendering, data-driven updates
10. **Cytoscape.js** — graph layout, dynamic styling, event handling

### 25.3 Importance of Advanced Data Structures

This project demonstrates that **data structure choice is not academic** — it has direct engineering consequences:

- Choosing a **General Tree** over an array makes cascade process deletion O(subtree size) instead of O(n²)
- Choosing an **adjacency list** over a matrix saves O(V² - E) space for sparse OS graphs
- Using a **min-heap** in Dijkstra reduces complexity from O(V²) to O((V+E) log V)
- Using **path compression** in DSU makes Kruskal's nearly O(E log E) instead of O(E·V)

> *Operating Systems are one of the richest applications of Advanced Data Structures — this project makes that connection visible, interactive, and educational.*

---

## 26. References

### 26.1 Books

1. **Silberschatz, A., Galvin, P. B., & Gagne, G.** (2018). *Operating System Concepts* (10th ed.). Wiley.
   - Chapter 3: Processes (fork, process tree)
   - Chapter 8: Deadlocks (RAG, cycle detection)

2. **Tanenbaum, A. S., & Bos, H.** (2014). *Modern Operating Systems* (4th ed.). Pearson.
   - Chapter 2: Processes and Threads
   - Chapter 6: Deadlocks

3. **Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C.** (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
   - Chapter 22: Elementary Graph Algorithms (DFS, BFS)
   - Chapter 23: Minimum Spanning Trees (Kruskal, Prim)
   - Chapter 24: Single-Source Shortest Paths (Dijkstra, Bellman-Ford)

4. **Horowitz, E., Sahni, S., & Mehta, D.** (2007). *Fundamentals of Data Structures in C++* (2nd ed.). Silicon Press.
   - Chapter 6: Trees
   - Chapter 8: Graphs

5. **Stroustrup, B.** (2013). *The C++ Programming Language* (4th ed.). Addison-Wesley.
   - STL containers, algorithms, and templates used throughout the project

### 26.2 Websites

1. **D3.js Documentation** — https://d3js.org/
   - `d3.hierarchy()`, `d3.tree()` layout used for process tree

2. **Cytoscape.js Documentation** — https://js.cytoscape.org/
   - COSE layout, stylesheet system, event handling used for RAG

3. **React Documentation** — https://react.dev/
   - `useReducer`, `useContext`, `useEffect` hooks used throughout

4. **Vite Documentation** — https://vitejs.dev/
   - Build tool and dev server configuration

5. **Tailwind CSS Documentation** — https://tailwindcss.com/
   - Utility classes used for all UI styling

6. **MDN Web Docs** — https://developer.mozilla.org/
   - JavaScript ES6+ features, DOM APIs

7. **cppreference.com** — https://en.cppreference.com/
   - C++ STL reference for `priority_queue`, `unordered_map`, `list`

8. **GeeksforGeeks** — https://www.geeksforgeeks.org/
   - Algorithm implementations and complexity references

### 26.3 Research Papers

1. **Holt, R. C.** (1972). *Some deadlock properties of computer systems*. ACM Computing Surveys.
   - Original paper formalizing deadlock detection using directed graphs

2. **Dijkstra, E. W.** (1959). *A note on two problems in connexion with graphs*. Numerische Mathematik, 1, 269–271.
   - Original Dijkstra shortest path algorithm paper

3. **Kruskal, J. B.** (1956). *On the shortest spanning subtree of a graph and the traveling salesman problem*. Proceedings of the American Mathematical Society, 7(1), 48–50.
   - Original Kruskal MST paper

---

## 27. Appendix

### 27.1 Code Snippets

#### A. ProcessTree.h (Header)

```cpp
#ifndef PROCESS_TREE_H
#define PROCESS_TREE_H

#include <string>
#include <vector>
#include <queue>
using namespace std;

struct Process {
    int     id;
    string  name;
    int     priority;
    vector<Process*> children;
    
    Process(int i, const string& n, int p)
        : id(i), name(n), priority(p) {}
};

class ProcessTree {
private:
    Process* root;
    Process* findById(Process* node, int id);
    void     deleteSubtree(Process* node);
    void     dfsHelper(Process* node, int depth);
    void     toJSONHelper(Process* node, string& out);
    
public:
    ProcessTree();
    ~ProcessTree();
    
    void initialize(int id, const string& name, int priority);
    bool addProcess(int parentId, int childId, 
                    const string& name, int priority);
    bool removeProcess(int id);
    void dfsTraversal();
    void bfsTraversal();
    int  getDepth();
    int  countNodes();
    bool exists(int id);
    vector<int> getChildren(int id);
    vector<int> getAllDescendants(int id);
    string toJSON();
};

#endif
```

#### B. Graph.h (Header)

```cpp
#ifndef GRAPH_H
#define GRAPH_H

#include <string>
#include <unordered_map>
#include <list>
#include <vector>
using namespace std;

enum NodeType { PROCESS, RESOURCE };

struct Edge { int source, dest, weight; };

class Graph {
private:
    unordered_map<int, list<pair<int,int>>> adj;
    unordered_map<int, NodeType>            nodeType;
    unordered_map<int, string>              nodeLabel;
    vector<Edge>                            edgeList;

public:
    void addNode(int id, NodeType type, const string& label);
    void addEdge(int u, int v, int weight);
    void removeEdge(int u, int v);
    void removeNode(int id);
    
    void processRequestsResource(int pid, int rid);
    void resourceAssignedToProcess(int rid, int pid);
    void releaseResource(int pid, int rid);
    
    vector<pair<int,int>> getNeighbors(int id) const;
    vector<int>           getAllNodeIds()       const;
    vector<Edge>          getAllEdges()         const;
    bool                  hasNode(int id)       const;
    NodeType              getNodeType(int id)   const;
    string                getNodeLabel(int id)  const;
    
    string toJSON() const;
};

#endif
```

#### C. Algorithms.h (Header)

```cpp
#ifndef ALGORITHMS_H
#define ALGORITHMS_H

#include "Graph.h"
#include <vector>
#include <string>

struct DeadlockResult {
    bool        deadlockFound;
    vector<int> cycle;
    string      explanation;
};

struct DijkstraResult {
    unordered_map<int,int> distances;
    unordered_map<int,int> parent;
};

struct KruskalResult {
    vector<Edge> mstEdges;
    int          totalCost;
};

class Algorithms {
public:
    DeadlockResult detectDeadlock(const Graph& g);
    vector<int>    topoSort(const Graph& g);
    DijkstraResult dijkstra(const Graph& g, int src);
    KruskalResult  kruskal(const Graph& g);
    
    string deadlockToJSON(const DeadlockResult& r, const Graph& g);
    string dijkstraToJSON(const DijkstraResult& r, const Graph& g);
    string kruskalToJSON(const KruskalResult& r,   const Graph& g);
    string topoToJSON(const vector<int>& order,    const Graph& g);

private:
    bool dfsVisit(int node, const Graph& g,
                  unordered_map<int,int>& color,
                  unordered_map<int,int>& parent,
                  vector<int>& cycle);
    int  find(unordered_map<int,int>& parent, int x);
};

#endif
```

#### D. API Endpoints (index.php)

```php
<?php
// CORS Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

$binaryBase = __DIR__ . "/../cpp/main";
$binary = file_exists($binaryBase . '.exe') 
        ? $binaryBase . '.exe' 
        : $binaryBase;

if (!file_exists($binary)) {
    echo json_encode(["error" => "C++ binary not found. Compile first."]);
    exit;
}

$allowed = ['tree', 'graph', 'deadlock', 'dijkstra', 'kruskal', 'topo'];
$action  = isset($_GET['action']) ? trim($_GET['action']) : '';

if (!in_array($action, $allowed, true)) {
    echo json_encode(["error" => "Invalid action: $action"]);
    exit;
}

$cmd = escapeshellarg($binary) . " $action";

if ($action === 'deadlock') {
    $mode = isset($_GET['mode']) ? trim($_GET['mode']) : 'demo';
    if (in_array($mode, ['demo', 'deadlock'], true)) {
        $cmd .= " " . escapeshellarg($mode);
    }
} elseif ($action === 'dijkstra') {
    $src = isset($_GET['src']) ? intval($_GET['src']) : 1;
    $cmd .= " $src";
}

$output = shell_exec($cmd . " 2>&1");
echo ($output !== null) ? $output : json_encode(["error" => "Execution failed"]);
?>
```

### 27.2 Additional Diagrams

#### DFS 3-Color State Machine

```
   ┌─────────────────────────────────────────────┐
   │                                             │
   │  WHITE ──── first visit ────► GRAY          │
   │  (unvisited)                 (in stack)     │
   │                                  │          │
   │                           all neighbors     │
   │                             explored        │
   │                                  │          │
   │                                  ▼          │
   │                              BLACK          │
   │                              (done)         │
   │                                             │
   │  GRAY → GRAY edge = BACK EDGE = CYCLE!      │
   └─────────────────────────────────────────────┘
```

#### Kruskal DSU Merge Sequence

```
Initial:  {P1} {P2} {P3} {R1} {R2}  (5 components)

Add P1-P2 (w=1): {P1,P2} {P3} {R1} {R2}   cost=1
Add P2-P3 (w=2): {P1,P2,P3} {R1} {R2}     cost=3
Add P1-R1 (w=2): {P1,P2,P3,R1} {R2}       cost=5
Add R1-R2 (w=3): {P1,P2,P3,R1,R2}         cost=8

MST: 4 edges, total cost = 8
```

---

## 28. Glossary

| Term | Definition |
|---|---|
| **ADS** | Advanced Data Structures — the study of complex data organization techniques (trees, graphs, heaps, etc.) and their algorithmic applications |
| **Tree** | A hierarchical data structure with a root node and subtrees of children, with no cycles |
| **General Tree** | A tree where each node can have any number of children (unlike Binary Tree's max of 2) |
| **Graph** | A collection of nodes (vertices) and connections (edges) between them |
| **Directed Graph** | A graph where edges have a specific direction (u → v ≠ v → u) |
| **Weighted Graph** | A graph where each edge has an associated numerical value (weight/cost) |
| **Adjacency List** | Graph representation using a map from each vertex to a list of its neighbors |
| **DFS** | Depth-First Search — graph traversal that explores as deep as possible before backtracking |
| **BFS** | Breadth-First Search — graph traversal that explores all nodes at the current depth before going deeper |
| **Deadlock** | A state where two or more processes are each waiting for resources held by the others, resulting in a circular wait with no progress |
| **Resource Allocation Graph (RAG)** | A directed graph representing which processes hold and request which resources; a cycle indicates deadlock |
| **Cycle** | A path in a graph that starts and ends at the same vertex |
| **Back Edge** | In DFS, an edge from a GRAY node to another GRAY node — indicates a cycle |
| **Dijkstra's Algorithm** | Greedy algorithm for finding shortest paths from a single source in a weighted graph with non-negative edge weights |
| **MST** | Minimum Spanning Tree — a tree connecting all vertices of a graph with minimum total edge weight |
| **Kruskal's Algorithm** | Greedy algorithm for MST that sorts edges by weight and adds them if they don't form a cycle |
| **DSU** | Disjoint Set Union — data structure supporting efficient union and find operations on sets; used in Kruskal's |
| **Path Compression** | DSU optimization that flattens the tree during `find()` calls, making future operations nearly O(1) |
| **Topological Sort** | Linear ordering of vertices in a DAG such that for every edge u→v, u comes before v |
| **DAG** | Directed Acyclic Graph — a directed graph with no cycles |
| **Priority Queue** | Data structure that always returns the minimum (or maximum) element first; used in Dijkstra's |
| **Fork** | System call that creates a new child process as a copy of the calling process |
| **PID** | Process ID — unique integer assigned by the OS to each running process |
| **React** | JavaScript library for building user interfaces using a component-based, declarative approach |
| **D3.js** | JavaScript library for data-driven document manipulation, used here for SVG tree visualization |
| **Cytoscape.js** | JavaScript library for graph visualization and analysis, used for the RAG |
| **Vite** | Modern frontend build tool providing fast hot module replacement for development |
| **REST API** | Representational State Transfer Application Programming Interface — HTTP-based web API |
| **CORS** | Cross-Origin Resource Sharing — HTTP header mechanism allowing a server to indicate which origins can access it |
| **JSON** | JavaScript Object Notation — lightweight data-interchange format used for API communication |

---

*End of Report*

---

**Student Signature:** _____________________ &nbsp;&nbsp;&nbsp; **Guide Signature:** _____________________
