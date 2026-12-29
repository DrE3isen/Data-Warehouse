import { motion } from 'framer-motion'
// Accepts any tree shaped { keys: number[], children: [] }, so backend data plugs in directly.
export default function TreeView({ tree, path = [], selected, onSelect }) {
  const nodes = [], edges = []
  let leaf = 0, depth = 0
  const walk = (node, id, level) => {
    depth = Math.max(depth, level)
    const kids = (node.children || []).map((c, i) => walk(c, `${id}-${i}`, level + 1))
    const x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : 70 + leaf++ * 140
    const p = { id, x, y: 30 + level * 100, level, keys: node.keys, leaf: !kids.length }
    nodes.push(p); kids.forEach((k) => edges.push([p, k])); return p
  }
  walk(tree, '0', 0)
  const w = leaf * 140, on = (id) => path.includes(id)
  return <svg viewBox={`0 0 ${w} ${depth * 100 + 60}`} className="w-full" style={{ minWidth: onSelect ? w * 0.8 : 0 }}>
    {edges.map(([a, b]) => <line key={b.id} x1={a.x} y1={a.y + 18} x2={b.x} y2={b.y - 18} className={on(b.id) ? 'stroke-primary' : 'stroke-caramel'} strokeWidth={on(b.id) ? 3 : 1.5} />)}
    {nodes.map((n) => {
      const width = n.keys.length * 40 + 8
      return <motion.g key={n.id} onClick={() => onSelect?.(n)} onKeyDown={(e) => e.key === 'Enter' && onSelect?.(n)} tabIndex={onSelect ? 0 : undefined} className={onSelect ? 'cursor-pointer' : ''} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <rect x={n.x - width / 2} y={n.y - 18} width={width} height="36" rx={n.id === '0' ? 18 : 6} className={`${on(n.id) ? 'fill-caramel' : ['fill-primary','fill-secondary'][n.level] || 'fill-surface'} ${on(n.id) || selected === n.id ? 'stroke-ink' : 'stroke-primary'}`} strokeWidth={selected === n.id ? 4 : 1.5} />
        {n.keys.map((k, i) => <text key={k} x={n.x - width / 2 + 24 + i * 40} y={n.y + 5} textAnchor="middle" className={n.level < 2 && !on(n.id) ? 'fill-card' : 'fill-ink'} fontSize="14">{k}</text>)}
      </motion.g>
    })}
  </svg>
}
