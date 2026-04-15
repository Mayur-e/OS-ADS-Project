# Phase 7: Testing & Scenarios

> **Goal:** Validate every module and algorithm with structured test cases and demo scenarios. This phase ensures correctness before the viva and creates reproducible demonstrations.

---

## 7.1 Test Strategy

| Layer | What to Test | How |
|---|---|---|
| C++ Unit | Each data structure operation | Manual CLI input |
| C++ Algorithm | Each algorithm on known inputs | Hardcoded test cases |
| API | PHP bridge responses | `curl` commands |
| Frontend | Component rendering, button clicks | Browser manual test |
| Integration | End-to-end: button → C++ → JSON → UI | Browser + curl |

---

## 7.2 Process Tree Test Cases

### Test File: `backend/cpp/test_tree.cpp`

```cpp
#include "ProcessTree.h"
#include <cassert>
#include <iostream>
using namespace std;

void test_add_process() {
    ProcessTree pt;

    assert(pt.addProcess(1, 2, "bash", 5)  == true);
    assert(pt.addProcess(1, 3, "chrome",6) == true);
    assert(pt.addProcess(2, 4, "vim", 3)   == true);

    // Duplicate ID should fail
    assert(pt.addProcess(1, 2) == false);

    // Non-existent parent should fail
    assert(pt.addProcess(99, 10) == false);

    cout << "[PASS] test_add_process\n";
}

void test_remove_process() {
    ProcessTree pt;
    pt.addProcess(1, 2);
    pt.addProcess(2, 4);
    pt.addProcess(2, 5);

    // Remove P2 → should also remove P4, P5
    assert(pt.removeProcess(2) == true);
    assert(pt.exists(2) == false);
    assert(pt.exists(4) == false);
    assert(pt.exists(5) == false);

    // Cannot remove root
    assert(pt.removeProcess(1) == false);

    // Remove non-existent
    assert(pt.removeProcess(99) == false);

    cout << "[PASS] test_remove_process\n";
}

void test_count_and_depth() {
    ProcessTree pt;
    pt.addProcess(1, 2);
    pt.addProcess(1, 3);
    pt.addProcess(2, 4);
    pt.addProcess(3, 5);
    pt.addProcess(4, 6);

    // Total nodes: P1, P2, P3, P4, P5, P6 = 6
    assert(pt.countNodes(pt.getRoot()) == 6);

    // Depth of P6 = 3
    assert(pt.getDepth(pt.getRoot(), 6, 0) == 3);

    // Depth of P1 = 0
    assert(pt.getDepth(pt.getRoot(), 1, 0) == 0);

    cout << "[PASS] test_count_and_depth\n";
}

void test_children() {
    ProcessTree pt;
    pt.addProcess(1, 2);
    pt.addProcess(1, 3);
    pt.addProcess(1, 4);

    auto children = pt.getChildren(1);
    assert(children.size() == 3);

    auto descendants = pt.getAllDescendants(1);
    assert(descendants.size() == 3);  // only direct children at this level

    cout << "[PASS] test_children\n";
}

int main() {
    test_add_process();
    test_remove_process();
    test_count_and_depth();
    test_children();
    cout << "\n✓ All Tree tests passed.\n";
    return 0;
}
```

```bash
g++ -std=c++17 -o test_tree test_tree.cpp ProcessTree.cpp
./test_tree
```

---

## 7.3 Graph Module Test Cases

### Test File: `backend/cpp/test_graph.cpp`

```cpp
#include "Graph.h"
#include "utils.h"
#include <cassert>
#include <iostream>
using namespace std;

void test_add_nodes_and_edges() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(500, RESOURCE, "R1");
    g.addEdge(1, 500, 2);

    assert(g.nodeExists(1)    == true);
    assert(g.nodeExists(500)  == true);
    assert(g.edgeExists(1, 500) == true);
    assert(g.edgeExists(500, 1) == false);  // directed

    cout << "[PASS] test_add_nodes_and_edges\n";
}

void test_remove_edge() {
    Graph g;
    g.addEdge(1, 2, 1);
    g.removeEdge(1, 2);
    assert(g.edgeExists(1, 2) == false);

    cout << "[PASS] test_remove_edge\n";
}

void test_remove_node() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addEdge(1, 2);
    g.addEdge(2, 1);

    g.removeNode(1);

    assert(g.nodeExists(1)    == false);
    assert(g.edgeExists(2, 1) == false);  // incoming edge also removed
    assert(g.nodeExists(2)    == true);   // P2 still there

    cout << "[PASS] test_remove_node\n";
}

void test_semantic_shortcuts() {
    Graph g;
    int r1 = resourceNodeId(1);

    g.processRequestsResource(1, r1);          // P1 → R1
    g.resourceAssignedToProcess(r1, 2);        // R1 → P2

    assert(g.edgeExists(1, r1)  == true);
    assert(g.edgeExists(r1, 2)  == true);
    assert(g.nodeType[1]  == PROCESS);
    assert(g.nodeType[r1] == RESOURCE);

    // Release
    g.releaseResource(1, r1);
    assert(g.edgeExists(1, r1) == false);
    assert(g.edgeExists(r1, 1) == false);

    cout << "[PASS] test_semantic_shortcuts\n";
}

int main() {
    test_add_nodes_and_edges();
    test_remove_edge();
    test_remove_node();
    test_semantic_shortcuts();
    cout << "\n✓ All Graph tests passed.\n";
    return 0;
}
```

---

## 7.4 Algorithm Test Cases

### Test File: `backend/cpp/test_algorithms.cpp`

```cpp
#include "Graph.h"
#include "Algorithms.h"
#include "utils.h"
#include <cassert>
#include <iostream>
using namespace std;

Algorithms algo;

// ─── Deadlock ───────────────────────────────────────
void test_deadlock_detected() {
    Graph g;
    int r1 = resourceNodeId(1);
    int r2 = resourceNodeId(2);

    g.processRequestsResource(1, r1);    // P1 → R1
    g.resourceAssignedToProcess(r1, 2);  // R1 → P2
    g.processRequestsResource(2, r2);    // P2 → R2
    g.resourceAssignedToProcess(r2, 1);  // R2 → P1 (closes cycle)

    auto result = algo.detectDeadlock(g);
    assert(result.deadlockFound == true);
    assert(result.cycle.size()  > 0);

    cout << "[PASS] test_deadlock_detected\n";
    cout << "       " << result.explanation << "\n";
}

void test_no_deadlock() {
    Graph g;
    int r1 = resourceNodeId(1);

    g.processRequestsResource(1, r1);    // P1 → R1
    g.resourceAssignedToProcess(r1, 2);  // R1 → P2
    // No cycle — P2 not waiting for anything P1 holds

    auto result = algo.detectDeadlock(g);
    assert(result.deadlockFound == false);

    cout << "[PASS] test_no_deadlock\n";
}

// ─── Dijkstra ────────────────────────────────────────
void test_dijkstra() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");
    g.addNode(4, PROCESS, "P4");

    g.addEdge(1, 2, 4);
    g.addEdge(1, 3, 1);
    g.addEdge(3, 2, 2);
    g.addEdge(2, 4, 1);
    g.addEdge(3, 4, 5);

    // Shortest paths from P1:
    //   P1→P2: via P3 = 1+2=3 (not direct 4)
    //   P1→P3: 1
    //   P1→P4: via P3→P2 = 1+2+1 = 4

    auto result = algo.dijkstra(g, 1);
    assert(result.distance[1] == 0);
    assert(result.distance[3] == 1);
    assert(result.distance[2] == 3);   // via P3
    assert(result.distance[4] == 4);   // via P3 → P2

    cout << "[PASS] test_dijkstra\n";
}

// ─── Kruskal ─────────────────────────────────────────
void test_kruskal() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");
    g.addNode(4, PROCESS, "P4");

    g.addEdge(1, 2, 1);
    g.addEdge(2, 3, 2);
    g.addEdge(3, 4, 3);
    g.addEdge(1, 3, 6);   // expensive, should be skipped
    g.addEdge(2, 4, 5);   // expensive, should be skipped

    auto result = algo.kruskal(g);

    // MST should pick: (1-2,1), (2-3,2), (3-4,3) = cost 6
    assert(result.totalCost   == 6);
    assert(result.mstEdges.size() == 3);

    cout << "[PASS] test_kruskal | MST cost = " << result.totalCost << "\n";
}

// ─── Topo Sort ───────────────────────────────────────
void test_topo_sort() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");

    g.addEdge(1, 2);   // P1 must run before P2
    g.addEdge(1, 3);   // P1 must run before P3
    g.addEdge(2, 3);   // P2 must run before P3

    auto order = algo.topologicalSort(g);

    // P1 must come before P2, P2 before P3
    auto pos = [&](int id) {
        for (size_t i = 0; i < order.size(); i++)
            if (order[i] == id) return (int)i;
        return -1;
    };

    assert(pos(1) < pos(2));
    assert(pos(2) < pos(3));
    assert(pos(1) < pos(3));

    cout << "[PASS] test_topo_sort\n";
}

void test_topo_fails_on_cycle() {
    Graph g;
    g.addEdge(1, 2);
    g.addEdge(2, 3);
    g.addEdge(3, 1);   // cycle

    auto order = algo.topologicalSort(g);
    assert(order.empty());   // should return empty on cycle

    cout << "[PASS] test_topo_fails_on_cycle\n";
}

int main() {
    test_deadlock_detected();
    test_no_deadlock();
    test_dijkstra();
    test_kruskal();
    test_topo_sort();
    test_topo_fails_on_cycle();
    cout << "\n✓ All Algorithm tests passed.\n";
    return 0;
}
```

```bash
g++ -std=c++17 -o test_algo test_algorithms.cpp Graph.cpp Algorithms.cpp ProcessTree.cpp
./test_algo
```

---

## 7.5 API (PHP + curl) Test Cases

```bash
# ── Start local PHP server ──
cd backend
php -S localhost:8080

# ── Test 1: Tree JSON ──
curl "http://localhost:8080/api/index.php?action=tree" | python3 -m json.tool

# ── Test 2: Graph JSON ──
curl "http://localhost:8080/api/index.php?action=graph" | python3 -m json.tool

# ── Test 3: Safe state (no deadlock) ──
curl "http://localhost:8080/api/index.php?action=deadlock&mode=demo"
# Expected: {"deadlock":false,...}

# ── Test 4: Deadlock scenario ──
curl "http://localhost:8080/api/index.php?action=deadlock&mode=deadlock"
# Expected: {"deadlock":true,"cycle":[1,500,2,501,1],...}

# ── Test 5: Dijkstra from P1 ──
curl "http://localhost:8080/api/index.php?action=dijkstra&src=1" | python3 -m json.tool

# ── Test 6: Kruskal ──
curl "http://localhost:8080/api/index.php?action=kruskal" | python3 -m json.tool

# ── Test 7: Topological sort ──
curl "http://localhost:8080/api/index.php?action=topo" | python3 -m json.tool
```

---

## 7.6 Demo Scenarios for Viva

### Scenario 1: Normal OS Operation (No Deadlock)
```
Setup:
  P1 (init) → children: P2 (bash), P3 (chrome)
  P2 → children: P4 (vim), P5 (gcc)
  P3 → children: P6 (renderer) → P7 (gpu)

  Resources: R1, R2, R3
  P4 requests R1 (P5 holds R1)
  P6 requests R2 (no cycle)

Expected:
  Tree: 7-node hierarchy shown in D3
  Graph: directed arrows, no cycle
  Deadlock: SAFE STATE ✓
  Dijkstra: shortest paths shown
  MST: minimum spanning tree computed
```

### Scenario 2: Deadlock Simulation
```
Setup:
  P1 holds R2, requests R1
  P2 holds R1, requests R2

  Graph edges:
    P1 → R1 (request)
    R1 → P2 (assignment)
    P2 → R2 (request)
    R2 → P1 (assignment)

Expected:
  Deadlock: DETECTED ✓
  Cycle highlighted in red in graph UI
  Cycle path: P1 → R1 → P2 → R2 → P1
```

### Scenario 3: Dijkstra Optimization
```
Setup:
  Weighted graph of processes and resources
  Source = P1

  Edges:
    P1 → R1 (w=2)
    P1 → P2 (w=5)
    R1 → P2 (w=1)    ← cheaper via R1
    P2 → R2 (w=3)

Expected:
  P1 → P2: via R1 (cost = 2+1 = 3) NOT direct (cost=5)
  P1 → R2: via R1 → P2 (cost = 2+1+3 = 6)
```

### Scenario 4: Kruskal MST
```
Setup:
  5 nodes: P1, P2, P3, R1, R2
  Edges: many options at different weights

Expected:
  MST connects all 5 nodes with minimum total cost
  Expensive edges excluded
  Result highlighted in green in graph UI
```

---

## 7.7 Viva Questions & Answers

| Question | Answer |
|---|---|
| Why use a tree for processes? | OS processes have parent-child hierarchy (fork/exit). Tree models this naturally. |
| Why DFS for deadlock? | DFS detects back edges (cycles) in O(V+E). A cycle in RAG = deadlock. |
| What is the time complexity of Dijkstra? | O((V+E) log V) using a min-heap priority queue. |
| Why Kruskal over Prim's? | Kruskal works on edge list, simpler for sparse graphs. Both give MST. |
| How does DSU work in Kruskal? | Path-compressed union-find. `find()` returns root, `unite()` merges sets. |
| What does color coding in DFS mean? | WHITE=unvisited, GRAY=in recursion stack, BLACK=done. Back edge to GRAY = cycle. |
| Can Dijkstra handle negative weights? | No. Use Bellman-Ford for negative weights. Our resource costs are always positive. |
| What is a resource allocation graph? | Bipartite directed graph with processes + resources as nodes. Request/assign edges. |

---

## 7.8 Complete Test Run Script

```bash
#!/bin/bash
# backend/cpp/run_all_tests.sh

echo "==============================="
echo " OS-ADS Project — Full Test Run"
echo "==============================="

cd backend/cpp
g++ -std=c++17 -o test_tree      test_tree.cpp      ProcessTree.cpp -lm
g++ -std=c++17 -o test_graph     test_graph.cpp     Graph.cpp -lm
g++ -std=c++17 -o test_algo      test_algorithms.cpp Graph.cpp Algorithms.cpp ProcessTree.cpp -lm

echo ""
echo "--- Tree Tests ---"
./test_tree

echo ""
echo "--- Graph Tests ---"
./test_graph

echo ""
echo "--- Algorithm Tests ---"
./test_algo

echo ""
echo "All tests completed."
```

---

## ✅ Phase 7 Complete → Proceed to Phase 8: Documentation
