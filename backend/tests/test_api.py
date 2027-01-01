import math
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.index import store


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def check_balanced(tree):
    depths = set()

    def walk(node, depth, root=False):
        assert node.keys == sorted(node.keys) and len(node.keys) <= tree.max_keys
        if not root:
            assert len(node.keys) >= math.ceil(tree.order / 2) - 1
        if node.leaf:
            depths.add(depth)
        else:
            assert len(node.children) == len(node.keys) + 1
            for child in node.children:
                walk(child, depth + 1)
    walk(tree.root, 1, True)
    assert len(depths) == 1


def test_load_and_balance(client):
    ids = sorted(r["Employee_ID"] for r in store.records)
    assert len(ids) == 50_000
    assert all(record.get("Full_Name") for record in store.records)
    assert client.get("/api/dataset/info").json()["count"] == len(ids)
    assert [r["Employee_ID"] for r in store.all_from_tree()] == ids
    check_balanced(store.tree)


def test_serves_frontend_and_api_metadata(client):
    frontend = client.get("/")
    assert frontend.status_code == 200
    assert "text/html" in frontend.headers["content-type"]
    assert "<html" in frontend.text.lower()
    assert client.get("/api").json()["health"] == "/api/dataset/info"


def test_examples_use_real_dataset_records(client):
    examples = client.get("/api/dataset/examples").json()
    records = store.records[:-store.inserted] if store.inserted else store.records
    employee_ids = {record["Employee_ID"] for record in records}

    assert examples["exact"]["id"] in employee_ids
    assert examples["range"]["min"] in employee_ids
    assert examples["range"]["max"] in employee_ids
    assert any(
        record["Nationality"] == examples["multi"]["nationality"]
        and record["Gender"] == examples["multi"]["gender"]
        and record["Department"] == examples["multi"]["department"]
        for record in records
    )
    insert = examples["insert"]
    assert insert["id"] > max(record["Employee_ID"] for record in store.records)
    assert any(
        record["Full_Name"] == insert["name"]
        and record["Department"] == insert["department"]
        and record["Nationality"] == insert["nationality"]
        and record["Gender"] == insert["gender"]
        for record in records
    )


def test_searches_agree_with_dataset(client):
    ids = sorted(r["Employee_ID"] for r in store.records)
    first_id = store.records[0]["Employee_ID"]
    first = client.get("/api/linear/exact", params={"id": first_id}).json()
    assert first["total"] == 1
    assert [r["id"] for r in first["records"]] == [first_id]
    assert first["stats"]["comparisons"] == first["stats"]["nodesVisited"] == 1

    for algo in ("linear", "btree"):
        one = client.get(f"/api/{algo}/exact", params={"id": ids[7]}).json()
        assert [r["id"] for r in one["records"]] == [ids[7]] and one["stats"]["comparisons"] > 0
        many = client.get(f"/api/{algo}/range", params={"min": ids[3], "max": ids[9]}).json()
        assert sorted(r["id"] for r in many["records"]) == ids[3:10]
    params = {"nationality": "Jordanian", "gender": "M", "department": "HR"}
    expected = sum(all(r[k.title()] == v for k, v in params.items()) for r in store.records)
    for algo in ("linear", "btree"):
        assert client.get(f"/api/{algo}/multi", params=params).json()["total"] == expected


def test_btree_range_search_prunes_and_reports_visited_nodes(client):
    ids = sorted(r["Employee_ID"] for r in store.records)
    start = len(ids) // 2
    low, high = ids[start], ids[start + 6]

    response = client.get("/api/btree/range", params={"min": low, "max": high}).json()

    assert [record["id"] for record in response["records"]] == ids[start:start + 7]
    assert 0 < response["stats"]["nodesVisited"] < len(ids)
    assert response["stats"]["comparisons"] < len(ids)


def test_insert_duplicate_and_validation(client):
    body = {"id": 120, "name": "Tareq", "department": "Engineering", "nationality": "Jordanian",
            "gender": "M", "hireDate": "2026-12-29", "salary": 1, "score": 1}   # test values
    assert client.post("/api/employees", json=body).status_code == 201
    assert client.post("/api/employees", json=body).status_code == 409
    assert client.post("/api/employees", json={**body, "id": -1}).status_code == 422
    assert client.get("/api/btree/exact?id=120").json()["records"][0]["name"] == "Tareq"
    assert 120 in [k for k in client.get("/api/tree?key=120").json()["keys"]] or client.get("/api/tree?key=120").json()["path"]
    check_balanced(store.tree)


@pytest.mark.parametrize("kind", ["exact", "range", "multi", "insert"])
def test_benchmark(client, kind):
    before = len(store.records)
    data = client.get(f"/api/compare?type={kind}&repetitions=2").json()
    assert data["linear"]["minMs"] <= data["linear"]["ms"] <= data["linear"]["maxMs"]
    assert data["btree"]["ms"] >= 0 and len(store.records) == before


def test_errors(client):
    assert client.get("/api/btree/range?min=5&max=1").status_code == 422
    assert client.get("/api/tree?node=0-99").status_code == 404
    assert client.get("/api/employees/999999999").status_code == 404
