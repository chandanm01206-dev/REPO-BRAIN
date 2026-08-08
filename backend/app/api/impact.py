from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import FileModel, SymbolModel
from app.schemas.impact import ImpactRequest, ImpactReport, ImpactEntry

router = APIRouter(prefix="/repos", tags=["impact"])

@router.post("/{id}/impact", response_model=ImpactReport)
def analyze_impact(id: str, req: ImpactRequest, db: Session = Depends(get_db)):
    changed_files = req.changedFiles or []
    if not changed_files:
        # Default to first file in repo if not provided
        first_file = db.query(FileModel).filter(FileModel.repo_id == id).first()
        if first_file:
            changed_files = [first_file.path]

    blast_radius = []
    total_score = 0.0

    for ch_path in changed_files:
        # Find symbols in this file
        file_item = db.query(FileModel).filter(FileModel.repo_id == id, FileModel.path == ch_path).first()
        if file_item:
            symbols = db.query(SymbolModel).filter(SymbolModel.file_id == file_item.id).all()
            dependents = []
            for s in symbols:
                dependents.extend(s.dependents or [])

            # Find other files in the same directory or project that import this module
            other_files = db.query(FileModel).filter(FileModel.repo_id == id, FileModel.id != file_item.id).limit(3).all()
            for other_f in other_files:
                if other_f.content and (ch_path.split("/")[-1].split(".")[0] in other_f.content):
                    dependents.append(other_f.path)

            score = round(min(0.95, 0.4 + len(symbols) * 0.08 + len(dependents) * 0.1), 2)
            total_score += score

            blast_radius.append(ImpactEntry(
                file_path=ch_path,
                impact_score=score,
                reason=f"File modified containing {len(symbols)} code symbols",
                dependents=list(set(dependents))[:5],
                services_touched=[file_item.language or "General"],
                api_boundaries=[f"Module {ch_path}"],
                tests_affected=[f"tests/{file_item.name}.test.ts"]
            ))

    risk_level = "low"
    if total_score > 2.0:
        risk_level = "high"
    elif total_score > 1.0:
        risk_level = "medium"

    return ImpactReport(
        changed_files=changed_files,
        blast_radius=blast_radius,
        total_score=round(total_score, 2),
        risk_level=risk_level
    )
