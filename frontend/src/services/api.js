// Single integration point. Set VITE_API_URL to call the REST backend; without it every call returns null.
const BASE = import.meta.env.VITE_API_URL
async function request(path, body) {
  if (!BASE) return null
  const res = await fetch(BASE + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}
// Expected search response: { records: [], stats: { timeMs, comparisons, nodesVisited }, path: [] }
export const api = {
  search: (algo, op, params) => request(`/${algo}/${op}?${new URLSearchParams(params)}`),
  insert: (employee) => request('/employees', employee),
  tree: () => request('/tree'),
  compare: (type) => request(`/compare?type=${type}`),
}
