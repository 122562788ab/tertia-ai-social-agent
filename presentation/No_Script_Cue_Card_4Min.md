# Tertia Muse — 3.5–4.0 Min Sharing & Discussion Cue Sheet (中英对照脱稿分享提词卡)

> **Tone & Usage Rule / 风格与使用原则**：
> - **分享 + 启发式讨论（Candid Sharing + Discussion）**，像助教带同学复盘一个真实跑通的 AI 营销工程：坦诚聊「我们如何把 90 条单日样本扩展到 1,849 条全年库、Prompt 如何从 v1 迭代到 v3.0 十标签体系、四重验证抓出了什么、三腔室交互工作台与付费 Gemini 4 多模态创意工坊怎么现场落地」。
> - **目标节奏：3:45（3.5–4.0 分钟）**，在 5:00 上限内从容留出 **~1:15 课堂互动与讨论缓冲**。
> - **严禁逐字朗读**：仅看加粗锚点词、实测数字与切屏手势，自然口语串场。

| Field / 项目 | Details / 详情 |
| :--- | :--- |
| **Presenter / 主讲人** | 魏绵花 · Mianhua Wei · Student ID `0005927` |
| **Deck / 演示页** | `presentation/Tertia_Final_Demo_Slides.html` (8 Slides · 16:9 · Full `EN \| 中文` Toggle · Full-Year v3.0 Live-Bound · Print-to-PDF Ready) |
| **Full-Year Corpus / 全年实测库** | **1,849 posts · 334 active days (`2026-01-01` → `2026-12-25`) · 100% Prompt v3.0 (`0` pending)** |
| **Platform Mix / 平台构成** | `Lemmy 790 (42.7%)` · `HN Algolia 515 (27.9%)` · `Mastodon 466 (25.2%)` · `Food RSS 78 (4.2%)` |
| **Live Paid AI Stack / 实测多模态栈** | Text: `gemini-4-carbon`, `gemini-4-neon`, `gemini-3.8-flash` (HTTP 200) · Stills (opt-in): `gemini-nano-banana-3` + Shoot Blueprint SVG · Video w/ Native Audio (opt-in): `gemini-omni-1.2-flash` (3–15s MP4) + pluggable Meta `muse-video-2.0` (`/v1/videos`) |
| **Target Pace / 目标时长** | **3:45 – 3:55 spoken** + **~1:05 – 1:15 Open Discussion** (≤ 5:00 ceiling) |
| **Deck Hotkeys / 快捷键** | `→`/`Space` 下一页 · `←` 上一页 · `L` 一键切换 **`EN \| 中文`**（同步 `tertia_lang`，支持 `?lang=zh` / `?lang=en`）· `F` 全屏 · `T` 启动 `3:45` 倒计时（超时进入 `1:15` 缓冲，超 `5:00` 变红）· `H` 隐藏底栏 · `O` 总览 · `1–8` 直达 |

---

## Pre-Flight Setup (上台前 45 秒检查)

1. **Tab 1**：打开 `Tertia_Final_Demo_Slides.html`（可用底栏 **`EN | 中文`** 按钮或按 `L` 一键切换全英/全中，并与主站 `tertia_lang` 同步；HTTP 下显示 `LIVE 1,849 · v3.0`，离线 `file://` 已内置同一份 1,849 条完整快照）→ 按 `F` 全屏 → 演讲时可按 `H` 隐藏底栏（彩排按 `T` 开 `3:45` 计时器）。
2. **Tab 2（Slide 6 三腔室工作台实机切屏）**：预加载独立域名主站 `/` 与 `/agent/` **3-Chamber Hierarchical Workbench (`Overview → Deep-Dive → Creative Studio`)**，确认可以一键点击 **`BLAND_FLAVOR` (味道淡) + `MONOTONOUS_MENU` (菜式单一)**，输入 **Director Custom Prompt Steering（导演自定义指令）**，并展示默认关闭、按需开启的 **Photorealistic Stills (`gemini-nano-banana-3` / Shoot Blueprint SVG)** 与 **Native-Audio Video (`gemini-omni-1.2-flash` / `muse-video-2.0`)** 开关！
3. **Wi-Fi 兜底**：如教室断网，直接用 Slide 6 左侧 `Overview → Deep-Dive → Creative Studio` 三腔室结构卡、多模态说明栏与右侧三张实盘卡片讲解。

---

## 4-Beat Sharing Map & Memory Triggers (四大分享节拍记忆卡)

### Slide 1 · `0:00–0:15` (15s) — Cover / 轻松开场
- **EN Triggers**：Greet class (`Mianhua Wei, 0005927`) → Frame as a **behind-the-scenes sharing**: *how we grew a 90-post test into a 1,849-post full-year 2026 diner archive, iterated prompts from v1 to v3.0, caught real bugs, and built a live 3-chamber Gemini 4 AI studio*.
- **中文记忆点**：问好报姓名学号（魏绵花 `0005927`）→ 定调**「幕后实验复盘 + 课堂讨论」**：直接分享 2026 全年 **1,849 条**真实语料、提示词三代进化、四重防幻觉验证，以及现场可点选的三腔室 Gemini 4 创意工坊（如全班偏中文/英文可随时按 `L` 无缝切换）。
- **Bridge**：*"First — why couldn't we just ask ChatGPT to write our Instagram posts?"* → `→`

---

### Beat 1 (`0:15–1:00` · ~0:45) — What Data We Collected / 我们采集了什么数据

#### Slide 2 · `0:15–0:35` (20s) — Why Generic AI Fails & 4-Beat Roadmap
- **EN Triggers**：
  - **Vanilla AI mistake**：Spams `#vegan`, `fake meat`, eco-guilt → repels **96%** of plant-based buyers who also eat meat & spend **20% more** (GFI, 2025; Opeepl, 2026: **61.7%** avoid diet labels).
  - **Point right (4 Beats)**：`1,849-Post Data` → `v1→v3.0 + Audit` → `3-Chamber Gemini 4 Studio` → `Insights + Discussion`.
- **中文记忆点**：通用 AI 张口 `#vegan`、仿肉和说教，正好劝退 **96%** 主流弹性肉食客（GFI 2025）→ 快速扫过右侧四节拍路线图。
- **Bridge**：*"To hear real diners across a whole year, we scaled from 90 posts to 1,849..."* → `→`

#### Slide 3 · `0:35–1:00` (25s) — Full-Year 2026 Archive (`1,849` Posts) & **5× Signal Lift**
- **EN Triggers**：
  - **Scale & Hygiene**：**1,849 posts** across **334 active days** (`2026-01-01 → 12-25`: `674` 30-day live sprint + `1,175` Jan–Nov backfill), **100% tagged with Prompt v3.0** (`0` pending), **SHA-256 anonymized**.
  - **GOLDEN INSIGHT — 5× Platform Signal Gap**：In the 30-day crawl, **HN (`15.9%`)** & **Lemmy (`13.4%`)** delivered **~5× higher dining signal** than **Mastodon hashtags (`3.0%`)**. Focusing Jan–Nov backfill on HN & Lemmy raised full-year relevant dining signal to **`882 / 1,849` (`47.7%`)** (filtering `967` noise = `52.3%`)!
  - **Full-Year Macro Breakdown (`n = 882`; `39.0%` Neg / `32.4%` Pos / `28.6%` Neu; `21` sarcasm catches)**：
    - **`#1 FAKE_MEAT_FATIGUE` (`252` · `28.6%`)**
    - **`#2 PRICE_VALUE_CONCERN` (`133` · `15.1%`)**
    - Plus `PREACHY_LABEL_BACKLASH` (`120`, `13.6%`), `COLD_SALAD_STEREOTYPE` (`71`, `8.0%`), `DATE_NIGHT_DOUBT` (`43`, `4.9%`), and `FLAVOR_WONDER_PRAISE` (`263`, `29.8%`).
- **中文记忆点**：
  - 全年 **1,849 条**（334 活跃日：674 条近 30 天 + 1,175 条全年回填，SHA-256 全量脱敏）。
  - **核心发现（5 倍信噪比）**：30 天实测发现 HN（`15.9%`）和 Lemmy（`13.4%`）的真实餐饮信号密度是 Mastodon 标签（`3.0%`）的 **5 倍** → 于是全年回填聚焦 HN & Lemmy，把全年有效信号直接拉升到 **`882 / 1,849`（`47.7%`）**！
  - 点一下柱状图 **`#1 仿肉疲劳 (28.6%)`** 与 **`#2 价格价值质疑 (15.1%)`**，念一句右侧脱敏原话。
- **Bridge**：*"How did we iterate our prompts from zero-shot guesswork to a pluggable Gemini 4 creative studio?"* → `→`

---

### Beat 2 (`1:00–2:05` · ~1:05) — How We Analyzed & Confirmed It / 如何分析与交叉验证

#### Slide 4 · `1:00–1:35` (35s) — Prompt Evolution (`v1 → v2.1 → v3.0`), Paid Gemini 4 Stack & Director Steering
- **EN Triggers**：
  - **3 Generations of Stage 1**：
    - `v1` (Zero-shot): `0` sarcasm, weak noise filter (`65/90` filtered).
    - `v2.1`: Few-shot sarcasm + strict dining-intent exclusion after auditing Christmas **Shuba Salad** (`mstdn_117832982765413130`) mislabeled as `COLD_SALAD_STEREOTYPE` (`87/90` filtered).
    - **`v3.0` (Active Production)**：Dual-layer schema — 7 macro pain points + **10 granular bilingual multi-label `topic_tags`** (`MOCK_MEAT 401`, `HEALTH_LIGHTNESS 229`, `HOME_RECIPE_DIY 203`, `PRICE_VALUE 169`, `DINING_AMBIANCE 126`, `PREACHY_LABELS 122`, `MUSHROOM_CRAFT 102`, `DATE_SOCIAL_FIT 68`, `BLAND_FLAVOR 66`, `MONOTONOUS_MENU 39`).
  - **Stage 2 + Live Paid Gemini 4 & Multimodal Stack + Director Steering**：
    - **Paid Flagship Text Models (all HTTP 200 live)**：`gemini-4-carbon`, `gemini-4-neon`, `gemini-3.8-flash` + **Director's Custom Prompt Steering** so humans guide hook/plate/tone live!
    - **Opt-In Multimodal Studio (OFF by default)**：Photorealistic photography via **`gemini-nano-banana-3`** (`/v1beta/interactions`) + **Real-World Shoot Blueprint SVG**; native-audio 3–15s MP4 video via **`gemini-omni-1.2-flash`** (`/v1beta/interactions`) + pluggable **Meta Muse Video 2** (`muse-video-2.0` & `/v1/videos` adapter).
    - Guarded by **20 banned words** (`0%` tolerance) + **30 multi-tag strategy templates**.
  - **No-Code Mirror (point bottom gold strip)**：Non-coders replicate all 4 steps in `Make.com / n8n` + `Gemini Gem` + `Google Sheets`.
- **中文记忆点**：亮出提示词三代进化（v1 零样本 → v2.1 抓出圣诞 Shuba 沙拉误判 → **v3.0 双层 7 宏观 + 10 细分双语多标签**，1,849 条全部打标且抓出 21 条反讽）+ **右侧展示实测跑通的付费 Gemini 4 旗舰栈**（`gemini-4-carbon` / `4-neon` / `3.8-flash` HTTP 200 实测）与**导演自定义指令引导** + **按需开关的多模态摄影/原生音频视频**（`nano-banana-3` / `omni-1.2-flash` / `muse-video-2.0`）+ 指底栏告诉同学零代码同样能复刻。
- **Bridge**：*"Let's look at what our 4 verification gates actually caught across all 1,849 posts."* → `→`

#### Slide 5 · `1:35–2:05` (30s) — Full-Year 4-Gate Analytical Confirmation
- **EN Triggers**：
  - **Gate 1 · Tukey IQR Caught `76` Viral Outliers**：`mean = 9.24 vs median = 2.0` (**4.62× ratio**; max **`881`** on `PRICE_VALUE_CONCERN`, where mean hits `15.62` vs median `2`!) → proves **median + volume** beats raw average!
  - **Gate 2 · Verbatim Quote Grounding**：**`98.0%`** across the entire year (**`1,121 / 1,144`** matched verbatim; transparent `2.0%` minor hashtag-spacing/ellipsis drift) + `v1 93.3% → v2.1 100.0%` on 90-post benchmark.
  - **Gate 3 · Human Audit + Multi-Tag Workbench**：Christmas *Shuba Salad* catch (`mstdn_117832982765413130`) + exported 30-post stratified human audit CSV (`audit_sample_2026-12-25.csv`) + v3.0 multi-tag slicing (`BLAND_FLAVOR` + `MONOTONOUS_MENU` = **`101` posts / `11.5%`** full year; `10` last 30 days).
  - **Gate 4 · 20-Term Brand Firewall**：**`0 / 20` violations (`PASSED`)** across Stage 2 (`gemini-4-carbon` / `3.8-flash`), **all 30 interactive multi-tag strategy templates**, and every director-steered campaign!
- **中文记忆点**：
  1. **Tukey IQR 活捉 76 条爆款离群贴**（均值 `9.24` vs 中位数 `2.0`，差距 `4.62` 倍，最高单贴 `881` 出现在高价讨论）→ 证明必须用中位数 + 声量排名；
  2. **全年原文引证率 `98.0%`（`1,121/1,144`）**，坦诚披露 `2.0%` 仅是标签空格/省略号微差；
  3. **人工抽检 Shuba 沙拉误判** 催生 v2.1→v3.0 与 30 条分层审计表；
  4. **20 禁用词防火墙 `0/20` 零违规**（主战役、30 套多标签模板与导演指令实时生成全部通过）。
- **Bridge**：*"Now let me switch to our live custom-domain site and walk through our 3-chamber Gemini 4 workbench and creative studio!"* → `→`

---

### Beat 3 (`2:05–3:10` · ~1:05) — How We Used the Results / 三腔室工作台与多模态创意工坊实机演示

#### Slide 6 · `2:05–3:10` (65s incl. Live Workbench & Studio Tour) — 3-Chamber Workbench & Paid Gemini 4 Studio
- **EN Triggers (First 18s on slide)**：
  - **3-Chamber Hierarchical Workbench (`Overview → Deep-Dive → Creative Studio`) in `/agent/`**：
    - `01 Overview`: Full-year 1,849-post pulse & KPIs.
    - `02 Deep-Dive`: 10-tag multi-slicer, monthly trends & verbatim Post Copy Ledger.
    - `03 Creative Studio`: Paid Gemini 4 (`gemini-4-carbon` / `4-neon` / `3.8-flash`) + **Director Custom Prompt Steering** + **Opt-In Media Studio (OFF by default)** — `gemini-nano-banana-3` photorealistic stills (or Shoot Blueprint SVG) & `gemini-omni-1.2-flash` native-audio 3–15s MP4 (plus pluggable Meta `muse-video-2.0` / `/v1/videos`).
  - **Stage 2 Live Campaign (`The Art of the Real: Beyond Imitation`)**：
    - `IG Reels (15s ASMR)` → counters `#1 FAKE_MEAT_FATIGUE` (*Charcoal-Roasted Maitake & Black Truffle Glaze*).
    - `RED Carousel` → counters `#2 PRICE_VALUE_CONCERN` (*Crispy Artichoke in Glowing Saffron Broth*).
    - `Threads Chef Note` → counters `PREACHY_LABEL_BACKLASH` (*Roasted Fig & Pear Tart* — 98.5% whole-plant Green Star craft, zero lectures).
- **>>> LIVE BROWSER SWITCH CUE (35s — HERO DEMO!) <<<**：
  - `Alt+Tab` / `Cmd+Tab` → **Tab 2 (Custom Domain)**.
  - Scroll `/` **Brand Monograph** (5s: Neo-Renaissance identity & 4 plates) → click `/agent/` **3-Chamber Workbench** (30s):
    - **Chamber 1 (`Overview`) → Chamber 2 (`Deep-Dive`)**：click **`BLAND_FLAVOR` (味道淡) + `MONOTONOUS_MENU` (菜式单一)**! Point out real-time recalculation: **`101` posts full year (`11.5%`) / `10` last 30 days**, live trends & verbatim **Post Copy Ledger**.
    - **Chamber 3 (`Creative Studio`)**：show **Director's Custom Prompt Steering** + paid **`gemini-4-carbon`** live generation (firewall `0/20`) + point out the **opt-in toggles (OFF by default)** for **`gemini-nano-banana-3`** photorealistic stills / Shoot Blueprint SVG and **`gemini-omni-1.2-flash`** / **Meta Muse Video 2** native-audio video!
  - `Alt+Tab` back to Slide 6 (10s wrap: *"Not a static dashboard — a 3-chamber human-steered creative studio anchored to our owned domain via UTM links."*).
- **中文记忆点**：先用 18 秒扫一眼左侧**三腔室架构（全景总览 → 深度钻取 → 创意工坊）**与右侧三平台定稿战役 → **切到 Tab 2 现场演示 `/agent/`**：在深度钻取勾选 **`味道淡 + 菜式单一`**（全年 **101 条 / 11.5%**，近 30 天 **10 条**），再切入**创意工坊**演示「导演自定义提示词引导」+ 付费 **Gemini 4** 实时成稿，并展示默认关闭、按需开启的 **`gemini-nano-banana-3` 写实摄影 / 实拍分镜 SVG** 与 **`gemini-omni-1.2-flash` / `Meta Muse Video 2` 原生音频短视频**！
- **Bridge**：*"Stepping back from the code — here are three takeaways for my career, and three questions for our class."* → `→`

---

### Beat 4 (`3:10–3:55` · ~0:45 + 1:05 Open Discussion) — Insights & Class Discussion / 个人启示与课堂探讨

#### Slide 7 · `3:10–3:45` (35s) — 3 Takeaways + Open Discussion Prompts
- **EN Triggers (Top row — 20s)**：
  - **01 · Writer → Rule & Verification Architect**：Prompts encode taste; Tukey skew guards (`76` outliers), Director steering, `98.0%` grounding & human audits protect truth.
  - **02 · Model-Pluggable Resilience**：Swappable routing scales seamlessly from free batch tagging (`1,849` posts) to paid `Gemini 4 Carbon / Neon`, `3.8 Flash`, `Nano Banana 3` stills & `Omni 1.2 / Muse 2` video — and maps cleanly to Make/Gem.
  - **03 · Owned Domain + Ethical Listening**：`1,849` SHA-256 open-API posts power our owned 3-chamber `/agent/` studio without brittle scrapers.
- **OPEN CLASSROOM DISCUSSION (Bottom gold strip — 15s invite)**：
  - Pick **1–2 questions** aloud to open the floor:
    1. *"Where should human judgment draw the line against full AI publishing?"*
    2. *"How would you adapt this 4-step loop in Make/n8n or Gemini Gem for your own brand?"*
    3. *"Which 'Shuba Salad' edge case or 5× platform bias could silently skew your audience data?"*
- **中文记忆点**：20 秒凝练三大成长（规则与验证架构师 / 可插拔多模型抗锁死 / 自有独立域与合规倾听）→ **15 秒把问题抛给全班**，开启启发式讨论！

#### Slide 8 · `3:45–3:55` (10s) — APA 7th References & Open Floor
- **EN Triggers**：Flash Slide 8 briefly to show full **APA 7th Edition** rigor (`Science`, `Nature Food`, `The Lancet`, GFI 2025, Opeepl 2026, Plates London, **Google Gemini 4 / Nano Banana 3 / Omni 1.2 Flash 2026** + HN / Lemmy / Mastodon Open APIs & Meta Muse Video 2) → enter **~1:05 open discussion & Q&A** (press `7` to park on Discussion Questions, `L` to flip EN/中文 anytime, or `O` to jump anywhere!).
- **中文记忆点**：展示完整 APA 第七版参考文献（含 2026 Google Gemini 4 / Nano Banana 3 / Omni 1.2 Flash 规范引用与三大开放 API 溯源）→ 自信进入 **~1:05 课堂互动与问答**。

---

## Rapid-Fire Discussion & Q&A Cheat Sheet (课堂讨论 & 高频问答速查)

| Question / 常见提问 | 15-Second Candid Answer (EN Triggers / 中文要点) |
| :--- | :--- |
| **Q1 (Prof): How did you jump from 3.0%–15.9% signal in 30 days to 47.7% (882/1,849) across the full year?** | Data-driven source selection! Our 30-day crawl proved **HN (`15.9%`)** and **Lemmy (`13.4%`)** had **~5× higher dining signal density** than Mastodon hashtags (`3.0%`, flooded with recipes/foraging). Focusing Jan–Nov backfill on HN & Lemmy lifted full-year relevant signal to **`47.7%` (`882/1,849`)**! / 30 天实测证明 HN 和 Lemmy 信噪比是 Mastodon 的 5 倍，所以全年回填聚焦高密度论坛，把全年有效信号拉到 47.7%。 |
| **Q2 (Prof): Why did `PRICE_VALUE_CONCERN` show mean `15.62` vs median `2.0`?** | Classic viral skew! Across `1,849` posts, Tukey IQR flagged **`76` viral outliers** (ratio `4.62×`, max **`881`** on a meat-price thread inside `PRICE_VALUE_CONCERN`). Ranking by **volume + median** kept `#1 FAKE_MEAT_FATIGUE (252)` and `#2 PRICE_VALUE_CONCERN (133)` grounded in recurring diner sentiment rather than 1 viral thread. / 单条 881 互动的爆款把均值拉爆，用中位数 + 频次排名彻底防止爆款扭曲结论。 |
| **Q3 (Prof): What accounts for the `2.0%` ungrounded quotes (`23 / 1,144`) in full-year verification?** | Full transparency: our strict character-by-character matcher caught minor **hashtag-spacing** and **ellipsis shortening** (`...`) in `23` of `1,144` quotes (`98.0%` exact verbatim match). Zero fabricated quotes — reporting that `2.0%` proves our verification gate is real. / 严格逐字比对把标签空格与省略号缩略也计为漂移，0 条捏造，如实披露 2.0% 恰恰说明验证闸门没有放水。 |
| **Q4 (Prof/Student): Why are AI Photography (`gemini-nano-banana-3`) and Video (`gemini-omni-1.2-flash` / `muse-video-2.0`) opt-in toggles (OFF by default)?** | Smart latency & cost hygiene! Defaulting to fast text + Shoot Blueprint SVG keeps Chamber 3 (`Creative Studio`) snappy and deterministic during browsing, while flipping the opt-in switch calls live `/v1beta/interactions` (`gemini-nano-banana-3` photorealistic stills & `gemini-omni-1.2-flash` 3–15s MP4 with native audio) or pluggable Meta `muse-video-2.0` (`/v1/videos`) only when the creative director asks for renders — with zero hardcoded API keys in public files! / 兼顾速度与成本控制：默认走秒级文案与实拍分镜 SVG，只有导演主动打开按需开关时才触发付费图/视频接口，且前端源码绝不硬编码密钥。 |
| **Q5 (Student): Can I really build this without Python?** | Press `4` → Bottom gold strip: `Make.com/n8n` RSS/API trigger → `Gemini Gem` with `analyst_v3.md` → `Google Sheets` pivot + `=SEARCH()` quote check → second `Gemini Gem` with your Brand Bible + Director brief. **Zero code needed.** / 提示词和品牌手册都是纯 Markdown，无代码工具可 1:1 复刻。 |
| **Q6 (Prof): How do you avoid vendor lock-in across text, image, and video models?** | Pluggable routing at every layer! Offline batch tagging ran on free-tier Gemini (`1,849` posts, `0` pending), live Creative Studio runs verified HTTP 200 paid flagships (`gemini-4-carbon`, `gemini-4-neon`, `gemini-3.8-flash`), stills use `gemini-nano-banana-3` or Blueprint SVG, and video swaps cleanly between `gemini-omni-1.2-flash` (`/v1beta/interactions`) and **Meta Muse Video 2** (`muse-video-2.0` / `/v1/videos`). / 文本、图片、视频三层全解耦，可按预算与场景自由插拔任意厂商模型。 |
