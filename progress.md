# 工作日志与错误台账 (Progress & Error Log)

## 五问重启检查（跨会话 / 跨 AI 接手速览）

| 问题 | 当前答案 |
|------|---------|
| 1. 现在进行到哪一步了？（我在哪里） | 阶段 1 & 2 已全部完成并验证通过；已进入 **阶段 3（真实大模型实测与人工抽检确认）** |
| 2. 接下来要做什么？（我要去哪里） | 安全接入用户的 `GEMINI_API_KEY`（及可选 `YOUTUBE_API_KEY`），对已抓回的 90 条真实社媒语料运行真实 LLM Prompt v1 vs. v2 对比并生成 30 条人工抽检表 → 随后进入阶段 4 官网升级与独立域名上线 |
| 3. 项目的核心目标是什么？ | 为助教期末 5 分钟示范打造 Tertia 自动化社媒倾听-分析-验证-定向生成闭环 AI Agent，并联动独立域名公网官网 |
| 4. 项目的框架和核心逻辑是什么？ | 详见 `findings.md`（零依赖 Python 3.12 流水线 + 模型可插拔多供应商路由 + 实测免 Key 三源抓取消噪脱敏 + 4 重 Analytical Confirmation + GitHub Actions Daily Cron） |
| 5. 之前做过什么、哪一步出过错？ | 详见下方会话日志与「错误与踩坑日志」（已记录并修复 4 个真实问题：GitHub 私有库 403、IQR 离群掩蔽、反讽列名错位、Bluesky 匿名 403） |

---

## 错误与踩坑日志（Error & Pitfall Log）

| 时间 / 会话 | 出错步骤 | 错误现象与根因分析 | 尝试次数 | 最终解决方案 / 避坑守则 |
|------------|---------|-------------------|---------|------------------------|
| 2026-12-25 | 读取期中 GitHub 私有仓库 `personal-brand-book` | `gh api` 返回 HTTP 403（未关联项目，私有仓库无读权限） | 1 | 改从已连接的 Google Drive `个人网页项目 (Personal Brand Book)` 完整读取全部文件 |
| 2026-12-25 | 单元测试 `test_engagement_skew_and_deterministic_stats` | 极大离群值 `500` 在小样本 `[4, 6, 500]` 中把 `mean + 2*stdev` 拉高至 `636.7`，导致漏检 | 1 | 改用抗离群掩蔽的 **Tukey IQR (`Q3 + 1.5*IQR`) + 3×Median** 稳健栅栏，实测真实数据成功检出 3 条高赞离群贴 |
| 2026-12-25 | 单元测试 `test_human_audit_export_and_scoring` | `score_human_audit_csv` 查找 `{prefix}_is_sarcasm`，但导出列名为 `{prefix}_sarcasm` | 1 | 统一列名lookup 为 `r.get(f"{prefix}_sarcasm", r.get(f"{prefix}_is_sarcasm", ""))` |
| 2026-12-25 | 实测 Bluesky 公开搜索端点 `public.api.bsky.app/.../searchPosts` | 返回 HTML `HTTP 403 Forbidden`（Bluesky 已拦截云端匿名搜索） | 1 | 将 Bluesky 升级为官方 `createSession` 认证可选源，并接入实测 HTTP 200 免 Key 的 **HN Algolia + Mastodon 公开标签 API**，配合 Food RSS 实现三路稳定直连 |

---

## 会话工作记录

### 会话：2026-12-25（执行 AI：Antigravity）

#### 阶段 1 & 阶段 2：架构初始化、知识库、双层 Prompt、可插拔路由与合规抓取验证流水线
- **状态：** complete
- **执行的操作：**
  - 搭建 `config/tertia_brand_bible.json`、`config/tertia_brand_bible.md`、`config/sources.json`。
  - 编写三份结构化 Prompt：`analyst_v1_baseline.md`、`analyst_v2_refined.md`、`creative_tertia_muse.md`。
  - 实现零依赖模型可插拔路由 `agent/llm_router.py`（支持 Stage 1 & Stage 2 独立路由 Gemini / OpenAI 兼容 / Anthropic / Mock）。
  - 实现多源合规抓取与用户脱敏 `agent/fetch_social.py`、Stage 1 分析与确定性统计 `agent/analyze_listening.py`、4 重验证关口 `agent/confirm_audit.py`、自愈品牌防火墙定向生成器 `agent/generate_marketing.py`、总控入口 `agent/run_pipeline.py` 以及每日 GitHub Actions 工作流 `.github/workflows/daily-social-agent.yml`。
  - 编写 7 项单元测试并通过，同时完成一次真实多源抓取 + `--mock --compare-prompts` 全链路实测。
- **新增 / 修改的文件：**
  - `AGENTS.md`, `task_plan.md`, `findings.md`, `progress.md`, `.gitignore`, `.env.example`
  - `config/tertia_brand_bible.json`, `config/tertia_brand_bible.md`, `config/sources.json`
  - `agent/__init__.py`, `agent/env_loader.py`, `agent/llm_router.py`, `agent/fetch_social.py`, `agent/analyze_listening.py`, `agent/confirm_audit.py`, `agent/generate_marketing.py`, `agent/run_pipeline.py`
  - `agent/prompts/analyst_v1_baseline.md`, `agent/prompts/analyst_v2_refined.md`, `agent/prompts/creative_tertia_muse.md`
  - `.github/workflows/daily-social-agent.yml`, `tests/test_pipeline.py`
  - 实测产物：`data/raw/posts_2026-12-25.json`（90 条真实脱敏公开社媒与餐饮文本）、`data/audit/audit_sample_2026-12-25.csv`、`site/data/latest-report.json`

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| 单元测试套件（`python3 -m unittest discover -s tests -v`） | 7/7 全部通过 | 7/7 OK (`0.005s`) | PASS |
| 真实多源免 Key 抓取 | HN Algolia + Mastodon + Food RSS 正常返回并均衡去重脱敏 | 共抓回并均衡保留 90 条（HN 32 / Mastodon 40 / Food RSS 18），用户 ID 全匿名 | PASS |
| 端到端流水线 + 验证关口（`--mock --compare-prompts`） | 输出 `latest-report.json` 与 30 条抽检 CSV，通过引证与防火墙校验 | 引证核验 100% (43/43)、检出真实离群偏态 (mean 6.3 vs median 1.0)、防火墙 0 违规 | PASS |
