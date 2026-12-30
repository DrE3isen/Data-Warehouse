import { PLACEHOLDER_BENCHMARK } from '../data.js'
import { api } from '../api.js'
import { $, $$, esc, notice, field, table, moving } from '../ui.js'

/** Small SVG bar chart that replaces the Recharts BarChart. */
function barChart(box, rows, key, title) {
  const width = box.clientWidth, height = 240, left = 75, top = 5, bottom = 205, right = width - 5
  const values = rows.map((r) => Number(r[key]) || 0)
  const raw = (Math.max(...values) || 1) / 4, digits = Math.floor(Math.log10(raw)) + 1
  const unit = digits === 1 ? 0.1 : 0.05 // same tick rounding as the old chart library
  const step = Math.ceil(raw / 10 ** digits / unit - 1e-9) * unit * 10 ** digits
  const y = (v) => bottom - (v / (step * 4)) * (bottom - top), band = (right - left) / rows.length
  const text = (x, yy, anchor, s) => `<text x="${x}" y="${yy}" text-anchor="${anchor}" fill="#786653">${s}</text>`
  let svg = `<path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="#786653"/>`
  for (let i = 0; i <= 4; i++) svg += `<path d="M${left - 6} ${y(step * i)}H${left}" stroke="#786653"/>` + text(left - 8, y(step * i) + 5, 'end', +(step * i).toPrecision(6))
  rows.forEach((r, i) => {
    const x = left + band * i + band * 0.1, w = band * 0.8, h = bottom - y(values[i]), c = Math.min(6, h, w / 2), mid = left + band * (i + 0.5)
    svg += `<path data-bar d="M${x} ${bottom}v${-(h - c)}q0 ${-c} ${c} ${-c}h${w - 2 * c}q${c} 0 ${c} ${c}v${h - c}z" fill="${['#C4A783', '#65452F'][i]}"/>`
    svg += `<path d="M${mid} ${bottom}v6" stroke="#786653"/>` + text(mid, bottom + 23, 'middle', r.name)
  })
  box.innerHTML = `<svg width="${width}" height="${height}">${svg}</svg><div hidden style="position:absolute;pointer-events:none;background:#FAF7F0;border:1px solid #D8C7AD;padding:10px;white-space:nowrap"></div>`
  const tip = box.lastElementChild
  box.onmousemove = (e) => {
    const bounds = box.getBoundingClientRect(), x = e.clientX - bounds.left, i = Math.floor((x - left) / band)
    tip.hidden = !rows[i]
    if (tip.hidden) return
    tip.innerHTML = `<p>${rows[i].name}</p><p style="color:#65452F;padding-top:4px">${title} : ${rows[i][key]}</p>`
    tip.style.left = `${Math.min(x + 10, width - tip.offsetWidth)}px`
    tip.style.top = `${e.clientY - bounds.top + 10}px`
  }
  box.onmouseleave = () => { tip.hidden = true }
}
const grow = (box) => moving() && $$('[data-bar]', box).forEach((bar) => {
  bar.style.transformBox = 'fill-box'; bar.style.transformOrigin = 'bottom'
  bar.animate({ transform: ['scaleY(0)', 'scaleY(1)'] }, { duration: 1500, easing: 'ease' })
})

export function compare(main) {
  let type = 'exact', version = 0, charts = []
  main.innerHTML = `<div class="space-y-5"><h1 class="text-3xl font-bold">Linear Scan vs B-Tree</h1><form class="flex flex-wrap items-end gap-3"></form><div class="space-y-5"></div></div>`
  const form = $('form', main), out = form.nextElementSibling

  function drawForm() {
    const auto = { type: 'number', placeholder: 'automatic' }
    form.innerHTML = `${field('Query type', 'type', { options: Object.keys(PLACEHOLDER_BENCHMARK), value: type })}${type === 'exact' ? field('Employee ID', 'id', auto) : type === 'range' ? field('From ID', 'min', auto) + field('To ID', 'max', auto) : ''}<button class="btn">Run benchmark</button>`
    $('select', form).addEventListener('change', (e) => { type = e.target.value; drawForm(); run({}) })
  }

  function show(live, error, busy) {
    const data = live || PLACEHOLDER_BENCHMARK[type]
    const rows = [['Linear Scan', 'linear'], ['B-Tree', 'btree']].map(([name, k]) => ({ name, ...data[k], ms: live ? +data[k].ms.toFixed(5) : data[k].ms, minMs: data[k].minMs?.toFixed(5), maxMs: data[k].maxMs?.toFixed(5), comparisons: data[k].comparisons ?? '—', nodesVisited: data[k].nodesVisited ?? '—' }))
    const metrics = [['ms', 'Average time (ms)'], ['comparisons', 'Key comparisons']]
    const extra = type === 'multi' ? ' (Jordanian, M, HR; the B-Tree traverses every record)' : type === 'insert' ? ' (temporary keys in a copy; live data unchanged)' : ''
    out.innerHTML = `${error ? notice(esc(error)) : ''}${!live && !busy ? notice('Placeholder values, not measurements. Connect the backend to show real benchmarks.') : ''}${live ? `<p class="text-sm text-muted">Measured on the server: ${live.records} records, ${live.repetitions} repetitions, tree height ${live.height}, index build ${live.buildMs.toFixed(0)} ms (not included). Theory: linear ${live.complexity.linear}, B-Tree ${live.complexity.btree}. Query: ${esc(JSON.stringify(live.query))}${extra}</p>` : ''}${busy ? '' : `<div class="grid gap-5 md:grid-cols-2">${metrics.map(([k, title]) => `<section class="card"><h2 class="mb-3 text-lg">${title}${live ? '' : ' — placeholder'}</h2><div data-chart="${k}" style="position:relative;height:240px"></div></section>`).join('')}</div><section class="card">${table([['name', 'Algorithm'], ['ms', 'Avg ms'], ['minMs', 'Min ms'], ['maxMs', 'Max ms'], ['comparisons', 'Comparisons'], ['examined', 'Records / nodes'], ['nodesVisited', 'Node visits'], ['returned', 'Returned']], rows)}</section>`}`
    charts = busy ? [] : metrics.map(([k, title]) => {
      const box = $(`[data-chart="${k}"]`, out), draw = () => barChart(box, rows, k, title)
      draw(); grow(box)
      return draw
    })
  }

  async function run(values) {
    const mine = ++version, button = $('button', form)
    button.disabled = true; button.textContent = 'Measuring…'
    show(null, '', true)
    let live = null, error = ''
    try { live = await api.compare(type, Object.fromEntries(Object.entries(values).filter(([, v]) => v))) } catch (e) { error = e.message }
    if (mine !== version || !main.isConnected) return
    button.disabled = false; button.textContent = 'Run benchmark'
    show(live, error, false)
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const { type: _, ...values } = Object.fromEntries(new FormData(form))
    run(values)
  })
  const resize = () => main.isConnected ? charts.forEach((draw) => draw()) : removeEventListener('resize', resize)
  addEventListener('resize', resize)
  drawForm(); run({})
}
