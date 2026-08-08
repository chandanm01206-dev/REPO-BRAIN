from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import RiskHotspotModel
from app.schemas.risk import RiskHotspot

router = APIRouter(prefix="/repos", tags=["risk"])

@router.get("/{id}/risk", response_model=List[RiskHotspot])
def get_risk_hotspots(id: str, db: Session = Depends(get_db)):
    hotspots = db.query(RiskHotspotModel).filter(RiskHotspotModel.repo_id == id).all()
    return [
        RiskHotspot(
            file_path=h.file_path,
            risk_score=h.risk_score,
            centrality=h.centrality,
            churn=h.churn,
            test_coverage=h.test_coverage,
            complexity=h.complexity,
            bug_history=h.bug_history
        )
        for h in hotspots
    ]
