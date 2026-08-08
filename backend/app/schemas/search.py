from typing import Optional, List, Literal
from pydantic import BaseModel

class SearchRequest(BaseModel):
    query: str

class SearchResult(BaseModel):
    id: str
    type: Literal["file", "symbol", "doc"]
    title: str
    path: str
    snippet: str
    score: float
    line_start: Optional[int] = None
    line_end: Optional[int] = None
