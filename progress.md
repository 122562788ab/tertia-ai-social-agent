# 工作日志与错误台账 (Progress & Error Log)

## 五问重启检查（跨会话 / 跨 AI 接手速览）

| 问题 | 当前答案 |
|------|---------|
| 1. 现在进行到哪一步了？（我在哪里） | **v4.3 单屏分栏策略工坊 + 统一 Gemini API（文本 14 · Banana 6 · Omni 2）已部署公网 HTTPS**：第三幕重构为「左控制条（10 话题标签 + 风格预设 + 提示词微调 + 模型选择）+ 右实时预览（标题/正文/四图或15秒分镜）」单屏零滚动同屏工作台；统一一套 Gemini API Key（支持本机 `localStorage` 记住密钥 + 一键「测试连接」），实测 Nano Banana 写实生图与 Gemini Omni 1.2 原生音视频在浏览器直连均 HTTP 200 |
| 2. 接下来要做什么？（我要去哪里） | ① 用户在公网 HTTPS 链接上直接体验单屏「选 Tag + 微调 + 预览」及一站式 Gemini Key 连接（文本/Banana/Omni）；② 购入正式独立域名后在 GitHub Pages 绑定 CNAME 自定义域名，并在仓库 Secrets 中填入 `GEMINI_API_KEY` 开启每日 01:00 UTC 自动增量跑数 |
| 3. 项目的核心目标是什么？ | 延续期中 Tertia 博物馆画册美学，打造 3.5–4.0 分钟「分享 + 讨论」期末助教示范系统（全年 1,849 条多标签数据库 + 三幕去 AI 感交互工作台 + 单屏分栏策略与多模态工坊 + 独立域名公网官网） |
| 4. 项目的框架和核心逻辑是什么？ | 详见 `findings.md`（零依赖 Python 3.12 流水线 + `agent/media_studio.py` 多模态引擎 + `scripts/media_studio_server.py` 本地代理 + 模块化 WebGL 主站 + 三幕工作台 v4.3 + 8 页双语 Slides） |
| 5. 之前做过什么、哪一步出过错？ | 详见下方日志（已攻克 15 类实测问题，全部有自动化单测或 Playwright 实盘浏览器截图核验护航） |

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
| 2026-12-25 | 看板渠道文案页长 UTM 链接撑爆右栏（IG Reels 左栏挤成 2-3 字/行、RED 四图冲出右边框） | CSS Grid `1fr` 轨道缺少 `minmax(0, ...)` 且无 `overflow-wrap: anywhere` | 1 | 全站 Grid 统一改 `minmax(0, ...)` + 子项 `min-width: 0; max-width: 100%` + 长链强制换行，实测 1440px/390px 零溢出 |
| 2026-12-25 | 图像工坊更换提示词无法重新载入新图 | 公网未填 Key 时静默缺内联引导 + 修改提示词未清空 `lastImageInteractionId` + 4MB Base64 data URI 阻塞且无加载遮罩 | 1 | 图像/视频工坊内置同步 `API Key` 条 + 修改参数自动重置会话 ID + `Blob` URL 快速解码 + 1 秒读秒加载遮罩 + `:generateContent` 自动降级；Playwright 实测 `gemini-3.1-flash-image` 4:5 2K 生成 `1856×2304` 新图并刷新画布 |
| 2026-12-25 | 看板背景显暗、切页卡顿、首次点击空白背景后 WebGL 冻结 | `.stage-scrim` 暗雾遮罩 + 5 处 `backdrop-filter: blur` 叠加 WebGL 引发 GPU ReadPixels 阻塞 + `motion-engine.js` `CelestialInteractionLayer.render()` 在 `rAF` 时间戳略早于 `performance.now()` 时传入负半径导致 `ctx.arc()` 抛 `IndexSizeError` 终止动画循环 | 2 | 彻底删除 `.stage-scrim` 与全部 `backdrop-filter` / `filter: blur` 动画；统一复用主站 `motion-engine.js` 并钳制全部 `age/t/radius >= 0.2`；加固主站与工作台 `rAF` 异常隔离 |
| 2026-12-25 | `gemma-4-31b-it` 等免费开源模型返回 `thought: true` 分段且默认高思考耗时 >50s；`gemini-2.5-flash-lite` / `gemini-4-argon` 404 退役 | Gemma 4 返回 2 个 `parts`（首段为思考链），且不传 `thinkingLevel: "minimal"` 会长考；旧模型已退服 | 1 | 全量实盘探测筛除 404 模型；为 `gemma-*` 设 `thinkingConfig: { thinkingLevel: "minimal" }` 并提取末段非思考文本 JSON，Playwright 浏览器实测免费 `gemma-4-31b-it` 完整生成 0/20 防火墙合规中文策略 |
| 2026-12-25 | 第三幕单屏左控制栏 `position: sticky; top: 72px` 被父级 `.monograph-sheet` `overflow: hidden` 下推产生顶部留白，且清空按钮键名误绑 `c2.comboClear` | 父容器 `overflow: hidden` 创建独立滚动框导致 sticky 元素在 `scrollY=0` 时偏移 `72px`；中文模式下空键回落 `Clear` | 1 | `.studio-workbench-sheet` 显式设 `overflow: visible` 并修正 `#c3-clear-tags` 为 `data-i18n="c2.clearTopics"`，Playwright 核验 `railTop=148 / sheetTop=147` 齐平且显示「清空」 |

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
   - `Tertia_Muse_Live_Lab_Preview.html` (`4.36 MB`，内嵌 1,849 条完整语料、4 字体、油画背景与实测生成的 Nano Banana 3 照片 & Omni 1.2 视频样本)
   - `Tertia_Final_Slides_Preview.html` (`426 KB`)

### 会话 4：2026-12-25（五项线上体验修复 + 全量 14 款免费/付费文本模型 + 6 款图像模型 + 2 款视频模型清晰分级）

#### 核心交付与验证
1. **五项线上问题全部彻底修复**：
   - 渠道页溢出（附件 1/2）：所有 Grid 改用 `minmax(0, ...)` 与 `overflow-wrap: anywhere`，IG Reels 15 秒分镜与小红书四图分镜 50/50 齐整不越界，1440px/390px `overflowX = 0`；
   - 图像重新生成（附件 3）：内置同步 API Key 条、修改参数清空旧会话 ID、Blob URL 快速解码、读秒遮罩与红字报错提示；Playwright 实测 `gemini-3.1-flash-image` 4:5 2K 生成 `1856×2304` 实图；
   - 极简控件文案：全站删繁就简，全部按钮/标签控制在 2–4 字，一眼清晰；
   - 主站同源背景与点击星盘涟漪：移除 `.stage-scrim` 暗幕、直接复用主站 `motion-engine.js` 并修复 `ctx.arc()` 负半径 `rAF` 崩溃；
   - 60fps 丝滑切页：零 `backdrop-filter` / `filter: blur` 动画，仅 GPU `transform + opacity` 与 `680ms` WebGL 油画转场，并加 `?v=20261225c` 缓存刷新。
2. **全量免费 & 付费模型矩阵与清晰分级标注**：
   - **文本策略（14 款全部实盘 HTTP 200）**：分组呈现 **永久免费 · 开源托管**（`gemma-4-31b-it`、`gemma-4-26b-a4b-it`）、**免费额度可用 / 付费按量**（默认 `gemini-helium`、`gemini-4-hydrogen`、`gemini-3.8/3.7/3.6/3.5-flash`、`gemini-3.5/3.1-flash-lite`、`gemini-3-flash-preview`）、**仅付费旗舰**（`gemini-4-carbon`、`gemini-4-neon`、`gemini-3.1-pro-preview`），配动态彩色层级徽章（`永久免费` / `支持免费` / `仅付费`）；
   - **图像工坊（6 款实盘 HTTP 200 + 免费实拍布光）**：`AI 生图 · 付费` 覆盖 `Nano Banana 3 / 2.1 / Pro / 2`（1K/2K）与极速低成本 `Nano Banana 2 Lite / 1`（自动锁 1K），`实拍布光 · 免费` 0 成本；
   - **视频工坊**：`Gemini Omni · 付费` 支持 `gemini-omni-1.2-flash` 与 `gemini-omni-1.1-flash` 切换，保留 `Meta Muse 2 · 付费` 与 `自定义接口`，双媒体开关仍严格默认 `OFF`。

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| 6 份 JS 语法检查 + Python 单元测试（`tests/`） | 全部语法通过 & 13/13 OK | 6/6 JS OK · 13/13 OK (`0.015s`) | PASS |
| 实盘免费模型 `gemma-4-31b-it` 浏览器生成策略 | HTTP 200 + 0/20 防火墙通过 | `已完成 · gemma-4-31b-it` · `0 / 20 FIREWALL` | PASS |
| 实盘图像重生成 `gemini-3.1-flash-image` 4:5 2K | 新 `blob:` 图替换样片 + 解锁局部微调 | `1856×2304` · `isBlob: True` · `editVisible: True` | PASS |
| 主站 & 工作台空白点击星盘涟漪 + 3 幕油画切换 | 零 JS 报错，星盘粒子与 3 幕油画实时过渡 | `pageerror: []` · `litPixels: 1334` · 三幕视觉核验通过 | PASS |
| 桌面 1440px & 移动 390px 布局与双语切换 | 零溢出、EN/ZH 层级标签同步、媒体默认 OFF | `overflowX: 0` · 4 平台单行齐整 · `img=false, vid=false` | PASS |

### 会话 5：2026-12-25（第三幕单屏「选 Tag + 微调 + 预览」分栏重构 + 统一 Gemini API 密钥连接文本 / Banana 生图 / Omni 视频）

#### 核心交付与实证
1. **单屏分栏策略工作台（`v4.3`, `?v=20261225d`）**：
   - 将第三幕重构为 **`332px` 左吸顶控制栏 + 右侧实时渠道预览**（`.studio-workbench-grid`），在一屏（`1440×900`, `scrollY = 0`）内完整并排呈现：**10 话题标签内联多选（含 `任一 / 全部 / 清空` 与实时占比）+ 4 风格预设胶囊 + 提示词微调框 + 模型与免费/付费分级 + `[微调文案 / 重新生成]`** 与右侧 **IG Reels / 小红书 / Threads 标题、正文、四图或 15 秒分镜、UTM**；
   - 点击左侧任意标签或风格胶囊即刻刷新右侧预览（且与第二幕筛选状态双向同步），原声佐证与策略主线折叠收纳至预览下方 `<details class="preview-anchor-details">`，彻底解决“微调控件离标题正文展示太远”的痛点；
   - 移动端（`≤ 1120px` / `≤ 760px`）自动收敛为单栏排布且零横向溢出。
2. **统一 Gemini API 接入（一套 Key 打通 Text 14 · Banana 6 · Omni 2）**：
   - 实盘核验当前 Gemini Developer API 下全部原生图像模型即为 **Nano Banana 家族（6 款）**、全部原生视频模型即为 **Gemini Omni 家族（`gemini-omni-1.2-flash` / `gemini-omni-1.1-flash`）**，无需额外平台账号，浏览器直连 `POST /v1beta/interactions` 预检返回 `CORS HTTP 200`；
   - 升级统一连接抽屉与本机持久化开关「记住密钥（仅存本机）」（`localStorage("tertia_gemini_local_key")`）及「测试连接」按钮（实时探测并回报 `已连通 · 文本 14 · Banana 6 · Omni 2`），同步点亮顶栏绿点与 **图像工坊 · Banana [GEMINI API]** / **视频工坊 · Omni [GEMINI API]** 连接状态（两项重资产开关仍严格默认 `OFF`）。

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| `node --check` + Python 单元测试（`tests/`） | 语法无错 & 13/13 OK | JS OK · 13/13 OK (`0.029s`) | PASS |
| 单屏布局与齐平核验（`1440×900`） | `scrollY=0` 同屏可见全部控件与标题/正文/分镜，左栏齐平 | `railTop=148 / sheetTop=147`, `refineBottom=744`, `clearText='清空'`, `overflowX=0` | PASS |
| 一键测试连接 + 本机刷新持久记忆 | 实测返回文本 14 / Banana 6 / Omni 2，刷新后三处连接灯仍为绿 | `已连通 · 文本 14 · Banana 6 · Omni 2`，`reload()` 后保持已连接 | PASS |
| 实盘浏览器直连 Omni 1.2 原生音视频生成 | `POST /v1beta/interactions` HTTP 200 并解码播放 MP4 | `19.2s` 生成 `1.73 MB` `360×640` MP4，`isBlob=True`, `readyState=4` | PASS |
| 3 份独立自包含预览包重编译 + 密钥扫描 | 3 份预览更新完毕，仓库零密钥残留 | `Lab 4.37 MB / Brand 3.50 MB / Slides 426 KB` · `SECRET_SCAN_CLEAN` | PASS |

### 会话 6：2026-12-25（真 AI 文案 + 视觉提示词链式 Agent v4.4：彻底清除离线指令复读 + 自动输出 Banana/Omni Prompt 并一键交接 + 低延迟思考优化 + 顶栏透字修复）

#### 核心交付与验证
1. **根治「输入提示词后文案几乎不变、还直接复读指令」问题**：
   - 根因定位：用户未在当前标签页填 API Key 时，点「微调文案 / 重新生成」曾静默回退到离线模板（且离线模板将 `（已融合主理人自定义指令：...）` 直接拼接进正文）；
   - 修复方案：彻底删除所有离线指令复读拼接；未填 Key 点「微调文案 / 重新生成」时绝不静默伪造，立即自动展开并滚动至「连接 API」抽屉且给出明确琥珀色提示；右上角徽章显式区分 `示例预览 · 需连 API` 与绿色 `AI Agent · <model> · 第 N 版`。
2. **升级为真正「社媒留言 → 文案 Agent → 生图/视频 Prompt → Banana / Omni」链式多 Agent 工作流**：
   - 同步升级前端 `runLiveGeminiStrategy` 与后端 `agent/media_studio.py`：传入当前筛选切片的真实食客原话、占比与主理人自然语言需求，要求 LLM 深度重写三端文案（绝不复读指令）、给出简洁 `Agent 回复` 摘要，并在同一轮中定制生成 **`image_concept + image_prompt`（适配 Nano Banana）** 与 **`video_concept + video_prompt`（适配 Gemini Omni 1.2 / Meta Muse 2）**；
   - 在策略预览下方新增 **`AGENT 视觉提示词 · 自动交接`** 双卡（`递交给 Banana →` / `直接生图`、`递交给 Omni →` / `直接生视频`），并在图像/视频工坊内新增 **`✨ AI 结合留言生成`** 独立按需重算按钮（双媒体开关初始仍严格默认 `OFF`）；
   - 为 `gemini-helium` 启用 `thinkingLevel: "minimal"`、为 `gemini-4-*` / `3.8-flash` 启用 `thinkingLevel: "low"` 并带 400 自动降级，实测 Helium 从 32.5s 提速至 6.3s，Carbon 从超时降至 18.3s；
   - 修复 `.editorial-masthead` 半透明导致滚动透字问题（改为 `0.98/0.96` 深墨绿底色）并补充 `scroll-margin-top` 清空顶栏高度。

#### 测试与核验结果
| 检查项 | 预期结果 | 实际结果 | 状态 |
|--------|---------|---------|------|
| `node --check` + `py_compile` + `tests/` | 全部语法通过 & 13/13 OK | 全部通过 · 13/13 OK (`0.015s`) | PASS |
| 未填 Key 保护测试（`"强调我们便宜"`） | 自动展开 Key 抽屉 + 明确告警，绝不静默复读指令 | `drawerOpen=True, fbWarn=True`，零指令复读 | PASS |
| 实盘 `Gemini Helium` + `"强调我们便宜"` 改写与链式交接 | 深度转向 Tertia Bistro 亲民单点 + 输出专属 Banana/Omni Prompt | `Threads` / `小红书` 深度重写 + `0/20` 防火墙 + `Banana/Omni` 一键同步完全一致 | PASS |
| 图像工坊内按需 `✨ AI 结合留言生成` | 结合当前留言 + 提示词重新产出定制生图 Prompt | `6.5s` 返回定制 Prompt 并刷新输入框 | PASS |
| 滚动顶栏透字修复 & `overflowX` & `pageerror` | 零透字、零横向溢出、零 JS 报错 | 3 张实盘截图核验通过 · `overflowX=0` · `PAGE_ERRORS=[]` | PASS |



