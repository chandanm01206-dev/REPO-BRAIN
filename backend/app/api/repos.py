from typing import List
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import RepoModel
from app.schemas.repo import Repo, RepoCreate, RepoStatus, PipelineStage, PipelineStageKey
from app.services.repo_service import analyze_and_store_repo

router = APIRouter(prefix="/repos", tags=["repos"])

@router.get("", response_model=List[Repo])
def list_repos(db: Session = Depends(get_db)):
    repos = db.query(RepoModel).all()
    return repos

@router.post("", response_model=Repo)
def create_repo(data: RepoCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    clean_url = data.githubUrl.rstrip("/")
    name = clean_url.split("/")[-1].replace(".git", "") or "new-repo"
    repo_id = f"repo_{int(db.query(RepoModel).count()) + 1:02d}"

    new_repo = RepoModel(
        id=repo_id,
        name=name,
        github_url=data.githubUrl,
        branch=data.branch or "main",
        status="analyzing",
        pipeline_stages=[
            {"key": "queued", "label": "Queued", "status": "active", "duration_seconds": None},
            {"key": "clone_scan", "label": "Clone & Scan", "status": "pending", "duration_seconds": None},
            {"key": "ast_discovery", "label": "AST Discovery", "status": "pending", "duration_seconds": None},
            {"key": "semantic_enrichment", "label": "Semantic Enrichment", "status": "pending", "duration_seconds": None},
            {"key": "graph_generation", "label": "Graph Generation", "status": "pending", "duration_seconds": None},
            {"key": "finalize", "label": "Finalize", "status": "pending", "duration_seconds": None},
        ],
        languages=[],
        framework=None,
        architecture=None,
        files_total=0,
        files_analyzed=0,
        elapsed_seconds=0.0,
    )
    db.add(new_repo)
    db.commit()
    db.refresh(new_repo)

    # Perform analysis and populate real database entities
    analyze_and_store_repo(db, new_repo)

    return new_repo

@router.get("/{id}", response_model=Repo)
def get_repo(id: str, db: Session = Depends(get_db)):
    repo = db.query(RepoModel).filter(RepoModel.id == id).first()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
    return repo

@router.delete("/{id}")
def delete_repo(id: str, db: Session = Depends(get_db)):
    repo = db.query(RepoModel).filter(RepoModel.id == id).first()
    if not repo:
        raise HTTPException(status_code=404, detail="Repository not found")
    db.delete(repo)
    db.commit()
    return {"status": "success"}
