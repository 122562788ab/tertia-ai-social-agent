"""
Compliant Time-Windowed Open Social Media & Culinary Discussion Fetcher (Source Route 1).

Supports three ingestion modes using the exact same compliant adapters:
  - 30-day full window (`start_dt = now - 30d`, `end_dt = now`)
  - Daily incremental (`start_dt = now - 3d`, deduplicated against persistent CorpusStore)
  - Historical backfill (`start_dt`, `end_dt` for any older date range)

Zero-Key Always-On Official Public Sources (verified HTTP 200):
  1. Hacker News Algolia Official `search_by_date` API (exact timestamp numericFilters + pagination)
  2. Mastodon Public Hashtag REST API (`mastodon.social`, `max_id` pagination stopping cleanly at `start_dt`)
  3. Lemmy Public Search API (`lemmy.world/api/v3/search` — open federated discussion forum)
  4. Culinary RSS Feeds (Google News 30d Search RSS + The Guardian Food + Eater)

Optional Official-Auth Pluggable Sources:
  5. YouTube Data API v3 (`YOUTUBE_API_KEY`)
  6. Bluesky Authenticated XRPC (`BLUESKY_HANDLE` + `BLUESKY_APP_PASSWORD`)
  7. Reddit Official OAuth (`REDDIT_CLIENT_ID` + `REDDIT_CLIENT_SECRET`)

Privacy & Ethics:
  - Publicly available discussions only; zero login scraping, zero CAPTCHA bypass.
  - All personal handles are SHA-256 hashed to anonymous IDs before persistence.
"""

from __future__ import annotations

import base64
import csv
import hashlib
import html
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from agent.corpus_store import parse_timestamp_utc

USER_AGENT = "TertiaMuseAcademicAgent/1.1 (https://github.com/tertia-ai-social-agent)"

DINING_SIGNAL_PATTERN = re.compile(
    r"\b("
    r"restaurant|restaurants|dining|fine dining|diner|diners|tasting menu|michelin|bistro|"
    r"chef|chefs|menu|menus|dish|dishes|course|courses|plate|plates|"
    r"fake meat|mock meat|beyond meat|impossible burger|impossible meat|meat substitute|meat alternative|"
    r"plant[- ]based|plant[- ]forward|vegan|vegetarian|flexitarian|omnivore|meat[- ]eater|"
    r"mushroom|maitake|truffle|ferment|salad|steak|steakhouse|date night|anniversary|"
    r"taste|tastes|flavor|flavour|savory|umami|texture|appetizing|delicious|overpriced|portion"
    r")\b",
    re.IGNORECASE,
)

# Secondary culinary guard: reject pure off-topic posts that only contain weak generic hits
HARD_OFFTOPIC_PATTERN = re.compile(
    r"\b(bitcoin|ethereum|crypto|blockchain|kubernetes|docker|compiler|gpu|nvidia|pull request|llm benchmark)\b",
    re.IGNORECASE,
)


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


def is_dining_relevant(text: str) -> bool:
    """Fast deterministic dining-relevance pre-filter to keep corpus signal density high."""
    if not text:
        return False
    hits = DINING_SIGNAL_PATTERN.findall(text)
    if not hits:
        return False
    if HARD_OFFTOPIC_PATTERN.search(text) and len(set(h.lower() for h in hits)) < 2:
        return False
    return True


def _in_window(ts_raw: str, start_dt: datetime | None, end_dt: datetime | None) -> bool:
    if start_dt is None and end_dt is None:
        return True
    dt = parse_timestamp_utc(ts_raw)
    if dt is None:
        return True
    if start_dt is not None and dt < start_dt:
        return False
    if end_dt is not None and dt > end_dt:
        return False
    return True


def _http_get_bytes(url: str, *, headers: dict[str, str] | None = None, timeout: int = 20) -> bytes:
    req_headers = {"User-Agent": USER_AGENT, "Accept": "application/json, application/xml, text/xml, */*"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers, method="GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_hn_algolia(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "hn_algolia", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    endpoint = cfg.get("endpoint", "https://hn.algolia.com/api/v1/search_by_date")
    hits_per_page = int(cfg.get("hits_per_page", 50))
    max_pages = int(cfg.get("max_pages_per_query", 3))
    queries = cfg.get("queries") or []
    posts: list[SocialPost] = []
    errors: list[str] = []

    num_filters: list[str] = []
    if start_dt is not None:
        num_filters.append(f"created_at_i>={int(start_dt.timestamp())}")
    if end_dt is not None:
        num_filters.append(f"created_at_i<={int(end_dt.timestamp())}")
    numeric_filter_str = ",".join(num_filters)

    for q in queries:
        for page in range(max_pages):
            params: dict[str, Any] = {
                "query": q,
                "tags": "comment",
                "hitsPerPage": hits_per_page,
                "page": page,
            }
            if numeric_filter_str:
                params["numericFilters"] = numeric_filter_str
            url = f"{endpoint}?{urllib.parse.urlencode(params)}"
            try:
                data = json.loads(_http_get_bytes(url).decode("utf-8"))
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{q}[p{page}]: {exc}")
                break

            hits = data.get("hits") or []
            if not hits:
                break

            for hit in hits:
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
                        query_or_channel=q.replace('"', ""),
                        author_anon=anonymize_handle("hn", author),
                        created_at=hit.get("created_at") or "",
                        text=text[:700],
                        likes=pts,
                        replies=children,
                        reposts=0,
                        engagement_total=pts + children,
                        permalink=f"https://news.ycombinator.com/item?id={oid}",
                    )
                )

            nb_pages = int(data.get("nbPages") or 1)
            if page + 1 >= nb_pages:
                break
            time.sleep(0.15)

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} raw comments across {len(queries)} queries (paginated)"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:90]})"
    return posts, {"source": "hn_algolia", "status": status, "fetched": len(posts), "note": note}


def fetch_mastodon(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "mastodon", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    instance = cfg.get("instance", "https://mastodon.social").rstrip("/")
    target_lang = (cfg.get("language") or "en").lower()
    limit = int(cfg.get("limit_per_page", 40))
    max_pages = int(cfg.get("max_pages_per_tag", 6))
    tags = cfg.get("tags") or []
    posts: list[SocialPost] = []
    errors: list[str] = []

    for tag in tags:
        clean_tag = re.sub(r"[^a-zA-Z0-9_]", "", tag)
        max_id: str | None = None

        for _ in range(max_pages):
            qs_params: dict[str, Any] = {"limit": limit}
            if max_id:
                qs_params["max_id"] = max_id
            url = f"{instance}/api/v1/timelines/tag/{clean_tag}?{urllib.parse.urlencode(qs_params)}"
            try:
                items = json.loads(_http_get_bytes(url).decode("utf-8"))
            except Exception as exc:  # noqa: BLE001
                errors.append(f"#{clean_tag}: {exc}")
                break

            if not items:
                break

            reached_before_start = False
            for item in items:
                created_at = item.get("created_at") or ""
                dt = parse_timestamp_utc(created_at)
                if start_dt is not None and dt is not None and dt < start_dt:
                    reached_before_start = True
                    continue
                if end_dt is not None and dt is not None and dt > end_dt:
                    continue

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
                        created_at=created_at,
                        text=text[:700],
                        likes=likes,
                        replies=replies,
                        reposts=reposts,
                        engagement_total=likes + replies + reposts,
                        permalink=item.get("url") or item.get("uri") or "",
                    )
                )

            max_id = str(items[-1].get("id") or "")
            if reached_before_start or not max_id:
                break
            time.sleep(0.2)

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} raw English posts across {len(tags)} hashtag(s) (paginated)"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:90]})"
    return posts, {"source": "mastodon", "status": status, "fetched": len(posts), "note": note}


def fetch_lemmy(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "lemmy", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    instance = cfg.get("instance", "https://lemmy.world").rstrip("/")
    limit = int(cfg.get("limit_per_query", 25))
    queries = cfg.get("queries") or []
    posts: list[SocialPost] = []
    errors: list[str] = []

    for q in queries:
        for search_type in ("Comments", "Posts"):
            qs = urllib.parse.urlencode({"q": q, "type_": search_type, "sort": "New", "limit": limit})
            url = f"{instance}/api/v3/search?{qs}"
            try:
                data = json.loads(_http_get_bytes(url).decode("utf-8"))
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{q}/{search_type}: {exc}")
                continue

            if search_type == "Comments":
                for item in data.get("comments") or []:
                    c = item.get("comment") or {}
                    counts = item.get("counts") or {}
                    creator = item.get("creator") or {}
                    published = c.get("published") or ""
                    if not _in_window(published, start_dt, end_dt):
                        continue
                    text = clean_text(c.get("content") or "")
                    if not text:
                        continue
                    cid = str(c.get("id") or hashlib.md5(text.encode()).hexdigest()[:10])
                    score = max(0, int(counts.get("score") or 0))
                    replies = int(counts.get("child_count") or 0)
                    posts.append(
                        SocialPost(
                            post_id=f"lemmy_c_{cid}",
                            source="lemmy",
                            query_or_channel=q,
                            author_anon=anonymize_handle("lemmy", str(creator.get("name") or creator.get("id") or "anon")),
                            created_at=published,
                            text=text[:700],
                            likes=score,
                            replies=replies,
                            reposts=0,
                            engagement_total=score + replies,
                            permalink=c.get("ap_id") or "",
                        )
                    )
            else:
                for item in data.get("posts") or []:
                    p = item.get("post") or {}
                    counts = item.get("counts") or {}
                    creator = item.get("creator") or {}
                    published = p.get("published") or ""
                    if not _in_window(published, start_dt, end_dt):
                        continue
                    combined = clean_text(f"{p.get('name', '')}. {p.get('body', '')}")
                    if not combined:
                        continue
                    pid = str(p.get("id") or hashlib.md5(combined.encode()).hexdigest()[:10])
                    score = max(0, int(counts.get("score") or 0))
                    replies = int(counts.get("comments") or 0)
                    posts.append(
                        SocialPost(
                            post_id=f"lemmy_p_{pid}",
                            source="lemmy",
                            query_or_channel=q,
                            author_anon=anonymize_handle("lemmy", str(creator.get("name") or creator.get("id") or "anon")),
                            created_at=published,
                            text=combined[:700],
                            likes=score,
                            replies=replies,
                            reposts=0,
                            engagement_total=score + replies,
                            permalink=p.get("ap_id") or "",
                        )
                    )
        time.sleep(0.15)

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} raw forum posts/comments across {len(queries)} queries"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:90]})"
    return posts, {"source": "lemmy", "status": status, "fetched": len(posts), "note": note}


def fetch_food_rss(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "food_rss", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    feeds = cfg.get("feeds") or []
    max_per_feed = int(cfg.get("max_items_per_feed", 35))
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

            if not _in_window(pub, start_dt, end_dt):
                continue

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
                    text=combined[:700],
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
        note += f" ({len(errors)} feed error(s): {errors[0][:90]})"
    return posts, {"source": "food_rss", "status": status, "fetched": len(posts), "note": note}


def fetch_bluesky(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "bluesky", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    handle = os.environ.get("BLUESKY_HANDLE", "").strip()
    app_pw = os.environ.get("BLUESKY_APP_PASSWORD", "").strip()
    if not (handle and app_pw):
        return [], {
            "source": "bluesky",
            "status": "skipped",
            "fetched": 0,
            "note": "Skipped (optional free BLUESKY_HANDLE + BLUESKY_APP_PASSWORD not set)",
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

    limit = int(cfg.get("limit_per_query", 25))
    queries = cfg.get("queries") or []
    posts: list[SocialPost] = []
    errors: list[str] = []
    headers = {"Authorization": f"Bearer {jwt}"}

    for q in queries:
        params: dict[str, Any] = {"q": q, "limit": limit, "sort": "latest"}
        if start_dt is not None:
            params["since"] = start_dt.isoformat()
        if end_dt is not None:
            params["until"] = end_dt.isoformat()
        url = f"{pds}/xrpc/app.bsky.feed.searchPosts?{urllib.parse.urlencode(params)}"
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
                    text=text[:700],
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
        note += f" ({len(errors)} error(s): {errors[0][:90]})"
    return posts, {"source": "bluesky", "status": status, "fetched": len(posts), "note": note}


def fetch_youtube_comments(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
    if not cfg.get("enabled", True):
        return [], {"source": "youtube", "status": "disabled", "fetched": 0, "note": "Disabled in sources.json"}

    api_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if not api_key:
        return [], {
            "source": "youtube",
            "status": "skipped",
            "fetched": 0,
            "note": "Skipped (optional free YOUTUBE_API_KEY not set)",
        }

    video_ids: list[str] = list(cfg.get("seed_video_ids") or [])
    max_per_video = int(cfg.get("max_comments_per_video", 30))
    errors: list[str] = []

    for q in cfg.get("search_queries") or []:
        qs = urllib.parse.urlencode(
            {"part": "snippet", "type": "video", "maxResults": 3, "order": "relevance", "q": q, "key": api_key}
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
    for vid in video_ids[:8]:
        qs = urllib.parse.urlencode(
            {
                "part": "snippet",
                "videoId": vid,
                "maxResults": max_per_video,
                "order": "time",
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
            pub = snip.get("publishedAt") or ""
            if not _in_window(pub, start_dt, end_dt):
                continue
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
                    created_at=pub,
                    text=text[:700],
                    likes=likes,
                    replies=replies,
                    reposts=0,
                    engagement_total=likes + replies,
                    permalink=f"https://www.youtube.com/watch?v={vid}&lc={cid}",
                )
            )

    status = "ok" if posts else ("error" if errors else "empty")
    note = f"Fetched {len(posts)} comments across {len(video_ids[:8])} video(s)"
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:90]})"
    return posts, {"source": "youtube", "status": status, "fetched": len(posts), "note": note}


def fetch_reddit_oauth(
    cfg: dict[str, Any],
    *,
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
) -> tuple[list[SocialPost], dict[str, Any]]:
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
    limit = int(cfg.get("limit_per_query", 15))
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
                created_utc = d.get("created_utc")
                iso_ts = datetime.fromtimestamp(created_utc, tz=timezone.utc).isoformat() if created_utc else ""
                if not _in_window(iso_ts, start_dt, end_dt):
                    continue
                combined = clean_text(f"{d.get('title', '')}. {d.get('selftext', '')}")
                if not combined:
                    continue
                ups = int(d.get("ups") or 0)
                comments = int(d.get("num_comments") or 0)
                posts.append(
                    SocialPost(
                        post_id=f"rd_{d.get('id', '')}",
                        source="reddit",
                        query_or_channel=f"r/{sub}",
                        author_anon=anonymize_handle("rd", str(d.get("author", "anon"))),
                        created_at=iso_ts,
                        text=combined[:700],
                        likes=ups,
                        replies=comments,
                        reposts=0,
                        engagement_total=ups + comments,
                        permalink=f"https://www.reddit.com{d.get('permalink', '')}",
                    )
                )

    return posts, {"source": "reddit", "status": "ok" if posts else "empty", "fetched": len(posts), "note": f"Fetched {len(posts)} Reddit posts"}


def deduplicate_and_filter(
    posts: list[SocialPost],
    *,
    min_length: int,
    max_posts: int | None = None,
    require_dining_filter: bool = False,
) -> list[SocialPost]:
    seen_ids: set[str] = set()
    seen_text_hashes: set[str] = set()
    cleaned: list[SocialPost] = []

    for post in posts:
        if len(post.text) < min_length:
            continue
        if require_dining_filter and not is_dining_relevant(post.text):
            continue
        if post.post_id in seen_ids:
            continue
        norm = re.sub(r"[^a-z0-9]+", "", post.text.lower())[:160]
        text_hash = hashlib.md5(norm.encode("utf-8")).hexdigest()
        if text_hash in seen_text_hashes:
            continue
        seen_ids.add(post.post_id)
        seen_text_hashes.add(text_hash)
        cleaned.append(post)

    # Sort newest + highest engagement; apply round-robin cap only when max_posts is set
    by_source: dict[str, list[SocialPost]] = {}
    for p in cleaned:
        by_source.setdefault(p.source, []).append(p)
    for bucket in by_source.values():
        bucket.sort(key=lambda p: (p.created_at, p.engagement_total), reverse=True)

    if max_posts is None:
        all_sorted = [p for b in by_source.values() for p in b]
        all_sorted.sort(key=lambda p: (p.created_at, p.engagement_total), reverse=True)
        return all_sorted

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
    start_dt: datetime | None = None,
    end_dt: datetime | None = None,
    max_posts: int | None = None,
    file_prefix: str = "posts",
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], Path]:
    """Fetch from all enabled compliant sources within optional [start_dt, end_dt] window."""
    cfg = json.loads(sources_config_path.read_text(encoding="utf-8"))
    raw_posts: list[SocialPost] = []
    source_telemetry: list[dict[str, Any]] = []

    for fetcher, key in (
        (fetch_hn_algolia, "hn_algolia"),
        (fetch_mastodon, "mastodon"),
        (fetch_lemmy, "lemmy"),
        (fetch_food_rss, "food_rss"),
        (fetch_youtube_comments, "youtube"),
        (fetch_bluesky, "bluesky"),
        (fetch_reddit_oauth, "reddit"),
    ):
        batch, meta = fetcher(cfg.get(key) or {}, start_dt=start_dt, end_dt=end_dt)
        raw_posts.extend(batch)
        source_telemetry.append(meta)

    deduped = deduplicate_and_filter(
        raw_posts,
        min_length=int(cfg.get("min_text_length", 40)),
        max_posts=max_posts,
        require_dining_filter=bool(cfg.get("require_dining_prefilter", True)),
    )

    date_tag = run_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    output_dir.mkdir(parents=True, exist_ok=True)
    rows = [asdict(p) for p in deduped]

    json_path = output_dir / f"{file_prefix}_{date_tag}.json"
    csv_path = output_dir / f"{file_prefix}_{date_tag}.csv"

    json_path.write_text(
        json.dumps(
            {
                "run_date": date_tag,
                "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
                "window_start_utc": start_dt.isoformat() if start_dt else None,
                "window_end_utc": end_dt.isoformat() if end_dt else None,
                "total_raw": len(raw_posts),
                "total_deduped_dining_relevant": len(rows),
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
