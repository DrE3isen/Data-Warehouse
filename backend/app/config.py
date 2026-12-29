import os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]          # folder holding btree.py and linear_scan.py
sys.path.insert(0, str(ROOT))                       # import the original algorithms unchanged
DATASET = Path(os.getenv("DATASET_PATH", ROOT / "assets" / "BTree_Indexing_Employee_Dataset-v2 (1).xlsx"))
SHEET = "Employee_Dataset"
ORDER = max(3, int(os.getenv("BTREE_ORDER", "4")))
ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
FIELDS = {"id": "Employee_ID", "name": "Full_Name", "department": "Department", "nationality": "Nationality",
          "gender": "Gender", "hireDate": "Hire_Date", "salary": "Salary_JOD", "score": "Performance_Score"}
