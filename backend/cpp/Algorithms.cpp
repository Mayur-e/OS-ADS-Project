#include "Algorithms.h"
#include <queue>
#include <stack>
#include <algorithm>
#include <climits>
#include <sstream>

// ════════════════════════════════════════════════════════
//  ALGORITHM 1: DEADLOCK DETECTION (DFS Cycle Detection)
// ════════════════════════════════════════════════════════
//
//  COLOR CODING:
//    0 = WHITE  -> Not visited
//    1 = GRAY   -> In recursion stack
//    2 = BLACK  -> Fully processed
//

bool Algorithms::dfsVisit(
    int node,
    unordered_map<int, list<pair<int,int> > >& adj,
    unordered_map<int, int>& color,
    unordered_map<int, int>& parent,
    vector<int>& cycle)
{
    color[node] = 1;    // Mark GRAY

    list<pair<int,int> >::const_iterator it;
    for (it = adj[node].begin(); it != adj[node].end(); ++it) {
        int neighbor = it->first;

        if (color[neighbor] == 1) {
            // Back edge found -> cycle
            cycle.push_back(neighbor);
            cycle.push_back(node);

            int cur = node;
            while (cur != neighbor && parent.count(cur)) {
                cur = parent[cur];
                cycle.push_back(cur);
            }
            reverse(cycle.begin(), cycle.end());
            return true;
        }
        if (color[neighbor] == 0) {
            parent[neighbor] = node;
            if (dfsVisit(neighbor, adj, color, parent, cycle))
                return true;
        }
    }

    color[node] = 2;    // Mark BLACK
    return false;
}

DeadlockResult Algorithms::detectDeadlock(Graph& g) {
    DeadlockResult result;
    result.deadlockFound = false;

    unordered_map<int, int> color;
    unordered_map<int, int> parent;

    unordered_map<int, list<pair<int,int> > >::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit)
        color[mit->first] = 0;

    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit) {
        int node = mit->first;
        if (color[node] == 0) {
            if (dfsVisit(node, g.adj, color, parent, result.cycle)) {
                result.deadlockFound = true;

                ostringstream oss;
                oss << "Deadlock detected! Cycle: ";
                for (size_t i = 0; i < result.cycle.size(); i++) {
                    int id = result.cycle[i];
                    string lbl = g.nodeLabel.count(id)
                               ? g.nodeLabel.at(id) : to_string(id);
                    if (i > 0) oss << " -> ";
                    oss << lbl;
                }
                result.explanation = oss.str();
                return result;
            }
        }
    }

    result.explanation = "No deadlock detected. System is in a safe state.";
    return result;
}


// ════════════════════════════════════════════════════════
//  ALGORITHM 2: TOPOLOGICAL SORT (DFS Post-order)
// ════════════════════════════════════════════════════════

void Algorithms::topoVisit(
    int node,
    unordered_map<int, list<pair<int,int> > >& adj,
    unordered_map<int, bool>& visited,
    vector<int>& order)
{
    visited[node] = true;
    list<pair<int,int> >::const_iterator it;
    for (it = adj[node].begin(); it != adj[node].end(); ++it) {
        int neighbor = it->first;
        if (!visited[neighbor])
            topoVisit(neighbor, adj, visited, order);
    }
    order.push_back(node);
}

vector<int> Algorithms::topologicalSort(Graph& g) {
    DeadlockResult dr = detectDeadlock(g);
    if (dr.deadlockFound) {
        cerr << "Cannot perform Topological Sort: cycle exists.\n";
        return vector<int>();
    }

    unordered_map<int, bool> visited;
    vector<int> order;

    unordered_map<int, list<pair<int,int> > >::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit)
        visited[mit->first] = false;

    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit) {
        int node = mit->first;
        if (!visited[node])
            topoVisit(node, g.adj, visited, order);
    }

    reverse(order.begin(), order.end());
    return order;
}


// ════════════════════════════════════════════════════════
//  ALGORITHM 3: DIJKSTRA'S SHORTEST PATH
// ════════════════════════════════════════════════════════

DijkstraResult Algorithms::dijkstra(Graph& g, int src) {
    DijkstraResult result;

    unordered_map<int, list<pair<int,int> > >::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit) {
        result.distance[mit->first] = INT_MAX;
        result.parent[mit->first]   = -1;
    }
    result.distance[src] = 0;

    // Min-heap: (cost, node)
    priority_queue<
        pair<int,int>,
        vector<pair<int,int> >,
        greater<pair<int,int> >
    > pq;
    pq.push(make_pair(0, src));

    while (!pq.empty()) {
        int dist = pq.top().first;
        int node = pq.top().second;
        pq.pop();

        if (dist > result.distance[node]) continue;

        list<pair<int,int> >::const_iterator it;
        for (it = g.adj[node].begin(); it != g.adj[node].end(); ++it) {
            int neighbor = it->first;
            int weight   = it->second;
            int newDist  = result.distance[node] + weight;

            if (newDist < result.distance[neighbor]) {
                result.distance[neighbor] = newDist;
                result.parent[neighbor]   = node;
                pq.push(make_pair(newDist, neighbor));
            }
        }
    }

    return result;
}

vector<int> Algorithms::getPath(DijkstraResult& result, int target) {
    vector<int> path;

    if (!result.distance.count(target) ||
        result.distance[target] == INT_MAX)
        return path;

    int cur = target;
    while (cur != -1) {
        path.push_back(cur);
        cur = result.parent.count(cur) ? result.parent[cur] : -1;
    }
    reverse(path.begin(), path.end());
    return path;
}


// ════════════════════════════════════════════════════════
//  ALGORITHM 4: KRUSKAL'S MINIMUM SPANNING TREE
// ════════════════════════════════════════════════════════

int Algorithms::dsuFind(int x) {
    if (!dsuParent.count(x)) dsuParent[x] = x;
    if (dsuParent[x] != x)
        dsuParent[x] = dsuFind(dsuParent[x]);
    return dsuParent[x];
}

void Algorithms::dsuUnite(int x, int y) {
    dsuParent[dsuFind(x)] = dsuFind(y);
}

KruskalResult Algorithms::kruskal(Graph& g) {
    KruskalResult result;
    result.totalCost = 0;
    dsuParent.clear();

    vector<Edge> sortedEdges = g.edgeList;
    sort(sortedEdges.begin(), sortedEdges.end());

    unordered_map<int, list<pair<int,int> > >::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit)
        dsuParent[mit->first] = mit->first;

    for (size_t i = 0; i < sortedEdges.size(); i++) {
        const Edge& edge = sortedEdges[i];
        int rootU = dsuFind(edge.u);
        int rootV = dsuFind(edge.v);

        if (rootU != rootV) {
            dsuUnite(edge.u, edge.v);
            result.mstEdges.push_back(edge);
            result.totalCost += edge.w;
        }
    }

    return result;
}


// ════════════════════════════════════════════════════════
//  PRINT HELPERS
// ════════════════════════════════════════════════════════

void Algorithms::printDeadlockResult(DeadlockResult& r) {
    cout << "\n===== DEADLOCK DETECTION =====\n";
    cout << (r.deadlockFound ? "WARNING: DEADLOCK DETECTED\n"
                             : "OK: SAFE STATE\n");
    cout << r.explanation << "\n";
    cout << "==============================\n\n";
}

void Algorithms::printDijkstraResult(DijkstraResult& r, Graph& g, int src) {
    string srcLabel = g.nodeLabel.count(src)
                    ? g.nodeLabel.at(src) : to_string(src);
    cout << "\n===== DIJKSTRA FROM " << srcLabel << " =====\n";

    unordered_map<int,int>::const_iterator it;
    for (it = r.distance.begin(); it != r.distance.end(); ++it) {
        int node = it->first;
        int dist = it->second;
        string lbl = g.nodeLabel.count(node)
                   ? g.nodeLabel.at(node) : to_string(node);

        if (dist == INT_MAX)
            cout << lbl << "  ->  unreachable\n";
        else {
            cout << lbl << "  ->  distance=" << dist << "  path: ";
            vector<int> path = getPath(r, node);
            for (size_t i = 0; i < path.size(); i++) {
                string pl = g.nodeLabel.count(path[i])
                          ? g.nodeLabel.at(path[i]) : to_string(path[i]);
                if (i > 0) cout << " -> ";
                cout << pl;
            }
            cout << "\n";
        }
    }
    cout << "==============================\n\n";
}

void Algorithms::printKruskalResult(KruskalResult& r, Graph& g) {
    cout << "\n===== KRUSKAL MST =====\n";
    for (size_t i = 0; i < r.mstEdges.size(); i++) {
        const Edge& e = r.mstEdges[i];
        string lu = g.nodeLabel.count(e.u) ? g.nodeLabel.at(e.u) : to_string(e.u);
        string lv = g.nodeLabel.count(e.v) ? g.nodeLabel.at(e.v) : to_string(e.v);
        cout << lu << " --- " << lv << "  (cost=" << e.w << ")\n";
    }
    cout << "Total MST Cost: " << r.totalCost << "\n";
    cout << "=======================\n\n";
}

void Algorithms::printTopoResult(vector<int>& order, Graph& g) {
    cout << "\n===== TOPOLOGICAL ORDER (Safe Execution) =====\n";
    if (order.empty()) {
        cout << "Cannot determine order: cycle/deadlock exists.\n";
        return;
    }
    for (size_t i = 0; i < order.size(); i++) {
        string lbl = g.nodeLabel.count(order[i])
                   ? g.nodeLabel.at(order[i]) : to_string(order[i]);
        if (i > 0) cout << " -> ";
        cout << lbl;
    }
    cout << "\n==============================================\n\n";
}


// ════════════════════════════════════════════════════════
//  JSON SERIALIZERS
// ════════════════════════════════════════════════════════

string Algorithms::deadlockToJSON(DeadlockResult& r) {
    ostringstream oss;
    oss << "{\"deadlock\":" << (r.deadlockFound ? "true" : "false");
    oss << ",\"explanation\":\"" << r.explanation << "\"";
    oss << ",\"cycle\":[";
    for (size_t i = 0; i < r.cycle.size(); i++) {
        if (i > 0) oss << ",";
        oss << r.cycle[i];
    }
    oss << "]}";
    return oss.str();
}

string Algorithms::dijkstraToJSON(DijkstraResult& r, Graph& g) {
    ostringstream oss;
    oss << "{\"distances\":[";
    bool first = true;
    unordered_map<int,int>::const_iterator it;
    for (it = r.distance.begin(); it != r.distance.end(); ++it) {
        if (!first) oss << ",";
        first = false;
        int node = it->first;
        int dist = it->second;
        string lbl = g.nodeLabel.count(node)
                   ? g.nodeLabel.at(node) : to_string(node);
        oss << "{\"node\":" << node
            << ",\"label\":\"" << lbl << "\""
            << ",\"distance\":" << (dist == INT_MAX ? -1 : dist)
            << "}";
    }
    oss << "]}";
    return oss.str();
}

string Algorithms::kruskalToJSON(KruskalResult& r, Graph& g) {
    ostringstream oss;
    oss << "{\"totalCost\":" << r.totalCost << ",\"edges\":[";
    for (size_t i = 0; i < r.mstEdges.size(); i++) {
        if (i > 0) oss << ",";
        const Edge& e = r.mstEdges[i];
        string lu = g.nodeLabel.count(e.u) ? g.nodeLabel.at(e.u) : to_string(e.u);
        string lv = g.nodeLabel.count(e.v) ? g.nodeLabel.at(e.v) : to_string(e.v);
        oss << "{\"u\":" << e.u
            << ",\"v\":" << e.v
            << ",\"labelU\":\"" << lu << "\""
            << ",\"labelV\":\"" << lv << "\""
            << ",\"weight\":" << e.w << "}";
    }
    oss << "]}";
    return oss.str();
}

string Algorithms::topoToJSON(vector<int>& order, Graph& g) {
    ostringstream oss;
    oss << "{\"order\":[";
    for (size_t i = 0; i < order.size(); i++) {
        if (i > 0) oss << ",";
        string lbl = g.nodeLabel.count(order[i])
                   ? g.nodeLabel.at(order[i]) : to_string(order[i]);
        oss << "{\"id\":" << order[i]
            << ",\"label\":\"" << lbl << "\"}";
    }
    oss << "]}";
    return oss.str();
}
