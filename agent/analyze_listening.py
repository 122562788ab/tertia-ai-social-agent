"""
Stage 1 — Social Listening Analyst + Checkpointed Corpus Tagging + Deterministic Python Statistics.

Key separation of concerns (eliminates LLM arithmetic hallucinations):
  - LLM classifies individual posts (sentiment, pain_point_tag, is_sarcasm, verbatim evidence_quote).
  - Checkpointed batches immediately persist into `CorpusStore` (`data/archive/corpus.jsonl`).
  - Deterministic Python computes ALL cumulative counts, shares, rankings, means, medians, and daily time-series.
"""

from __future__ import annotations

import json
import statistics
import time
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Callable

from agent.corpus_store import CorpusStore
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
VALID_TOPIC_TAGS = {
    "MOCK_MEAT",
    "BLAND_FLAVOR",
    "MONOTONOUS_MENU",
    "HEALTH_LIGHTNESS",
    "HOME_RECIPE_DIY",
    "PRICE_VALUE",
    "DATE_SOCIAL_FIT",
    "PREACHY_LABELS",
    "MUSHROOM_CRAFT",
    "DINING_AMBIANCE",
}


def analyze_posts_in_batches(
    posts: list[dict[str, Any]],
    *,
    router: PluggableLLMRouter,
    system_prompt: str,
    prompt_version: str = "v3.0",
    batch_size: int = 30,
    on_batch_complete: Callable[[list[dict[str, Any]], str, str], None] | None = None,
    pace_delay_sec: float = 1.0,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Run Stage 1 LLM classification in compact batches with optional checkpoint callback."""
    by_id = {p["post_id"]: p for p in posts}
    merged_records: list[dict[str, Any]] = []
    total_in_tokens = 0
    total_out_tokens = 0
    total_latency_ms = 0
    total_batches = (len(posts) + batch_size - 1) // batch_size if posts else 0

    for batch_idx, start in enumerate(range(0, len(posts), batch_size), start=1):
        chunk = posts[start : start + batch_size]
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
            f"        batch {batch_idx}/{total_batches}: {len(chunk)} posts | {resp.provider}/{resp.model} | "
            f"{resp.latency_ms}ms | in={resp.input_tokens} out={resp.output_tokens}",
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

        batch_merged: list[dict[str, Any]] = []
        for p in chunk:
            pid = p["post_id"]
            item = returned_by_id.get(pid, {})
            sentiment = str(item.get("sentiment", "neutral")).strip().lower()
            if sentiment not in VALID_SENTIMENTS:
                sentiment = "neutral"
            tag = str(item.get("pain_point_tag", "OTHER_IRRELEVANT")).strip().upper()
            if tag not in VALID_TAGS:
                tag = "OTHER_IRRELEVANT"
            raw_topics = item.get("topic_tags") or []
            if isinstance(raw_topics, str):
                raw_topics = [x.strip() for x in raw_topics.split(",") if x.strip()]
            topic_tags: list[str] = []
            for t in raw_topics:
                clean_t = str(t).strip().upper()
                if clean_t in VALID_TOPIC_TAGS and clean_t not in topic_tags:
                    topic_tags.append(clean_t)
            is_sarcasm = bool(item.get("is_sarcasm", False))
            quote = str(item.get("evidence_quote") or "").strip()
            try:
                conf = max(0.0, min(1.0, float(item.get("confidence", 0.5))))
            except (TypeError, ValueError):
                conf = 0.5

            rec = {
                "post_id": pid,
                "source": by_id[pid]["source"],
                "query_or_channel": by_id[pid].get("query_or_channel", ""),
                "author_anon": by_id[pid].get("author_anon", "anon"),
                "created_at": by_id[pid].get("published_at") or by_id[pid].get("created_at", ""),
                "published_at": by_id[pid].get("published_at") or by_id[pid].get("created_at", ""),
                "published_date": by_id[pid].get("published_date", ""),
                "text": by_id[pid]["text"],
                "engagement_total": int(by_id[pid].get("engagement_total", 0)),
                "permalink": by_id[pid].get("permalink", ""),
                "sentiment": sentiment,
                "pain_point_tag": tag,
                "topic_tags": topic_tags[:3],
                "is_sarcasm": is_sarcasm,
                "evidence_quote": quote,
                "confidence": round(conf, 3),
            }
            batch_merged.append(rec)
            merged_records.append(rec)

        if on_batch_complete is not None:
            on_batch_complete(batch_merged, resp.provider, resp.model)

        if pace_delay_sec > 0 and batch_idx < total_batches and router.config.provider != "mock":
            time.sleep(pace_delay_sec)

    telemetry = {
        "prompt_version": prompt_version,
        "provider": router.config.provider,
        "model": router.active_model,
        "batches": total_batches,
        "posts_processed": len(merged_records),
        "input_tokens": total_in_tokens,
        "output_tokens": total_out_tokens,
        "latency_ms": total_latency_ms,
    }
    return merged_records, telemetry


def analyze_pending_corpus(
    store: CorpusStore,
    *,
    router: PluggableLLMRouter,
    system_prompt: str,
    prompt_version: str = "v2.1",
    batch_size: int = 30,
    max_analyze: int | None = None,
    reanalyze_older_prompt: bool = False,
) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Tag pending records in CorpusStore with atomic checkpoint save after every batch."""
    pending = store.get_pending(
        limit=max_analyze,
        reanalyze_older_prompt=prompt_version if reanalyze_older_prompt else None,
    )
    if not pending:
        return [], {
            "prompt_version": prompt_version,
            "provider": router.config.provider,
            "model": router.active_model,
            "batches": 0,
            "posts_processed": 0,
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_ms": 0,
        }

    def checkpoint_cb(batch_rows: list[dict[str, Any]], provider: str, model: str) -> None:
        store.save_analysis_batch(
            batch_rows,
            prompt_version=prompt_version,
            provider_used=provider,
            model_used=model,
        )

    return analyze_posts_in_batches(
        pending,
        router=router,
        system_prompt=system_prompt,
        prompt_version=prompt_version,
        batch_size=batch_size,
        on_batch_complete=checkpoint_cb,
        pace_delay_sec=1.0,
    )


def compute_deterministic_stats(records: list[dict[str, Any]]) -> dict[str, Any]:
    """Deterministically compute all metrics in Python (zero LLM arithmetic)."""
    total = len(records)
    relevant = [r for r in records if r.get("pain_point_tag") and r["pain_point_tag"] != "OTHER_IRRELEVANT"]
    irrelevant_count = total - len(relevant)

    sentiment_counts = Counter(r["sentiment"] for r in relevant)
    tag_counts = Counter(r["pain_point_tag"] for r in relevant)
    source_counts = Counter(r["source"] for r in records)
    sarcasm_count = sum(1 for r in relevant if r.get("is_sarcasm"))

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
                    "published_date": r.get("published_date", ""),
                    "quote": r["evidence_quote"],
                    "sentiment": r["sentiment"],
                    "is_sarcasm": bool(r.get("is_sarcasm", False)),
                    "engagement_total": int(r.get("engagement_total", 0)),
                }
            )

    rel_n = len(relevant) or 1
    tag_breakdown: list[dict[str, Any]] = []
    for tag, cnt in tag_counts.most_common():
        vals = by_tag_eng[tag]
        quotes_sorted = sorted(by_tag_quotes[tag], key=lambda x: (x["engagement_total"], x["published_date"]), reverse=True)
        tag_breakdown.append(
            {
                "tag": tag,
                "count": cnt,
                "share_of_relevant_pct": round(cnt / rel_n * 100, 1),
                "mean_engagement": round(statistics.fmean(vals), 2) if vals else 0.0,
                "median_engagement": round(statistics.median(vals), 2) if vals else 0.0,
                "top_quotes": quotes_sorted[:4],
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


def compute_time_series(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Aggregate analyzed archive by published_date (YYYY-MM-DD) for longitudinal trend charts."""
    buckets: dict[str, dict[str, int]] = {}
    for r in records:
        d = (r.get("published_date") or "")[:10]
        if not d:
            continue
        b = buckets.setdefault(
            d,
            {
                "total": 0,
                "relevant": 0,
                "negative": 0,
                "positive": 0,
                "fake_meat": 0,
                "cold_salad": 0,
                "date_night": 0,
                "price_value": 0,
                "preachy": 0,
                "flavor_praise": 0,
            },
        )
        b["total"] += 1
        tag = r.get("pain_point_tag", "OTHER_IRRELEVANT")
        if tag != "OTHER_IRRELEVANT":
            b["relevant"] += 1
            if r.get("sentiment") == "negative":
                b["negative"] += 1
            elif r.get("sentiment") == "positive":
                b["positive"] += 1
            if tag == "FAKE_MEAT_FATIGUE":
                b["fake_meat"] += 1
            elif tag == "COLD_SALAD_STEREOTYPE":
                b["cold_salad"] += 1
            elif tag == "DATE_NIGHT_DOUBT":
                b["date_night"] += 1
            elif tag == "PRICE_VALUE_CONCERN":
                b["price_value"] += 1
            elif tag == "PREACHY_LABEL_BACKLASH":
                b["preachy"] += 1
            elif tag == "FLAVOR_WONDER_PRAISE":
                b["flavor_praise"] += 1

    return [{"date": d, **buckets[d]} for d in sorted(buckets.keys())]


def load_prompt_text(path: Path) -> str:
    return path.read_text(encoding="utf-8").strip()
