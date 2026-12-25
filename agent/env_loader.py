"""Zero-dependency .env loader (never overwrites already-set environment variables)."""

from __future__ import annotations

import os
from pathlib import Path


def load_dotenv(env_path: str | Path | None = None) -> None:
    """Load key=value pairs from a local .env file into os.environ if not already set."""
    candidates: list[Path] = []
    if env_path is not None:
        candidates.append(Path(env_path))
    else:
        repo_root = Path(__file__).resolve().parent.parent
        candidates.append(repo_root / ".env")
        candidates.append(repo_root / ".env.local")

    for path in candidates:
        if not path.is_file():
            continue
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
                value = value[1:-1]
            if key and key not in os.environ:
                os.environ[key] = value
