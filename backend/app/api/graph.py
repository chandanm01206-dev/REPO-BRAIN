from typing import List
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import GraphNodeModel, GraphEdgeModel
from app.schemas.graph import GraphData, GraphNode, GraphEdge, GraphNodeDetail

router = APIRouter(prefix="/repos", tags=["graph"])

@router.get("/{id}/graph", response_model=GraphData)
def get_graph(id: str, db: Session = Depends(get_db)):
    nodes = db.query(GraphNodeModel).filter(GraphNodeModel.repo_id == id).all()
    edges = db.query(GraphEdgeModel).filter(GraphEdgeModel.repo_id == id).all()

    schema_nodes = [
        GraphNode(id=n.id, type=n.type, label=n.label)
        for n in nodes
    ]
    schema_edges = [
        GraphEdge(source=e.source, target=e.target, type=e.type)
        for e in edges
    ]

    return GraphData(nodes=schema_nodes, edges=schema_edges)

@router.get("/{id}/graph/nodes/{nodeId}", response_model=GraphNodeDetail)
def get_node_detail(id: str, nodeId: str, db: Session = Depends(get_db)):
    node = db.query(GraphNodeModel).filter(GraphNodeModel.repo_id == id, GraphNodeModel.id == nodeId).first()
    if not node:
        raise HTTPException(status_code=404, detail="Graph node not found")

    edges = db.query(GraphEdgeModel).filter(
        GraphEdgeModel.repo_id == id,
        (GraphEdgeModel.source == nodeId) | (GraphEdgeModel.target == nodeId)
    ).all()

    edge_details = [
        {
            "type": e.type,
            "target": e.target if e.source == nodeId else e.source
        }
        for e in edges
    ]

    return GraphNodeDetail(
        id=node.id,
        type=node.type,
        label=node.label,
        metadata=node.metadata_json or {},
        edges=edge_details
    )
