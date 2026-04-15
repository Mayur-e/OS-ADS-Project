# C++ Code Explanation - Line by Line

## Table of Contents
1. [Graph.h - Data Structures](#graphh---data-structures)
2. [Graph.cpp - Graph Operations](#graphcpp---graph-operations)
3. [Algorithms.h - Algorithm Headers](#algorithmsh---algorithm-headers)
4. [Algorithms.cpp - Algorithm Implementations](#algorithmscpp---algorithm-implementations)
5. [Utils.h - Helper Functions](#utilsh---helper-functions)
6. [Test Files](#test-files)

---

## Graph.h - Data Structures

### Purpose
Defines the core data structures for the Resource Allocation Graph (RAG) and supporting types.

```cpp
#ifndef GRAPH_H
#define GRAPH_H
// Header guards prevent multiple inclusion of this file

#include <unordered_map>
#include <list>
#include <vector>
#include <string>
using namespace std;
// Standard library imports for data structures
```

### NodeType Enum
```cpp
enum NodeType { PROCESS, RESOURCE };
// Enum with 2 values:
// - PROCESS: represents a process node (P1, P2, etc.)
// - RESOURCE: represents a resource node (R1, R2, etc.)
```

### Edge Structure
```cpp
struct Edge {
    int u;       // Start node (source)
    int v;       // End node (target)
    int w;       // Weight of edge (cost or importance)
};
```

### Graph Class
```cpp
class Graph {
private:
    // ── Adjacency List ──
    // Maps node ID → list of (neighbor, weight) pairs
    // Example: adj[5] = [(10, 2), (15, 3)]
    //          means: node 5 connects to nodes 10 and 15 with weights 2 and 3
    unordered_map<int, list<pair<int,int>>> adj;
    
    // ── Node Metadata ──
    unordered_map<int, NodeType> nodeType;    // Stores whether each node is PROCESS or RESOURCE
    unordered_map<int, string> nodeLabel;     // Stores display names (P1, P2, R1, etc.)
    vector<Edge> edgeList;                    // All edges in order
    
public:
    // ── Constructor ──
    Graph() {}                                // Initialize empty graph
    
    // ── Node Operations ──
    void addNode(int id, NodeType type, string label);          // Add a node
    void removeNode(int id);                                    // Remove node and all its edges
    bool nodeExists(int id);                                    // Check if node exists
    bool edgeExists(int u, int v);                              // Check if edge u→v exists
    
    // ── Edge Operations ──
    void addEdge(int u, int v, int weight);                     // Add weighted directed edge
    void removeEdge(int u, int v);                              // Remove edge u→v
    vector<int> getNeighbors(int id);                           // Get all neighbors of node
    vector<int> getAllNodes();                                  // Get all nodes in graph
    
    // ── Semantic Resource Allocation Operations ──
    void processRequestsResource(int pId, int rId, int cost=1); // P→R (request edge)
    void resourceAssignedToProcess(int rId, int pId, int cost=1); // R→P (assign edge)
    void releaseResource(int pId, int rId);                     // Remove both edges P↔R
    
    // ── Utility Methods ──
    void printGraph();                        // Print graph to console
    string toJSON();                          // Convert graph to JSON format
    
    // ── Friend classes access private members ──
    friend class Algorithms;
};
```

---

## Graph.cpp - Graph Operations

### addNode() - Add a Node

```cpp
void Graph::addNode(int id, NodeType type, string label) {
    // Check if node already exists
    if (nodeExists(id)) {
        cerr << "WARNING: Node " << id << " already exists.\n";
        return;  // Exit early if duplicate
    }
    
    // Initialize empty adjacency list for this node
    adj[id];
    // This creates an entry in the map with empty list
    // Now adj[id] exists and can hold edges
    
    // Store node metadata
    nodeType[id] = type;                      // Is it PROCESS or RESOURCE?
    
    // Store display label
    nodeLabel[id] = label.empty()
        ? (type == PROCESS ? "P" + to_string(id)      // Auto-generate P# if no label
                           : "R" + to_string(id - 499)) // Auto-generate R# if no label
        : label;                              // Use provided label if given
}
```

**Example**:
```cpp
Graph g;
g.addNode(1, PROCESS, "P1");    // Add process 1 with label P1
g.addNode(500, RESOURCE, "R1"); // Add resource 500 with label R1
```

### addEdge() - Add Weighted Directed Edge

```cpp
void Graph::addEdge(int u, int v, int weight) {
    // Auto-create nodes if they don't exist (error handling)
    if (!nodeExists(u)) addNode(u, PROCESS);
    if (!nodeExists(v)) addNode(v, PROCESS);
    
    // Check for duplicate edges to prevent multi-edges
    list<pair<int,int>>::iterator it;
    for (it = adj[u].begin(); it != adj[u].end(); ++it) {
        // Loop through all neighbors of u
        if (it->first == v) {
            // If edge to v already exists, warn and skip
            cerr << "WARNING: Edge " << u << " -> " << v << " already exists.\n";
            return;
        }
    }
    
    // Add edge: u→v with weight
    adj[u].push_back(make_pair(v, weight));
    // Adds (v, weight) to node u's neighbor list
    
    // Also store in edge list for algorithms like Kruskal
    Edge e;
    e.u = u;
    e.v = v;
    e.w = weight;
    edgeList.push_back(e);  // Store this edge for MST algorithm
}
```

**Example Graph**:
```cpp
g.addEdge(1, 2, 4);    // P1 → P2 with weight 4
g.addEdge(1, 3, 1);    // P1 → P3 with weight 1
g.addEdge(3, 2, 2);    // P3 → P2 with weight 2

// Adjacency list representation:
// adj[1] = [(2,4), (3,1)]
// adj[3] = [(2,2)]
// adj[2] = []
```

### removeNode() - Remove Node and All Edges

```cpp
void Graph::removeNode(int id) {
    adj.erase(id);              // Remove node's adjacency list
    nodeType.erase(id);         // Remove node type
    nodeLabel.erase(id);        // Remove node label
    
    // Remove ALL INCOMING edges to this node
    unordered_map<int, list<pair<int,int>>>::iterator mit;
    for (mit = adj.begin(); mit != adj.end(); ++mit) {
        // Loop through each node's neighbor list
        mit->second.remove_if([id](pair<int,int> p){ return p.first == id; });
        // Remove all pairs where target == id
        // Lambda: if neighbor is our deleted node, remove it
    }
    
    // Clean up edge list
    edgeList.erase(
        remove_if(edgeList.begin(), edgeList.end(),
                  [id](const Edge& e){ return e.u == id || e.v == id; }),
        edgeList.end()
    );
    // Remove_if returns iterator to new end
    // erase actually removes those elements
}
```

### processRequestsResource() - Request Edge (P→R)

```cpp
void Graph::processRequestsResource(int pId, int rId, int cost) {
    // Ensure process node exists
    if (!nodeExists(pId))  addNode(pId, PROCESS, "P" + to_string(pId));
    
    // Ensure resource node exists
    if (!nodeExists(rId))  addNode(rId, RESOURCE, "R" + to_string(rId - 499));
    
    // Add directed edge: Process → Resource
    // This means: "Process pId wants Resource rId"
    addEdge(pId, rId, cost);
}
```

**Deadlock Example**:
```cpp
int r1 = 500;  // Resource 1 (ID offset: 500)
g.processRequestsResource(2, r1);   // P2 requests R1 (2→500)
// Creates: adj[2] = [..., (500, 1)]
```

### resourceAssignedToProcess() - Assign Edge (R→P)

```cpp
void Graph::resourceAssignedToProcess(int rId, int pId, int cost) {
    // Ensure resource node exists
    if (!nodeExists(rId))  addNode(rId, RESOURCE, "R" + to_string(rId - 499));
    
    // Ensure process node exists
    if (!nodeExists(pId))  addNode(pId, PROCESS, "P" + to_string(pId));
    
    // Add directed edge: Resource → Process
    // This means: "Resource rId is held by Process pId"
    addEdge(rId, pId, cost);
}
```

**Deadlock Example**:
```cpp
g.resourceAssignedToProcess(r1, 3);  // R1 assigned to P3 (500→3)
// Creates: adj[500] = [..., (3, 1)]
```

### toJSON() - Convert to JSON

```cpp
string Graph::toJSON() {
    ostringstream oss;   // Output string stream for building JSON
    oss << "{\"nodes\":[";
    
    // Step 1: Add all nodes
    bool first = true;
    unordered_map<int, list<pair<int,int>>>::const_iterator mit;
    for (mit = adj.begin(); mit != adj.end(); ++mit) {
        int id = mit->first;
        if (!first) oss << ",";   // Add comma separator
        first = false;
        
        string lbl  = nodeLabel.count(id) ? nodeLabel.at(id) : to_string(id);
        string type = (nodeType.count(id) && nodeType.at(id) == RESOURCE)
                    ? "resource" : "process";
        
        // Build JSON object for each node
        oss << "{\"id\":" << id
            << ",\"label\":\"" << lbl << "\""
            << ",\"type\":\"" << type << "\"}";
    }
    
    // Step 2: Add all edges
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
    return oss.str();  // Convert to string
}
```

**Output Example**:
```json
{
  "nodes": [
    {"id": 1, "label": "P1", "type": "process"},
    {"id": 500, "label": "R1", "type": "resource"}
  ],
  "edges": [
    {"source": 1, "target": 500, "weight": 1}
  ]
}
```

---

## Algorithms.h - Algorithm Headers

```cpp
#ifndef ALGORITHMS_H
#define ALGORITHMS_H

#include "Graph.h"
#include <vector>
#include <unordered_map>
#include <string>
using namespace std;

// ── Result Structures ──

struct DeadlockResult {
    bool deadlockFound;           // true if cycle exists
    vector<int> cycle;            // Nodes in the cycle (empty if safe)
    string explanation;           // Human-readable result
};

struct DijkstraResult {
    unordered_map<int, int> distance;   // dist[node] = shortest distance from source
    unordered_map<int, int> parent;     // parent[node] = previous node in shortest path
};

struct KruskalResult {
    vector<Edge> mstEdges;       // Edges in minimum spanning tree
    int totalCost;               // Sum of all edge weights in MST
};

class Algorithms {
private:
    // ── Disjoint Set Union (Union-Find) for Kruskal ──
    unordered_map<int, int> dsuParent;  // Which set does each node belong to?
    
    // ── Helper Methods ──
    bool dfsVisit(int node, 
                  unordered_map<int, list<pair<int,int>>>& adj,
                  unordered_map<int, int>& color,
                  unordered_map<int, int>& parent,
                  vector<int>& cycle);
    
    void topoVisit(int node,
                   unordered_map<int, list<pair<int,int>>>& adj,
                   unordered_map<int, bool>& visited,
                   vector<int>& order);
    
    int dsuFind(int x);        // Find root of set containing x
    void dsuUnite(int x, int y); // Union two sets
    
public:
    // ── Main Algorithms ──
    DeadlockResult detectDeadlock(Graph& g);              // Algorithm 1: DFS Cycle Detection
    vector<int> topologicalSort(Graph& g);                // Algorithm 2: DFS Post-order
    DijkstraResult dijkstra(Graph& g, int src);           // Algorithm 3: Shortest Path
    KruskalResult kruskal(Graph& g);                      // Algorithm 4: Minimum Spanning Tree
    
    // ── Path Finding ──
    vector<int> getPath(DijkstraResult& result, int target);
    
    // ── Output Methods ──
    void printDeadlockResult(DeadlockResult& r);
    void printDijkstraResult(DijkstraResult& r, Graph& g, int src);
    void printKruskalResult(KruskalResult& r, Graph& g);
    void printTopoResult(vector<int>& order, Graph& g);
    
    // ── JSON Serializers ──
    string deadlockToJSON(DeadlockResult& r);
    string dijkstraToJSON(DijkstraResult& r, Graph& g);
    string kruskalToJSON(KruskalResult& r, Graph& g);
    string topoToJSON(vector<int>& order, Graph& g);
};

#endif
```

---

## Algorithms.cpp - Algorithm Implementations

### Algorithm 1: Deadlock Detection (DFS Cycle Detection)

#### Color Coding System
```cpp
// WHITE = 0:  Node not yet visited
// GRAY = 1:   Node being processed (in recursion stack)
// BLACK = 2:  Node fully processed (all descendants visited)
//
// If we encounter a GRAY node while traversing = BACK EDGE = CYCLE
```

#### dfsVisit() - Depth First Search Helper

```cpp
bool Algorithms::dfsVisit(
    int node,                                      // Current node being visited
    unordered_map<int, list<pair<int,int>>>& adj, // Graph adjacency list
    unordered_map<int, int>& color,                // Color of each node
    unordered_map<int, int>& parent,               // Parent of each node
    vector<int>& cycle)                            // Will store cycle if found
{
    color[node] = 1;  // Mark as GRAY (in progress)
    
    // Get all neighbors of current node
    list<pair<int,int>>::const_iterator it;
    for (it = adj[node].begin(); it != adj[node].end(); ++it) {
        int neighbor = it->first;  // The neighbor node
        // it->second is the weight (not used in cycle detection)
        
        if (color[neighbor] == 1) {
            // ✓ BACK EDGE FOUND!
            // We reached a GRAY node = it's in the current recursion stack
            // This means: node → ... → neighbor → ... → neighbor (cycle!)
            
            cycle.push_back(neighbor);  // Start with target of back edge
            cycle.push_back(node);      // Add current node
            
            // Reconstruct path from neighbor to current node
            int cur = node;
            while (cur != neighbor && parent.count(cur)) {
                cur = parent[cur];      // Follow parents backwards
                cycle.push_back(cur);
            }
            
            reverse(cycle.begin(), cycle.end());  // Reverse to get correct order
            return true;  // Signal cycle found
        }
        
        if (color[neighbor] == 0) {
            // WHITE node = not visited yet
            parent[neighbor] = node;     // Link for path reconstruction
            
            // Recursively visit neighbor
            if (dfsVisit(neighbor, adj, color, parent, cycle))
                return true;  // Propagate cycle up the call stack
        }
        // BLACK nodes (fully visited) are ignored
    }
    
    color[node] = 2;  // Mark as BLACK (fully processed)
    return false;     // No cycle found in this subtree
}
```

**Example Trace** (Deadlock Cycle: P2→R1→P3→R2→P2):
```
Step 1: dfsVisit(P2)
        color[P2] = 1 (GRAY)
        
Step 2: neighbor = R1 (WHITE)
        dfsVisit(R1)
        color[R1] = 1 (GRAY)
        
Step 3: neighbor = P3 (WHITE)
        dfsVisit(P3)
        color[P3] = 1 (GRAY)
        
Step 4: neighbor = R2 (WHITE)
        dfsVisit(R2)
        color[R2] = 1 (GRAY)
        
Step 5: neighbor = P2 (GRAY) ← BACK EDGE!
        CYCLE FOUND: [P2, R1, P3, R2, P2]
        Return true
```

#### detectDeadlock() - Main Function

```cpp
DeadlockResult Algorithms::detectDeadlock(Graph& g) {
    DeadlockResult result;
    result.deadlockFound = false;  // Assume safe initially
    
    unordered_map<int, int> color;    // Tracks WHITE/GRAY/BLACK
    unordered_map<int, int> parent;   // Parent pointers for path reconstruction
    
    // Initialize all nodes as WHITE (0)
    unordered_map<int, list<pair<int,int>>>::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit)
        color[mit->first] = 0;
    
    // Try DFS from each unvisited node
    // (Graph might have multiple components)
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit) {
        int node = mit->first;
        if (color[node] == 0) {  // Not visited yet
            if (dfsVisit(node, g.adj, color, parent, result.cycle)) {
                result.deadlockFound = true;
                
                // Build explanation string
                ostringstream oss;
                oss << "Deadlock detected! Cycle: ";
                for (size_t i = 0; i < result.cycle.size(); i++) {
                    int id = result.cycle[i];
                    string lbl = g.nodeLabel.count(id)
                               ? g.nodeLabel.at(id)
                               : to_string(id);
                    if (i > 0) oss << " -> ";
                    oss << lbl;
                }
                result.explanation = oss.str();
                return result;  // Exit early (first cycle found)
            }
        }
    }
    
    // If we reach here, no cycle was found
    result.explanation = "No deadlock detected. System is in a safe state.";
    return result;
}
```

---

### Algorithm 2: Dijkstra's Shortest Path

```cpp
DijkstraResult Algorithms::dijkstra(Graph& g, int src) {
    DijkstraResult result;
    
    // Initialize distances (distance to each node)
    unordered_map<int, list<pair<int,int>>>::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit) {
        result.distance[mit->first] = INT_MAX;   // All unreachable initially
        result.parent[mit->first]   = -1;        // No parent yet
    }
    result.distance[src] = 0;  // Source is distance 0 from itself
    
    // Priority queue: (distance, node)
    // Automatically sorts by smallest distance first
    priority_queue<
        pair<int,int>,
        vector<pair<int,int>>,
        greater<pair<int,int>>  // Min-heap (opposite of default max-heap)
    > pq;
    
    pq.push(make_pair(0, src));  // Start with source node
    
    // Main loop
    while (!pq.empty()) {
        int dist = pq.top().first;   // Pop node with smallest distance
        int node = pq.top().second;
        pq.pop();
        
        // Skip if we've already processed this node with better distance
        if (dist > result.distance[node]) continue;
        
        // Check all neighbors of current node
        list<pair<int,int>>::const_iterator it;
        for (it = g.adj[node].begin(); it != g.adj[node].end(); ++it) {
            int neighbor = it->first;
            int weight   = it->second;  // Edge weight
            int newDist  = result.distance[node] + weight;
            
            // If we found a shorter path to neighbor
            if (newDist < result.distance[neighbor]) {
                result.distance[neighbor] = newDist;   // Update distance
                result.parent[neighbor]   = node;      // Remember how we got here
                pq.push(make_pair(newDist, neighbor)); // Add to queue for processing
            }
        }
    }
    
    return result;  // Contains distances and parents
}
```

**Example Run** (Graph: P1→P2(4), P1→P3(1), P3→P2(2)):
```
Initial:
  distance = {P1:0, P2:∞, P3:∞}
  parent = {P1:-1, P2:-1, P3:-1}
  pq = [(0, P1)]

Step 1: Process P1 (dist=0)
  - Check neighbor P2: newDist = 0+4 = 4 < ∞
    distance[P2] = 4, parent[P2] = P1
    pq.push((4, P2))
    
  - Check neighbor P3: newDist = 0+1 = 1 < ∞
    distance[P3] = 1, parent[P3] = P1
    pq.push((1, P3))
    
  pq = [(1, P3), (4, P2)]

Step 2: Process P3 (dist=1)
  - Check neighbor P2: newDist = 1+2 = 3 < 4 ✓
    distance[P2] = 3, parent[P2] = P3
    pq.push((3, P2))
    
  pq = [(3, P2), (4, P2)]

Step 3: Process P2 (dist=3)
  - No neighbors, done

Final distance[P2] = 3 (not 4)
Final path[P2] = P1→P3→P2
```

---

### Algorithm 3: Kruskal's Minimum Spanning Tree

#### Disjoint Set Union (Union-Find)

```cpp
int Algorithms::dsuFind(int x) {
    // Find the root representative of the set containing x
    
    if (!dsuParent.count(x))    // If x not in map
        dsuParent[x] = x;        // x is its own parent (its own set)
    
    if (dsuParent[x] != x)               // If not the root
        dsuParent[x] = dsuFind(dsuParent[x]);  // PATH COMPRESSION
        // Update parent to point directly to root
        // Makes future finds faster
    
    return dsuParent[x];  // Return root of set
}

void Algorithms::dsuUnite(int x, int y) {
    // Union two sets: combine set containing x with set containing y
    dsuParent[dsuFind(x)] = dsuFind(y);
    // Make y's root the parent of x's root
}
```

**Example**:
```
Initial:
  dsuParent = {1:1, 2:2, 3:3, 4:4}
  (Each node is its own set)

dsuUnite(1, 2):
  dsuParent[1] = dsuFind(2) = 2
  dsuParent = {1:2, 2:2, 3:3, 4:4}
  (1 and 2 now in same set, root is 2)

dsuUnite(3, 4):
  dsuParent[3] = dsuFind(4) = 4
  dsuParent = {1:2, 2:2, 3:4, 4:4}
  (3 and 4 in same set, root is 4)

dsuUnite(2, 4):
  dsuParent[dsuFind(2)] = dsuFind(4)
  dsuParent[2] = 4
  dsuParent = {1:2, 2:4, 3:4, 4:4}
  (Now all in one set, root is 4)
```

#### kruskal() - Main Function

```cpp
KruskalResult Algorithms::kruskal(Graph& g) {
    KruskalResult result;
    result.totalCost = 0;
    dsuParent.clear();  // Reset union-find structure
    
    // Copy edges and sort by weight (ascending)
    vector<Edge> sortedEdges = g.edgeList;
    sort(sortedEdges.begin(), sortedEdges.end());
    // After sort: edges[0] has smallest weight
    
    // Initialize union-find: each node is its own set
    unordered_map<int, list<pair<int,int>>>::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit)
        dsuParent[mit->first] = mit->first;
    
    // Greedy: add edges if they don't create cycle
    for (size_t i = 0; i < sortedEdges.size(); i++) {
        const Edge& edge = sortedEdges[i];
        
        int rootU = dsuFind(edge.u);  // Root of first node
        int rootV = dsuFind(edge.v);  // Root of second node
        
        if (rootU != rootV) {
            // ✓ Different sets = adding this edge won't create cycle!
            dsuUnite(edge.u, edge.v);        // Union the sets
            result.mstEdges.push_back(edge); // Add to MST
            result.totalCost += edge.w;      // Add weight to total
        }
        // else: Skip this edge (would create cycle)
    }
    
    return result;
}
```

**Example Run** (Graph: edges with weights 1,2,3,6,5 forming quadrilateral):
```
Sorted edges: (1,2,1), (2,3,2), (3,4,3), (1,3,6), (2,4,5)

Initial: dsuParent = {1:1, 2:2, 3:3, 4:4}

Step 1: Edge (1,2) w=1
  rootU=1, rootV=2, different ✓
  Unite: dsuParent[1]=2
  MST = [(1,2)], cost = 1

Step 2: Edge (2,3) w=2
  rootU=2, rootV=3, different ✓
  Unite: dsuParent[2]=3
  MST = [(1,2), (2,3)], cost = 3

Step 3: Edge (3,4) w=3
  rootU=3, rootV=4, different ✓
  Unite: dsuParent[3]=4
  MST = [(1,2), (2,3), (3,4)], cost = 6

Step 4: Edge (1,3) w=6
  rootU=4 (1→2→3→4), rootV=4, SAME ✗
  Skip (would create cycle)

Step 5: Edge (2,4) w=5
  rootU=4, rootV=4, SAME ✗
  Skip (would create cycle)

Final MST: total cost = 6, edges = 3
```

---

### Algorithm 4: Topological Sort

```cpp
void Algorithms::topoVisit(
    int node,
    unordered_map<int, list<pair<int,int>>>& adj,
    unordered_map<int, bool>& visited,
    vector<int>& order)
{
    visited[node] = true;  // Mark as visited
    
    // Visit all unvisited neighbors
    list<pair<int,int>>::const_iterator it;
    for (it = adj[node].begin(); it != adj[node].end(); ++it) {
        int neighbor = it->first;
        if (!visited[neighbor]) {
            topoVisit(neighbor, adj, visited, order);  // Recurse on neighbor
        }
    }
    
    // Add node to order AFTER visiting all descendants
    // (DFS post-order)
    order.push_back(node);
}

vector<int> Algorithms::topologicalSort(Graph& g) {
    DeadlockResult dr = detectDeadlock(g);
    if (dr.deadlockFound) {
        // ✗ Cannot sort if cycle exists
        cerr << "Cannot perform Topological Sort: cycle exists.\n";
        return vector<int>();  // Return empty vector
    }
    
    unordered_map<int, bool> visited;    // Track visited nodes
    vector<int> order;                   // Will store final order
    
    // Initialize all nodes as unvisited
    unordered_map<int, list<pair<int,int>>>::const_iterator mit;
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit)
        visited[mit->first] = false;
    
    // Visit each unvisited node
    for (mit = g.adj.begin(); mit != g.adj.end(); ++mit) {
        int node = mit->first;
        if (!visited[node]) {
            topoVisit(node, g.adj, visited, order);
        }
    }
    
    // Reverse to get correct topological order
    // (We added nodes in post-order, need to reverse)
    reverse(order.begin(), order.end());
    return order;
}
```

**Example** (DAG: P1→P2, P1→P3, P2→P3):
```
topoVisit(P1):
  visited[P1] = true
  Recurse on P2:
    topoVisit(P2):
      visited[P2] = true
      Recurse on P3:
        topoVisit(P3):
          visited[P3] = true
          No unvisited neighbors
          order = [P3]
      order = [P3, P2]
  Recurse on P3: already visited, skip
  order = [P3, P2, P1]

Reverse: [P1, P2, P3]
Correct order: P1 before P2, P2 before P3 ✓
```

---

### JSON Serializers

```cpp
string Algorithms::deadlockToJSON(DeadlockResult& r) {
    ostringstream oss;
    oss << "{\"deadlock\":" << (r.deadlockFound ? "true" : "false");
    oss << ",\"explanation\":\"" << r.explanation << "\"";
    oss << ",\"cycle\":[";
    
    // Add cycle nodes
    for (size_t i = 0; i < r.cycle.size(); i++) {
        if (i > 0) oss << ",";
        oss << r.cycle[i];
    }
    oss << "]}";
    return oss.str();
}
```

**Output**:
```json
{
  "deadlock": true,
  "explanation": "Deadlock detected! Cycle: 2 -> 500 -> 3 -> 501 -> 2",
  "cycle": [2, 500, 3, 501, 2]
}
```

---

## Utils.h - Helper Functions

```cpp
#ifndef UTILS_H
#define UTILS_H

// Helper function: Convert resource index to node ID
inline int resourceNodeId(int resourceIndex) {
    // Resources are stored with IDs starting at 500 to distinguish from processes
    // Resource 1 → node ID 500
    // Resource 2 → node ID 501
    // etc.
    return 500 + resourceIndex;
}

#endif
```

---

## Test Files

### test_algorithms.cpp - Algorithm Testing

```cpp
void test_deadlock_detected() {
    Graph g;
    int r1 = resourceNodeId(1);   // r1 = 500
    int r2 = resourceNodeId(2);   // r2 = 501
    
    // Build cycle: 1 → 500 → 2 → 501 → 1
    g.processRequestsResource(1, r1);      // 1→500: P1 requests R1
    g.resourceAssignedToProcess(r1, 2);    // 500→2: R1 assigned to P2
    g.processRequestsResource(2, r2);      // 2→501: P2 requests R2
    g.resourceAssignedToProcess(r2, 1);    // 501→1: R2 assigned to P1 (cycle!)
    
    DeadlockResult result = algo.detectDeadlock(g);
    assert(result.deadlockFound == true);  // Must find cycle
    assert(result.cycle.size() > 0);       // Cycle must have nodes
    
    cout << "[PASS] test_deadlock_detected\n";
}

void test_dijkstra() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");
    g.addNode(4, PROCESS, "P4");
    
    // Create graph with edges
    g.addEdge(1, 2, 4);  // 1→2: cost 4
    g.addEdge(1, 3, 1);  // 1→3: cost 1 (shorter to 2 via 3)
    g.addEdge(3, 2, 2);  // 3→2: cost 2
    g.addEdge(2, 4, 1);  // 2→4: cost 1
    g.addEdge(3, 4, 5);  // 3→4: cost 5 (expensive)
    
    DijkstraResult result = algo.dijkstra(g, 1);
    
    // Verify shortest distances
    assert(result.distance[1] == 0);      // Source is 0
    assert(result.distance[3] == 1);      // Direct edge 1→3
    assert(result.distance[2] == 3);      // Via 1→3→2 (1+2)
    assert(result.distance[4] == 4);      // Via 1→3→2→4 (1+2+1)
    
    cout << "[PASS] test_dijkstra\n";
}

void test_kruskal() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");
    g.addNode(4, PROCESS, "P4");
    
    // Create complete graph with 4 nodes
    g.addEdge(1, 2, 1);  // Cheap edge
    g.addEdge(2, 3, 2);  // Cheap edge
    g.addEdge(3, 4, 3);  // Cheap edge
    g.addEdge(1, 3, 6);  // Expensive
    g.addEdge(2, 4, 5);  // Expensive
    
    KruskalResult result = algo.kruskal(g);
    
    // MST should contain 3 edges (n-1 for n nodes)
    // Should be the 3 cheapest: 1, 2, 3
    assert(result.totalCost == 6);        // 1+2+3
    assert(result.mstEdges.size() == 3);  // 3 nodes = 2 edges... wait, 4 nodes = 3 edges
    
    cout << "[PASS] test_kruskal\n";
}

void test_topo_sort() {
    Graph g;
    g.addNode(1, PROCESS, "P1");
    g.addNode(2, PROCESS, "P2");
    g.addNode(3, PROCESS, "P3");
    
    // DAG: P1 must run before P2, P2 before P3
    g.addEdge(1, 2);  // P1→P2 (P1 before P2)
    g.addEdge(1, 3);  // P1→P3 (P1 before P3)
    g.addEdge(2, 3);  // P2→P3 (P2 before P3)
    
    vector<int> order = algo.topologicalSort(g);
    
    // Find positions
    int pos1 = -1, pos2 = -1, pos3 = -1;
    for (size_t i = 0; i < order.size(); i++) {
        if (order[i] == 1) pos1 = i;
        if (order[i] == 2) pos2 = i;
        if (order[i] == 3) pos3 = i;
    }
    
    // Verify partial order
    assert(pos1 < pos2);  // 1 before 2
    assert(pos2 < pos3);  // 2 before 3
    assert(pos1 < pos3);  // 1 before 3
    
    cout << "[PASS] test_topo_sort\n";
}
```

---

## Time & Space Complexity

### Deadlock Detection (DFS)
- **Time**: O(V + E) - Visit each node once, traverse each edge once
- **Space**: O(V) - Color map, parent map, recursion stack

### Dijkstra
- **Time**: O((V + E) log V) - Each node/edge processed once, priority queue operations
- **Space**: O(V) - Distance and parent maps

### Kruskal MST
- **Time**: O(E log E + E α(V)) - Sort edges, union-find operations
  - Where α is inverse Ackermann function (essentially constant)
- **Space**: O(V + E) - DSU structure and edge list

### Topological Sort
- **Time**: O(V + E) - DFS traversal
- **Space**: O(V) - Visited map and recursion stack

---

## Summary

| Algorithm | Type | Use Case | Result |
|-----------|------|----------|--------|
| **Deadlock Detection** | DFS Cycle Detection | Find circular wait in resource allocation | Cycle nodes or safe state |
| **Dijkstra** | Single-source shortest path | Find shortest route from process to all others | Distance and path tree |
| **Kruskal** | Minimum spanning tree | Connect all nodes with minimum total cost | MST edges and total cost |
| **Topological Sort** | DFS post-order | Safe execution order (no cycles) | Ordered list of nodes |

