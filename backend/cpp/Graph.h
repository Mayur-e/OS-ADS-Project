#ifndef GRAPH_H
#define GRAPH_H

#include <iostream>
#include <unordered_map>
#include <list>
#include <vector>
#include <string>
#include <set>
using namespace std;

// ─────────────────────────────────────────
//  Edge structure (for Kruskal / Dijkstra)
// ─────────────────────────────────────────
struct Edge {
    int u, v, w;      // source, destination, weight
    bool operator<(const Edge& other) const {
        return w < other.w;   // sort by weight (for Kruskal)
    }
};

// ─────────────────────────────────────────
//  Node Type Enum
// ─────────────────────────────────────────
enum NodeType { PROCESS, RESOURCE };

// ─────────────────────────────────────────
//  Graph Class
// ─────────────────────────────────────────
class Graph {
public:
    // Adjacency list: node → list of (neighbor, weight)
    unordered_map<int, list<pair<int,int>>> adj;

    // Node metadata
    unordered_map<int, NodeType> nodeType;
    unordered_map<int, string>   nodeLabel;   // e.g. "P1", "R2"

    // Edge list (for Kruskal)
    vector<Edge> edgeList;

    // ─── Operations ───
    void addNode(int id, NodeType type, string label = "");
    void addEdge(int u, int v, int weight = 1);
    void removeEdge(int u, int v);
    void removeNode(int id);

    // ─── Queries ───
    bool nodeExists(int id);
    bool edgeExists(int u, int v);
    vector<int> getNeighbors(int id);
    vector<int> getAllNodes();

    // ─── Display ───
    void printGraph();
    string toJSON();     // for React frontend

    // ─── Request / Assign shortcuts ───
    void processRequestsResource(int processId, int resourceId, int cost = 1);
    void resourceAssignedToProcess(int resourceId, int processId, int cost = 1);
    void releaseResource(int processId, int resourceId);
};

#endif
