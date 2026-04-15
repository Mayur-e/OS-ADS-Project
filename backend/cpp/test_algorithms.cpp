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

    g.processRequestsResource(1, r1);    // P1 -> R1
    g.resourceAssignedToProcess(r1, 2);  // R1 -> P2
    g.processRequestsResource(2, r2);    // P2 -> R2
    g.resourceAssignedToProcess(r2, 1);  // R2 -> P1 (closes cycle)

    DeadlockResult result = algo.detectDeadlock(g);
    assert(result.deadlockFound == true);
    assert(result.cycle.size()  >  0);

    cout << "[PASS] test_deadlock_detected\n";
    cout << "       " << result.explanation << "\n";
}

void test_no_deadlock() {
    Graph g;
    int r1 = resourceNodeId(1);

    g.processRequestsResource(1, r1);    // P1 -> R1
    g.resourceAssignedToProcess(r1, 2);  // R1 -> P2

    DeadlockResult result = algo.detectDeadlock(g);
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
    //   P1->P3: 1
    //   P1->P2: via P3 = 1+2 = 3 (not direct 4)
    //   P1->P4: via P3->P2 = 1+2+1 = 4

    DijkstraResult result = algo.dijkstra(g, 1);
    assert(result.distance[1] == 0);
    assert(result.distance[3] == 1);
    assert(result.distance[2] == 3);
    assert(result.distance[4] == 4);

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

    KruskalResult result = algo.kruskal(g);

    // MST: (1-2,1), (2-3,2), (3-4,3) = cost 6
    assert(result.totalCost      == 6);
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

    vector<int> order = algo.topologicalSort(g);

    // P1 before P2, P2 before P3
    int pos1 = -1, pos2 = -1, pos3 = -1;
    for (size_t i = 0; i < order.size(); i++) {
        if (order[i] == 1) pos1 = (int)i;
        if (order[i] == 2) pos2 = (int)i;
        if (order[i] == 3) pos3 = (int)i;
    }
    assert(pos1 < pos2);
    assert(pos2 < pos3);
    assert(pos1 < pos3);

    cout << "[PASS] test_topo_sort\n";
}

void test_topo_fails_on_cycle() {
    Graph g;
    g.addEdge(1, 2);
    g.addEdge(2, 3);
    g.addEdge(3, 1);   // cycle

    vector<int> order = algo.topologicalSort(g);
    assert(order.empty());

    cout << "[PASS] test_topo_fails_on_cycle\n";
}

int main() {
    test_deadlock_detected();
    test_no_deadlock();
    test_dijkstra();
    test_kruskal();
    test_topo_sort();
    test_topo_fails_on_cycle();
    cout << "\n[OK] All Algorithm tests passed.\n";
    return 0;
}
