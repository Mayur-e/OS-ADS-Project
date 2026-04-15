#ifndef ALGORITHMS_H
#define ALGORITHMS_H

#include "Graph.h"
#include "ProcessTree.h"
#include <unordered_map>
#include <vector>
#include <string>
using namespace std;

// ─────────────────────────────────────────
//  Deadlock Detection Result
// ─────────────────────────────────────────
struct DeadlockResult {
    bool deadlockFound;
    vector<int> cycle;          // the nodes forming the cycle
    string explanation;
};

// ─────────────────────────────────────────
//  Dijkstra Result
// ─────────────────────────────────────────
struct DijkstraResult {
    unordered_map<int, int>  distance;   // node → min distance from src
    unordered_map<int, int>  parent;     // node → parent (for path trace)
    vector<int>              path;       // path from src to a target
};

// ─────────────────────────────────────────
//  Kruskal Result
// ─────────────────────────────────────────
struct KruskalResult {
    vector<Edge> mstEdges;
    int          totalCost;
};

// ─────────────────────────────────────────
//  Algorithms Class
// ─────────────────────────────────────────
class Algorithms {
private:
    // Deadlock helpers
    bool dfsVisit(int node,
                  unordered_map<int, list<pair<int,int>>>& adj,
                  unordered_map<int, int>& color,  // 0=white,1=gray,2=black
                  unordered_map<int, int>& parent,
                  vector<int>& cycle);

    // Topological sort helpers
    void topoVisit(int node,
                   unordered_map<int, list<pair<int,int>>>& adj,
                   unordered_map<int, bool>& visited,
                   vector<int>& order);

    // DSU for Kruskal
    unordered_map<int, int> dsuParent;
    int  dsuFind(int x);
    void dsuUnite(int x, int y);

public:
    // ── Algorithm 1: Deadlock Detection ──
    DeadlockResult detectDeadlock(Graph& g);

    // ── Algorithm 2: Topological Sort ──
    vector<int> topologicalSort(Graph& g);   // returns empty if cycle exists

    // ── Algorithm 3: Dijkstra ──
    DijkstraResult dijkstra(Graph& g, int src);
    vector<int>    getPath(DijkstraResult& result, int target);

    // ── Algorithm 4: Kruskal ──
    KruskalResult kruskal(Graph& g);

    // ── Output Helpers ──
    void printDeadlockResult(DeadlockResult& r);
    void printDijkstraResult(DijkstraResult& r, Graph& g, int src);
    void printKruskalResult(KruskalResult& r,  Graph& g);
    void printTopoResult(vector<int>& order,   Graph& g);

    // ── JSON for frontend ──
    string deadlockToJSON(DeadlockResult& r);
    string dijkstraToJSON(DijkstraResult& r,   Graph& g);
    string kruskalToJSON(KruskalResult& r,     Graph& g);
    string topoToJSON(vector<int>& order,      Graph& g);
};

#endif
