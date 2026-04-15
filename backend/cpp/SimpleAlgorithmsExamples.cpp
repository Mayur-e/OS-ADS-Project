// ═══════════════════════════════════════════════════════════════════════════
//  SIMPLE C++ EXAMPLES - All Algorithms in One File
//  
//  This file contains simplified, standalone implementations of:
//  1. Graph Data Structure
//  2. Deadlock Detection (DFS)
//  3. Dijkstra's Shortest Path
//  4. Kruskal's MST
//  5. Topological Sort
//
//  Compile: g++ -o simple_algo SimpleAlgorithmsExamples.cpp
//  Run:     ./simple_algo
// ═══════════════════════════════════════════════════════════════════════════

#include <iostream>
#include <vector>
#include <unordered_map>
#include <list>
#include <queue>
#include <algorithm>
#include <climits>

using namespace std;

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 1: SIMPLE GRAPH DATA STRUCTURE
// ═══════════════════════════════════════════════════════════════════════════

class SimpleGraph {
public:
    // Adjacency list: node -> list of (neighbor, weight)
    unordered_map<int, vector<pair<int, int>>> adj;
    
    // Add edge: node1 -> node2 with given weight
    void addEdge(int u, int v, int weight = 1) {
        adj[u].push_back({v, weight});
        // For undirected: adj[v].push_back({u, weight});
    }
    
    // Print graph
    void printGraph() {
        cout << "\n=== GRAPH ===" << endl;
        for (auto& node : adj) {
            cout << "Node " << node.first << " -> ";
            for (auto& edge : node.second) {
                cout << node.first << "-" << edge.first << "(w=" << edge.second << ") ";
            }
            cout << endl;
        }
    }
    
    // Get all nodes
    vector<int> getAllNodes() {
        vector<int> nodes;
        for (auto& node : adj) {
            nodes.push_back(node.first);
        }
        return nodes;
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 2: DEADLOCK DETECTION (DFS CYCLE DETECTION)
// ═══════════════════════════════════════════════════════════════════════════

class DeadlockDetector {
private:
    unordered_map<int, int> color;      // 0=WHITE, 1=GRAY, 2=BLACK
    unordered_map<int, int> parent;
    vector<int> cycleFound;
    
    // DFS helper function
    bool dfs(int node, SimpleGraph& g) {
        color[node] = 1;  // Mark as GRAY (in progress)
        
        // Check all neighbors
        for (auto& edge : g.adj[node]) {
            int neighbor = edge.first;
            
            if (color[neighbor] == 1) {
                // Back edge found = CYCLE!!!
                cout << "  ✓ Found back edge: " << node << " -> " << neighbor << endl;
                cout << "   DEADLOCK DETECTED!" << endl;
                
                // Reconstruct cycle
                cycleFound.clear();
                cycleFound.push_back(neighbor);
                cycleFound.push_back(node);
                
                int cur = node;
                while (cur != neighbor && parent.count(cur)) {
                    cur = parent[cur];
                    cycleFound.push_back(cur);
                }
                
                reverse(cycleFound.begin(), cycleFound.end());
                return true;
            }
            
            if (color[neighbor] == 0) {
                parent[neighbor] = node;
                if (dfs(neighbor, g)) return true;
            }
        }
        
        color[node] = 2;  // Mark as BLACK (done)
        return false;
    }
    
public:
    bool detectCycle(SimpleGraph& g) {
        cout << "\n=== DEADLOCK DETECTION (DFS) ===" << endl;
        
        // Initialize all nodes as WHITE
        for (auto& n : g.getAllNodes()) {
            color[n] = 0;
        }
        
        // Try DFS from each node
        for (auto& node : g.getAllNodes()) {
            if (color[node] == 0) {
                if (dfs(node, g)) {
                    cout << "  Cycle path: ";
                    for (int n : cycleFound) {
                        cout << n << " -> ";
                    }
                    cout << cycleFound[0] << endl;
                    return true;
                }
            }
        }
        
        cout << "  ✓ No cycle found - System is SAFE" << endl;
        return false;
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 3: DIJKSTRA'S SHORTEST PATH ALGORITHM
// ═══════════════════════════════════════════════════════════════════════════

class DijkstraAlgorithm {
public:
    unordered_map<int, int> distance;
    unordered_map<int, int> parent;
    
    void findShortestPath(SimpleGraph& g, int source) {
        cout << "\n=== DIJKSTRA'S SHORTEST PATH ===" << endl;
        cout << "Source: " << source << endl;
        
        // Initialize distances
        for (auto& n : g.getAllNodes()) {
            distance[n] = INT_MAX;
            parent[n] = -1;
        }
        distance[source] = 0;
        
        // Priority queue: (distance, node)
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
        pq.push({0, source});
        
        while (!pq.empty()) {
            int dist = pq.top().first;
            int u = pq.top().second;
            pq.pop();
            
            // Skip if we've already found better path
            if (dist > distance[u]) continue;
            
            cout << "  Processing node " << u << " (dist=" << dist << ")" << endl;
            
            // Check all neighbors
            for (auto& edge : g.adj[u]) {
                int v = edge.first;
                int weight = edge.second;
                int newDist = distance[u] + weight;
                
                if (newDist < distance[v]) {
                    distance[v] = newDist;
                    parent[v] = u;
                    pq.push({newDist, v});
                    cout << "    Updated: distance[" << v << "] = " << newDist << endl;
                }
            }
        }
        
        // Print results
        cout << "\n  RESULTS:" << endl;
        for (auto& n : g.getAllNodes()) {
            cout << "    Node " << n << ": dist=" 
                 << (distance[n] == INT_MAX ? -1 : distance[n]) << endl;
        }
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4: KRUSKAL'S MINIMUM SPANNING TREE
// ═══════════════════════════════════════════════════════════════════════════

// Edge structure for Kruskal
struct Edge {
    int u, v, weight;
    
    // Comparison for sorting
    bool operator<(const Edge& other) const {
        return weight < other.weight;
    }
};

class UnionFind {
public:
    unordered_map<int, int> parent;
    
    int find(int x) {
        if (parent.find(x) == parent.end()) {
            parent[x] = x;
        }
        if (parent[x] != x) {
            parent[x] = find(parent[x]);  // Path compression
        }
        return parent[x];
    }
    
    void unite(int x, int y) {
        int rootX = find(x);
        int rootY = find(y);
        if (rootX != rootY) {
            parent[rootX] = rootY;
        }
    }
};

class KruskalMST {
public:
    vector<Edge> mstEdges;
    int totalCost = 0;
    
    void findMST(vector<Edge>& edges, vector<int> nodes) {
        cout << "\n=== KRUSKAL'S MINIMUM SPANNING TREE ===" << endl;
        
        // Sort edges by weight
        sort(edges.begin(), edges.end());
        
        cout << "  Sorted edges: ";
        for (auto& e : edges) {
            cout << "(" << e.u << "-" << e.v << ",w=" << e.weight << ") ";
        }
        cout << endl;
        
        // Initialize union-find
        UnionFind uf;
        for (auto& n : nodes) {
            uf.parent[n] = n;
        }
        
        // Greedy: add edges that don't create cycle
        for (auto& edge : edges) {
            int rootU = uf.find(edge.u);
            int rootV = uf.find(edge.v);
            
            if (rootU != rootV) {
                // Different components = safe to add
                cout << "  ✓ Add edge (" << edge.u << "-" << edge.v 
                     << ", w=" << edge.weight << ")" << endl;
                uf.unite(edge.u, edge.v);
                mstEdges.push_back(edge);
                totalCost += edge.weight;
            } else {
                // Same component = would create cycle
                cout << "  ✗ Skip edge (" << edge.u << "-" << edge.v 
                     << ", w=" << edge.weight << ") [cycle]" << endl;
            }
        }
        
        cout << "  MST Total Cost: " << totalCost << endl;
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 5: TOPOLOGICAL SORT
// ═══════════════════════════════════════════════════════════════════════════

class TopologicalSort {
private:
    unordered_map<int, int> color;
    vector<int> sortedOrder;
    
    bool dfs(int node, SimpleGraph& g) {
        color[node] = 1;  // GRAY (in progress)
        
        for (auto& edge : g.adj[node]) {
            int neighbor = edge.first;
            
            if (color[neighbor] == 1) {
                // Back edge = cycle = cannot sort
                return false;
            }
            
            if (color[neighbor] == 0) {
                if (!dfs(neighbor, g)) return false;
            }
        }
        
        color[node] = 2;  // BLACK (done)
        sortedOrder.push_back(node);
        return true;
    }
    
public:
    vector<int> sort(SimpleGraph& g, bool hasCycle) {
        cout << "\n=== TOPOLOGICAL SORT ===" << endl;
        
        if (hasCycle) {
            cout << "  ✗ CANNOT SORT: Cycle exists!" << endl;
            return {};
        }
        
        // Initialize
        for (auto& n : g.getAllNodes()) {
            color[n] = 0;
        }
        sortedOrder.clear();
        
        // DFS from each unvisited node
        for (auto& node : g.getAllNodes()) {
            if (color[node] == 0) {
                if (!dfs(node, g)) {
                    cout << "  ✗ Cycle detected during DFS!" << endl;
                    return {};
                }
            }
        }
        
        // Reverse to get correct order (we added in post-order)
        reverse(sortedOrder.begin(), sortedOrder.end());
        
        cout << "  Safe execution order: ";
        for (int n : sortedOrder) {
            cout << n << " -> ";
        }
        cout << "END" << endl;
        
        return sortedOrder;
    }
};

// ═══════════════════════════════════════════════════════════════════════════
// MAIN: DEMONSTRATION OF ALL ALGORITHMS
// ═══════════════════════════════════════════════════════════════════════════

int main() {
    cout << "\n" << string(70, '=') << endl;
    cout << "  OS-ADS ALGORITHMS DEMONSTRATION - ALL EXAMPLES" << endl;
    cout << string(70, '=') << endl;
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 1: SIMPLE GRAPH
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 1: Graph Construction]" << endl;
        SimpleGraph g;
        
        g.addEdge(1, 2, 4);
        g.addEdge(1, 3, 1);
        g.addEdge(3, 2, 2);
        g.addEdge(2, 4, 1);
        g.addEdge(3, 4, 5);
        
        g.printGraph();
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 2: DEADLOCK DETECTION (No Cycle)
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 2: Deadlock Detection - SAFE STATE]" << endl;
        SimpleGraph safeGraph;
        
        // Safe graph: P1 -> R1 -> P2 (no cycle)
        safeGraph.addEdge(1, 500);      // P1 requests R1
        safeGraph.addEdge(500, 2);      // R1 assigned to P2
        
        safeGraph.printGraph();
        
        DeadlockDetector detector;
        detector.detectCycle(safeGraph);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 3: DEADLOCK DETECTION (With Cycle)
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 3: Deadlock Detection - DEADLOCK STATE]" << endl;
        SimpleGraph deadlockGraph;
        
        // Deadlock cycle: P2 -> R1 -> P3 -> R2 -> P2
        deadlockGraph.addEdge(2, 500);      // P2 requests R1
        deadlockGraph.addEdge(500, 3);      // R1 assigned to P3
        deadlockGraph.addEdge(3, 501);      // P3 requests R2
        deadlockGraph.addEdge(501, 2);      // R2 assigned to P2 (CYCLE!)
        
        deadlockGraph.printGraph();
        
        DeadlockDetector detector;
        detector.detectCycle(deadlockGraph);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 4: DIJKSTRA'S SHORTEST PATH
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 4: Dijkstra's Shortest Path]" << endl;
        SimpleGraph dijkstraGraph;
        
        dijkstraGraph.addEdge(1, 2, 4);
        dijkstraGraph.addEdge(1, 3, 1);
        dijkstraGraph.addEdge(3, 2, 2);
        dijkstraGraph.addEdge(2, 4, 1);
        dijkstraGraph.addEdge(3, 4, 5);
        
        dijkstraGraph.printGraph();
        
        DijkstraAlgorithm dijkstra;
        dijkstra.findShortestPath(dijkstraGraph, 1);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 5: KRUSKAL'S MST
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 5: Kruskal's Minimum Spanning Tree]" << endl;
        
        vector<Edge> edges = {
            {1, 2, 1},      // Weight 1
            {2, 3, 2},      // Weight 2
            {3, 4, 3},      // Weight 3
            {1, 3, 6},      // Weight 6 (expensive, skip?)
            {2, 4, 5}       // Weight 5 (expensive, skip?)
        };
        
        vector<int> nodes = {1, 2, 3, 4};
        
        KruskalMST kruskal;
        kruskal.findMST(edges, nodes);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 6: TOPOLOGICAL SORT (DAG)
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 6: Topological Sort - DAG (No Cycle)]" << endl;
        SimpleGraph dagGraph;
        
        // DAG: P1 -> P2, P1 -> P3, P2 -> P3
        dagGraph.addEdge(1, 2);
        dagGraph.addEdge(1, 3);
        dagGraph.addEdge(2, 3);
        
        dagGraph.printGraph();
        
        DeadlockDetector detector;
        bool hasCycle = detector.detectCycle(dagGraph);
        
        TopologicalSort topo;
        topo.sort(dagGraph, hasCycle);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // EXAMPLE 7: TOPOLOGICAL SORT (With Cycle - Fails)
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n[EXAMPLE 7: Topological Sort - With Cycle (Fails)]" << endl;
        SimpleGraph cycleGraph;
        
        // Cycle: 1 -> 2 -> 3 -> 1
        cycleGraph.addEdge(1, 2);
        cycleGraph.addEdge(2, 3);
        cycleGraph.addEdge(3, 1);  // Creates cycle!
        
        cycleGraph.printGraph();
        
        DeadlockDetector detector;
        bool hasCycle = detector.detectCycle(cycleGraph);
        
        TopologicalSort topo;
        topo.sort(cycleGraph, hasCycle);
    }
    
    // ─────────────────────────────────────────────────────────────────────
    // SUMMARY
    // ─────────────────────────────────────────────────────────────────────
    {
        cout << "\n" << string(70, '=') << endl;
        cout << "  SUMMARY OF ALGORITHMS" << endl;
        cout << string(70, '=') << endl;
        
        cout << "\n1. DEADLOCK DETECTION (DFS)" << endl;
        cout << "   - Uses COLOR CODING: WHITE -> GRAY -> BLACK" << endl;
        cout << "   - Time: O(V + E)" << endl;
        cout << "   - Finds cycles in directed graph" << endl;
        
        cout << "\n2. DIJKSTRA'S SHORTEST PATH" << endl;
        cout << "   - Uses PRIORITY QUEUE" << endl;
        cout << "   - Time: O((V + E) log V)" << endl;
        cout << "   - Finds shortest paths from source to all nodes" << endl;
        
        cout << "\n3. KRUSKAL'S MST" << endl;
        cout << "   - Uses UNION-FIND" << endl;
        cout << "   - Time: O(E log E)" << endl;
        cout << "   - Finds minimum spanning tree" << endl;
        
        cout << "\n4. TOPOLOGICAL SORT" << endl;
        cout << "   - Uses DFS POST-ORDER" << endl;
        cout << "   - Time: O(V + E)" << endl;
        cout << "   - Finds safe execution order if no cycle" << endl;
        
        cout << "\n" << string(70, '=') << endl;
        cout << "  ALL DEMONSTRATIONS COMPLETE!" << endl;
        cout << string(70, '=') << "\n" << endl;
    }
    
    return 0;
}

// ═══════════════════════════════════════════════════════════════════════════
// COMPILATION & EXECUTION
// ═══════════════════════════════════════════════════════════════════════════
//
// Linux/Mac:
//   g++ -o simple_algo SimpleAlgorithmsExamples.cpp
//   ./simple_algo
//
// Windows (MinGW):
//   g++ -o simple_algo.exe SimpleAlgorithmsExamples.cpp
//   simple_algo.exe
//
// Windows (MSVC):
//   cl SimpleAlgorithmsExamples.cpp
//   SimpleAlgorithmsExamples.exe
//
// ═══════════════════════════════════════════════════════════════════════════
