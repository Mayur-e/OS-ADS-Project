#ifndef UTILS_H
#define UTILS_H

#include <string>
#include <vector>
#include <sstream>
using namespace std;

// ─────────────────────────────────────────
//  Resource ID helper
//  R1 → 500, R2 → 501, R3 → 502 ...
// ─────────────────────────────────────────
inline int resourceNodeId(int r) {
    return 499 + r;
}

inline bool isResourceId(int id) {
    return id >= 500;
}

inline bool isProcessId(int id) {
    return id < 500 && id > 0;
}

// ─────────────────────────────────────────
//  String split utility
// ─────────────────────────────────────────
inline vector<string> splitArgs(const string& s, char delim = ' ') {
    vector<string> tokens;
    string token;
    istringstream iss(s);
    while (getline(iss, token, delim)) {
        if (!token.empty()) tokens.push_back(token);
    }
    return tokens;
}

// ─────────────────────────────────────────
//  JSON helpers
// ─────────────────────────────────────────
inline string jsonError(const string& msg) {
    return "{\"error\":\"" + msg + "\"}";
}

inline string jsonSuccess(const string& msg) {
    return "{\"success\":\"" + msg + "\"}";
}

#endif
