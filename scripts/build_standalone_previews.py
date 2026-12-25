#!/usr/bin/env python3
"""
Build 100% self-contained, zero-CDN, Tertia Editorial Monograph single-file HTML previews
into the conversation artifact directory (and optional dist/previews).

Bundles:
1. Tertia_Muse_Live_Lab_Preview.html
   - Exact site/agent/index.html + agent-lab.css + agent-lab.js
   - Embedded Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono (.woff2 Latin subsets)
   - Embedded compressed Neo-Renaissance oil-painting backdrops (realm-3-forest & realm-1-stardust)
   - Embedded window.__TERTIA_INLINE_EXPLORER__ (all 1,849 tagged 2026 records)
   - Embedded window.__TERTIA_INLINE_REPORT__ (full latest-report.json)
2. Tertia_Final_Slides_Preview.html
   - Exact presentation/Tertia_Final_Demo_Slides.html (museum-grade Tertia Editorial 8-slide deck)
   - Embedded local .woff2 fonts (replacing any external Google Fonts link for zero-CDN offline viewing)
   - Embedded latest-report.json fallback snapshot
"""

from __future__ import annotations

import base64
import io
import json
import re
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
ARTIFACT_DIR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "5f74839b-1113-4f92-bf88-4d257f2f5929"
)


def b64_file(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def b64_jpeg_resized(path: Path, max_width: int = 1100, quality: int = 70) -> str:
    with Image.open(path) as img:
        img = img.convert("RGB")
        if img.width > max_width:
            ratio = max_width / float(img.width)
            img = img.resize((max_width, int(img.height * ratio)), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, format="JPEG", quality=quality, optimize=True)
        return base64.b64encode(buf.getvalue()).decode("ascii")


def build_embedded_fonts_css() -> str:
    fonts_dir = REPO_ROOT / "site" / "assets" / "fonts"
    # Variable Latin .woff2 files covering full weight ranges cleanly in 4 compact rules (~134 KB raw)
    specs = [
        ("Cormorant Garamond", "italic", "300 700", "tertia-font-02-01c9275aa0.woff2"),
        ("Cormorant Garamond", "normal", "300 700", "tertia-font-04-5a7f94a1fa.woff2"),
        ("JetBrains Mono", "normal", "400 600", "tertia-font-06-340e696a95.woff2"),
        ("Plus Jakarta Sans", "normal", "300 700", "tertia-font-08-069be307c1.woff2"),
    ]
    blocks = []
    for family, style, weight, filename in specs:
        fpath = fonts_dir / filename
        data_uri = f"data:font/woff2;base64,{b64_file(fpath)}"
        blocks.append(
            f"@font-face {{\n"
            f"  font-family: '{family}';\n"
            f"  font-style: {style};\n"
            f"  font-weight: {weight};\n"
            f"  font-display: swap;\n"
            f"  src: url('{data_uri}') format('woff2');\n"
            f"}}"
        )
    return "\n".join(blocks)


def safe_inline_json(obj: object) -> str:
    """Serialize JSON safely for embedding inside HTML <script> tags."""
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return raw.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def build_lab_preview(out_path: Path) -> dict:
    html = (REPO_ROOT / "site" / "agent" / "index.html").read_text(encoding="utf-8")
    css = (REPO_ROOT / "site" / "agent" / "agent-lab.css").read_text(encoding="utf-8")
    js = (REPO_ROOT / "site" / "agent" / "agent-lab.js").read_text(encoding="utf-8")

    explorer = json.loads((REPO_ROOT / "site" / "data" / "corpus-explorer.json").read_text(encoding="utf-8"))
    report = json.loads((REPO_ROOT / "site" / "data" / "latest-report.json").read_text(encoding="utf-8"))
    # Keep report compact without duplicating full recent_samples (already in 1,849-record explorer)
    report_compact = dict(report)
    if isinstance(report_compact.get("recent_samples"), list) and len(report_compact["recent_samples"]) > 24:
        report_compact["recent_samples"] = report_compact["recent_samples"][:24]

    # Inline ambient Neo-Renaissance oil-painting backdrops into CSS
    forest_uri = f"data:image/jpeg;base64,{b64_jpeg_resized(REPO_ROOT / 'site/assets/realm-3-forest.jpg', 1100, 68)}"
    stardust_uri = f"data:image/jpeg;base64,{b64_jpeg_resized(REPO_ROOT / 'site/assets/realm-1-stardust.jpg', 900, 68)}"
    css_inlined = css.replace("../assets/realm-3-forest.jpg", forest_uri).replace(
        "../assets/realm-1-stardust.jpg", stardust_uri
    )

    fonts_css = build_embedded_fonts_css()
    combined_style = f"<style>\n{fonts_css}\n\n{css_inlined}\n</style>"

    # Replace external stylesheet links with inlined styles
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="\.\./css/fonts\.css"\s*/?>', "", html)
    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="agent-lab\.css"\s*/?>',
        lambda _: combined_style,
        html,
        count=1,
    )

    # Convert relative "../index.html" back links to subtle non-broken anchor notice inside standalone preview
    html = html.replace(
        'href="../index.html"',
        'href="#lab-top" data-standalone-note="brand-monograph"',
    )

    # Inject inline data payload right before inlined agent-lab.js
    inline_data_script = (
        "<script>\n"
        f"window.__TERTIA_INLINE_EXPLORER__ = {safe_inline_json(explorer)};\n"
        f"window.__TERTIA_INLINE_REPORT__ = {safe_inline_json(report_compact)};\n"
        "</script>\n"
        f"<script>\n{js.replace('</script>', '<\\/script>')}\n</script>"
    )
    html = re.sub(
        r'<script\s+src="agent-lab\.js"\s*></script>',
        lambda _: inline_data_script,
        html,
        count=1,
    )

    out_path.write_text(html, encoding="utf-8")
    return {
        "path": str(out_path),
        "bytes": out_path.stat().st_size,
        "records": len(explorer.get("records", [])),
    }


def build_slides_preview(out_path: Path) -> dict:
    slides_path = REPO_ROOT / "presentation" / "Tertia_Final_Demo_Slides.html"
    html = slides_path.read_text(encoding="utf-8")
    fonts_css = build_embedded_fonts_css()

    # Strip any external Google Fonts / preconnect links and inject embedded local .woff2 fonts
    html = re.sub(r'<link[^>]+fonts\.googleapis\.com[^>]*>', "", html)
    html = re.sub(r'<link[^>]+fonts\.gstatic\.com[^>]*>', "", html)
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="\.\./site/css/fonts\.css"\s*/?>', "", html)

    # Also inline any ../site/assets/*.jpg references if present
    def _inline_asset(match: re.Match) -> str:
        rel = match.group(1)
        asset_path = (REPO_ROOT / "presentation" / rel).resolve()
        if asset_path.exists() and asset_path.suffix.lower() in {".jpg", ".jpeg", ".png"}:
            return f"data:image/jpeg;base64,{b64_jpeg_resized(asset_path, 1100, 72)}"
        return match.group(0)

    html = re.sub(r'(\.\./site/assets/[A-Za-z0-9._-]+\.(?:jpg|jpeg|png))', _inline_asset, html)

    # Inject embedded fonts right at the top of <head> after <meta>
    font_style_tag = f"<style id=\"tertia-embedded-fonts\">\n{fonts_css}\n</style>\n"
    if "</head>" in html:
        html = html.replace("</head>", font_style_tag + "</head>", 1)

    # Inject inline report snapshot so slides never need fetch('../site/data/latest-report.json')
    report = json.loads((REPO_ROOT / "site" / "data" / "latest-report.json").read_text(encoding="utf-8"))
    report_compact = dict(report)
    if isinstance(report_compact.get("recent_samples"), list) and len(report_compact["recent_samples"]) > 12:
        report_compact["recent_samples"] = report_compact["recent_samples"][:12]
    inline_report = f"<script>window.__TERTIA_INLINE_REPORT__ = {safe_inline_json(report_compact)};</script>\n"
    html = html.replace("</head>", inline_report + "</head>", 1)

    out_path.write_text(html, encoding="utf-8")
    return {
        "path": str(out_path),
        "bytes": out_path.stat().st_size,
    }


def update_metadata(artifact_path: Path, summary: str) -> None:
    meta_path = Path(str(artifact_path) + ".metadata.json")
    payload = {
        "summary": summary,
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "userFacing": True,
    }
    meta_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def main() -> None:
    lab_out = ARTIFACT_DIR / "Tertia_Muse_Live_Lab_Preview.html"
    slides_out = ARTIFACT_DIR / "Tertia_Final_Slides_Preview.html"

    lab_info = build_lab_preview(lab_out)
    slides_info = build_slides_preview(slides_out)

    update_metadata(
        lab_out,
        "Tertia Editorial Monograph v3.0 — 100% self-contained Interactive Multi-Tag Social Listening & On-Demand AI Strategy Workbench (1,849 real tagged 2026 posts, 10 granular bilingual tags with OR/AND filter, live Media Voice & Daily/Monthly SVG trends, instant curated + optional live Gemini strategy engine with 0/20 Brand Firewall, and 4-Gate Confirmation Ledger).",
    )
    update_metadata(
        slides_out,
        "Tertia Editorial Monograph 8-Slide Presentation Deck (3.5–4.0 min Sharing & Discussion format) for Mianhua Wei (0005927), synced to the full 1,849-post 2026 v3.0 database, 98.0% verbatim grounding, 76 Tukey IQR outliers, Interactive Workbench walkthrough, Personal Implications, and APA 7th Edition references.",
    )

    print(json.dumps({"lab": lab_info, "slides": slides_info}, indent=2))


if __name__ == "__main__":
    main()
