import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { PLACEHOLDER_BENCHMARK } from '../data/mock'
import { api } from '../services/api'
import { Field, Notice, Table } from '../components/ui'

export default function Compare() {
  const [type, setType] = useState('exact'), [live, setLive] = useState(), [error, setError] = useState('')
  useEffect(() => {
    let stale = false; setLive(); setError('')
    api.compare(type).then((d) => !stale && setLive(d)).catch((e) => !stale && setError(e.message))
    return () => { stale = true }
  }, [type])
  const data = live || PLACEHOLDER_BENCHMARK[type]
  const rows = [['Linear Scan', 'linear'], ['B-Tree', 'btree']].map(([name, k]) => ({ name, ...data[k] }))
  return <div className="space-y-5"><h1 className="text-3xl font-bold">Linear Scan vs B-Tree</h1>
    <div className="max-w-xs"><Field label="Query type" value={type} onChange={(e) => setType(e.target.value)} options={Object.keys(PLACEHOLDER_BENCHMARK)} /></div>
    {error && <Notice>{error}</Notice>}
    {!live && <Notice>Placeholder values, not measurements. Connect the backend to show real benchmarks.</Notice>}
    <div className="grid gap-5 md:grid-cols-2">{[['ms', 'Execution time (ms)'], ['comparisons', 'Number of comparisons']].map(([k, title]) =>
      <section key={k} className="card"><h2 className="mb-3 text-lg">{title}{!live && ' — placeholder'}</h2>
        <ResponsiveContainer width="100%" height={240}><BarChart data={rows}><XAxis dataKey="name" stroke="#786653" /><YAxis stroke="#786653" /><Tooltip cursor={false} contentStyle={{ background: '#FAF7F0', borderColor: '#D8C7AD' }} /><Bar dataKey={k} name={title} radius={[6, 6, 0, 0]}><Cell fill="#C4A783" /><Cell fill="#65452F" /></Bar></BarChart></ResponsiveContainer>
      </section>)}</div>
    <section className="card"><Table columns={[['name', 'Algorithm'], ['ms', live ? 'Time (ms)' : 'Time (ms, placeholder)'], ['comparisons', live ? 'Comparisons' : 'Comparisons (placeholder)']]} rows={rows} /></section>
  </div>
}
