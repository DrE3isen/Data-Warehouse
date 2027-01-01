"""Loads the workbook once. Same header handling as the original main.py."""
import pandas as pd
from ..config import DATASET, SHEET, FIELDS


def clean(value):
    if pd.isna(value):
        return ""
    if hasattr(value, "strftime"):
        return value.strftime("%Y-%m-%d")
    return value.item() if hasattr(value, "item") else value


def load():
    if not DATASET.exists():
        raise RuntimeError(f"Dataset not found: {DATASET}")
    raw = pd.read_excel(DATASET, sheet_name=SHEET, header=None)
    header = next((i for i, row in enumerate(raw.itertuples(index=False)) if "Employee_ID" in row), None)
    if header is None:
        raise RuntimeError("No header row containing Employee_ID")
    names = [str(c).strip() for c in raw.iloc[header]]
    missing = set(FIELDS.values()) - set(names)
    if missing:
        raise RuntimeError(f"Missing columns: {sorted(missing)}")
    records, skipped = [], 0
    for row in raw.iloc[header + 1:].itertuples(index=False):
        record = {n: clean(v) for n, v in zip(names, row) if n != "nan"}
        try:
            if not record.get("Full_Name"):
                raise ValueError
            number = float(record["Employee_ID"])
            if not number.is_integer() or number <= 0:
                raise ValueError
        except (ValueError, TypeError):
            skipped += 1
            continue
        record["Employee_ID"] = int(number)
        for column in ("Department", "Nationality", "Gender"):
            record[column] = str(record[column]).strip()
        records.append(record)
    return records, skipped


def to_api(record):
    return {key: record.get(column, "") for key, column in FIELDS.items()}
