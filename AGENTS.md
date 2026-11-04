# Agents Operating Protocol for RepoBrain

This document governs autonomous agents working within and across the RepoBrain codebase.

## 1. Unified Agent Brain (GBrain)

This repository includes **GBrain** (`https://github.com/garrytan/gbrain.git`) mounted at [`brain/`](./brain).
GBrain serves as the unified, persistent memory and knowledge substrate across all AI agents and tasks.

### Agent Brain Principles
- **Retrieval First**: Prior to exploring or making assumptions about repository architecture, check the brain first. Run `gbrain search` or query `brain_service`.
- **Durable Memory**: Store facts with sources and provenance. Shared context is preserved across sessions and agents.
- **Unified Knowledge Graph**: Repository symbols, AST extractions, dependency maps, and risk hotspots are mirrored into the brain memory.

### Brain Directory & Submodule
- Path: `./brain`
- Upstream: `https://github.com/garrytan/gbrain.git`
- Core docs: [`brain/AGENTS.md`](./brain/AGENTS.md), [`brain/INSTALL_FOR_AGENTS.md`](./brain/INSTALL_FOR_AGENTS.md)

---

## 2. RepoBrain Architecture

- **Frontend**: Next.js App Router in `repobrain/` (TypeScript, Tailwind CSS, shadcn/ui, TanStack Query).
- **Backend API**: FastAPI service in `backend/` (SQLAlchemy, PostgreSQL + pgvector, Neo4j, Redis, LiteLLM).
- **Worker Pipeline**: Celery pipeline in `backend/app/tasks/pipeline.py`.
- **Brain Integration**: `backend/app/services/brain_service.py` connects repository onboarding agents with GBrain memory.
- **Agent Runs**: Tracked via `app.models.AgentRunModel` and displayed in the frontend Agents dashboard (`/repo/[id]/agents`).

---

## 3. Agent Execution Guidelines

1. **Memory Retrieval**:
   - For repository intelligence, query `brain_service` or execute `gbrain search <query>`.
   - Never overwrite persistent brain memory with unverified transient state.
2. **Code Changes**:
   - Backend changes require verifying SQLAlchemy models and Pydantic schemas.
   - Frontend changes must follow Next.js App Router standards in `repobrain/src/`.
3. **Database Integrity**:
   - PostgreSQL handles relational metadata and pgvector embeddings.
   - Neo4j handles dependency graphs and AST entity relations.
