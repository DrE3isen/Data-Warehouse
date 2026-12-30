// Hash router: the same URLs as the React version.
import { ALGORITHMS } from './data.js'
import { enter } from './ui.js'
import { createLayout } from './layout.js'
import { landing } from './pages/landing.js'
import { algorithms, operations } from './pages/select.js'
import { workspace } from './pages/workspace.js'
import { compare } from './pages/compare.js'

const root = document.getElementById('root')
let layout, lastPath

function render() {
  const [path, query = ''] = (location.hash.slice(1) || '/').split('?')
  const [, section, algo, op, extra] = path.split('/')
  const redirect = (to) => location.replace(`#${to}`)
  const valid = path === '/' || path === '/algorithms' || path === '/compare' || (section === 'app' && algo && !extra)
  if (!valid) return redirect('/')
  if (section === 'app' && (!ALGORITHMS[algo] || (op && !ALGORITHMS[algo].ops.includes(op)))) return redirect('/algorithms')
  if (path === lastPath) return
  lastPath = path

  if (path === '/') { layout = null; return landing(root) }
  layout ||= createLayout(root)
  layout.update(path)
  const main = layout.newMain()
  if (path === '/algorithms') algorithms(main)
  else if (path === '/compare') compare(main)
  else if (op) workspace(main, algo, op, new URLSearchParams(query))
  else operations(main, algo)
  enter(main, { y: 8 })
}

addEventListener('hashchange', render)
render()
