// SAMPLE DATA ONLY. Replace with backend responses; nothing here is a measured result.
export const DEPARTMENTS = ['HR', 'Engineering', 'Finance', 'Marketing', 'Sales']
export const NATIONALITIES = ['Jordanian', 'Egyptian', 'Palestinian', 'Syrian', 'Iraqi']
export const SAMPLE_EMPLOYEES = [
  { id: 101, name: 'Sample Employee A', department: 'HR', nationality: 'Jordanian', gender: 'M', hireDate: '2021-03-14', salary: 900, score: 4.2 },
  { id: 102, name: 'Sample Employee B', department: 'Finance', nationality: 'Egyptian', gender: 'F', hireDate: '2020-07-01', salary: 1100, score: 3.8 },
  { id: 103, name: 'Sample Employee C', department: 'Engineering', nationality: 'Jordanian', gender: 'F', hireDate: '2022-11-20', salary: 1250, score: 4.6 },
]
const n = (keys, children = []) => ({ keys, children })
export const SAMPLE_TREE = n([110], [
  n([104, 107], [n([101, 102, 103]), n([105, 106]), n([108, 109])]),
  n([113, 116], [n([111, 112]), n([114, 115]), n([117, 118, 119])]),
])
export const SAMPLE_PATH = ['0', '0-1', '0-1-1'] // node ids visited in the demo animation
export const PLACEHOLDER_BENCHMARK = {
  exact: { linear: { ms: 8, comparisons: 80 }, btree: { ms: 2, comparisons: 20 } },
  range: { linear: { ms: 9, comparisons: 90 }, btree: { ms: 4, comparisons: 35 } },
  multi: { linear: { ms: 10, comparisons: 100 }, btree: { ms: 9, comparisons: 95 } },
  insert: { linear: { ms: 1, comparisons: 5 }, btree: { ms: 3, comparisons: 25 } },
}
