#include "Graph.h"
#include <sstream>
#include <algorithm>

// ─────────────────────────────────────────
//  Add Node
// ─────────────────────────────────────────
void Graph::addNode(int id, NodeType type, string label) {
    if (nodeExists(id)) {
        cerr << "WARNING: Node " << id << " already exists.\n";
        return;
    }
    adj[id];                   // initialize empty adjacency list
    nodeType[id]  = type;
    nodeLabel[id] = label.empty()
        ? (type == PROCESS ? "P" + to_string(id)
                           : "R" + to_string(id - 499))
        : label;
}

// ─────────────────────────────────────────
//  Add Directed Edge
// ─────────────────────────────────────────
void Graph::addEdge(int u, int v, int weight) {
    if (!nodeExists(u)) addNode(u, PROCESS);
    if (!nodeExists(v)) addNode(v, PROCESS);

    // Avoid duplicate edges
    list<pair<int,int> >::iterator it;
    for (it = adj[u].begin(); it != adj[u].end(); ++it) {
        if (it->first == v) {
            cerr << "WARNING: Edge " << u << " -> " << v
                 << " already exists.\n";
            return;
        }
    }

    adj[u].push_back(make_pair(v, weight));
    Edge e; e.u = u; e.v = v; e.w = weight;
    edgeList.push_back(e);
}

// ─────────────────────────────────────────
//  Remove Edge
// ─────────────────────────────────────────
void Graph::removeEdge(int u, int v) {
    if (!nodeExists(u)) return;
    adj[u].remove_if([v](pair<int,int> p){ return p.first == v; });

    edgeList.erase(
        remove_if(edgeList.begin(), edgeList.end(),
                  [u, v](const Edge& e){ return e.u == u && e.v == v; }),
        edgeList.end()
    );
}

// ─────────────────────────────────────────
//  Remove Node (and all its edges)
// ─────────────────────────────────────────
void Graph::removeNode(int id) {
    adj.erase(id);
    nodeType.erase(id);
    nodeLabel.erase(id);

    // Remove incoming edges to this node
    unordered_map<int, list<pair<int,int> > >::iterator mit;
    for (mit = adj.begin(); mit != adj.end(); ++mit) {
        mit->second.remove_if([id](pair<int,int> p){ return p.first == id; });
    }

    // Clean edge list
    edgeList.erase(
        remove_if(edgeList.begin(), edgeList.end(),
                  [id](const Edge& e){ return e.u == id || e.v == id; }),
        edgeList.end()
    );
}

// ─────────────────────────────────────────
//  Queries
// ─────────────────────────────────────────
bool Graph::nodeExists(int id) {
    return adj.count(id) > 0;
}

bool Graph::edgeExists(int u, int v) {
    if (!nodeExists(u)) return false;
    list<pair<int,int> >::const_iterator it;
    for (it = adj[u].begin(); it != adj[u].end(); ++it)
        if (it->first == v) return true;
    return false;
}

vector<int> Graph::getNeighbors(int id) {
    vector<int> result;
    if (!nodeExists(id)) return result;
    list<pair<int,int> >::const_iterator it;
    for (it = adj[id].begin(); it != adj[id].end(); ++it)
        result.push_back(it->first);
    return result;
}

vector<int> Graph::getAllNodes() {
    vector<int> result;
    unordered_map<int, list<pair<int,int> > >::const_iterator it;
    for (it = adj.begin(); it != adj.end(); ++it)
        result.push_back(it->first);
    return result;
}

// ─────────────────────────────────────────
//  Semantic Shortcuts
// ─────────────────────────────────────────
void Graph::processRequestsResource(int pId, int rId, int cost) {
    if (!nodeExists(pId))  addNode(pId, PROCESS,  "P" + to_string(pId));
    if (!nodeExists(rId))  addNode(rId, RESOURCE, "R" + to_string(rId - 499));
    addEdge(pId, rId, cost);
}

void Graph::resourceAssignedToProcess(int rId, int pId, int cost) {
    if (!nodeExists(rId))  addNode(rId, RESOURCE, "R" + to_string(rId - 499));
    if (!nodeExists(pId))  addNode(pId, PROCESS,  "P" + to_string(pId));
    addEdge(rId, pId, cost);
}

void Graph::releaseResource(int pId, int rId) {
    removeEdge(pId, rId);
    removeEdge(rId, pId);
}

// ─────────────────────────────────────────
//  Print Graph
// ─────────────────────────────────────────
void Graph::printGraph() {
    cout << "\n===== RESOURCE ALLOCATION GRAPH =====\n";
    unordered_map<int, list<pair<int,int> > >::const_iterator mit;
    for (mit = adj.begin(); mit != adj.end(); ++mit) {
        int node = mit->first;
        const list<pair<int,int> >& neighbors = mit->second;

        string label = nodeLabel.count(node) ? nodeLabel.at(node) : to_string(node);
        string type  = (nodeType.count(node) && nodeType.at(node) == RESOURCE)
                     ? "[Resource]" : "[Process]";
        cout << label << " " << type << "  ->  ";
        if (neighbors.empty()) {
            cout << "(no outgoing edges)";
        }
        list<pair<int,int> >::const_iterator nit;
        for (nit = neighbors.begin(); nit != neighbors.end(); ++nit) {
            string nbrLabel = nodeLabel.count(nit->first)
                            ? nodeLabel.at(nit->first)
                            : to_string(nit->first);
            cout << nbrLabel << "(w=" << nit->second << ")  ";
        }
        cout << "\n";
    }
    cout << "Total nodes: " << adj.size()
         << " | Edges: " << edgeList.size() << "\n";
    cout << "======================================\n\n";
}

// ─────────────────────────────────────────
//  Convert to JSON (for React)
// ─────────────────────────────────────────
string Graph::toJSON() {
    ostringstream oss;
    oss << "{\"nodes\":[";

    bool first = true;
    unordered_map<int, list<pair<int,int> > >::const_iterator mit;
    for (mit = adj.begin(); mit != adj.end(); ++mit) {
        int id = mit->first;
        if (!first) oss << ",";
        first = false;
        string lbl  = nodeLabel.count(id) ? nodeLabel.at(id) : to_string(id);
        string type = (nodeType.count(id) && nodeType.at(id) == RESOURCE)
                    ? "resource" : "process";
        oss << "{\"id\":" << id
            << ",\"label\":\"" << lbl << "\""
            << ",\"type\":\"" << type << "\"}";
    }

    oss << "],\"edges\":[";
    first = true;
    for (size_t i = 0; i < edgeList.size(); i++) {
        if (!first) oss << ",";
        first = false;
        const Edge& e = edgeList[i];
        oss << "{\"source\":" << e.u
            << ",\"target\":" << e.v
            << ",\"weight\":" << e.w << "}";
    }
    oss << "]}";
    return oss.str();
}
