# Phase 2: Tree Module – Process Hierarchy

> **Goal:** Implement the complete Process Tree in C++ with insert, delete, DFS traversal, BFS traversal, and subtree operations. This models how an OS maintains parent-child process relationships.

---

## 2.1 Concept: Why a Tree?

In a real OS:
- Process 1 (`init`) is the **root**
- Every process spawned via `fork()` becomes a **child node**
- Killing a process must also **kill all its children** (subtree deletion)
- Scheduling can use **BFS** (level-by-level) or **DFS** (depth-first)

This is why we use a **General Tree** (not binary — any process can have unlimited children).

```
         P1  (root / init)
        /   \
      P2     P3
     /  \      \
   P4   P5     P6
              /
            P7
```

---

## 2.2 File: `ProcessTree.h`

```cpp
#ifndef PROCESS_TREE_H
#define PROCESS_TREE_H

#include <iostream>
#include <vector>
#include <queue>
#include <string>
using namespace std;

// ─────────────────────────────────────────
//  Process Node
// ─────────────────────────────────────────
struct Process {
    int id;
    string name;                    // e.g. "chrome", "bash"
    int priority;                   // scheduling priority (1–10)
    vector<Process*> children;

    Process(int id, string name = "", int priority = 5)
        : id(id), name(name), priority(priority) {}
};

// ─────────────────────────────────────────
//  Process Tree
// ─────────────────────────────────────────
class ProcessTree {
private:
    Process* root;

    // Internal helpers
    Process* findNode(Process* node, int id);
    void     deleteSubtree(Process* node);
    bool     removeChild(Process* parent, int childId);
    void     collectIds(Process* node, vector<int>& ids);

public:
    ProcessTree();
    ~ProcessTree();

    // Core operations
    bool addProcess(int parentId, int childId,
                    string name = "", int priority = 5);
    bool removeProcess(int id);           // removes node + all children
    Process* getRoot();

    // Traversals
    void dfsTraversal(Process* node, int depth = 0);
    void bfsTraversal();

    // Queries
    int  getDepth(Process* node, int id, int depth = 0);
    int  countNodes(Process* node);
    bool exists(int id);
    vector<int> getChildren(int id);
    vector<int> getAllDescendants(int id);

    // Output
    void printTree();                     // pretty-print with indentation
    void printTreeJSON(Process* node,
                       bool isLast = true,
                       string prefix = "");
    string toJSON();                      // for API output
};

#endif
```

---

## 2.3 File: `ProcessTree.cpp`

```cpp
#include "ProcessTree.h"
#include <sstream>

// ─────────────────────────────────────────
//  Constructor / Destructor
// ─────────────────────────────────────────
ProcessTree::ProcessTree() {
    root = new Process(1, "init", 10);   // PID 1 = root always
}

ProcessTree::~ProcessTree() {
    deleteSubtree(root);
}

// ─────────────────────────────────────────
//  Internal: Delete subtree recursively
// ─────────────────────────────────────────
void ProcessTree::deleteSubtree(Process* node) {
    if (!node) return;
    for (auto child : node->children) {
        deleteSubtree(child);
    }
    delete node;
}

// ─────────────────────────────────────────
//  Internal: Find a node by ID (DFS)
// ─────────────────────────────────────────
Process* ProcessTree::findNode(Process* node, int id) {
    if (!node) return nullptr;
    if (node->id == id) return node;

    for (auto child : node->children) {
        Process* result = findNode(child, id);
        if (result) return result;
    }
    return nullptr;
}

// ─────────────────────────────────────────
//  Internal: Remove a specific child
// ─────────────────────────────────────────
bool ProcessTree::removeChild(Process* parent, int childId) {
    for (auto it = parent->children.begin();
              it != parent->children.end(); ++it) {
        if ((*it)->id == childId) {
            deleteSubtree(*it);
            parent->children.erase(it);
            return true;
        }
    }
    return false;
}

// ─────────────────────────────────────────
//  Collect all IDs in subtree
// ─────────────────────────────────────────
void ProcessTree::collectIds(Process* node, vector<int>& ids) {
    if (!node) return;
    ids.push_back(node->id);
    for (auto child : node->children)
        collectIds(child, ids);
}

// ─────────────────────────────────────────
//  Add Process
// ─────────────────────────────────────────
bool ProcessTree::addProcess(int parentId, int childId,
                              string name, int priority) {
    // Prevent duplicate IDs
    if (exists(childId)) {
        cerr << "ERROR: Process " << childId << " already exists.\n";
        return false;
    }

    Process* parent = findNode(root, parentId);
    if (!parent) {
        cerr << "ERROR: Parent process " << parentId << " not found.\n";
        return false;
    }

    parent->children.push_back(new Process(childId, name, priority));
    return true;
}

// ─────────────────────────────────────────
//  Remove Process (+ entire subtree)
// ─────────────────────────────────────────
bool ProcessTree::removeProcess(int id) {
    if (id == 1) {
        cerr << "ERROR: Cannot remove root process.\n";
        return false;
    }

    // Find parent of the node
    // We do a BFS to locate parent
    queue<Process*> q;
    q.push(root);

    while (!q.empty()) {
        Process* curr = q.front(); q.pop();
        for (auto child : curr->children) {
            if (child->id == id) {
                return removeChild(curr, id);
            }
            q.push(child);
        }
    }

    cerr << "ERROR: Process " << id << " not found.\n";
    return false;
}

Process* ProcessTree::getRoot() { return root; }

// ─────────────────────────────────────────
//  DFS Traversal (Pre-order)
// ─────────────────────────────────────────
void ProcessTree::dfsTraversal(Process* node, int depth) {
    if (!node) return;

    // Indentation
    for (int i = 0; i < depth; i++) cout << "  ";
    cout << "└─ P" << node->id;
    if (!node->name.empty()) cout << " [" << node->name << "]";
    cout << " (priority=" << node->priority << ")\n";

    for (auto child : node->children)
        dfsTraversal(child, depth + 1);
}

// ─────────────────────────────────────────
//  BFS Traversal (Level-order)
// ─────────────────────────────────────────
void ProcessTree::bfsTraversal() {
    if (!root) return;

    queue<pair<Process*, int>> q;   // (node, level)
    q.push({root, 0});

    int currentLevel = -1;

    while (!q.empty()) {
        auto [node, level] = q.front(); q.pop();

        if (level != currentLevel) {
            currentLevel = level;
            cout << "\n[Level " << level << "] ";
        }
        cout << "P" << node->id << "  ";

        for (auto child : node->children)
            q.push({child, level + 1});
    }
    cout << "\n";
}

// ─────────────────────────────────────────
//  Get Depth of a Node
// ─────────────────────────────────────────
int ProcessTree::getDepth(Process* node, int id, int depth) {
    if (!node) return -1;
    if (node->id == id) return depth;

    for (auto child : node->children) {
        int result = getDepth(child, id, depth + 1);
        if (result != -1) return result;
    }
    return -1;
}

// ─────────────────────────────────────────
//  Count All Nodes
// ─────────────────────────────────────────
int ProcessTree::countNodes(Process* node) {
    if (!node) return 0;
    int count = 1;
    for (auto child : node->children)
        count += countNodes(child);
    return count;
}

// ─────────────────────────────────────────
//  Check if a Process Exists
// ─────────────────────────────────────────
bool ProcessTree::exists(int id) {
    return findNode(root, id) != nullptr;
}

// ─────────────────────────────────────────
//  Get Direct Children IDs
// ─────────────────────────────────────────
vector<int> ProcessTree::getChildren(int id) {
    vector<int> result;
    Process* node = findNode(root, id);
    if (node) {
        for (auto child : node->children)
            result.push_back(child->id);
    }
    return result;
}

// ─────────────────────────────────────────
//  Get All Descendants
// ─────────────────────────────────────────
vector<int> ProcessTree::getAllDescendants(int id) {
    vector<int> result;
    Process* node = findNode(root, id);
    if (node) {
        for (auto child : node->children)
            collectIds(child, result);
    }
    return result;
}

// ─────────────────────────────────────────
//  Pretty Print Tree
// ─────────────────────────────────────────
void ProcessTree::printTree() {
    cout << "\n===== PROCESS TREE =====\n";
    dfsTraversal(root);
    cout << "========================\n";
    cout << "Total processes: " << countNodes(root) << "\n\n";
}

// ─────────────────────────────────────────
//  Convert to JSON (for React frontend)
// ─────────────────────────────────────────
static string nodeToJSON(Process* node) {
    if (!node) return "null";

    ostringstream oss;
    oss << "{";
    oss << "\"id\":" << node->id << ",";
    oss << "\"name\":\"" << node->name << "\",";
    oss << "\"priority\":" << node->priority << ",";
    oss << "\"children\":[";

    for (size_t i = 0; i < node->children.size(); i++) {
        if (i > 0) oss << ",";
        oss << nodeToJSON(node->children[i]);
    }

    oss << "]}";
    return oss.str();
}

string ProcessTree::toJSON() {
    return nodeToJSON(root);
}
```

---

## 2.4 Sample Execution Flow

```
ACTION                    TREE STATE
──────────────────────────────────────────────────────
addProcess(1, 2)          P1 → [P2]
addProcess(1, 3)          P1 → [P2, P3]
addProcess(2, 4)          P1 → [P2→[P4], P3]
addProcess(2, 5)          P1 → [P2→[P4,P5], P3]
addProcess(3, 6)          P1 → [P2→[P4,P5], P3→[P6]]
addProcess(6, 7)          P1 → [..., P3→[P6→[P7]]]
removeProcess(2)          P1 → [P3→[P6→[P7]]]
                          (P2, P4, P5 all deleted)
```

---

## 2.5 DFS Output Example

```
===== PROCESS TREE =====
└─ P1 [init] (priority=10)
  └─ P2 [bash] (priority=5)
    └─ P4 [vim] (priority=3)
    └─ P5 [gcc] (priority=4)
  └─ P3 [chrome] (priority=6)
    └─ P6 [chrome-renderer] (priority=6)
      └─ P7 [chrome-gpu] (priority=5)
========================
Total processes: 7
```

---

## 2.6 BFS Output Example

```
[Level 0] P1  
[Level 1] P2  P3  
[Level 2] P4  P5  P6  
[Level 3] P7  
```

---

## 2.7 JSON Output (for React)

```json
{
  "id": 1,
  "name": "init",
  "priority": 10,
  "children": [
    {
      "id": 2,
      "name": "bash",
      "priority": 5,
      "children": [
        { "id": 4, "name": "vim", "priority": 3, "children": [] },
        { "id": 5, "name": "gcc", "priority": 4, "children": [] }
      ]
    },
    {
      "id": 3,
      "name": "chrome",
      "priority": 6,
      "children": [...]
    }
  ]
}
```

---

## 2.8 Test Cases

| Test | Input | Expected Output |
|---|---|---|
| Add child | `addProcess(1, 2)` | P2 appears under P1 |
| Add to non-existent parent | `addProcess(99, 5)` | ERROR: Parent 99 not found |
| Add duplicate ID | `addProcess(1, 2)` again | ERROR: P2 already exists |
| Remove leaf | `removeProcess(4)` | P4 deleted, tree intact |
| Remove subtree | `removeProcess(2)` | P2, P4, P5 all deleted |
| Remove root | `removeProcess(1)` | ERROR: Cannot remove root |
| DFS output | Full tree | Pre-order indented print |
| BFS output | Full tree | Level-by-level print |
| Get depth | `getDepth(root, 7, 0)` | Returns 3 |
| Count nodes | `countNodes(root)` | Returns 7 |

---

## 2.9 Compile & Test

```bash
cd backend/cpp

# Compile (just the tree module test)
g++ -std=c++17 -o test_tree ProcessTree.cpp main.cpp
./test_tree

# Expected: tree is printed with DFS and BFS outputs
```

---

## ✅ Phase 2 Complete → Proceed to Phase 3: Graph Module
