# Team: Motaz Ayoub, Jamil Hussien, Mohammed Alqasim, Mohammed Eyad
import random
import timeit
from copy import deepcopy
from pathlib import Path
import pandas as pd

from btree import BTree
from linear_scan import linear_search, linear_range, multi_condition

FILE = Path(__file__).parent / "assets" / "BTree_Indexing_Employee_Dataset-v2 (1).xlsx"
SHEET = "Employee_Dataset"


def load_employees():
    data = pd.read_excel(FILE, sheet_name=SHEET, header=None)
    # find the header row
    header = int(next(i for i, row in data.iterrows() if "Employee_ID" in row.values))
    data.columns = data.iloc[header]
    data = data.iloc[header + 1:].copy()
    data["Employee_ID"] = pd.to_numeric(data["Employee_ID"], errors="coerce")
    data = data.dropna(subset=["Employee_ID", "Full_Name"]).fillna("")
    data["Employee_ID"] = data["Employee_ID"].astype(int)
    for col in ["Department", "Nationality", "Gender"]:
        data[col] = data[col].astype(str).str.strip()
    return data.to_dict("records")


def show(records):
    for r in records:
        print(" ", r)
    if not records:
        print("  No employees found.")


TRIALS = 100


def compare(without_index, with_index, setup="pass"):
    """Run each method TRIALS times and print the average time."""
    averages = []
    for operation in (without_index, with_index):
        times = timeit.repeat(operation, setup, repeat=TRIALS, number=1)
        averages.append(sum(times) / TRIALS)
    print(f"Average of {TRIALS} trials -> "
          f"Linear: {averages[0]:.8f}s | B-Tree: {averages[1]:.8f}s")


def ask_int(message, minimum=1):
    while True:
        try:
            number = int(input(message))
            if number >= minimum:
                return number
        except ValueError:
            pass
        print(f"Please enter a whole number >= {minimum}.")


def ask_value(column):
    """Read a condition and ignore upper/lower case. Empty = skip."""
    text = input(f"{column} (Enter to skip): ").strip()
    return next((e[column] for e in employees
                 if e[column].lower() == text.lower()), text)


def exact_query():
    emp_id = ask_int("Employee ID: ")
    found, visited = tree.search(emp_id)
    for level, keys in visited:
        print(f"Visited level {level}: {keys}")
    show(found)
    compare(lambda: linear_search(employees, emp_id), lambda: tree.search(emp_id))


def range_query():
    low, high = sorted([ask_int("From ID: "), ask_int("To ID: ")])
    show(tree.range_search(low, high))
    compare(lambda: linear_range(employees, low, high),
            lambda: tree.range_search(low, high))


def multi_query():
    conditions = {}
    for column in ["Nationality", "Gender", "Department"]:
        value = ask_value(column)
        if value:
            conditions[column] = value

    def tree_multi():
        all_records = tree.range_search(float("-inf"), float("inf"))
        return multi_condition(all_records, conditions)

    show(tree_multi())
    compare(lambda: multi_condition(employees, conditions), tree_multi)


def insert_employee():
    emp_id = ask_int("Employee ID: ")
    if tree.search(emp_id)[0]:
        print("This ID already exists.")
        return

    new = {"Employee_ID": emp_id}
    for column in ["Full_Name", "Department", "Nationality", "Gender",
                   "Hire_Date", "Salary_JOD", "Performance_Score"]:
        new[column] = input(f"{column}: ").strip()

    # every trial inserts into a fresh copy (copying is not timed)
    copies = {}

    def fresh_copies():
        copies["list"] = employees.copy()
        copies["tree"] = deepcopy(tree)

    compare(lambda: copies["list"].append(new),
            lambda: copies["tree"].insert(emp_id, new),
            setup=fresh_copies)

    # the real insertion
    employees.append(new)
    tree.insert(emp_id, new)
    tree.print_tree()


def random_experiment():
    all_ids = [e["Employee_ID"] for e in employees]
    ids = random.choices(all_ids, k=TRIALS)     # same list for both methods
    print("Random IDs:", ids)

    linear = timeit.timeit(lambda: [linear_search(employees, i) for i in ids], number=1)
    btree = timeit.timeit(lambda: [tree.search(i) for i in ids], number=1)
    print(f"Average of {TRIALS} random searches -> "
          f"Linear: {linear / TRIALS:.8f}s | B-Tree: {btree / TRIALS:.8f}s")


employees = load_employees()
tree = BTree(order=ask_int("B-Tree order m (3 or 4): ", minimum=3))
for e in employees:
    tree.insert(e["Employee_ID"], e)
print("Total Employees:", len(employees))

actions = {"1": exact_query, "2": range_query, "3": multi_query,
           "4": insert_employee, "5": tree.print_tree,
           "6": random_experiment}

while True:
    print("\n1) Exact search  2) Range search  3) Multi-condition"
          "  4) Insert  5) Show tree  6) Random test  0) Exit")
    choice = input("Choose: ").strip()
    if choice == "0":
        break
    if choice in actions:
        actions[choice]()
    else:
        print("Invalid choice.")