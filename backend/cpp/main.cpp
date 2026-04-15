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

// Forward declaration (fixes compile error)
void runMenu();

// ─────────────────────────────────────────
//  Pre-load a demo scenario (safe state)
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
    g.processRequestsResource(4, r1, 2);   // P4 -> R1
    g.resourceAssignedToProcess(r1, 5, 3); // R1 -> P5
    g.processRequestsResource(6, r2, 1);   // P6 -> R2
    g.resourceAssignedToProcess(r3, 7, 4); // R3 -> P7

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

    // Create cycle: P1 -> R1 -> P2 -> R2 -> P1
    g.processRequestsResource(1, r1);      // P1 -> R1
    g.resourceAssignedToProcess(r1, 2);    // R1 -> P2
    g.processRequestsResource(2, r2);      // P2 -> R2
    g.resourceAssignedToProcess(r2, 1);    // R2 -> P1
}

// ─────────────────────────────────────────
//  Command Dispatcher (CLI mode)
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
        cout << "\n+===================================+\n";
        cout << "|   OS-ADS SIMULATION MENU          |\n";
        cout << "+===================================+\n";
        cout << "|  1.  Add Process                  |\n";
        cout << "|  2.  Remove Process               |\n";
        cout << "|  3.  Print Process Tree (DFS)     |\n";
        cout << "|  4.  Print Process Tree (BFS)     |\n";
        cout << "|  5.  Add Graph Edge               |\n";
        cout << "|  6.  Add Request  (P -> R)        |\n";
        cout << "|  7.  Add Assign   (R -> P)        |\n";
        cout << "|  8.  Print Graph                  |\n";
        cout << "|  9.  Detect Deadlock              |\n";
        cout << "| 10.  Run Dijkstra                 |\n";
        cout << "| 11.  Run Kruskal                  |\n";
        cout << "| 12.  Topological Sort             |\n";
        cout << "| 13.  Load Demo Scenario           |\n";
        cout << "| 14.  Load Deadlock Scenario       |\n";
        cout << "|  0.  Exit                         |\n";
        cout << "+===================================+\n";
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
            cout << "Process ID:            "; cin >> p;
            cout << "Resource Num (1,2,3...): "; cin >> r;
            menuGraph.processRequestsResource(p, resourceNodeId(r));
            cout << "P" << p << " -> R" << r << " (request edge)\n";
        }
        else if (choice == 7) {
            int r, p;
            cout << "Resource Num:  "; cin >> r;
            cout << "Process ID:    "; cin >> p;
            menuGraph.resourceAssignedToProcess(resourceNodeId(r), p);
            cout << "R" << r << " -> P" << p << " (assign edge)\n";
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
            menuTree  = ProcessTree();
            menuGraph = Graph();
            // Reload demo inline
            menuTree.addProcess(1, 2, "bash",   5);
            menuTree.addProcess(1, 3, "chrome", 6);
            menuTree.addProcess(2, 4, "vim",    3);
            menuTree.addProcess(2, 5, "gcc",    4);
            menuTree.addProcess(3, 6, "render", 6);
            menuTree.addProcess(6, 7, "gpu",    5);
            menuGraph.addNode(1, PROCESS, "P1");
            menuGraph.addNode(2, PROCESS, "P2");
            menuGraph.addNode(3, PROCESS, "P3");
            menuGraph.addNode(4, PROCESS, "P4");
            menuGraph.addNode(5, PROCESS, "P5");
            menuGraph.addNode(6, PROCESS, "P6");
            menuGraph.addNode(7, PROCESS, "P7");
            menuGraph.addEdge(1, 2, 1);
            menuGraph.addEdge(1, 3, 2);
            menuGraph.addEdge(2, 4, 3);
            menuGraph.addEdge(2, 5, 2);
            menuGraph.addEdge(3, 6, 4);
            menuGraph.addEdge(6, 7, 1);
            cout << "Demo scenario loaded.\n";
        }
        else if (choice == 14) {
            menuGraph = Graph();
            int r1 = resourceNodeId(1);
            int r2 = resourceNodeId(2);
            menuGraph.addNode(1, PROCESS,  "P1");
            menuGraph.addNode(2, PROCESS,  "P2");
            menuGraph.addNode(r1, RESOURCE, "R1");
            menuGraph.addNode(r2, RESOURCE, "R2");
            menuGraph.processRequestsResource(1, r1);
            menuGraph.resourceAssignedToProcess(r1, 2);
            menuGraph.processRequestsResource(2, r2);
            menuGraph.resourceAssignedToProcess(r2, 1);
            cout << "Deadlock scenario loaded.\n";
        }
    }
}
