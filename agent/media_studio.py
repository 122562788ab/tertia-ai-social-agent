#!/usr/bin/env python3
"""
Tertia Muse — Multimodal Creative Studio Engine (Zero-Dependency Python 3.12)
=============================================================================
Supports:
1. Director-steered copy synthesis & multi-turn refinement via paid Gemini 4
   (gemini-4-carbon, gemini-4-neon, gemini-3.8-flash, gemini-3-flash-preview)
   guarded by the deterministic 20-term Tertia Brand Firewall.
2. Photorealistic Anti-AI Editorial Photography via Gemini Interactions API
   (gemini-nano-banana-3, gemini-nano-banana-2.1, gemini-3-pro-image).
3. Pluggable Video Generation (opt-in only, never auto-run):
   - Google Gemini Omni 1.2 Flash (gemini-omni-1.2-flash, 3-15s native audio,
     text-to-video & image-to-video via existing paid Gemini API key).
   - Meta Muse Video 2 (muse-video-2.0, 4-30s native audio via Meta Model API
     or OpenAI-compatible /v1/videos gateway such as Atlas Cloud / Kie.ai).
   - Custom /v1/videos gateway (Kling 4.5, Seedance 2.6, Wan 3.0, etc.).
"""

from __future__ import annotations

import base64
import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from agent.confirm_audit import lint_brand_guardrails

REPO_ROOT = Path(__file__).resolve().parent.parent
GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"
DEFAULT_MUSE_BASE = os.environ.get("MUSE_VIDEO_BASE_URL", "https://api.meta.ai")

VERIFIED_PAID_CATALOG = {
    "text": [
        {"id": "gemma-4-31b-it", "label": "Gemma 4 31B [Free]", "tier": "free"},
        {"id": "gemma-4-26b-a4b-it", "label": "Gemma 4 26B MoE [Free]", "tier": "free"},
        {"id": "gemini-helium", "label": "Gemini Helium [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-4-hydrogen", "label": "Gemini 4 Hydrogen [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3.8-flash", "label": "Gemini 3.8 Flash [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3.7-flash", "label": "Gemini 3.7 Flash [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3.6-flash", "label": "Gemini 3.6 Flash [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3.5-flash", "label": "Gemini 3.5 Flash [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3.5-flash-lite", "label": "Gemini 3.5 Flash-Lite [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3.1-flash-lite", "label": "Gemini 3.1 Flash-Lite [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-3-flash-preview", "label": "Gemini 3 Flash [Free / Paid]", "tier": "freemium"},
        {"id": "gemini-4-carbon", "label": "Gemini 4 Carbon [Paid]", "tier": "paid"},
        {"id": "gemini-4-neon", "label": "Gemini 4 Neon [Paid]", "tier": "paid"},
        {"id": "gemini-3.1-pro-preview", "label": "Gemini 3.1 Pro [Paid]", "tier": "paid"},
    ],
    "image": [
        {"id": "gemini-nano-banana-3", "label": "Nano Banana 3 [Paid]", "tier": "paid", "max_size": "2K"},
        {"id": "gemini-nano-banana-2.1", "label": "Nano Banana 2.1 [Paid]", "tier": "paid", "max_size": "2K"},
        {"id": "gemini-3-pro-image", "label": "Nano Banana Pro [Paid]", "tier": "paid", "max_size": "2K"},
        {"id": "gemini-3.1-flash-image", "label": "Nano Banana 2 [Paid]", "tier": "paid", "max_size": "2K"},
        {"id": "gemini-3.1-flash-lite-image", "label": "Nano Banana 2 Lite [Paid · 1K]", "tier": "paid", "max_size": "1K"},
        {"id": "gemini-2.5-flash-image", "label": "Nano Banana 1 [Paid · 1K]", "tier": "paid", "max_size": "1K"},
    ],
    "video": [
        {
            "provider": "gemini_omni",
            "id": "gemini-omni-1.2-flash",
            "label": "Gemini Omni 1.2 Flash [Paid]",
            "tier": "paid",
            "requires_key": "GEMINI_RAW_API_KEY",
        },
        {
            "provider": "gemini_omni",
            "id": "gemini-omni-1.1-flash",
            "label": "Gemini Omni 1.1 Flash [Paid]",
            "tier": "paid",
            "requires_key": "GEMINI_RAW_API_KEY",
        },
        {
            "provider": "meta_muse",
            "id": "muse-video-2.0",
            "label": "Meta Muse Video 2 [Paid]",
            "tier": "paid",
            "requires_key": "META_API_KEY",
        },
        {
            "provider": "custom_v1_videos",
            "id": "kling-4.5",
            "label": "Custom /v1/videos Gateway",
            "tier": "custom",
            "requires_key": "VIDEO_GATEWAY_API_KEY",
        },
    ],
}

ANTI_AI_PHOTO_DIRECTIVE = (
    "Candid editorial documentary culinary photograph shot on a Leica SL2-S with a 50mm f/1.4 Summilux lens "
    "at 1/60s ISO 800, subtle Kodak Portra 400 organic film grain. Natural warm 2700K candlelight from side-left "
    "creating restrained chiaroscuro shadows in a dark Michelin dining room. Handmade matte stoneware ceramic "
    "with minor artisanal glaze irregularities, unbleached creased linen tablecloth, gentle authentic steam, "
    "natural moisture and organic charred texture. Zero artificial plastic sheen, zero overly symmetrical CGI "
    "plating, zero oversaturated neon glow, zero floating garnishes."
)


def _resolve_gemini_key(override_key: str | None = None) -> str:
    key = (override_key or os.environ.get("GEMINI_RAW_API_KEY") or os.environ.get("GEMINI_API_KEY") or "").strip()
    if not key:
        raise ValueError("Missing Gemini API key. Provide x-studio-key or set GEMINI_RAW_API_KEY.")
    return key


def _http_json(url: str, payload: dict | None = None, headers: dict[str, str] | None = None, timeout: int = 90) -> dict:
    req_headers = {"Accept": "application/json"}
    if headers:
        req_headers.update(headers)
    data = None
    method = "GET"
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        req_headers["Content-Type"] = "application/json"
        method = "POST"
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="ignore")[:500]
        raise RuntimeError(f"HTTP {exc.code}: {body}") from exc


def discover_gemini_models(api_key: str | None = None) -> dict[str, Any]:
    """Query live /v1beta/models to confirm available paid Gemini, Nano Banana & Omni models."""
    key = _resolve_gemini_key(api_key)
    data = _http_json(
        f"{GEMINI_API_BASE}/models?pageSize=200",
        headers={"x-goog-api-key": key},
        timeout=25,
    )
    names = sorted(m.get("name", "").replace("models/", "") for m in data.get("models", []))
    return {
        "total_models": len(names),
        "text_flagship": [n for n in names if n.startswith(("gemini-4-", "gemini-3.8-", "gemini-3.1-pro", "gemini-3-flash"))],
        "image_models": [n for n in names if "nano-banana" in n or "image" in n],
        "video_models": [n for n in names if "omni" in n or "veo" in n or "genie" in n],
        "audio_music_models": [n for n in names if "lyria" in n or "tts" in n],
    }


def _strip_json_fences(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    cleaned = cleaned.strip()
    if cleaned and not cleaned.startswith("{"):
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end > start:
            cleaned = cleaned[start : end + 1]
    return cleaned


def load_banned_terms() -> list[str]:
    bible_path = REPO_ROOT / "config" / "tertia_brand_bible.json"
    if bible_path.exists():
        bible = json.loads(bible_path.read_text(encoding="utf-8"))
        return list(bible.get("voice_guardrails", {}).get("banned_terms", []))
    return ["vegan", "#vegan", "fake meat", "mock meat", "meat substitute", "cruelty-free", "plant-based meat"]


def synthesize_steered_strategy(
    *,
    selected_tags: list[str],
    top_quotes: list[dict[str, Any]],
    user_prompt: str = "",
    language: str = "en",
    model: str = "gemini-helium",
    previous_strategy: dict[str, Any] | None = None,
    site_domain: str = "https://122562788ab.github.io/tertia-ai-social-agent",
    api_key: str | None = None,
) -> dict[str, Any]:
    """Generate or iteratively refine a 3-channel Tertia campaign steered by user prompt."""
    key = _resolve_gemini_key(api_key)
    banned = load_banned_terms()
    lang_directive = (
        "Write ALL copy, theme, rationale, titles, hooks, captions, and shot lists in refined, idiomatic editorial Chinese (中文). Keep only proper nouns like Tertia, Instagram Reels, Threads, and UTM URLs in English."
        if language == "zh"
        else "Write ALL copy, theme, rationale, titles, hooks, captions, and shot lists in crisp, warm editorial English (zero Chinese characters)."
    )

    refinement_block = ""
    if previous_strategy:
        refinement_block = (
            f"\nPREVIOUS DRAFT TO ITERATIVELY REFINE (preserve strengths, apply Director's new notes):\n"
            f"{json.dumps(previous_strategy, ensure_ascii=False)[:3500]}\n"
        )

    prompt = f"""You are Tertia Muse, the dedicated in-house social media copywriting & visual director AI Agent for Tertia (Michelin 1-Star & Green Star plant-forward fine dining founded by Mianhua Wei).

ACTIVE FILTERED SOCIAL LISTENING SLICE:
- Target topic tags: {", ".join(selected_tags) if selected_tags else "GENERAL_DINING_VOICE"}
- Real anonymized diner comments from this exact filtered slice (ground your angle, hooks, and visual framing in these real voices):
{json.dumps(top_quotes[:15], ensure_ascii=False)}
{refinement_block}
DIRECTOR'S CUSTOM INSTRUCTION (HIGHEST PRIORITY):
{user_prompt.strip() or "Emphasize warm candlelit hospitality, 72-hour wild mushroom & saffron craft, and effortless appetite appeal for the 96% omnivore/flexitarian audience."}

CRITICAL COPYWRITING AGENT RULES:
1. NEVER parrot, quote, or mention the Director's instruction as meta-commentary inside the social posts (NEVER write phrases like "per your instruction", "已融合指令", "主理人定调注记", or repeat the raw prompt string verbatim).
2. Substantively REWRITE the headlines, hooks, storytelling angles, value framing, featured dish/format (e.g., spotlighting accessible Tertia Bistro plates, lunch courses, cellar pantry jars, transparent value-per-craft when asked about affordability/value), and CTAs across ALL THREE channels so the copy authentically delivers what the Director asked while directly answering the filtered diner comments.
3. Also act as Visual Director: based on BOTH the filtered diner comments AND the Director's instruction AND the copy you just wrote, craft bespoke, production-ready English prompts for:
   - Nano Banana photorealistic editorial food photography (`media_prompts.image_prompt`: Leica SL2-S 50mm f/1.4 documentary realism, natural lighting matching the brief, authentic textures, zero CGI/plastic sheen), and
   - Gemini Omni 1.2 / Meta Muse 2 9:16 vertical short-form video (`media_prompts.video_prompt`: concrete camera movement, warm lighting, culinary action, and authentic ASMR soundscape matching the IG Reels 0-2s hook and user brief).
4. Explain briefly in `agent_note` (1-2 sentences addressed to the Director, NOT inside the post copy) how you adapted the copy and visual prompts to the filtered comments and custom instruction.

LANGUAGE RULE:
{lang_directive}
(Exception: keep `media_prompts.image_prompt` and `media_prompts.video_prompt` in vivid, precise cinematic English for best Nano Banana & Gemini Omni rendering quality, while writing `media_prompts.image_concept`, `media_prompts.video_concept`, `media_prompts.shoot_tip`, and `agent_note` in the active UI language.)

STRICT 20-TERM BRAND FIREWALL — NEVER use any of these banned terms anywhere in your JSON:
{", ".join(banned)}

Return ONLY valid JSON with this exact schema:
{{
  "agent_note": "1-2 sentence summary to the Director explaining the copy & visual angle chosen",
  "theme": "string",
  "rationale": "string",
  "featured_dish": "string",
  "channels": {{
    "ig_reels": {{
      "target_persona": "string",
      "featured_plate": "string",
      "hook_first_2s": "string",
      "audio_cue": "string",
      "shot_list_15s": ["00-03s: ...", "03-08s: ...", "08-12s: ...", "12-15s: ..."],
      "caption": "string (include {site_domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_studio)",
      "hashtags": ["#TheThirdTaste", "#DineInAPainting", "#FineDining"],
      "cta_url": "{site_domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_studio"
    }},
    "red_xiaohongshu": {{
      "target_persona": "string",
      "featured_plate": "string",
      "title": "string",
      "body": "string (include {site_domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_studio)",
      "carousel_frames": ["Frame 1: ...", "Frame 2: ...", "Frame 3: ...", "Frame 4: ..."],
      "hashtags": ["#DineInAPainting", "#TheThirdTaste", "#CulinaryCraft"],
      "cta_url": "{site_domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_studio"
    }},
    "threads": {{
      "target_persona": "string",
      "featured_plate": "string",
      "post_text": "string (under 420 chars, include {site_domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_studio)",
      "hashtags": ["#TheThirdTaste", "#CulinaryCraft"],
      "cta_url": "{site_domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_studio"
    }}
  }},
  "media_prompts": {{
    "image_concept": "1-sentence explanation in UI language of how this photo answers the diner comments + user brief",
    "image_prompt": "Detailed photorealistic English Leica SL2-S 50mm f/1.4 photography prompt ready for Nano Banana",
    "video_concept": "1-sentence explanation in UI language of the 9:16 video motion + ASMR concept",
    "video_prompt": "Detailed cinematic 9:16 English video + native ASMR sound prompt ready for Gemini Omni / Meta Muse",
    "shoot_tip": "1-sentence practical real-world shooting tip in UI language"
  }}
}}"""

    url = f"{GEMINI_API_BASE}/models/{model}:generateContent"
    gen_cfg: dict[str, Any] = {"maxOutputTokens": 8192, "temperature": 0.72}
    if model.startswith("gemma-"):
        gen_cfg["thinkingConfig"] = {"thinkingLevel": "minimal"}
    else:
        gen_cfg["responseMimeType"] = "application/json"
        gen_cfg["thinkingConfig"] = {"thinkingLevel": "minimal" if model == "gemini-helium" else "low"}

    try:
        resp = _http_json(
            url,
            payload={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": gen_cfg,
            },
            headers={"x-goog-api-key": key},
            timeout=90,
        )
    except RuntimeError as exc:
        if "400" in str(exc) and "thinking" in str(exc).lower() and "thinkingConfig" in gen_cfg:
            gen_cfg.pop("thinkingConfig", None)
            resp = _http_json(
                url,
                payload={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": gen_cfg,
                },
                headers={"x-goog-api-key": key},
                timeout=90,
            )
        else:
            raise
    parts = resp.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
    parsed = json.loads(_strip_json_fences(text))

    # Deterministic 20-term firewall check + single self-healing rewrite if violated
    audit = lint_brand_guardrails(parsed, banned)
    if not audit["passed"]:
        bad_terms = sorted({v["banned_term"] for v in audit.get("violations", [])})
        repair_prompt = (
            f"Rewrite this JSON cleanly removing ONLY these forbidden terms ({', '.join(bad_terms)}) "
            f"while preserving exact meaning, language, and JSON schema:\n{json.dumps(parsed, ensure_ascii=False)}"
        )
        repair_resp = _http_json(
            url,
            payload={
                "contents": [{"parts": [{"text": repair_prompt}]}],
                "generationConfig": gen_cfg,
            },
            headers={"x-goog-api-key": key},
            timeout=60,
        )
        rparts = repair_resp.get("candidates", [{}])[0].get("content", {}).get("parts", [])
        rtext = "".join(p.get("text", "") for p in rparts if not p.get("thought"))
        parsed = json.loads(_strip_json_fences(rtext))
        audit = lint_brand_guardrails(parsed, banned)

    return {
        "model": model,
        "language": language,
        "firewall": audit,
        "strategy": parsed,
    }


def build_photorealistic_prompt(scene_prompt: str, dish_hint: str = "", channel: str = "red_xiaohongshu") -> str:
    """Wrap user's visual concept in Leica documentary realism guardrails to eliminate AI-slop shine."""
    framing = {
        "ig_reels": "Vertical 9:16 editorial culinary frame, 45-degree seated diner perspective.",
        "red_xiaohongshu": "Vertical 3:4 Kinfolk/Monocle table editorial portrait, subtle environmental dining room bokeh.",
        "threads": "Clean 4:5 test-kitchen documentary still, intimate chef's pass table perspective.",
    }.get(channel, "Editorial fine-dining photograph, natural table perspective.")
    parts = [ANTI_AI_PHOTO_DIRECTIVE, framing]
    if dish_hint:
        parts.append(f"Hero dish: {dish_hint}.")
    if scene_prompt.strip():
        parts.append(f"Scene direction: {scene_prompt.strip()}")
    return " ".join(parts)


def generate_editorial_photo(
    *,
    prompt: str,
    model: str = "gemini-nano-banana-3",
    aspect_ratio: str = "3:4",
    image_size: str = "1K",
    previous_interaction_id: str | None = None,
    api_key: str | None = None,
) -> dict[str, Any]:
    """Generate photorealistic editorial photography via Gemini Interactions API (Nano Banana family)."""
    key = _resolve_gemini_key(api_key)
    effective_size = "1K" if model in ("gemini-3.1-flash-lite-image", "gemini-2.5-flash-image") else image_size
    payload: dict[str, Any] = {
        "model": model,
        "input": [{"type": "text", "text": prompt}],
        "response_format": {
            "type": "image",
            "mime_type": "image/jpeg",
            "aspect_ratio": aspect_ratio,
            "image_size": effective_size,
        },
    }
    if previous_interaction_id:
        payload["previous_interaction_id"] = previous_interaction_id

    data = _http_json(
        f"{GEMINI_API_BASE}/interactions",
        payload=payload,
        headers={"x-goog-api-key": key},
        timeout=90,
    )
    for step in data.get("steps", []):
        for item in step.get("content", []):
            if item.get("type") == "image" and item.get("data"):
                mime = item.get("mime_type", "image/jpeg")
                return {
                    "status": data.get("status", "completed"),
                    "interaction_id": data.get("id"),
                    "model": model,
                    "mime_type": mime,
                    "data_uri": f"data:{mime};base64,{item['data']}",
                }
    raise RuntimeError(f"No image returned by {model} (status={data.get('status')}).")


def generate_video_clip(
    *,
    provider: str = "gemini_omni",
    prompt: str,
    model: str | None = None,
    aspect_ratio: str = "9:16",
    duration_seconds: int = 6,
    resolution: str = "720p",
    skill_preset: str = "tvc_product_hero",
    reference_image_data_uri: str | None = None,
    api_key: str | None = None,
    gateway_base_url: str | None = None,
) -> dict[str, Any]:
    """
    Pluggable opt-in video generation across:
    - gemini_omni: Google Gemini Omni 1.2 Flash (3-15s native audio, paid Gemini key)
    - meta_muse: Meta Muse Video 2 (4-30s native audio via /v1/videos async job)
    - custom_v1_videos: Kling 4.5 / Seedance 2.6 / Custom /v1/videos gateway
    """
    if provider == "gemini_omni":
        key = _resolve_gemini_key(api_key)
        chosen_model = model or "gemini-omni-1.2-flash"
        dur_clamped = max(3, min(15, int(duration_seconds)))
        if reference_image_data_uri and "," in reference_image_data_uri:
            header, b64_img = reference_image_data_uri.split(",", 1)
            mime = "image/jpeg"
            m = re.search(r"data:([^;]+);base64", header)
            if m:
                mime = m.group(1)
            input_block: Any = [
                {"type": "image", "data": b64_img, "mime_type": mime},
                {"type": "text", "text": prompt},
            ]
        else:
            input_block = prompt

        data = _http_json(
            f"{GEMINI_API_BASE}/interactions",
            payload={
                "model": chosen_model,
                "input": input_block,
                "response_format": {
                    "type": "video",
                    "aspect_ratio": aspect_ratio if aspect_ratio in ("9:16", "16:9") else "9:16",
                    "resolution": resolution if resolution in ("360p", "720p", "1080p", "4k") else "720p",
                    "duration": f"{dur_clamped}s",
                },
            },
            headers={"x-goog-api-key": key},
            timeout=180,
        )
        for step in data.get("steps", []):
            for item in step.get("content", []):
                if item.get("type") == "video":
                    mime = item.get("mime_type", "video/mp4")
                    if item.get("data"):
                        return {
                            "provider": "gemini_omni",
                            "model": chosen_model,
                            "status": "completed",
                            "interaction_id": data.get("id"),
                            "mime_type": mime,
                            "video_data_uri": f"data:{mime};base64,{item['data']}",
                        }
                    if item.get("uri"):
                        return {
                            "provider": "gemini_omni",
                            "model": chosen_model,
                            "status": "completed",
                            "interaction_id": data.get("id"),
                            "mime_type": mime,
                            "video_url": item["uri"],
                        }
        raise RuntimeError(f"Gemini Omni returned status={data.get('status')} without video payload.")

    if provider in ("meta_muse", "custom_v1_videos"):
        base = (gateway_base_url or (DEFAULT_MUSE_BASE if provider == "meta_muse" else os.environ.get("VIDEO_GATEWAY_BASE_URL", ""))).rstrip("/")
        if not base:
            raise ValueError("Missing video gateway base URL (e.g. https://api.meta.ai or Atlas Cloud/Kie.ai gateway).")
        key = (
            api_key
            or (os.environ.get("META_API_KEY") if provider == "meta_muse" else os.environ.get("VIDEO_GATEWAY_API_KEY"))
            or ""
        ).strip()
        if not key:
            raise ValueError(f"Missing API key for {provider}. Set META_API_KEY or pass key in Studio drawer.")
        chosen_model = model or ("muse-video-2.0" if provider == "meta_muse" else "kling-4.5")
        payload: dict[str, Any] = {
            "model": chosen_model,
            "prompt": prompt,
            "seconds": max(4, min(30, int(duration_seconds))),
            "aspect_ratio": aspect_ratio,
        }
        if provider == "meta_muse" and skill_preset and skill_preset != "none":
            payload["skill_preset"] = skill_preset
        if reference_image_data_uri:
            payload["image"] = reference_image_data_uri

        endpoint = base if base.endswith("/v1/videos") else f"{base}/v1/videos"
        resp = _http_json(
            endpoint,
            payload=payload,
            headers={"Authorization": f"Bearer {key}"},
            timeout=60,
        )
        return {
            "provider": provider,
            "model": chosen_model,
            "status": resp.get("status", "processing"),
            "task_id": resp.get("id") or resp.get("task_id"),
            "video_url": resp.get("video_url") or resp.get("output_url"),
            "poll_endpoint": f"{endpoint}/{resp.get('id') or resp.get('task_id')}" if (resp.get("id") or resp.get("task_id")) else None,
        }

    raise ValueError(f"Unsupported video provider: {provider}")


def poll_video_job(poll_url: str, api_key: str) -> dict[str, Any]:
    """Poll an async Meta Muse Video 2 or custom /v1/videos task."""
    resp = _http_json(poll_url, headers={"Authorization": f"Bearer {api_key}"}, timeout=30)
    return {
        "status": resp.get("status", "processing"),
        "task_id": resp.get("id") or resp.get("task_id"),
        "video_url": resp.get("video_url") or resp.get("output_url"),
        "progress": resp.get("progress"),
        "error": resp.get("error"),
    }
