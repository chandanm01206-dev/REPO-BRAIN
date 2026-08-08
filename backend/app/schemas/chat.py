from typing import Optional, List, Literal
from pydantic import BaseModel

class Citation(BaseModel):
    file_path: str
    line_start: int
    line_end: int
    snippet: str

class GraphRef(BaseModel):
    node_id: str
    node_type: str
    label: str

class ChatRequest(BaseModel):
    message: str
    sessionId: Optional[str] = None

class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    citations: Optional[List[Citation]] = None
    graph_refs: Optional[List[GraphRef]] = None
    timestamp: str
