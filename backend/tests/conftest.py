import os, random, sys
from pathlib import Path
import openpyxl

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
REAL = Path(__file__).resolve().parents[2] / "assets" / "BTree_Indexing_Employee_Dataset-v2 (1).xlsx"


def make_fixture(path, n):
    """TEST FIXTURE ONLY: used when the real workbook is absent. Never used by the app by default."""
    random.seed(1)
    book = openpyxl.Workbook()
    sheet = book.active
    sheet.title = "Employee_Dataset"
    sheet.append(["Test fixture title row"])
    sheet.append(["Employee_ID", "Full_Name", "Department", "Nationality", "Gender", "Hire_Date", "Salary_JOD", "Performance_Score"])
    ids = list(range(100001, 100001 + n))
    random.shuffle(ids)
    for i in ids:
        sheet.append([i, f"Test {i}", random.choice(["HR", "Engineering"]), random.choice(["Jordanian", "Egyptian"]), random.choice("MF"), "2020-01-01", 800, 4])
    book.save(path)


if not REAL.exists() and "DATASET_PATH" not in os.environ:
    import tempfile
    path = Path(tempfile.mkdtemp()) / "fixture.xlsx"
    make_fixture(path, 2000)
    os.environ["DATASET_PATH"] = str(path)
