# Phase 4: Core Algorithms – The ADS Engine

> **Goal:** Implement all four advanced algorithms on top of the Graph and Tree modules built in Phases 2 and 3. This is the **heart** of the project — every algorithm solves a real OS problem.

---

## 4.1 Algorithm Overview

| # | Algorithm | Problem It Solves | Time Complexity |
|---|---|---|---|
| 4.1 | DFS Cycle Detection | Deadlock detection | O(V + E) |
| 4.2 | Topological Sort | Safe execution order | O(V + E) |
| 4.3 | Dijkstra's Shortest Path | Optimal resource routing | O((V+E) log V) |
| 4.4 | Kruskal's MST | Minimum cost system design | O(E log E) |

---

## 4.2 File: `Algorithms.h`

```cpp
#ifndef ALGORITHMS_H
#define ALGORITHMS_H

#include "Graph.h"
#include "ProcessTree.h"
#include <unordered_map>
#include <vector>
#include <string>
using namespace std;

// ─────────────────────────────────────────
//  Deadlock Detection Result
// ─────────────────────────────────────────
struct DeadlockResult {
    bool deadlockFound;
    vector<int> cycle;          // the nodes forming the cycle
    string explanation;
};

// ─────────────────────────────────────────
//  Dijkstra Result
// ─────────────────────────────────────────
struct DijkstraResult {
    unordered_map<int, int>  distance;   // node → min distance from src
    unordered_map<int, int>  parent;     // node → parent (for path trace)
    vector<int>              path;       // path from src to a target
};

// ─────────────────────────────────────────
//  Kruskal Result
// ─────────────────────────────────────────
struct KruskalResult {
    vector<Edge> mstEdges;
    int          totalCost;
};

// ─────────────────────────────────────────
//  Algorithms Class
// ─────────────────────────────────────────
class Algorithms {
private:
    // Deadlock helpers
    bool dfsVisit(int node,
                  unordered_map<int, list<pair<int,int>>>& adj,
                  unordered_map<int, int>& color,  // 0=white,1=gray,2=black
                  unordered_map<int, int>& parent,
                  vector<int>& cycle);

    // Topological sort helpers
    void topoVisit(int node,
                   unordered_map<int, list<pair<int,int>>>& adj,
                   unordered_map<int, bool>& visited,
                   vector<int>& order);

    // DSU for Kruskal
    unordered_map<int, int> dsuParent;
    int  dsuFind(int x);
    void dsuUnite(int x, int y);

public:
    // ── Algorithm 1: Deadlock Detection ──
    DeadlockResult detectDeadlock(Graph& g);

    // ── Algorithm 2: Topological Sort ──
    vector<int> topologicalSort(Graph& g);   // returns empty if cycle exists

    // ── Algorithm 3: Dijkstra ──
    DijkstraResult dijkstra(Graph& g, int src);
    vector<int>    getPath(DijkstraResult& result, int target);

    // ── Algorithm 4: Kruskal ──
    KruskalResult kruskal(Graph& g);

    // ── Output Helpers ──
    void printDeadlockResult(DeadlockResult& r);
    void printDijkstraResult(DijkstraResult& r, Graph& g, int src);
    void printKruskalResult(KruskalResult& r,  Graph& g);
    void printTopoResult(vector<int>& order,   Graph& g);

    // ── JSON for frontend ──
    string deadlockToJSON(DeadlockResult& r);
    string dijkstraToJSON(DijkstraResult& r,   Graph& g);
    string kruskalToJSON(KruskalResult& r,     Graph& g);
    string topoToJSON(vector<int>& order,      Graph& g);
};

#endif
```

---

## 4.3 File: `Algorithms.cpp`

```cpp
#include "Algorithms.h"
#include <queue>
#include <stack>
#include <algorithm>
#include <climits>
#include <sstream>

// ════════════════════════════════════════════════════════
//  ALGORITHM 1: DEADLOCK DETECTION (DFS Cycle Detection)
// ════════════════════════════════════════════════════════
//
//  COLOR CODING (standard DFS):
//    0 = WHITE  → Not visited
//    1 = GRAY   → Currently in recursion stack (being processed)
//    2 = BLACK  → Fully processed
//
//  DEADLOCK = back edge found = GRAY node reached again
//

bool Algorithms::dfsVisit(
    int node,
    unordered_map<int, list<pair<int,int>>>& adj,
    unordered_map<int, int>& color,
    unordered_map<int, int>& parent,
    vector<int>& cycle)
{
    color[node] = 1;    // Mark GRAY (in stack)

    for (auto& [neighbor, weight] : adj[node]) {
        if (color[neighbor] == 1) {
            // Back edge found → cycle exists
            // Reconstruct cycle path
            cycle.push_back(neighbor);
            cycle.push_back(node);

            int cur = node;
            while (cur != neighbor && parent.count(cur)) {
                cur = parent[cur];
                cycle.push_back(cur);
            }
            reverse(cycle.begin(), cycle.end());
            return true;
        }
        if (color[neighbor] == 0) {
            parent[neighbor] = node;
            if (dfsVisit(neighbor, adj, color, parent, cycle))
                return true;
        }
    }

    color[node] = 2;    // Mark BLACK (done)
    return false;
}

DeadlockResult Algorithms::detectDeadlock(Graph& g) {
    DeadlockResult result;
    result.deadlockFound = false;

    unordered_map<int, int> color;
    unordered_map<int, int> parent;

    for (auto& [node, _] : g.adj)
        color[node] = 0;    // all WHITE initially

    for (auto& [node, _] : g.adj) {
        if (color[node] == 0) {
            if (dfsVisit(node, g.adj, color, parent, result.cycle)) {
                result.deadlockFound = true;

                // Build explanation
                ostringstream oss;
                oss << "Deadlock detected! Cycle: ";
                for (size_t i = 0; i < result.cycle.size(); i++) {
                    int id = result.cycle[i];
                    string lbl = g.nodeLabel.count(id)
                               ? g.nodeLabel[id] : to_string(id);
                    if (i > 0) oss << " → ";
                    oss << lbl;
                }
                result.explanation = oss.str();
                return result;
            }
        }
    }

    result.explanation = "No deadlock detected. System is in a safe state.";
    return result;
}


// ════════════════════════════════════════════════════════
//  ALGORITHM 2: TOPOLOGICAL SORT (Kahn's / DFS)
// ════════════════════════════════════════════════════════
//
//  Use: Find safe process execution order.
//  Only works on DAGs (no cycles).
//  If cycle exists → return empty vector.
//

void Algorithms::topoVisit(
    int node,
    unordered_map<int, list<pair<int,int>>>& adj,
    unordered_map<int, bool>& visited,
    vector<int>& order)
{
    visited[node] = true;
    for (auto& [neighbor, _] : adj[node]) {
        if (!visited[neighbor])
            topoVisit(neighbor, adj, visited, order);
    }
    order.push_back(node);   // push AFTER processing all neighbors
}

vector<int> Algorithms::topologicalSort(Graph& g) {
    // First check: if deadlock exists, topo sort is invalid
    DeadlockResult dr = detectDeadlock(g);
    if (dr.deadlockFound) {
        cerr << "Cannot perform Topological Sort: cycle exists.\n";
        return {};
    }

    unordered_map<int, bool> visited;
    vector<int> order;

    for (auto& [node, _] : g.adj)
        visited[node] = false;

    for (auto& [node, _] : g.adj) {
        if (!visited[node])
            topoVisit(node, g.adj, visited, order);
    }

    reverse(order.begin(), order.end());   // reverse post-order = topo order
    return order;
}


// ════════════════════════════════════════════════════════
//  ALGORITHM 3: DIJKSTRA'S SHORTEST PATH
// ════════════════════════════════════════════════════════
//
//  Use: Find minimum-cost path from a source process to
//       all other nodes (processes and resources).
//
//  Steps:
//    1. Initialize all distances to INF, source = 0
//    2. Use min-heap priority queue: (distance, node)
//    3. For each extracted node, relax all outgoing edges
//    4. Track parent for path reconstruction
//

DijkstraResult Algorithms::dijkstra(Graph& g, int src) {
    DijkstraResult result;

    // Initialize
    for (auto& [node, _] : g.adj) {
        result.distance[node] = INT_MAX;
        result.parent[node]   = -1;
    }
    result.distance[src] = 0;

    // Min-heap: (cost, node)
    priority_queue<
        pair<int,int>,
        vector<pair<int,int>>,
        greater<pair<int,int>>
    > pq;
    pq.push({0, src});

    while (!pq.empty()) {
        auto [dist, node] = pq.top();
        pq.pop();

        // Skip stale entries
        if (dist > result.distance[node]) continue;

        for (auto& [neighbor, weight] : g.adj[node]) {
            int newDist = result.distance[node] + weight;

            if (newDist < result.distance[neighbor]) {
                result.distance[neighbor] = newDist;
                result.parent[neighbor]   = node;
                pq.push({newDist, neighbor});
            }
        }
    }

    return result;
}

// Reconstruct path from src to target using parent map
vector<int> Algorithms::getPath(DijkstraResult& result, int target) {
    vector<int> path;
    int cur = target;

    if (result.distance[target] == INT_MAX) return path;  // unreachable

    while (cur != -1) {
        path.push_back(cur);
        cur = result.parent[cur];
    }
    reverse(path.begin(), path.end());
    return path;
}


// ════════════════════════════════════════════════════════
//  ALGORITHM 4: KRUSKAL'S MINIMUM SPANNING TREE
// ════════════════════════════════════════════════════════
//
//  Use: Find minimum cost to connect all system components.
//
//  Steps:
//    1. Sort all edges by weight (ascending)
//    2. Use Disjoint Set Union (DSU) to detect cycles
//    3. Add edge if it connects two different components
//    4. Stop when MST has V-1 edges
//

int Algorithms::dsuFind(int x) {
    if (!dsuParent.count(x)) dsuParent[x] = x;
    if (dsuParent[x] != x)
        dsuParent[x] = dsuFind(dsuParent[x]);   // path compression
    return dsuParent[x];
}

void Algorithms::dsuUnite(int x, int y) {
    dsuParent[dsuFind(x)] = dsuFind(y);
}

KruskalResult Algorithms::kruskal(Graph& g) {
    KruskalResult result;
    result.totalCost = 0;
    dsuParent.clear();

    // Copy and sort edges by weight
    vector<Edge> sortedEdges = g.edgeList;
    sort(sortedEdges.begin(), sortedEdges.end());

    // Initialize DSU
    for (auto& [node, _] : g.adj)
        dsuParent[node] = node;

    for (auto& edge : sortedEdges) {
        int rootU = dsuFind(edge.u);
        int rootV = dsuFind(edge.v);

        if (rootU != rootV) {
            // Different components → add to MST
            dsuUnite(edge.u, edge.v);
            result.mstEdges.push_back(edge);
            result.totalCost += edge.w;
        }
        // If same component → adding would create cycle → skip
    }

    return result;
}


// ════════════════════════════════════════════════════════
//  PRINT HELPERS
// ════════════════════════════════════════════════════════

void Algorithms::printDeadlockResult(DeadlockResult& r) {
    cout << "\n===== DEADLOCK DETECTION =====\n";
    cout << (r.deadlockFound ? "⚠  DEADLOCK DETECTED\n"
                             : "✓  SAFE STATE\n");
    cout << r.explanation << "\n";
    cout << "==============================\n\n";
}

void Algorithms::printDijkstraResult(DijkstraResult& r, Graph& g, int src) {
    string srcLabel = g.nodeLabel.count(src)
                    ? g.nodeLabel[src] : to_string(src);
    cout << "\n===== DIJKSTRA FROM " << srcLabel << " =====\n";

    for (auto& [node, dist] : r.distance) {
        string lbl = g.nodeLabel.count(node)
                   ? g.nodeLabel[node] : to_string(node);

        if (dist == INT_MAX)
            cout << lbl << "  →  unreachable\n";
        else {
            cout << lbl << "  →  distance=" << dist << "  path: ";
            vector<int> path = getPath(r, node);
            for (size_t i = 0; i < path.size(); i++) {
                string pl = g.nodeLabel.count(path[i])
                          ? g.nodeLabel[path[i]] : to_string(path[i]);
                if (i > 0) cout << " → ";
                cout << pl;
            }
            cout << "\n";
        }
    }
    cout << "==============================\n\n";
}

void Algorithms::printKruskalResult(KruskalResult& r, Graph& g) {
    cout << "\n===== KRUSKAL MST =====\n";
    for (auto& e : r.mstEdges) {
        string lu = g.nodeLabel.count(e.u) ? g.nodeLabel[e.u] : to_string(e.u);
        string lv = g.nodeLabel.count(e.v) ? g.nodeLabel[e.v] : to_string(e.v);
        cout << lu << " ─── " << lv
             << "  (cost=" << e.w << ")\n";
    }
    cout << "Total MST Cost: " << r.totalCost << "\n";
    cout << "=======================\n\n";
}

void Algorithms::printTopoResult(vector<int>& order, Graph& g) {
    cout << "\n===== TOPOLOGICAL ORDER (Safe Execution) =====\n";
    if (order.empty()) {
        cout << "Cannot determine order: cycle/deadlock exists.\n";
        return;
    }
    for (size_t i = 0; i < order.size(); i++) {
        string lbl = g.nodeLabel.count(order[i])
                   ? g.nodeLabel[order[i]] : to_string(order[i]);
        if (i > 0) cout << " → ";
        cout << lbl;
    }
    cout << "\n==============================================\n\n";
}


// ════════════════════════════════════════════════════════
//  JSON SERIALIZERS
// ════════════════════════════════════════════════════════

string Algorithms::deadlockToJSON(DeadlockResult& r) {
    ostringstream oss;
    oss << "{\"deadlock\":" << (r.deadlockFound ? "true" : "false");
    oss << ",\"explanation\":\"" << r.explanation << "\"";
    oss << ",\"cycle\":[";
    for (size_t i = 0; i < r.cycle.size(); i++) {
        if (i > 0) oss << ",";
        oss << r.cycle[i];
    }
    oss << "]}";
    return oss.str();
}

string Algorithms::dijkstraToJSON(DijkstraResult& r, Graph& g) {
    ostringstream oss;
    oss << "{\"distances\":[";
    bool first = true;
    for (auto& [node, dist] : r.distance) {
        if (!first) oss << ",";
        first = false;
        string lbl = g.nodeLabel.count(node)
                   ? g.nodeLabel[node] : to_string(node);
        oss << "{\"node\":" << node
            << ",\"label\":\"" << lbl << "\""
            << ",\"distance\":" << (dist == INT_MAX ? -1 : dist)
            << "}";
    }
    oss << "]}";
    return oss.str();
}

string Algorithms::kruskalToJSON(KruskalResult& r, Graph& g) {
    ostringstream oss;
    oss << "{\"totalCost\":" << r.totalCost << ",\"edges\":[";
    for (size_t i = 0; i < r.mstEdges.size(); i++) {
        if (i > 0) oss << ",";
        auto& e = r.mstEdges[i];
        string lu = g.nodeLabel.count(e.u) ? g.nodeLabel[e.u] : to_string(e.u);
        string lv = g.nodeLabel.count(e.v) ? g.nodeLabel[e.v] : to_string(e.v);
        oss << "{\"u\":" << e.u
            << ",\"v\":" << e.v
            << ",\"labelU\":\"" << lu << "\""
            << ",\"labelV\":\"" << lv << "\""
            << ",\"weight\":" << e.w << "}";
    }
    oss << "]}";
    return oss.str();
}

string Algorithms::topoToJSON(vector<int>& order, Graph& g) {
    ostringstream oss;
    oss << "{\"order\":[";
    for (size_t i = 0; i < order.size(); i++) {
        if (i > 0) oss << ",";
        string lbl = g.nodeLabel.count(order[i])
                   ? g.nodeLabel[order[i]] : to_string(order[i]);
        oss << "{\"id\":" << order[i]
            << ",\"label\":\"" << lbl << "\"}";
    }
    oss << "]}";
    return oss.str();
}
```

---

## 4.4 Algorithm Walkthroughs

### Deadlock Detection — Step-by-Step

```
Graph: P1→R1→P2→R2→P1 (deadlock)

Step 1: Visit P1 → color[P1] = GRAY
Step 2:   Visit R1 → color[R1] = GRAY
Step 3:     Visit P2 → color[P2] = GRAY
Step 4:       Visit R2 → color[R2] = GRAY
Step 5:         Visit P1 → color[P1] == GRAY ← BACK EDGE!
              → CYCLE FOUND: R2 → P1

Cycle path reconstruction: P1 → R1 → P2 → R2 → P1
Result: DEADLOCK DETECTED
```

### Dijkstra — Step-by-Step

```
Graph:  P1 ─2─ R1 ─3─ P2
             └─4─ P3

src = P1
Initial: dist = {P1:0, R1:∞, P2:∞, P3:∞}

Step 1: Extract P1 (dist=0)
        Relax R1: dist[R1] = 0+2 = 2
        pq = [(2, R1)]

Step 2: Extract R1 (dist=2)
        Relax P2: dist[P2] = 2+3 = 5
        Relax P3: dist[P3] = 2+4 = 6
        pq = [(5, P2), (6, P3)]

Step 3: Extract P2 (dist=5) — no unrelaxed neighbors
Step 4: Extract P3 (dist=6) — no unrelaxed neighbors

Final: dist = {P1:0, R1:2, P2:5, P3:6}
```

### Kruskal — Step-by-Step

```
Edges (sorted): (P1-R1,2), (R1-P2,3), (R1-P3,4), (P2-P3,5)
DSU: {P1,R1,P2,P3} each is own component

Step 1: Edge (P1-R1, w=2) → find(P1)≠find(R1) → ADD → cost=2
        Components: {P1,R1}, {P2}, {P3}

Step 2: Edge (R1-P2, w=3) → find(R1)≠find(P2) → ADD → cost=5
        Components: {P1,R1,P2}, {P3}

Step 3: Edge (R1-P3, w=4) → find(R1)≠find(P3) → ADD → cost=9
        Components: {P1,R1,P2,P3}

Step 4: Edge (P2-P3, w=5) → find(P2)==find(P3) → SKIP (cycle)

MST: (P1-R1,2), (R1-P2,3), (R1-P3,4) | Total cost = 9
```

---

## 4.5 Expected Outputs

### Deadlock Result
```
===== DEADLOCK DETECTION =====
⚠  DEADLOCK DETECTED
Deadlock detected! Cycle: P1 → R1 → P2 → R2 → P1
==============================
```

### Dijkstra Result
```
===== DIJKSTRA FROM P1 =====
P1  →  distance=0  path: P1
R1  →  distance=2  path: P1 → R1
P2  →  distance=5  path: P1 → R1 → P2
P3  →  distance=6  path: P1 → R1 → P3
==============================
```

### Kruskal Result
```
===== KRUSKAL MST =====
P1 ─── R1  (cost=2)
R1 ─── P2  (cost=3)
R1 ─── P3  (cost=4)
Total MST Cost: 9
=======================
```

### Topological Sort
```
===== TOPOLOGICAL ORDER (Safe Execution) =====
P1 → P2 → R1 → P3 → R2
==============================================
```

---

## 4.6 Time Complexity Summary

| Algorithm | Data Structure Used | Time | Space |
|---|---|---|---|
| DFS Cycle Detection | Adjacency list + color map | O(V+E) | O(V) |
| Topological Sort | Adjacency list + visited map | O(V+E) | O(V) |
| Dijkstra | Min-heap + distance map | O((V+E) log V) | O(V) |
| Kruskal | Sorted edge list + DSU | O(E log E) | O(V) |

---

## 4.7 Compile & Test All Algorithms

```bash
cd backend/cpp
g++ -std=c++17 -o main main.cpp ProcessTree.cpp Graph.cpp Algorithms.cpp

# Test deadlock
./main deadlock

# Test Dijkstra from node 1
./main dijkstra 1

# Test Kruskal
./main kruskal

# Test topological sort
./main topo
```

---

## ✅ Phase 4 Complete → Proceed to Phase 5: Integration
