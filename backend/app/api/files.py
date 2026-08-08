from typing import List
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import FileModel, SymbolModel
from app.schemas.file import FileNode, FileDetail, SymbolEntry

router = APIRouter(prefix="/repos", tags=["files"])

def build_tree_nodes(files: List[FileModel]) -> List[FileNode]:
    tree_map = {}
    nodes_by_path = {}

    for f in files:
        parts = f.path.split("/")
        curr = ""
        for i, part in enumerate(parts):
            prev = curr
            curr = f"{prev}/{part}" if prev else part
            is_file = (i == len(parts) - 1)

            if curr not in nodes_by_path:
                node_id = f.id if is_file else f"dir_{hash(curr) & 0xffffffff}"
                node = {
                    "id": node_id,
                    "name": part,
                    "path": curr,
                    "type": "file" if is_file else "directory",
                    "language": f.language if is_file else None,
                    "size": f.size if is_file else 0,
                    "children": [] if not is_file else None
                }
                nodes_by_path[curr] = node

                if prev in nodes_by_path:
                    nodes_by_path[prev]["children"].append(node)

    root_nodes = [node for path, node in nodes_by_path.items() if "/" not in path]
    
    def convert_to_schema(n_dict) -> FileNode:
        children = [convert_to_schema(c) for c in n_dict["children"]] if n_dict["children"] is not None else None
        return FileNode(
            id=n_dict["id"],
            name=n_dict["name"],
            path=n_dict["path"],
            type=n_dict["type"],
            language=n_dict["language"],
            size=n_dict["size"],
            children=children
        )

    return [convert_to_schema(rn) for rn in root_nodes]

@router.get("/{id}/files", response_model=List[FileNode])
def get_files(id: str, db: Session = Depends(get_db)):
    files = db.query(FileModel).filter(FileModel.repo_id == id).all()
    if not files:
        return []
    return build_tree_nodes(files)

@router.get("/{id}/files/{fileId}", response_model=FileDetail)
def get_file_detail(id: str, fileId: str, db: Session = Depends(get_db)):
    file_item = db.query(FileModel).filter(FileModel.repo_id == id, FileModel.id == fileId).first()
    if not file_item:
        # Try matching by path if fileId is path
        file_item = db.query(FileModel).filter(FileModel.repo_id == id, FileModel.path == fileId).first()

    if not file_item:
        raise HTTPException(status_code=404, detail="File not found")

    symbols = db.query(SymbolModel).filter(SymbolModel.file_id == file_item.id).all()
    symbol_entries = [
        SymbolEntry(
            id=s.id,
            name=s.name,
            type=s.type,
            line_start=s.line_start,
            line_end=s.line_end,
            dependents=s.dependents or [],
            tests=s.tests or []
        )
        for s in symbols
    ]

    return FileDetail(
        id=file_item.id,
        path=file_item.path,
        content=file_item.content or "",
        language=file_item.language or "plaintext",
        symbols=symbol_entries
    )

@router.get("/{id}/files/{fileId}/symbols", response_model=List[SymbolEntry])
def get_file_symbols(id: str, fileId: str, db: Session = Depends(get_db)):
    symbols = db.query(SymbolModel).filter(SymbolModel.repo_id == id, SymbolModel.file_id == fileId).all()
    return [
        SymbolEntry(
            id=s.id,
            name=s.name,
            type=s.type,
            line_start=s.line_start,
            line_end=s.line_end,
            dependents=s.dependents or [],
            tests=s.tests or []
        )
        for s in symbols
    ]
