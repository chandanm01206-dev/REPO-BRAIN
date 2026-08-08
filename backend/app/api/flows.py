from typing import Optional, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.models.models import FlowModel

class FlowStep(BaseModel):
    id: str
    label: str
    file_path: str
    line_start: int
    description: str

class Flow(BaseModel):
    id: str
    name: str
    description: str
    steps: List[FlowStep]

router = APIRouter(prefix="/repos", tags=["flows"])

@router.get("/{id}/flows", response_model=List[Flow])
def get_flows(id: str, query: Optional[str] = None, db: Session = Depends(get_db)):
    flows = db.query(FlowModel).filter(FlowModel.repo_id == id).all()
    res = []
    for f in flows:
        steps = [FlowStep(**step) for step in (f.steps or [])]
        res.append(Flow(
            id=f.id,
            name=f.name,
            description=f.description,
            steps=steps
        ))
    return res
