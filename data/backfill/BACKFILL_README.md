# Tertia Historical Backfill Staging Guide / 历史回填暂存与合并指南

> **Race-Condition-Free Staging / 零竞态暂存设计**  
> All historical backfill crawls write **only** to `data/backfill/` and never touch `data/archive/`. Merge into `data/archive/corpus.jsonl` only when no concurrent pipeline run is writing to `data/archive/`.  
> 所有历史回填抓取**仅**输出至 `data/backfill/`，绝不直接改写 `data/archive/`。待主流程空闲后，再按下方命令安全幂等合并入库。

---

## 1. Staged Dataset Summary / 当前暂存数据集概览

- **Files / 文件**:
  - `data/backfill/historical_2026_jan_nov.json` — Standard `{run_date, window_start_utc, window_end_utc, sources, posts}` pipeline bundle (965 KB)
  - `data/backfill/historical_2026_jan_nov.csv` — Flat CSV with exact `SocialPost` columns (686 KB)
- **Time Window / 时间覆盖**: `2026-01-01T00:00:00Z` → `2026-11-24T23:59:59Z` (11 months, complementing the rolling 30-day archive `2026-11-25` → `2026-12-25`)
- **Volume / 数据规模**: **1,175** deduplicated, dining-relevant posts (filtered from 2,289 raw in-window records)
  - `hn_algolia`: **452** comments (11 monthly slices × 24 curated dining/plant-based queries via exact Unix `numericFilters`)
  - `lemmy`: **723** comments & posts (`lemmy.world/api/v3/search`, paginated `sort=New` + `TopYear`, 641 bot/link-dump spam walls & 35 non-English items filtered out)
- **Compliance & Integrity / 合规与质量校验**:
  - 100% conformant to `agent.fetch_social.SocialPost` schema (`clean_text`, `is_dining_relevant`, `min_text_length=40`, `deduplicate_and_filter`)
  - **0** un-anonymized handles (100% SHA-256 salted via `anonymize_handle`: `hn_<8-hex>` / `lemmy_<8-hex>`)
  - **0** duplicate `post_id`, **0** duplicate normalized `text_hash`, **0** out-of-window timestamps

### Monthly Distribution / 月度分布 (`2026-01` – `2026-11`)

| Month | Total | `hn_algolia` | `lemmy` |
| :--- | ---: | ---: | ---: |
| `2026-01` | 97 | 37 | 60 |
| `2026-02` | 90 | 30 | 60 |
| `2026-03` | 219 | 138 | 81 |
| `2026-04` | 85 | 28 | 57 |
| `2026-05` | 128 | 22 | 106 |
| `2026-06` | 81 | 19 | 62 |
| `2026-07` | 89 | 41 | 48 |
| `2026-08` | 116 | 44 | 72 |
| `2026-09` | 108 | 40 | 68 |
| `2026-10` | 88 | 37 | 51 |
| `2026-11` *(Nov 1–24)* | 74 | 16 | 58 |
| **Total** | **1,175** | **452** | **723** |

---

## 2. How to Merge into `data/archive/corpus.jsonl` / 如何合并至主语料库

`CorpusStore` deduplicates idempotently on both `post_id` and normalized `text_hash`, so merging historical backfill bundles alongside daily/30-day runs is completely safe and re-runnable.  
`CorpusStore` 基于 `post_id` 与标准化文本哈希 `text_hash` 实现幂等去重，可放心重复执行而不会产生重复记录。

### Option A — Full Pipeline Merge + LLM Tagging (Recommended / 推荐：合并并自动标注)

```bash
cd /home/antigravity/tertia-ai-social-agent

# Merge staged bundle into data/archive/corpus.jsonl and tag pending records
python3 -m agent.run_pipeline \
  --mode backfill \
  --input-raw data/backfill/historical_2026_jan_nov.json
```

*(Tip: If LLM API quota is tight, pass any batch/limit flag supported by `agent.run_pipeline`, or run Option B first to archive immediately as `pending_analysis` and let subsequent scheduled runs tag incrementally via checkpoint-resume.)*

### Option B — Raw Archive Upsert Only (No LLM Calls Yet / 仅幂等入库，暂不消耗 LLM 额度)

```bash
python3 - <<'PY'
import json
from pathlib import Path
from agent.corpus_store import CorpusStore

bundle = json.loads(Path("data/backfill/historical_2026_jan_nov.json").read_text(encoding="utf-8"))
store = CorpusStore(Path("data/archive"))
added, skipped, _ = store.upsert_raw_posts(bundle["posts"], ingest_mode="historical_backfill")
print(f"Merged into data/archive/corpus.jsonl: added={added}, skipped_duplicates={skipped}")
print("Updated archive state:", store.get_state()["date_coverage"])
PY
```

After merging, `data/archive/corpus.jsonl`, `data/archive/corpus_export.csv`, and `data/archive/db_state.json` are atomically refreshed.

---

## 3. Running Further Historical Slices (2025 / 2024 / Custom) / 运行更多历史年份回填

Use the standalone reusable script `scripts/backfill_historical.py` to stage additional years without touching `data/archive/`.

### Full-Year 2025 Backfill (Monthly Slices / 2025 全年按月切片)

```bash
python3 scripts/backfill_historical.py \
  --start-date 2025-01-01 \
  --end-date 2025-12-31 \
  --slice-by month \
  --lemmy-max-pages 15 \
  --output-prefix historical_2025
```

### Full-Year 2024 Backfill (Quarterly Slices / 2024 全年按季度切片)

> Note: Lemmy `sort=New` paginates backward from present, so for older years (2024 and earlier), HN Algolia (`--sources hn_algolia`) provides exact Unix-timestamp coverage in seconds while avoiding deep Lemmy pagination.  
> 注意：Lemmy 按时间倒序翻页，抓取 2024 及更早年份时建议指定 `--sources hn_algolia` 以精确时间戳切片高效回填。

```bash
python3 scripts/backfill_historical.py \
  --start-date 2024-01-01 \
  --end-date 2024-12-31 \
  --slice-by quarter \
  --sources hn_algolia \
  --output-prefix historical_2024
```

### Optional Monthly Balancing Cap / 可选月度均衡上限

To enforce a strict upper bound per month (e.g., max 120 posts/month, preserving source diversity and top engagement):

```bash
python3 scripts/backfill_historical.py \
  --start-date 2025-01-01 \
  --end-date 2025-12-31 \
  --slice-by month \
  --max-per-month 120 \
  --output-prefix historical_2025_balanced
```

### Then Merge Any New Slice / 合并新生成的历史切片

```bash
python3 -m agent.run_pipeline \
  --mode backfill \
  --input-raw data/backfill/historical_2025.json
```
