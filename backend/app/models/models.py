import time
from sqlalchemy import Column, String, Integer, Float, Text, JSON, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base

class RepoModel(Base):
    __tablename__ = "repos"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, index=True)
    github_url = Column(String)
    branch = Column(String, default="main")
    status = Column(String, default="queued")
    pipeline_stages = Column(JSON, default=list)
    languages = Column(JSON, default=list)
    framework = Column(String, nullable=True)
    architecture = Column(String, nullable=True)
    files_total = Column(Integer, default=0)
    files_analyzed = Column(Integer, default=0)
    elapsed_seconds = Column(Float, default=0.0)
    created_at = Column(Float, default=time.time)

    files = relationship("FileModel", back_populates="repo", cascade="all, delete-orphan")
    symbols = relationship("SymbolModel", back_populates="repo", cascade="all, delete-orphan")
    graph_nodes = relationship("GraphNodeModel", back_populates="repo", cascade="all, delete-orphan")
    graph_edges = relationship("GraphEdgeModel", back_populates="repo", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessageModel", back_populates="repo", cascade="all, delete-orphan")
    risk_hotspots = relationship("RiskHotspotModel", back_populates="repo", cascade="all, delete-orphan")
    flows = relationship("FlowModel", back_populates="repo", cascade="all, delete-orphan")
    agent_runs = relationship("AgentRunModel", back_populates="repo", cascade="all, delete-orphan")

class FileModel(Base):
    __tablename__ = "files"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    name = Column(String)
    path = Column(String, index=True)
    type = Column(String)  # 'file' or 'directory'
    language = Column(String, nullable=True)
    size = Column(Integer, default=0)
    content = Column(Text, nullable=True)
    parent_id = Column(String, nullable=True)

    repo = relationship("RepoModel", back_populates="files")
    symbols = relationship("SymbolModel", back_populates="file", cascade="all, delete-orphan")

class SymbolModel(Base):
    __tablename__ = "symbols"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    file_id = Column(String, ForeignKey("files.id"), index=True)
    name = Column(String, index=True)
    type = Column(String)  # 'function', 'class', 'variable', 'import', etc.
    line_start = Column(Integer)
    line_end = Column(Integer)
    dependents = Column(JSON, default=list)
    tests = Column(JSON, default=list)

    repo = relationship("RepoModel", back_populates="symbols")
    file = relationship("FileModel", back_populates="symbols")

class GraphNodeModel(Base):
    __tablename__ = "graph_nodes"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    type = Column(String)  # 'file', 'api_endpoint', 'db_model', 'function'
    label = Column(String)
    metadata_json = Column(JSON, default=dict)

    repo = relationship("RepoModel", back_populates="graph_nodes")

class GraphEdgeModel(Base):
    __tablename__ = "graph_edges"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    source = Column(String, index=True)
    target = Column(String, index=True)
    type = Column(String)

    repo = relationship("RepoModel", back_populates="graph_edges")

class ChatMessageModel(Base):
    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    role = Column(String)  # 'user' or 'assistant'
    content = Column(Text)
    citations = Column(JSON, default=list)
    graph_refs = Column(JSON, default=list)
    timestamp = Column(String)

    repo = relationship("RepoModel", back_populates="chat_messages")

class ImpactReportModel(Base):
    __tablename__ = "impact_reports"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    changed_files = Column(JSON, default=list)
    blast_radius = Column(JSON, default=list)
    total_score = Column(Float, default=0.0)
    risk_level = Column(String, default="low")

class RiskHotspotModel(Base):
    __tablename__ = "risk_hotspots"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    file_path = Column(String, index=True)
    risk_score = Column(Float, default=0.0)
    centrality = Column(Float, default=0.0)
    churn = Column(Float, default=0.0)
    test_coverage = Column(Float, default=0.0)
    complexity = Column(Float, default=0.0)
    bug_history = Column(Float, default=0.0)

    repo = relationship("RepoModel", back_populates="risk_hotspots")

class FlowModel(Base):
    __tablename__ = "flows"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    name = Column(String)
    description = Column(Text)
    steps = Column(JSON, default=list)

    repo = relationship("RepoModel", back_populates="flows")

class AgentRunModel(Base):
    __tablename__ = "agent_runs"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    agent_type = Column(String)
    status = Column(String, default="running")
    result_summary = Column(Text, nullable=True)
    started_at = Column(String)
    completed_at = Column(String, nullable=True)

    repo = relationship("RepoModel", back_populates="agent_runs")

class BlueprintModel(Base):
    __tablename__ = "blueprints"

    id = Column(String, primary_key=True, index=True)
    repo_id = Column(String, ForeignKey("repos.id"), index=True)
    content = Column(Text)
