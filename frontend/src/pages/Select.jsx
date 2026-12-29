import { Link, Navigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, BarChart3, ArrowRight } from 'lucide-react'
import { ALGORITHMS, OPERATIONS, opTitle } from '../data/config'

const BOXES = [[180, 8, '50'], [85, 68, '20  35'], [275, 68, '70  90'], ...['10 15', '25 30', '40 45', '60 65', '80 85', '95 99'].map((k, i) => [28 + i * 61, 132, k])]
const LINKS = [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8]]

function HeroTree() {
  return <svg viewBox="0 0 370 166" className="w-full max-w-md justify-self-end" role="img" aria-label="Three-level B-tree">
    {LINKS.map(([p, c]) => <motion.line key={c} x1={BOXES[p][0]} y1={BOXES[p][1] + 28} x2={BOXES[c][0]} y2={BOXES[c][1]} className="stroke-secondary" strokeWidth="2" strokeDasharray="6 5" animate={{ strokeDashoffset: [22, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }} />)}
    {BOXES.map(([x, y, k], i) => <g key={k}><rect x={x - 27} y={y} width="54" height="28" rx="6" className={`stroke-primary ${i === 0 ? 'fill-primary' : i < 3 ? 'fill-secondary' : 'fill-card'}`} /><text x={x} y={y + 19} textAnchor="middle" fontSize="12" fontWeight="600" className={i < 3 ? 'fill-card' : 'fill-ink'} xmlSpace="preserve">{k}</text></g>)}
  </svg>
}

const Records = () => <div aria-hidden className="relative w-24 space-y-1.5">
  {[0, 1, 2, 3, 4].map((i) => <motion.div key={i} className="h-3.5 rounded bg-secondary" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.5, delay: i * 0.4, repeat: Infinity }} />)}
</div>
const MiniTree = () => <svg aria-hidden viewBox="0 0 100 80" className="w-28">
  <path d="M50 18L25 40M50 18L75 40M25 52L12 66M25 52L38 66M75 52L62 66M75 52L88 66" className="stroke-secondary" strokeWidth="2" />
  {[[38, 4, 24], [14, 38, 22], [64, 38, 22], [3, 64, 18], [29, 64, 18], [53, 64, 18], [79, 64, 18]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height="14" rx="3" className={['fill-primary', 'fill-secondary', 'fill-secondary'][i] || 'fill-caramel'} />)}
</svg>

export function Algorithms() {
  return <>
    <section className="grid items-center gap-6 lg:grid-cols-2">
      <div><h1 className="text-4xl font-bold leading-tight">Choose a <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Search Algorithm</span></h1>
        <p className="mt-3 text-muted">Explore and compare two powerful searching approaches: Linear Scan and B-Tree Indexing. Select an algorithm to get started with interactive operations, visualization, and performance analysis.</p></div>
      <HeroTree />
    </section>
    <div className="mt-8 grid gap-5 md:grid-cols-2">{Object.entries(ALGORITHMS).map(([key, a]) => { const tree = key === 'btree'; return (
      <motion.article key={key} whileHover={{ y: -6 }} className={`card flex flex-col !p-6 transition-shadow hover:shadow-xl ${tree ? 'border-secondary bg-gradient-to-br from-card to-surface' : 'bg-gradient-to-br from-card to-caramel/25'}`}>
        <div className="flex items-center justify-between">
          <span className={`grid h-14 w-14 place-items-center rounded-xl text-card shadow-inner ${tree ? 'bg-primary' : 'bg-secondary'}`}><a.icon size={28} /></span>
          {tree ? <MiniTree /> : <Records />}
        </div>
        <h2 className="mt-3 text-2xl">{a.name}</h2><p className="mt-2 text-muted">{a.text}</p>
        <ul className="my-5 flex-1 space-y-2">{a.points.map((p) => <li key={p} className="flex items-center gap-2"><Check size={16} className={`rounded-full p-0.5 text-card ${tree ? 'bg-primary' : 'bg-secondary'}`} />{p}</li>)}</ul>
        <Link to={`/app/${key}`} className={`btn w-full ${tree ? '' : '!bg-secondary hover:!bg-primary'}`}>Select {a.name}<ArrowRight size={18} /></Link>
      </motion.article>) })}
    </div></>
}
export function Operations() {
  const { algo } = useParams()
  if (!ALGORITHMS[algo]) return <Navigate to="/algorithms" />
  return <><h1 className="mb-6 text-3xl font-bold">{ALGORITHMS[algo].name} operations</h1>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{ALGORITHMS[algo].ops.map((op) => { const O = OPERATIONS[op]; return (
      <motion.article key={op} whileHover={{ y: -4 }} className="card flex flex-col items-start hover:border-primary">
        <O.icon className={ALGORITHMS[algo].color} size={30} /><h2 className="mt-3 text-lg">{opTitle(algo, op)}</h2><p className="mb-4 mt-1 flex-1 text-sm">{O.text}</p>
        <Link className="btn" to={`/app/${algo}/${op}`}>Open {opTitle(algo, op)}</Link>
      </motion.article>) })}</div>
    <Link to="/compare" className="card mt-6 flex items-center gap-4 hover:border-primary"><BarChart3 className="text-primary" /><span><b>Performance comparison</b><br />Compare Linear Scan with B-Tree Indexing</span></Link></>
}
