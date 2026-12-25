# 任务计划：Tertia Muse 自动化社媒营销 AI Agent 期末助教示范项目

将此文件作为项目的持久化路线图与进度锚点。在开始或接手项目前先读取，并在每次阶段推进或计划变更时立即更新。

## 目标

延续期中 **Tertia**（米其林一星与绿星植物基精致餐饮品牌）个人品牌网页示范项目，构建一套**模型可插拔、每日定时运行、合规定向抓取分析、具备严格 Analytical Confirmation 人工与代码双重验证机制**的闭环 AI 社媒营销系统（`Tertia Muse`），并升级上线带独立域名的公网官网（含 `/agent` 实时数据与定向文案看板）及 5 分钟助教示范 Slides。

## 下一步

进入 **阶段 3**：安全配置用户的免费 `GEMINI_API_KEY`（及可选 `YOUTUBE_API_KEY`），针对已抓回的真实 90 条社媒语料运行 `python3 -m agent.run_pipeline --input-raw data/raw/posts_2026-12-25.json --compare-prompts`，产出真实的 **Gemini 4 Hydrogen**（或混搭旗舰）Prompt v1 vs. v2 对比与 30 条人工抽检确认结果。

## 当前阶段

阶段 3

## 各阶段

### 阶段 1：架构初始化、品牌知识库与双层 Prompt 设计
- [x] 梳理期末公告全部评分红线与技术选型（路线 B + 源头路线 1 + 每日定时 + 模型可插拔）
- [x] 初始化项目目录结构与 `planning-with-files` 三份持久化文档
- [x] 从期中 Tertia Brand Book 提炼结构化知识库 `config/tertia_brand_bible.json` 与可读版 `config/tertia_brand_bible.md`（兼供网页版 Gemini Gem 一键导入）
- [x] 编写双层 Prompt：`agent/prompts/analyst_v1_baseline.md`、`agent/prompts/analyst_v2_refined.md`、`agent/prompts/creative_tertia_muse.md` 及禁用词防火墙规则
- **状态：** complete

### 阶段 2：模型可插拔引擎、合规抓取器与验证流水线开发
- [x] 实现零依赖、模型可插拔的 `agent/llm_router.py`（支持 Google Gemini / OpenAI 兼容 / Anthropic Claude / Mock，支持 Stage 1 与 Stage 2 独立路由不同模型）
- [x] 实现合规开放社媒抓取器 `agent/fetch_social.py`（免 Key 实测通过的 HN Algolia + Mastodon 公开标签 API + 餐饮权威 RSS，以及可选 YouTube Data API v3 / Bluesky 认证 / Reddit OAuth，内置平衡采样、去重与用户匿名脱敏）
- [x] 实现 Stage 1 倾听分析与确定性 Python 统计模块 `agent/analyze_listening.py`
- [x] 实现 Analytical Confirmation 验证关口 `agent/confirm_audit.py`（原文引证核查、Tukey IQR 均值/中位数离群检查、30 条人工抽检表导出、v1 vs v2 一致率计算、品牌禁用词合规扫描）
- [x] 实现 Stage 2 定向社媒内容生成器 `agent/generate_marketing.py`（含禁用词自动重写修复防火墙）及总控入口 `agent/run_pipeline.py` 与每日 GitHub Actions 工作流
- [x] 编写 7 项单元测试并完成真实多源抓取 + `--mock --compare-prompts` 端到端联调验证
- **状态：** complete

### 阶段 3：真实数据实测与 Analytical Confirmation 实证验证
- [x] 接入用户提供的免费 Gemini API Key 并为可插拔路由增加自动故障转移链（应对免费层高峰 503）
- [x] 运行真实 90 条语料 Prompt v1 vs. v2 对比实验，完成 Stage 2 `Tertia Muse` 三平台成片生成与 0 违规防火墙验证
- [ ] 完成 30 条样本人工抽检确认回填，固化最终 v1 vs. v2 人工准确度评分
- **状态：** in_progress

### 阶段 4：Tertia 官网轻量化升级、Live AI 看板与独立域名上线
- [ ] 拆分优化期中 Tertia 网站（图片轻量化 + 明确 Founder Portfolio 个人网站定位 + 替换正式域名链接）
- [ ] 构建同美学风格的 `/agent/` Live AI Marketing Lab 实时看板页面
- [ ] 推送至 GitHub 仓库、配置 GitHub Secrets 并启用每日定时 Actions 与 GitHub Pages / Cloudflare Pages
- [ ] 绑定用户购买的独立域名并实测公网 HTTPS 访问
- **状态：** pending

### 阶段 5：5 分钟助教示范 Slides、脱稿提纲与 APA 7th 终审
- [ ] 制作 8 页统一视觉风格示范 Slides（含封面 3 要素、3 大必含模块、无代码 Make/n8n 复刻对照页、公网域名二维码演示页）
- [ ] 编写 5 分钟脱稿关键词提纲卡与控时彩排表
- [ ] 完成 APA 第七版全量核查（含生成式 AI 工具与官方 API 规范引用）
- **状态：** pending

## 关键问题

1. **模型选择与成本顾虑**：已实现完全可插拔的 `llm_router.py`，支持 Stage 1 与 Stage 2 独立指定供应商与模型 ID（默认免费 `gemini-4-hydrogen`，一行配置即可将 Stage 2 升级为 `gemini-4-neon`/`gemini-4-carbon`/OpenAI/Claude）。
2. **定时运行频率**：已在 `.github/workflows/daily-social-agent.yml` 配置每日 `01:00 UTC` 自动运行 + 手动触发带模型覆盖表单。
3. **数据源稳定性**：实测发现 Bluesky 匿名 `searchPosts` 返回 HTTP 403，已升级为**三路免 Key 稳定直连源（HN Algolia + Mastodon + Food RSS）**＋**三路可选免费认证源（YouTube / Bluesky App Password / Reddit OAuth）**。

## 已做决策

| 决策 | 理由 |
|------|------|
| 延续期中 **Tertia** 品牌作为期末示范载体 | 期中已定义清晰的 96% 主流客群定位、禁用词和渠道策略，为期末定制 AI Agent 提供极强说服力的业务痛点闭环 |
| 执行架构选 **路线 B（GitHub Actions + Python + 联动官网看板）** | 零平台操作费、可用 Python 做硬核确定性统计与防幻觉验证、直接驱动独立域名官网实时更新 |
| 免 Key 主力数据源采用 **HN Algolia + Mastodon + Food RSS** | 实测在云端环境中 100% 返回 HTTP 200 且免认证、零验证码，兼顾高深度专业食客讨论（Persona B/C）与社媒互动数据；同时保留 YouTube/Bluesky/Reddit 可选官方认证适配 |
| 脚本采用 **零第三方依赖纯 Python 3.12 标准库** + **模型可插拔 REST 路由** | GitHub Actions 几秒内启动无 SDK 冲突，Stage 1 与 Stage 2 可自由切换或混搭任意大模型 |

## 遇到的错误

| 发生步骤 / 错误现象 | 尝试次数 | 根因与最终解决方案 |
|--------------------|---------|-------------------|
| 读取期中私有仓库 `personal-brand-book` 返回 HTTP 403 | 1 | 当前远程会话未绑定项目导致私有仓库受限；改从已连接的 Google Drive 目录完整读取全部源码与文档 |
| `test_engagement_skew` 失败：离群值 `500` 未被检出 | 1 | `mean + 2*stdev` 在小样本中被极大离群值自身拉高（统计掩蔽效应）；改为抗干扰的 **Tukey IQR (`Q3 + 1.5*IQR`) + 3×Median** 阈值后全部通过 |
| `test_human_audit_export_and_scoring` 失败：反讽召回率为 0% | 1 | 导出 CSV 列名为 `v1_sarcasm`/`v2_sarcasm`，评分函数误读为 `v1_is_sarcasm`；统一列名并做兼容回退后通过 |
| 实测 Bluesky 公开搜索 `public.api.bsky.app/.../searchPosts` 返回 HTTP 403 | 1 | Bluesky 已限制云端匿名 `searchPosts`；将 Bluesky 改为官方 `createSession` App Password 认证可选源，并新增免 Key 实测 HTTP 200 的 **HN Algolia + Mastodon 公开标签 API** 作为核心主力源 |

## 备注
- 严禁将任何真实 API Key 写入仓库文件或日志；本地使用 `.env`（已 `.gitignore`），云端使用 GitHub Actions Secrets。
- 每次阶段推进或遇到错误时，同步更新本文件、`findings.md` 与 `progress.md`。
