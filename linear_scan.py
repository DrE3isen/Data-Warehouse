# Without index: every query checks records sequentially

def linear_search(employees, emp_id):
    comparisons = 0
    records_examined = 0

    for e in employees:
        records_examined += 1
        comparisons += 1

        if e["Employee_ID"] == emp_id:
            return [e], comparisons, records_examined

    return [], comparisons, records_examined

def linear_range(employees, low, high):
    return [
        e for e in employees
        if low <= e["Employee_ID"] <= high
    ]


def multi_condition(employees, conditions):
    return [
        e for e in employees
        if all(e[col] == val for col, val in conditions.items())
    ]