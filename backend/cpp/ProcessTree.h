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
    string toJSON();                      // for API output
};

#endif
