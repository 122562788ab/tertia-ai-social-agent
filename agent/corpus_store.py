"""
Persistent Timestamped & Tagged Social Listening Corpus Store.

Storage files (all under `data/archive/`):
  - `corpus.jsonl`      : Master append-friendly JSON Lines database (1 JSON record per line)
  - `corpus_export.csv` : Flat spreadsheet export refreshed automatically for Excel/Python analysis
  - `db_state.json`     : Watermarks, coverage date range, source breakdown & checkpoint telemetry

Design guarantees:
  - Idempotent ingestion: deduplicates by both `post_id` and normalized text hash so daily
    incremental runs and separate historical backfill jobs can safely write to the same database.
  - Crash-safe checkpointing: `save_analysis_batch()` persists atomically after every LLM batch
    so rate limits or interruptions never lose prior tagging progress.
  - Dual timestamps on every record: `published_at` (original platform time) + `ingested_at` (crawl time).
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import Counter
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from typing import Any

CSV_FIELDNAMES = [
    "post_id",
    "source",
    "query_or_channel",
    "author_anon",
    "published_at",
    "published_date",
    "published_month",
    "ingested_at",
    "ingest_mode",
    "status",
    "likes",
    "replies",
    "reposts",
    "engagement_total",
    "sentiment",
    "pain_point_tag",
    "topic_tags",
    "is_sarcasm",
    "evidence_quote",
    "evidence_grounded",
    "confidence",
    "prompt_version",
    "analyzed_by_provider",
    "analyzed_by_model",
    "analyzed_at",
    "permalink",
    "text",
]


def normalize_text_hash(text: str) -> str:
    norm = re.sub(r"[^a-z0-9]+", "", (text or "").lower())[:160]
    return hashlib.md5(norm.encode("utf-8")).hexdigest()


def parse_timestamp_utc(raw: str) -> datetime | None:
    val = (raw or "").strip()
    if not val:
        return None
    # ISO-8601 (with Z or offset)
    try:
        dt = datetime.fromisoformat(val.replace("Z", "+00:00"))
        return dt.astimezone(timezone.utc) if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except ValueError:
        pass
    # RFC 2822 (RSS pubDate)
    try:
        dt = parsedate_to_datetime(val)
        return dt.astimezone(timezone.utc) if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return None


def normalize_iso_utc(raw: str) -> tuple[str, str, str]:
    dt = parse_timestamp_utc(raw)
    if dt is None:
        return raw or "", "", ""
    return dt.isoformat(), dt.strftime("%Y-%m-%d"), dt.strftime("%Y-%m")


def check_quote_verbatim(text: str, quote: str) -> bool:
    q = re.sub(r"\s+", " ", (quote or "")).strip().lower()
    if not q:
        return True
    t = re.sub(r"\s+", " ", (text or "")).strip().lower()
    return q in t


class CorpusStore:
    def __init__(self, archive_dir: Path) -> None:
        self.archive_dir = archive_dir
        self.archive_dir.mkdir(parents=True, exist_ok=True)
        self.jsonl_path = self.archive_dir / "corpus.jsonl"
        self.csv_path = self.archive_dir / "corpus_export.csv"
        self.state_path = self.archive_dir / "db_state.json"

    def load_all(self) -> dict[str, dict[str, Any]]:
        records: dict[str, dict[str, Any]] = {}
        if not self.jsonl_path.is_file():
            return records
        with self.jsonl_path.open("r", encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line:
                    continue
                try:
                    rec = json.loads(line)
                except json.JSONDecodeError:
                    continue
                pid = rec.get("post_id")
                if pid:
                    records[str(pid)] = rec
        return records

    def _write_all_atomic(self, records: dict[str, dict[str, Any]]) -> None:
        ordered = sorted(
            records.values(),
            key=lambda r: (r.get("published_at") or "", r.get("post_id") or ""),
            reverse=True,
        )
        tmp_jsonl = self.jsonl_path.with_suffix(".jsonl.tmp")
        with tmp_jsonl.open("w", encoding="utf-8") as fh:
            for rec in ordered:
                fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
        tmp_jsonl.replace(self.jsonl_path)

        tmp_csv = self.csv_path.with_suffix(".csv.tmp")
        with tmp_csv.open("w", newline="", encoding="utf-8") as fh:
            writer = csv.DictWriter(fh, fieldnames=CSV_FIELDNAMES, extrasaction="ignore")
            writer.writeheader()
            for rec in ordered:
                row = {k: rec.get(k, "") for k in CSV_FIELDNAMES}
                if isinstance(row.get("topic_tags"), list):
                    row["topic_tags"] = "|".join(row["topic_tags"])
                writer.writerow(row)
        tmp_csv.replace(self.csv_path)

        self._write_state(ordered)

    def _write_state(self, ordered: list[dict[str, Any]]) -> None:
        total = len(ordered)
        analyzed = [r for r in ordered if r.get("status") == "analyzed"]
        pending = total - len(analyzed)
        dates = [r["published_date"] for r in ordered if r.get("published_date")]
        sources = Counter(r.get("source", "unknown") for r in ordered)
        tags = Counter(r.get("pain_point_tag", "") for r in analyzed if r.get("pain_point_tag"))
        topic_tags = Counter(
            t for r in analyzed for t in (r.get("topic_tags") or []) if isinstance(t, str) and t
        )
        prompts = Counter(r.get("prompt_version", "") for r in analyzed if r.get("prompt_version"))
        modes = Counter(r.get("ingest_mode", "") for r in ordered if r.get("ingest_mode"))

        state = {
            "updated_at_utc": datetime.now(timezone.utc).isoformat(),
            "total_archived": total,
            "analyzed_count": len(analyzed),
            "pending_analysis_count": pending,
            "date_coverage": {
                "earliest_published_date": min(dates) if dates else "",
                "latest_published_date": max(dates) if dates else "",
            },
            "source_counts": dict(sources),
            "ingest_mode_counts": dict(modes),
            "prompt_version_counts": dict(prompts),
            "tag_counts_all_analyzed": dict(tags),
            "topic_tag_counts": dict(topic_tags),
        }
        self.state_path.write_text(json.dumps(state, indent=2, ensure_ascii=False), encoding="utf-8")

    def upsert_raw_posts(
        self,
        raw_posts: list[dict[str, Any]],
        *,
        ingest_mode: str = "daily_incremental",
    ) -> tuple[int, int, list[dict[str, Any]]]:
        """Insert unseen posts as `pending_analysis`; skip existing post_ids or duplicate text hashes."""
        records = self.load_all()
        seen_hashes = {
            r.get("text_hash") or normalize_text_hash(r.get("text", ""))
            for r in records.values()
        }
        now_utc = datetime.now(timezone.utc).isoformat()
        added: list[dict[str, Any]] = []
        skipped = 0

        for p in raw_posts:
            pid = str(p.get("post_id") or "").strip()
            text = str(p.get("text") or "").strip()
            if not pid or not text:
                skipped += 1
                continue
            thash = normalize_text_hash(text)
            if pid in records or thash in seen_hashes:
                skipped += 1
                continue

            pub_iso, pub_date, pub_month = normalize_iso_utc(str(p.get("created_at") or p.get("published_at") or ""))
            rec: dict[str, Any] = {
                "post_id": pid,
                "source": p.get("source", "unknown"),
                "query_or_channel": p.get("query_or_channel", ""),
                "author_anon": p.get("author_anon", "anon"),
                "published_at": pub_iso,
                "published_date": pub_date,
                "published_month": pub_month,
                "ingested_at": now_utc,
                "ingest_mode": ingest_mode,
                "status": "pending_analysis",
                "text": text,
                "text_hash": thash,
                "likes": int(p.get("likes") or 0),
                "replies": int(p.get("replies") or 0),
                "reposts": int(p.get("reposts") or 0),
                "engagement_total": int(p.get("engagement_total") or 0),
                "permalink": p.get("permalink", ""),
                "sentiment": "",
                "pain_point_tag": "",
                "topic_tags": [],
                "is_sarcasm": False,
                "evidence_quote": "",
                "evidence_grounded": True,
                "confidence": 0.0,
                "prompt_version": "",
                "analyzed_by_provider": "",
                "analyzed_by_model": "",
                "analyzed_at": "",
            }
            records[pid] = rec
            seen_hashes.add(thash)
            added.append(rec)

        if added or not self.state_path.is_file():
            self._write_all_atomic(records)
        return len(added), skipped, added

    def get_pending(self, *, limit: int | None = None, reanalyze_older_prompt: str | None = None) -> list[dict[str, Any]]:
        """Return posts awaiting LLM tagging (or optionally older prompt versions)."""
        records = self.load_all()
        pending = [
            r
            for r in records.values()
            if r.get("status") != "analyzed"
            or (reanalyze_older_prompt and r.get("prompt_version") != reanalyze_older_prompt)
        ]
        pending.sort(key=lambda r: (r.get("published_at") or "", r.get("engagement_total") or 0), reverse=True)
        return pending[:limit] if limit is not None else pending

    def save_analysis_batch(
        self,
        analyzed_batch: list[dict[str, Any]],
        *,
        prompt_version: str,
        provider_used: str,
        model_used: str,
    ) -> int:
        """Atomically persist a completed LLM tagging batch (checkpoint-resume safe)."""
        records = self.load_all()
        now_utc = datetime.now(timezone.utc).isoformat()
        updated = 0

        for item in analyzed_batch:
            pid = str(item.get("post_id") or "")
            if pid not in records:
                continue
            rec = records[pid]
            quote = str(item.get("evidence_quote") or "").strip()
            rec["status"] = "analyzed"
            rec["sentiment"] = item.get("sentiment", "neutral")
            rec["pain_point_tag"] = item.get("pain_point_tag", "OTHER_IRRELEVANT")
            rec["topic_tags"] = list(item.get("topic_tags") or [])
            rec["is_sarcasm"] = bool(item.get("is_sarcasm", False))
            rec["evidence_quote"] = quote
            rec["evidence_grounded"] = check_quote_verbatim(rec.get("text", ""), quote)
            rec["confidence"] = float(item.get("confidence", 0.5))
            rec["prompt_version"] = prompt_version
            rec["analyzed_by_provider"] = provider_used
            rec["analyzed_by_model"] = model_used
            rec["analyzed_at"] = now_utc
            updated += 1

        self._write_all_atomic(records)
        return updated

    def get_analyzed(self, *, since_days: int | None = None) -> list[dict[str, Any]]:
        records = self.load_all()
        analyzed = [r for r in records.values() if r.get("status") == "analyzed"]
        if since_days is not None:
            cutoff = datetime.now(timezone.utc) - timedelta(days=since_days)
            filtered = []
            for r in analyzed:
                dt = parse_timestamp_utc(r.get("published_at", ""))
                if dt is not None and dt >= cutoff:
                    filtered.append(r)
            analyzed = filtered
        analyzed.sort(key=lambda r: (r.get("published_at") or "", r.get("engagement_total") or 0), reverse=True)
        return analyzed

    def get_state(self) -> dict[str, Any]:
        if not self.state_path.is_file():
            self._write_state([])
        return json.loads(self.state_path.read_text(encoding="utf-8"))
