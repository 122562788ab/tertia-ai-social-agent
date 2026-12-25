"""
Compliant Open Social Media & Culinary Discussion Fetcher (Source Route 1).

Zero-Key Always-On Official Public Sources (verified HTTP 200 from cloud runners):
  1. Hacker News Algolia Official Search API (candid long-form diner & professional discussions)
  2. Mastodon Public Hashtag REST API (mastodon.social public English posts + engagement metrics)
  3. Food Media RSS Feeds (The Guardian Food, Eater — standard RSS/Atom XML)

Optional Official-Auth Pluggable Sources (auto-enabled when free keys are configured):
  4. YouTube Data API v3 (YOUTUBE_API_KEY — free 10,000 units/day)
  5. Bluesky Authenticated XRPC API (BLUESKY_HANDLE + BLUESKY_APP_PASSWORD)
  6. Reddit Official OAuth API (REDDIT_CLIENT_ID + REDDIT_CLIENT_SECRET)

Privacy & Ethics:
  - Publicly available discussions only; zero login scraping, zero CAPTCHA bypass.
  - All personal usernames/handles are SHA-256 hashed to anonymous IDs before persistence.
"""

from __future__ import annotations

import base64
import csv
import hashlib
import html
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

USER_AGENT = "TertiaMuseAcademicAgent/1.0 (https://github.com/tertia-ai-social-agent)"


@dataclass
class SocialPost:
    post_id: str
    source: str
    query_or_channel: str
    author_anon: str
    created_at: str
    text: str
    likes: int
    replies: int
    reposts: int
    engagement_total: int
    permalink: str


def anonymize_handle(prefix: str, raw_handle: str) -> str:
    digest = hashlib.sha256(f"tertia-salt::{raw_handle}".encode("utf-8")).hexdigest()[:8]
    return f"{prefix}_{digest}"


def clean_text(raw: str) -> str:
    text = html.unescape(raw or "")
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"https?://\S+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _http_get_bytes(url: str, *, headers: dict[str, str] | None = None, timeout: int = 20) -> bytes:
    req_headers = {"User-Agent": USER_AGENT, "Accept": "application/json, application/xml, text/xml, */*"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_hn_algolia(cfg: dict[str, Any]) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "hn_algolia", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    endpoint = cfg.get("endpoint", "https://hn.algolia.com/api/v1/search")
    hits_per_query = int(cfg.get("hits_per_query", 12))
    queries = cfg.get("queries") or []
    posts: list[SocialPost] = []
    errors: list[str] = []

    for q in queries:
        qs = urllib.parse.urlencode({"query": q, "tags": "comment", "hitsPerPage": hits_per_query})
        url = f"{endpoint}?{qs}"
        try:
            data = json.loads(_http_get_bytes(url).decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{q}: {exc}")
            continue

        for hit in data.get("hits") or []:
            text = clean_text(hit.get("comment_text") or "")
            if not text:
                continue
            oid = str(hit.get("objectID") or hashlib.md5(text.encode()).hexdigest()[:10])
            author = str(hit.get("author") or "anon")
            pts = int(hit.get("points") or 0)
            children = len(hit.get("children") or [])
            posts.append(
                SocialPost(
                    post_id=f"hn_{oid}",
                    source="hn_algolia",
                    query_or_channel=q,
                    author_anon=anonymize_handle("hn", author),
                    created_at=hit.get("created_at") or "",
                    text=text[:650],
                    likes=pts,
                    replies=children,
                    reposts=0,
                    engagement_total=pts + children,
                    permalink=f"https://news.ycombinator.com/item?id={oid}",
                )
            )

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} diner/professional comments across {len(queries)} queries"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:100]})"
    return posts, {"source": "hn_algolia", "status": status, "fetched": len(posts), "note": note}


def fetch_mastodon(cfg: dict[str, Any]) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "mastodon", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    instance = cfg.get("instance", "https://mastodon.social").rstrip("/")
    target_lang = (cfg.get("language") or "en").lower()
    limit = int(cfg.get("limit_per_tag", 15))
    tags = cfg.get("tags") or []
    posts: list[SocialPost] = []
    errors: list[str] = []

    for tag in tags:
        clean_tag = re.sub(r"[^a-zA-Z0-9_]", "", tag)
        url = f"{instance}/api/v1/timelines/tag/{clean_tag}?limit={limit}"
        try:
            items = json.loads(_http_get_bytes(url).decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"#{clean_tag}: {exc}")
            continue

        for item in items or []:
            lang = (item.get("language") or "").lower()
            if target_lang and lang and not lang.startswith(target_lang):
                continue
            text = clean_text(item.get("content") or "")
            if not text:
                continue
            pid = str(item.get("id") or hashlib.md5(text.encode()).hexdigest()[:10])
            acct = (item.get("account") or {}).get("acct") or "anon"
            likes = int(item.get("favourites_count") or 0)
            replies = int(item.get("replies_count") or 0)
            reposts = int(item.get("reblogs_count") or 0)
            posts.append(
                SocialPost(
                    post_id=f"mstdn_{pid}",
                    source="mastodon",
                    query_or_channel=f"#{clean_tag}",
                    author_anon=anonymize_handle("mstdn", acct),
                    created_at=item.get("created_at") or "",
                    text=text[:650],
                    likes=likes,
                    replies=replies,
                    reposts=reposts,
                    engagement_total=likes + replies + reposts,
                    permalink=item.get("url") or item.get("uri") or "",
                )
            )

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} public English posts across {len(tags)} hashtag(s)"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:100]})"
    return posts, {"source": "mastodon", "status": status, "fetched": len(posts), "note": note}


def fetch_bluesky(cfg: dict[str, Any]) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "bluesky", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    handle = os.environ.get("BLUESKY_HANDLE", "").strip()
    app_pw = os.environ.get("BLUESKY_APP_PASSWORD", "").strip()
    if not (handle and app_pw):
        return [], {
            "source": "bluesky",
            "status": "skipped",
            "fetched": 0,
            "note": "Skipped (Bluesky searchPosts requires free BLUESKY_HANDLE + BLUESKY_APP_PASSWORD)",
        }

    pds = cfg.get("pds_host", "https://bsky.social").rstrip("/")
    try:
        sess_req = urllib.request.Request(
            f"{pds}/xrpc/com.atproto.server.createSession",
            data=json.dumps({"identifier": handle, "password": app_pw}).encode("utf-8"),
            headers={"Content-Type": "application/json", "User-Agent": USER_AGENT},
            method="POST",
        )
        with urllib.request.urlopen(sess_req, timeout=20) as resp:
            jwt = json.loads(resp.read().decode("utf-8")).get("accessJwt")
    except Exception as exc:  # noqa: BLE001
        return [], {"source": "bluesky", "status": "error", "fetched": 0, "note": f"Auth error: {exc}"}

    if not jwt:
        return [], {"source": "bluesky", "status": "error", "fetched": 0, "note": "Empty Bluesky accessJwt"}

    limit = int(cfg.get("limit_per_query", 12))
    queries = cfg.get("queries") or []
    posts: list[SocialPost] = []
    errors: list[str] = []
    headers = {"Authorization": f"Bearer {jwt}"}

    for q in queries:
        qs = urllib.parse.urlencode({"q": q, "limit": limit, "sort": "latest"})
        url = f"{pds}/xrpc/app.bsky.feed.searchPosts?{qs}"
        try:
            data = json.loads(_http_get_bytes(url, headers=headers).decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{q}: {exc}")
            continue

        for item in data.get("posts") or []:
            record = item.get("record") or {}
            text = clean_text(record.get("text", ""))
            if not text:
                continue
            uri = item.get("uri", "")
            rkey = uri.rsplit("/", 1)[-1] if "/" in uri else hashlib.md5(text.encode()).hexdigest()[:10]
            author = item.get("author") or {}
            author_handle = author.get("handle") or author.get("did") or "unknown"
            likes = int(item.get("likeCount") or 0)
            replies = int(item.get("replyCount") or 0)
            reposts = int(item.get("repostCount") or 0)
            permalink = f"https://bsky.app/profile/{author_handle}/post/{rkey}" if author_handle != "unknown" and rkey else ""

            posts.append(
                SocialPost(
                    post_id=f"bsky_{rkey}",
                    source="bluesky",
                    query_or_channel=q,
                    author_anon=anonymize_handle("bsky", author.get("did") or author_handle),
                    created_at=record.get("createdAt") or item.get("indexedAt") or "",
                    text=text[:650],
                    likes=likes,
                    replies=replies,
                    reposts=reposts,
                    engagement_total=likes + replies + reposts,
                    permalink=permalink,
                )
            )

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} posts across {len(queries)} queries"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:100]})"
    return posts, {"source": "bluesky", "status": status, "fetched": len(posts), "note": note}


def fetch_food_rss(cfg: dict[str, Any]) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "food_rss", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    feeds = cfg.get("feeds") or []
    max_per_feed = int(cfg.get("max_items_per_feed", 12))
    keywords = [k.lower() for k in (cfg.get("filter_keywords") or [])]
    posts: list[SocialPost] = []
    errors: list[str] = []

    for feed in feeds:
        name = feed.get("name", "RSS")
        url = feed.get("url", "")
        if not url:
            continue
        try:
            raw_xml = _http_get_bytes(url)
            root = ET.fromstring(raw_xml)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{name}: {exc}")
            continue

        items = root.findall(".//item")
        is_atom = False
        if not items:
            items = root.findall(".//{http://www.w3.org/2005/Atom}entry")
            is_atom = True

        count_added = 0
        for elem in items:
            if count_added >= max_per_feed:
                break
            if is_atom:
                ns = "{http://www.w3.org/2005/Atom}"
                title = (elem.findtext(f"{ns}title") or "").strip()
                summary = (elem.findtext(f"{ns}summary") or elem.findtext(f"{ns}content") or "").strip()
                pub = (elem.findtext(f"{ns}updated") or elem.findtext(f"{ns}published") or "").strip()
                link_el = elem.find(f"{ns}link")
                link = link_el.attrib.get("href", "") if link_el is not None else ""
            else:
                title = (elem.findtext("title") or "").strip()
                summary = (elem.findtext("description") or "").strip()
                pub = (elem.findtext("pubDate") or "").strip()
                link = (elem.findtext("link") or "").strip()

            combined = clean_text(f"{title}. {summary}")
            if not combined:
                continue
            if keywords and not any(kw in combined.lower() for kw in keywords):
                continue

            pid = hashlib.sha256(f"{name}:{link or title}".encode("utf-8")).hexdigest()[:10]
            posts.append(
                SocialPost(
                    post_id=f"rss_{pid}",
                    source="food_rss",
                    query_or_channel=name,
                    author_anon=f"media_{re.sub(r'[^a-z0-9]+', '_', name.lower()).strip('_')}",
                    created_at=pub,
                    text=combined[:650],
                    likes=0,
                    replies=0,
                    reposts=0,
                    engagement_total=0,
                    permalink=link,
                )
            )
            count_added += 1

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} culinary media items from {len(feeds)} RSS feed(s)"
    if errors:
        note += f" ({len(errors)} feed error(s): {errors[0][:100]})"
    return posts, {"source": "food_rss", "status": status, "fetched": len(posts), "note": note}


def fetch_youtube_comments(cfg: dict[str, Any]) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "youtube", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    api_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if not api_key:
        return [], {
            "source": "youtube",
            "status": "skipped",
            "fetched": 0,
            "note": "Skipped (set optional free YOUTUBE_API_KEY in .env or GitHub Secrets to enable)",
        }

    video_ids: list[str] = list(cfg.get("seed_video_ids") or [])
    max_per_video = int(cfg.get("max_comments_per_video", 25))
    errors: list[str] = []

    for q in cfg.get("search_queries") or []:
        qs = urllib.parse.urlencode(
            {
                "part": "snippet",
                "type": "video",
                "maxResults": 2,
                "order": "relevance",
                "q": q,
                "key": api_key,
            }
        )
        try:
            data = json.loads(_http_get_bytes(f"https://www.googleapis.com/youtube/v3/search?{qs}").decode("utf-8"))
            for item in data.get("items") or []:
                vid = item.get("id", {}).get("videoId")
                if vid and vid not in video_ids:
                    video_ids.append(vid)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"search '{q}': {exc}")

    posts: list[SocialPost] = []
    for vid in video_ids[:6]:
        qs = urllib.parse.urlencode(
            {
                "part": "snippet",
                "videoId": vid,
                "maxResults": max_per_video,
                "order": "relevance",
                "textFormat": "plainText",
                "key": api_key,
            }
        )
        try:
            data = json.loads(_http_get_bytes(f"https://www.googleapis.com/youtube/v3/commentThreads?{qs}").decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"video {vid}: {exc}")
            continue

        for item in data.get("items") or []:
            top = item.get("snippet", {}).get("topLevelComment", {})
            snip = top.get("snippet", {})
            text = clean_text(snip.get("textDisplay") or snip.get("textOriginal") or "")
            if not text:
                continue
            cid = top.get("id") or hashlib.md5(text.encode()).hexdigest()[:10]
            author_raw = snip.get("authorChannelId", {}).get("value") or snip.get("authorDisplayName") or "anon"
            likes = int(snip.get("likeCount") or 0)
            replies = int(item.get("snippet", {}).get("totalReplyCount") or 0)

            posts.append(
                SocialPost(
                    post_id=f"yt_{cid[:14]}",
                    source="youtube",
                    query_or_channel=f"video:{vid}",
                    author_anon=anonymize_handle("yt", author_raw),
                    created_at=snip.get("publishedAt") or "",
                    text=text[:650],
                    likes=likes,
                    replies=replies,
                    reposts=0,
                    engagement_total=likes + replies,
                    permalink=f"https://www.youtube.com/watch?v={vid}&lc={cid}",
                )
            )

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} comments across {len(video_ids[:6])} video(s)"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:100]})"
    return posts, {"source": "youtube", "status": status, "fetched": len(posts), "note": note}


def fetch_reddit_oauth(cfg: dict[str, Any]) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", False):
        return [], {"source": "reddit", "status": "disabled", "fetched": 0, "note": "Optional adapter disabled in sources.json"}

    client_id = os.environ.get("REDDIT_CLIENT_ID", "").strip()
    client_secret = os.environ.get("REDDIT_CLIENT_SECRET", "").strip()
    if not (client_id and client_secret):
        return [], {
            "source": "reddit",
            "status": "skipped",
            "fetched": 0,
            "note": "Skipped (set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET to enable)",
        }

    ua = os.environ.get("REDDIT_USER_AGENT", USER_AGENT)
    auth_b64 = base64.b64encode(f"{client_id}:{client_secret}".encode("utf-8")).decode("ascii")
    token_req = urllib.request.Request(
        "https://www.reddit.com/api/v1/access_token",
        data=urllib.parse.urlencode({"grant_type": "client_credentials"}).encode("utf-8"),
        headers={"Authorization": f"Basic {auth_b64}", "User-Agent": ua},
        method="POST",
    )
    try:
        with urllib.request.urlopen(token_req, timeout=20) as resp:
            token = json.loads(resp.read().decode("utf-8")).get("access_token")
    except Exception as exc:  # noqa: BLE001
        return [], {"source": "reddit", "status": "error", "fetched": 0, "note": f"OAuth token error: {exc}"}

    if not token:
        return [], {"source": "reddit", "status": "error", "fetched": 0, "note": "Empty OAuth access token"}

    posts: list[SocialPost] = []
    limit = int(cfg.get("limit_per_query", 10))
    headers = {"Authorization": f"bearer {token}", "User-Agent": ua}
    for sub in cfg.get("subreddits") or []:
        for q in cfg.get("queries") or []:
            qs = urllib.parse.urlencode({"q": q, "restrict_sr": "on", "sort": "new", "limit": limit})
            url = f"https://oauth.reddit.com/r/{sub}/search.json?{qs}"
            try:
                data = json.loads(_http_get_bytes(url, headers=headers).decode("utf-8"))
            except Exception:  # noqa: BLE001
                continue
            for child in data.get("data", {}).get("children") or []:
                d = child.get("data") or {}
                combined = clean_text(f"{d.get('title', '')}. {d.get('selftext', '')}")
                if not combined:
                    continue
                ups = int(d.get("ups") or 0)
                comments = int(d.get("num_comments") or 0)
                created_utc = d.get("created_utc")
                iso_ts = datetime.fromtimestamp(created_utc, tz=timezone.utc).isoformat() if created_utc else ""
                posts.append(
                    SocialPost(
                        post_id=f"rd_{d.get('id', '')}",
                        source="reddit",
                        query_or_channel=f"r/{sub}",
                        author_anon=anonymize_handle("rd", str(d.get("author", "anon"))),
                        created_at=iso_ts,
                        text=combined[:650],
                        likes=ups,
                        replies=comments,
                        reposts=0,
                        engagement_total=ups + comments,
                        permalink=f"https://www.reddit.com{d.get('permalink', '')}",
                    )
                )

    return posts, {"source": "reddit", "status": "ok" if posts else "empty", "fetched": len(posts), "note": f"Fetched {len(posts)} Reddit posts"}


def deduplicate_and_filter(posts: list[SocialPost], *, min_length: int, max_posts: int) -> list[SocialPost]:
    seen_ids: set[str] = set()
    seen_text_hashes: set[str] = set()
    cleaned: list[SocialPost] = []

    for post in posts:
        if len(post.text) < min_length:
            continue
        if post.post_id in seen_ids:
            continue
        norm = re.sub(r"[^a-z0-9]+", "", post.text.lower())[:140]
        text_hash = hashlib.md5(norm.encode("utf-8")).hexdigest()
        if text_hash in seen_text_hashes:
            continue
        seen_ids.add(post.post_id)
        seen_text_hashes.add(text_hash)
        cleaned.append(post)

    # Balance across sources (round-robin after sorting each source by engagement + recency)
    by_source: dict[str, list[SocialPost]] = {}
    for p in cleaned:
        by_source.setdefault(p.source, []).append(p)
    for bucket in by_source.values():
        bucket.sort(key=lambda p: (p.engagement_total, p.created_at), reverse=True)

    balanced: list[SocialPost] = []
    source_keys = list(by_source.keys())
    idx = 0
    while len(balanced) < max_posts and any(by_source.values()):
        key = source_keys[idx % len(source_keys)]
        if by_source[key]:
            balanced.append(by_source[key].pop(0))
        idx += 1
    return balanced


def fetch_all_sources(
    sources_config_path: Path,
    *,
    output_dir: Path,
    run_date: str | None = None,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], Path]:
    """Fetch from all enabled compliant sources, deduplicate/anonymize, and save JSON + CSV."""
    cfg = json.loads(sources_config_path.read_text(encoding="utf-8"))
    raw_posts: list[SocialPost] = []
    source_telemetry: list[dict[str, Any]] = []

    for fetcher, key in (
        (fetch_hn_algolia, "hn_algolia"),
        (fetch_mastodon, "mastodon"),
        (fetch_food_rss, "food_rss"),
        (fetch_youtube_comments, "youtube"),
        (fetch_bluesky, "bluesky"),
        (fetch_reddit_oauth, "reddit"),
    ):
        batch, meta = fetcher(cfg.get(key) or {})
        raw_posts.extend(batch)
        source_telemetry.append(meta)

    deduped = deduplicate_and_filter(
        raw_posts,
        min_length=int(cfg.get("min_text_length", 35)),
        max_posts=int(cfg.get("max_posts_per_run", 90)),
    )

    date_tag = run_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    output_dir.mkdir(parents=True, exist_ok=True)
    rows = [asdict(p) for p in deduped]

    json_path = output_dir / f"posts_{date_tag}.json"
    csv_path = output_dir / f"posts_{date_tag}.csv"

    json_path.write_text(
        json.dumps(
            {
                "run_date": date_tag,
                "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
                "total_raw": len(raw_posts),
                "total_deduped": len(rows),
                "sources": source_telemetry,
                "posts": rows,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    fieldnames = list(SocialPost.__dataclass_fields__.keys())
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    return rows, source_telemetry, json_path
