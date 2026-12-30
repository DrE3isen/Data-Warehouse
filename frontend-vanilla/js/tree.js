import { enter } from './ui.js'

/** Draws a tree { keys, children } into a container. Returns update(path, selectedId). */
export function drawTree(container, tree, onSelect) {
  const nodes = [], edges = []
  let leaf = 0, depth = 0
  const walk = (node, id, level) => {
    depth = Math.max(depth, level)
    const kids = (node.children || []).map((c, i) => walk(c, c.id || `${id}-${i}`, level + 1))
    const x = kids.length ? (kids[0].x + kids.at(-1).x) / 2 : 100 + leaf++ * 200
    const p = { id, data: node, x, y: 30 + level * 100, level, keys: node.keys, leaf: !kids.length && !node.hasMore }
    nodes.push(p); kids.forEach((k) => edges.push([p, k])); return p
  }
  walk(tree, tree.id || '0', 0)
  const w = leaf * 200
  const lines = edges.map(([a, b]) => `<line data-to="${b.id}" x1="${a.x}" y1="${a.y + 18}" x2="${b.x}" y2="${b.y - 18}"/>`).join('')
  const boxes = nodes.map((n) => {
    const width = n.keys.length * 60 + 8
    return `<g data-id="${n.id}" ${onSelect ? 'tabindex="0" class="cursor-pointer"' : ''}><rect x="${n.x - width / 2}" y="${n.y - 18}" width="${width}" height="36" rx="${n.id === '0' ? 18 : 6}"/>${n.keys.map((k, i) => `<text x="${n.x - width / 2 + 34 + i * 60}" y="${n.y + 5}" text-anchor="middle" font-size="14">${k}</text>`).join('')}</g>`
  }).join('')
  container.innerHTML = `<svg viewBox="0 0 ${w} ${depth * 100 + 60}" class="w-full" style="min-width:${onSelect ? w * 0.8 : 0}px">${lines}${boxes}</svg>`
  const find = (id) => container.querySelector(`[data-id="${id}"]`)

  function update(path = [], selected) {
    const on = (id) => path.includes(id)
    container.querySelectorAll('line').forEach((l) => {
      l.setAttribute('class', on(l.dataset.to) ? 'stroke-primary' : 'stroke-caramel')
      l.setAttribute('stroke-width', on(l.dataset.to) ? 3 : 1.5)
    })
    for (const n of nodes) {
      const g = find(n.id), rect = g.querySelector('rect')
      rect.setAttribute('class', `${on(n.id) ? 'fill-caramel' : ['fill-primary', 'fill-secondary'][n.level] || 'fill-surface'} ${on(n.id) || selected === n.id ? 'stroke-ink' : 'stroke-primary'}`)
      rect.setAttribute('stroke-width', selected === n.id ? 4 : 1.5)
      g.querySelectorAll('text').forEach((t) => t.setAttribute('class', n.level < 2 && !on(n.id) ? 'fill-card' : 'fill-ink'))
    }
  }
  for (const n of nodes) {
    const g = find(n.id)
    enter(g)
    if (!onSelect) continue
    g.addEventListener('click', () => onSelect(n))
    g.addEventListener('keydown', (e) => e.key === 'Enter' && onSelect(n))
  }
  update()
  return update
}
