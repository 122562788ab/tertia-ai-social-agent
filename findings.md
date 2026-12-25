# 架构框架、核心逻辑与发现记录 (Findings & Architecture)

本文件是跨会话、跨 AI 交接的「持久知识库」，记录 **Tertia Muse** 期末助教示范项目的技术框架、模块数据流、全年实证发现与核心技术决策。

## 项目框架与目录架构

- **核心技术栈**：Python 3.12（零第三方运行时依赖，纯标准库 `urllib.request` / `json` / `csv` / `xml.etree.ElementTree` / `statistics` / `hashlib`）+ GitHub Actions Daily Cron + Vanilla HTML/CSS/JS（100% 延续期中 **Tertia 新古典油画 × 瑞士艺术期刊** 视觉体系）。

```text
tertia-ai-social-agent/
├── AGENTS.md                        # 跨 AI 协作规范（含中英双语汇报规范与持久化日志纪律）
├── task_plan.md                     # 阶段路线图与进度锚点
├── findings.md                      # 架构框架、模块数据流与决策台账（本文件）
├── progress.md                      # 会话工作日志、测试结果与错误踩坑台账
├── .env.example                     # 可插拔模型与开放 API 环境变量模板
├── config/
│   ├── tertia_brand_bible.json      # 结构化 Tertia 品牌圣经（20 项禁用词、4 道招牌菜、3 类客群）
│   ├── tertia_brand_bible.md        # 可读版品牌手册（兼供网页版 Gemini Gem 一键导入）
│   └── sources.json                 # 开放抓取源配置（HN Algolia / Mastodon / Lemmy / Food RSS + 可选扩展）
├── agent/
│   ├── llm_router.py                # 模型可插拔多供应商 REST 路由（含自动故障转移链与原生 x-goog-api-key）
│   ├── corpus_store.py              # 持久化去重总库引擎（双时间戳、v3.0 topic_tags 数组、原子断点落盘）
│   ├── fetch_social.py              # 合规开放社媒分页抓取、餐饮过滤、去重与 SHA-256 匿名脱敏
│   ├── analyze_listening.py         # Stage 1 社媒倾听分析师（v1 / v2.1 / v3.0）+ 确定性 Python 统计引擎
│   ├── confirm_audit.py             # 4 重 Analytical Confirmation 验证关口
│   ├── generate_marketing.py        # Stage 2 Tertia Muse 定向社媒内容生成器（IG Reels / RED / Threads + UTM）
│   ├── run_pipeline.py              # 一键端到端流水线编排入口（同步导出 latest-report.json 与 corpus-explorer.json）
│   └── prompts/
│       ├── analyst_v1_baseline.md   # Agent 1 基线零样本 Prompt（对照实验用）
│       ├── analyst_v2_refined.md    # Agent 1 v2.1 精调版 Prompt（加入 Shuba 沙拉家常食谱排噪规则）
│       ├── analyst_v3_multitag.md   # Agent 1 v3.0 生产版 Prompt（7 宏观痛点 + 10 细粒度双语多标签）
│       └── creative_tertia_muse.md  # Agent 2 Tertia Muse 定向营销 Prompt + 20 词品牌防火墙
├── scripts/
│   ├── backfill_historical.py       # 2026 年 1–11 月高纯度历史语料回溯脚本（HN + Lemmy）
│   ├── tag_all_1849_parallel.py     # 分模型独立并发通道 v3.0 全库打标脚本（零 429 冲突）
│   └── build_standalone_previews.py # 100% 自包含零 CDN 单文件 HTML 预览打包器
├── data/
│   ├── archive/                     # 统一持久化总库（corpus.jsonl / corpus_export.csv / db_state.json）
│   ├── backfill/                    # 1–11 月历史回溯存档与 BACKFILL_README.md
│   ├── processed/                   # Stage 1 汇总 JSON
│   └── audit/                       # 30 条分层人工抽检表（audit_sample_2026-12-25.csv）
├── site/                            # 公网部署静态站点（Tertia 模块化主站 + /agent/ 多维交互工作台）
│   ├── index.html                   # 轻量化模块化主站（37.9 KB，含 Founder Portfolio 与 AI Lab 入口）
│   ├── css/fonts.css                # 本地去重 .woff2 字体声明（Cormorant Garamond / Plus Jakarta Sans / JetBrains Mono）
│   ├── assets/                      # 优化后油画背景与字体文件
│   ├── data/
│   │   ├── latest-report.json       # 全量统计、4 重验证与 Stage 2 生成方案接口
│   │   └── corpus-explorer.json     # 供 /agent/ 前端即时多维切片的 1,849 条紧凑全库数据
│   └── agent/                       # Tertia Editorial Monograph 4 卷宗多维交互工作台
│       ├── index.html
│       ├── agent-lab.css
│       └── agent-lab.js
├── presentation/                    # 3.5–4.0 分钟「分享 + 讨论」8 页博物馆期刊风 Slides 与中英脱稿提纲
├── tests/                           # 8 项确定性单元测试（路由、去重、统计、验证关口与防火墙）
└── .github/workflows/
    └── daily-social-agent.yml       # 每日 01:00 UTC 自动抓取、增量打标、核验并更新站点 JSON 的 GitHub Actions
```

## 核心逻辑与模块数据流

1. **三代提示词演进（`v1 → v2.1 → v3.0`）**：
   - `v1`（零样本基线）：0 条反讽识别、家常食谱与餐厅评价混杂；
   - `v2.1`（人工审计迭代）：因人工复核发现圣诞 *Shuba Salad* 家常食谱（`mstdn_117832982765413130`）被误判为餐厅 `COLD_SALAD_STEREOTYPE`，增设明确家常菜排噪规则；
   - `v3.0`（生产双层多标签架构）：同时输出 7 个宏观互斥 `pain_point_tag` 与 **10 个细粒度双语可叠加 `topic_tags`**：`MOCK_MEAT`（素肉排斥 401）、`HEALTH_LIGHTNESS`（健康轻盈 229）、`HOME_RECIPE_DIY`（在家复刻 203）、`PRICE_VALUE`（高价性价比 169）、`DINING_AMBIANCE`（氛围仪式感 126）、`PREACHY_LABELS`（标签说教 122）、`MUSHROOM_CRAFT`（菌菇匠艺 102）、`DATE_SOCIAL_FIT`（约会聚餐 68）、`BLAND_FLAVOR`（味道淡 66）、`MONOTONOUS_MENU`（菜式单一 39）。
2. **模型可插拔分级路由与故障转移（`agent/llm_router.py`）**：
   - 支持 Stage 1 / Stage 2 独立换模型（Gemini / OpenAI / Anthropic / OpenAI-Compatible / Mock），原生 `x-goog-api-key` 认证，自动故障转移链（2026 年 12 月免费层实测稳定主力：`gemini-3-flash-preview`、`gemini-3.1-flash-lite`、`gemini-3.5-flash-lite`），`maxOutputTokens: 32768`。
3. **2026 全年实证发现（`n = 1,849`，`2026-01-01` → `2026-12-25`，334 活跃日）**：
   - **5× 平台信噪比差距**：近 30 天实测 HN (`15.9%`) 与 Lemmy (`13.4%`) 有效餐饮信号约为 Mastodon 标签流 (`3.0%`) 的 5 倍；定向聚焦 HN + Lemmy 回填后，全年有效餐饮占比跃升至 **`47.7%` (`882 / 1,849`)**。
   - **宏观痛点排序（`n = 882` 有效讨论；负向 `39.0%` / 正向 `32.4%` / 中性 `28.6%`；21 条反讽）**：`FLAVOR_WONDER_PRAISE 263 (29.8%)`、`#1 FAKE_MEAT_FATIGUE 252 (28.6%)`、`#2 PRICE_VALUE_CONCERN 133 (15.1%，均值 15.62 vs 中位数 2)`、`PREACHY_LABEL_BACKLASH 120 (13.6%)`、`COLD_SALAD_STEREOTYPE 71 (8.0%)`、`DATE_NIGHT_DOUBT 43 (4.9%)`。
   - **4 重 Analytical Confirmation 全年审计结果**：
     1. *Evidence Grounding*：**`98.0%` (`1,121 / 1,144`)** 原文精准匹配（`2.0%` 仅系 hashtag 空格或省略号微差，已透明披露）；
     2. *Tukey IQR Engagement Skew*：捕获 **`76` 条爆款离群贴**（Mean `9.24` vs Median `2.0`，`4.62×` 偏态，最高单帖互动 `881` 位于 `PRICE_VALUE_CONCERN`）；
     3. *Human Audit CSV*：已导出 30 条分层人工复核样本 `data/audit/audit_sample_2026-12-25.csv`；
     4. *Brand Guardrail Firewall*：Stage 2 生成方案（*The Art of the Real: Beyond Imitation*）与前端 **30 套交互多标签模板全部 `0 / 20` 违规通过**。
4. **前端多维交互工作台与单文件离线预览机制**：
   - `site/agent/` 通过 `window.__TERTIA_INLINE_EXPLORER__` 与 `window.__TERTIA_INLINE_REPORT__` 钩子实现代码零分叉，既可在公网域名下动态拉取每日刷新的 JSON，也可由 `scripts/build_standalone_previews.py` 一键内嵌全部字体、油画背景与 1,849 条完整语料为单文件离线可交互 `.html` 预览。

## 技术决策台账

| 决策项 | 选定方案 | 为什么这样设计（理由与取舍） |
|--------|---------|-----------------------------|
| 模型调用层 | 零依赖 `llm_router.py` + 分模型并发通道 + 自动故障转移 | 无第三方 SDK 冲突，单条流水线与大样本批处理可分别匹配最优免费/付费模型 |
| 抓取主力源 | HN Algolia + Lemmy + Mastodon + Food/Google News RSS | 全程免 Key HTTP 200 合规开放源；预留 YouTube / Bluesky / Reddit 认证扩展 |
| 标签体系 | Prompt v3.0（7 宏观痛点 + 10 细粒度双语多标签） | 满足用户任意组合勾选（如 `味道淡 + 菜式单一`）即时查看声量、占比、文案并定向生成社媒策略 |
| 离群偏态检测 | Tukey IQR 栅栏 (`Q3 + 1.5*IQR`) + `3×Median` | 避免高赞爆款贴（如单帖 881 互动）扭曲均值排序 |
| 统计与验证分离 | LLM 仅做语义标注与原文摘引，所有计数/占比/趋势/防火墙一律由确定性 Python/JS 计算 | 彻底杜绝大模型算术幻觉与禁用词漏网，形成可审计证据链 |
| 预览交付 | 零 CDN 自包含单文件 `.html` Artifact（`build_standalone_previews.py`） | 解决远程 VM `localhost` 不可达问题，同时确保用户点击即见 100% 原汁原味 Tertia 画册美学（主站 + 三幕工作台 + 双语 Slides 共 3 份） |
| 看板结构与反 AI 感 | 三幕渐进式架构（宏观总览 → 详情透视 → 社媒策略工坊）+ 温暖衬线阅读体 + 主站 WebGL/星盘动效 | 消除无尽纵向滚屏、徽章堆砌与细等线体阅读疲劳，100% 对齐期中品牌主站博物馆画册质感 |
| 多模态图像与视频工坊 | 付费 Gemini Interactions API（`gemini-nano-banana-3` 写实摄影 + `gemini-omni-1.2-flash` 原生声效视频，省略 `Api-Revision` 即可浏览器 CORS 200 直连）+ 交互式 SVG 实拍布光图 + 可插拔 `Meta Muse Video 2` (`muse-video-2.0`) / `/v1/videos` 代理，**双开关默认关闭** | 充分利用用户现有付费 Gemini Key，同时兼顾 Meta Muse Video 2 等前沿平台与实拍指导，并严格防止自动消耗生图/视频 API 额度 |

## 关键资源与外部引用

- 期中项目 Drive 目录：[个人网页项目 (Personal Brand Book)](https://drive.google.com/drive/folders/1XU8bHZ3nzSuGX13DcQACq11gY6jDw4C6)
- Google AI Studio Gemini API：https://aistudio.google.com/docs/models
- Hacker News Algolia Search API：https://hn.algolia.com/api
- Lemmy Public HTTP API：https://join-lemmy.org/api/
- Mastodon Public Tag Timeline API：https://docs.joinmastodon.org/methods/timelines/
