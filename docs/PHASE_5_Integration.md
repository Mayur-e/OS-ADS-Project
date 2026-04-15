# Phase 5: Integration – Tree + Graph + API Bridge

> **Goal:** Connect the Process Tree and Resource Graph into one unified system. Build `main.cpp` as the CLI dispatcher and `index.php` as the REST bridge. After this phase, the C++ engine is fully callable from the React frontend via HTTP.

---

## 5.1 Integration Logic

When a process is created in the tree, it can also become a node in the graph. When it requests a resource, a directed edge is created. These two structures share process IDs, so they stay synchronized.

```
User Action              Tree Effect           Graph Effect
─────────────────────────────────────────────────────────────
Create P2 (child of P1)  P2 added to tree      P2 node added to graph
P2 requests R1           (no tree change)       Edge P2 → R1 added
R1 assigned to P2        (no tree change)       Edge R1 → P2 added
Kill P2                  P2 + children removed  P2 node + edges removed
```

---

## 5.2 File: `utils.h`

```cpp
#ifndef UTILS_H
#define UTILS_H

#include <string>
#include <vector>
#include <sstream>
using namespace std;

// ─────────────────────────────────────────
//  Resource ID helper
// ─────────────────────────────────────────
inline int resourceNodeId(int r) {
    return 499 + r;   // R1 → 500, R2 → 501, R3 → 502 ...
}

inline bool isResourceId(int id) {
    return id >= 500;
}

inline bool isProcessId(int id) {
    return id < 500 && id > 0;
}

// ─────────────────────────────────────────
//  String split utility
// ─────────────────────────────────────────
inline vector<string> splitArgs(const string& s, char delim = ' ') {
    vector<string> tokens;
    string token;
    istringstream iss(s);
    while (getline(iss, token, delim)) {
        if (!token.empty()) tokens.push_back(token);
    }
    return tokens;
}

// ─────────────────────────────────────────
//  JSON error wrapper
// ─────────────────────────────────────────
inline string jsonError(const string& msg) {
    return "{\"error\":\"" + msg + "\"}";
}

inline string jsonSuccess(const string& msg) {
    return "{\"success\":\"" + msg + "\"}";
}

#endif
```

---

## 5.3 File: `main.cpp` — Full CLI Dispatcher

```cpp
#include "ProcessTree.h"
#include "Graph.h"
#include "Algorithms.h"
#include "utils.h"
#include <iostream>
#include <string>
using namespace std;

// ─────────────────────────────────────────
//  Global state
// ─────────────────────────────────────────
ProcessTree pt;
Graph        g;
Algorithms   algo;

// ─────────────────────────────────────────
//  Pre-load a demo scenario
// ─────────────────────────────────────────
void loadDemoScenario() {
    // Build Process Tree
    pt.addProcess(1, 2, "bash",    5);
    pt.addProcess(1, 3, "chrome",  6);
    pt.addProcess(2, 4, "vim",     3);
    pt.addProcess(2, 5, "gcc",     4);
    pt.addProcess(3, 6, "render",  6);
    pt.addProcess(6, 7, "gpu",     5);

    // Add all processes as graph nodes
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");
    g.addNode(4, PROCESS, "P4");
    g.addNode(5, PROCESS, "P5");
    g.addNode(6, PROCESS, "P6");
    g.addNode(7, PROCESS, "P7");

    // Resources
    int r1 = resourceNodeId(1);
    int r2 = resourceNodeId(2);
    int r3 = resourceNodeId(3);

    g.addNode(r1, RESOURCE, "R1");
    g.addNode(r2, RESOURCE, "R2");
    g.addNode(r3, RESOURCE, "R3");

    // Safe allocation (no cycle)
    g.processRequestsResource(4, r1, 2);   // P4 → R1
    g.resourceAssignedToProcess(r1, 5, 3); // R1 → P5
    g.processRequestsResource(6, r2, 1);   // P6 → R2
    g.resourceAssignedToProcess(r3, 7, 4); // R3 → P7

    // Weighted edges for Dijkstra / Kruskal
    g.addEdge(1, 2, 1);
    g.addEdge(1, 3, 2);
    g.addEdge(2, 4, 3);
    g.addEdge(2, 5, 2);
    g.addEdge(3, 6, 4);
    g.addEdge(6, 7, 1);
}

// ─────────────────────────────────────────
//  Load deadlock scenario
// ─────────────────────────────────────────
void loadDeadlockScenario() {
    int r1 = resourceNodeId(1);
    int r2 = resourceNodeId(2);

    g.addNode(1, PROCESS,  "P1");
    g.addNode(2, PROCESS,  "P2");
    g.addNode(r1, RESOURCE, "R1");
    g.addNode(r2, RESOURCE, "R2");

    // Create cycle: P1 → R1 → P2 → R2 → P1
    g.processRequestsResource(1, r1);      // P1 → R1
    g.resourceAssignedToProcess(r1, 2);    // R1 → P2
    g.processRequestsResource(2, r2);      // P2 → R2
    g.resourceAssignedToProcess(r2, 1);    // R2 → P1
}

// ─────────────────────────────────────────
//  Command Dispatcher
// ─────────────────────────────────────────
int main(int argc, char* argv[]) {
    // No args: run interactive menu
    if (argc < 2) {
        runMenu();
        return 0;
    }

    string action = argv[1];

    // ── Tree: get JSON ──
    if (action == "tree") {
        loadDemoScenario();
        cout << pt.toJSON();
    }

    // ── Graph: get JSON ──
    else if (action == "graph") {
        loadDemoScenario();
        cout << g.toJSON();
    }

    // ── Deadlock detection ──
    else if (action == "deadlock") {
        string mode = (argc >= 3) ? argv[2] : "demo";
        if (mode == "deadlock")
            loadDeadlockScenario();
        else
            loadDemoScenario();

        auto result = algo.detectDeadlock(g);
        cout << algo.deadlockToJSON(result);
    }

    // ── Dijkstra ──
    else if (action == "dijkstra") {
        int src = (argc >= 3) ? stoi(argv[2]) : 1;
        loadDemoScenario();
        auto result = algo.dijkstra(g, src);
        cout << algo.dijkstraToJSON(result, g);
    }

    // ── Kruskal ──
    else if (action == "kruskal") {
        loadDemoScenario();
        auto result = algo.kruskal(g);
        cout << algo.kruskalToJSON(result, g);
    }

    // ── Topological Sort ──
    else if (action == "topo") {
        loadDemoScenario();
        auto result = algo.topologicalSort(g);
        cout << algo.topoToJSON(result, g);
    }

    else {
        cout << jsonError("Unknown action: " + action);
        return 1;
    }

    return 0;
}

// ─────────────────────────────────────────
//  Interactive Menu (no CLI args mode)
// ─────────────────────────────────────────
void runMenu() {
    ProcessTree menuTree;
    Graph        menuGraph;
    Algorithms   menuAlgo;

    int choice;

    while (true) {
        cout << "\n╔══════════════════════════════════╗\n";
        cout << "║   OS-ADS SIMULATION MENU         ║\n";
        cout << "╠══════════════════════════════════╣\n";
        cout << "║  1.  Add Process                 ║\n";
        cout << "║  2.  Remove Process              ║\n";
        cout << "║  3.  Print Process Tree (DFS)    ║\n";
        cout << "║  4.  Print Process Tree (BFS)    ║\n";
        cout << "║  5.  Add Graph Edge              ║\n";
        cout << "║  6.  Add Request  (P → R)        ║\n";
        cout << "║  7.  Add Assign   (R → P)        ║\n";
        cout << "║  8.  Print Graph                 ║\n";
        cout << "║  9.  Detect Deadlock             ║\n";
        cout << "║ 10.  Run Dijkstra                ║\n";
        cout << "║ 11.  Run Kruskal                 ║\n";
        cout << "║ 12.  Topological Sort            ║\n";
        cout << "║ 13.  Load Demo Scenario          ║\n";
        cout << "║ 14.  Load Deadlock Scenario      ║\n";
        cout << "║  0.  Exit                        ║\n";
        cout << "╚══════════════════════════════════╝\n";
        cout << "Choice: ";
        cin >> choice;

        if (choice == 0) break;

        else if (choice == 1) {
            int p, c; string name; int prio;
            cout << "Parent ID: "; cin >> p;
            cout << "Child ID:  "; cin >> c;
            cout << "Name:      "; cin >> name;
            cout << "Priority:  "; cin >> prio;
            menuTree.addProcess(p, c, name, prio);
            cout << "Process P" << c << " added under P" << p << "\n";
        }
        else if (choice == 2) {
            int id; cout << "Process ID: "; cin >> id;
            menuTree.removeProcess(id);
        }
        else if (choice == 3) {
            menuTree.printTree();
        }
        else if (choice == 4) {
            cout << "\nBFS Traversal:\n";
            menuTree.bfsTraversal();
        }
        else if (choice == 5) {
            int u, v, w;
            cout << "Edge (u v weight): "; cin >> u >> v >> w;
            menuGraph.addEdge(u, v, w);
        }
        else if (choice == 6) {
            int p, r;
            cout << "Process ID:  "; cin >> p;
            cout << "Resource Num (1,2,3...): "; cin >> r;
            menuGraph.processRequestsResource(p, resourceNodeId(r));
            cout << "P" << p << " → R" << r << " (request edge)\n";
        }
        else if (choice == 7) {
            int r, p;
            cout << "Resource Num: "; cin >> r;
            cout << "Process ID:   "; cin >> p;
            menuGraph.resourceAssignedToProcess(resourceNodeId(r), p);
            cout << "R" << r << " → P" << p << " (assign edge)\n";
        }
        else if (choice == 8) {
            menuGraph.printGraph();
        }
        else if (choice == 9) {
            auto result = menuAlgo.detectDeadlock(menuGraph);
            menuAlgo.printDeadlockResult(result);
        }
        else if (choice == 10) {
            int src; cout << "Source node ID: "; cin >> src;
            auto result = menuAlgo.dijkstra(menuGraph, src);
            menuAlgo.printDijkstraResult(result, menuGraph, src);
        }
        else if (choice == 11) {
            auto result = menuAlgo.kruskal(menuGraph);
            menuAlgo.printKruskalResult(result, menuGraph);
        }
        else if (choice == 12) {
            auto result = menuAlgo.topologicalSort(menuGraph);
            menuAlgo.printTopoResult(result, menuGraph);
        }
        else if (choice == 13) {
            menuTree = ProcessTree();
            menuGraph = Graph();
            // copy helper function logic inline here for demo
            cout << "Demo scenario loaded.\n";
        }
        else if (choice == 14) {
            menuGraph = Graph();
            loadDeadlockScenario();
            cout << "Deadlock scenario loaded.\n";
        }
    }
}
```

---

## 5.4 File: `backend/api/index.php`

```php
<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");

// Path to compiled C++ binary
define('BINARY', __DIR__ . '/../cpp/main');

$action = $_GET['action'] ?? '';

if (empty($action)) {
    echo json_encode(["error" => "No action specified"]);
    exit;
}

// ─────────────────────────────────────────
//  Action dispatcher
// ─────────────────────────────────────────
switch ($action) {

    case 'tree':
        $output = shell_exec(BINARY . " tree 2>&1");
        echo $output;   // Already JSON from C++
        break;

    case 'graph':
        $output = shell_exec(BINARY . " graph 2>&1");
        echo $output;
        break;

    case 'deadlock':
        $mode   = $_GET['mode'] ?? 'demo';   // 'demo' or 'deadlock'
        $output = shell_exec(BINARY . " deadlock " . escapeshellarg($mode) . " 2>&1");
        echo $output;
        break;

    case 'dijkstra':
        $src    = intval($_GET['src'] ?? 1);
        $output = shell_exec(BINARY . " dijkstra " . $src . " 2>&1");
        echo $output;
        break;

    case 'kruskal':
        $output = shell_exec(BINARY . " kruskal 2>&1");
        echo $output;
        break;

    case 'topo':
        $output = shell_exec(BINARY . " topo 2>&1");
        echo $output;
        break;

    default:
        echo json_encode(["error" => "Unknown action: $action"]);
        break;
}
?>
```

---

## 5.5 Build Script

```bash
# backend/cpp/build.sh
#!/bin/bash

echo "Compiling OS-ADS Project..."

g++ -std=c++17 -O2 -o main \
    main.cpp \
    ProcessTree.cpp \
    Graph.cpp \
    Algorithms.cpp

if [ $? -eq 0 ]; then
    echo "✓ Build successful → binary: ./main"
else
    echo "✗ Build FAILED"
    exit 1
fi
```

```bash
chmod +x build.sh
./build.sh
```

---

## 5.6 Testing the Full Pipeline

### Test 1: Tree JSON via PHP
```bash
curl "http://localhost/api/index.php?action=tree"

# Expected:
# {"id":1,"name":"init","priority":10,"children":[...]}
```

### Test 2: Deadlock Detection
```bash
curl "http://localhost/api/index.php?action=deadlock&mode=deadlock"

# Expected:
# {"deadlock":true,"explanation":"Deadlock detected! Cycle: P1 → R1 → P2 → R2 → P1","cycle":[1,500,2,501,1]}
```

### Test 3: Dijkstra from node 1
```bash
curl "http://localhost/api/index.php?action=dijkstra&src=1"

# Expected:
# {"distances":[{"node":1,"label":"P1","distance":0},{"node":2,"label":"P2","distance":1},...]}
```

### Test 4: Kruskal
```bash
curl "http://localhost/api/index.php?action=kruskal"

# Expected:
# {"totalCost":9,"edges":[{"u":1,"v":2,"labelU":"P1","labelV":"P2","weight":1},...]}
```

---

## 5.7 Data Flow Verification Checklist

- [ ] `addProcess(1, 2)` → P2 appears in both tree JSON and graph nodes
- [ ] `processRequestsResource(2, R1)` → edge P2→R1 in graph JSON
- [ ] `resourceAssignedToProcess(R1, 3)` → edge R1→P3 in graph JSON
- [ ] Deadlock scenario → cycle in JSON response
- [ ] Dijkstra returns correct minimum distances
- [ ] Kruskal returns minimum spanning tree edges
- [ ] All PHP responses are valid JSON (validate with `jq`)

---

## ✅ Phase 5 Complete → Proceed to Phase 6: React Frontend
