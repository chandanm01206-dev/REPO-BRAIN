from typing import Optional, List, Literal
from pydantic import BaseModel

class FileNode(BaseModel):
    id: str
    name: str
    path: str
    type: Literal["file", "directory"]
    language: Optional[str] = None
    size: Optional[int] = None
    children: Optional[List["FileNode"]] = None

class SymbolEntry(BaseModel):
    id: str
    name: str
    type: str
    line_start: int
    line_end: int
    dependents: Optional[List[str]] = None
    tests: Optional[List[str]] = None

class FileDetail(BaseModel):
    id: str
    path: str
    content: str
    language: str
    symbols: List[SymbolEntry]
