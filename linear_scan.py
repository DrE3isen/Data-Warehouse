# Without index: every query checks all records

def linear_search(employees, emp_id):
    return [e for e in employees if e["Employee_ID"] == emp_id]


def linear_range(employees, low, high):
    return [e for e in employees if low <= e["Employee_ID"] <= high]


def multi_condition(employees, conditions):
    return [e for e in employees
            if all(e[col] == val for col, val in conditions.items())]