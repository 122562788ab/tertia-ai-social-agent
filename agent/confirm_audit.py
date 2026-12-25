"""
Analytical Confirmation Gate (Verification & Anti-Hallucination Engine).

Implements four concrete, auditable confirmation checks required by the final rubric:
  1. Verbatim Evidence Grounding Check: confirms every LLM quote exists verbatim in source text.
  2. Engagement Outlier & Mean-vs-Median Skew Check: flags viral posts distorting averages.
  3. Human-in-the-Loop Audit Exporter & v1-vs-v2 Scorer: stratified 30-post audit CSV + accuracy metrics.
  4. Brand Firewall Linter: scans Stage 2 marketing outputs for 0% banned-term violations.
"""

from __future__ import annotations

import csv
import re
import statistics
from pathlib import Path
from typing import Any


def _normalize_ws(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "")).strip().lower()


def verify_evidence_grounding(records: list[dict[str, Any]]) -> dict[str, Any]:
    """Verify every non-empty LLM evidence_quote is an exact substring of the original post."""
    checked = 0
    grounded = 0
    ungrounded_cases: list[dict[str, str]] = []

    for rec in records:
        quote = (rec.get("evidence_quote") or "").strip()
        if not quote:
            continue
        checked += 1
        norm_quote = _normalize_ws(quote)
        norm_text = _normalize_ws(rec.get("text", ""))
        if norm_quote and norm_quote in norm_text:
            grounded += 1
        else:
            ungrounded_cases.append(
                {
                    "post_id": rec["post_id"],
                    "claimed_quote": quote,
                    "source_excerpt": rec.get("text", "")[:160],
                }
            )

    rate = round(grounded / checked * 100, 1) if checked else 100.0
    hallucination_rate = round(100.0 - rate, 1) if checked else 0.0
    return {
        "quotes_checked": checked,
        "quotes_grounded_verbatim": grounded,
        "grounding_rate_pct": rate,
        "hallucination_rate_pct": hallucination_rate,
        "passed": hallucination_rate <= 5.0,
        "ungrounded_examples": ungrounded_cases[:5],
    }


def check_engagement_skew(records: list[dict[str, Any]]) -> dict[str, Any]:
    """Detect viral outlier distortion between Mean and Median engagement."""
    relevant = [r for r in records if r.get("pain_point_tag") != "OTHER_IRRELEVANT"]
    vals = [int(r.get("engagement_total", 0)) for r in relevant]
    if not vals:
        return {
            "mean": 0.0,
            "median": 0.0,
            "skew_detected": False,
            "outlier_count": 0,
            "outliers": [],
            "recommendation": "No engagement data available.",
        }

    mean_v = statistics.fmean(vals)
    median_v = statistics.median(vals)
    if len(vals) >= 4:
        q1, _, q3 = statistics.quantiles(vals, n=4)
        iqr = q3 - q1
        threshold = max(q3 + 1.5 * iqr, median_v * 3.0, 15.0)
    else:
        threshold = max(median_v * 3.0, 15.0)

    outliers = [
        {
            "post_id": r["post_id"],
            "source": r["source"],
            "pain_point_tag": r["pain_point_tag"],
            "engagement_total": int(r.get("engagement_total", 0)),
        }
        for r in relevant
        if int(r.get("engagement_total", 0)) > threshold
    ]
    outliers.sort(key=lambda x: x["engagement_total"], reverse=True)
    skew_detected = (median_v > 0 and mean_v / median_v >= 2.0) or bool(outliers)

    rec_note = (
        f"Outlier skew detected ({len(outliers)} viral post(s); mean={mean_v:.1f} vs median={median_v:.1f}). "
        "Use post frequency + median engagement rather than raw average to select target pain points."
        if skew_detected
        else f"Engagement distribution is balanced (mean={mean_v:.1f}, median={median_v:.1f})."
    )
    return {
        "mean": round(mean_v, 2),
        "median": round(median_v, 2),
        "skew_detected": skew_detected,
        "outlier_count": len(outliers),
        "outliers": outliers[:5],
        "recommendation": rec_note,
    }


def export_human_audit_sample(
    v2_records: list[dict[str, Any]],
    *,
    output_csv: Path,
    v1_records: list[dict[str, Any]] | None = None,
    sample_size: int = 30,
) -> Path:
    """Export a stratified 30-post CSV for rapid human Analytical Confirmation."""
    v1_by_id = {r["post_id"]: r for r in (v1_records or [])}

    # Prioritize sarcastic posts, negative pain points, praise, and a slice of irrelevant/v1-v2 disagreements
    prioritized: list[dict[str, Any]] = []
    seen: set[str] = set()

    def add_matching(predicate, cap: int) -> None:
        added = 0
        for rec in v2_records:
            if added >= cap or len(prioritized) >= sample_size:
                break
            if rec["post_id"] not in seen and predicate(rec):
                prioritized.append(rec)
                seen.add(rec["post_id"])
                added += 1

    # 1. Disagreements between v1 and v2 (highest teaching & validation value)
    if v1_by_id:
        add_matching(
            lambda r: r["post_id"] in v1_by_id
            and (
                v1_by_id[r["post_id"]]["sentiment"] != r["sentiment"]
                or v1_by_id[r["post_id"]]["pain_point_tag"] != r["pain_point_tag"]
                or v1_by_id[r["post_id"]]["is_sarcasm"] != r["is_sarcasm"]
            ),
            cap=12,
        )
    # 2. Sarcasm detections
    add_matching(lambda r: bool(r.get("is_sarcasm")), cap=6)
    # 3. Core negative pain points
    add_matching(lambda r: r.get("sentiment") == "negative" and r.get("pain_point_tag") != "OTHER_IRRELEVANT", cap=10)
    # 4. Positive praise
    add_matching(lambda r: r.get("pain_point_tag") == "FLAVOR_WONDER_PRAISE", cap=5)
    # 5. Fill remaining slots
    add_matching(lambda r: True, cap=sample_size)

    output_csv.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "post_id",
        "source",
        "engagement_total",
        "text",
        "v1_sentiment",
        "v1_tag",
        "v1_sarcasm",
        "v2_sentiment",
        "v2_tag",
        "v2_sarcasm",
        "v2_evidence_quote",
        "human_sentiment",
        "human_tag",
        "human_is_sarcasm",
        "audit_notes",
    ]
    with output_csv.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        for rec in prioritized:
            v1 = v1_by_id.get(rec["post_id"], {})
            writer.writerow(
                {
                    "post_id": rec["post_id"],
                    "source": rec["source"],
                    "engagement_total": rec.get("engagement_total", 0),
                    "text": rec["text"],
                    "v1_sentiment": v1.get("sentiment", ""),
                    "v1_tag": v1.get("pain_point_tag", ""),
                    "v1_sarcasm": v1.get("is_sarcasm", ""),
                    "v2_sentiment": rec["sentiment"],
                    "v2_tag": rec["pain_point_tag"],
                    "v2_sarcasm": rec["is_sarcasm"],
                    "v2_evidence_quote": rec.get("evidence_quote", ""),
                    "human_sentiment": "",
                    "human_tag": "",
                    "human_is_sarcasm": "",
                    "audit_notes": "",
                }
            )
    return output_csv


def _parse_bool(val: str) -> bool:
    return str(val or "").strip().lower() in ("true", "1", "yes", "y")


def score_human_audit_csv(csv_path: Path) -> dict[str, Any]:
    """Score completed human audit CSV to produce real, verified Prompt v1 vs. v2 metrics."""
    rows: list[dict[str, str]] = []
    with csv_path.open("r", newline="", encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            if (row.get("human_sentiment") or "").strip() and (row.get("human_tag") or "").strip():
                rows.append(row)

    if not rows:
        return {
            "status": "pending_human_review",
            "audited_count": 0,
            "audit_csv": str(csv_path),
            "note": "Fill human_sentiment, human_tag, and human_is_sarcasm in the CSV, then re-run with --score-audit.",
        }

    def eval_version(prefix: str) -> dict[str, Any]:
        valid_rows = [r for r in rows if (r.get(f"{prefix}_tag") or "").strip()]
        if not valid_rows:
            return {"evaluated": 0}
        n = len(valid_rows)
        sent_ok = sum(
            1 for r in valid_rows if r[f"{prefix}_sentiment"].strip().lower() == r["human_sentiment"].strip().lower()
        )
        tag_ok = sum(
            1 for r in valid_rows if r[f"{prefix}_tag"].strip().upper() == r["human_tag"].strip().upper()
        )
        sarc_gold = [r for r in valid_rows if _parse_bool(r.get("human_is_sarcasm", ""))]
        sarc_caught = sum(
            1 for r in sarc_gold if _parse_bool(r.get(f"{prefix}_sarcasm", r.get(f"{prefix}_is_sarcasm", "")))
        )
        return {
            "evaluated": n,
            "sentiment_accuracy_pct": round(sent_ok / n * 100, 1),
            "tag_accuracy_pct": round(tag_ok / n * 100, 1),
            "sarcasm_gold_count": len(sarc_gold),
            "sarcasm_recall_pct": round(sarc_caught / len(sarc_gold) * 100, 1) if sarc_gold else None,
        }

    v1_metrics = eval_version("v1")
    v2_metrics = eval_version("v2")

    improvements: list[dict[str, str]] = []
    for r in rows:
        h_sent = r["human_sentiment"].strip().lower()
        h_tag = r["human_tag"].strip().upper()
        v1_wrong = (r.get("v1_sentiment", "").strip().lower() != h_sent) or (r.get("v1_tag", "").strip().upper() != h_tag)
        v2_right = (r.get("v2_sentiment", "").strip().lower() == h_sent) and (r.get("v2_tag", "").strip().upper() == h_tag)
        if v1_wrong and v2_right:
            improvements.append(
                {
                    "post_id": r["post_id"],
                    "text_excerpt": r["text"][:150],
                    "v1_prediction": f"{r.get('v1_sentiment')}/{r.get('v1_tag')} (sarcasm={r.get('v1_sarcasm')})",
                    "v2_prediction": f"{r.get('v2_sentiment')}/{r.get('v2_tag')} (sarcasm={r.get('v2_sarcasm')})",
                    "audit_notes": r.get("audit_notes", ""),
                }
            )

    return {
        "status": "confirmed",
        "audited_count": len(rows),
        "audit_csv": str(csv_path),
        "v1_baseline": v1_metrics,
        "v2_refined": v2_metrics,
        "notable_v2_fixes": improvements[:5],
    }


def _flatten_strings(obj: Any, path: str = "") -> list[tuple[str, str]]:
    out: list[tuple[str, str]] = []
    if isinstance(obj, str):
        out.append((path, obj))
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            out.extend(_flatten_strings(item, f"{path}[{idx}]"))
    elif isinstance(obj, dict):
        for k, v in obj.items():
            # Skip metadata/self_audit rationale where describing banned words might appear
            if k in ("self_audit", "strategic_rationale", "target_pain_point", "targeted_pain_points"):
                continue
            sub = f"{path}.{k}" if path else k
            out.extend(_flatten_strings(v, sub))
    return out


def lint_brand_guardrails(marketing_payload: dict[str, Any], banned_terms: list[str]) -> dict[str, Any]:
    """Scan all generated customer-facing copy & hashtags against Tertia's banned-term firewall."""
    violations: list[dict[str, str]] = []
    strings = _flatten_strings(marketing_payload)

    for term in banned_terms:
        clean_term = term.strip()
        if not clean_term:
            continue
        if clean_term.startswith("#"):
            pattern = re.compile(re.escape(clean_term) + r"(?!\w)", re.IGNORECASE)
        else:
            pattern = re.compile(r"(?<!\w)" + re.escape(clean_term) + r"(?!\w)", re.IGNORECASE)

        for field_path, text in strings:
            if pattern.search(text):
                violations.append(
                    {
                        "banned_term": clean_term,
                        "field": field_path,
                        "snippet": text[:160],
                    }
                )

    return {
        "passed": len(violations) == 0,
        "banned_terms_checked": len(banned_terms),
        "violation_count": len(violations),
        "violations": violations,
    }
