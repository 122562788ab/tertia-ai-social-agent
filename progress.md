# 工作日志与错误台账 (Progress & Error Log)

## 五问重启检查（跨会话 / 跨 AI 接手速览）

| 问题 | 当前答案 |
|------|---------|
| 1. 现在进行到哪一步了？（我在哪里） | 阶段 1–3 全部完成；阶段 4（模块化主站 + `/agent/` 看板）与阶段 5（3.5–4 分钟 8 页 Slides + 脱稿提纲）主体均已完工并通过 Playwright 实测，已提供一键预览 Artifact |
| 2. 接下来要做什么？（我要去哪里） | ① 用户预览审阅站点、看板与 Slides 反馈微调；② （可选）对暂存的 1,175 条 1–11 月历史语料分批跑 Prompt v2.1 打标；③ 购买正式独立域名、推上 GitHub 开启每日定时 Actions 与公网 HTTPS 部署 |
| 3. 项目的核心目标是什么？ | 延续期中 Tertia，打造 3.5–4 分钟分享+讨论风格的期末助教示范项目（持久化社媒数据库 + 模型可插拔闭环 AI Agent + 独立域名官网） |
| 4. 项目的框架和核心逻辑是什么？ | 详见 `findings.md`（零依赖 Python 3.12 + `CorpusStore` 持久化总库 + 自动故障转移路由 + 模块化 WebGL 主站 + `/agent/` 实时看板 + 8 页交互 Slides） |
| 5. 之前做过什么、哪一步出过错？ | 详见下方日志（已攻克 6 类实测问题，全部有自动化测试或 Playwright 校验护航） |

---

## 错误与踩坑日志（Error & Pitfall Log）

| 时间 / 会话 | 出错步骤 | 错误现象与根因分析 | 尝试次数 | 最终解决方案 / 避坑守则 |
|------------|---------|-------------------|---------|------------------------|
| 2026-12-25 | 读取期中 GitHub 私有仓库 | `gh api` HTTP 403（未关联项目） | 1 | 从已连 Google Drive 完整获取期中全部源码与素材 |
| 2026-12-25 | `confirm_audit.py` 离群检测与抽检评分 | `mean+2*stdev` 遇极值掩蔽；`v1_is_sarcasm` 列名错位 | 1 | 改用 Tukey IQR 稳健栅栏；统一 `v1_sarcasm` 列名，8/8 单测通过 |
| 2026-12-25 | Bluesky 匿名搜索端点 | 云端匿名请求返回 HTTP 403 | 1 | Bluesky 改为官方认证可选源；主力免 Key 源采用 HN Algolia + Mastodon + Lemmy + Food/Google News RSS |
| 2026-12-25 | Gemini Key 认证与 `gemini-4-hydrogen` 503 | `http_secret` 默认 Bearer 模式冲突；免费层高峰 503 | 2 | 切换 `raw_secret` 原生 `x-goog-api-key` + `PluggableLLMRouter` 自动故障转移至 `gemini-3.6-flash` |
| 2026-12-25 | 674 条大样本批处理遇 10 分钟单命令上限 | 第 15/15 批后进 v1 对照时超时退出 | 1 | `CorpusStore` 每批原子断点落盘保住 674/674 全部标注，续跑 60 秒即收官 |
| 2026-12-25 | 远程沙箱网页无法直接被用户浏览器访问 | 未提供自包含 HTML Artifact 或常驻预览卡片 | 1 | 启动 `IsDaemon: true` 预览服务 + 3 张 `.url.json` 卡片 + 2 份免服务器自包含 `.html` 交互预览 Artifact |

---

## 会话工作记录

### 会话：2026-12-25（主 Agent + 3 路并发 Subagents 全量联调）

#### 阶段 3 / 4 / 5 并行交付成果
- **持久化数据库（`data/archive/` + `data/backfill/`）**：
  - 近 30 天全量语料（`2026-11-25` → `2026-12-25`）：**674 / 674 条**全部完成 Prompt v2.1 打标与验证；
  - 2026 年 1–11 月历史回溯（Subagent 3）：**1,175 条**（HN 452 + Lemmy 723）零重复合并入总库，统一 `corpus.jsonl` 现存 **1,849 条**（覆盖全年 `2026-01-01` → `2026-12-25`）；
  - 核心实证发现：**HN (15.9%) / Lemmy (13.4%) 信噪比是 Mastodon 标签流 (3.0%) 的 5 倍**；v2.1 排除家庭食谱后 `COLD_SALAD_STEREOTYPE` 归零，真实前两大痛点为 `FAKE_MEAT_FATIGUE (33.3%)` 与 `PREACHY_LABEL_BACKLASH (15.4%)`；Tukey IQR 活捉 4 条离群贴（Mean 5.23 vs Median 2.0）；防火墙 0/20 违规。
- **模块化官网与实时看板（Subagent 1 · `site/`）**：
  - `site/index.html` 瘦身 **99.3%**（`5.23 MB → 37.9 KB`），图片压缩 **-60.1%**，字体去重 **-73.3%**，补全 Founder Portfolio 标识与 `/agent/` 入口；
  - `site/agent/index.html` 通过 Playwright 桌面（1440px）与移动（390px）全检，0 报错实时渲染 674 条数据与 31 天时间序列。
- **3.5–4.0 分钟分享+讨论 Slides 与提纲（Subagent 2 · `presentation/`）**：
  - `presentation/Tertia_Final_Demo_Slides.html` 8/8 页 Playwright `1280×720` 零溢出、0 报错，支持 3:45 倒计时、live 674 数据同步与严格 APA 7th；
  - `presentation/No_Script_Cue_Card_4Min.md` 中英对照脱稿提纲 + 3 道课堂讨论题 + 6 题 Q&A 速答。
- **一键预览交付**：常驻静态服务 `http://localhost:8175`（`IsDaemon: true`）+ 3 张 `.url.json` 卡片 + 2 份独立 `.html` 交互预览 Artifact。

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| 单元测试套件（`tests/test_pipeline.py`） | 8/8 全部通过 | 8/8 OK (`0.010s`) | PASS |
| 近 30 天全量入库与 v2.1 打标 | 674/674 全部完成并落盘 | 674/674 analyzed (`97.4%` 引证匹配，`0/20` 防火墙违规) | PASS |
| 历史回溯合并入总库 | 1,175 条零重复合入 `corpus.jsonl` | 1,849 stored (`674` analyzed + `1,175` staged), 0 dups | PASS |
| Playwright 集成检验（主站 / 看板 / 8 页 Slides） | 桌面与移动端零报错、零溢出、实时加载 674 | 全部 PASS (`0` console/page errors) | PASS |
| 预览服务与独立 HTML Artifact | 3 路由 200 OK + 2 份独立 `.html` 卡片创建成功 | 全部 200 OK & Artifact 已注册 | PASS |
