#include "ProcessTree.h"
#include <sstream>

// ─────────────────────────────────────────
//  Constructor / Destructor
// ─────────────────────────────────────────
ProcessTree::ProcessTree() {
    root = new Process(1, "init", 10);
}

ProcessTree::~ProcessTree() {
    deleteSubtree(root);
}

// ─────────────────────────────────────────
//  deleteSubtree
// ─────────────────────────────────────────
void ProcessTree::deleteSubtree(Process* node) {
    if (!node) return;
    for (size_t i = 0; i < node->children.size(); i++)
        deleteSubtree(node->children[i]);
    delete node;
}

// ─────────────────────────────────────────
//  findNode (DFS)
// ─────────────────────────────────────────
Process* ProcessTree::findNode(Process* node, int id) {
    if (!node) return NULL;
    if (node->id == id) return node;
    for (size_t i = 0; i < node->children.size(); i++) {
        Process* result = findNode(node->children[i], id);
        if (result) return result;
    }
    return NULL;
}

// ─────────────────────────────────────────
//  removeChild
// ─────────────────────────────────────────
bool ProcessTree::removeChild(Process* parent, int childId) {
    for (vector<Process*>::iterator it = parent->children.begin();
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
//  collectIds
// ─────────────────────────────────────────
void ProcessTree::collectIds(Process* node, vector<int>& ids) {
    if (!node) return;
    ids.push_back(node->id);
    for (size_t i = 0; i < node->children.size(); i++)
        collectIds(node->children[i], ids);
}

// ─────────────────────────────────────────
//  addProcess
// ─────────────────────────────────────────
bool ProcessTree::addProcess(int parentId, int childId,
                              string name, int priority) {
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
//  removeProcess
// ─────────────────────────────────────────
bool ProcessTree::removeProcess(int id) {
    if (id == 1) {
        cerr << "ERROR: Cannot remove root process.\n";
        return false;
    }
    queue<Process*> q;
    q.push(root);
    while (!q.empty()) {
        Process* curr = q.front(); q.pop();
        for (size_t i = 0; i < curr->children.size(); i++) {
            if (curr->children[i]->id == id) {
                return removeChild(curr, id);
            }
            q.push(curr->children[i]);
        }
    }
    cerr << "ERROR: Process " << id << " not found.\n";
    return false;
}

Process* ProcessTree::getRoot() { return root; }

// ─────────────────────────────────────────
//  dfsTraversal (Pre-order)
// ─────────────────────────────────────────
void ProcessTree::dfsTraversal(Process* node, int depth) {
    if (!node) return;
    for (int i = 0; i < depth; i++) cout << "  ";
    cout << "+-P" << node->id;
    if (!node->name.empty()) cout << " [" << node->name << "]";
    cout << " (priority=" << node->priority << ")\n";
    for (size_t i = 0; i < node->children.size(); i++)
        dfsTraversal(node->children[i], depth + 1);
}

// ─────────────────────────────────────────
//  bfsTraversal (Level-order)
// ─────────────────────────────────────────
void ProcessTree::bfsTraversal() {
    if (!root) return;
    queue<pair<Process*, int> > q;
    q.push(make_pair(root, 0));
    int currentLevel = -1;

    while (!q.empty()) {
        Process* node = q.front().first;
        int level     = q.front().second;
        q.pop();

        if (level != currentLevel) {
            currentLevel = level;
            cout << "\n[Level " << level << "] ";
        }
        cout << "P" << node->id << "  ";

        for (size_t i = 0; i < node->children.size(); i++)
            q.push(make_pair(node->children[i], level + 1));
    }
    cout << "\n";
}

// ─────────────────────────────────────────
//  getDepth
// ─────────────────────────────────────────
int ProcessTree::getDepth(Process* node, int id, int depth) {
    if (!node) return -1;
    if (node->id == id) return depth;
    for (size_t i = 0; i < node->children.size(); i++) {
        int result = getDepth(node->children[i], id, depth + 1);
        if (result != -1) return result;
    }
    return -1;
}

// ─────────────────────────────────────────
//  countNodes
// ─────────────────────────────────────────
int ProcessTree::countNodes(Process* node) {
    if (!node) return 0;
    int count = 1;
    for (size_t i = 0; i < node->children.size(); i++)
        count += countNodes(node->children[i]);
    return count;
}

// ─────────────────────────────────────────
//  exists
// ─────────────────────────────────────────
bool ProcessTree::exists(int id) {
    return findNode(root, id) != NULL;
}

// ─────────────────────────────────────────
//  getChildren
// ─────────────────────────────────────────
vector<int> ProcessTree::getChildren(int id) {
    vector<int> result;
    Process* node = findNode(root, id);
    if (node) {
        for (size_t i = 0; i < node->children.size(); i++)
            result.push_back(node->children[i]->id);
    }
    return result;
}

// ─────────────────────────────────────────
//  getAllDescendants
// ─────────────────────────────────────────
vector<int> ProcessTree::getAllDescendants(int id) {
    vector<int> result;
    Process* node = findNode(root, id);
    if (node) {
        for (size_t i = 0; i < node->children.size(); i++)
            collectIds(node->children[i], result);
    }
    return result;
}

// ─────────────────────────────────────────
//  printTree
// ─────────────────────────────────────────
void ProcessTree::printTree() {
    cout << "\n===== PROCESS TREE =====\n";
    dfsTraversal(root);
    cout << "========================\n";
    cout << "Total processes: " << countNodes(root) << "\n\n";
}

// ─────────────────────────────────────────
//  nodeToJSON (static helper)
// ─────────────────────────────────────────
static string nodeToJSON(Process* node) {
    if (!node) return "null";
    ostringstream oss;
    oss << "{"
        << "\"id\":" << node->id << ","
        << "\"name\":\"" << node->name << "\","
        << "\"priority\":" << node->priority << ","
        << "\"children\":[";
    for (size_t i = 0; i < node->children.size(); i++) {
        if (i > 0) oss << ",";
        oss << nodeToJSON(node->children[i]);
    }
    oss << "]}";
    return oss.str();
}

// ─────────────────────────────────────────
//  toJSON
// ─────────────────────────────────────────
string ProcessTree::toJSON() {
    return nodeToJSON(root);
}
