from contextlib import asynccontextmanager
import mimetypes
from typing import Literal
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .config import ORIGINS, FIELDS, DATASET, ROOT
from .schemas import Employee, SearchResponse
from .services.dataset import load, to_api
from .services.index import store
from .services.benchmark import compare


@asynccontextmanager
async def lifespan(app):
    store.build(*load())     # once at startup
    yield


app = FastAPI(title="B-Tree Indexing API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["*"], allow_headers=["*"])


@app.get("/api")
def root():
    return {
        "name": "B-Tree Indexing API",
        "docs": "/docs",
        "health": "/api/dataset/info",
    }


@app.get("/api/dataset/info")
def info():
    ids = [r["Employee_ID"] for r in store.records]
    return {"file": DATASET.name, "count": len(ids), "minId": min(ids), "maxId": max(ids),
            "skippedRows": store.skipped, "insertedThisSession": store.inserted,
            "order": store.tree.order, "height": store.height(), "buildMs": store.build_ms}


@app.get("/api/dataset/stats")
def stats():
    def counts(column):
        out = {}
        for r in store.records:
            out[r[column]] = out.get(r[column], 0) + 1
        return out
    return {key: counts(FIELDS[key]) for key in ("department", "nationality", "gender")}


@app.get("/api/employees/count")
def count():
    return {"count": len(store.records)}


@app.get("/api/employees")
def employees(page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=200)):
    rows = store.records[(page - 1) * size: page * size]
    return {"records": [to_api(r) for r in rows], "page": page, "size": size, "total": len(store.records)}


@app.get("/api/employees/{employee_id}")
def employee(employee_id: int):
    found, _ = store.tree.search(employee_id)
    if not found:
        raise HTTPException(404, "Employee not found")
    return to_api(found[0])


@app.post("/api/employees", status_code=201)
def insert(body: Employee):
    data = body.model_dump(mode="json")
    if not store.insert({FIELDS[k]: v for k, v in data.items()}):
        raise HTTPException(409, f"Employee ID {body.id} already exists")
    return {"message": "Employee inserted (in memory until the server restarts)",
            "employee": data, "tree": store.view(key=body.id)}


@app.get("/api/tree")
def tree(node: str = Query("0", pattern=r"^0(-\d+)*$"), depth: int = Query(3, ge=1, le=4), key: int | None = None):
    with store.lock:
        try:
            return store.view(node, depth, key)
        except KeyError:
            raise HTTPException(404, "No such node")


def check_range(low, high):
    if low is None or high is None or low > high:
        raise HTTPException(422, "Provide min and max with min <= max")


@app.get("/api/compare")
def benchmark(type: Literal["exact", "range", "multi", "insert"] = "exact", repetitions: int = Query(20, ge=1, le=100),
              id: int | None = None, min: int | None = None, max: int | None = None,
              nationality: str = "Jordanian", gender: str = "M", department: str = "HR"):
    with store.lock:
        middle = store.records[len(store.records) // 2]["Employee_ID"]
        query = {}
        if type == "exact":
            query = {"id": middle if id is None else id}
        elif type == "range":
            query = {"low": middle if min is None else min, "high": middle + 4 if max is None else max}
            check_range(query["low"], query["high"])
        elif type == "multi":
            query = {"conditions": {"Nationality": nationality, "Gender": gender, "Department": department}}
        return compare(store, type, repetitions, **query)


@app.get("/api/{algo}/{op}", response_model=SearchResponse)
def search(algo: Literal["linear", "btree"], op: Literal["exact", "range", "multi"],
           id: int | None = None, min: int | None = None, max: int | None = None,
           nationality: str = "", gender: str = "", department: str = "",
           limit: int = Query(100, ge=1, le=1000)):
    conditions = {k: v for k, v in (("Nationality", nationality), ("Gender", gender), ("Department", department)) if v}
    if op == "exact" and id is None:
        raise HTTPException(422, "Provide id")
    if op == "range":
        check_range(min, max)
    if op == "multi" and not conditions:
        raise HTTPException(422, "Choose at least one condition")
    query = {"exact": {"id": id}, "range": {"low": min, "high": max}, "multi": {"conditions": conditions}}[op]
    with store.lock:
        r = store.run(algo, op, **query)
    return {"records": [to_api(x) for x in r["found"][:limit]], "total": len(r["found"]),
            "stats": {"timeMs": r["ms"], "comparisons": r["comparisons"], "nodesVisited": r["examined"]},
            "path": r["path"][:200], "query": query, "method": r["method"], "note": r["note"]}


mimetypes.add_type("text/javascript", ".js")
app.mount("/", StaticFiles(directory=ROOT / "frontend-vanilla", html=True), name="frontend")
