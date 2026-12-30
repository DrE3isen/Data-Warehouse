import { ALGORITHMS, OPERATIONS, opTitle } from '../data.js'
import { icon } from '../icons.js'
import { $$, hoverLift, loop, moving } from '../ui.js'

const BOXES = [[180, 8, '50'], [85, 68, '20  35'], [275, 68, '70  90'], ...['10 15', '25 30', '40 45', '60 65', '80 85', '95 99'].map((k, i) => [28 + i * 61, 132, k])]
const LINKS = [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8]]

const heroTree = () => `<svg viewBox="0 0 370 166" class="w-full max-w-md justify-self-end" role="img" aria-label="Three-level B-tree">${LINKS.map(([p, c]) => `<line data-flow x1="${BOXES[p][0]}" y1="${BOXES[p][1] + 28}" x2="${BOXES[c][0]}" y2="${BOXES[c][1]}" class="stroke-secondary" stroke-width="2" stroke-dasharray="6 5"/>`).join('')}${BOXES.map(([x, y, k], i) => `<g><rect x="${x - 27}" y="${y}" width="54" height="28" rx="6" class="stroke-primary ${i === 0 ? 'fill-primary' : i < 3 ? 'fill-secondary' : 'fill-card'}"/><text x="${x}" y="${y + 19}" text-anchor="middle" font-size="12" font-weight="600" class="${i < 3 ? 'fill-card' : 'fill-ink'}" xml:space="preserve">${k}</text></g>`).join('')}</svg>`

const records = () => `<div aria-hidden="true" class="relative w-24 space-y-1.5">${'<div data-pulse class="h-3.5 rounded bg-secondary"></div>'.repeat(5)}</div>`

const miniTree = () => `<svg aria-hidden="true" viewBox="0 0 100 80" class="w-28"><path d="M50 18L25 40M50 18L75 40M25 52L12 66M25 52L38 66M75 52L62 66M75 52L88 66" class="stroke-secondary" stroke-width="2"/>${[[38, 4, 24], [14, 38, 22], [64, 38, 22], [3, 64, 18], [29, 64, 18], [53, 64, 18], [79, 64, 18]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="14" rx="3" class="${['fill-primary', 'fill-secondary', 'fill-secondary'][i] || 'fill-caramel'}"/>`).join('')}</svg>`

function card([key, a]) {
  const tree = key === 'btree', tone = tree ? 'bg-primary' : 'bg-secondary'
  return `<article data-lift="-6" class="card flex flex-col !p-6 transition-shadow hover:shadow-xl ${tree ? 'border-secondary bg-gradient-to-br from-card to-surface' : 'bg-gradient-to-br from-card to-caramel/25'}"><div class="flex items-center justify-between"><span class="grid h-14 w-14 place-items-center rounded-xl text-card shadow-inner ${tone}">${icon(a.icon, 28)}</span>${tree ? miniTree() : records()}</div><h2 class="mt-3 text-2xl">${a.name}</h2><p class="mt-2 text-muted">${a.text}</p><ul class="my-5 flex-1 space-y-2">${a.points.map((p) => `<li class="flex items-center gap-2">${icon('Check', 16, `rounded-full p-0.5 text-card ${tone}`)}${p}</li>`).join('')}</ul><a href="#/app/${key}" class="btn w-full ${tree ? '' : '!bg-secondary hover:!bg-primary'}">Select ${a.name}${icon('ArrowRight', 18)}</a></article>`
}

export function algorithms(main) {
  main.innerHTML = `<section class="grid items-center gap-6 lg:grid-cols-2"><div><h1 class="text-4xl font-bold leading-tight">Choose a <span class="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Search Algorithm</span></h1><p class="mt-3 text-muted">Explore and compare two powerful searching approaches: Linear Scan and B-Tree Indexing. Select an algorithm to get started with interactive operations, visualization, and performance analysis.</p></div>${heroTree()}</section><div class="mt-8 grid gap-5 md:grid-cols-2">${Object.entries(ALGORITHMS).map(card).join('')}</div>`
  $$('[data-lift]', main).forEach((el) => hoverLift(el, +el.dataset.lift))
  if (moving()) $$('[data-flow]', main).forEach((l) => loop(l, { strokeDashoffset: [22, 0] }, 1400, 0, 'linear'))
  $$('[data-pulse]', main).forEach((d, i) => loop(d, { opacity: [0.3, 1, 0.3] }, 2500, i * 400))
}

export function operations(main, algo) {
  const a = ALGORITHMS[algo]
  main.innerHTML = `<h1 class="mb-6 text-3xl font-bold">${a.name} operations</h1><div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">${a.ops.map((op) => { const o = OPERATIONS[op]; return `<article data-lift="-4" class="card flex flex-col items-start hover:border-primary">${icon(o.icon, 30, a.color)}<h2 class="mt-3 text-lg">${opTitle(algo, op)}</h2><p class="mb-4 mt-1 flex-1 text-sm">${o.text}</p><a class="btn" href="#/app/${algo}/${op}">Open ${opTitle(algo, op)}</a></article>` }).join('')}</div><a href="#/compare" class="card mt-6 flex items-center gap-4 hover:border-primary">${icon('BarChart3', 24, 'text-primary')}<span><b>Performance comparison</b><br>Compare Linear Scan with B-Tree Indexing</span></a>`
  $$('[data-lift]', main).forEach((el) => hoverLift(el, +el.dataset.lift))
}
