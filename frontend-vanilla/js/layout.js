import { ALGORITHMS, OPERATIONS, opTitle } from './data.js'
import { icon } from './icons.js'
import { api } from './api.js'
import { $, $$, esc } from './ui.js'

const INFO = {
  'About Project': 'A Data Warehouse course project at The Hashemite University comparing Linear Scan with B-Tree Indexing over employee records.',
  'Dataset Info': 'Fields: Employee ID (search key), Name, Department, Nationality, Gender, Hire Date, Salary (JOD), Performance Score. With the backend connected, records come from the Excel workbook.',
}

/** Sidebar + top bar. Built once, then updated on each route so the mobile drawer can animate. */
export function createLayout(root) {
  root.innerHTML = `<div class="min-h-screen lg:pl-64"><aside class="fixed inset-y-0 left-0 z-30 w-64 overflow-y-auto border-r border-edge bg-primary p-4 text-surface transition-transform lg:translate-x-0 -translate-x-full"><div class="mb-6 flex justify-between"><a href="#/" class="flex items-center gap-2 font-display font-bold text-card">${icon('Layers', 24, 'text-caramel')}B-Tree Indexing</a><button class="lg:hidden" aria-label="Close menu" data-close>${icon('X')}</button></div><nav class="space-y-1" data-nav></nav></aside><div data-overlay></div><header class="sticky top-0 z-10 flex items-center gap-3 border-b border-edge bg-bg/90 px-4 py-3 backdrop-blur"><button class="lg:hidden" aria-label="Open menu" data-menu>${icon('Menu')}</button><button class="ghost !px-2" aria-label="Back" data-back>${icon('ArrowLeft', 18)}</button><nav aria-label="Breadcrumb" class="min-w-0 flex-1 truncate text-sm" data-crumbs></nav><span class="hidden rounded-full border border-edge bg-card px-3 py-1 text-sm text-muted md:block">Data Warehouse Project</span><a href="#/algorithms" class="ghost bg-card text-sm" title="Change algorithm" data-algo></a></header><div data-main></div></div>`
  const aside = $('aside', root), overlay = $('[data-overlay]', root)
  let back = '/'

  const drawer = (open) => {
    aside.classList.toggle('-translate-x-full', !open)
    overlay.className = open ? 'fixed inset-0 z-20 bg-ink/60 lg:hidden' : ''
  }
  function dialog(title) {
    drawer(false)
    root.firstElementChild.insertAdjacentHTML('beforeend', `<div role="dialog" aria-modal="true" aria-label="${title}" class="fixed inset-0 z-40 grid place-items-center bg-ink/60 p-4"><div class="card w-full max-w-md"><h2 class="mb-2 text-xl">${title}</h2><div data-info-content>${title === 'Dataset Info' ? '<p role="status">Loading dataset details...</p>' : `<p>${INFO[title]}</p>`}</div><button class="btn mt-4">Close</button></div></div>`)
    const box = root.firstElementChild.lastElementChild
    $('button', box).addEventListener('click', () => box.remove())
    box.addEventListener('keydown', (e) => e.key === 'Escape' && box.remove())
    $('button', box).focus()
    if (title === 'Dataset Info') {
      const content = $('[data-info-content]', box)
      api.info().then((info) => {
        if (!content.isConnected) return
        if (!info) {
          content.innerHTML = `<p>${INFO[title]}</p><p role="status" class="mt-3">Backend is not connected; dataset details are unavailable.</p>`
          return
        }
        content.innerHTML = `<p>${INFO[title]}</p><dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm"><dt class="text-muted">File</dt><dd>${esc(info.file)}</dd><dt class="text-muted">Employees</dt><dd>${info.count.toLocaleString()}</dd><dt class="text-muted">Employee ID range</dt><dd>${info.minId}-${info.maxId}</dd><dt class="text-muted">B-Tree</dt><dd>Order ${info.order}, height ${info.height}</dd><dt class="text-muted">Skipped rows</dt><dd>${info.skippedRows}</dd><dt class="text-muted">Inserted this session</dt><dd>${info.insertedThisSession}</dd><dt class="text-muted">Index build</dt><dd>${Number(info.buildMs).toFixed(2)} ms</dd></dl>`
      }).catch((error) => {
        if (content.isConnected) content.innerHTML = `<p>${INFO[title]}</p><p role="alert" class="mt-3">Could not load dataset details: ${esc(error.message)}</p>`
      })
    }
  }
  $('[data-menu]', root).addEventListener('click', () => drawer(true))
  $('[data-close]', root).addEventListener('click', () => drawer(false))
  overlay.addEventListener('click', () => drawer(false))
  $('[data-back]', root).addEventListener('click', () => { location.hash = back })

  function update(path) {
    const [, , urlAlgo, op] = path.split('/')
    const current = ALGORITHMS[urlAlgo] ? urlAlgo : null
    const algo = current || sessionStorage.getItem('algo')
    if (current) sessionStorage.setItem('algo', current)
    drawer(false)
    const item = (to, name, label) => `<a href="#${to}" ${path === to ? 'aria-current="page"' : ''} class="flex items-center gap-3 rounded-lg px-3 py-2 ${path === to ? 'bg-caramel/30 text-card shadow-inner' : 'hover:bg-card/10'}">${icon(name, 18)}${label}</a>`
    const heading = (text) => `<p class="px-3 pb-1 pt-5 text-sm text-caramel">${text}</p>`
    const a = ALGORITHMS[algo]
    $('[data-nav]', root).innerHTML = item('/', 'Home', 'Home') + item('/algorithms', 'Layers', 'Algorithms') + item('/compare', 'BarChart3', 'Compare performance')
      + (a ? heading(a.name) + item(`/app/${algo}`, a.icon, 'All operations') + a.ops.map((o) => item(`/app/${algo}/${o}`, OPERATIONS[o].icon, opTitle(algo, o))).join('') : '')
      + heading('Quick Access')
      + [['About Project', 'Info'], ['Dataset Info', 'Database']].map(([label, name]) => `<button data-info="${label}" class="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-card/10">${icon(name, 18)}${label}</button>`).join('')
    $$('[data-info]', root).forEach((b) => b.addEventListener('click', () => dialog(b.dataset.info)))
    const crumbs = [['Algorithms', '/algorithms'], current && [ALGORITHMS[current].name, `/app/${current}`], OPERATIONS[op] && current && [opTitle(current, op), path], path === '/compare' && ['Performance comparison', '/compare']].filter(Boolean)
    $('[data-crumbs]', root).innerHTML = crumbs.map(([l, to], i) => `<span>${i > 0 ? ' / ' : ''}<a href="#${to}" class="hover:text-primary">${l}</a></span>`).join('')
    back = op ? `/app/${current}` : current || path === '/compare' ? '/algorithms' : '/'
    $('[data-algo]', root).textContent = a?.name || 'Choose algorithm'
  }
  // A fresh <main> per page stops listeners and late responses from the previous one.
  function newMain() {
    const main = document.createElement('main')
    main.className = 'mx-auto max-w-6xl p-4 sm:p-8'
    $('[data-main]', root).replaceChildren(main)
    return main
  }
  return { update, newMain }
}
