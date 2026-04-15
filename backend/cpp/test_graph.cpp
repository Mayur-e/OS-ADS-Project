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

    assert(g.nodeExists(1)      == true);
    assert(g.nodeExists(500)    == true);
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

    g.processRequestsResource(1, r1);       // P1 -> R1
    g.resourceAssignedToProcess(r1, 2);     // R1 -> P2

    assert(g.edgeExists(1, r1) == true);
    assert(g.edgeExists(r1, 2) == true);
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
    cout << "\n[OK] All Graph tests passed.\n";
    return 0;
}
