"""
Pluggable Multi-Provider LLM Router (Zero Third-Party Dependencies).

Allows independent model routing per pipeline stage:
  - Stage 1 (ANALYST):  e.g. Google Gemini Free Tier (`gemini-4-hydrogen`)
  - Stage 2 (CREATIVE): e.g. same free model OR flagship (`gemini-4-neon`, `gemini-4-carbon`, OpenAI, Claude)

Supported providers:
  - `gemini`            : Google AI Studio / Gemini Developer REST API
  - `openai`            : OpenAI Chat Completions REST API
  - `openai_compatible` : Any OpenAI-compatible endpoint (OpenRouter, DeepSeek, Qwen, Ollama, etc.)
  - `anthropic`         : Anthropic Messages REST API
  - `mock`              : Deterministic local simulator for offline dry-runs & CI tests
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class ModelConfig:
    provider: str
    model: str
    temperature: float = 0.2
    thinking_level: str | None = None
    timeout_sec: int = 90
    max_retries: int = 2
    fallback_models: tuple[str, ...] = ()

    @classmethod
    def for_stage(cls, stage: str, *, default_temp: float = 0.2) -> "ModelConfig":
        """Build a stage-specific ModelConfig from environment variables."""
        prefix = stage.upper()
        provider = os.environ.get(f"{prefix}_PROVIDER") or os.environ.get("LLM_PROVIDER", "gemini")
        model = os.environ.get(f"{prefix}_MODEL") or os.environ.get("LLM_MODEL", "gemini-4-hydrogen")
        thinking = os.environ.get(f"{prefix}_THINKING_LEVEL") or os.environ.get("LLM_THINKING_LEVEL") or None
        temp_raw = os.environ.get(f"{prefix}_TEMPERATURE")
        temperature = float(temp_raw) if temp_raw else default_temp
        fb_raw = os.environ.get(f"{prefix}_FALLBACK_MODELS") or os.environ.get("LLM_FALLBACK_MODELS") or ""
        if fb_raw.strip():
            fallbacks = tuple(m.strip() for m in fb_raw.split(",") if m.strip() and m.strip() != model.strip())
        elif provider.strip().lower() == "gemini":
            # Built-in resilient failover chain for Google AI Studio free-tier demand spikes
            default_chain = ("gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash")
            fallbacks = tuple(m for m in default_chain if m != model.strip())
        else:
            fallbacks = ()
        return cls(
            provider=provider.strip().lower(),
            model=model.strip(),
            temperature=temperature,
            thinking_level=thinking.strip().lower() if thinking else None,
            fallback_models=fallbacks,
        )


@dataclass
class LLMResponse:
    provider: str
    model: str
    text: str
    parsed_json: Any = None
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: int = 0
    metadata: dict[str, Any] = field(default_factory=dict)


class LLMRouterError(RuntimeError):
    """Raised when an LLM provider call fails after retries."""


def extract_json_payload(raw_text: str) -> Any:
    """Robustly parse JSON from an LLM response, tolerating markdown code fences."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Fallback: locate outermost JSON object or array
        start_obj = cleaned.find("{")
        end_obj = cleaned.rfind("}")
        if start_obj != -1 and end_obj > start_obj:
            return json.loads(cleaned[start_obj : end_obj + 1])
        start_arr = cleaned.find("[")
        end_arr = cleaned.rfind("]")
        if start_arr != -1 and end_arr > start_arr:
            return json.loads(cleaned[start_arr : end_arr + 1])
        raise


def _http_post_json(
    url: str,
    headers: dict[str, str],
    payload: dict[str, Any],
    *,
    timeout_sec: int,
    max_retries: int,
) -> dict[str, Any]:
    body = json.dumps(payload).encode("utf-8")
    last_err: Exception | None = None

    for attempt in range(max_retries + 1):
        req = urllib.request.Request(url, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw)
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            last_err = LLMRouterError(f"HTTP {exc.code} from {url}: {err_body[:500]}")
            if exc.code in (429, 500, 502, 503, 504) and attempt < max_retries:
                retry_after = exc.headers.get("Retry-After") if exc.headers else None
                wait_sec = float(retry_after) if retry_after and retry_after.isdigit() else min(2 ** (attempt + 1) * 2.0, 20.0)
                print(f"        [retry {attempt + 1}/{max_retries}] HTTP {exc.code}, waiting {wait_sec:.1f}s...", flush=True)
                time.sleep(wait_sec)
                continue
            raise last_err from exc
        except (urllib.error.URLError, TimeoutError) as exc:
            last_err = LLMRouterError(f"Network error calling {url}: {exc}")
            if attempt < max_retries:
                wait_sec = min(2 ** (attempt + 1), 12.0)
                print(f"        [retry {attempt + 1}/{max_retries}] {exc}, waiting {wait_sec:.1f}s...", flush=True)
                time.sleep(wait_sec)
                continue
            raise last_err from exc

    raise last_err or LLMRouterError(f"Failed calling {url}")


class PluggableLLMRouter:
    """Unified interface dispatching prompts to Gemini, OpenAI-compatible, Anthropic, or Mock."""

    def __init__(self, config: ModelConfig) -> None:
        self.config = config
        self.active_model = config.model

    def generate(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        expect_json: bool = True,
        mock_context: dict[str, Any] | None = None,
    ) -> LLMResponse:
        t0 = time.monotonic()
        provider = self.config.provider

        candidate_models = [self.active_model] + [
            m for m in self.config.fallback_models if m != self.active_model
        ]
        last_err: Exception | None = None
        resp: LLMResponse | None = None

        for idx, model_name in enumerate(candidate_models):
            try:
                if provider == "mock":
                    resp = self._call_mock(system_prompt=system_prompt, user_prompt=user_prompt, mock_context=mock_context or {})
                elif provider == "gemini":
                    resp = self._call_gemini(model=model_name, system_prompt=system_prompt, user_prompt=user_prompt, expect_json=expect_json)
                elif provider in ("openai", "openai_compatible"):
                    resp = self._call_openai(model=model_name, system_prompt=system_prompt, user_prompt=user_prompt, expect_json=expect_json)
                elif provider == "anthropic":
                    resp = self._call_anthropic(model=model_name, system_prompt=system_prompt, user_prompt=user_prompt)
                else:
                    raise LLMRouterError(
                        f"Unsupported provider '{provider}'. Use one of: gemini, openai, openai_compatible, anthropic, mock."
                    )
                if model_name != self.active_model:
                    print(f"        [failover] Switched active model to {provider}/{model_name}", flush=True)
                    self.active_model = model_name
                break
            except LLMRouterError as exc:
                last_err = exc
                err_txt = str(exc)
                transient = any(tok in err_txt for tok in ("HTTP 503", "HTTP 429", "HTTP 500", "HTTP 404", "timed out", "Network error"))
                if transient and idx + 1 < len(candidate_models):
                    next_m = candidate_models[idx + 1]
                    print(f"        [failover] {provider}/{model_name} unavailable -> falling back to {provider}/{next_m}", flush=True)
                    continue
                raise

        if resp is None:
            raise last_err or LLMRouterError("All candidate models failed.")

        resp.latency_ms = int((time.monotonic() - t0) * 1000)
        if expect_json:
            try:
                resp.parsed_json = extract_json_payload(resp.text)
            except json.JSONDecodeError as exc:
                raise LLMRouterError(
                    f"Model {resp.provider}/{resp.model} did not return valid JSON: {exc}\nSnippet: {resp.text[:400]}"
                ) from exc
        return resp

    def _call_gemini(self, *, model: str, system_prompt: str, user_prompt: str, expect_json: bool) -> LLMResponse:
        api_key = (os.environ.get("GEMINI_RAW_API_KEY") or os.environ.get("GEMINI_API_KEY") or "").strip()
        if not api_key:
            raise LLMRouterError(
                "GEMINI_API_KEY is missing. Get a free key at https://aistudio.google.com/apikey "
                "or run with --mock for an offline dry-run."
            )

        # Try native endpoint (x-goog-api-key) first; if auth/proxy is configured for Bearer mode,
        # automatically fall back to Google's official OpenAI-compatible Gemini endpoint (Authorization: Bearer).
        try:
            return self._call_gemini_native(model=model, api_key=api_key, system_prompt=system_prompt, user_prompt=user_prompt, expect_json=expect_json)
        except LLMRouterError as native_err:
            err_str = str(native_err)
            if any(code in err_str for code in ("API_KEY_INVALID", "HTTP 401")):
                try:
                    return self._call_gemini_bearer_compat(
                        model=model,
                        api_key=api_key,
                        system_prompt=system_prompt,
                        user_prompt=user_prompt,
                        expect_json=expect_json,
                    )
                except LLMRouterError as bearer_err:
                    raise LLMRouterError(
                        f"Gemini failed on both native (x-goog-api-key) and Bearer (/v1beta/openai) endpoints.\n"
                        f"Native: {native_err}\nBearer: {bearer_err}"
                    ) from bearer_err
            raise

    def _call_gemini_native(self, *, model: str, api_key: str, system_prompt: str, user_prompt: str, expect_json: bool) -> LLMResponse:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        }
        gen_config: dict[str, Any] = {
            "temperature": self.config.temperature,
            "maxOutputTokens": 32768,
        }
        if expect_json:
            gen_config["responseMimeType"] = "application/json"

        payload: dict[str, Any] = {
            "systemInstruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": gen_config,
        }

        if self.config.thinking_level and self.config.thinking_level != "none":
            payload["generationConfig"]["thinkingConfig"] = {
                "thinkingLevel": self.config.thinking_level.upper()
            }

        try:
            data = _http_post_json(
                url,
                headers,
                payload,
                timeout_sec=self.config.timeout_sec,
                max_retries=self.config.max_retries,
            )
        except LLMRouterError as exc:
            if "thinkingConfig" in str(exc) or "thinkingLevel" in str(exc):
                payload["generationConfig"].pop("thinkingConfig", None)
                data = _http_post_json(
                    url,
                    headers,
                    payload,
                    timeout_sec=self.config.timeout_sec,
                    max_retries=self.config.max_retries,
                )
            else:
                raise

        candidates = data.get("candidates") or []
        if not candidates:
            raise LLMRouterError(f"Gemini returned empty candidates: {json.dumps(data)[:400]}")
        parts = candidates[0].get("content", {}).get("parts") or []
        text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
        usage = data.get("usageMetadata") or {}

        return LLMResponse(
            provider="gemini",
            model=model,
            text=text,
            input_tokens=int(usage.get("promptTokenCount", 0)),
            output_tokens=int(usage.get("candidatesTokenCount", 0)),
            metadata={"finish_reason": candidates[0].get("finishReason"), "auth_mode": "x-goog-api-key"},
        )

    def _call_gemini_bearer_compat(self, *, model: str, api_key: str, system_prompt: str, user_prompt: str, expect_json: bool) -> LLMResponse:
        """Official Gemini OpenAI-compatible endpoint using Authorization: Bearer."""
        url = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        }
        payload: dict[str, Any] = {
            "model": model,
            "temperature": self.config.temperature,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        if expect_json:
            payload["response_format"] = {"type": "json_object"}
        if self.config.thinking_level and self.config.thinking_level in ("low", "medium", "high"):
            payload["reasoning_effort"] = self.config.thinking_level

        try:
            data = _http_post_json(
                url,
                headers,
                payload,
                timeout_sec=self.config.timeout_sec,
                max_retries=self.config.max_retries,
            )
        except LLMRouterError as exc:
            if "reasoning_effort" in str(exc):
                payload.pop("reasoning_effort", None)
                data = _http_post_json(
                    url,
                    headers,
                    payload,
                    timeout_sec=self.config.timeout_sec,
                    max_retries=self.config.max_retries,
                )
            else:
                raise

        choices = data.get("choices") or []
        if not choices:
            raise LLMRouterError(f"Gemini Bearer compat API returned no choices: {json.dumps(data)[:400]}")
        text = choices[0].get("message", {}).get("content", "")
        usage = data.get("usage") or {}

        return LLMResponse(
            provider="gemini",
            model=model,
            text=text,
            input_tokens=int(usage.get("prompt_tokens", 0)),
            output_tokens=int(usage.get("completion_tokens", 0)),
            metadata={"auth_mode": "bearer-openai-compat"},
        )

    def _call_openai(self, *, model: str, system_prompt: str, user_prompt: str, expect_json: bool) -> LLMResponse:
        api_key = os.environ.get("OPENAI_API_KEY", "").strip()
        base_url = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        if not api_key and "localhost" not in base_url and "127.0.0.1" not in base_url:
            raise LLMRouterError("OPENAI_API_KEY is missing for openai/openai_compatible provider.")

        url = f"{base_url}/chat/completions"
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key or 'local'}",
        }
        payload: dict[str, Any] = {
            "model": model,
            "temperature": self.config.temperature,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        if expect_json:
            payload["response_format"] = {"type": "json_object"}

        data = _http_post_json(
            url,
            headers,
            payload,
            timeout_sec=self.config.timeout_sec,
            max_retries=self.config.max_retries,
        )
        choices = data.get("choices") or []
        if not choices:
            raise LLMRouterError(f"OpenAI-compatible API returned no choices: {json.dumps(data)[:400]}")
        text = choices[0].get("message", {}).get("content", "")
        usage = data.get("usage") or {}

        return LLMResponse(
            provider=self.config.provider,
            model=model,
            text=text,
            input_tokens=int(usage.get("prompt_tokens", 0)),
            output_tokens=int(usage.get("completion_tokens", 0)),
            metadata={"base_url": base_url},
        )

    def _call_anthropic(self, *, model: str, system_prompt: str, user_prompt: str) -> LLMResponse:
        api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
        if not api_key:
            raise LLMRouterError("ANTHROPIC_API_KEY is missing for anthropic provider.")

        url = "https://api.anthropic.com/v1/messages"
        headers = {
            "Content-Type": "application/json",
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
        }
        payload = {
            "model": model,
            "max_tokens": 4096,
            "temperature": self.config.temperature,
            "system": system_prompt,
            "messages": [{"role": "user", "content": user_prompt}],
        }
        data = _http_post_json(
            url,
            headers,
            payload,
            timeout_sec=self.config.timeout_sec,
            max_retries=self.config.max_retries,
        )
        blocks = data.get("content") or []
        text = "".join(b.get("text", "") for b in blocks if b.get("type") == "text")
        usage = data.get("usage") or {}

        return LLMResponse(
            provider="anthropic",
            model=model,
            text=text,
            input_tokens=int(usage.get("input_tokens", 0)),
            output_tokens=int(usage.get("output_tokens", 0)),
        )

    def _call_mock(self, *, system_prompt: str, user_prompt: str, mock_context: dict[str, Any]) -> LLMResponse:
        """Deterministic heuristic simulator for offline testing & CI verification."""
        mode = mock_context.get("mode", "analyst")
        if mode == "analyst":
            posts = mock_context.get("posts", [])
            is_v1 = mock_context.get("prompt_version") == "v1"
            results = []
            for p in posts:
                txt = p.get("text", "")
                low = txt.lower()
                sarcastic = any(k in low for k in ("nothing says", "oh yeah", "sure, love paying", "yay for"))
                if any(k in low for k in ("fake meat", "mock meat", "beyond", "impossible", "pea protein", "fake chicken", "imitation")):
                    tag, sent = "FAKE_MEAT_FATIGUE", "negative"
                elif any(k in low for k in ("boyfriend", "girlfriend", "partner", "date night", "anniversary", "husband", "wife")):
                    tag, sent = "DATE_NIGHT_DOUBT", "negative"
                elif any(k in low for k in ("salad", "hungry", "rabbit food", "tiny portion", "not filling")):
                    tag, sent = "COLD_SALAD_STEREOTYPE", "negative"
                elif any(k in low for k in ("preachy", "guilt", "lecture", "judged", "label")):
                    tag, sent = "PREACHY_LABEL_BACKLASH", "negative"
                elif any(k in low for k in ("expensive", "overpriced", "$200", "$180", "worth it", "price")):
                    tag, sent = "PRICE_VALUE_CONCERN", "negative"
                elif any(k in low for k in ("maitake", "mushroom", "michelin", "plates london", "incredible", "loved", "amazing", "ferment")):
                    tag, sent = "FLAVOR_WONDER_PRAISE", "positive"
                else:
                    tag, sent = "OTHER_IRRELEVANT", "neutral"

                # Simulate v1 baseline weakness on sarcasm for dry-run demo testing
                if is_v1 and sarcastic:
                    sent = "positive"
                    sarcastic_out = False
                else:
                    sarcastic_out = sarcastic

                words = txt.split()
                quote = " ".join(words[: min(12, len(words))]) if tag != "OTHER_IRRELEVANT" else ""
                results.append(
                    {
                        "post_id": p["post_id"],
                        "sentiment": sent,
                        "pain_point_tag": tag,
                        "is_sarcasm": sarcastic_out,
                        "evidence_quote": quote,
                        "confidence": 0.86 if not is_v1 else 0.72,
                    }
                )
            return LLMResponse(
                provider="mock",
                model="deterministic-simulator",
                text=json.dumps({"results": results}, ensure_ascii=False),
                input_tokens=len(user_prompt) // 4,
                output_tokens=len(results) * 45,
            )

        # Creative mock mode
        top_tags = mock_context.get("top_pain_points") or ["FAKE_MEAT_FATIGUE", "DATE_NIGHT_DOUBT"]
        site_domain = mock_context.get("site_domain", "https://122562788ab.github.io/tertia-ai-social-agent").rstrip("/")
        payload = {
            "campaign_theme": "Fire, Wild Mushrooms & Candlelight — Zero Imitation",
            "strategic_rationale": (
                f"Today's verified social listening highlighted {top_tags[0]} and "
                f"{top_tags[-1]} as top diner barriers. Tertia Muse responds with warm charcoal-roasted "
                "botanical craft and candlelit date-night storytelling."
            ),
            "targeted_pain_points": top_tags[:2],
            "channels": {
                "ig_reels": {
                    "target_pain_point": top_tags[0],
                    "target_persona": "Persona A · Curious Food & Art Lovers (Ages 22–35)",
                    "featured_plate": "Charcoal-Roasted Maitake & Black Truffle Glaze",
                    "hook_first_2s": "Close-up knife slicing crisp charcoal-roasted wild maitake petals under warm candlelight.",
                    "shot_list_15s": [
                        "00-03s: Macro shot of crispy maitake crust crackling under brass knife.",
                        "03-08s: Slow pour of warm black-garlic pine-truffle glaze from an aged brass spoon.",
                        "08-12s: Steam rising against deep forest walls and glowing candlelight.",
                        "12-15s: Linen tasting card reveal: '72-Hour Aged Maitake — The Third Taste.'"
                    ],
                    "audio_cue": "Pure kitchen ASMR—white-charcoal crackle, warm glaze drip, soft glass clink.",
                    "caption": (
                        "No imitation. Just 72-hour aged mountain maitake roasted crisp over white charcoal "
                        "and finished tableside with warm black-truffle glaze. Built for Friday nights when "
                        "you crave deep savory richness—and want to walk out feeling light. Reserve your table "
                        "inside the painting."
                    ),
                    "hashtags": ["#TheThirdTaste", "#DineInAPainting", "#FoodASMR", "#FineDining", "#WildMushrooms"],
                    "cta_url": f"{site_domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_muse_daily",
                },
                "red_xiaohongshu": {
                    "target_pain_point": top_tags[-1],
                    "target_persona": "Persona A · Curious Food & Art Lovers (Ages 22–35)",
                    "featured_plate": "Roasted Beetroot Rose over Toasted-Hazelnut Cream",
                    "title": "Friday Date Night Beyond Steakhouses: Stepping Into a Candlelit Oil Painting",
                    "body": (
                        "Tired of choosing between the same steakhouse or an uninspiring cold salad bowl for Friday night? "
                        "At Tertia, we treat dinner as a two-hour escape inside a warm Renaissance painting. "
                        "Start with slow-roasted ruby beetroot ribbons over toasted-hazelnut cream, follow with 72-hour aged "
                        "charcoal maitake, and toast with sparkling pear-skin kombucha. 76% of our first-time guests are "
                        "everyday meat-eaters—and they leave talking about flavors they have never tasted before."
                    ),
                    "carousel_frames": [
                        "Frame 1 (Cover): Candlelit carved walnut doors opening to a warm golden table setting.",
                        "Frame 2 (Hero Plate): Roasted Beetroot Rose glowing over velvety toasted-hazelnut cream.",
                        "Frame 3 (Craft Detail): Tableside pour of glowing saffron broth over crispy artichoke heart.",
                        "Frame 4 (Light After-Dinner Feel & Booking): Cotton menu card + link to weekend reservations."
                    ],
                    "hashtags": ["#DineInAPainting", "#TheThirdTaste", "#DateNightDining", "#TastingMenu"],
                    "cta_url": f"{site_domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_muse_daily",
                },
                "threads": {
                    "target_pain_point": top_tags[0],
                    "target_persona": "Persona C · Food Critics & Mindful Tastemakers",
                    "featured_plate": "Roasted Fig & Pear Tart with Upcycled Sparkling Kombucha",
                    "post_text": (
                        "Test-kitchen note — Batch #24 of our roasted pear-skin sparkling kombucha just hit the exact "
                        "smoky amber finish we wanted to pair with 72-hour aged maitake. Humans rely on a handful of "
                        "cuts, yet 30,000+ real plants and mushrooms sit waiting to be roasted and fermented properly. "
                        "What wild ingredient surprised you most this year?"
                    ),
                    "hashtags": ["#TheThirdTaste", "#CulinaryCraft"],
                    "cta_url": f"{site_domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_muse_daily",
                },
            },
            "self_audit": {
                "appetite_first_score_1_to_10": 9,
                "non_vegan_appeal_score_1_to_10": 9,
                "banned_terms_detected": [],
                "confirmation_note": "Verified zero banned terms; all three platform posts directly address today's top verified pain points.",
            },
        }
        return LLMResponse(
            provider="mock",
            model="deterministic-simulator",
            text=json.dumps(payload, ensure_ascii=False),
            input_tokens=len(user_prompt) // 4,
            output_tokens=620,
        )
