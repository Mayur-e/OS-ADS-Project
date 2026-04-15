#include "ProcessTree.h"
#include <cassert>
#include <iostream>
using namespace std;

void test_add_process() {
    ProcessTree pt;

    assert(pt.addProcess(1, 2, "bash", 5)   == true);
    assert(pt.addProcess(1, 3, "chrome", 6) == true);
    assert(pt.addProcess(2, 4, "vim", 3)    == true);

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

    // Remove P2 -> should also remove P4, P5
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

    vector<int> children = pt.getChildren(1);
    assert(children.size() == 3);

    vector<int> descendants = pt.getAllDescendants(1);
    assert(descendants.size() == 3);

    cout << "[PASS] test_children\n";
}

int main() {
    test_add_process();
    test_remove_process();
    test_count_and_depth();
    test_children();
    cout << "\n[OK] All Tree tests passed.\n";
    return 0;
}
