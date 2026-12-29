"""Holds the records and the B-Tree. Algorithms come from btree.py / linear_scan.py."""
import threading, time
from .. import config
from btree import BTree
from linear_scan import linear_search, linear_range, multi_condition


class Probe(int):
    """An int that counts how often the original algorithms compare it."""
    count = 0

    def _counted(op):
        def method(self, other):
            self.count += 1
            return op(int(self), other)
        return method

    __lt__, __le__ = _counted(int.__lt__), _counted(int.__le__)
    __gt__, __ge__ = _counted(int.__gt__), _counted(int.__ge__)
    __eq__ = _counted(int.__eq__)
    __hash__ = int.__hash__


class TracingTree(BTree):
    def _range(self, node, low, high, results):
        self.trace.append(node)
        super()._range(node, low, high, results)


def timed(function):
    start = time.perf_counter()
    result = function()
    return result, (time.perf_counter() - start) * 1000


class Store:
    def __init__(self):
        self.lock = threading.RLock()

    def build(self, records, skipped=0, order=config.ORDER):
        self.records, self.skipped, self.inserted = records, skipped, 0
        self.tree = BTree(order)
        _, self.build_ms = timed(lambda: [self.tree.insert(r["Employee_ID"], r) for r in records])

    def height(self):
        node, height = self.tree.root, 1
        while not node.leaf:
            node, height = node.children[0], height + 1
        return height

    def all_from_tree(self):
        return self.tree.range_search(float("-inf"), float("inf"))

    def run(self, algo, op, id=None, low=None, high=None, conditions=None):
        """Time the plain algorithm, then repeat once with counting for the statistics."""
        path, note, comparisons = [], "", None
        examined = len(self.records)
        if op == "multi":
            if algo == "linear":
                found, ms = timed(lambda: multi_condition(self.records, conditions))
                method = "linear scan"
            else:
                found, ms = timed(lambda: multi_condition(self.all_from_tree(), conditions))
                method = "full B-Tree traversal + filter"
                note = "The B-Tree is keyed on Employee_ID only, so this is not an indexed lookup: every record is traversed and filtered."
        elif algo == "linear":
            method = "linear scan"
            if op == "exact":
                found, ms = timed(lambda: linear_search(self.records, id))
                probe = Probe(id)
                linear_search(self.records, probe)
                comparisons = probe.count
            else:
                found, ms = timed(lambda: linear_range(self.records, low, high))
                a, b = Probe(low), Probe(high)
                linear_range(self.records, a, b)
                comparisons = a.count + b.count
        elif op == "exact":
            method = "B-Tree search"
            (found, _), ms = timed(lambda: self.tree.search(id))
            probe = Probe(id)
            _, visited = self.tree.search(probe)
            comparisons, examined = probe.count, len(visited)
            path = [{"level": level, "keys": list(keys)} for level, keys in visited]
        else:
            method = "B-Tree in-order range traversal"
            found, ms = timed(lambda: self.tree.range_search(low, high))
            tracer = TracingTree.__new__(TracingTree)
            tracer.__dict__ = {**self.tree.__dict__, "trace": []}
            a, b = Probe(low), Probe(high)
            tracer.range_search(a, b)
            comparisons, examined = a.count + b.count, len(tracer.trace)
            path = [{"keys": list(n.keys), "leaf": n.leaf} for n in tracer.trace]
        return {"found": found, "ms": ms, "comparisons": comparisons, "examined": examined,
                "path": path, "method": method, "note": note}

    def insert(self, record):
        with self.lock:
            key = record["Employee_ID"]
            if self.tree.search(key)[0]:
                return False
            self.records.append(record)
            self.tree.insert(key, record)
            self.inserted += 1
            return True

    def view(self, node_id="0", depth=3, key=None):
        """A depth-limited slice of the real tree. Node id '0-2-1' = root, child 2, child 1."""
        path = []
        if key is not None:
            node, ids = self.tree.root, "0"
            while True:
                path.append(ids)
                i = sum(k < key for k in node.keys)
                if (i < len(node.keys) and node.keys[i] == key) or node.leaf:
                    break
                node, ids = node.children[i], f"{ids}-{i}"
            node_id = path[max(0, len(path) - depth)]
        parts = node_id.split("-")
        if parts[0] != "0":
            raise KeyError(node_id)
        node = self.tree.root
        for part in parts[1:]:
            i = int(part)
            if not 0 <= i < len(node.children):
                raise KeyError(node_id)
            node = node.children[i]

        def convert(node, ids, level, remaining):
            return {"id": ids, "keys": list(node.keys), "level": level, "leaf": node.leaf,
                    "type": "root" if ids == "0" else "leaf" if node.leaf else "internal",
                    "hasMore": remaining == 1 and not node.leaf,
                    "children": [] if remaining == 1 else [convert(c, f"{ids}-{i}", level + 1, remaining - 1) for i, c in enumerate(node.children)]}
        return {**convert(node, node_id, len(parts), depth), "height": self.height(), "order": self.tree.order, "path": path}


store = Store()
