
class Node:
    def __init__(self):
        self.keys = []
        self.values = []
        self.children = []
        self.leaf = True


class BTree:
    def __init__(self, order=3):
        self.order = order
        self.max_keys = order - 1
        self.root = Node()

    # Find the correct position for a key
    def find_position(self, node, key):
        i = 0

        while i < len(node.keys) and node.keys[i] < key:
            i += 1

        return i

    # Check if a node has too many keys
    def is_full(self, node):
        return len(node.keys) > self.max_keys

    # Split an overflowing node
    def split(self, node):
        mid = len(node.keys) // 2

        middle_key = node.keys[mid]
        middle_value = node.values[mid]

        right = Node()
        right.leaf = node.leaf

        right.keys = node.keys[mid + 1:]
        right.values = node.values[mid + 1:]

        if not node.leaf:
            right.children = node.children[mid + 1:]
            node.children = node.children[:mid + 1]

        node.keys = node.keys[:mid]
        node.values = node.values[:mid]

        return middle_key, middle_value, right

    # Insert into a node recursively
    def _insert(self, node, key, record):

        i = self.find_position(node, key)

        # If this is a leaf, insert directly
        if node.leaf:
            node.keys.insert(i, key)
            node.values.insert(i, record)

        else:
            # Continue to the correct child
            promoted = self._insert(node.children[i], key, record)

            # If the child was split
            if promoted is not None:
                middle_key, middle_value, right = promoted

                node.keys.insert(i, middle_key)
                node.values.insert(i, middle_value)
                node.children.insert(i + 1, right)

        # Split this node if it overflowed
        if self.is_full(node):
            return self.split(node)

        return None

    # Insert a new employee
    def insert(self, key, record):

        # Prevent duplicate Employee IDs
        found, visited = self.search(key)

        if found:
            print("ID already exists!")
            return

        promoted = self._insert(self.root, key, record)

        # If the root was split, create a new root
        if promoted is not None:
            middle_key, middle_value, right = promoted

            new_root = Node()
            new_root.leaf = False

            new_root.keys.append(middle_key)
            new_root.values.append(middle_value)

            new_root.children.append(self.root)
            new_root.children.append(right)

            self.root = new_root

    # Search for an employee by ID
    def search(self, key):
        visited = []
        node = self.root
        level = 0

        while node is not None:
            visited.append((level, node.keys.copy()))

            i = self.find_position(node, key)

            # Key found
            if i < len(node.keys) and node.keys[i] == key:
                return [node.values[i]], visited

            # Stop if this is a leaf
            if node.leaf:
                break

            node = node.children[i]
            level += 1

        return [], visited

    def _range(self, node, low, high, results):
        i = self.find_position(node, low)

        if not node.leaf:
            self._range(node.children[i], low, high, results)

        while i < len(node.keys) and node.keys[i] <= high:
            results.append(node.values[i])
            i += 1

            if not node.leaf:
                self._range(node.children[i], low, high, results)

    # Return employees within a range
    def range_search(self, low, high):
        results = []
        self._range(self.root, low, high, results)
        return results

    # Display the B-Tree
    def print_tree(self):
        def display(node, level):
            print("  " * level + str(node.keys))

            for child in node.children:
                display(child, level + 1)

        print("\nB-Tree:")
        display(self.root, 0)
