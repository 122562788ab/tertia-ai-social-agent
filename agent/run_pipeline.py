"""
Tertia Muse — End-to-End Daily Closed-Loop Pipeline Orchestrator.

Usage examples:
  # 1. Standard daily run (reads .env or GitHub Actions Secrets):
  python3 -m agent.run_pipeline

  # 2. Offline dry-run with real open social fetching + deterministic mock LLM:
  python3 -m agent.run_pipeline --mock

  # 3. Prompt Engineering A/B Experiment (v1 baseline vs v2 refined + 30-post Human Audit CSV):
  python3 -m agent.run_pipeline --compare-prompts

  # 4. Mix-and-match pluggable models via CLI flags:
  python3 -m agent.run_pipeline --analyst-provider gemini --analyst-model gemini-4-hydrogen \
      --creative-provider gemini --creative-model gemini-4-neon

  # 5. Score completed 30-post Human Audit CSV and merge verified metrics into site/data/latest-report.json:
  python3 -m agent.run_pipeline --score-audit data/audit/audit_sample_2026-12-25.csv
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from agent.analyze_listening import analyze_posts_in_batches, compute_deterministic_stats, load_prompt_text
from agent.confirm_audit import (
    check_engagement_skew,
    export_human_audit_sample,
    score_human_audit_csv,
    verify_evidence_grounding,
)
from agent.env_loader import load_dotenv
from agent.fetch_social import fetch_all_sources
from agent.generate_marketing import generate_targeted_campaign
from agent.llm_router import ModelConfig, PluggableLLMRouter

REPO_ROOT = Path(__file__).resolve().parent.parent


def _resolve_model_config(stage: str, provider_override: str | None, model_override: str | None, force_mock: bool, default_temp: float) -> ModelConfig:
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


def run_pipeline(args: argparse.Namespace) -> int:
    load_dotenv(REPO_ROOT / ".env")

    if args.score_audit:
        return _merge_human_audit_into_latest(Path(args.score_audit))

    run_date = args.date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    site_domain = os.environ.get("TERTIA_SITE_DOMAIN", "https://tertia-dining.example.com").strip()

    brand_bible = json.loads((REPO_ROOT / "config" / "tertia_brand_bible.json").read_text(encoding="utf-8"))
    sources_cfg_path = REPO_ROOT / "config" / "sources.json"

    # -------------------------------------------------------------------------
    # Step 1: Fetch compliant open social discussions (or reuse existing raw JSON)
    # -------------------------------------------------------------------------
    if args.input_raw:
        raw_path = Path(args.input_raw)
        raw_bundle = json.loads(raw_path.read_text(encoding="utf-8"))
        posts = raw_bundle.get("posts", [])
        source_telemetry = raw_bundle.get("sources", [])
        print(f"[1/4] Loaded {len(posts)} cached anonymized posts from {raw_path}")
    else:
        posts, source_telemetry, raw_path = fetch_all_sources(
            sources_cfg_path,
            output_dir=REPO_ROOT / "data" / "raw",
            run_date=run_date,
        )
        print(f"[1/4] Fetched & deduplicated {len(posts)} anonymized posts -> {raw_path}")
        for s in source_telemetry:
            print(f"      - {s['source']}: {s['status']} ({s['note']})")

    if not posts:
        print("ERROR: Zero posts fetched. Check network access or supply --input-raw.", file=sys.stderr)
        return 1

    # -------------------------------------------------------------------------
    # Step 2: Stage 1 Listening Analyst (+ optional v1 vs v2 comparison)
    # -------------------------------------------------------------------------
    analyst_cfg = _resolve_model_config(
        "ANALYST", args.analyst_provider, args.analyst_model, args.mock, default_temp=0.1
    )
    analyst_router = PluggableLLMRouter(analyst_cfg)
    prompt_v2 = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "analyst_v2_refined.md")

    print(f"[2/4] Running Stage 1 Analyst (v2) on {analyst_cfg.provider}/{analyst_cfg.model} ...")
    v2_records, v2_telemetry = analyze_posts_in_batches(
        posts,
        router=analyst_router,
        system_prompt=prompt_v2,
        prompt_version="v2",
        batch_size=args.batch_size,
    )
    stats_v2 = compute_deterministic_stats(v2_records)

    v1_records: list[dict[str, Any]] | None = None
    v1_summary: dict[str, Any] | None = None
    if args.compare_prompts:
        prompt_v1 = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "analyst_v1_baseline.md")
        print(f"      Running baseline Prompt v1 comparison on {analyst_cfg.provider}/{analyst_cfg.model} ...")
        v1_records, v1_telemetry = analyze_posts_in_batches(
            posts,
            router=analyst_router,
            system_prompt=prompt_v1,
            prompt_version="v1",
            batch_size=args.batch_size,
        )
        stats_v1 = compute_deterministic_stats(v1_records)
        v1_grounding = verify_evidence_grounding(v1_records)
        disagreements = sum(
            1
            for r1, r2 in zip(v1_records, v2_records)
            if r1["sentiment"] != r2["sentiment"] or r1["pain_point_tag"] != r2["pain_point_tag"]
        )
        v1_summary = {
            "telemetry": v1_telemetry,
            "sarcasm_detected_count": stats_v1["sarcasm_detected_count"],
            "irrelevant_filtered": stats_v1["irrelevant_filtered"],
            "grounding_rate_pct": v1_grounding["grounding_rate_pct"],
            "v1_vs_v2_disagreements": disagreements,
        }

    # -------------------------------------------------------------------------
    # Step 3: Analytical Confirmation Gate
    # -------------------------------------------------------------------------
    print("[3/4] Running Analytical Confirmation verification checks ...")
    grounding_check = verify_evidence_grounding(v2_records)
    skew_check = check_engagement_skew(v2_records)

    audit_csv_path = REPO_ROOT / "data" / "audit" / f"audit_sample_{run_date}.csv"
    export_human_audit_sample(
        v2_records,
        output_csv=audit_csv_path,
        v1_records=v1_records,
        sample_size=30,
    )

    # Preserve previously scored human audit if one exists in site/data/latest-report.json
    existing_human_audit: dict[str, Any] = {
        "status": "pending_human_review",
        "audit_csv": str(audit_csv_path.relative_to(REPO_ROOT)),
        "note": "30-post stratified audit sheet exported for human verification.",
    }
    latest_report_path = REPO_ROOT / "site" / "data" / "latest-report.json"
    if latest_report_path.is_file():
        try:
            prev = json.loads(latest_report_path.read_text(encoding="utf-8"))
            prev_audit = prev.get("analytical_confirmation", {}).get("human_audit", {})
            if prev_audit.get("status") == "confirmed":
                existing_human_audit = prev_audit
        except json.JSONDecodeError:
            pass

    print(
        f"      - Evidence Grounding: {grounding_check['grounding_rate_pct']}% verbatim "
        f"({grounding_check['quotes_grounded_verbatim']}/{grounding_check['quotes_checked']})"
    )
    print(f"      - Engagement Skew: {skew_check['recommendation']}")

    # -------------------------------------------------------------------------
    # Step 4: Stage 2 Tertia Muse Targeted Marketing Generation + Brand Firewall
    # -------------------------------------------------------------------------
    creative_cfg = _resolve_model_config(
        "CREATIVE", args.creative_provider, args.creative_model, args.mock, default_temp=0.65
    )
    creative_router = PluggableLLMRouter(creative_cfg)
    creative_prompt = load_prompt_text(REPO_ROOT / "agent" / "prompts" / "creative_tertia_muse.md")

    print(f"[4/4] Running Stage 2 Tertia Muse on {creative_cfg.provider}/{creative_cfg.model} ...")
    campaign, guardrail_report, creative_telemetry = generate_targeted_campaign(
        stats=stats_v2,
        brand_bible=brand_bible,
        system_prompt=creative_prompt,
        router=creative_router,
        site_domain=site_domain,
        run_date=run_date,
    )
    print(
        f"      - Brand Firewall: {'PASSED (0 banned terms)' if guardrail_report['final_passed'] else 'VIOLATIONS REMAINING'} "
        f"(auto_repair={guardrail_report['auto_repair_triggered']})"
    )

    # Persist processed snapshot + live dashboard JSON
    processed_dir = REPO_ROOT / "data" / "processed"
    processed_dir.mkdir(parents=True, exist_ok=True)
    (processed_dir / f"analysis_{run_date}.json").write_text(
        json.dumps(
            {
                "run_date": run_date,
                "analyst_telemetry": v2_telemetry,
                "stats": stats_v2,
                "records": v2_records,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    dashboard_payload: dict[str, Any] = {
        "schema_version": "1.0",
        "brand": brand_bible["brand_name"],
        "agent_name": "Tertia Muse",
        "run_date": run_date,
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "site_domain": site_domain,
        "cadence": "daily",
        "is_mock_run": args.mock or analyst_cfg.provider == "mock" or creative_cfg.provider == "mock",
        "model_routing": {
            "stage_1_analyst": {
                "provider": analyst_cfg.provider,
                "configured_model": analyst_cfg.model,
                "model": analyst_router.active_model,
                "input_tokens": v2_telemetry["input_tokens"],
                "output_tokens": v2_telemetry["output_tokens"],
                "latency_ms": v2_telemetry["latency_ms"],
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
        "listening_analytics": stats_v2,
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
    print(f"DONE -> Live dashboard JSON written to {latest_report_path}")
    return 0


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Tertia Muse — Closed-Loop Social Media AI Agent")
    parser.add_argument("--date", help="Override run date tag (YYYY-MM-DD)")
    parser.add_argument("--input-raw", help="Path to an existing data/raw/posts_*.json file to skip fetching")
    parser.add_argument("--batch-size", type=int, default=15, help="Posts per Stage 1 LLM batch (default: 15)")
    parser.add_argument("--compare-prompts", action="store_true", help="Run both v1 baseline and v2 refined prompts")
    parser.add_argument("--score-audit", help="Score a completed human audit CSV and update latest-report.json")
    parser.add_argument("--mock", action="store_true", help="Use deterministic local mock LLM (offline dry-run)")
    parser.add_argument("--analyst-provider", help="Override Stage 1 provider (gemini/openai/openai_compatible/anthropic/mock)")
    parser.add_argument("--analyst-model", help="Override Stage 1 model ID")
    parser.add_argument("--creative-provider", help="Override Stage 2 provider")
    parser.add_argument("--creative-model", help="Override Stage 2 model ID")
    return parser.parse_args(argv)


if __name__ == "__main__":
    raise SystemExit(run_pipeline(parse_args()))
