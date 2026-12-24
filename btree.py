from bisect import bisect_left


class Node:
    def __init__(self, leaf=True):
        self.keys = []       # Employee IDs (sorted)
        self.values = []     # values[i] = list of records having keys[i]
        self.children = []
        self.leaf = leaf


class BTree:
    def __init__(self, order=3):
        self.order = order          # max children
        self.max_keys = order - 1
        self.root = Node()

    # ---------- Insertion ----------
    def insert(self, key, record):
        self._insert(self.root, key, record)
        if len(self.root.keys) > self.max_keys:     # root overflow: tree grows
            new_root = Node(leaf=False)
            new_root.children.append(self.root)
            self._split(new_root, 0)
            self.root = new_root

    def _insert(self, node, key, record):
        i = bisect_left(node.keys, key)             # position of key in node
        if i < len(node.keys) and node.keys[i] == key:
            node.values[i].append(record)           # duplicate ID
        elif node.leaf:
            node.keys.insert(i, key)
            node.values.insert(i, [record])
        else:
            self._insert(node.children[i], key, record)
            if len(node.children[i].keys) > self.max_keys:
                self._split(node, i)

    def _split(self, parent, i):
        left = parent.children[i]
        right = Node(left.leaf)
        mid = len(left.keys) // 2

        # middle key moves up to the parent
        parent.keys.insert(i, left.keys[mid])
        parent.values.insert(i, left.values[mid])
        parent.children.insert(i + 1, right)

        right.keys, left.keys = left.keys[mid + 1:], left.keys[:mid]
        right.values, left.values = left.values[mid + 1:], left.values[:mid]
        right.children, left.children = left.children[mid + 1:], left.children[:mid + 1]

    # ---------- Query 1: exact search ----------
    def search(self, key):
        node, level, visited = self.root, 1, []
        while True:
            visited.append((level, node.keys))
            i = bisect_left(node.keys, key)
            if i < len(node.keys) and node.keys[i] == key:
                return node.values[i], visited
            if node.leaf:
                return [], visited
            node, level = node.children[i], level + 1

    # ---------- Query 2: range search (in-order) ----------
    def range_search(self, low, high):
        results = []
        self._range(self.root, low, high, results)
        return results

    def _range(self, node, low, high, results):
        i = bisect_left(node.keys, low)             # skip keys smaller than low
        while i < len(node.keys) and node.keys[i] <= high:
            if not node.leaf:
                self._range(node.children[i], low, high, results)
            results.extend(node.values[i])
            i += 1
        if not node.leaf:
            self._range(node.children[i], low, high, results)

    # ---------- Display ----------
    def print_tree(self, node=None, level=1):
        node = node or self.root
        print("    " * (level - 1) + f"Level {level}: {node.keys}")
        for child in node.children:
            self.print_tree(child, level + 1)