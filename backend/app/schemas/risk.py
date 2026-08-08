from pydantic import BaseModel

class RiskHotspot(BaseModel):
    file_path: str
    risk_score: float
    centrality: float
    churn: float
    test_coverage: float
    complexity: float
    bug_history: float
