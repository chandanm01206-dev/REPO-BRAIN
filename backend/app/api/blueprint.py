from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import BlueprintModel

router = APIRouter(prefix="/repos", tags=["blueprint"])

@router.get("/{id}/blueprint")
def get_blueprint(id: str, db: Session = Depends(get_db)):
    bp = db.query(BlueprintModel).filter(BlueprintModel.repo_id == id).first()
    if not bp:
        return "# Architecture Blueprint\n\nNo blueprint generated for this repository yet."
    return bp.content
