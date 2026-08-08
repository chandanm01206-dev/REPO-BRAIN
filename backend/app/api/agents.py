from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.models.models import AgentRunModel

class AgentRun(BaseModel):
    id: str
    agent_type: str
    status: str
    result_summary: str | None = None
    started_at: str
    completed_at: str | None = None

    class Config:
        from_attributes = True

router = APIRouter(prefix="/repos", tags=["agents"])

@router.get("/{id}/agents", response_model=List[AgentRun])
def get_agent_runs(id: str, db: Session = Depends(get_db)):
    runs = db.query(AgentRunModel).filter(AgentRunModel.repo_id == id).all()
    return runs
