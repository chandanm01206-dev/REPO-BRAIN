from typing import Optional, List, Literal
from pydantic import BaseModel

class ImpactRequest(BaseModel):
    changedFiles: Optional[List[str]] = None
    prDiff: Optional[str] = None

class ImpactEntry(BaseModel):
    file_path: str
    impact_score: float
    reason: str
    dependents: List[str]
    services_touched: List[str]
    api_boundaries: List[str]
    tests_affected: List[str]

class ImpactReport(BaseModel):
    changed_files: List[str]
    blast_radius: List[ImpactEntry]
    total_score: float
    risk_level: Literal["low", "medium", "high", "critical"]
