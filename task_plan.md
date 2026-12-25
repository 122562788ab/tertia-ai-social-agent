# 任务计划：Tertia Muse 自动化社媒营销 AI Agent 期末助教示范项目

将此文件作为项目的持久化路线图与进度锚点。在开始或接手项目前先读取，并在每次阶段推进或计划变更时立即更新。

## 目标

延续期中 **Tertia**（米其林一星与绿星植物基精致餐饮品牌）个人品牌网页示范项目，构建一套**模型可插拔、每日增量运行、带持久化双时间戳全年总库（Prompt v3.0 10 维多标签）、交互式多维筛选与按需 AI 策略工作台、以及严格 4 重 Analytical Confirmation 核验机制**的闭环 AI 社媒营销系统（`Tertia Muse`），并升级上线带独立域名的公网官网（含 `/agent/` 实时工作台）及 **3.5–4.0 分钟「分享 + 讨论」** 助教示范 Slides。

## 下一步

1. 用户在点击打开的 **2 份 100% 自包含、零外链、纯 Tertia 品牌画册美学的 `.html` 交互预览 Artifact** 中，体验多维筛选（如勾选近 30 天 / 全年 + `味道淡` + `菜式单一`）与按需 AI 策略生成，并审阅同步至 1,849 条全年数据的 8 页 Slides；
2. 根据用户反馈对视觉、标签文案或策略话术做最后微调；
3. 创建项目 / 推送仓库到 GitHub、配置 GitHub Secrets 开启每日自动增量运行，并绑定用户购买的正式独立域名上线公网 HTTPS（同步替换 `TERTIA_SITE_DOMAIN` 与 Slide 6 二维码/域名展示）。

## 当前阶段

阶段 1–5 主体全部完工（1,849 条全年语料 100% 完成 Prompt v3.0 多标签打标；Tertia 期刊美学交互工作台与 8 页 Slides 均通过离线 Playwright 全检；待用户审阅预览并绑定正式独立域名上线）。

## 各阶段

### 阶段 1：架构初始化、品牌知识库与三代 Prompt 演进（v1 → v2.1 → v3.0）
- [x] 梳理期末公告全部评分红线与技术选型（路线 B + 源头路线 1 + 每日定时 + 模型可插拔）
- [x] 初始化项目目录结构与 `planning-with-files` 三份持久化文档
- [x] 提炼 `config/tertia_brand_bible.json` 与可读版 `config/tertia_brand_bible.md`
- [x] 编写 `analyst_v1_baseline.md`、`analyst_v2_refined.md`（v2.1 排除 Shuba 沙拉家常食谱）、**`analyst_v3_multitag.md`（生产版：7 宏观痛点 + 10 细粒度双语多标签）**与 `creative_tertia_muse.md`
- **状态：** complete

### 阶段 2：模型可插拔引擎、持久化数据库与合规抓取验证流水线开发
- [x] 实现零依赖、模型可插拔且带**自动故障转移链**与 `maxOutputTokens: 32768` 的 `agent/llm_router.py`
- [x] 实现持久化去重总库层 `agent/corpus_store.py`（`data/archive/corpus.jsonl` + `corpus_export.csv` + `db_state.json`，支持 `topic_tags` 数组、双时间戳、断点续跑原子保存与每日增量）
- [x] 实现时间窗口分页抓取器 `agent/fetch_social.py`（HN Algolia + Mastodon + Lemmy + Google News 30d / Guardian / Eater RSS + 餐饮前置过滤 + SHA-256 匿名脱敏）
- [x] 实现 Stage 1 断点续跑打标 `agent/analyze_listening.py`、4 重验证关口 `agent/confirm_audit.py`、自愈防火墙生成器 `agent/generate_marketing.py`、总控 `agent/run_pipeline.py`（同步导出 `latest-report.json` 与 `corpus-explorer.json`）及分模型并发打标脚本 `scripts/tag_all_1849_parallel.py`
- [x] 编写 8 项单元测试并全部通过（`0.009s`）
- **状态：** complete

### 阶段 3：全年 2026 全量数据库（1,849 条 100% 多标签）与 4 重实证核验
- [x] 抓取并入库 **1,849 条去重脱敏真实语料**（`2026-01-01` → `2026-12-25`，334 个活跃日；近 30 天 `674` 条 + 1–11 月回溯 `1,175` 条；Lemmy `790` / HN `515` / Mastodon `466` / RSS `78`）
- [x] 通过 3 路分模型并发通道（`gemini-3.1-flash-lite` / `gemini-3-flash-preview` / `gemini-3.5-flash-lite`）以 **Prompt v3.0 100% 标注完成 `1,849 / 1,849` 条**（`0` 待处理，`0` 失败批次）
- [x] 实证核验全年数据：有效餐饮讨论 **`882 / 1,849` (`47.7%`)**、10 大细粒度双语标签全覆盖（`MOCK_MEAT 401` / `HEALTH_LIGHTNESS 229` / `HOME_RECIPE_DIY 203` / `PRICE_VALUE 169` / `DINING_AMBIANCE 126` / `PREACHY_LABELS 122` / `MUSHROOM_CRAFT 102` / `DATE_SOCIAL_FIT 68` / `BLAND_FLAVOR 66` / `MONOTONOUS_MENU 39`）、**原文引证匹配率 `98.0%` (`1,121 / 1,144`)**、**Tukey IQR 捕获 `76` 条离群贴（Mean `9.24` vs Median `2.0`，`4.62×`）**、**20 词品牌防火墙 `0 / 20` 零违规**
- [ ] （可选）在 `data/audit/audit_sample_2026-12-25.csv` 中手工填写 30 条抽检真值标签并运行 `--apply-audit`
- **状态：** complete

### 阶段 4：Tertia 官网轻量化升级、Tertia 画册风多维工作台与自包含预览交付
- [x] 将期中 `5.23 MB` 单文件重构为轻量化模块化站点 `site/index.html`（`37.9 KB`，-99.3% HTML，图片 -60.1%，字体 -73.3%），修复 `site/css/fonts.css` 重复 `format()` 缺陷
- [x] 彻底重构 `site/agent/`（`index.html` / `agent-lab.css` / `agent-lab.js`）为**纯 Tertia 新古典油画 × 瑞士艺术期刊风 4 卷宗交互工作台**（时间窗 + 4 平台 + 情感/反讽 + 10 维双语多标签 OR/AND 筛选 + 日/月自适应 SVG 趋势 + 离线零延迟按需 AI 策略引擎 & 30/30 防火墙通过 + 可选实连 Gemini 抽屉 + 原文高亮台账）
- [x] 编写零外链单文件打包器 `scripts/build_standalone_previews.py`，生成 2 份 **100% 自包含可点击 `.html` 预览 Artifact**（内嵌 `.woff2` 字体、油画氛围底图与 1,849 条完整数据）并通过离线 Playwright 桌面（1440px）与移动（390px）零报错零溢出截图验收
- [ ] 推送至 GitHub 仓库、配置 Secrets 启动每日定时 Actions，并绑定用户购买的独立域名部署公网 HTTPS
- **状态：** in_progress

### 阶段 5：3.5–4.0 分钟「分享 + 讨论」助教示范 Slides、脱稿提纲与 APA 7th 终审
- [x] 同步 8 页 16:9 博物馆期刊风 Slides `presentation/Tertia_Final_Demo_Slides.html` 至全年 1,849 条 v3.0 实证数据与交互工作台实机演示流程（3:45 倒计时、0 Emoji 净化、Playwright 8/8 零溢出、严格 APA 7th 含 Lemmy & Gemini 3 溯源）
- [x] 同步中英对照脱稿分享提纲卡 `presentation/No_Script_Cue_Card_4Min.md` 与 `5Min.md`
- [x] 打包并离线 Playwright 验收自包含演示预览 `Tertia_Final_Slides_Preview.html`（8/8 页零溢出、全字体离线加载）
- [ ] 买完正式域名后替换 `TERTIA_SITE_DOMAIN` 与 Slide 6 二维码/域名文字做终版定稿
- **状态：** in_progress

## 关键问题

1. **预览方式**：已彻底移除无法在用户端打开的 `localhost` `.url.json` 卡片，改为通过 `scripts/build_standalone_previews.py` 打包 **100% 自包含、零 CDN、纯 Tertia 品牌画册美学的单文件 `.html` Artifact**（点开即交互，已通过断网 `file://` Playwright 截图核验）。
2. **汇报语言偏好**：用户要求所有进度与内容汇报采用**中英对照（Bilingual）**，已严格落实并写入 `AGENTS.md`。
3. **演讲时长与定位**：已按用户要求定为 **3.5–4.0 分钟「分享 + 讨论（Sharing & Discussion）」**。

## 已做决策

| 决策 | 理由 |
|------|------|
| 数据库升级为 **2026 全年 1,849 条全量 v3.0 多标签 + 每日增量** 架构 | 解决单次 90 条样本不足与单标签维度过粗问题；10 个细粒度双语标签支持任意组合切片与策略生成，每日 Cron 仅分析未入库新帖 |
| 历史回溯聚焦 **HN Algolia + Lemmy** | 30 天实测证实 HN (15.9%) 与 Lemmy (13.4%) 的餐饮信噪比是 Mastodon 标签流 (3.0%) 的 5 倍；聚焦回填将全年有效信噪比拉升至 **47.7% (`882/1,849`)** |
| 看板采用 **纯 Tertia 品牌画册美学 + 离线按需策略合成 + 可选实连 Gemini 抽屉** | 彻底告别通用 Tailwind SaaS 视觉；既保证课堂/离线 0ms 响应且 30/30 零违规，又允许用户粘贴 Key 实时调用 `gemini-3-flash-preview` 等模型 |
| 演讲定为 **3.5–4.0 分钟分享+讨论** | 5 分钟上限内留足 ~1 分钟课堂 Q&A 与开放讨论缓冲，更贴合助教示范氛围 |

## 遇到的错误

| 发生步骤 / 错误现象 | 尝试次数 | 根因与最终解决方案 |
|--------------------|---------|-------------------|
| 读取期中私有仓库 `personal-brand-book` 返回 HTTP 403 | 1 | 改从已连接的 Google Drive 目录完整读取全部文件 |
| 离群偏态检测漏检极值 `500` & 抽检表列名错位 | 1 | 改用 Tukey IQR 稳健栅栏；统一 `v1_sarcasm`/`v2_sarcasm` 列名，8/8 单测通过 |
| Bluesky 匿名搜索返回 HTTP 403 | 1 | 升级为官方认证可选源，主力源改用实测 HTTP 200 的 HN Algolia + Mastodon + Lemmy + RSS |
| `http_secret` Bearer 代理与 Gemini 原生认证冲突；单模型并发撞 429 & `gemini-4-hydrogen` 503 | 2 | 改为 `raw_secret` + 原生 `x-goog-api-key` + 多模型故障转移链 + 分模型 3 通道并发脚本（`0` 失败完成 1,849 条） |
| 3 张 `localhost` `.url.json` 卡片无法在用户浏览器打开 & 初版通用 Tailwind 预览审美不符 | 1 | 删除全部 `.url.json`；按期中 Tertia 画册美学彻底重构 `site/agent/`，并以 `scripts/build_standalone_previews.py` 打包零 CDN 自包含 `.html` Artifact |
| `site/css/fonts.css` 存在重复 `format("woff2") format('woff2')` 导致部分浏览器忽略字体声明 | 1 | 批量修复全部 `@font-face` 声明并在自包含预览中内嵌 4 份拉丁可变 `.woff2` 字体 |
