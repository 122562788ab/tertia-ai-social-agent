"""
Tertia Muse — Persistent Corpus + Daily Closed-Loop Pipeline Orchestrator.

Modes:
  --mode 30d      : Crawl past 30 days across all open sources, upsert into data/archive/corpus.jsonl,
                    tag all pending posts (Prompt v2.1, checkpointed per batch), generate targeted campaign.
  --mode daily    : (Default for daily cron) Crawl recent 3-day overlap window, deduplicate against
                    corpus.jsonl, tag ONLY unseen posts, refresh cumulative + 30d + time-series report.
  --mode backfill : Crawl an explicit historical slice (--start-date YYYY-MM-DD --end-date YYYY-MM-DD)
                    and merge seamlessly into data/archive/corpus.jsonl (or use --fetch-only to stage).

Additional flags:
  --input-raw <path>    : Ingest an existing raw JSON file (e.g. from a parallel backfill subagent)
  --fetch-only          : Crawl & upsert raw posts into corpus without calling LLM yet
  --analyze-only        : Skip fetching; resume tagging any pending_analysis rows in corpus.jsonl
  --compare-prompts     : Run Prompt v1 baseline on a 90-post sample for A/B Analytical Confirmation
  --score-audit <csv>   : Score a completed human audit CSV and update site/data/latest-report.json
  --mock                : Deterministic local simulator for offline dry-runs/CI
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from agent.analyze_listening import (
    analyze_pending_corpus,
    analyze_posts_in_batches,
    compute_deterministic_stats,
    compute_time_series,
    load_prompt_text,
)
from agent.confirm_audit import (
    check_engagement_skew,
    export_human_audit_sample,
    score_human_audit_csv,
    verify_evidence_grounding,
)
from agent.corpus_store import CorpusStore
from agent.env_loader import load_dotenv
from agent.fetch_social import fetch_all_sources
from agent.generate_marketing import generate_targeted_campaign
from agent.llm_router import ModelConfig, PluggableLLMRouter

REPO_ROOT = Path(__file__).resolve().parent.parent
ACTIVE_PROMPT_VERSION = "v3.0"


def _resolve_model_config(
    stage: str,
    provider_override: str | None,
    model_override: str | None,
    force_mock: bool,
    default_temp: float,
) -> ModelConfig:
    if force_mock:
        return ModelConfig(provider="mock", model="deterministic-simulator", temperature=default_temp)
    cfg = ModelConfig.for_stage(stage, default_temp=default_temp)
    provider = (provider_override or cfg.provider).strip().lower()
    model = (model_override or cfg.model).strip()
    fallbacks = tuple(m for m in cfg.fallback_models if m != model)
    return ModelConfig(
        provider=provider,
        model=model,
        temperature=cfg.temperature,
        thinking_level=cfg.thinking_level,
        fallback_models=fallbacks,
    )


def _parse_iso_day(day_str: str, *, end_of_day: bool = False) -> datetime:
    dt = datetime.strptime(day_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
    if end_of_day:
        dt = dt + timedelta(hours=23, minutes=59, seconds=59)
    return dt


def _merge_human_audit_into_latest(audit_csv: Path) -> int:
    latest_path = REPO_ROOT / "site" / "data" / "latest-report.json"
    score = score_human_audit_csv(audit_csv)
    print(json.dumps(score, indent=2, ensure_ascii=False))

    audit_json_path = audit_csv.with_suffix(".scored.json")
    audit_json_path.write_text(json.dumps(score, indent=2, ensure_ascii=False), encoding="utf-8")

    if latest_path.is_file():
        report = json.loads(latest_path.read_text(encoding="utf-8"))
        report.setdefault("analytical_confirmation", {})["human_audit"] = score
        latest_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Updated {latest_path} with verified human audit metrics.")
    return 0


def _build_recent_samples(analyzed_records: list[dict[str, Any]], cap: int = 45) -> list[dict[str, Any]]:
    relevant = [r for r in analyzed_records if r.get("pain_point_tag") != "OTHER_IRRELEVANT"]
    relevant.sort(key=lambda r: (r.get("published_date") or "", int(r.get("engagement_total") or 0)), reverse=True)
    return [
        {
            "post_id": r["post_id"],
            "source": r["source"],
            "published_date": r.get("published_date", ""),
            "author_anon": r.get("author_anon", "anon"),
            "sentiment": r.get("sentiment", "neutral"),
            "pain_point_tag": r.get("pain_point_tag", ""),
            "is_sarcasm": bool(r.get("is_sarcasm", False)),
            "evidence_quote": r.get("evidence_quote", ""),
            "evidence_grounded": bool(r.get("evidence_grounded", True)),
            "engagement_total": int(r.get("engagement_total") or 0),
            "text": (r.get("text") or "")[:360],
        }
        for r in relevant[:cap]
    ]


def run_pipeline(args: argparse.Namespace) -> int:
    load_dotenv(REPO_ROOT / ".env")

    if args.score_audit:
        return _merge_human_audit_into_latest(Path(args.score_audit))

    run_date = args.date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    site_domain = os.environ.get("TERTIA_SITE_DOMAIN", "https://122562788ab.github.io/tertia-ai-social-agent").strip()
    brand_bible = json.loads((REPO_ROOT / "config" / "tertia_brand_bible.json").read_text(encoding="utf-8"))
    sources_cfg_path = REPO_ROOT / "config" / "sources.json"
    store = CorpusStore(REPO_ROOT / "data" / "archive")

    now_utc = datetime.now(timezone.utc)
    start_dt: datetime | None = None
    end_dt: datetime | None = now_utc
    ingest_mode = "daily_incremental"

    if args.mode == "30d":
        start_dt = now_utc - timedelta(days=30)
        ingest_mode = "30d_window"
    elif args.mode == "backfill":
        if not args.start_date:
            print("ERROR: --mode backfill requires --start-date YYYY-MM-DD", file=sys.stderr)
            return 1
        start_dt = _parse_iso_day(args.start_date, end_of_day=False)
        end_dt = _parse_iso_day(args.end_date, end_of_day=True) if args.end_date else now_utc
        ingest_mode = "historical_backfill"
    else:
        lookback = int(args.since_days or 3)
        start_dt = now_utc - timedelta(days=lookback)
        ingest_mode = "daily_incremental"

    # -------------------------------------------------------------------------
    # Step 1: Ingest raw posts into persistent CorpusStore (idempotent upsert)
    # -------------------------------------------------------------------------
    source_telemetry: list[dict[str, Any]] = []
    added_count = 0
    skipped_count = 0

    if args.analyze_only:
        print("[1/4] --analyze-only set: skipping network fetch; using existing data/archive/corpus.jsonl", flush=True)
    elif args.input_raw:
        raw_path = Path(args.input_raw)
        raw_bundle = json.loads(raw_path.read_text(encoding="utf-8"))
        raw_posts = raw_bundle.get("posts", [])
        source_telemetry = raw_bundle.get("sources", [])
        added_count, skipped_count, _ = store.upsert_raw_posts(raw_posts, ingest_mode=ingest_mode)
        print(
            f"[1/4] Ingested {raw_path}: +{added_count} new posts archived ({skipped_count} duplicates skipped)",
            flush=True,
        )
    else:
        raw_posts, source_telemetry, raw_path = fetch_all_sources(
            sources_cfg_path,
            output_dir=REPO_ROOT / "data" / "raw",
            run_date=run_date,
            start_dt=start_dt,
            end_dt=end_dt,
            max_posts=args.max_fetch,
            file_prefix=f"posts_{args.mode}",
        )
        added_count, skipped_count, _ = store.upsert_raw_posts(raw_posts, ingest_mode=ingest_mode)
        print(
            f"[1/4] Mode={args.mode} ({start_dt.strftime('%Y-%m-%d')} -> {end_dt.strftime('%Y-%m-%d')}): "
            f"fetched {len(raw_posts)} dining-relevant posts -> +{added_count} new in archive ({skipped_count} already archived)",
            flush=True,
        )
        for s in source_telemetry:
            print(f"      - {s['source']}: {s['status']} ({s['note']})", flush=True)

    db_state = store.get_state()
    print(
        f"      Archive totals: {db_state['total_archived']} stored | "
        f"{db_state['analyzed_count']} analyzed | {db_state['pending_analysis_count']} pending",
        flush=True,
    )

    if args.fetch_only:
        print("DONE (--fetch-only): archive updated cleanly.", flush=True)
        return 0

    # -------------------------------------------------------------------------
    # Step 2: Checkpointed Stage 1 LLM Tagging on pending posts only
    # -------------------------------------------------------------------------
    analyst_cfg = _resolve_model_config(
        "ANALYST", args.analyst_provider, args.analyst_model, args.mock, default_temp=0.1
    )
    analyst_router = PluggableLLMRouter(analyst_cfg)
    prompt_v2 = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "analyst_v3_multitag.md")

    print(
        f"[2/4] Tagging pending archive rows ({ACTIVE_PROMPT_VERSION}) via {analyst_cfg.provider}/{analyst_cfg.model} ...",
        flush=True,
    )
    _, analyst_telemetry = analyze_pending_corpus(
        store,
        router=analyst_router,
        system_prompt=prompt_v2,
        prompt_version=ACTIVE_PROMPT_VERSION,
        batch_size=args.batch_size,
        max_analyze=args.max_analyze,
        reanalyze_older_prompt=args.reanalyze_older,
    )

    # Reload full analyzed archive for deterministic cumulative + time-series analytics
    all_analyzed = store.get_analyzed()
    if not all_analyzed:
        print("ERROR: Zero analyzed records in corpus archive.", file=sys.stderr)
        return 1

    stats_all = compute_deterministic_stats(all_analyzed)
    time_series = compute_time_series(all_analyzed)
    db_state = store.get_state()

    # Optional Prompt v1 baseline comparison on a representative slice (up to 90 newest records)
    v1_records: list[dict[str, Any]] | None = None
    v1_summary: dict[str, Any] | None = None
    compare_slice = all_analyzed[:90]
    if args.compare_prompts:
        prompt_v1 = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "analyst_v1_baseline.md")
        print(
            f"      Running baseline Prompt v1 comparison on {len(compare_slice)} recent archived posts ...",
            flush=True,
        )
        v1_records, v1_telemetry = analyze_posts_in_batches(
            compare_slice,
            router=analyst_router,
            system_prompt=prompt_v1,
            prompt_version="v1",
            batch_size=args.batch_size,
            pace_delay_sec=1.0,
        )
        stats_v1 = compute_deterministic_stats(v1_records)
        v1_grounding = verify_evidence_grounding(v1_records)
        v2_slice_stats = compute_deterministic_stats(compare_slice)
        v2_slice_grounding = verify_evidence_grounding(compare_slice)
        disagreements = sum(
            1
            for r1, r2 in zip(v1_records, compare_slice)
            if r1["sentiment"] != r2["sentiment"] or r1["pain_point_tag"] != r2["pain_point_tag"]
        )
        v1_summary = {
            "sample_size": len(compare_slice),
            "telemetry": v1_telemetry,
            "v1_sarcasm_detected": stats_v1["sarcasm_detected_count"],
            "v1_irrelevant_filtered": stats_v1["irrelevant_filtered"],
            "v2_irrelevant_filtered": v2_slice_stats["irrelevant_filtered"],
            "v1_grounding_rate_pct": v1_grounding["grounding_rate_pct"],
            "v2_grounding_rate_pct": v2_slice_grounding["grounding_rate_pct"],
            "grounding_rate_pct": v1_grounding["grounding_rate_pct"],
            "irrelevant_filtered": stats_v1["irrelevant_filtered"],
            "v1_vs_v2_disagreements": disagreements,
        }

    # -------------------------------------------------------------------------
    # Step 3: Analytical Confirmation Gate across the FULL analyzed archive
    # -------------------------------------------------------------------------
    print("[3/4] Running Analytical Confirmation checks across full analyzed archive ...", flush=True)
    grounding_check = verify_evidence_grounding(all_analyzed)
    skew_check = check_engagement_skew(all_analyzed)

    audit_csv_path = REPO_ROOT / "data" / "audit" / f"audit_sample_{run_date}.csv"
    export_human_audit_sample(
        compare_slice if v1_records else all_analyzed,
        output_csv=audit_csv_path,
        v1_records=v1_records,
        sample_size=30,
    )

    # Preserve previously confirmed human audit or prior v1/v2 comparison if not rerun today
    latest_report_path = REPO_ROOT / "site" / "data" / "latest-report.json"
    existing_human_audit: dict[str, Any] = {
        "status": "pending_human_review",
        "audit_csv": str(audit_csv_path.relative_to(REPO_ROOT)),
        "note": "30-post stratified audit sheet exported for human verification.",
    }
    if latest_report_path.is_file():
        try:
            prev = json.loads(latest_report_path.read_text(encoding="utf-8"))
            prev_ac = prev.get("analytical_confirmation", {})
            if prev_ac.get("human_audit", {}).get("status") == "confirmed":
                existing_human_audit = prev_ac["human_audit"]
            if v1_summary is None and prev_ac.get("prompt_comparison_v1_vs_v2"):
                v1_summary = prev_ac["prompt_comparison_v1_vs_v2"]
            if not source_telemetry and prev.get("data_sources"):
                source_telemetry = prev["data_sources"]
        except json.JSONDecodeError:
            pass

    print(
        f"      - Evidence Grounding: {grounding_check['grounding_rate_pct']}% verbatim "
        f"({grounding_check['quotes_grounded_verbatim']}/{grounding_check['quotes_checked']})",
        flush=True,
    )
    print(f"      - Engagement Skew: {skew_check['recommendation']}", flush=True)

    # -------------------------------------------------------------------------
    # Step 4: Stage 2 Tertia Muse Targeted Marketing Generation + Brand Firewall
    # -------------------------------------------------------------------------
    creative_cfg = _resolve_model_config(
        "CREATIVE", args.creative_provider, args.creative_model, args.mock, default_temp=0.65
    )
    creative_router = PluggableLLMRouter(creative_cfg)
    creative_prompt = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "creative_tertia_muse.md")

    print(f"[4/4] Running Stage 2 Tertia Muse on {creative_cfg.provider}/{creative_cfg.model} ...", flush=True)
    campaign, guardrail_report, creative_telemetry = generate_targeted_campaign(
        stats=stats_all,
        brand_bible=brand_bible,
        system_prompt=creative_prompt,
        router=creative_router,
        site_domain=site_domain,
        run_date=run_date,
    )
    print(
        f"      - Brand Firewall: {'PASSED (0 banned terms)' if guardrail_report['final_passed'] else 'VIOLATIONS REMAINING'} "
        f"(auto_repair={guardrail_report['auto_repair_triggered']})",
        flush=True,
    )

    processed_dir = REPO_ROOT / "data" / "processed"
    processed_dir.mkdir(parents=True, exist_ok=True)
    (processed_dir / f"summary_{run_date}.json").write_text(
        json.dumps(
            {
                "run_date": run_date,
                "mode": args.mode,
                "archive_state": db_state,
                "stats": stats_all,
                "time_series": time_series,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    dashboard_payload: dict[str, Any] = {
        "schema_version": "1.1",
        "brand": brand_bible["brand_name"],
        "agent_name": "Tertia Muse",
        "run_date": run_date,
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "site_domain": site_domain,
        "cadence": "daily",
        "ingest_mode": ingest_mode,
        "is_mock_run": args.mock or analyst_cfg.provider == "mock" or creative_cfg.provider == "mock",
        "archive_database": {
            "total_archived": db_state["total_archived"],
            "analyzed_count": db_state["analyzed_count"],
            "pending_analysis_count": db_state["pending_analysis_count"],
            "new_added_this_run": added_count,
            "date_coverage": db_state["date_coverage"],
            "source_counts": db_state["source_counts"],
            "prompt_version_counts": db_state["prompt_version_counts"],
        },
        "model_routing": {
            "stage_1_analyst": {
                "provider": analyst_cfg.provider,
                "configured_model": analyst_cfg.model,
                "model": analyst_router.active_model,
                "prompt_version": ACTIVE_PROMPT_VERSION,
                "newly_analyzed_posts": analyst_telemetry["posts_processed"],
                "input_tokens": analyst_telemetry["input_tokens"],
                "output_tokens": analyst_telemetry["output_tokens"],
                "latency_ms": analyst_telemetry["latency_ms"],
            },
            "stage_2_creative": {
                "provider": creative_cfg.provider,
                "configured_model": creative_cfg.model,
                "model": creative_router.active_model,
                "input_tokens": creative_telemetry["input_tokens"],
                "output_tokens": creative_telemetry["output_tokens"],
                "latency_ms": creative_telemetry["latency_ms"],
            },
        },
        "data_sources": source_telemetry,
        "listening_analytics": stats_all,
        "time_series": time_series,
        "recent_samples": _build_recent_samples(all_analyzed, cap=45),
        "analytical_confirmation": {
            "evidence_grounding": grounding_check,
            "engagement_skew": skew_check,
            "brand_firewall": guardrail_report,
            "prompt_comparison_v1_vs_v2": v1_summary,
            "human_audit": existing_human_audit,
        },
        "targeted_marketing_campaign": campaign,
    }

    latest_report_path.parent.mkdir(parents=True, exist_ok=True)
    latest_report_path.write_text(json.dumps(dashboard_payload, indent=2, ensure_ascii=False), encoding="utf-8")

    # Also refresh compact client-side corpus explorer JSON for multi-tag Workbench filtering
    explorer_path = REPO_ROOT / "site" / "data" / "corpus-explorer.json"
    compact_rows = [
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
        for r in all_analyzed
    ]
    explorer_path.write_text(
        json.dumps(
            {
                "schema_version": "3.0",
                "total_records": len(compact_rows),
                "state": db_state,
                "records": compact_rows,
            },
            ensure_ascii=False,
            separators=(",", ":"),
        ),
        encoding="utf-8",
    )
    print(f"DONE -> Live dashboard JSON updated at {latest_report_path} (+ {len(compact_rows)} rows in {explorer_path})", flush=True)
    return 0


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Tertia Muse — Persistent Corpus & Closed-Loop Social Media AI Agent")
    parser.add_argument("--mode", choices=("daily", "30d", "backfill"), default="daily", help="Ingestion window mode")
    parser.add_argument("--since-days", type=int, help="Override lookback days for daily mode (default: 3)")
    parser.add_argument("--start-date", help="Backfill start date YYYY-MM-DD (UTC)")
    parser.add_argument("--end-date", help="Backfill end date YYYY-MM-DD (UTC)")
    parser.add_argument("--max-fetch", type=int, help="Optional cap on fetched posts for a single run")
    parser.add_argument("--max-analyze", type=int, help="Optional cap on pending posts tagged in a single run")
    parser.add_argument("--fetch-only", action="store_true", help="Only fetch and upsert into corpus.jsonl without LLM calls")
    parser.add_argument("--analyze-only", action="store_true", help="Skip fetching and tag pending rows in corpus.jsonl")
    parser.add_argument("--reanalyze-older", action="store_true", help="Re-tag rows analyzed with an older prompt version")
    parser.add_argument("--date", help="Override run date tag (YYYY-MM-DD)")
    parser.add_argument("--input-raw", help="Ingest an existing raw JSON file into corpus.jsonl")
    parser.add_argument("--batch-size", type=int, default=30, help="Posts per Stage 1 LLM batch (default: 30)")
    parser.add_argument("--compare-prompts", action="store_true", help="Run Prompt v1 baseline comparison on 90-post sample")
    parser.add_argument("--score-audit", help="Score a completed human audit CSV and update latest-report.json")
    parser.add_argument("--mock", action="store_true", help="Use deterministic local mock LLM (offline dry-run)")
    parser.add_argument("--analyst-provider", help="Override Stage 1 provider")
    parser.add_argument("--analyst-model", help="Override Stage 1 model ID")
    parser.add_argument("--creative-provider", help="Override Stage 2 provider")
    parser.add_argument("--creative-model", help="Override Stage 2 model ID")
    return parser.parse_args(argv)


if __name__ == "__main__":
    raise SystemExit(run_pipeline(parse_args()))
