# 工作日志与错误台账 (Progress & Error Log)

## 五问重启检查（跨会话 / 跨 AI 接手速览）

| 问题 | 当前答案 |
|------|---------|
| 1. 现在进行到哪一步了？（我在哪里） | **v4.0 全面完工**：全站 3 大网页（品牌主站、三幕去 AI 感工作台 `/agent/`、8 页演示 Slides）均内嵌纯净 **全英 / 全中模式**；付费 Gemini 4 / Nano Banana 3 / Omni 1.2 Flash 均已实盘验证 HTTP 200 与浏览器 CORS；13/13 单元测试通过；3 份零 CDN 离线可交互 `.html` 预览 Artifact 已打包并断网 Playwright 验收 |
| 2. 接下来要做什么？（我要去哪里） | ① 用户点击 3 份 `.html` 预览 Artifact 审阅体验并反馈细节；② 选定独立域名、推上 GitHub、配置 Secrets 启动每日定时 Actions 并上线公网 HTTPS |
| 3. 项目的核心目标是什么？ | 延续期中 Tertia 博物馆画册美学，打造 3.5–4.0 分钟「分享 + 讨论」期末助教示范系统（全年 1,849 条多标签数据库 + 三幕去 AI 感交互工作台 + 导演提示词微调 + 默认关闭的多模态写实生图/实拍布光/视频工坊 + 独立域名公网官网） |
| 4. 项目的框架和核心逻辑是什么？ | 详见 `findings.md`（零依赖 Python 3.12 流水线 + `agent/media_studio.py` 多模态引擎 + `scripts/media_studio_server.py` 本地代理 + 模块化 WebGL 主站 + 三幕工作台 v4.0 + 8 页双语 Slides） |
| 5. 之前做过什么、哪一步出过错？ | 详见下方日志（已攻克 10 类实测问题，全部有自动化单测或 Playwright 截图核验护航） |

---

## 错误与踩坑日志（Error & Pitfall Log）

| 时间 / 会话 | 出错步骤 | 错误现象与根因分析 | 尝试次数 | 最终解决方案 / 避坑守则 |
|------------|---------|-------------------|---------|------------------------|
| 2026-12-25 | 读取期中 GitHub 私有仓库 | `gh api` HTTP 403（未关联项目） | 1 | 从已连 Google Drive 完整获取期中全部源码与素材 |
| 2026-12-25 | `confirm_audit.py` 离群检测与抽检评分 | `mean+2*stdev` 遇极值掩蔽；`v1_is_sarcasm` 列名错位 | 1 | 改用 Tukey IQR 稳健栅栏；统一 `v1_sarcasm` 列名 |
| 2026-12-25 | Bluesky 匿名搜索端点 | 云端匿名请求返回 HTTP 403 | 1 | 改为官方认证可选源；主力免 Key 源用 HN Algolia + Mastodon + Lemmy + Food/Google News RSS |
| 2026-12-25 | Gemini 认证、单模型 429 与 503 | `http_secret` 默认 Bearer 冲突；免费层单模型并发撞限流 | 2 | 切 `raw_secret` 原生 `x-goog-api-key` + 故障转移链 + 分模型并发通道，0 失败跑完 1,849 条 |
| 2026-12-25 | `localhost` `.url.json` 无法在用户端打开 & 初版看板审美显 AI / 纵向过长 / 细等线体费眼 | 远程端口不可直连；长墙卡片 + 徽章堆砌 + 细等线体造成 AI 感与阅读疲劳 | 2 | 删除全部 `.url.json`；重构为 **3 幕渐进式结构** + **主站级 WebGL/粒子/星盘动效** + **温暖衬线阅读体** + **纯单语 EN/ZH 切换** + 3 份零 CDN 自包含 `.html` Artifact |
| 2026-12-25 | `/v1beta/interactions` 带 `Api-Revision` 预检返回 CORS HTTP 403 | `Api-Revision` 不在 Google API 预检白名单 Header 内 | 1 | 实测省略 `Api-Revision` 后仅带 `Content-Type + x-goog-api-key` 预检返回 **CORS HTTP 200** 且直连成功；并配套 `scripts/media_studio_server.py` 零依赖本地代理供 Meta Muse Video 2 等外部视频平台无 CORS 调用 |
| 2026-12-25 | `site/css/fonts.css` 重复 `format("woff2") format('woff2')` | 重复 format 导致部分浏览器忽略字体声明 | 1 | 批量修复全部 `@font-face` 声明 |

---

## 会话工作记录

### 会话 3：2026-12-25（全站 EN/ZH 纯净切换 + 三幕去 AI 感工作台 v4.0 + 付费 Gemini 4 / Nano Banana 3 / Omni 1.2 Flash / Muse Video 2 多模态工坊）

#### 核心实证与交付成果
1. **付费 Gemini API 全量实测（零密钥泄露）**：
   - 共解锁 **75 个模型**，实测 `gemini-4-carbon`、`gemini-4-neon`、`gemini-3.8-flash` 全部 `HTTP 200`；
   - 实测 **`gemini-nano-banana-3`**（`/v1beta/interactions`）：生成 675 KB 徕卡 50mm f/1.4 烛光白炭烤舞茸写实摄影实图（`site/assets/studio/sample_nano_banana_3_maitake.jpg`），零塑料 AI 感；
   - 实测 **`gemini-omni-1.2-flash`**（Google 官方取代 Veo 3.1 Preview 的原生音视频生成模型，直接复用现有付费 Gemini Key）：生成 1.34 MB 黑松露琥珀酱汁浇淋舞茸原生 ASMR 声效短视频（`site/assets/studio/sample_omni_12_maitake.mp4`）；
   - 同步接入 **Meta Muse Video 2**（2026 年 12 月 16 日发布，Artificial Analysis 榜单第一，`muse-video-2.0` 异步 `/v1/videos` + `skill_preset`）与 Kling 4.5 / 自定义 `/v1/videos` 可插拔网关。
2. **全站三页纯净全中 / 全英模式（`localStorage("tertia_lang")` 跨页共享）**：
   - 品牌主站（[site/index.html](file:///home/antigravity/tertia-ai-social-agent/site/index.html) + [brand-content-zh.js](file:///home/antigravity/tertia-ai-social-agent/site/data/brand-content-zh.js)）：全 6 幕、3D 珍珠球标签、雕塑、星盘与模态框无痕切换；
   - 三幕工作台（[site/agent/index.html](file:///home/antigravity/tertia-ai-social-agent/site/agent/index.html)）：60 组双语多标签策略（10 标签 × 3 渠道 × EN/ZH）全部通过 `0 / 20` 防火墙且 EN 模式零中文残留；
   - 8 页演示 Slides（[presentation/Tertia_Final_Demo_Slides.html](file:///home/antigravity/tertia-ai-social-agent/presentation/Tertia_Final_Demo_Slides.html)）：底栏 `EN | 中文` + `L` 快捷键，16/16 页（8 EN + 8 ZH）`1280×720` 零溢出。
3. **三幕去 AI 感架构 + 主站级动效 + 默认关闭的多模态工坊**：
   - 第一幕「宏观总览」（~1.4 屏克制首屏 + 点击任意议题钻入第二幕）→ 第二幕「详情透视」（可折叠筛选台 + 黑金交接条 + 温暖衬线阅读体双栏台账 + 四重验证）→ 第三幕「社媒策略工坊」（主理人提示词微调台 + 默认关闭的图像工坊 [Nano Banana 3 写实摄影 / 交互式 SVG 实拍布光图] + 默认关闭的视频工坊 [Gemini Omni 1.2 Flash / Meta Muse Video 2 / 自定义网关]）；
   - 复用主站 `webgl-shader-stage.js` 梦境油画过渡（`stardust → forest → grotto`）、浮尘粒子与星盘游标微动效。
4. **3 份零 CDN 离线自包含 `.html` 预览 Artifact**：
   - `Tertia_Brand_Homepage_Preview.html` (`3.50 MB`)
   - `Tertia_Muse_Live_Lab_Preview.html` (`4.45 MB`，内嵌 1,849 条完整语料、4 字体、油画背景与实测生成的 Nano Banana 3 照片 & Omni 1.2 视频样本)
   - `Tertia_Final_Slides_Preview.html` (`426 KB`)

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| Python 单元测试套件（`tests/`） | 13/13 全部通过 | 13/13 OK (`1.206s`) | PASS |
| 付费 Gemini 4 / Nano Banana 3 / Omni 1.2 Flash 实盘探测 | 全部 HTTP 200 且 CORS 通畅 | 全部实盘 HTTP 200 + 产出实图与实拍感 MP4 | PASS |
| 60 组双语多标签策略品牌防火墙扫描 | 0/20 违规，EN 零中文残留 | 60/60 `0 / 20 VIOLATIONS` | PASS |
| Playwright 跨页验证（主站 / 三幕工作台 / 8 页双语 Slides） | 桌面 1440px 与移动 390px 零报错、零溢出、默认开关 OFF | 全部 PASS + 视觉截图复核通过 | PASS |
