"""
Dedicated-Lane Parallel Checkpointed Full-Corpus Multi-Tagging Runner (Prompt v3.0).

Assigns ONE worker thread per independent Gemini model lane (e.g., gemini-3.1-flash-lite,
gemini-3-flash-preview, gemini-3.5-flash-lite) so workers NEVER collide on the same
per-model RPM bucket, while atomically checkpointing every completed batch to
`data/archive/corpus.jsonl` and exporting compact `site/data/corpus-explorer.json`.
"""

from __future__ import annotations

import argparse
import json
import queue
import sys
import threading
import time
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT))

from agent.analyze_listening import (
    VALID_SENTIMENTS,
    VALID_TAGS,
    VALID_TOPIC_TAGS,
    load_prompt_text,
)
from agent.corpus_store import CorpusStore
from agent.env_loader import load_dotenv
from agent.llm_router import ModelConfig, PluggableLLMRouter

PROMPT_VERSION = "v3.0"


def export_compact_explorer(store: CorpusStore, out_path: Path) -> int:
    """Export all analyzed records into compact JSON for millisecond frontend filtering."""
    analyzed = store.get_analyzed()
    compact = []
    for r in analyzed:
        compact.append(
            {
                "id": r["post_id"],
                "src": r.get("source", ""),
                "q": r.get("query_or_channel", ""),
                "d": r.get("published_date", ""),
                "m": r.get("published_month", ""),
                "anon": r.get("author_anon", "anon"),
                "s": r.get("sentiment", "neutral"),
                "p": r.get("pain_point_tag", "OTHER_IRRELEVANT"),
                "t": list(r.get("topic_tags") or []),
                "sarc": bool(r.get("is_sarcasm", False)),
                "ev": r.get("evidence_quote", ""),
                "g": bool(r.get("evidence_grounded", True)),
                "e": int(r.get("engagement_total") or 0),
                "txt": (r.get("text") or "")[:360],
                "pv": r.get("prompt_version", ""),
            }
        )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps(
            {
                "schema_version": "3.0",
                "total_records": len(compact),
                "state": store.get_state(),
                "records": compact,
            },
            ensure_ascii=False,
            separators=(",", ":"),
        ),
        encoding="utf-8",
    )
    return len(compact)


def _normalize_batch_output(chunk: list[dict[str, Any]], parsed: Any) -> list[dict[str, Any]]:
    raw_results = parsed.get("results") if isinstance(parsed, dict) else parsed
    if not isinstance(raw_results, list):
        raw_results = []
    by_id = {str(item["post_id"]): item for item in raw_results if isinstance(item, dict) and item.get("post_id")}
    batch_out: list[dict[str, Any]] = []
    for p in chunk:
        pid = p["post_id"]
        item = by_id.get(pid, {})
        sent = str(item.get("sentiment", "neutral")).strip().lower()
        if sent not in VALID_SENTIMENTS:
            sent = "neutral"
        ptag = str(item.get("pain_point_tag", "OTHER_IRRELEVANT")).strip().upper()
        if ptag not in VALID_TAGS:
            ptag = "OTHER_IRRELEVANT"
        raw_topics = item.get("topic_tags") or []
        if isinstance(raw_topics, str):
            raw_topics = [x.strip() for x in raw_topics.split(",") if x.strip()]
        topics: list[str] = []
        for t in raw_topics:
            ct = str(t).strip().upper()
            if ct in VALID_TOPIC_TAGS and ct not in topics:
                topics.append(ct)
        try:
            conf = max(0.0, min(1.0, float(item.get("confidence", 0.7))))
        except (TypeError, ValueError):
            conf = 0.7
        batch_out.append(
            {
                "post_id": pid,
                "sentiment": sent,
                "pain_point_tag": ptag,
                "topic_tags": topics[:3],
                "is_sarcasm": bool(item.get("is_sarcasm", False)),
                "evidence_quote": str(item.get("evidence_quote") or "").strip(),
                "confidence": round(conf, 3),
            }
        )
    return batch_out


def main() -> int:
    parser = argparse.ArgumentParser(description="Dedicated-lane parallel v3.0 multi-tagger")
    parser.add_argument(
        "--lanes",
        default="gemini-3.1-flash-lite,gemini-3-flash-preview,gemini-3.5-flash-lite",
        help="Comma-separated dedicated Gemini models (one worker per model)",
    )
    parser.add_argument("--batch-size", type=int, default=70, help="Posts per LLM batch (default: 70)")
    parser.add_argument("--pace-sec", type=float, default=5.0, help="Seconds to pause per lane between calls")
    parser.add_argument("--thinking", default="low", help="Thinking level (default: low)")
    args = parser.parse_args()

    load_dotenv(REPO_ROOT / ".env")
    store = CorpusStore(REPO_ROOT / "data" / "archive")
    prompt = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "analyst_v3_multitag.md")
    lanes = [m.strip() for m in args.lanes.split(",") if m.strip()]

    pending = store.get_pending(reanalyze_older_prompt=PROMPT_VERSION)
    print(
        f"=== DEDICATED-LANE v3.0 MULTI-TAGGER ===\n"
        f"Remaining rows to tag: {len(pending)} | batch_size={args.batch_size} | lanes={lanes}",
        flush=True,
    )
    if not pending:
        cnt = export_compact_explorer(store, REPO_ROOT / "site" / "data" / "corpus-explorer.json")
        print(f"All records already on {PROMPT_VERSION}! Exported {cnt} records.")
        return 0

    work_q: queue.Queue[tuple[int, list[dict[str, Any]]]] = queue.Queue()
    chunks = [pending[i : i + args.batch_size] for i in range(0, len(pending), args.batch_size)]
    total_batches = len(chunks)
    for idx, ch in enumerate(chunks, start=1):
        work_q.put((idx, ch))

    store_lock = threading.Lock()
    stats_lock = threading.Lock()
    counters = {"saved": 0, "failed": 0}
    t0 = time.monotonic()

    def lane_worker(model_name: str) -> None:
        other_spares = tuple(m for m in lanes if m != model_name)
        cfg = ModelConfig(
            provider="gemini",
            model=model_name,
            temperature=0.1,
            thinking_level=args.thinking,
            timeout_sec=95,
            max_retries=2,
            fallback_models=other_spares,
        )
        router = PluggableLLMRouter(cfg)
        consecutive_errors = 0

        while True:
            try:
                batch_idx, chunk = work_q.get_nowait()
            except queue.Empty:
                return

            compact_in = [{"post_id": p["post_id"], "source": p["source"], "text": p["text"]} for p in chunk]
            user_prompt = (
                "Classify each anonymized social media post with pain_point_tag, granular topic_tags (0-3), "
                "sentiment, is_sarcasm, and exact verbatim evidence_quote.\n\n"
                + json.dumps(compact_in, ensure_ascii=False)
            )
            try:
                resp = router.generate(system_prompt=prompt, user_prompt=user_prompt, expect_json=True)
                batch_out = _normalize_batch_output(chunk, resp.parsed_json)
                with store_lock:
                    updated = store.save_analysis_batch(
                        batch_out,
                        prompt_version=PROMPT_VERSION,
                        provider_used=resp.provider,
                        model_used=resp.model,
                    )
                with stats_lock:
                    counters["saved"] += updated
                consecutive_errors = 0
                print(
                    f"  [lane {model_name:22s}] batch {batch_idx:02d}/{total_batches:02d} saved {updated}/{len(chunk)} "
                    f"via {resp.model} | {resp.latency_ms}ms | total_saved={counters['saved']}",
                    flush=True,
                )
            except Exception as exc:  # noqa: BLE001
                consecutive_errors += 1
                print(
                    f"  [lane {model_name:22s}] batch {batch_idx:02d}/{total_batches:02d} ERR: {str(exc)[:180]}",
                    flush=True,
                )
                with stats_lock:
                    counters["failed"] += 1
                if consecutive_errors >= 3:
                    print(f"  [lane {model_name:22s}] stopping lane after 3 consecutive errors.", flush=True)
                    work_q.task_done()
                    return
            finally:
                try:
                    work_q.task_done()
                except ValueError:
                    pass

            if args.pace_sec > 0:
                time.sleep(args.pace_sec)

    threads = [threading.Thread(target=lane_worker, args=(m,), daemon=True) for m in lanes]
    for th in threads:
        th.start()
    for th in threads:
        th.join()

    exported = export_compact_explorer(store, REPO_ROOT / "site" / "data" / "corpus-explorer.json")
    elapsed = time.monotonic() - t0
    state = store.get_state()
    print(
        f"\n=== FINISHED in {elapsed:.1f}s ===\n"
        f"Saved this run: {counters['saved']} | Failed batches: {counters['failed']}\n"
        f"Archive totals: {state['total_archived']} total | {state['analyzed_count']} analyzed | "
        f"v3.0={state['prompt_version_counts'].get(PROMPT_VERSION, 0)}\n"
        f"Topic tag counts: {json.dumps(state.get('topic_tag_counts', {}), indent=2)}\n"
        f"Exported {exported} records -> site/data/corpus-explorer.json",
        flush=True,
    )
    return 0 if state["prompt_version_counts"].get(PROMPT_VERSION, 0) == state["total_archived"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
