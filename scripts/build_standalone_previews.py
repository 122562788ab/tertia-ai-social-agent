#!/usr/bin/env python3
"""
Build 100% self-contained, zero-CDN, Tertia Editorial Monograph single-file HTML previews
into the conversation artifact directory:

1. Tertia_Brand_Homepage_Preview.html
   - Full WebGL + 3D Orb + Bubble Physics + Morph Sculpture Brand Monograph (`site/index.html`)
   - Full EN / Full ZH switcher (`brand-content.js` + `brand-content-zh.js`)
   - Embedded .woff2 fonts + all 12 compressed JPEG realms/plates (zero external paths!)
2. Tertia_Muse_Live_Lab_Preview.html
   - Anti-AI-Slop 3-Chamber Progressive Disclosure Workbench (`site/agent/`)
   - Full EN / Full ZH switcher + WebGL Shader Stage + Ambient Stardust + Cursor Astrolabe
   - All 1,849 tagged 2026 records (`window.__TERTIA_INLINE_EXPLORER__`) + report snapshot
   - Embedded verified live `gemini-nano-banana-3` photo & `gemini-omni-1.2-flash` video proofs
3. Tertia_Final_Slides_Preview.html
   - Museum-grade 8-slide deck (`presentation/Tertia_Final_Demo_Slides.html`)
   - Full EN / Full ZH switcher (`L` hotkey) + embedded .woff2 fonts + offline report snapshot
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


def b64_jpeg_resized(path: Path, max_width: int = 1100, quality: int = 72) -> str:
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
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return raw.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def safe_inline_js(code: str) -> str:
    return code.replace("</script>", "<\\/script>").replace("</SCRIPT>", "<\\/SCRIPT>")


def load_asset_data_map(max_width: int = 1100, quality: int = 70) -> dict[str, str]:
    assets_dir = REPO_ROOT / "site" / "assets"
    mapping: dict[str, str] = {}
    for jpg in sorted(assets_dir.glob("*.jpg")):
        uri = f"data:image/jpeg;base64,{b64_jpeg_resized(jpg, max_width=max_width, quality=quality)}"
        mapping[f"assets/{jpg.name}"] = uri
        mapping[f"../assets/{jpg.name}"] = uri
    return mapping


def replace_asset_paths(text: str, asset_map: dict[str, str]) -> str:
    # Replace longest keys first (../assets/... before assets/...)
    for key in sorted(asset_map.keys(), key=len, reverse=True):
        if key in text:
            text = text.replace(key, asset_map[key])
    return text


def build_brand_homepage_preview(out_path: Path, asset_map: dict[str, str], fonts_css: str) -> dict:
    html = (REPO_ROOT / "site" / "index.html").read_text(encoding="utf-8")
    css = (REPO_ROOT / "site" / "css" / "styles.css").read_text(encoding="utf-8")
    js_en = (REPO_ROOT / "site" / "data" / "brand-content.js").read_text(encoding="utf-8")
    js_zh = (REPO_ROOT / "site" / "data" / "brand-content-zh.js").read_text(encoding="utf-8")
    js_webgl = (REPO_ROOT / "site" / "js" / "webgl-shader-stage.js").read_text(encoding="utf-8")
    js_motion = (REPO_ROOT / "site" / "js" / "motion-engine.js").read_text(encoding="utf-8")
    js_app = (REPO_ROOT / "site" / "js" / "app.js").read_text(encoding="utf-8")

    css_inlined = replace_asset_paths(css, asset_map)
    html = replace_asset_paths(html, asset_map)
    js_en = replace_asset_paths(js_en, asset_map)
    js_zh = replace_asset_paths(js_zh, asset_map)
    js_app = replace_asset_paths(js_app, asset_map)

    combined_style = f"<style>\n{fonts_css}\n\n{css_inlined}\n</style>"
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="css/fonts\.css(?:\?[^"]*)?"\s*/?>', "", html)
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="css/styles\.css(?:\?[^"]*)?"\s*/?>', lambda _: combined_style, html, count=1)

    # Inline all scripts in exact execution order
    script_replacements = [
        (r'<script\s+src="data/brand-content\.js(?:\?[^"]*)?"\s*></script>', f"<script>\n{safe_inline_js(js_en)}\n</script>"),
        (r'<script\s+src="data/brand-content-zh\.js(?:\?[^"]*)?"\s*></script>', f"<script>\n{safe_inline_js(js_zh)}\n</script>"),
        (r'<script\s+src="js/webgl-shader-stage\.js(?:\?[^"]*)?"\s*></script>', f"<script>\n{safe_inline_js(js_webgl)}\n</script>"),
        (r'<script\s+src="js/motion-engine\.js(?:\?[^"]*)?"\s*></script>', f"<script>\n{safe_inline_js(js_motion)}\n</script>"),
        (r'<script\s+src="js/app\.js(?:\?[^"]*)?"\s*></script>', f"<script>\n{safe_inline_js(js_app)}\n</script>"),
    ]
    for pattern, repl in script_replacements:
        html = re.sub(pattern, lambda _, r=repl: r, html, count=1)

    # Link Brand Homepage standalone build directly to the live /agent/ dashboard on tertia-dining.github.io
    html = html.replace('href="./agent/"', 'href="https://tertia-dining.github.io/agent/"')

    out_path.write_text(html, encoding="utf-8")
    return {"path": str(out_path), "bytes": out_path.stat().st_size}


def build_lab_preview(out_path: Path, asset_map: dict[str, str], fonts_css: str) -> dict:
    html = (REPO_ROOT / "site" / "agent" / "index.html").read_text(encoding="utf-8")
    css = (REPO_ROOT / "site" / "agent" / "agent-lab.css").read_text(encoding="utf-8")
    js = (REPO_ROOT / "site" / "agent" / "agent-lab.js").read_text(encoding="utf-8")
    js_webgl = (REPO_ROOT / "site" / "js" / "webgl-shader-stage.js").read_text(encoding="utf-8")
    js_motion = (REPO_ROOT / "site" / "js" / "motion-engine.js").read_text(encoding="utf-8")

    explorer = json.loads((REPO_ROOT / "site" / "data" / "corpus-explorer.json").read_text(encoding="utf-8"))
    report = json.loads((REPO_ROOT / "site" / "data" / "latest-report.json").read_text(encoding="utf-8"))
    report_compact = dict(report)
    if isinstance(report_compact.get("recent_samples"), list) and len(report_compact["recent_samples"]) > 24:
        report_compact["recent_samples"] = report_compact["recent_samples"][:24]

    css_inlined = replace_asset_paths(css, asset_map)
    js_inlined = replace_asset_paths(js, asset_map)
    html = replace_asset_paths(html, asset_map)

    # Inline verified live studio samples (Nano Banana 3 photo + Omni 1.2 Flash video)
    studio_dir = REPO_ROOT / "site" / "assets" / "studio"
    sample_photo_path = studio_dir / "sample_nano_banana_3_maitake.jpg"
    sample_video_path = studio_dir / "sample_omni_12_maitake.mp4"
    sample_photo_uri = (
        f"data:image/jpeg;base64,{b64_jpeg_resized(sample_photo_path, max_width=840, quality=80)}"
        if sample_photo_path.exists()
        else ""
    )
    sample_video_uri = (
        f"data:video/mp4;base64,{b64_file(sample_video_path)}"
        if sample_video_path.exists()
        else ""
    )

    combined_style = f"<style>\n{fonts_css}\n\n{css_inlined}\n</style>"
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="\.\./css/fonts\.css(?:\?[^"]*)?"\s*/?>', "", html)
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="agent-lab\.css(?:\?[^"]*)?"\s*/?>', lambda _: combined_style, html, count=1)

    # Inline shared Brand Homepage WebGL + Motion Engine scripts
    html = re.sub(
        r'<script\s+src="\.\./js/webgl-shader-stage\.js(?:\?[^"]*)?"\s*></script>',
        lambda _: f"<script>\n{safe_inline_js(js_webgl)}\n</script>",
        html,
    )
    html = re.sub(
        r'<script\s+src="\.\./js/motion-engine\.js(?:\?[^"]*)?"\s*></script>',
        lambda _: f"<script>\n{safe_inline_js(js_motion)}\n</script>",
        html,
    )

    # Link AI Dashboard back to the live Brand Homepage on tertia-dining.github.io (clean URL, no ?lang=)
    html = html.replace('href="../index.html"', 'href="https://tertia-dining.github.io/"')
    html = html.replace('href="../"', 'href="https://tertia-dining.github.io/"')

    inline_data_script = (
        "<script>\n"
        f"window.__TERTIA_INLINE_EXPLORER__ = {safe_inline_json(explorer)};\n"
        f"window.__TERTIA_INLINE_REPORT__ = {safe_inline_json(report_compact)};\n"
        f"window.__TERTIA_SAMPLE_PHOTO__ = {safe_inline_json(sample_photo_uri)};\n"
        f"window.__TERTIA_SAMPLE_VIDEO__ = {safe_inline_json(sample_video_uri)};\n"
        "</script>\n"
        f"<script>\n{safe_inline_js(js_inlined)}\n</script>"
    )
    html = re.sub(
        r'<script\s+src="agent-lab\.js(?:\?[^"]*)?"\s*></script>',
        lambda _: inline_data_script,
        html,
        count=1,
    )

    out_path.write_text(html, encoding="utf-8")
    return {
        "path": str(out_path),
        "bytes": out_path.stat().st_size,
        "records": len(explorer.get("records", [])),
        "sample_photo_embedded": bool(sample_photo_uri),
        "sample_video_embedded": bool(sample_video_uri),
    }


def build_slides_preview(out_path: Path, fonts_css: str) -> dict:
    slides_path = REPO_ROOT / "presentation" / "Tertia_Final_Demo_Slides.html"
    html = slides_path.read_text(encoding="utf-8")

    html = re.sub(r'<link[^>]+fonts\.googleapis\.com[^>]*>', "", html)
    html = re.sub(r'<link[^>]+fonts\.gstatic\.com[^>]*>', "", html)
    html = re.sub(r'<link\s+rel="stylesheet"\s+href="\.\./site/css/fonts\.css"\s*/?>', "", html)

    def _inline_asset(match: re.Match) -> str:
        rel = match.group(1)
        asset_path = (REPO_ROOT / "presentation" / rel).resolve()
        if asset_path.exists() and asset_path.suffix.lower() in {".jpg", ".jpeg", ".png"}:
            return f"data:image/jpeg;base64,{b64_jpeg_resized(asset_path, 1100, 72)}"
        return match.group(0)

    html = re.sub(r'(\.\./site/assets/[A-Za-z0-9._-]+\.(?:jpg|jpeg|png))', _inline_asset, html)

    font_style_tag = f'<style id="tertia-embedded-fonts">\n{fonts_css}\n</style>\n'
    if "</head>" in html:
        html = html.replace("</head>", font_style_tag + "</head>", 1)

    report = json.loads((REPO_ROOT / "site" / "data" / "latest-report.json").read_text(encoding="utf-8"))
    report_compact = dict(report)
    if isinstance(report_compact.get("recent_samples"), list) and len(report_compact["recent_samples"]) > 12:
        report_compact["recent_samples"] = report_compact["recent_samples"][:12]
    inline_report = f"<script>window.__TERTIA_INLINE_REPORT__ = {safe_inline_json(report_compact)};</script>\n"
    html = html.replace("</head>", inline_report + "</head>", 1)

    html = html.replace('href="../agent/"', 'href="https://tertia-dining.github.io/agent/"')
    out_path.write_text(html, encoding="utf-8")
    return {"path": str(out_path), "bytes": out_path.stat().st_size}


def update_metadata(artifact_path: Path, summary: str) -> None:
    meta_path = Path(str(artifact_path) + ".metadata.json")
    payload = {
        "summary": summary,
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "userFacing": True,
    }
    meta_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def main() -> None:
    fonts_css = build_embedded_fonts_css()
    asset_map = load_asset_data_map(max_width=1080, quality=70)

    home_out = ARTIFACT_DIR / "Tertia_Brand_Homepage_Preview.html"
    lab_out = ARTIFACT_DIR / "Tertia_Muse_Live_Lab_Preview.html"
    slides_out = ARTIFACT_DIR / "Tertia_Final_Slides_Preview.html"

    home_info = build_brand_homepage_preview(home_out, asset_map, fonts_css)
    lab_info = build_lab_preview(lab_out, asset_map, fonts_css)
    slides_info = build_slides_preview(slides_out, fonts_css)

    update_metadata(
        home_out,
        "Tertia Brand Monograph Homepage (100% self-contained zero-CDN preview) with full EN | 中文 mode switcher, WebGL GLSL dreamscape shaders, interactive 3D orb, bubble physics, morph sculpture, 4 signature dishes, and AI Marketing Lab entry.",
    )
    update_metadata(
        lab_out,
        "Tertia Muse AI Social Intelligence & Creative Studio v4.0 (100% self-contained zero-CDN preview) — Anti-AI-Slop 3-Chamber Progressive Disclosure (Macro Overview -> Deep-Dive Ledger -> AI Creative Studio), full EN | 中文 switcher, WebGL & Astrolabe cursor craft, paid Gemini 4 Director Prompt Steering, and opt-in Photorealistic Image (Nano Banana 3 + Shoot Blueprint) & Video (Gemini Omni 1.2 Flash + Meta Muse Video 2) Studios with embedded verified live proofs.",
    )
    update_metadata(
        slides_out,
        "Tertia Editorial Monograph 8-Slide Presentation Deck (3.5–4.0 min Sharing & Discussion format) with full EN | 中文 switcher (L hotkey), synced to the full 1,849-post 2026 v3.0 dataset, paid Gemini 4 + Nano Banana 3 + Omni 1.2 Flash / Muse Video 2 studio, 4-gate confirmation, and APA 7th Edition references.",
    )

    print(json.dumps({"homepage": home_info, "lab": lab_info, "slides": slides_info}, indent=2))


if __name__ == "__main__":
    main()
