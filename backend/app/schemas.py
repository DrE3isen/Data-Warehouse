from datetime import date
from pydantic import BaseModel, ConfigDict, Field


class Employee(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    id: int = Field(gt=0)
    name: str = Field(min_length=1)
    department: str = Field(min_length=1)
    nationality: str = Field(min_length=1)
    gender: str = Field(pattern="^[MF]$")
    hireDate: date
    salary: float = Field(gt=0, allow_inf_nan=False)
    score: float = Field(ge=0, allow_inf_nan=False)


class Stats(BaseModel):
    timeMs: float
    comparisons: int | None
    nodesVisited: int          # B-Tree: nodes visited. Linear/filter: records examined.


class SearchResponse(BaseModel):
    records: list[dict]
    total: int
    stats: Stats
    path: list[dict]
    query: dict
    method: str
    note: str = ""
