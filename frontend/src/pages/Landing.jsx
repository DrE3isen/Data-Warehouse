import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
const primary = 'rounded-lg bg-[#65452F] font-semibold text-card transition hover:bg-[#30251D]'
const secondary = 'rounded-lg bg-[#E5D6BF] font-semibold text-[#30251D] transition hover:bg-[#C4A783]'
const ink = { stroke: '#30251D', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' }

const Float = ({ delay, children }) => (
  <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1, y: [0, -7, 0] }}
    transition={{ delay, y: { duration: 4 + delay * 3, repeat: Infinity } }}>{children}</motion.g>
)
const Face = ({ x, y }) => <path {...ink} fill="none" d={`M${x - 18} ${y - 14}q8 -8 16 0 M${x + 8} ${y - 14}q8 -8 16 0 M${x - 9} ${y - 5}v3 M${x + 15} ${y - 5}v3 M${x + 4} ${y - 4}l-6 22h10 M${x - 10} ${y + 30}q12 8 24 -1`} />

// Original hand-drawn artwork: a B-tree node character surrounded by search helpers.
function Art() {
  return <svg viewBox="0 0 440 370" className="mx-auto w-full max-w-[460px]" role="img" aria-label="A friendly B-tree node connected to its child nodes">
    <defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#E5D6BF" /><circle cx="3" cy="3" r="1.4" fill="#786653" /></pattern></defs>
    <path {...ink} fill="none" d="M150 205Q95 225 85 268 M220 215V280 M290 205Q345 225 355 268" />
    <rect {...ink} x="100" y="85" width="240" height="135" rx="34" fill="url(#dots)" />
    <path {...ink} d="M180 85v135 M260 85v135" fill="none" />
    <rect x="189" y="105" width="62" height="90" rx="18" fill="#FAF7F0" /><Face x={217} y={140} />
    <g fontSize="26" fontWeight="800" textAnchor="middle" fill="#30251D"><text x="140" y="163">107</text><text x="300" y="163">115</text></g>
    <path {...ink} fill="#B08D57" d="M175 85q3 -48 45 -48t45 48z M162 85h116" />
    <Float delay={0.2}><circle cx="70" cy="70" r="52" fill="#96734F" /><g {...ink} fill="#FAF7F0"><circle cx="63" cy="63" r="23" /><path d="M80 80l20 20" /></g></Float>
    <Float delay={0.35}><circle {...ink} cx="375" cy="70" r="48" fill="#FAF7F0" /><Face x={372} y={68} /></Float>
    <Float delay={0.5}><circle {...ink} cx="85" cy="310" r="46" fill="#FAF7F0" /><Face x={82} y={307} /></Float>
    <Float delay={0.3}><rect {...ink} x="180" y="280" width="80" height="55" rx="12" fill="#FAF7F0" /><path {...ink} d="M207 280v55 M234 280v55" /></Float>
    <Float delay={0.45}><circle cx="355" cy="310" r="52" fill="#C4A783" /><rect {...ink} x="330" y="286" width="48" height="48" rx="4" fill="#FAF7F0" /><path {...ink} fill="none" d="M340 310l11 11 29 -36" /></Float>
  </svg>
}

const FEATURES = [
  ['Search', 'Look up one employee ID, a range of IDs, or several conditions.', '/algorithms'],
  ['Insert', 'Add a record through a validated form.', '/app/btree/insert'],
  ['Visualize', 'See how keys and nodes connect in a B-Tree.', '/app/btree/tree'],
  ['Compare', 'Put Linear Scan and B-Tree Indexing side by side.', '/compare'],
]

export default function Landing() {
  return <div className="min-h-screen bg-[#F3EBDD] font-['Inter',system-ui,sans-serif] text-[#30251D] [&_h1]:text-[#30251D] [&_h2]:text-[#30251D] [&_h3]:text-[#30251D]">
    <div className="bg-[#E5D6BF] px-4 py-2 text-center text-sm text-muted">A Data Warehouse course project. <Link to="/compare" className="text-[#65452F] hover:underline">See the comparison →</Link></div>
    <header className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-5 py-4">
      <span className="flex items-center gap-2 font-bold"><span className="grid h-8 w-8 place-items-center rounded-md border-[3px] border-[#30251D] bg-card font-extrabold">B</span>B-Tree Indexing</span>
      <nav className="order-last flex w-full justify-center gap-6 text-sm font-medium md:order-none md:w-auto">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Home</button>
        <button onClick={() => go('about')}>About</button>
        <Link to="/algorithms">Algorithms</Link>
        <button onClick={() => go('features')}>Features</button>
      </nav>
      <Link to="/algorithms" className={`${primary} px-4 py-2 text-sm`}>Get Started</Link>
    </header>

    <main className="mx-auto grid max-w-[1000px] items-center gap-8 px-5 py-10 md:grid-cols-2 lg:py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <h1 className="font-['Inter'] text-5xl font-extrabold leading-[1] tracking-[-0.04em] lg:text-6xl">Discover a Smarter Way to Search Data</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted lg:text-xl">Explore the power of database indexing through interactive search algorithms, B-Tree visualization, and performance analysis.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/algorithms" className={`${primary} px-5 py-3`}>Explore the System</Link>
          <button onClick={() => go('about')} className={`${secondary} px-5 py-3`}>Learn More</button>
        </div>
      </motion.div>
      <Art />
    </main>

    <section className="mx-auto max-w-[1000px] px-5 pb-12 text-center">
      <p className="text-sm">Operations you can explore</p>
      <div className="mt-5 grid grid-cols-2 gap-5 text-xl font-extrabold tracking-tight md:grid-cols-4 md:text-2xl">
        {['Exact lookup', 'Range scan', 'Multi-condition', 'Insertion'].map((t) => <span key={t}>{t}</span>)}
      </div>
    </section>

    <section id="about" className="border-t border-[#D8C7AD] bg-card px-5 py-16">
      <div className="mx-auto max-w-[1000px]">
        <h2 className="font-['Inter'] text-3xl font-extrabold tracking-tight">Two ways to find a record</h2>
        <div className="mt-6 grid gap-6 text-lg text-muted md:grid-cols-2">
          <p><b className="text-[#30251D]">Linear Scan</b> reads records one after another. It needs no index, but its work grows with the size of the table.</p>
          <p><b className="text-[#30251D]">B-Tree Indexing</b> follows sorted keys from the root toward a leaf, skipping the branches that cannot hold the value.</p>
        </div>
      </div>
    </section>

    <section id="features" className="px-5 py-16">
      <div className="mx-auto grid max-w-[1000px] gap-4 sm:grid-cols-2">
        {FEATURES.map(([title, text, to]) => <Link key={title} to={to} className="rounded-xl border border-[#D8C7AD] bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg">
          <h3 className="font-['Inter'] text-xl font-bold">{title}</h3><p className="mt-2 text-muted">{text}</p>
        </Link>)}
      </div>
    </section>
  </div>
}
