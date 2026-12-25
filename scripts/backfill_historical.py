#!/usr/bin/env python3
"""
Standalone Historical Backfill Utility for the Tertia Social Listening Database.

Crawls verified zero-key historical public APIs over arbitrary past date windows
(e.g., Jan–Nov 2026, full-year 2025, or 2024) using clean monthly or quarterly
time slicing, and stages deduplicated, anonymized, dining-relevant bundles in
`data/backfill/` with ZERO writes to `data/archive/`.

Supported Zero-Key Historical Sources:
  1. Hacker News Algolia (`search_by_date`):
       Exact Unix-timestamp `numericFilters` sliced by month or quarter + pagination.
  2. Lemmy Public API (`lemmy.world/api/v3/search`):
       Paginated newest-first (`sort=New`) + optional `TopYear` search across
       Comments & Posts, filtered strictly to `[start_dt, end_dt]`, with bot/spam
       link-dump exclusion and English/undetermined language filtering.

Schema & Compliance Guarantees:
  - Imports and applies the EXACT `SocialPost`, `clean_text`, `anonymize_handle`
    (SHA-256 salted), `is_dining_relevant`, and `deduplicate_and_filter` rules
    from `agent.fetch_social`, plus `parse_timestamp_utc` from `agent.corpus_store`.
  - Outputs JSON in the exact `{run_date, window_start_utc, window_end_utc, sources, posts}`
    bundle format accepted by:
      python3 -m agent.run_pipeline --mode backfill --input-raw data/backfill/<file>.json
  - Outputs matching flat CSV using `SocialPost` dataclass field order.

Usage examples:
  # Default Jan–Nov 2026 historical backfill
  python3 scripts/backfill_historical.py

  # Custom 2025 full-year backfill sliced by month
  python3 scripts/backfill_historical.py \\
      --start-date 2025-01-01 --end-date 2025-12-31 \\
      --slice-by month --output-prefix historical_2025

  # Custom 2024 quarterly backfill (HN Algolia only)
  python3 scripts/backfill_historical.py \\
      --start-date 2024-01-01 --end-date 2024-12-31 \\
      --slice-by quarter --sources hn_algolia --output-prefix historical_2024
"""

from __future__ import annotations

import argparse
import calendar
import csv
import hashlib
import json
import re
import sys
import time
import urllib.error
import urllib.parse
from collections import Counter
from dataclasses import asdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

# Ensure repo root is importable regardless of working directory
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from agent.corpus_store import parse_timestamp_utc  # noqa: E402
from agent.fetch_social import (  # noqa: E402
    SocialPost,
    _http_get_bytes,
    anonymize_handle,
    clean_text,
    deduplicate_and_filter,
    is_dining_relevant,
)

# Core Tertia dining & plant-based queries for HN Algolia (includes all 12 benchmark
# queries plus high-signal dining variants from config/sources.json)
DEFAULT_HN_QUERIES: list[str] = [
    '"fake meat"',
    '"beyond meat"',
    '"impossible burger"',
    '"vegan restaurant"',
    '"vegetarian restaurant"',
    '"plant-based" restaurant',
    '"fine dining"',
    '"tasting menu"',
    '"michelin" restaurant',
    '"meat substitute"',
    '"Plates London"',
    '"Eleven Madison Park"',
    '"plant-based" meat',
    "mushroom restaurant",
    "vegan restaurant",
    "vegetarian restaurant",
    '"michelin star"',
    '"meat alternative"',
    '"impossible meat"',
    '"mock meat"',
    "plant-based dining",
    "vegan menu restaurant",
    "vegetarian menu restaurant",
    '"plant-forward"',
]

# Aligned Tertia queries for Lemmy Public API
DEFAULT_LEMMY_QUERIES: list[str] = [
    "vegan restaurant",
    "fake meat",
    "beyond meat",
    "impossible burger",
    "plant-based restaurant",
    "fine dining",
    "tasting menu",
    "vegetarian restaurant",
    "michelin restaurant",
    "meat substitute",
    "plant-based meat",
    "meat alternative",
    "vegan fine dining",
    "mushroom steak",
]

# Known automated RSS link-dump spam accounts / domains observed on lemmy.world
LEMMY_SPAM_ACCOUNTS: set[str] = {"kensblogspot"}
LEMMY_SPAM_SUBSTRINGS: tuple[str, ...] = ("kensbookinfo.blogspot.com",)
# Lemmy language_id: 0 = undetermined, 37 = English
LEMMY_ALLOWED_LANG_IDS: set[int | None] = {None, 0, 37}


def parse_date_boundary(date_str: str, *, end_of_day: bool = False) -> datetime:
    """Parse YYYY-MM-DD (or ISO-8601) into a UTC datetime boundary."""
    raw = date_str.strip()
    if len(raw) == 10 and re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw):
        y, m, d = (int(part) for part in raw.split("-"))
        if end_of_day:
            return datetime(y, m, d, 23, 59, 59, tzinfo=timezone.utc)
        return datetime(y, m, d, 0, 0, 0, tzinfo=timezone.utc)
    dt = parse_timestamp_utc(raw)
    if dt is None:
        raise ValueError(f"Unparseable date string: {date_str!r}")
    return dt


def build_time_slices(
    start_dt: datetime,
    end_dt: datetime,
    *,
    slice_by: str = "month",
) -> list[tuple[str, datetime, datetime]]:
    """Build contiguous, non-overlapping UTC time slices covering [start_dt, end_dt]."""
    if start_dt > end_dt:
        raise ValueError(f"start_dt ({start_dt.isoformat()}) must be <= end_dt ({end_dt.isoformat()})")
    if slice_by not in ("month", "quarter"):
        raise ValueError(f"slice_by must be 'month' or 'quarter', got {slice_by!r}")

    slices: list[tuple[str, datetime, datetime]] = []
    cur = start_dt

    while cur <= end_dt:
        if slice_by == "month":
            last_day = calendar.monthrange(cur.year, cur.month)[1]
            slice_end = datetime(cur.year, cur.month, last_day, 23, 59, 59, tzinfo=timezone.utc)
            label = f"{cur.year:04d}-{cur.month:02d}"
        else:
            quarter = ((cur.month - 1) // 3) + 1
            q_end_month = quarter * 3
            last_day = calendar.monthrange(cur.year, q_end_month)[1]
            slice_end = datetime(cur.year, q_end_month, last_day, 23, 59, 59, tzinfo=timezone.utc)
            label = f"{cur.year:04d}-Q{quarter}"

        clamped_end = min(slice_end, end_dt)
        slices.append((label, cur, clamped_end))
        cur = clamped_end + timedelta(seconds=1)

    return slices


def _http_get_json_with_retry(
    url: str,
    *,
    retries: int = 3,
    backoff_sec: float = 1.0,
    timeout: int = 25,
) -> dict[str, Any]:
    """GET JSON using agent.fetch_social._http_get_bytes with polite retry/backoff."""
    last_exc: Exception | None = None
    for attempt in range(retries):
        try:
            raw = _http_get_bytes(url, timeout=timeout)
            return json.loads(raw.decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code in (429, 500, 502, 503, 504) and attempt + 1 < retries:
                time.sleep(backoff_sec * (2**attempt))
                continue
            raise
        except Exception as exc:  # noqa: BLE001
            last_exc = exc
            if attempt + 1 < retries:
                time.sleep(backoff_sec * (2**attempt))
                continue
            raise
    assert last_exc is not None
    raise last_exc


def _strictly_in_window(ts_raw: str, start_dt: datetime, end_dt: datetime) -> bool:
    """Strictly validate that timestamp parses to UTC and falls within [start_dt, end_dt]."""
    dt = parse_timestamp_utc(ts_raw)
    if dt is None:
        return False
    return start_dt <= dt <= end_dt


def _is_lemmy_spam(raw_text: str, creator: dict[str, Any]) -> bool:
    """Detect automated RSS link-dump spam walls on Lemmy before URL stripping."""
    if creator.get("bot_account"):
        return True
    cname = str(creator.get("name") or "").strip().lower()
    if cname in LEMMY_SPAM_ACCOUNTS:
        return True
    lower_raw = (raw_text or "").lower()
    if any(marker in lower_raw for marker in LEMMY_SPAM_SUBSTRINGS):
        return True
    # Normal culinary forum posts/comments don't dump 8+ URLs or 12+ hashtags in one block
    if len(re.findall(r"https?://", raw_text or "")) >= 8:
        return True
    if len(re.findall(r"#\w+", raw_text or "")) >= 12:
        return True
    return False


def fetch_hn_algolia_historical(
    *,
    queries: list[str],
    slices: list[tuple[str, datetime, datetime]],
    endpoint: str = "https://hn.algolia.com/api/v1/search_by_date",
    hits_per_page: int = 50,
    max_pages_per_slice: int = 4,
    sleep_sec: float = 0.12,
    verbose: bool = True,
) -> tuple[list[SocialPost], dict[str, Any]]:
    """Fetch HN Algolia comments across time slices using exact Unix numericFilters."""
    posts: list[SocialPost] = []
    errors: list[str] = []
    slice_counts: dict[str, int] = {}
    requests_made = 0

    for label, slice_start, slice_end in slices:
        start_ts = int(slice_start.timestamp())
        end_ts = int(slice_end.timestamp())
        num_filter = f"created_at_i>={start_ts},created_at_i<={end_ts}"
        slice_fetched = 0

        for q in queries:
            for page in range(max_pages_per_slice):
                params = {
                    "query": q,
                    "tags": "comment",
                    "hitsPerPage": hits_per_page,
                    "page": page,
                    "numericFilters": num_filter,
                }
                url = f"{endpoint}?{urllib.parse.urlencode(params)}"
                try:
                    data = _http_get_json_with_retry(url)
                    requests_made += 1
                except Exception as exc:  # noqa: BLE001
                    errors.append(f"{label}/{q}[p{page}]: {exc}")
                    break

                hits = data.get("hits") or []
                if not hits:
                    break

                for hit in hits:
                    created_at = hit.get("created_at") or ""
                    if not _strictly_in_window(created_at, slice_start, slice_end):
                        continue
                    text = clean_text(hit.get("comment_text") or "")
                    if not text:
                        continue
                    oid = str(hit.get("objectID") or hashlib.md5(text.encode("utf-8")).hexdigest()[:10])
                    author = str(hit.get("author") or "anon")
                    pts = int(hit.get("points") or 0)
                    children = len(hit.get("children") or [])
                    posts.append(
                        SocialPost(
                            post_id=f"hn_{oid}",
                            source="hn_algolia",
                            query_or_channel=q.replace('"', ""),
                            author_anon=anonymize_handle("hn", author),
                            created_at=created_at,
                            text=text[:700],
                            likes=pts,
                            replies=children,
                            reposts=0,
                            engagement_total=pts + children,
                            permalink=f"https://news.ycombinator.com/item?id={oid}",
                        )
                    )
                    slice_fetched += 1

                nb_pages = int(data.get("nbPages") or 1)
                if page + 1 >= nb_pages:
                    break
                time.sleep(sleep_sec)

            time.sleep(sleep_sec * 0.5)

        slice_counts[label] = slice_fetched
        if verbose:
            print(f"  [hn_algolia] slice {label} ({slice_start.date()}..{slice_end.date()}): {slice_fetched} raw comments", flush=True)

    status = "ok" if posts else ("error" if errors else "empty")
    note = (
        f"Fetched {len(posts)} raw comments across {len(queries)} queries x "
        f"{len(slices)} slice(s) ({requests_made} API requests)"
    )
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:90]})"

    telemetry = {
        "source": "hn_algolia",
        "status": status,
        "fetched": len(posts),
        "requests": requests_made,
        "slices": len(slices),
        "raw_by_slice": slice_counts,
        "note": note,
    }
    return posts, telemetry


def fetch_lemmy_historical(
    *,
    queries: list[str],
    start_dt: datetime,
    end_dt: datetime,
    instance: str = "https://lemmy.world",
    limit_per_page: int = 50,
    max_pages_per_query: int = 10,
    include_top_year: bool = True,
    sleep_sec: float = 0.25,
    verbose: bool = True,
) -> tuple[list[SocialPost], dict[str, Any]]:
    """Fetch Lemmy public Comments & Posts within [start_dt, end_dt] via paginated search."""
    base = instance.rstrip("/")
    posts: list[SocialPost] = []
    errors: list[str] = []
    requests_made = 0
    spam_skipped = 0
    lang_skipped = 0

    sort_plans: list[tuple[str, int]] = [("New", max_pages_per_query)]
    if include_top_year:
        sort_plans.append(("TopYear", 2))

    for q in queries:
        q_added = 0
        for search_type in ("Comments", "Posts"):
            for sort_mode, page_cap in sort_plans:
                for page in range(1, page_cap + 1):
                    qs = urllib.parse.urlencode(
                        {
                            "q": q,
                            "type_": search_type,
                            "sort": sort_mode,
                            "limit": limit_per_page,
                            "page": page,
                        }
                    )
                    url = f"{base}/api/v3/search?{qs}"
                    try:
                        data = _http_get_json_with_retry(url)
                        requests_made += 1
                    except Exception as exc:  # noqa: BLE001
                        errors.append(f"{q}/{search_type}/{sort_mode}[p{page}]: {exc}")
                        break

                    items = (data.get("comments") if search_type == "Comments" else data.get("posts")) or []
                    if not items:
                        break

                    oldest_dt_on_page: datetime | None = None

                    for item in items:
                        if search_type == "Comments":
                            c = item.get("comment") or {}
                            counts = item.get("counts") or {}
                            creator = item.get("creator") or {}
                            published = c.get("published") or ""
                            dt = parse_timestamp_utc(published)
                            if dt is not None and (oldest_dt_on_page is None or dt < oldest_dt_on_page):
                                oldest_dt_on_page = dt
                            if not _strictly_in_window(published, start_dt, end_dt):
                                continue
                            lang_id = c.get("language_id")
                            if lang_id not in LEMMY_ALLOWED_LANG_IDS:
                                lang_skipped += 1
                                continue
                            raw_content = c.get("content") or ""
                            if _is_lemmy_spam(raw_content, creator):
                                spam_skipped += 1
                                continue
                            text = clean_text(raw_content)
                            if not text:
                                continue
                            cid = str(c.get("id") or hashlib.md5(text.encode("utf-8")).hexdigest()[:10])
                            score = max(0, int(counts.get("score") or 0))
                            replies = int(counts.get("child_count") or 0)
                            posts.append(
                                SocialPost(
                                    post_id=f"lemmy_c_{cid}",
                                    source="lemmy",
                                    query_or_channel=q,
                                    author_anon=anonymize_handle(
                                        "lemmy",
                                        str(creator.get("name") or creator.get("id") or "anon"),
                                    ),
                                    created_at=published,
                                    text=text[:700],
                                    likes=score,
                                    replies=replies,
                                    reposts=0,
                                    engagement_total=score + replies,
                                    permalink=c.get("ap_id") or "",
                                )
                            )
                            q_added += 1
                        else:
                            p = item.get("post") or {}
                            counts = item.get("counts") or {}
                            creator = item.get("creator") or {}
                            published = p.get("published") or ""
                            dt = parse_timestamp_utc(published)
                            if dt is not None and (oldest_dt_on_page is None or dt < oldest_dt_on_page):
                                oldest_dt_on_page = dt
                            if not _strictly_in_window(published, start_dt, end_dt):
                                continue
                            lang_id = p.get("language_id")
                            if lang_id not in LEMMY_ALLOWED_LANG_IDS:
                                lang_skipped += 1
                                continue
                            raw_combined = f"{p.get('name', '')}. {p.get('body', '')}"
                            if _is_lemmy_spam(raw_combined, creator):
                                spam_skipped += 1
                                continue
                            combined = clean_text(raw_combined)
                            if not combined:
                                continue
                            pid = str(p.get("id") or hashlib.md5(combined.encode("utf-8")).hexdigest()[:10])
                            score = max(0, int(counts.get("score") or 0))
                            replies = int(counts.get("comments") or 0)
                            posts.append(
                                SocialPost(
                                    post_id=f"lemmy_p_{pid}",
                                    source="lemmy",
                                    query_or_channel=q,
                                    author_anon=anonymize_handle(
                                        "lemmy",
                                        str(creator.get("name") or creator.get("id") or "anon"),
                                    ),
                                    created_at=published,
                                    text=combined[:700],
                                    likes=score,
                                    replies=replies,
                                    reposts=0,
                                    engagement_total=score + replies,
                                    permalink=p.get("ap_id") or "",
                                )
                            )
                            q_added += 1

                    # Early-stop when descending `sort=New` has crossed earlier than start_dt
                    if sort_mode == "New" and oldest_dt_on_page is not None and oldest_dt_on_page < start_dt:
                        break
                    if len(items) < limit_per_page:
                        break
                    time.sleep(sleep_sec)

        if verbose:
            print(f"  [lemmy] query={q!r:28s}: {q_added} raw in-window records", flush=True)

    status = "ok" if posts else ("error" if errors else "empty")
    note = (
        f"Fetched {len(posts)} raw in-window posts/comments across {len(queries)} queries "
        f"({requests_made} API requests; skipped {spam_skipped} bot/link-dump spam, {lang_skipped} non-EN)"
    )
    if errors:
        note += f" ({len(errors)} error(s): {errors[0][:90]})"

    telemetry = {
        "source": "lemmy",
        "status": status,
        "fetched": len(posts),
        "requests": requests_made,
        "spam_skipped": spam_skipped,
        "non_en_skipped": lang_skipped,
        "note": note,
    }
    return posts, telemetry


def apply_monthly_balance_cap(
    posts: list[SocialPost],
    *,
    max_per_month: int | None,
) -> list[SocialPost]:
    """Optional per-month cap preserving source diversity & highest engagement per month."""
    if max_per_month is None or max_per_month <= 0:
        return posts

    by_month: dict[str, list[SocialPost]] = {}
    for post in posts:
        dt = parse_timestamp_utc(post.created_at)
        ym = dt.strftime("%Y-%m") if dt else "unknown"
        by_month.setdefault(ym, []).append(post)

    balanced: list[SocialPost] = []
    for ym in sorted(by_month.keys(), reverse=True):
        bucket = by_month[ym]
        if len(bucket) <= max_per_month:
            balanced.extend(bucket)
            continue

        # Round-robin across sources inside each month, prioritized by engagement then recency
        by_src: dict[str, list[SocialPost]] = {}
        for p in bucket:
            by_src.setdefault(p.source, []).append(p)
        for src_list in by_src.values():
            src_list.sort(key=lambda p: (p.engagement_total, p.created_at), reverse=True)

        src_keys = sorted(by_src.keys())
        picked: list[SocialPost] = []
        idx = 0
        while len(picked) < max_per_month and any(by_src.values()):
            k = src_keys[idx % len(src_keys)]
            if by_src[k]:
                picked.append(by_src[k].pop(0))
            idx += 1
        balanced.extend(picked)

    balanced.sort(key=lambda p: (p.created_at, p.engagement_total), reverse=True)
    return balanced


def summarize_distribution(posts: list[SocialPost]) -> tuple[dict[str, int], dict[str, int]]:
    month_counts: Counter[str] = Counter()
    source_counts: Counter[str] = Counter()
    for p in posts:
        dt = parse_timestamp_utc(p.created_at)
        ym = dt.strftime("%Y-%m") if dt else "unknown"
        month_counts[ym] += 1
        source_counts[p.source] += 1
    return dict(sorted(month_counts.items())), dict(sorted(source_counts.items()))


def run_backfill(args: argparse.Namespace) -> tuple[Path, Path]:
    start_dt = parse_date_boundary(args.start_date, end_of_day=False)
    end_dt = parse_date_boundary(args.end_date, end_of_day=True)
    slices = build_time_slices(start_dt, end_dt, slice_by=args.slice_by)

    sources_cfg: dict[str, Any] = {}
    cfg_path = Path(args.sources_config)
    if cfg_path.is_file():
        sources_cfg = json.loads(cfg_path.read_text(encoding="utf-8"))

    min_length = args.min_length if args.min_length is not None else int(sources_cfg.get("min_text_length", 40))
    require_dining = not args.no_dining_filter
    enabled_sources = {s.strip().lower() for s in args.sources.split(",") if s.strip()}

    # Use curated exact-phrase historical queries by default so Algolia typo-tolerance
    # on unquoted phrases never pollutes historical slices; optionally merge sources.json queries.
    hn_queries = list(DEFAULT_HN_QUERIES)
    lemmy_queries = list(DEFAULT_LEMMY_QUERIES)
    if args.include_config_queries:
        for q in (sources_cfg.get("hn_algolia") or {}).get("queries") or []:
            if q not in hn_queries:
                hn_queries.append(q)
        for q in (sources_cfg.get("lemmy") or {}).get("queries") or []:
            if q not in lemmy_queries:
                lemmy_queries.append(q)

    print(
        f"Starting Tertia Historical Backfill: {start_dt.isoformat()} -> {end_dt.isoformat()} "
        f"({len(slices)} {args.slice_by} slices, sources={sorted(enabled_sources)})",
        flush=True,
    )

    raw_posts: list[SocialPost] = []
    source_telemetry: list[dict[str, Any]] = []

    if "hn_algolia" in enabled_sources:
        hn_cfg = sources_cfg.get("hn_algolia") or {}
        hn_posts, hn_meta = fetch_hn_algolia_historical(
            queries=hn_queries,
            slices=slices,
            endpoint=hn_cfg.get("endpoint", "https://hn.algolia.com/api/v1/search_by_date"),
            hits_per_page=args.hn_hits_per_page,
            max_pages_per_slice=args.hn_max_pages,
            sleep_sec=args.hn_sleep,
            verbose=not args.quiet,
        )
        raw_posts.extend(hn_posts)
        source_telemetry.append(hn_meta)

    if "lemmy" in enabled_sources:
        lemmy_cfg = sources_cfg.get("lemmy") or {}
        lemmy_posts, lemmy_meta = fetch_lemmy_historical(
            queries=lemmy_queries,
            start_dt=start_dt,
            end_dt=end_dt,
            instance=lemmy_cfg.get("instance", "https://lemmy.world"),
            limit_per_page=args.lemmy_limit,
            max_pages_per_query=args.lemmy_max_pages,
            include_top_year=not args.no_lemmy_top_year,
            sleep_sec=args.lemmy_sleep,
            verbose=not args.quiet,
        )
        raw_posts.extend(lemmy_posts)
        source_telemetry.append(lemmy_meta)

    # Strict final window guard before shared deduplicate_and_filter
    in_window_raw = [p for p in raw_posts if _strictly_in_window(p.created_at, start_dt, end_dt)]

    # Apply EXACT shared deduplication & dining-relevance pre-filter from agent.fetch_social
    deduped = deduplicate_and_filter(
        in_window_raw,
        min_length=min_length,
        max_posts=None,
        require_dining_filter=require_dining,
    )

    # Optional monthly balance cap (to prevent any single month from dominating)
    if args.max_per_month is not None:
        deduped = apply_monthly_balance_cap(deduped, max_per_month=args.max_per_month)

    # Optional overall post cap (preserves newest+engagement sort after balance)
    if args.max_posts is not None and len(deduped) > args.max_posts:
        deduped = deduped[: args.max_posts]

    # Defensive assertion: every post conforms to dining filter (when enabled) and anonymization
    anon_pattern = re.compile(r"^(hn|lemmy)_[0-9a-f]{8}$")
    for post in deduped:
        if not anon_pattern.fullmatch(post.author_anon):
            raise RuntimeError(f"Un-anonymized handle detected: {post.author_anon!r} on {post.post_id}")
        if require_dining and not is_dining_relevant(post.text):
            raise RuntimeError(f"Non-dining-relevant post slipped through: {post.post_id}")

    monthly_dist, source_dist = summarize_distribution(deduped)

    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    json_path = output_dir / f"{args.output_prefix}.json"
    csv_path = output_dir / f"{args.output_prefix}.csv"

    run_date = args.run_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    rows = [asdict(p) for p in deduped]

    bundle = {
        "run_date": run_date,
        "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
        "window_start_utc": start_dt.isoformat(),
        "window_end_utc": end_dt.isoformat(),
        "total_raw": len(in_window_raw),
        "total_deduped_dining_relevant": len(rows),
        "backfill_config": {
            "slice_by": args.slice_by,
            "slices_count": len(slices),
            "min_text_length": min_length,
            "require_dining_prefilter": require_dining,
            "max_per_month": args.max_per_month,
            "max_posts": args.max_posts,
        },
        "source_breakdown_deduped": source_dist,
        "monthly_distribution": monthly_dist,
        "sources": source_telemetry,
        "posts": rows,
    }

    json_path.write_text(json.dumps(bundle, indent=2, ensure_ascii=False), encoding="utf-8")

    fieldnames = list(SocialPost.__dataclass_fields__.keys())
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print("\n=== Backfill Summary ===", flush=True)
    print(f"  Raw in-window fetched : {len(in_window_raw)}", flush=True)
    print(f"  Clean deduped posts   : {len(rows)}", flush=True)
    print(f"  Source breakdown      : {source_dist}", flush=True)
    print(f"  Monthly distribution  : {monthly_dist}", flush=True)
    print(f"  JSON saved to         : {json_path}", flush=True)
    print(f"  CSV saved to          : {csv_path}", flush=True)
    return json_path, csv_path


def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Standalone compliant historical backfill crawler for the Tertia Social Listening Database."
    )
    parser.add_argument(
        "--start-date",
        default="2026-01-01",
        help="Inclusive UTC start date (YYYY-MM-DD or ISO-8601). Default: 2026-01-01",
    )
    parser.add_argument(
        "--end-date",
        default="2026-11-24",
        help="Inclusive UTC end date (YYYY-MM-DD or ISO-8601). Default: 2026-11-24",
    )
    parser.add_argument(
        "--slice-by",
        choices=("month", "quarter"),
        default="month",
        help="Time-slice granularity for HN Algolia numericFilters. Default: month",
    )
    parser.add_argument(
        "--sources",
        default="hn_algolia,lemmy",
        help="Comma-separated sources to crawl (hn_algolia,lemmy). Default: hn_algolia,lemmy",
    )
    parser.add_argument(
        "--sources-config",
        default=str(REPO_ROOT / "config" / "sources.json"),
        help="Path to config/sources.json (read-only). Default: config/sources.json",
    )
    parser.add_argument(
        "--output-dir",
        default=str(REPO_ROOT / "data" / "backfill"),
        help="Staging output directory (never touches data/archive/). Default: data/backfill",
    )
    parser.add_argument(
        "--output-prefix",
        default="historical_2026_jan_nov",
        help="Base filename prefix for .json and .csv outputs. Default: historical_2026_jan_nov",
    )
    parser.add_argument(
        "--run-date",
        default=None,
        help="Optional run_date tag (YYYY-MM-DD). Defaults to today's UTC date.",
    )
    parser.add_argument(
        "--min-length",
        type=int,
        default=None,
        help="Minimum cleaned post text length (defaults to min_text_length in sources.json, usually 40).",
    )
    parser.add_argument(
        "--max-per-month",
        type=int,
        default=None,
        help="Optional per-month cap for balanced monthly representation.",
    )
    parser.add_argument(
        "--max-posts",
        type=int,
        default=None,
        help="Optional global cap on final deduplicated posts.",
    )
    parser.add_argument(
        "--hn-hits-per-page",
        type=int,
        default=50,
        help="HN Algolia hitsPerPage (max 1000, default 50).",
    )
    parser.add_argument(
        "--hn-max-pages",
        type=int,
        default=4,
        help="Max pages per query per time slice on HN Algolia. Default: 4",
    )
    parser.add_argument(
        "--hn-sleep",
        type=float,
        default=0.08,
        help="Polite delay (seconds) between HN Algolia requests. Default: 0.08",
    )
    parser.add_argument(
        "--lemmy-limit",
        type=int,
        default=50,
        help="Lemmy search results per page (max 50). Default: 50",
    )
    parser.add_argument(
        "--lemmy-max-pages",
        type=int,
        default=10,
        help="Max pages per query/type on Lemmy sort=New. Default: 10",
    )
    parser.add_argument(
        "--lemmy-sleep",
        type=float,
        default=0.20,
        help="Polite delay (seconds) between Lemmy API requests. Default: 0.20",
    )
    parser.add_argument(
        "--include-config-queries",
        action="store_true",
        help="Also merge queries from config/sources.json into the curated exact-phrase historical query list.",
    )
    parser.add_argument(
        "--no-lemmy-top-year",
        action="store_true",
        help="Disable supplemental Lemmy sort=TopYear pass.",
    )
    parser.add_argument(
        "--no-dining-filter",
        action="store_true",
        help="Disable is_dining_relevant() pre-filter (not recommended).",
    )
    parser.add_argument(
        "--quiet",
        action="store_true",
        help="Suppress per-slice/per-query progress output.",
    )
    return parser


def main() -> int:
    parser = build_arg_parser()
    args = parser.parse_args()
    run_backfill(args)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
