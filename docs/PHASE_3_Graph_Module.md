# Phase 3: Graph Module – Resource Allocation Graph

> **Goal:** Build the Resource Allocation Graph (RAG) using a directed adjacency list. This models which processes hold which resources, and which processes are waiting for which resources — the exact structure that enables deadlock detection.

---

## 3.1 Concept: Resource Allocation Graph

In OS theory, a **Resource Allocation Graph (RAG)** has two types of nodes and two types of edges:

```
NODE TYPES:
  ● Process node   (circle)   — e.g. P1, P2, P3
  ■ Resource node  (square)   — e.g. R1, R2, R3

EDGE TYPES:
  P → R   REQUEST edge    "Process P1 is WAITING for resource R1"
  R → P   ASSIGNMENT edge "Resource R1 is HELD BY process P1"
```

### Example RAG (Deadlock Scenario):
```
  P1 ──request──→ R1 ──assigned──→ P2
  ↑                                  |
  └──────────assigned── R2 ←─request─┘

  P1 holds R2, wants R1
  P2 holds R1, wants R2
  → CYCLE → DEADLOCK
```

### Example RAG (No Deadlock):
```
  P1 ──request──→ R1 ──assigned──→ P2
  P3 ──request──→ R2

  No cycle → system is safe
```

---

## 3.2 Node ID Convention

To avoid ID collision between processes and resources, we use this convention:

| Entity | ID Range | Example |
|---|---|---|
| Process nodes | 1–499 | P1=1, P2=2 |
| Resource nodes | 500–999 | R1=500, R2=501 |

This lets us store processes and resources in the **same graph** without ambiguity.

```cpp
// Helpers to convert
int resourceId(int r) { return r + 500; }  // R1 → 501... wait, R1 → 500+1=501
// Convention: R1=500, R2=501, R3=502 → resourceId(n) = 499 + n
```

---

## 3.3 File: `Graph.h`

```cpp
#ifndef GRAPH_H
#define GRAPH_H

#include <iostream>
#include <unordered_map>
#include <list>
#include <vector>
#include <string>
#include <set>
using namespace std;

// ─────────────────────────────────────────
//  Edge structure (for Kruskal / Dijkstra)
// ─────────────────────────────────────────
struct Edge {
    int u, v, w;      // source, destination, weight
    bool operator<(const Edge& other) const {
        return w < other.w;   // sort by weight (for Kruskal)
    }
};

// ─────────────────────────────────────────
//  Node Type Enum
// ─────────────────────────────────────────
enum NodeType { PROCESS, RESOURCE };

// ─────────────────────────────────────────
//  Graph Class
// ─────────────────────────────────────────
class Graph {
public:
    // Adjacency list: node → list of (neighbor, weight)
    unordered_map<int, list<pair<int,int>>> adj;

    // Node metadata
    unordered_map<int, NodeType> nodeType;
    unordered_map<int, string>   nodeLabel;   // e.g. "P1", "R2"

    // Edge list (for Kruskal)
    vector<Edge> edgeList;

    // ─── Operations ───
    void addNode(int id, NodeType type, string label = "");
    void addEdge(int u, int v, int weight = 1);
    void removeEdge(int u, int v);
    void removeNode(int id);

    // ─── Queries ───
    bool nodeExists(int id);
    bool edgeExists(int u, int v);
    vector<int> getNeighbors(int id);
    vector<int> getAllNodes();

    // ─── Display ───
    void printGraph();
    string toJSON();     // for React frontend

    // ─── Request / Assign shortcuts ───
    void processRequestsResource(int processId, int resourceId, int cost = 1);
    void resourceAssignedToProcess(int resourceId, int processId, int cost = 1);
    void releaseResource(int processId, int resourceId);
};

#endif
```

---

## 3.4 File: `Graph.cpp`

```cpp
#include "Graph.h"
#include <sstream>
#include <algorithm>

// ─────────────────────────────────────────
//  Add Node
// ─────────────────────────────────────────
void Graph::addNode(int id, NodeType type, string label) {
    if (nodeExists(id)) {
        cerr << "WARNING: Node " << id << " already exists.\n";
        return;
    }
    adj[id];                   // initialize empty adjacency list
    nodeType[id]  = type;
    nodeLabel[id] = label.empty()
        ? (type == PROCESS ? "P" + to_string(id)
                           : "R" + to_string(id - 499))
        : label;
}

// ─────────────────────────────────────────
//  Add Directed Edge
// ─────────────────────────────────────────
void Graph::addEdge(int u, int v, int weight) {
    if (!nodeExists(u)) addNode(u, PROCESS);
    if (!nodeExists(v)) addNode(v, PROCESS);

    // Avoid duplicate edges
    for (auto& p : adj[u]) {
        if (p.first == v) {
            cerr << "WARNING: Edge " << u << " → " << v
                 << " already exists.\n";
            return;
        }
    }

    adj[u].push_back({v, weight});
    edgeList.push_back({u, v, weight});
}

// ─────────────────────────────────────────
//  Remove Edge
// ─────────────────────────────────────────
void Graph::removeEdge(int u, int v) {
    adj[u].remove_if([v](pair<int,int> p){ return p.first == v; });

    edgeList.erase(
        remove_if(edgeList.begin(), edgeList.end(),
                  [u, v](Edge& e){ return e.u == u && e.v == v; }),
        edgeList.end()
    );
}

// ─────────────────────────────────────────
//  Remove Node (and all its edges)
// ─────────────────────────────────────────
void Graph::removeNode(int id) {
    adj.erase(id);
    nodeType.erase(id);
    nodeLabel.erase(id);

    // Remove incoming edges to this node
    for (auto& [node, neighbors] : adj) {
        neighbors.remove_if([id](pair<int,int> p){ return p.first == id; });
    }

    // Clean edge list
    edgeList.erase(
        remove_if(edgeList.begin(), edgeList.end(),
                  [id](Edge& e){ return e.u == id || e.v == id; }),
        edgeList.end()
    );
}

// ─────────────────────────────────────────
//  Queries
// ─────────────────────────────────────────
bool Graph::nodeExists(int id) {
    return adj.count(id) > 0;
}

bool Graph::edgeExists(int u, int v) {
    if (!nodeExists(u)) return false;
    for (auto& p : adj[u])
        if (p.first == v) return true;
    return false;
}

vector<int> Graph::getNeighbors(int id) {
    vector<int> result;
    if (!nodeExists(id)) return result;
    for (auto& p : adj[id])
        result.push_back(p.first);
    return result;
}

vector<int> Graph::getAllNodes() {
    vector<int> result;
    for (auto& [id, _] : adj)
        result.push_back(id);
    return result;
}

// ─────────────────────────────────────────
//  Semantic Shortcuts
// ─────────────────────────────────────────
void Graph::processRequestsResource(int pId, int rId, int cost) {
    // Ensure correct node types
    if (!nodeExists(pId))  addNode(pId, PROCESS,  "P" + to_string(pId));
    if (!nodeExists(rId))  addNode(rId, RESOURCE, "R" + to_string(rId - 499));
    addEdge(pId, rId, cost);   // P → R (request)
}

void Graph::resourceAssignedToProcess(int rId, int pId, int cost) {
    if (!nodeExists(rId))  addNode(rId, RESOURCE, "R" + to_string(rId - 499));
    if (!nodeExists(pId))  addNode(pId, PROCESS,  "P" + to_string(pId));
    addEdge(rId, pId, cost);   // R → P (assignment)
}

void Graph::releaseResource(int pId, int rId) {
    removeEdge(pId, rId);    // remove request
    removeEdge(rId, pId);    // remove assignment
}

// ─────────────────────────────────────────
//  Print Graph
// ─────────────────────────────────────────
void Graph::printGraph() {
    cout << "\n===== RESOURCE ALLOCATION GRAPH =====\n";
    for (auto& [node, neighbors] : adj) {
        string label = nodeLabel.count(node) ? nodeLabel[node]
                                             : to_string(node);
        string type  = (nodeType[node] == PROCESS) ? "[Process]"
                                                    : "[Resource]";
        cout << label << " " << type << "  →  ";
        if (neighbors.empty()) {
            cout << "(no outgoing edges)";
        }
        for (auto& [nbr, w] : neighbors) {
            string nbrLabel = nodeLabel.count(nbr)
                            ? nodeLabel[nbr]
                            : to_string(nbr);
            cout << nbrLabel << "(w=" << w << ")  ";
        }
        cout << "\n";
    }
    cout << "Total nodes: " << adj.size()
         << " | Edges: "    << edgeList.size() << "\n";
    cout << "======================================\n\n";
}

// ─────────────────────────────────────────
//  Convert to JSON (for React)
// ─────────────────────────────────────────
string Graph::toJSON() {
    ostringstream oss;
    oss << "{\"nodes\":[";

    bool first = true;
    for (auto& [id, _] : adj) {
        if (!first) oss << ",";
        first = false;
        string lbl  = nodeLabel.count(id) ? nodeLabel[id] : to_string(id);
        string type = (nodeType[id] == PROCESS) ? "process" : "resource";
        oss << "{\"id\":" << id
            << ",\"label\":\"" << lbl << "\""
            << ",\"type\":\"" << type << "\"}";
    }

    oss << "],\"edges\":[";
    first = true;
    for (auto& e : edgeList) {
        if (!first) oss << ",";
        first = false;
        oss << "{\"source\":" << e.u
            << ",\"target\":" << e.v
            << ",\"weight\":" << e.w << "}";
    }
    oss << "]}";
    return oss.str();
}
```

---

## 3.5 Sample Scenarios

### Scenario A: Safe State (No Deadlock)

```
addNode(1, PROCESS,  "P1")
addNode(2, PROCESS,  "P2")
addNode(500, RESOURCE, "R1")
addNode(501, RESOURCE, "R2")

processRequestsResource(1, 500)     // P1 wants R1
resourceAssignedToProcess(500, 2)   // R1 held by P2
processRequestsResource(3, 501)     // P3 wants R2

→ Graph has no cycle → No deadlock
```

### Scenario B: Deadlock (Cycle)

```
processRequestsResource(1, 500)     // P1 → R1 (P1 wants R1)
resourceAssignedToProcess(500, 2)   // R1 → P2 (R1 given to P2)
processRequestsResource(2, 501)     // P2 → R2 (P2 wants R2)
resourceAssignedToProcess(501, 1)   // R2 → P1 (R2 given to P1)

Cycle: P1 → R1 → P2 → R2 → P1
→ DEADLOCK DETECTED
```

---

## 3.6 Expected Print Output

```
===== RESOURCE ALLOCATION GRAPH =====
P1 [Process]   →  R1(w=1)
R1 [Resource]  →  P2(w=1)
P2 [Process]   →  R2(w=1)
R2 [Resource]  →  P1(w=1)
Total nodes: 4 | Edges: 4
======================================
```

---

## 3.7 Expected JSON Output

```json
{
  "nodes": [
    { "id": 1,   "label": "P1", "type": "process"  },
    { "id": 2,   "label": "P2", "type": "process"  },
    { "id": 500, "label": "R1", "type": "resource" },
    { "id": 501, "label": "R2", "type": "resource" }
  ],
  "edges": [
    { "source": 1,   "target": 500, "weight": 1 },
    { "source": 500, "target": 2,   "weight": 1 },
    { "source": 2,   "target": 501, "weight": 1 },
    { "source": 501, "target": 1,   "weight": 1 }
  ]
}
```

---

## 3.8 Test Cases

| Test | Input | Expected |
|---|---|---|
| Add process node | `addNode(1, PROCESS, "P1")` | Node P1 added |
| Add resource node | `addNode(500, RESOURCE, "R1")` | Node R1 added |
| Add request edge | `processRequestsResource(1, 500)` | Edge P1→R1 |
| Add duplicate edge | Same edge again | WARNING, not added twice |
| Remove edge | `removeEdge(1, 500)` | Edge P1→R1 deleted |
| Remove node | `removeNode(500)` | R1 + all edges involving it deleted |
| Edge exists check | `edgeExists(1, 500)` | true/false |
| JSON output | `toJSON()` | Valid JSON with nodes + edges |

---

## 3.9 Compile & Test

```bash
cd backend/cpp
g++ -std=c++17 -o test_graph Graph.cpp main.cpp
./test_graph

# Test output: graph printed, JSON printed
```

---

## ✅ Phase 3 Complete → Proceed to Phase 4: Core Algorithms
