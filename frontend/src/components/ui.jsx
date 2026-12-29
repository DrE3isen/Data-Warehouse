export const Field = ({ label, error, options, empty = 'Any', ...props }) => (
  <label className="block text-sm font-medium">{label}
    {options ? <select className="input mt-1" {...props}>{options.map((o) => <option key={o} value={o}>{o || empty}</option>)}</select>
      : <input className="input mt-1" {...props} />}
    {error && <span role="alert" className="mt-1 block text-primary">{error}</span>}
  </label>
)
export const Notice = ({ children }) => <p role="status" className="rounded-lg border border-secondary/40 bg-caramel/10 p-3 text-sm text-primary">{children}</p>
export function Table({ columns, rows }) {
  return <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left text-sm">
    <thead className="bg-surface text-ink"><tr>{columns.map(([k, l]) => <th key={k} className="p-3 font-medium">{l}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-edge hover:bg-caramel/5">{columns.map(([k]) => <td key={k} className="p-3">{r[k]}</td>)}</tr>)}</tbody>
  </table></div>
}
export const EMPLOYEE_COLUMNS = [['id', 'ID'], ['name', 'Name'], ['department', 'Department'], ['nationality', 'Nationality'], ['gender', 'Gender'], ['hireDate', 'Hire date'], ['salary', 'Salary (JOD)'], ['score', 'Score']]
