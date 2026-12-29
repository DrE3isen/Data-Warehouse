"""Real measurements only. Index build time is reported separately."""
from copy import deepcopy
from .index import Probe, timed


def summary(times):
    return {"ms": sum(times) / len(times), "minMs": min(times), "maxMs": max(times)}


def insertion(store, repetitions):
    """Inserts temporary keys into copies, so the live data never changes."""
    records, tree = list(store.records), deepcopy(store.tree)
    start = max(r["Employee_ID"] for r in records) + 1
    linear = [timed(lambda: records.append({"Employee_ID": k}))[1] for k in range(start, start + repetitions)]
    indexed = [timed(lambda: tree.insert(k, {"Employee_ID": k}))[1] for k in range(start, start + repetitions)]
    probe = Probe(start + repetitions)
    tree.insert(probe, {})
    return ({**summary(linear), "comparisons": 0, "examined": 0, "returned": 1},
            {**summary(indexed), "comparisons": probe.count, "examined": store.height(), "returned": 1})


def compare(store, kind, repetitions, **query):
    if kind == "insert":
        linear, btree = insertion(store, repetitions)
    else:
        results = []
        for algo in ("linear", "btree"):
            runs = [store.run(algo, kind, **query) for _ in range(repetitions)]
            last = runs[-1]
            results.append({**summary([r["ms"] for r in runs]), "comparisons": last["comparisons"],
                            "examined": last["examined"], "returned": len(last["found"])})
        linear, btree = results
    btree["nodesVisited"] = None if kind == "multi" else btree["examined"]
    return {"linear": linear, "btree": btree, "height": store.height(), "repetitions": repetitions,
            "records": len(store.records), "buildMs": store.build_ms, "query": query,
            "complexity": {"linear": "O(1) append" if kind == "insert" else "O(N)",
                           "btree": "O(N) traversal" if kind == "multi" else "O(log N + k)" if kind == "range" else "O(log N)"}}
