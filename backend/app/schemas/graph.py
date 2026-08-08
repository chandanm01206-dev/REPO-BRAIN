from typing import Literal, Optional, Dict, Any, List
from pydantic import BaseModel

GraphNodeType = Literal[
    "file",
    "class",
    "function",
    "service",
    "api_endpoint",
    "db_model",
    "external_dependency",
]

GraphEdgeType = Literal[
    "IMPORTS",
    "CALLS",
    "EXTENDS",
    "IMPLEMENTS",
    "USES",
    "DEPENDS_ON",
    "EXPOSES_ENDPOINT",
    "QUERIES_MODEL",
    "TESTS",
    "READS_ENV",
]

class GraphNode(BaseModel):
    id: str
    type: GraphNodeType
    label: str
    metadata: Optional[Dict[str, Any]] = None

class GraphEdge(BaseModel):
    source: str
    target: str
    type: GraphEdgeType

class GraphData(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]

class GraphNodeDetail(GraphNode):
    edges: List[Dict[str, str]]
