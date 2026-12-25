"""
Stage 2 — Tertia Muse Brand-Guarded Targeted Social Media Marketing Generator.

Reads verified Stage 1 insights + Tertia Brand Bible -> generates multi-platform
marketing content (IG Reels, RED / Xiaohongshu, Threads) with UTM website links,
and enforces an automated Self-Healing Brand Firewall (0% banned-term tolerance).
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from agent.confirm_audit import lint_brand_guardrails
from agent.llm_router import PluggableLLMRouter


def build_utm_links(site_domain: str, campaign_slug: str) -> dict[str, str]:
    base = site_domain.rstrip("/")
    return {
        "ig_reels": f"{base}/?utm_source=ig_reels&utm_medium=social&utm_campaign={campaign_slug}",
        "red_xiaohongshu": f"{base}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign={campaign_slug}",
        "threads": f"{base}/?utm_source=threads&utm_medium=social&utm_campaign={campaign_slug}",
    }


def generate_targeted_campaign(
    *,
    stats: dict[str, Any],
    brand_bible: dict[str, Any],
    system_prompt: str,
    router: PluggableLLMRouter,
    site_domain: str,
    run_date: str,
) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    """Generate targeted multi-platform campaign with automated brand-guardrail self-healing."""
    campaign_slug = f"tertia_muse_{run_date.replace('-', '')}"
    utm_links = build_utm_links(site_domain, campaign_slug)

    top_pain_points = stats.get("top_pain_points") or ["FAKE_MEAT_FATIGUE", "DATE_NIGHT_DOUBT"]
    ranking_summary = stats.get("pain_point_ranking") or stats.get("tag_breakdown") or []

    brief = {
        "run_date": run_date,
        "verified_listening_summary": {
            "relevant_posts_analyzed": stats.get("relevant_posts", 0),
            "sentiment_distribution": stats.get("sentiment_distribution", {}),
            "sarcasm_detected_count": stats.get("sarcasm_detected_count", 0),
            "top_pain_points_to_counter": top_pain_points,
            "top_pain_point_details": ranking_summary[:3],
        },
        "utm_links_required": utm_links,
        "tertia_brand_bible": {
            "brand_name": brand_bible["brand_name"],
            "tagline": brand_bible["tagline"],
            "positioning": brand_bible["positioning"],
            "personas": brand_bible["personas"],
            "signature_dishes": brand_bible["signature_dishes"],
            "verified_facts": brand_bible["verified_facts"],
            "voice_guardrails": brand_bible["voice_guardrails"],
        },
    }

    user_prompt = (
        "Generate today's targeted 3-channel Tertia social media marketing campaign directly addressing "
        "the verified top pain points below. Use the EXACT utm_links_required for each channel.\n\n"
        + json.dumps(brief, ensure_ascii=False, indent=2)
    )

    resp = router.generate(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        expect_json=True,
        mock_context={
            "mode": "creative",
            "top_pain_points": top_pain_points,
            "site_domain": site_domain,
        },
    )
    campaign = resp.parsed_json if isinstance(resp.parsed_json, dict) else {}
    total_in = resp.input_tokens
    total_out = resp.output_tokens
    total_ms = resp.latency_ms

    banned_terms = brand_bible.get("voice_guardrails", {}).get("banned_terms", [])
    initial_lint = lint_brand_guardrails(campaign, banned_terms)
    final_lint = initial_lint
    repair_triggered = False

    # Self-healing firewall: if any banned word slipped through, force one surgical rewrite.
    if not initial_lint["passed"] and router.config.provider != "mock":
        repair_triggered = True
        repair_prompt = (
            "BRAND FIREWALL REJECTION: Your previous JSON output violated Tertia's strict banned-term rules.\n"
            f"Violations detected:\n{json.dumps(initial_lint['violations'], ensure_ascii=False, indent=2)}\n\n"
            "Rewrite ONLY the offending fields so that ZERO banned terms appear anywhere in customer-facing "
            "titles, scripts, captions, body copy, or hashtags, while keeping the exact same JSON schema and UTM links.\n\n"
            f"Previous JSON:\n{json.dumps(campaign, ensure_ascii=False, indent=2)}"
        )
        repair_resp = router.generate(
            system_prompt=system_prompt,
            user_prompt=repair_prompt,
            expect_json=True,
        )
        campaign = repair_resp.parsed_json if isinstance(repair_resp.parsed_json, dict) else campaign
        total_in += repair_resp.input_tokens
        total_out += repair_resp.output_tokens
        total_ms += repair_resp.latency_ms
        final_lint = lint_brand_guardrails(campaign, banned_terms)

    guardrail_report = {
        "initial_passed": initial_lint["passed"],
        "initial_violations": initial_lint["violations"],
        "auto_repair_triggered": repair_triggered,
        "final_passed": final_lint["passed"],
        "final_violations": final_lint["violations"],
        "banned_terms_checked": final_lint["banned_terms_checked"],
    }

    telemetry = {
        "provider": router.config.provider,
        "model": router.config.model,
        "input_tokens": total_in,
        "output_tokens": total_out,
        "latency_ms": total_ms,
        "auto_repair_triggered": repair_triggered,
    }
    return campaign, guardrail_report, telemetry
