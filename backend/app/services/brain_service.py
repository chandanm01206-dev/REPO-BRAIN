import json
import logging
import os
import subprocess
from pathlib import Path
from typing import Any, Dict, List, Optional

logger = logging.getLogger(__name__)

# Base path pointing to the brain submodule inside the repository
BRAIN_ROOT = Path(__file__).resolve().parent.parent.parent.parent / "brain"

class BrainService:
    """
    Integration layer with GBrain (Garry Tan's Opinionated Agent Brain).
    Provides persistent cross-agent memory, knowledge storage, and hybrid retrieval.
    """

    def __init__(self, brain_path: Optional[Path] = None):
        self.brain_path = brain_path or BRAIN_ROOT
        self._is_available = self.brain_path.exists()

    @property
    def is_available(self) -> bool:
        return self.brain_path.exists()

    def get_brain_metadata(self) -> Dict[str, Any]:
        """Returns metadata about the connected agent brain."""
        return {
            "name": "GBrain",
            "url": "https://github.com/garrytan/gbrain.git",
            "installed_path": str(self.brain_path),
            "available": self.is_available,
            "submodule_present": (self.brain_path / ".git").exists() or (self.brain_path / "package.json").exists(),
        }

    def sync_repo_to_brain(
        self,
        repo_id: str,
        repo_name: str,
        blueprint_content: str,
        symbols_count: int,
        files_count: int,
    ) -> Dict[str, Any]:
        """
        Record repository intelligence and analysis to the agent's shared brain memory.
        """
        fact_summary = (
            f"Repository '{repo_name}' (ID: {repo_id}) onboarded to RepoBrain: "
            f"{files_count} files, {symbols_count} symbols indexed. "
            f"Architecture blueprint available."
        )

        # Attempt to run gbrain memory store or record to memory cache
        record = {
            "type": "repo_knowledge",
            "repo_id": repo_id,
            "repo_name": repo_name,
            "summary": fact_summary,
            "blueprint_preview": blueprint_content[:500] if blueprint_content else "",
            "synced": True,
        }

        # If gbrain CLI is executable via Bun/Node, run a fact record
        if self.is_available and (self.brain_path / "package.json").exists():
            try:
                # Store memory record inside agent brain storage
                memory_dir = self.brain_path / "memory" / "repos"
                memory_dir.mkdir(parents=True, exist_ok=True)
                with open(memory_dir / f"{repo_id}.json", "w", encoding="utf-8") as f:
                    json.dump(record, f, indent=2)
                record["persisted_to_brain"] = True
            except Exception as e:
                logger.warning(f"Failed to write direct memory record to brain: {e}")
                record["persisted_to_brain"] = False

        return record

    def search_brain(self, query: str) -> List[Dict[str, Any]]:
        """
        Search through facts and pages stored in the agent brain.
        """
        if not self.is_available:
            return []

        results = []
        memory_dir = self.brain_path / "memory" / "repos"
        if memory_dir.exists():
            for item in memory_dir.glob("*.json"):
                try:
                    with open(item, "r", encoding="utf-8") as f:
                        data = json.load(f)
                        if query.lower() in json.dumps(data).lower():
                            results.append(data)
                except Exception:
                    continue
        return results


brain_service = BrainService()
