"""
Stage 1 — Social Listening Analyst + Deterministic Python Statistics Engine.

Key separation of concerns (eliminates LLM arithmetic hallucinations):
  - LLM classifies individual posts (sentiment, pain_point_tag, is_sarcasm, verbatim evidence_quote).
  - Deterministic Python computes ALL counts, shares, rankings, means, and medians.
"""

from __future__ import annotations

import json
import statistics
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

from agent.llm_router import PluggableLLMRouter

VALID_SENTIMENTS = {"positive", "neutral", "negative"}
VALID_TAGS = {
    "FAKE_MEAT_FATIGUE",
    "COLD_SALAD_STEREOTYPE",
    "PREACHY_LABEL_BACKLASH",
    "DATE_NIGHT_DOUBT",
    "PRICE_VALUE_CONCERN",
    "FLAVOR_WONDER_PRAISE",
    "OTHER_IRRELEVANT",
}
PAIN_POINT_ONLY_TAGS = {
    "FAKE_MEAT_FATIGUE",
    "COLD_SALAD_STEREOTYPE",
    "PREACHY_LABEL_BACKLASH",
    "DATE_NIGHT_DOUBT",
    "PRICE_VALUE_CONCERN",
}


def analyze_posts_in_batches(
    posts: list[dict[str, Any]],
    *,
    router: PluggableLLMRouter,
    system_prompt: str,
    prompt_version: str = "v2",
    batch_size: int = 15,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Run Stage 1 LLM classification in compact batches suited for free-tier RPM limits."""
    by_id = {p["post_id"]: p for p in posts}
    merged_records: list[dict[str, Any]] = []
    total_in_tokens = 0
    total_out_tokens = 0
    total_latency_ms = 0
    batch_count = 0

    for start in range(0, len(posts), batch_size):
        chunk = posts[start : start + batch_size]
        batch_count += 1
        compact_input = [
            {
                "post_id": p["post_id"],
                "source": p["source"],
                "text": p["text"],
            }
            for p in chunk
        ]
        user_prompt = (
            "Analyze the following anonymized public social media posts and return the required JSON object.\n\n"
            + json.dumps(compact_input, ensure_ascii=False, indent=2)
        )
        resp = router.generate(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            expect_json=True,
            mock_context={"mode": "analyst", "posts": chunk, "prompt_version": prompt_version},
        )
        print(
            f"        batch {batch_count}: {len(chunk)} posts | {resp.latency_ms}ms | "
            f"in={resp.input_tokens} out={resp.output_tokens}",
            flush=True,
        )
        total_in_tokens += resp.input_tokens
        total_out_tokens += resp.output_tokens
        total_latency_ms += resp.latency_ms

        raw_results = resp.parsed_json.get("results") if isinstance(resp.parsed_json, dict) else resp.parsed_json
        if not isinstance(raw_results, list):
            raw_results = []

        returned_by_id = {}
        for item in raw_results:
            if isinstance(item, dict) and item.get("post_id"):
                returned_by_id[str(item["post_id"])] = item

        for p in chunk:
            pid = p["post_id"]
            item = returned_by_id.get(pid, {})
            sentiment = str(item.get("sentiment", "neutral")).strip().lower()
            if sentiment not in VALID_SENTIMENTS:
                sentiment = "neutral"
            tag = str(item.get("pain_point_tag", "OTHER_IRRELEVANT")).strip().upper()
            if tag not in VALID_TAGS:
                tag = "OTHER_IRRELEVANT"
            is_sarcasm = bool(item.get("is_sarcasm", False))
            quote = str(item.get("evidence_quote") or "").strip()
            try:
                conf = max(0.0, min(1.0, float(item.get("confidence", 0.5))))
            except (TypeError, ValueError):
                conf = 0.5

            merged_records.append(
                {
                    "post_id": pid,
                    "source": by_id[pid]["source"],
                    "query_or_channel": by_id[pid]["query_or_channel"],
                    "author_anon": by_id[pid]["author_anon"],
                    "created_at": by_id[pid]["created_at"],
                    "text": by_id[pid]["text"],
                    "engagement_total": int(by_id[pid].get("engagement_total", 0)),
                    "permalink": by_id[pid].get("permalink", ""),
                    "sentiment": sentiment,
                    "pain_point_tag": tag,
                    "is_sarcasm": is_sarcasm,
                    "evidence_quote": quote,
                    "confidence": round(conf, 3),
                }
            )

    telemetry = {
        "prompt_version": prompt_version,
        "provider": router.config.provider,
        "model": router.config.model,
        "batches": batch_count,
        "posts_processed": len(merged_records),
        "input_tokens": total_in_tokens,
        "output_tokens": total_out_tokens,
        "latency_ms": total_latency_ms,
    }
    return merged_records, telemetry


def compute_deterministic_stats(records: list[dict[str, Any]]) -> dict[str, Any]:
    """Deterministically compute all metrics in Python (zero LLM arithmetic)."""
    total = len(records)
    relevant = [r for r in records if r["pain_point_tag"] != "OTHER_IRRELEVANT"]
    irrelevant_count = total - len(relevant)

    sentiment_counts = Counter(r["sentiment"] for r in relevant)
    tag_counts = Counter(r["pain_point_tag"] for r in relevant)
    source_counts = Counter(r["source"] for r in records)
    sarcasm_count = sum(1 for r in relevant if r["is_sarcasm"])

    engagements_all = [int(r.get("engagement_total", 0)) for r in relevant]
    mean_eng = round(statistics.fmean(engagements_all), 2) if engagements_all else 0.0
    median_eng = round(statistics.median(engagements_all), 2) if engagements_all else 0.0

    by_tag_eng: dict[str, list[int]] = defaultdict(list)
    by_tag_quotes: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for r in relevant:
        t = r["pain_point_tag"]
        by_tag_eng[t].append(int(r.get("engagement_total", 0)))
        if r.get("evidence_quote"):
            by_tag_quotes[t].append(
                {
                    "post_id": r["post_id"],
                    "source": r["source"],
                    "author_anon": r["author_anon"],
                    "quote": r["evidence_quote"],
                    "sentiment": r["sentiment"],
                    "is_sarcasm": r["is_sarcasm"],
                    "engagement_total": r["engagement_total"],
                }
            )

    rel_n = len(relevant) or 1
    tag_breakdown: list[dict[str, Any]] = []
    for tag, cnt in tag_counts.most_common():
        vals = by_tag_eng[tag]
        quotes_sorted = sorted(by_tag_quotes[tag], key=lambda x: x["engagement_total"], reverse=True)
        tag_breakdown.append(
            {
                "tag": tag,
                "count": cnt,
                "share_of_relevant_pct": round(cnt / rel_n * 100, 1),
                "mean_engagement": round(statistics.fmean(vals), 2) if vals else 0.0,
                "median_engagement": round(statistics.median(vals), 2) if vals else 0.0,
                "top_quotes": quotes_sorted[:3],
            }
        )

    pain_point_ranking = [row for row in tag_breakdown if row["tag"] in PAIN_POINT_ONLY_TAGS]
    if not pain_point_ranking:
        pain_point_ranking = tag_breakdown[:2]

    return {
        "total_posts_fetched": total,
        "relevant_posts": len(relevant),
        "irrelevant_filtered": irrelevant_count,
        "noise_ratio_pct": round((irrelevant_count / total * 100), 1) if total else 0.0,
        "sarcasm_detected_count": sarcasm_count,
        "sarcasm_rate_pct": round((sarcasm_count / rel_n * 100), 1) if relevant else 0.0,
        "sentiment_distribution": {
            s: {
                "count": sentiment_counts.get(s, 0),
                "pct": round(sentiment_counts.get(s, 0) / rel_n * 100, 1) if relevant else 0.0,
            }
            for s in ("positive", "neutral", "negative")
        },
        "source_distribution": dict(source_counts),
        "engagement_summary": {
            "mean": mean_eng,
            "median": median_eng,
            "max": max(engagements_all) if engagements_all else 0,
            "mean_to_median_ratio": round(mean_eng / median_eng, 2) if median_eng > 0 else (round(mean_eng, 2) if mean_eng > 0 else 1.0),
        },
        "tag_breakdown": tag_breakdown,
        "top_pain_points": [row["tag"] for row in pain_point_ranking[:2]],
        "pain_point_ranking": pain_point_ranking,
    }


def load_prompt_text(path: Path) -> str:
    return path.read_text(encoding="utf-8").strip()
