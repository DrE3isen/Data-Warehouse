export const $ = (selector, root = document) => root.querySelector(selector)
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const moving = () => !reduced.matches

export const notice = (html) => `<p role="status" class="rounded-lg border border-secondary/40 bg-caramel/10 p-3 text-sm text-primary">${html}</p>`

export function field(label, name, { options, empty = 'Any', value = '', ...attrs } = {}) {
  const extra = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')
  const control = options
    ? `<select class="input mt-1" name="${name}" ${extra}>${options.map((o) => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(o || empty)}</option>`).join('')}</select>`
    : `<input class="input mt-1" name="${name}" value="${esc(value)}" ${extra}>`
  return `<label class="block text-sm font-medium">${label}${control}</label>`
}

export const table = (columns, rows) => `<div class="overflow-x-auto"><table class="w-full whitespace-nowrap text-left text-sm"><thead class="bg-surface text-ink"><tr>${columns.map(([, l]) => `<th class="p-3 font-medium">${l}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="border-t border-edge hover:bg-caramel/5">${columns.map(([k]) => `<td class="p-3">${esc(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`

export const COLUMNS = [['id', 'ID'], ['name', 'Name'], ['department', 'Department'], ['nationality', 'Nationality'], ['gender', 'Gender'], ['hireDate', 'Hire date'], ['salary', 'Salary (JOD)'], ['score', 'Score']]

/* ---------- animations (replace Framer Motion) ---------- */
export function enter(el, { y = 0, scale = 1, duration = 350, delay = 0 } = {}) {
  const from = { opacity: 0 }, to = { opacity: 1 }
  if (moving()) Object.assign(from, { translate: `0 ${y}px`, scale }), Object.assign(to, { translate: '0 0', scale: 1 })
  el.animate([from, to], { duration, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })
}
export function hoverLift(el, y) {
  let animation
  const move = (to) => {
    if (!moving()) return
    const next = el.animate({ translate: `0 ${to}px` }, { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' })
    animation?.cancel(); animation = next
  }
  el.addEventListener('mouseenter', () => move(y))
  el.addEventListener('mouseleave', () => move(0))
}
export const loop = (el, frames, duration, delay = 0, easing = 'ease-in-out') => el.animate(frames, { duration, delay, easing, iterations: Infinity, fill: 'backwards' })
