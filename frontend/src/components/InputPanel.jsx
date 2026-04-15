import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { useToast } from '../hooks/useToast.jsx'
import { Icons } from './Icons'

function FormInput({ label, id, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-gray-500 text-[10px] uppercase tracking-wider">{label}</label>
      <input id={id} {...props}
             className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm
                        focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30
                        transition-all placeholder-gray-600 w-full" />
    </div>
  )
}

function FormSelect({ label, id, children, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-gray-500 text-[10px] uppercase tracking-wider">{label}</label>
      <select id={id} {...props}
              className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30
                         transition-all w-full">
        {children}
      </select>
    </div>
  )
}

// ── Tab Header ──────────────────────────────────────────────
const TABS = [
  { id: 'process',  Icon: Icons.Settings,      label: 'Process' },
  { id: 'resource', Icon: Icons.Package,       label: 'Resource' },
  { id: 'request',  Icon: Icons.Route,         label: 'Request' },
  { id: 'assign',   Icon: Icons.CheckCircle,   label: 'Assign' },
  { id: 'edge',     Icon: Icons.Graph,         label: 'Edge' },
  { id: 'remove',   Icon: Icons.Trash,         label: 'Remove' },
]

export default function InputPanel() {
  const { state, addProcess, removeProcess, addResource, removeResource, addEdge, removeEdge } = useApp()
  const toast = useToast()
  const [tab, setTab] = useState('process')

  // Form state
  const [form, setForm] = useState({
    parentId: '1', pName: '', priority: '5',
    rName: '',
    reqProc: '', reqRes: '', reqW: '1',
    asgRes: '', asgProc: '', asgW: '1',
    edgeSrc: '', edgeTgt: '', edgeW: '1',
    rmType: 'process', rmId: '',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const procs = Object.values(state.processes)
  const ress  = Object.values(state.resources)

  // ── Submit handlers ──────────────────────────────────────
  const handleAddProcess = () => {
    const pid = parseInt(form.parentId)
    if (!form.pName.trim())           return toast.error('Process name is required')
    if (!state.processes[pid])        return toast.error(`Parent P${pid} does not exist`)
    addProcess({ parentId: pid, name: form.pName.trim(), priority: parseInt(form.priority) || 5 })
    toast.success(`Added process "${form.pName}" under P${pid}`)
    set('pName', '')
  }

  const handleAddResource = () => {
    if (!form.rName.trim()) return toast.error('Resource name is required')
    addResource({ name: form.rName.trim() })
    toast.success(`Added resource "${form.rName}"`)
    set('rName', '')
  }

  const handleAddRequest = () => {
    if (!form.reqProc || !form.reqRes) return toast.error('Select process and resource')
    addEdge({ source: `p${form.reqProc}`, target: `r${form.reqRes}`, weight: parseInt(form.reqW)||1, edgeType: 'request' })
    toast.success(`P${form.reqProc} requests R${form.reqRes}`)
  }

  const handleAddAssign = () => {
    if (!form.asgRes || !form.asgProc) return toast.error('Select resource and process')
    addEdge({ source: `r${form.asgRes}`, target: `p${form.asgProc}`, weight: parseInt(form.asgW)||1, edgeType: 'assign' })
    toast.success(`R${form.asgRes} assigned to P${form.asgProc}`)
  }

  const handleAddEdge = () => {
    if (!form.edgeSrc || !form.edgeTgt) return toast.error('Select source and target')
    if (form.edgeSrc === form.edgeTgt)  return toast.error('Self-loops not allowed')
    addEdge({ source: form.edgeSrc, target: form.edgeTgt, weight: parseInt(form.edgeW)||1, edgeType: 'weighted' })
    toast.success(`Added edge ${form.edgeSrc} → ${form.edgeTgt} (w=${form.edgeW})`)
  }

  const handleRemove = () => {
    const id = parseInt(form.rmId)
    if (!id) return toast.error('Enter a valid ID')
    if (form.rmType === 'process') {
      if (id === 1) return toast.error('Cannot remove root process (PID 1)')
      if (!state.processes[id]) return toast.error(`Process P${id} not found`)
      removeProcess(id)
      toast.warn(`Removed P${id} and all its children`)
    } else {
      if (!state.resources[id]) return toast.error(`Resource R${id} not found`)
      removeResource(id)
      toast.warn(`Removed R${id} and all its edges`)
    }
    set('rmId', '')
  }

  // ── All graph nodes for dropdowns ─────────────────────────
  const allNodes = [
    ...procs.map(p => ({ id: `p${p.id}`, label: `P${p.id} (${p.name})` })),
    ...ress.map(r  => ({ id: `r${r.id}`, label: `R${r.id} (${r.name})` })),
  ]

  return (
    <div className="card">
      <div className="card-title flex items-center gap-2"><Icons.CheckCircle width={20} height={20} /> Dynamic Input</div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-4">
        {TABS.map(t => (
          <button key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all
                              flex items-center gap-1
                              ${tab === t.id
                                ? 'bg-indigo-600 text-white shadow'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'}`}>
            <t.Icon width={16} height={16} />{t.label}
          </button>
        ))}
      </div>

      {/* ── Add Process ── */}
      {tab === 'process' && (
        <div className="flex flex-col gap-3">
          <FormSelect label="Parent Process" id="parent-proc"
                      value={form.parentId} onChange={e => set('parentId', e.target.value)}>
            {procs.map(p => <option key={p.id} value={p.id}>P{p.id} ({p.name})</option>)}
          </FormSelect>
          <FormInput label="Process Name" id="proc-name" placeholder="e.g. nginx"
                     value={form.pName} onChange={e => set('pName', e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && handleAddProcess()} />
          <FormInput label="Priority (1–10)" id="proc-prio" type="number" min="1" max="10"
                     value={form.priority} onChange={e => set('priority', e.target.value)} />
          <button className="btn-primary w-full flex items-center gap-2 justify-center" onClick={handleAddProcess}>
            <Icons.CheckCircle width={18} height={18} /> Add Process
          </button>
        </div>
      )}

      {/* ── Add Resource ── */}
      {tab === 'resource' && (
        <div className="flex flex-col gap-3">
          <FormInput label="Resource Name" id="res-name" placeholder="e.g. GPU"
                     value={form.rName} onChange={e => set('rName', e.target.value)}
                     onKeyDown={e => e.key === 'Enter' && handleAddResource()} />
          <button className="btn-yellow w-full flex items-center gap-2 justify-center" onClick={handleAddResource}>
            <Icons.CheckCircle width={18} height={18} /> Add Resource
          </button>
          {ress.length > 0 && (
            <div className="mt-1 pt-3 border-t border-gray-800">
              <div className="text-gray-600 text-xs mb-2">Existing resources:</div>
              <div className="flex flex-wrap gap-1.5">
                {ress.map(r => (
                  <span key={r.id} className="bg-amber-950/60 border border-amber-800 text-amber-300 text-xs px-2 py-1 rounded-lg">
                    R{r.id}: {r.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Add Request (P→R) ── */}
      {tab === 'request' && (
        <div className="flex flex-col gap-3">
          <div className="text-xs text-gray-500 bg-gray-800/60 rounded-lg p-2">
            <strong className="text-indigo-400">Request edge:</strong> Process → Resource (process wants this resource)
          </div>
          <FormSelect label="Process" id="req-proc"
                      value={form.reqProc} onChange={e => set('reqProc', e.target.value)}>
            <option value="">— select process —</option>
            {procs.map(p => <option key={p.id} value={p.id}>P{p.id} ({p.name})</option>)}
          </FormSelect>
          <FormSelect label="Resource" id="req-res"
                      value={form.reqRes} onChange={e => set('reqRes', e.target.value)}>
            <option value="">— select resource —</option>
            {ress.map(r => <option key={r.id} value={r.id}>R{r.id} ({r.name})</option>)}
          </FormSelect>
          <FormInput label="Weight / Cost" id="req-w" type="number" min="1"
                     value={form.reqW} onChange={e => set('reqW', e.target.value)} />
          <button className="btn-primary w-full flex items-center gap-2 justify-center" onClick={handleAddRequest}>
            <Icons.Route width={18} height={18} /> Add Request (P → R)
          </button>
        </div>
      )}

      {/* ── Assign Resource (R→P) ── */}
      {tab === 'assign' && (
        <div className="flex flex-col gap-3">
          <div className="text-xs text-gray-500 bg-gray-800/60 rounded-lg p-2">
            <strong className="text-amber-400">Assign edge:</strong> Resource → Process (resource is held by process)
          </div>
          <FormSelect label="Resource" id="asg-res"
                      value={form.asgRes} onChange={e => set('asgRes', e.target.value)}>
            <option value="">— select resource —</option>
            {ress.map(r => <option key={r.id} value={r.id}>R{r.id} ({r.name})</option>)}
          </FormSelect>
          <FormSelect label="Process" id="asg-proc"
                      value={form.asgProc} onChange={e => set('asgProc', e.target.value)}>
            <option value="">— select process —</option>
            {procs.map(p => <option key={p.id} value={p.id}>P{p.id} ({p.name})</option>)}
          </FormSelect>
          <FormInput label="Weight / Cost" id="asg-w" type="number" min="1"
                     value={form.asgW} onChange={e => set('asgW', e.target.value)} />
          <button className="btn-green w-full flex items-center gap-2 justify-center" onClick={handleAddAssign}>
            <Icons.CheckCircle width={18} height={18} /> Assign Resource (R → P)
          </button>
        </div>
      )}

      {/* ── Add Weighted Edge ── */}
      {tab === 'edge' && (
        <div className="flex flex-col gap-3">
          <div className="text-xs text-gray-500 bg-gray-800/60 rounded-lg p-2">
            Add any weighted edge for <strong className="text-violet-400">Dijkstra / Kruskal</strong> path analysis.
          </div>
          <FormSelect label="Source Node" id="edge-src"
                      value={form.edgeSrc} onChange={e => set('edgeSrc', e.target.value)}>
            <option value="">— select source —</option>
            {allNodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
          </FormSelect>
          <FormSelect label="Target Node" id="edge-tgt"
                      value={form.edgeTgt} onChange={e => set('edgeTgt', e.target.value)}>
            <option value="">— select target —</option>
            {allNodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
          </FormSelect>
          <FormInput label="Weight" id="edge-w" type="number" min="1"
                     value={form.edgeW} onChange={e => set('edgeW', e.target.value)} />
          <button className="btn-primary w-full flex items-center gap-2 justify-center" onClick={handleAddEdge}>
            <Icons.Graph width={18} height={18} /> Add Weighted Edge
          </button>
        </div>
      )}

      {/* ── Remove ── */}
      {tab === 'remove' && (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            {['process','resource'].map(t => (
              <button key={t}
                      onClick={() => set('rmType', t)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 justify-center
                                  ${form.rmType === t ? 'bg-red-900/60 border border-red-700 text-red-300' : 'bg-gray-800 text-gray-500 border border-gray-700 hover:bg-gray-700'}`}>
                {t === 'process' ? <Icons.Settings width={16} height={16} /> : <Icons.Package width={16} height={16} />}
                <span className="hidden sm:inline">{t === 'process' ? 'Process' : 'Resource'}</span>
              </button>
            ))}
          </div>
          <FormInput label={`${form.rmType === 'process' ? 'Process' : 'Resource'} ID to remove`}
                     id="rm-id" type="number" min="1"
                     placeholder={form.rmType === 'process' ? 'e.g. 4' : 'e.g. 2'}
                     value={form.rmId} onChange={e => set('rmId', e.target.value)} />
          <button className="btn-danger w-full flex items-center gap-2 justify-center" onClick={handleRemove}>
            <Icons.Trash width={18} height={18} /> Remove {form.rmType === 'process' ? 'Process (+ subtree)' : 'Resource (+ edges)'}
          </button>
          <div className="text-[10px] text-gray-700 text-center flex items-center gap-1 justify-center">
            <Icons.AlertCircle width={14} height={14} />
            {form.rmType === 'process' ? 'Removing a process also removes all its children' : 'Removing a resource removes all its edges'}
          </div>
        </div>
      )}
    </div>
  )
}
