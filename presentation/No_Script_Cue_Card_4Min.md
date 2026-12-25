# Tertia Muse — 3.5–4.0 Min Sharing & Discussion Cue Sheet (中英对照脱稿分享提词卡)

> **Tone & Usage Rule / 风格与使用原则**：
> - **分享 + 启发式讨论（Candid Sharing + Discussion）**，不是照本宣科的商业路演！像助教带着同学复盘一个真实跑通的 AI 实验：坦诚讲「我们收了什么数据、哪里踩坑了、怎么验证并自动纠偏、哪些问题值得全班一起聊」。
> - **目标节奏：3:45（3.5–4.0 分钟）**，在 5:00 上限内从容留出 **~1:15 课堂互动与讨论缓冲**。
> - **严禁逐字朗读**：仅看加粗锚点词、真实实测数字与切屏手势，自然口语串场。

| Field / 项目 | Details / 详情 |
| :--- | :--- |
| **Presenter / 主讲人** | Mianhua Wei · Student ID `0005927` |
| **Deck / 演示页** | `presentation/Tertia_Final_Demo_Slides.html` (8 Slides · 16:9 · Schema v1.1 Live-Bound · Print-to-PDF Ready) |
| **Live Corpus / 实测语料** | **674 posts · 31 days (`2026-11-25` → `2026-12-25`)** · `Mastodon 466 / RSS 78 / Lemmy 67 / HN 63` |
| **Target Pace / 目标时长** | **3:45 – 3:55 spoken** + **~1:05 – 1:15 Open Discussion** (≤ 5:00 ceiling) |
| **Deck Hotkeys / 快捷键** | `→`/`Space` 下一页 · `←` 上一页 · `F` 全屏 · `T` 启动 `3:45` 倒计时（超时先进入 `1:15` 讨论缓冲，超 `5:00` 才变红）· `H` 隐藏底栏 · `O` 8页总览 · `1–8` 直达 |

---

## Pre-Flight Setup (上台前 45 秒检查)

1. **Tab 1**：打开 `Tertia_Final_Demo_Slides.html`（HTTP 下显示 `LIVE 674 · 2026-12-25`，离线 `file://` 也已内置同一份 674 条完整快照）→ 按 `F` 全屏 → 正式演讲可按 `H` 隐藏底栏（彩排按 `T` 开 `3:45` 计时器）。
2. **Tab 2（Slide 6 实机切屏）**：预加载独立域名主站 `/` 与 `/agent/` Live Lab 页面。
3. **Wi-Fi 兜底**：如教室断网，直接用 Slide 6 右侧的三张实时绑定营销卡片讲解，不冷场。

---

## 4-Beat Sharing Map & Memory Triggers (四大分享节拍记忆卡)

### Slide 1 · `0:00–0:15` (15s) — Cover / 轻松开场
- **EN Triggers**：Greet class (`Mianhua Wei, 0005927`) → Frame as a **candid walkthrough**, not a sales pitch: *what 31-day diner data we gathered, two real surprises we caught, how the agent pivoted our live campaign, and three questions for all of us*.
- **中文记忆点**：问好报姓名学号 → 定调**「今天是一次幕后实验复盘 + 课堂讨论」**：不吹 AI 神话，直接分享我们 31 天 674 条数据里挖到的真实反差、抓到的真实误判、系统如何自动改写营销方案，以及留给大家的三个讨论题。
- **Bridge**：*"First — why did we even need a custom agent instead of opening ChatGPT?"* → `→`

---

### Beat 1 (`0:15–1:00` · ~0:45) — What Data We Collected / 我们采集了什么数据

#### Slide 2 · `0:15–0:35` (20s) — Why Generic AI Fails & 4-Beat Roadmap
- **EN Triggers**：
  - **Vanilla AI trap**：Spams `#vegan`, `fake meat`, eco-guilt → pushes away **96%** of plant-based buyers who also eat meat & spend **20% more** (GFI, 2025; Opeepl, 2026: **61.7%** avoid diet labels).
  - **Point right (4 Beats)**：`Collect` → `Analyze & Confirm` → `Apply to Live Site` → `Discuss`.
- **中文记忆点**：通用 AI 张口就是 `#vegan` 和人造肉，正好踩中 **96%** 弹性肉食客群雷区 → 扫一眼右侧四节拍路线图。
- **Bridge**：*"To actually hear real diners, we realized a one-day 90-post grab wasn't enough..."* → `→`

#### Slide 3 · `0:35–1:00` (25s) — 31-Day Open Corpus (674 Posts) & The **5× Signal Density Gap**
- **EN Triggers**：
  - **Persistent 31-Day DB**：**674 posts** (`2026-11-25` → `12-25`) across 4 zero-key open APIs (`Mastodon 466`, `Food RSS 78`, `Lemmy 67`, `HN 63`), **100% SHA-256 anonymized** (historical backfill + daily incremental cron).
  - **GOLDEN INSIGHT — 5× Platform Signal Density Gap**：**HN (`15.9%`)** & **Lemmy (`13.4%`)** delivered **4.5–5× higher dining signal density** than **Mastodon hashtags (`3.0%`)**, which were flooded with holiday home recipes & foraging photos!
  - **Real 30-Day Top Pain Points (v2.1, `n=39` relevant / `94.2%` noise scrubbed)**：
    - **`#1 FAKE_MEAT_FATIGUE` (`33.3%`, 13 posts)**
    - **`#2 PREACHY_LABEL_BACKLASH` (`15.4%`, 6 posts)** — read 1 killer verbatim quote: *"Asking people to 'go vegan' works on ~1% of the global population"* (`hn_0cadfe13`)!
    - Point to crossed-out **`COLD_SALAD_STEREOTYPE` (`0 posts`)** — explain why in Beat 2!
- **中文记忆点**：
  - 674 条、31 天持久库（4 大零 Key 开放源 + SHA-256 脱敏）挖出一个意想不到的**「5 倍信噪比差距」**：HN（`15.9%`）和 Lemmy（`13.4%`）的真实餐饮讨论密度是 Mastodon 标签（`3.0%`）的 **5 倍**——因为 Mastodon 塞满了圣诞家常菜谱与采蘑菇随拍！
  - 用 v2.1 洗掉 **94.2%** 噪音后，39 条高纯度真信号里：**#1 人造肉疲劳 (`33.3%`)**、**#2 说教标签反感 (`15.4%`)**；念一句 HN 原话 *"Asking people to 'go vegan' works on ~1%"*；指一下归零的 `COLD_SALAD_STEREOTYPE`，顺势抛钩子进 Beat 2！
- **Bridge**：*"Notice Cold Salad dropped to zero — here is how our prompts and confirmation gates caused that shift."* → `→`

---

### Beat 2 (`1:00–2:05` · ~1:05) — How We Analyzed & Confirmed It / 如何分析与交叉验证

#### Slide 4 · `1:00–1:35` (35s) — Two-Stage Prompts, Pluggable Router & No-Code Mirror
- **EN Triggers**：
  - **Split Truth from Taste**：Stage 1 (`Analyst v1 → v2.1`: 7 tags, sarcasm few-shots, **home-recipe exclusion**, verbatim quote contract, *zero LLM math*) vs. Stage 2 (`Tertia Muse`: Brand Bible + **20 banned words** → 3-channel JSON + UTM).
  - **Model-Pluggable Failover**：Decoupled `.md` prompts + router auto-failover across providers/tiers (`$0/mo` free tier).
  - **For non-coders (bottom gold strip)**：Zero Python needed — replicate the exact 4 blocks in `Make.com / n8n` + `Gemini Gem` + `Google Sheets`.
- **中文记忆点**：两阶段解耦（Stage 1 冷静分类不准算术；Stage 2 带着 20 个禁用词做定向生成）+ 模型可插拔容灾 + 指底栏告诉同学：**不写代码也能用 Make/n8n + Gemini Gem 1:1 复刻**。
- **Bridge**：*"Now let's look at what happened when we actually audited the 674 posts."* → `→`

#### Slide 5 · `1:35–2:05` (30s) — 4-Gate Confirmation: Tukey Skew + Grounding + **Shuba Salad Shift**
- **EN Triggers**：
  - **Gate 1 · Tukey IQR Caught Viral Skew LIVE**：**4 viral outliers** (`mean 5.23 vs median 2.0`, max `36`) → proves why **frequency + median** beats naive averages!
  - **Gate 2 · Verbatim Grounding**：90-post head-to-head slice jumped **`v1 93.3% → v2.1 100.0%`** (`54` disagreements; v1 filtered `65/90` vs v2.1 `87/90`); across full 674 archive: **`97.4% (38/39)`** — the lone flag only stripped quotation marks around `"fake meat"`.
  - **Gate 3 · Real Human Audit Catch (HERO STORY)**：Human review caught v2 mislabeling a **Christmas home *Shuba Salad* recipe** as restaurant `COLD_SALAD_STEREOTYPE`. Adding the **v2.1 Home-Recipe Exclusion** zeroed out cold-salad false positives across all 674 posts — uncovering **`#2 PREACHY_LABEL_BACKLASH (15.4%)`**!
  - **Gate 4 · Brand Firewall**：Deterministic regex confirmed **`0 / 20` banned words** even while tackling preachy labels head-on.
- **中文记忆点**：四个实测战果个个有真数据——
  1. **Tukey IQR 活捉 4 条爆款离群贴**（均值 `5.23` vs 中位数 `2.0`），证明不能瞎信平均数；
  2. **引证防幻觉**：90 条对照切片从 `93.3% → 100%`，全量 674 条达 `97.4% (38/39)`（唯一报错只是去掉了 `"fake meat"` 两边的引号）；
  3. **核心分享亮点（Shuba 沙拉误判）**：人工抽检抓出圣诞家庭菜谱误判 → 补丁 **v2.1** 一举把冷沙拉误报清零，直接让 **#2 说教标签反感 (`15.4%`)** 浮出水面！
  4. **禁用词防火墙 `0/20` 零违规**。
- **Bridge**：*"Watch how that single v2.1 fix automatically pivoted our live marketing campaign..."* → `→`

---

### Beat 3 (`2:05–3:10` · ~1:05) — How We Used the Results / 如何落地与实机演示

#### Slide 6 · `2:05–3:10` (65s incl. Live Website Tour) — Live Campaign Auto-Pivot & Custom Domain
- **EN Triggers (First 20s on slide)**：
  - **Campaign Theme**：*"Unfiltered Earth: Beyond Imitation to Pure Craft"* (`0/20` banned words).
  - **Automatic Campaign Pivot (POINT TO RED CARD)**：Because v2.1 eliminated the cold-salad error and elevated `#2 PREACHY_LABEL_BACKLASH`, `Tertia Muse` **automatically pivoted RED/Lifestyle** from cold-salad copy to: *"Step Inside a Candlelit Painting: A Date Night Defined by Pure Flavor, Not Labels"*!
  - **IG Reels (15s Maitake ASMR)** & **Threads Chef Note** (citing Opeepl 2026 `61.7%`) counter `#1 FAKE_MEAT_FATIGUE`, each routing `?utm_source=` traffic home.
- **>>> LIVE BROWSER SWITCH CUE (25–30s) <<<**：
  - `Alt+Tab` / `Cmd+Tab` → **Tab 2 (Custom Domain)**.
  - Scroll `/` **Brand Monograph** (8s: visual craft & 4 plates) → click `/agent/` **Live AI Marketing Lab** (18s: show 674-post 31-day time-series chart, Tukey IQR alert, and live auto-pivoted campaign).
  - `Alt+Tab` back to Slide 6 (10s wrap: *"One prompt audit changed the data, which changed the campaign, which updated our owned website automatically."*).
- **中文记忆点**：先用 20 秒指明**最惊艳的连锁反应**——因为 v2.1 改掉了 Shuba 沙拉误判、挖出 `#2 PREACHY_LABEL_BACKLASH`，小红书（RED）内容自动转向 *Pure Flavor, Not Labels*！→ **切到 Tab 2 实机逛 25 秒独立域名官网 `/` 与 `/agent/` 看板** → 切回总结闭环威力。
- **Bridge**：*"Stepping back — here is what this taught me, and three questions I'd love to throw to the room."* → `→`

---

### Beat 4 (`3:10–3:55` · ~0:45 + 1:05 Open Discussion) — Insights & Class Discussion / 个人启示与课堂探讨

#### Slide 7 · `3:10–3:45` (35s) — 3 Takeaways + Open Discussion Prompts
- **EN Triggers (Top row — 20s)**：
  - **01 · Writer → Rule & Verification Architect**：Prompts encode taste; audits protect truth (Shuba fix reshaped our whole campaign!).
  - **02 · Model-Pluggable Resilience**：Auto-failover + `$0/mo` batching beat vendor lock-in.
  - **03 · Owned Domain + Ethical Listening**：Custom domain + open APIs + SHA-256 = sustainable trust.
- **OPEN CLASSROOM DISCUSSION (Bottom gold strip — 15s invite)**：
  - Pick **1–2 favorite questions** out loud to spark dialogue:
    1. *"Where should human judgment draw the line against full AI publishing?"*
    2. *"How would you adapt this 4-step loop in Make/n8n or Gemini Gem for your own brand?"*
    3. *"Which 'Shuba Salad' edge case could silently bias your own audience data?"*
- **中文记忆点**：20 秒讲透三条认知跃迁 → **15 秒把麦克风抛给全班**，挑 1–2 个金色讨论题开聊！

#### Slide 8 · `3:45–3:55` (10s) — APA 7th References & Open Floor
- **EN Triggers**：Flash Slide 8 briefly to show complete **APA 7th Edition** rigor (`Science`, `Nature Food`, `The Lancet`, GFI 2025, Opeepl 2026, Plates London, Gemini 2026 + Open APIs) → open **~1:05 discussion floor** (press `7` to park back on Discussion Questions or `O` for slide grid!).
- **中文记忆点**：展示完整 APA 7th 文献与开放 API 溯源 → 进入 ~1:05 自由问答与讨论（按 `7` 回到讨论题，按 `O` 跳任意页）。

---

## Rapid-Fire Discussion & Q&A Cheat Sheet (课堂讨论 & 高频问答速查)

| Question / 常见提问 | 15-Second Candid Answer (EN Triggers / 中文要点) |
| :--- | :--- |
| **Q1 (Prof): Why was Mastodon signal density only 3.0% while HN was 15.9% and Lemmy 13.4%?** | Platform mechanics! Hashtag feeds (`#vegan`, `#mushrooms`) attract home cooks, Christmas recipes, and foraging photos; threaded forums (`HN`, `Lemmy`) host real debates about dining value, mock-meat fatigue, and label backlash. That 5× gap teaches marketers to **audit source quality, not just raw post volume**. / 标签流充斥家常菜谱与随拍，而论坛讨论串才是真实餐饮观点富矿——不能只看抓取条数，更要看信噪比。 |
| **Q2 (Prof): Why did full-archive grounding drop from 100% (90-post slice) to 97.4% (38/39)?** | Complete transparency! Our exact-substring verifier flagged **1 quote out of 39** (`lemmy_c_27346375`) solely because the LLM stripped quotation marks around `"fake meat"` (`"fake meat" just sounds...` → `fake meat just sounds...`). Zero fabricated quotes, and strict checking caught even a punctuation mismatch. / 实打实的 1 条标点差异（去除了原句引号），0 条捏造引证，恰恰证明验证脚本没放水。 |
| **Q3 (Prof): How did Tukey IQR skew detection actually protect your analysis?** | Across 39 relevant posts, 4 viral posts (up to 36 interactions) pulled the raw average engagement up to **5.23**, more than 2.5× the true **median (2.0)**. Ranking pain points by **post frequency + median** prevented one viral thread from hijacking the entire marketing campaign. / 4 条爆款把均值拉到中位数的 2.6 倍，用频次 + 中位数彻底避免了“单条爆款劫持营销方向”。 |
| **Q4 (Student): Can I really build this without Python?** | Press `4` → Bottom gold strip: `Make.com/n8n` RSS/API trigger → `Gemini Gem` with `analyst_v2_refined.md` → `Google Sheets` pivot + `=SEARCH()` quote check → second `Gemini Gem` with your Brand Bible. **Zero code needed.** / 提示词和品牌手册都是纯 Markdown，无代码工具可 1:1 复刻。 |
| **Q5 (Prof): Why open APIs instead of scraping Instagram or X?** | Scraping violates ToS, breaks behind login walls, and risks leaking PII. Zero-key official APIs + **SHA-256 handle hashing** run cleanly every morning on GitHub Actions at **`$0/mo`** and cleanly plug in YouTube/Bluesky adapters. / 合规、零隐私泄露、零运行成本、每天可稳定自动跑通。 |
| **Q6 (Discussion Follow-up): Where do YOU draw the human line?** | Automate **collection, noise filtering, first drafts, and deterministic linting** — keep humans on **brand guardrails (20 banned words), 30-post spot audits (catching Shuba Salad!), and final creative sign-off**. / AI 做采集、洗噪、初稿与规则检查；人守住品牌边界、抽检迭代与最终品味把关。 |
