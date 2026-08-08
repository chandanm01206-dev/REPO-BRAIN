from enum import Enum
from typing import Literal, Optional
from pydantic import BaseModel, HttpUrl

class PipelineStageKey(str, Enum):
    queued = "queued"
    clone_scan = "clone_scan"
    ast_discovery = "ast_discovery"
    semantic_enrichment = "semantic_enrichment"
    graph_generation = "graph_generation"
    finalize = "finalize"

class RepoStatus(str, Enum):
    queued = "queued"
    cloning = "cloning"
    parsing = "parsing"
    analyzing = "analyzing"
    ready = "ready"
    failed = "failed"

class PipelineStage(BaseModel):
    key: PipelineStageKey
    label: str
    status: Literal["pending", "active", "done"]
    duration_seconds: Optional[float] = None

class LanguageEntry(BaseModel):
    name: str
    percent: float

class RepoCreate(BaseModel):
    githubUrl: str
    branch: str = "main"

class Repo(BaseModel):
    id: str
    name: str
    github_url: str
    branch: str
    status: RepoStatus
    pipeline_stages: list[PipelineStage]
    languages: list[LanguageEntry]
    framework: Optional[str] = None
    architecture: Optional[str] = None
    files_total: int
    files_analyzed: int
    elapsed_seconds: float
