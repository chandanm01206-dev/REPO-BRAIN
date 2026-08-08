import time
from celery import Celery
from app.core.config import settings

celery_app = Celery("repobrain_tasks", broker=settings.REDIS_URL, backend=settings.REDIS_URL)

@celery_app.task(name="pipeline.queued")
def task_queued(repo_id: str):
    print(f"[Pipeline] Stage 1/6 Queued: {repo_id}")
    time.sleep(0.8)
    return "clone_scan"

@celery_app.task(name="pipeline.clone_scan")
def task_clone_scan(repo_id: str):
    print(f"[Pipeline] Stage 2/6 Clone & Scan: {repo_id}")
    time.sleep(3.8)
    return "ast_discovery"

@celery_app.task(name="pipeline.ast_discovery")
def task_ast_discovery(repo_id: str):
    print(f"[Pipeline] Stage 3/6 AST Discovery: {repo_id}")
    time.sleep(12.0)
    return "semantic_enrichment"

@celery_app.task(name="pipeline.semantic_enrichment")
def task_semantic_enrichment(repo_id: str):
    print(f"[Pipeline] Stage 4/6 Semantic Enrichment: {repo_id}")
    time.sleep(10.0)
    return "graph_generation"

@celery_app.task(name="pipeline.graph_generation")
def task_graph_generation(repo_id: str):
    print(f"[Pipeline] Stage 5/6 Graph Generation: {repo_id}")
    time.sleep(8.0)
    return "finalize"

@celery_app.task(name="pipeline.finalize")
def task_finalize(repo_id: str):
    print(f"[Pipeline] Stage 6/6 Finalize: {repo_id}")
    time.sleep(1.0)
    return "ready"
