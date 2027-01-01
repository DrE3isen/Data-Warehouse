import { opTitle, DEPARTMENTS, NATIONALITIES, SAMPLE_EMPLOYEES, SAMPLE_TREE } from '../data.js'
import { api } from '../api.js'
import { $, $$, esc, notice, field, table, COLUMNS } from '../ui.js'
import { drawTree } from '../tree.js'

export function workspace(main, algo, op, params) {
  main.innerHTML = `<div><h1 class="mb-6 text-3xl font-bold">${opTitle(algo, op)}</h1><div></div></div>`
  const view = main.firstElementChild.lastElementChild
  if (op === 'insert') insertView(view)
  else if (op === 'tree') treeView(view, params)
  else searchView(view, algo, op)
}

// Dropdown values come from the real dataset when the backend is connected.
async function loadOptions(root) {
  const stats = await api.stats().catch(() => null)
  if (!stats) return
  for (const name of ['department', 'nationality']) {
    const select = $(`select[name=${name}]`, root)
    if (!select) continue
    const value = select.value, empty = select.options[0].text
    select.innerHTML = [''].concat(Object.keys(stats[name]).sort()).map((o) => `<option value="${esc(o)}">${esc(o || empty)}</option>`).join('')
    select.value = value
  }
}

function searchView(view, algo, op) {
  const num = { type: 'number', min: 1, required: '' }
  const inputs = {
    exact: () => field('Employee ID', 'id', num),
    range: () => field('Minimum Employee ID', 'min', num) + field('Maximum Employee ID', 'max', num),
    multi: () => field('Nationality', 'nationality', { options: ['', ...NATIONALITIES] }) + field('Gender', 'gender', { options: ['', 'M', 'F'] }) + field('Department', 'department', { options: ['', ...DEPARTMENTS] }),
  }
  const label = op === 'range' ? 'Execute Search' : 'Search'
  view.innerHTML = `<div class="space-y-5"><form class="card grid items-end gap-4 sm:grid-cols-3">${inputs[op]()}<div class="flex flex-wrap gap-2 sm:col-span-3"><button class="btn">${label}</button><button type="button" class="ghost" data-example>Fill assignment example</button><button type="button" class="ghost" data-clear>Clear</button></div></form></div>`
  const wrap = view.firstElementChild, form = $('form', view), button = $('.btn', form)
  let result, error = '', version = 0

  function show() {
    while (form.nextSibling) form.nextSibling.remove()
    const sample = result === null
    const rows = sample ? SAMPLE_EMPLOYEES : result?.records || []
    const stats = [['Time (ms)', 'timeMs'], ['Comparisons', 'comparisons'], [algo === 'btree' ? 'Nodes visited' : 'Records examined', 'nodesVisited']]
    const formatStat = (key, value) => {
      if (value == null) return '—'
      const number = Number(value)
      if (!Number.isFinite(number)) return String(value)
      return key === 'timeMs' ? number.toFixed(7) : number.toLocaleString()
    }
    wrap.insertAdjacentHTML('beforeend', `${error ? notice(esc(error)) : ''}${sample ? notice('Backend not connected. The rows below are fixed sample data that show the layout. They are not the result of your search.') : ''}<section class="card execution-stats-card"><h2 class="mb-3 text-lg">Execution statistics</h2><dl class="execution-stats-grid">${stats.map(([l, k]) => `<div class="execution-stat"><dt class="execution-stat-label">${l}</dt><dd class="execution-stat-value">${esc(formatStat(k, result?.stats?.[k]))}</dd></div>`).join('')}</dl>${result?.path?.length ? `<ol class="mt-3 max-h-64 space-y-1 overflow-auto text-sm">${result.path.map((n, i) => `<li>Node ${i + 1}${n.level ? ` (level ${n.level})` : n.leaf ? ' (leaf)' : ''}: [${n.keys.join(', ')}]</li>`).join('')}</ol>` : ''}</section>`)
    if (result || sample) wrap.insertAdjacentHTML('beforeend',
      `<section class="card">${result ? `<p class="mb-3">Showing ${rows.length} of ${result.total} records</p>` : ''}${table(COLUMNS, rows)}</section>`)
  }
  const reset = () => { version++; result = undefined; error = ''; show() }
  const fill = (values) => { $$('input,select', form).forEach((el) => { el.value = values[el.name] || '' }); reset() }

  form.addEventListener('input', reset)
  const exampleButton = $('[data-example]', form)
  exampleButton.addEventListener('click', async () => {
    exampleButton.disabled = true
    try {
      const examples = await api.examples()
      if (!examples?.[op]) {
        error = 'Connect the backend to fill an example from the workbook.'
        show()
      } else {
        fill(examples[op])
      }
    } catch (err) {
      error = err.message
      show()
    } finally {
      exampleButton.disabled = false
    }
  })
  $('[data-clear]', form).addEventListener('click', () => fill({}))
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const values = Object.fromEntries([...new FormData(form)].filter(([, v]) => v))
    if (op === 'range' && +values.min > +values.max) { error = 'Minimum ID must not be greater than maximum ID.'; return show() }
    const mine = ++version
    button.disabled = true; button.textContent = 'Searching…'; error = ''; show()
    try { const data = await api.search(algo, op, values); if (mine === version) result = data }
    catch (err) { error = err.message }
    button.disabled = false; button.textContent = label
    show()
  })
  show()
  loadOptions(view)
}

function insertView(view) {
  const select = (label, name, options) => field(label, name, { options: ['', ...options], empty: 'Select…' })
  view.innerHTML = `<form novalidate class="card grid gap-4 sm:grid-cols-2">${field('Employee ID', 'id', { type: 'number' })}${field('Full name', 'name')}${select('Department', 'department', DEPARTMENTS)}${select('Nationality', 'nationality', NATIONALITIES)}${select('Gender', 'gender', ['M', 'F'])}${field('Hire date', 'hireDate', { type: 'date' })}${field('Salary (JOD)', 'salary', { type: 'number' })}${field('Performance score', 'score', { type: 'number', step: 'any' })}<div class="flex flex-wrap gap-2 sm:col-span-2"><button class="btn">Review record</button><button type="button" class="ghost" data-example>Fill assignment example</button></div></form>`
  const form = $('form', view)
  const values = () => Object.fromEntries(COLUMNS.map(([k]) => [k, form.elements.namedItem(k).value]))
  const clearMessage = () => $('[data-message]', form)?.remove()
  const showMessage = (message) => {
    clearMessage()
    form.insertAdjacentHTML('beforeend', `<div data-message class="sm:col-span-2">${notice(message)}</div>`)
  }

  form.addEventListener('input', clearMessage)
  const exampleButton = $('[data-example]', form)
  exampleButton.addEventListener('click', async () => {
    exampleButton.disabled = true
    clearMessage()
    try {
      const examples = await api.examples()
      if (!examples?.insert) {
        showMessage('Connect the backend to fill an example from the workbook.')
      } else {
        Object.entries(examples.insert).forEach(([k, v]) => { form.elements.namedItem(k).value = v })
      }
    } catch (err) {
      showMessage(esc(err.message))
    } finally {
      exampleButton.disabled = false
    }
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const v = values()
    const found = Object.fromEntries(Object.keys(v).filter((k) => !v[k].trim()).map((k) => [k, 'Required']))
    if (v.id && (!Number.isInteger(+v.id) || +v.id < 1)) found.id = 'Enter a positive whole number'
    if (v.salary && +v.salary <= 0) found.salary = 'Must be greater than 0'
    $$('[role=alert]', form).forEach((el) => el.remove())
    Object.entries(found).forEach(([k, text]) => form.elements.namedItem(k).parentElement.insertAdjacentHTML('beforeend', `<span role="alert" class="mt-1 block text-primary">${text}</span>`))
    if (!Object.keys(found).length) confirm(v)
  })

  function confirm(v) {
    form.insertAdjacentHTML('beforeend', `<div role="dialog" aria-modal="true" class="fixed inset-0 z-40 grid place-items-center bg-ink/60 p-4"><div class="card w-full max-w-md !bg-card"><h2 class="mb-3 text-xl">Insert this employee?</h2>${COLUMNS.map(([k, l]) => `<p class="flex justify-between gap-4"><span class="text-muted">${l}</span>${esc(v[k])}</p>`).join('')}<div class="mt-4 flex gap-2"><button type="button" class="btn" data-yes>Insert employee</button><button type="button" class="ghost" data-no>Cancel</button></div></div></div>`)
    const dialog = form.lastElementChild
    $('[data-no]', dialog).addEventListener('click', () => dialog.remove())
    $('[data-yes]', dialog).addEventListener('click', async (e) => {
      e.target.disabled = true
      let message
      try {
        const res = await api.insert(v)
        message = res ? `Employee ${res.employee.id} inserted into the B-Tree (kept in memory until the server restarts). <a class="underline" href="#/app/btree/tree?key=${res.employee.id}">View the updated tree</a>` : 'Backend not connected. The record passed validation but was not saved.'
      } catch (err) { message = esc(err.message) }
      dialog.remove(); clearMessage()
      form.insertAdjacentHTML('beforeend', `<div data-message class="sm:col-span-2">${notice(message)}</div>`)
    })
  }
  loadOptions(view)
}

function treeView(view, params) {
  view.innerHTML = `<div class="space-y-4"><div data-intro>${notice('Sample tree for demonstration. Connect the backend to see the real tree.')}</div><form class="flex flex-wrap items-end gap-2">${field('Find path to ID', 'key', { type: 'number', required: '', value: params.get('key') || '' })}<button class="btn">Show path</button><button type="button" class="ghost" data-root>Go to root</button><button type="button" class="ghost hidden" data-open>Open this subtree</button></form><div data-error></div><p class="text-sm" data-path hidden></p><div class="card overflow-x-auto" data-canvas></div><p class="card" data-node></p></div>`
  const form = $('form', view), open = $('[data-open]', view), text = $('[data-node]', view)
  let update, selected, path = [], step = 0, timer

  function show(tree) {
    selected = undefined; open.classList.add('hidden')
    text.textContent = 'Select a node to inspect it or open its subtree.'
    update = drawTree($('[data-canvas]', view), tree, (node) => {
      selected = node
      open.classList.toggle('hidden', !node.data.hasMore)
      text.textContent = `${node.id === '0' ? 'Root' : node.leaf && !node.data.hasMore ? 'Leaf' : 'Internal'} node with keys ${node.keys.join(', ')}`
      update(path.slice(0, step), node.id)
    })
  }
  function animate() {
    clearTimeout(timer)
    update(path.slice(0, step), selected?.id)
    if (step < path.length && view.isConnected) timer = setTimeout(() => { step++; animate() }, 500)
  }
  async function load(query) {
    $('[data-error]', view).innerHTML = ''
    try {
      const tree = await api.tree(query)
      if (!tree) return
      path = tree.path; step = Math.max(0, path.length - 3)
      $('[data-intro]', view).innerHTML = `<p class="text-muted">Real tree: order ${tree.order}, height ${tree.height}. Three levels are shown at a time.</p>`
      const info = $('[data-path]', view)
      info.hidden = !path.length
      info.textContent = `The path to the searched ID has ${path.length} nodes from root to target.`
      show(tree); animate()
    } catch (e) { $('[data-error]', view).innerHTML = notice(esc(e.message)) }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); load({ key: form.elements.namedItem('key').value }) })
  $('[data-root]', view).addEventListener('click', () => load({}))
  open.addEventListener('click', () => load({ node: selected.id }))
  show(SAMPLE_TREE)
  load(params.get('key') ? { key: params.get('key') } : {})
}
