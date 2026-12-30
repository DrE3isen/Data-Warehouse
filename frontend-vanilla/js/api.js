// Single integration point. Set API_URL in config.js to call the REST backend; without it every call returns null.
import { API_URL as BASE } from './config.js'
async function request(path, body) {
  if (!BASE) return null
  const res = await fetch(BASE + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!res.ok) {
    const { detail } = await res.json().catch(() => ({}))
    throw new Error(Array.isArray(detail) ? detail.map((d) => `${d.loc.at(-1)}: ${d.msg}`).join('; ') : detail || `Request failed (${res.status})`)
  }
  return res.json()
}
// Expected search response: { records: [], stats: { timeMs, comparisons, nodesVisited }, path: [] }
export const api = {
  search: (algo, op, params) => request(`/${algo}/${op}?${new URLSearchParams(params)}`),
  insert: (employee) => request('/employees', employee),
  tree: (params = {}) => request(`/tree?${new URLSearchParams(params)}`),
  stats: () => request('/dataset/stats'),
  info: () => request('/dataset/info'),
  examples: () => request('/dataset/examples'),
  compare: (type, params = {}) => request(`/compare?${new URLSearchParams({ type, ...params })}`),
}
