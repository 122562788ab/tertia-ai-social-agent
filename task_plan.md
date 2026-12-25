# 任务计划：Tertia Muse 自动化社媒营销 AI Agent 期末助教示范项目

将此文件作为项目的持久化路线图与进度锚点。在开始或接手项目前先读取，并在每次阶段推进或计划变更时立即更新。

## 目标

延续期中 **Tertia**（米其林一星与绿星植物基精致餐饮品牌）个人品牌网页示范项目，构建一套**模型可插拔、每日增量运行、带持久化双时间戳总库与严格 Analytical Confirmation 核验机制**的闭环 AI 社媒营销系统（`Tertia Muse`），并升级上线带独立域名的公网官网（含 `/agent` 实时看板）及 **3.5–4.0 分钟「分享 + 讨论」** 助教示范 Slides。

## 下一步

1. 用户在预览卡片中检视 **Live AI Lab 实时看板**、**3.5–4 分钟 8 页 Slides** 和 **轻量化升级版 Tertia 主站**，提出视觉或文案微调意见；
2. 决定是否继续对总库中已暂存的 **1,175 条 2026 年 1–11 月历史语料**跑断点续跑打标（或分批打标）；
3. 选定并购买正式独立域名 + 推送仓库到 GitHub，配置 GitHub Secrets 开启每日自动运行与公网 HTTPS 部署（GitHub Pages / Cloudflare Pages）。

## 当前阶段

阶段 4–5 收尾（等待用户预览审阅与公网域名部署上线）

## 各阶段

### 阶段 1：架构初始化、品牌知识库与双层 Prompt 设计
- [x] 梳理期末公告全部评分红线与技术选型（路线 B + 源头路线 1 + 每日定时 + 模型可插拔）
- [x] 初始化项目目录结构与 `planning-with-files` 三份持久化文档
- [x] 提炼 `config/tertia_brand_bible.json` 与可读版 `config/tertia_brand_bible.md`
- [x] 编写 `analyst_v1_baseline.md`、`analyst_v2_refined.md`（已基于人工抓错迭代至 **v2.1**）与 `creative_tertia_muse.md`
- **状态：** complete

### 阶段 2：模型可插拔引擎、持久化数据库与合规抓取验证流水线开发
- [x] 实现零依赖、模型可插拔且带**自动故障转移链**的 `agent/llm_router.py`
- [x] 实现持久化去重总库层 `agent/corpus_store.py`（`data/archive/corpus.jsonl` + `corpus_export.csv` + `db_state.json`，支持双时间戳、断点续跑原子保存与每日增量）
- [x] 实现时间窗口分页抓取器 `agent/fetch_social.py`（HN Algolia + Mastodon + Lemmy + Google News 30d / Guardian / Eater RSS + 餐饮前置过滤 + SHA-256 匿名脱敏）
- [x] 实现 Stage 1 断点续跑打标与时间序列统计 `agent/analyze_listening.py`、4 重验证关口 `agent/confirm_audit.py`、自愈防火墙生成器 `agent/generate_marketing.py` 与总控 `agent/run_pipeline.py`
- [x] 编写 8 项单元测试并全部通过（`0.010s`）
- **状态：** complete

### 阶段 3：30 天全量数据库 + 2026 历史回溯 + 真实大模型实测与验证
- [x] 抓取并全量以 **Prompt v2.1 (`gemini-3.6-flash`)** 标注完成 **近 30 天 674 条真实语料（`2026-11-25` → `2026-12-25`）**
- [x] 实测发现 **5× 平台信噪比差距**（HN 15.9%、Lemmy 13.4% vs Mastodon 3.0%）与 **4 条 Tukey IQR 离群贴**（Mean 5.23 vs Median 2.0）
- [x] 实测 90 条 v1 vs v2.1 对照（引证匹配率 `93.3% → 100.0%`，全库 `97.4% = 38/39`；去噪 `65 → 87/90`，共 54 处分歧），验证 Shuba Salad 家常食谱规则生效后 RED 自动转向 `PREACHY_LABEL_BACKLASH`
- [x] 并行回溯 **2026 年 1–11 月 1,175 条高纯度历史语料**（HN 452 + Lemmy 723）并零重复合入总库（总库现存 **1,849 条**）
- [ ] （可选）对 1,175 条历史语料继续分批打标，及在 `data/audit/audit_sample_2026-12-25.csv` 填入人工终审标签
- **状态：** complete

### 阶段 4：Tertia 官网轻量化升级、Live AI 看板与公网独立域名上线
- [x] 将期中 `5.23 MB` 单文件重构为轻量化模块化站点 `site/index.html`（`37.9 KB`，-99.3% HTML，图片 -60.1%，字体 -73.3%），补全 Founder Portfolio 个人网站标识与 `AI Marketing Lab →` 入口
- [x] 新建同美学风格实时看板 `site/agent/index.html`（Playwright 桌面 1440px 与移动 390px 全检 0 报错）
- [x] 启动常驻预览服务并生成交互式独立 HTML 预览 Artifact 与 `.url.json` 卡片
- [ ] 推送至 GitHub 仓库、配置 Secrets 启动每日定时 Actions，并绑定用户购买的独立域名部署上线（GitHub Pages / Cloudflare Pages）
- **状态：** in_progress

### 阶段 5：3.5–4.0 分钟「分享 + 讨论」助教示范 Slides、脱稿提纲与 APA 7th 终审
- [x] 制作 8 页 16:9 交互式博物馆级 Slides `presentation/Tertia_Final_Demo_Slides.html`（3:45 倒计时、live 674 条数据同步、矢量 Print-to-PDF、Playwright 8/8 零溢出验证、严格 APA 7th）
- [x] 编写中英对照脱稿分享提纲卡 `presentation/No_Script_Cue_Card_4Min.md`（含 3 个课堂讨论题与 6 题 Q&A 速答）
- [ ] 买完正式域名后替换 `TERTIA_SITE_DOMAIN` 与 Slide 6 的二维码/域名文字做终版定稿
- **状态：** in_progress

## 关键问题

1. **预览方式**：远程沙箱本地端口用户浏览器无法直连，已同时提供**独立自包含 HTML 交互预览 Artifact**（点开即看）与 **`IsDaemon: true` 常驻预览服务 + `.url.json` 预览卡片**。
2. **汇报语言偏好**：用户要求所有进度与内容汇报采用**中英对照（Bilingual）**，已写入 `AGENTS.md`。
3. **演讲时长与定位**：已按用户要求调整为 **3.5–4.0 分钟「分享 + 讨论（Sharing & Discussion）」**。

## 已做决策

| 决策 | 理由 |
|------|------|
| 数据库采用 **近 30 天全量打标 + 2026 历史回溯暂存 + 每日增量** 统一归档架构 | 解决单次 90 条样本量不足问题；首轮 674 条已全量打标，1,175 条 1–11 月历史语料已零重复入库随时可分批打标，每日仅增量分析新帖省算力 |
| 历史回溯聚焦 **HN Algolia + Lemmy** | 30 天实测证实 HN (15.9%) 与 Lemmy (13.4%) 的餐饮信噪比是 Mastodon 标签流 (3.0%) 的 5 倍 |
| 演讲调整为 **3.5–4.0 分钟分享+讨论** | 5 分钟上限内自然留出 ~1 分钟课堂 Q&A 与开放讨论缓冲，更契合助教示范氛围 |

## 遇到的错误

| 发生步骤 / 错误现象 | 尝试次数 | 根因与最终解决方案 |
|--------------------|---------|-------------------|
| 读取期中私有仓库 `personal-brand-book` 返回 HTTP 403 | 1 | 改从已连接的 Google Drive 目录完整读取全部文件 |
| 离群偏态检测漏检极值 `500` & 抽检表列名错位 | 1 | 改用 Tukey IQR 稳健栅栏；统一 `v1_sarcasm`/`v2_sarcasm` 列名 |
| Bluesky 匿名搜索返回 HTTP 403 | 1 | 升级为官方认证可选源，主力源改用实测 HTTP 200 的 HN Algolia + Mastodon + Lemmy + RSS |
| `http_secret` Bearer 代理与 Gemini 原生认证冲突 & `gemini-4-hydrogen` 503 | 2 | 改为 `raw_secret` + 原生 `x-goog-api-key` + 多模型自动故障转移链 |
| 674 条全库批处理在最后一步触及 10 分钟单命令超时 | 1 | 得益于每批原子断点续跑，`674/674` 全部保留零丢失，续跑 60 秒即完成收尾 |
| 用户无法直接预览远程工作区里的网页 | 1 | 启动 `IsDaemon: true` 预览服务并创建 3 张 `.url.json` 预览卡片 + 2 份免服务器自包含 `.html` 交互预览 Artifact |
