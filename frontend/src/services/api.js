import axios from 'axios'

const BASE = 'http://localhost:8080/api/index.php'

export const fetchTree     = ()       => axios.get(`${BASE}?action=tree`)
export const fetchGraph    = ()       => axios.get(`${BASE}?action=graph`)
export const fetchDeadlock = (mode)   => axios.get(`${BASE}?action=deadlock&mode=${mode}`)
export const fetchDijkstra = (src)    => axios.get(`${BASE}?action=dijkstra&src=${src}`)
export const fetchKruskal  = ()       => axios.get(`${BASE}?action=kruskal`)
export const fetchTopo     = ()       => axios.get(`${BASE}?action=topo`)
