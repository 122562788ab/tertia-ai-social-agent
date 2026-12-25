#!/usr/bin/env python3
"""
Tertia Muse — Local Static Site + Multimodal AI Studio Proxy Server
===================================================================
Zero-dependency Python 3.12 server that:
1. Serves `site/` (Brand Monograph + /agent/ Workbench)
2. Exposes CORS-enabled `/api/studio/*` endpoints backed by `agent/media_studio.py`
   so local users never have to paste secrets into the browser (reads GEMINI_RAW_API_KEY
   / META_API_KEY from environment, or optional `X-Studio-Key` session header).

Usage:
  python3 scripts/media_studio_server.py --port 8180
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from agent.media_studio import (
    VERIFIED_PAID_CATALOG,
    build_photorealistic_prompt,
    discover_gemini_models,
    generate_editorial_photo,
    generate_video_clip,
    poll_video_job,
    synthesize_steered_strategy,
)


class TertiaStudioHandler(SimpleHTTPRequestHandler):
    def _send_cors_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Studio-Key, X-Video-Key")

    def _send_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self) -> None:
        if self.path == "/api/studio/health":
            self._send_json(
                {
                    "ok": True,
                    "gemini_env_ready": bool(os.environ.get("GEMINI_RAW_API_KEY") or os.environ.get("GEMINI_API_KEY")),
                    "meta_muse_env_ready": bool(os.environ.get("META_API_KEY")),
                    "catalog": VERIFIED_PAID_CATALOG,
                }
            )
            return
        if self.path == "/api/studio/models":
            try:
                key = self.headers.get("X-Studio-Key") or None
                self._send_json({"ok": True, "discovered": discover_gemini_models(key), "catalog": VERIFIED_PAID_CATALOG})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=400)
            return
        super().do_GET()

    def do_POST(self) -> None:
        try:
            body = self._read_json_body()
            gemini_key = self.headers.get("X-Studio-Key") or body.get("api_key") or None
            video_key = self.headers.get("X-Video-Key") or body.get("video_api_key") or None

            if self.path == "/api/studio/strategy":
                res = synthesize_steered_strategy(
                    selected_tags=body.get("selected_tags", []),
                    top_quotes=body.get("top_quotes", []),
                    user_prompt=body.get("user_prompt", ""),
                    language=body.get("language", "en"),
                    model=body.get("model", "gemini-4-carbon"),
                    previous_strategy=body.get("previous_strategy"),
                    site_domain=body.get("site_domain", "https://122562788ab.github.io/tertia-ai-social-agent"),
                    api_key=gemini_key,
                )
                self._send_json({"ok": True, **res})
                return

            if self.path == "/api/studio/image":
                raw_prompt = body.get("prompt", "")
                if body.get("apply_anti_ai_guard", True):
                    final_prompt = build_photorealistic_prompt(
                        raw_prompt,
                        dish_hint=body.get("dish_hint", ""),
                        channel=body.get("channel", "red_xiaohongshu"),
                    )
                else:
                    final_prompt = raw_prompt
                res = generate_editorial_photo(
                    prompt=final_prompt,
                    model=body.get("model", "gemini-nano-banana-3"),
                    aspect_ratio=body.get("aspect_ratio", "3:4"),
                    image_size=body.get("image_size", "1K"),
                    previous_interaction_id=body.get("previous_interaction_id"),
                    api_key=gemini_key,
                )
                self._send_json({"ok": True, "used_prompt": final_prompt, **res})
                return

            if self.path == "/api/studio/video":
                provider = body.get("provider", "gemini_omni")
                res = generate_video_clip(
                    provider=provider,
                    prompt=body.get("prompt", ""),
                    model=body.get("model"),
                    aspect_ratio=body.get("aspect_ratio", "9:16"),
                    duration_seconds=int(body.get("duration_seconds", 6)),
                    resolution=body.get("resolution", "720p"),
                    skill_preset=body.get("skill_preset", "tvc_product_hero"),
                    reference_image_data_uri=body.get("reference_image_data_uri"),
                    api_key=gemini_key if provider == "gemini_omni" else video_key,
                    gateway_base_url=body.get("gateway_base_url"),
                )
                self._send_json({"ok": True, **res})
                return

            if self.path == "/api/studio/video/poll":
                res = poll_video_job(body["poll_endpoint"], video_key or os.environ.get("META_API_KEY", ""))
                self._send_json({"ok": True, **res})
                return

            self._send_json({"ok": False, "error": f"Unknown endpoint: {self.path}"}, status=404)
        except Exception as exc:
            self._send_json({"ok": False, "error": str(exc)}, status=400)


def main() -> None:
    parser = argparse.ArgumentParser(description="Tertia Muse Local Studio Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8180)
    args = parser.parse_args()

    site_dir = str(REPO_ROOT / "site")
    handler = partial(TertiaStudioHandler, directory=site_dir)
    server = ThreadingHTTPServer((args.host, args.port), handler)
    print(f"Tertia Studio Server listening on http://{args.host}:{args.port} (serving {site_dir})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
