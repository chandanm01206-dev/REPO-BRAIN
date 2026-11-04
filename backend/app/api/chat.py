import time
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import FileModel, SymbolModel, ChatMessageModel, RepoModel
from app.schemas.chat import ChatRequest, ChatMessage, Citation, GraphRef
from app.services.ai_service import ai_service
from app.services.brain_service import brain_service

router = APIRouter(prefix="/repos", tags=["chat"])

@router.post("/{id}/chat", response_model=List[ChatMessage])
async def chat_repo(id: str, req: ChatRequest, db: Session = Depends(get_db)):
    repo = db.query(RepoModel).filter(RepoModel.id == id).first()
    repo_name = repo.name if repo else "Repository"

    # Context retrieval from DB files
    matching_files = db.query(FileModel).filter(FileModel.repo_id == id).limit(5).all()
    context_str = f"Repository Name: {repo_name}\n"
    citations = []

    # GBrain unified memory retrieval
    try:
        brain_memories = brain_service.search_brain(req.message)
        if brain_memories:
            context_str += "=== GBrain Unified Agent Memory ===\n"
            for mem in brain_memories[:3]:
                if mem.get("summary"):
                    context_str += f"- {mem['summary']}\n"
            context_str += "\n"
    except Exception as e:
        pass

    for f in matching_files:
        if f.content:
            snippet = f.content[:300].replace("\n", " ")
            context_str += f"File: {f.path}\nSnippet: {snippet}\n\n"
            if len(citations) < 2:
                citations.append(Citation(
                    file_path=f.path,
                    line_start=1,
                    line_end=min(20, len(f.content.split("\n"))),
                    snippet=f.content[:120].strip()
                ))

    system_prompt = (
        "You are RepoBrain AI assistant powered by DeepSeek v4 Pro. "
        "Answer technical architecture and code questions strictly based on the following repository context:\n\n"
        f"{context_str}"
    )

    ai_response = await ai_service.generate_chat_response(req.message, system_prompt)
    now_str = datetime.utcnow().isoformat() + "Z"

    # Save to database
    usr_msg_id = f"msg_usr_{int(time.time()*1000)}"
    ast_msg_id = f"msg_ast_{int(time.time()*1000)+1}"

    usr_model = ChatMessageModel(
        id=usr_msg_id,
        repo_id=id,
        role="user",
        content=req.message,
        timestamp=now_str
    )
    ast_model = ChatMessageModel(
        id=ast_msg_id,
        repo_id=id,
        role="assistant",
        content=ai_response,
        citations=[c.dict() for c in citations],
        graph_refs=[],
        timestamp=now_str
    )
    db.add(usr_model)
    db.add(ast_model)
    db.commit()

    return [
        ChatMessage(
            id=usr_msg_id,
            role="user",
            content=req.message,
            timestamp=now_str
        ),
        ChatMessage(
            id=ast_msg_id,
            role="assistant",
            content=ai_response,
            citations=citations,
            graph_refs=[],
            timestamp=now_str
        )
    ]
