import { Search, ArrowLeftRight, Filter, PlusCircle, Network, ScanLine } from 'lucide-react'
export const ALGORITHMS = {
  linear: { name: 'Linear Scan', icon: ScanLine, color: 'text-secondary', border: 'hover:border-secondary',
    text: 'Traditional sequential searching that examines records one by one until the required records are found.',
    points: ['Time grows as O(N)', 'No index to build or maintain', 'Works on unsorted records'],
    ops: ['exact', 'range', 'multi'] },
  btree: { name: 'B-Tree Indexing', icon: Network, color: 'text-primary', border: 'hover:border-primary',
    text: 'An indexed approach that uses a balanced tree to locate records efficiently.',
    points: ['O(log N) search and insertion', 'All leaves at the same depth', 'Keys kept in sorted order'],
    ops: ['exact', 'range', 'multi', 'insert', 'tree'] },
}
export const OPERATIONS = {
  exact: { icon: Search, title: 'Exact Search', btree: 'Exact Key Lookup', text: 'Find the employee with a given ID.' },
  range: { icon: ArrowLeftRight, title: 'Range Search', btree: 'Range Scan', text: 'Find IDs between two values, inclusive.' },
  multi: { icon: Filter, title: 'Multi-Condition Search', text: 'Combine nationality, gender and department.' },
  insert: { icon: PlusCircle, title: 'Dynamic Insertion', text: 'Add a new employee record.' },
  tree: { icon: Network, title: 'B-Tree Visualization', text: 'Explore nodes, keys and traversal paths.' },
}
export const opTitle = (algo, op) => (algo === 'btree' && OPERATIONS[op].btree) || OPERATIONS[op].title
