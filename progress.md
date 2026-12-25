# 工作日志与错误台账 (Progress & Error Log)

## 五问重启检查（跨会话 / 跨 AI 接手速览）

| 问题 | 当前答案 |
|------|---------|
| 1. 现在进行到哪一步了？（我在哪里） | 阶段 1–3 全部完成（**1,849 / 1,849 条全年语料 100% 完成 Prompt v3.0 多标签标注**）；阶段 4（模块化主站 + **Tertia 画册风 4 卷宗多维交互工作台**）与阶段 5（同步 1,849 条数据的 8 页博物馆期刊风 Slides + 中英脱稿提纲）全部完成并通过断网 Playwright 截图核验，已更新 2 份零 CDN 自包含 `.html` 预览 Artifact |
| 2. 接下来要做什么？（我要去哪里） | ① 用户点击预览 **Tertia 画册风多维策略工作台** 与 **8 页 Slides** 并反馈微调意见；② 选定购买正式独立域名、创建/推送 GitHub 仓库、配置 GitHub Secrets 开启每日自动运行并绑定公网 HTTPS 域名（同步替换 Slide 6 域名与二维码） |
| 3. 项目的核心目标是什么？ | 延续期中 Tertia，打造 3.5–4.0 分钟「分享 + 讨论」风格的期末助教示范项目（全年持久化多标签社媒库 + 模型可插拔闭环 AI Agent + 同美学实时多维策略工作台 + 独立域名公网官网） |
| 4. 项目的框架和核心逻辑是什么？ | 详见 `findings.md`（零依赖 Python 3.12 + `CorpusStore` 持久化总库 + Prompt v3.0 10 维多标签 + 4 重验证关口 + 模块化 WebGL 主站 + 4 卷宗交互工作台 + 8 页 Slides + 零 CDN 预览打包器） |
| 5. 之前做过什么、哪一步出过错？ | 详见下方日志（已攻克 8 类实测问题，全部有自动化测试或 Playwright 截图校验护航） |

---

## 错误与踩坑日志（Error & Pitfall Log）

| 时间 / 会话 | 出错步骤 | 错误现象与根因分析 | 尝试次数 | 最终解决方案 / 避坑守则 |
|------------|---------|-------------------|---------|------------------------|
| 2026-12-25 | 读取期中 GitHub 私有仓库 | `gh api` HTTP 403（未关联项目） | 1 | 从已连 Google Drive 完整获取期中全部源码与素材 |
| 2026-12-25 | `confirm_audit.py` 离群检测与抽检评分 | `mean+2*stdev` 遇极值掩蔽；`v1_is_sarcasm` 列名错位 | 1 | 改用 Tukey IQR 稳健栅栏；统一 `v1_sarcasm` 列名，8/8 单测通过 |
| 2026-12-25 | Bluesky 匿名搜索端点 | 云端匿名请求返回 HTTP 403 | 1 | Bluesky 改为官方认证可选源；主力免 Key 源采用 HN Algolia + Mastodon + Lemmy + Food/Google News RSS |
| 2026-12-25 | Gemini Key 认证、单模型 429 与 `gemini-4-hydrogen` 503 | `http_secret` 默认 Bearer 冲突；免费层单模型并发撞 RPD/RPM | 2 | 切换 `raw_secret` 原生 `x-goog-api-key` + 故障转移链 + `scripts/tag_all_1849_parallel.py` 三模型独立通道，0 失败跑完 1,849 条 |
| 2026-12-25 | 674 条批处理遇 10 分钟单命令上限 | 第 15/15 批后超时退出 | 1 | `CorpusStore` 每批原子断点落盘保住 100% 标注，续跑 60 秒即收官 |
| 2026-12-25 | `localhost` `.url.json` 卡片无法打开 & 初版通用 Tailwind 预览审美不符 | 远程 VM 本地端口用户端不可达；初版独立预览偏离 Tertia 品牌画册美学 | 1 | 彻底删除 3 张 `.url.json`；按期中 Tertia 画册美学彻底重构 `site/agent/` 并用 `scripts/build_standalone_previews.py` 打包零 CDN 自包含 `.html` Artifact |
| 2026-12-25 | `site/css/fonts.css` 存在重复 `format("woff2") format('woff2')` | 重复 format 导致部分浏览器丢弃 `@font-face` 声明 | 1 | 批量修复 `site/css/fonts.css`；离线预览内嵌 4 份可变 `.woff2` 并实测 `document.fonts` 4/4 加载 |
| 2026-12-25 | 前端 Gemini 抽屉原本用 `?key=` 传参 | 新版 Google AI Studio 53 字符 Key 需走原生 `x-goog-api-key` Header | 1 | 改为 `x-goog-api-key` Header + 默认推荐 `gemini-3-flash-preview` + 自动剥离 Markdown JSON 围栏 |

---

## 会话工作记录

### 会话 2：2026-12-25（1,849 条全库 v3.0 多标签 + Tertia 画册风多维工作台重构 + Slides 同步 + 离线截图验收）

#### 核心交付成果
1. **全年 1,849 条语料 100% 完成 Prompt v3.0 多标签标注（`0` 待处理，`0` 失败批次）**：
   - 全库覆盖 `2026-01-01` → `2026-12-25`（334 个活跃日，Lemmy `790` / HN `515` / Mastodon `466` / RSS `78`）；
   - 10 大细粒度双语标签全量就绪：`MOCK_MEAT (401)`、`HEALTH_LIGHTNESS (229)`、`HOME_RECIPE_DIY (203)`、`PRICE_VALUE (169)`、`DINING_AMBIANCE (126)`、`PREACHY_LABELS (122)`、`MUSHROOM_CRAFT (102)`、`DATE_SOCIAL_FIT (68)`、`BLAND_FLAVOR (66)`、`MONOTONOUS_MENU (39)`；
   - 全年 4 重核验结果：**原文引证匹配 `98.0%` (`1,121 / 1,144`)**、**Tukey IQR 离群贴 `76` 条（Mean `9.24` vs Median `2.0`）**、**20 词品牌防火墙 `0 / 20` 违规**；
   - 同步生成 `site/data/corpus-explorer.json` (`1.1 MB`, 1,849 条) 与 `site/data/latest-report.json` (`149 KB`)。
2. **Tertia Editorial Monograph 4 卷宗多维交互策略工作台（`site/agent/`）**：
   - 100% 延续期中主站视觉（深松露夜 `#081F1B` + 手工棉纸 `#F3EEE4` + 古铜金 `#C8A46B` + 四角裁切十字标 `⌜ ⌝ ⌞ ⌟` + `Cormorant Garamond` 斜体大字数据，0 Emoji、0 圆角 SaaS 卡片）；
   - 支持时间预设（近 30 天 / 近 90 天 / 全年 / Q1–Q4 + 自定义日期）、4 平台、情感与反讽、10 维双语多标签 `ANY (OR)` / `ALL (AND)` 自由勾选与快捷痛点组合（如 `味道淡 + 菜式单一`）；
   - 实时重算声量、窗口占比、Tukey 偏态提示、日/月自动切换 SVG 趋势，并一键基于当前筛选原话合成带 `0 / 20` 防火墙验证的三平台社媒方案（IG Reels / 小红书 RED / Threads），附可选原生 `x-goog-api-key` 实时 Gemini 抽屉。
3. **8 页博物馆期刊风 Slides 与中英脱稿提纲全量同步（`presentation/`）**：
   - 同步全部 1,849 条全年数据、v1→v2.1→v3.0 演进、76 离群贴、`98.0%` 原文匹配、交互工作台实机切片脚本（`味道淡 + 菜式单一`）与严格 APA 7th（含 Gemini 3 与 Lemmy API），Playwright 8/8 零溢出且自动净化实时 JSON Emoji。
4. **零 CDN 自包含单文件 `.html` 交互预览 Artifact 打包与离线截图验收**：
   - 编写 `scripts/build_standalone_previews.py` 生成 `Tertia_Muse_Live_Lab_Preview.html` (`1.71 MB`，内嵌 1,849 条完整语料、4 份 `.woff2` 字体与 2 幅油画底图) 及 `Tertia_Final_Slides_Preview.html` (`375 KB`，8 页全字体离线版)；
   - 在完全拦截外部网络的 `file://` Playwright 环境中完成桌面（1440px）与移动（390px）全卷宗与 8 页 Slides 截图肉眼复核。

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| 单元测试套件（`tests/test_pipeline.py`） | 8/8 全部通过 | 8/8 OK (`0.009s`) | PASS |
| 全库 Prompt v3.0 多标签标注 | 1,849/1,849 完成，0 pending | 1,849/1,849 (`98.0%` 引证匹配，`76` Tukey 离群贴，`0/20` 防火墙) | PASS |
| 30 套多标签交互策略模板防火墙扫描 | 全部 0/20 违规 | 30/30 templates `0 / 20 VIOLATIONS` | PASS |
| 自包含看板预览离线 Playwright（`file://` 断网） | 0 报错、0 溢出、4 字体加载、勾选 `味道淡+菜式单一` 实时重算 | Desktop 0px / Mobile 390px 0px overflow；4/4 字体加载；101 命中 + 0/20 策略合成 | PASS |
| 自包含 8 页 Slides 离线 Playwright（`file://` 断网） | 8/8 页 1280×720 零溢出、0 报错、4 字体加载 | 8/8 `1280×720` 精确对齐、0 报错、0 Emoji、4/4 字体加载 | PASS |
