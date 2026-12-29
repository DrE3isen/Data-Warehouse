import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ALGORITHMS, opTitle } from '../data/config'
import { DEPARTMENTS, NATIONALITIES, SAMPLE_EMPLOYEES, SAMPLE_TREE, SAMPLE_PATH } from '../data/mock'
import { api } from '../services/api'
import { Field, Notice, Table, EMPLOYEE_COLUMNS } from '../components/ui'
import TreeView from '../components/TreeView'

export default function Workspace() {
  const { algo, op } = useParams()
  if (!ALGORITHMS[algo]?.ops.includes(op)) return <Navigate to="/algorithms" />
  const View = op === 'insert' ? Insert : op === 'tree' ? Tree : SearchView
  return <div key={algo + op}><h1 className="mb-6 text-3xl font-bold">{opTitle(algo, op)}</h1><View algo={algo} op={op} /></div>
}

const EXAMPLES = { exact: { id: '115' }, range: { min: '112', max: '116' }, multi: { nationality: 'Jordanian', gender: 'M', department: 'HR' } }

function SearchView({ algo, op }) {
  const [v, setV] = useState({}), [error, setError] = useState(''), [result, setResult] = useState(), [busy, setBusy] = useState(false)
  const bind = (k) => ({ value: v[k] || '', onChange: (e) => { setV({ ...v, [k]: e.target.value }); setResult(); setError('') } })
  const num = { type: 'number', min: 1, required: true }
  const submit = async (e) => {
    e.preventDefault()
    if (op === 'range' && +v.min > +v.max) return setError('Minimum ID must not be greater than maximum ID.')
    setBusy(true); setError('')
    try { setResult(await api.search(algo, op, v)) } catch (err) { setError(err.message) }
    setBusy(false)
  }
  const sample = result === null
  const rows = sample ? SAMPLE_EMPLOYEES : result?.records || []
  return <div className="space-y-5">
    <form onSubmit={submit} className="card grid items-end gap-4 sm:grid-cols-3">
      {op === 'exact' && <Field label="Employee ID" {...num} {...bind('id')} />}
      {op === 'range' && <><Field label="Minimum Employee ID" {...num} {...bind('min')} /><Field label="Maximum Employee ID" {...num} {...bind('max')} /></>}
      {op === 'multi' && <><Field label="Nationality" options={['', ...NATIONALITIES]} {...bind('nationality')} /><Field label="Gender" options={['', 'M', 'F']} {...bind('gender')} /><Field label="Department" options={['', ...DEPARTMENTS]} {...bind('department')} /></>}
      <div className="flex flex-wrap gap-2 sm:col-span-3">
        <button className="btn" disabled={busy}>{busy ? 'Searching…' : op === 'range' ? 'Execute Search' : 'Search'}</button>
        <button type="button" className="ghost" onClick={() => { setV(EXAMPLES[op]); setResult(); setError('') }}>Fill assignment example</button>
        <button type="button" className="ghost" onClick={() => { setV({}); setResult(); setError('') }}>Clear</button>
      </div>
    </form>
    {error && <Notice>{error}</Notice>}
    {sample && <Notice>Backend not connected. The rows below are fixed sample data that show the layout. They are not the result of your search.</Notice>}
    <section className="card"><h2 className="mb-2 text-lg">Results</h2>{rows.length ? <Table columns={EMPLOYEE_COLUMNS} rows={rows} /> : <p>{result ? 'No matching employees.' : 'Run a search to see records here.'}</p>}</section>
    <section className="card"><h2 className="mb-3 text-lg">Execution statistics</h2>
      <dl className="grid grid-cols-3 gap-3">{[['Time (ms)', 'timeMs'], ['Comparisons', 'comparisons'], [algo === 'btree' ? 'Nodes visited' : 'Records examined', 'nodesVisited']].map(([l, k]) => <div key={k}><dt className="text-sm text-muted">{l}</dt><dd className="text-2xl">{result?.stats?.[k] ?? '—'}</dd></div>)}</dl>
      {result?.path && <p className="mt-3 text-sm">Visited: {JSON.stringify(result.path)}</p>}
    </section>
  </div>
}

const EMPTY = { id: '', name: '', department: '', nationality: '', gender: '', hireDate: '', salary: '', score: '' }
function Insert() {
  const [v, setV] = useState(EMPTY), [errors, setErrors] = useState({}), [confirm, setConfirm] = useState(false), [message, setMessage] = useState(''), [busy, setBusy] = useState(false)
  const field = (k, label, props) => <Field label={label} empty="Select…" error={errors[k]} value={v[k]} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setMessage('') }} {...props} />
  const review = (e) => {
    e.preventDefault()
    const found = Object.fromEntries(Object.keys(EMPTY).filter((k) => !String(v[k]).trim()).map((k) => [k, 'Required']))
    if (v.id && (!Number.isInteger(+v.id) || +v.id < 1)) found.id = 'Enter a positive whole number'
    if (v.salary && +v.salary <= 0) found.salary = 'Must be greater than 0'
    setErrors(found); setConfirm(!Object.keys(found).length)
  }
  const insert = async () => {
    setBusy(true)
    try { const res = await api.insert(v); setMessage(res ? 'Employee inserted.' : 'Backend not connected. The record passed validation but was not saved.') }
    catch (err) { setMessage(err.message) }
    setBusy(false); setConfirm(false)
  }
  return <form noValidate onSubmit={review} className="card grid gap-4 sm:grid-cols-2">
    {field('id', 'Employee ID', { type: 'number' })}{field('name', 'Full name')}
    {field('department', 'Department', { options: ['', ...DEPARTMENTS] })}{field('nationality', 'Nationality', { options: ['', ...NATIONALITIES] })}
    {field('gender', 'Gender', { options: ['', 'M', 'F'] })}{field('hireDate', 'Hire date', { type: 'date' })}
    {field('salary', 'Salary (JOD)', { type: 'number' })}{field('score', 'Performance score', { type: 'number', step: 'any' })}
    <div className="flex flex-wrap gap-2 sm:col-span-2"><button className="btn">Review record</button>
      <button type="button" className="ghost" onClick={() => setV({ ...v, id: '120', name: 'Tareq', department: 'Engineering', nationality: 'Jordanian', gender: 'M' })}>Fill assignment example</button></div>
    {message && <div className="sm:col-span-2"><Notice>{message}</Notice></div>}
    {confirm && <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 grid place-items-center bg-ink/60 p-4"><div className="card w-full max-w-md !bg-card">
      <h2 className="mb-3 text-xl">Insert this employee?</h2>
      {EMPLOYEE_COLUMNS.map(([k, l]) => <p key={k} className="flex justify-between gap-4"><span className="text-muted">{l}</span>{v[k]}</p>)}
      <div className="mt-4 flex gap-2"><button type="button" className="btn" disabled={busy} onClick={insert}>Insert employee</button><button type="button" className="ghost" onClick={() => setConfirm(false)}>Cancel</button></div>
    </div></div>}
  </form>
}

function Tree() {
  const [tree, setTree] = useState(SAMPLE_TREE), [live, setLive] = useState(false), [step, setStep] = useState(0), [playing, setPlaying] = useState(false), [node, setNode] = useState()
  useEffect(() => { api.tree().then((t) => { if (t) { setTree(t); setLive(true) } }).catch(() => {}) }, [])
  useEffect(() => {
    if (!playing) return
    if (step >= SAMPLE_PATH.length) return setPlaying(false)
    const t = setTimeout(() => setStep(step + 1), 900); return () => clearTimeout(t)
  }, [playing, step])
  return <div className="space-y-4">
    {!live && <Notice>Sample tree (order 4) for demonstration. It was not built from your dataset.</Notice>}
    <div className="flex flex-wrap gap-2">{!live && <button className="btn" disabled={playing} onClick={() => { setStep(0); setPlaying(true) }}>Animate sample path to 115</button>}
      <button className="ghost" onClick={() => { setStep(0); setPlaying(false); setNode() }}>Reset</button></div>
    <div className="card overflow-x-auto"><TreeView tree={tree} path={live ? [] : SAMPLE_PATH.slice(0, step)} selected={node?.id} onSelect={setNode} /></div>
    <p className="card">{node ? `${node.id === '0' ? 'Root' : node.leaf ? 'Leaf' : 'Internal'} node with keys ${node.keys.join(', ')}` : 'Select a node to inspect it. The root is pill-shaped; leaves are light beige.'}</p>
  </div>
}
