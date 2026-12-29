import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Menu, X, ArrowLeft, Home, Layers, BarChart3, Info, Database } from 'lucide-react'
import { ALGORITHMS, OPERATIONS, opTitle } from '../data/config'

export default function Layout() {
  const { pathname } = useLocation(), navigate = useNavigate(), [open, setOpen] = useState(false), [info, setInfo] = useState()
  const [, , urlAlgo, op] = pathname.split('/')
  const current = ALGORITHMS[urlAlgo] ? urlAlgo : null
  const algo = current || sessionStorage.getItem('algo')
  useEffect(() => { if (current) sessionStorage.setItem('algo', current); setOpen(false) }, [pathname])
  const item = (to, Icon, label) => <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 ${isActive ? 'bg-caramel/30 text-card shadow-inner' : 'hover:bg-card/10'}`}><Icon size={18} />{label}</NavLink>
  const crumbs = [['Algorithms', '/algorithms'], current && [ALGORITHMS[current].name, `/app/${current}`], OPERATIONS[op] && current && [opTitle(current, op), pathname], pathname === '/compare' && ['Performance comparison', '/compare']].filter(Boolean)
  const back = op ? `/app/${current}` : current || pathname === '/compare' ? '/algorithms' : '/'
  return <div className="min-h-screen lg:pl-64">
    <aside className={`fixed inset-y-0 left-0 z-30 w-64 overflow-y-auto border-r border-edge bg-primary p-4 text-surface transition-transform lg:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
      <div className="mb-6 flex justify-between"><Link to="/" className="flex items-center gap-2 font-display font-bold text-card"><Layers className="text-caramel" />B-Tree Indexing</Link><button className="lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X /></button></div>
      <nav className="space-y-1">{item('/', Home, 'Home')}{item('/algorithms', Layers, 'Algorithms')}{item('/compare', BarChart3, 'Compare performance')}
        {ALGORITHMS[algo] && <><p className="px-3 pb-1 pt-5 text-sm text-caramel">{ALGORITHMS[algo].name}</p>
          {item(`/app/${algo}`, ALGORITHMS[algo].icon, 'All operations')}
          {ALGORITHMS[algo].ops.map((o) => item(`/app/${algo}/${o}`, OPERATIONS[o].icon, opTitle(algo, o)))}</>}
        <p className="px-3 pb-1 pt-5 text-sm text-caramel">Quick Access</p>
        {[['About Project', Info], ['Dataset Info', Database]].map(([label, Icon]) => <button key={label} onClick={() => { setInfo(label); setOpen(false) }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-card/10"><Icon size={18} />{label}</button>)}
      </nav>
    </aside>
    {info && <div role="dialog" aria-modal="true" aria-label={info} className="fixed inset-0 z-40 grid place-items-center bg-ink/60 p-4" onKeyDown={(e) => e.key === 'Escape' && setInfo()}><div className="card w-full max-w-md">
      <h2 className="mb-2 text-xl">{info}</h2>
      <p>{info === 'About Project' ? 'A Data Warehouse course project at The Hashemite University comparing Linear Scan with B-Tree Indexing over employee records.' : 'Fields: Employee ID (search key), Name, Department, Nationality, Gender, Hire Date, Salary (JOD), Performance Score. The records shown in this app are sample data.'}</p>
      <button autoFocus className="btn mt-4" onClick={() => setInfo()}>Close</button></div></div>}
    {open && <div className="fixed inset-0 z-20 bg-ink/60 lg:hidden" onClick={() => setOpen(false)} />}
    <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-edge bg-bg/90 px-4 py-3 backdrop-blur">
      <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
      <button className="ghost !px-2" aria-label="Back" onClick={() => navigate(back)}><ArrowLeft size={18} /></button>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-sm">{crumbs.map(([l, to], i) => <span key={to}>{i > 0 && ' / '}<Link to={to} className="hover:text-primary">{l}</Link></span>)}</nav>
      <span className="hidden rounded-full border border-edge bg-card px-3 py-1 text-sm text-muted md:block">Data Warehouse Project</span>
      <Link to="/algorithms" className="ghost bg-card text-sm" title="Change algorithm">{ALGORITHMS[algo]?.name || 'Choose algorithm'}</Link>
    </header>
    <motion.main key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl p-4 sm:p-8"><Outlet /></motion.main>
  </div>
}
