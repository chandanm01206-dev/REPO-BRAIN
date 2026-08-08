from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import FileModel, SymbolModel
from app.schemas.search import SearchRequest, SearchResult

router = APIRouter(prefix="/repos", tags=["search"])

@router.post("/{id}/search", response_model=List[SearchResult])
def search_repo(id: str, req: SearchRequest, db: Session = Depends(get_db)):
    query_str = req.query.lower().strip()
    if not query_str:
        return []

    results = []

    # Search symbol names
    symbols = db.query(SymbolModel).filter(
        SymbolModel.repo_id == id,
        SymbolModel.name.ilike(f"%{query_str}%")
    ).limit(10).all()

    for s in symbols:
        file_item = db.query(FileModel).filter(FileModel.id == s.file_id).first()
        file_path = file_item.path if file_item else "Unknown"
        results.append(SearchResult(
            id=f"sr_sym_{s.id}",
            type="symbol",
            title=f"{s.name} ({s.type})",
            path=file_path,
            snippet=f"Symbol definition {s.name} on lines {s.line_start}-{s.line_end}",
            score=0.95,
            line_start=s.line_start,
            line_end=s.line_end
        ))

    # Search file paths & contents
    files = db.query(FileModel).filter(
        FileModel.repo_id == id,
        (FileModel.path.ilike(f"%{query_str}%")) | (FileModel.content.ilike(f"%{query_str}%"))
    ).limit(10).all()

    for f in files:
        # Avoid duplicate if symbol already added
        if any(r.path == f.path for r in results):
            continue

        snippet = f"File matching search query '{req.query}'"
        line_start = 1
        if f.content:
            lines = f.content.split("\n")
            for idx, line in enumerate(lines):
                if query_str in line.lower():
                    snippet = line.strip()[:100]
                    line_start = idx + 1
                    break

        results.append(SearchResult(
            id=f"sr_file_{f.id}",
            type="file",
            title=f.name,
            path=f.path,
            snippet=snippet,
            score=0.88,
            line_start=line_start,
            line_end=line_start + 10
        ))

    return results
