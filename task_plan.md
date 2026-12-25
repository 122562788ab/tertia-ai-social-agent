# 任务计划：Tertia Muse 自动化社媒营销 AI Agent 期末助教示范项目

将此文件作为项目的持久化路线图与进度锚点。在开始或接手项目前先读取，并在每次阶段推进或计划变更时立即更新。

## 目标

延续期中 **Tertia**（米其林一星与绿星植物基精致餐饮品牌）个人品牌网页示范项目，打造一套**全站纯中/纯英双语切换、去 AI 塑料感博物馆画册级三幕渐进式工作台、接入付费全系 Gemini 4 / Nano Banana 3 / Gemini Omni 1.2 Flash 与可插拔 Meta Muse Video 2、支持主理人自定义提示词微调与默认关闭的多模态视听工坊、以及严格四重 Analytical Confirmation 核验机制**的闭环 AI 社媒营销系统（`Tertia Muse`），并配套 3.5–4.0 分钟「分享 + 讨论」中英双语 Slides 与独立域名公网官网。

## 下一步

1. 用户点开 **3 份 100% 离线自包含、零 CDN 的 `.html` 交互预览 Artifact**（品牌主站、三幕工作台 v4.0、8 页双语 Slides），体验全中/全英切换、三幕渐进钻取、主理人提示词微调以及默认关闭的写实摄影/实拍布光图/视频工坊；
2. 根据用户审阅反馈做最终微调；
3. 选定购买正式独立域名、推送至 GitHub 仓库、配置 Secrets 启动每日自动运行并绑定公网 HTTPS 域名（同步更新 Slide 6 域名与二维码）。

## 当前阶段

阶段 1–5 v4.0 全面完工（全站三页 EN/ZH 纯净切换 + 三幕去 AI 感工作台 + 付费 Gemini 4 / Nano Banana 3 / Omni 1.2 Flash 实测打通 + 13/13 单测通过 + 三份离线自包含预览验收完成；待用户审阅预览与绑定正式域名上线）。

## 各阶段

### 阶段 1–3：全年 1,849 条语料 100% 完成 Prompt v3.0 多标签与四重验证
- [x] 全年 1,849 条脱敏语料（`2026-01-01` → `2026-12-25`，334 活跃日）100% 完成 Prompt v3.0 10 维双语多标签标注（`0` 待处理）
- [x] 全年四重验证：原文匹配 **`98.0%` (`1,121 / 1,144`)**、Tukey IQR **`76` 条离群贴（Mean `9.24` vs Median `2.0`）**、60 组双语多标签策略与 Stage 2 实盘全部 **`0 / 20` 品牌防火墙零违规**
- **状态：** complete

### 阶段 4：全站 EN/ZH 模式 + 付费 Gemini 全系多模态工坊 + 三幕去 AI 感工作台重构（v4.0）
- [x] **付费 Gemini API 全量审计与实测**：确认 75 个可用模型，实测 `gemini-4-carbon` / `gemini-4-neon` / `gemini-3.8-flash`（文字 `HTTP 200`）、`gemini-nano-banana-3`（写实徕卡摄影 `HTTP 200`，生成 675 KB 烤舞茸实图）、`gemini-omni-1.2-flash`（原生声效视频 `HTTP 200`，生成 1.34 MB 浇汁短视频），并验证 `/v1beta/interactions` 与 `generateContent` 均支持直连浏览器 CORS `HTTP 200`
- [x] **零依赖 Python 多模态引擎与本地代理**（`agent/media_studio.py`、`scripts/media_studio_server.py`、`tests/test_media_studio.py`）：支持付费 Gemini 4 导演提示词迭代微调、Nano Banana 3 写实摄影、Gemini Omni 1.2 Flash 原生声效/图生视频、**Meta Muse Video 2 (`muse-video-2.0`)** 异步 `/v1/videos` 轮询及 Kling 4.5 / 自定义网关，13/13 单元测试全部通过
- [x] **品牌主站全中/全英切换**（`site/index.html`、`site/data/brand-content-zh.js`、`site/js/app.js`、`site/css/styles.css`）：保留完整 WebGL 梦境转场、3D 珍珠星体、气泡物理与雕塑变形，一键无痕切换全中/全英并与 `/agent/` 共享 `localStorage("tertia_lang")`
- [x] **工作台 v4.0 去 AI 感三幕重构**（`site/agent/`）：彻底告别无尽纵向卡片墙、堆砌徽章与费眼等线体，重构为 **第一幕「宏观总览」→ 第二幕「详情透视」→ 第三幕「社媒策略工坊」**；复用主站 `webgl-shader-stage.js`、浮尘粒子与星盘游标动效；正文改用温暖易读衬线阅读体；新增主理人自定义提示词微调（支持全新生成与多轮迭代）以及**默认关闭**的图像工坊（写实 AI 摄影 / 实拍交互式 SVG 布光图）与视频工坊（Gemini Omni 1.2 Flash / Meta Muse Video 2 / 自定义网关）
- [x] **三份零 CDN 离线自包含 `.html` 预览 Artifact** 打包完成并通过断网 Playwright 验收
- [ ] 推送至 GitHub 并绑定正式独立域名开启公网 HTTPS 与每日定时 Actions
- **状态：** in_progress

### 阶段 5：8 页博物馆期刊风双语 Slides 与脱稿提纲
- [x] `presentation/Tertia_Final_Demo_Slides.html` 接入全 8 页 `EN | 中文` 一键切换（`L` 快捷键），同步付费 Gemini 4 / Nano Banana 3 / Omni 1.2 Flash / Meta Muse Video 2 与三幕工作台，Playwright 16/16 页（8 EN + 8 ZH）`1280×720` 零溢出零报错
- [x] 同步 `presentation/No_Script_Cue_Card_4Min.md`
- [ ] 绑定正式独立域名后替换 Slide 6 域名与二维码定稿
- **状态：** in_progress
