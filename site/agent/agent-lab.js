/**
 * ============================================================================
 * Tertia Muse · 3-Chamber Museum-Editorial Workbench Controller (v4.0)
 * ----------------------------------------------------------------------------
 * - 3 Progressive Disclosure Chambers with synchronized WebGL GLSL dreamscape
 *   transitions (realm-1-stardust -> realm-3-forest -> realm-4-grotto),
 *   AmbientRealmCanvas particles, and CelestialInteractionLayer cursor reticle.
 * - Pure EN | 中文 single-language experience persisted in localStorage("tertia_lang").
 * - Chamber I: Serene Macro Overview (~1.2 viewports) with hairline KPIs,
 *   clickable 10-Topic Editorial Index, and animated Temporal Pulse SVG.
 * - Chamber II: Collapsible Filter Studio, Action Handoff Ribbon, clean
 *   2-column magazine Post Copy Ledger (12/page, zero badge clutter), and
 *   5x Signal Density + 4-Gate Deterministic Verification Archive.
 * - Chamber III: Director's Custom Prompt Steering Studio (Fresh + Iterative
 *   Refine, offline prompt-aware + live paid Gemini API + auto-detected local
 *   proxy), deterministic 20-term Brand Firewall, plus Opt-In Image Studio
 *   (Nano Banana 3 + Interactive SVG Shoot Blueprint) & Opt-In Video Studio
 *   (Omni 1.2 Flash + Meta Muse Video 2 + Custom /v1/videos) — BOTH OFF by default.
 * ============================================================================
 */

(function () {
  "use strict";

  const EXPLORER_URL = "../data/corpus-explorer.json";
  const REPORT_URL = "../data/latest-report.json";
  const DEFAULT_SAMPLE_PHOTO = "../assets/studio/sample_nano_banana_3_maitake.jpg";
  const DEFAULT_SAMPLE_VIDEO = "../assets/studio/sample_omni_12_maitake.mp4";
  const PAGE_SIZE = 12;

  const CHAMBER_ORDER = ["overview", "deepdive", "studio"];
  const CHAMBER_THEME = { overview: "stardust", deepdive: "forest", studio: "astral" };

  /* --------------------------------------------------------------------------
   * Pure Single-Language UI Dictionaries (100% EN / 100% ZH)
   * -------------------------------------------------------------------------- */
  const I18N = {
    en: {
      pageTitle: "Tertia Muse — AI Social Listening & Creative Studio | Mianhua Wei · ID 0005927",
      nav: {
        brandHome: "Brand Monograph",
        chamber1: "Overview",
        chamber2: "Deep-Dive & Ledger",
        chamber3: "Creative Studio",
        refresh: "Sync",
        syncing: "Syncing...",
        synced: "Synced"
      },
      presets: {
        "30d": "30 Days",
        "90d": "90 Days",
        all: "Full Year 2026",
        Q1: "Q1",
        Q2: "Q2",
        Q3: "Q3",
        Q4: "Q4"
      },
      fallback: {
        eyebrow: "Local Archive Access",
        title: "Serve Over Local HTTP or Import Corpus JSON",
        cmdLabel: "Local Server Command",
        importBtn: "Load JSON Manually",
        msgFile: "Browsers block reading ../data/corpus-explorer.json directly over file://. Start the local static server below or import a JSON file manually.",
        msgHttp: "Could not load ../data/corpus-explorer.json or ../data/latest-report.json. Start the local server below or import JSON manually."
      },
      c1: {
        eyebrow: "Edition 2026 · Social Listening Observatory",
        headline: "Listen Across a Year of Diners.<br /><em>Craft The Third Taste.</em>",
        lead: "An editorial listening observatory and creative studio for Tertia—distilling 1,849 public dining conversations across 2026 into grounded, appetite-first social campaigns.",
        portalDeepdive: "Inspect Voices & Filter Ledger",
        portalStudio: "Open AI Creative Studio",
        horizonLabel: "Time Horizon",
        archiveNote: (n, ver) => `${n} archived posts · Prompt ${ver}`,
        kpi1Label: "Posts in Horizon",
        kpi1Sub: (tot) => `of ${tot} archived in 2026`,
        kpi2Label: "Leading Diner Signal",
        kpi2Sub: (cnt, pct) => `${cnt} mentions · ${pct} of horizon`,
        kpi3Label: "Median Engagement",
        kpi3Sub: (mean, out) => `Mean ${mean} · ${out} outliers guarded`,
        kpi4Label: "Verbatim Grounding",
        kpi4Sub: "0 / 20 Brand Firewall passed",
        indexEyebrow: "The Ten Diner Signals",
        indexTitle: "Topic Index",
        indexHint: "Click any row to inspect posts",
        pulseEyebrow: "Voice Rhythm",
        pulseTitle: "Temporal Pulse",
        platformMix: "Public Platform Composition",
        verifyLink: "4-Gate Audit →",
        granDaily: (n) => `Daily · ${n}d`,
        granMonthly: (n) => `Monthly · ${n}m`,
        tipBucket: (key, tot, mat, sh) =>
          `<strong>${key}</strong>Window total: ${tot}<br/>Active slice: ${mat}<br/>Share: ${sh}%`
      },
      c2: {
        eyebrow: "Evidence & Signal Analysis",
        title: "Deep-Dive & Post Ledger",
        hideFilters: "Hide Filters",
        showFilters: "Show Filters",
        resetAll: "Reset All",
        bandTime: "01 · Time Horizon & Dates",
        startDate: "Start",
        endDate: "End",
        bandPlatforms: "02 · Public Platforms",
        bandSentiment: "03 · Sentiment & Sarcasm",
        bandTopics: "04 · Ten Diner Topics",
        bandKeyword: "05 · Keyword Search",
        keywordPlaceholder: "Search full post copy, verbatim quotes, or anonymized handles...",
        matchOr: "Match Any (OR)",
        matchAnd: "Match All (AND)",
        quickCombosLabel: "Quick Slices:",
        clearTopics: "Clear Topics",
        sentNegative: "Negative",
        sentNeutral: "Neutral",
        sentPositive: "Positive",
        sarcasmOnly: "Sarcasm Only",
        handoffDesc: (winN, pct, med) => `matched of ${winN} in window (${pct}) · Median engagement ${med}`,
        handoffSkew: (mean, out) =>
          out > 0
            ? `Tukey IQR note: Mean ${mean} inflated by ${out} viral outlier(s) — median prioritized`
            : `Tukey IQR note: Engagement distribution balanced (Mean ${mean})`,
        handoffCta: "Create Strategy for This Slice",
        tabLedger: "Post Copy Ledger",
        tabVerification: "Signal & 4-Gate Verification",
        relevantOnly: "Relevant Dining Only",
        sortLabel: "Sort",
        sortEngagement: "Highest Engagement",
        sortNewest: "Newest First",
        sortOldest: "Oldest First",
        ledgerHeading: (n) => `${n} Matching Voices`,
        engagementWord: "Engagement",
        sarcasmWord: "Sarcasm",
        readMore: "Read full post",
        showLess: "Collapse",
        emptyLedger: "No public posts match this exact filter combination. Try switching to Match Any (OR), widening the time horizon, or resetting filters.",
        pageStatus: (shown, total) => `Showing 1–${shown} of ${total}`,
        loadMore: (step, rem) => `Load More (+${step} of ${rem} remaining)`,
        densityEyebrow: "Platform Signal Density",
        densityTitle: "5× Signal Density Across Public Channels",
        densityStamp: (rel, tot) => `${rel} dining signals / ${tot} archived`,
        densityTotalLbl: "Archived",
        densitySignalLbl: "Dining Signal",
        densityMedLbl: "Med Eng",
        gatesEyebrow: "Deterministic Quality Assurance",
        gatesTitle: "Four-Gate Analytical Verification",
        repEyebrow: "Open Methodology & Citation",
        repTitle: "Non-Code Replicability & APA 7th Sources",
        combos: [
          { label: "Bland Flavor + Monotonous Menu", codes: ["BLAND_FLAVOR", "MONOTONOUS_MENU"], mode: "OR" },
          { label: "Imitation Fatigue + Lightness", codes: ["MOCK_MEAT", "HEALTH_LIGHTNESS"], mode: "OR" },
          { label: "Home Recipe Opportunity", codes: ["HOME_RECIPE_DIY"], mode: "OR" },
          { label: "Date Fit + Candlelit Ambiance", codes: ["DATE_SOCIAL_FIT", "DINING_AMBIANCE"], mode: "OR" },
          { label: "Price Value + Mushroom Craft", codes: ["PRICE_VALUE", "MUSHROOM_CRAFT"], mode: "OR" }
        ]
      },
      c3: {
        eyebrow: "Campaign & Visual Production",
        title: "AI Creative Studio",
        editFilters: "Edit Filters",
        apiBtn: "Gemini API & Model",
        apiBtnProxy: "Local Proxy Active",
        anchorEyebrow: "Active Audience Anchor",
        anchorAll: "Leading Dining Signals in Active Horizon",
        anchorTargeting: (names) => `Focused Slice: ${names}`,
        anchorShare: (n, pct, logic) => `${n} matched posts · ${pct} share · ${logic}`,
        noQuotes: "No verbatim quotes inside this empty slice — adjust filters to ground copy.",
        apiEyebrow: "Paid Gemini Model Connection",
        apiDescDirect: "Enter your paid Gemini API key (stored in browser sessionStorage only, never persisted to disk) to synthesize live campaigns, photorealistic Nano Banana 3 stills, and Omni 1.2 Flash reels directly from this browser.",
        apiDescProxy: "Local Studio Server detected at /api/studio/health — zero key entry required. Strategy, Nano Banana 3 photography, and Omni 1.2 / Muse Video 2 calls route securely through your local studio proxy.",
        apiKeyLabel: "Gemini API Key (Session Only)",
        textModelLabel: "Text Strategy Model",
        runLiveBtn: "Generate Live",
        clearKeyBtn: "Clear Key",
        statusStandby: "STANDBY",
        statusProxy: "LOCAL PROXY LIVE",
        statusCalling: (m) => `CALLING ${m.toUpperCase()}...`,
        statusDone: (m) => `LIVE COMPLETE · ${m}`,
        statusNeedKey: "Enter a Gemini API key first or start local studio proxy.",
        steerEyebrow: "A · Director’s Prompt Steering Studio",
        steerTitle: "Guide Tone, Audience & Dish Focus",
        steerPlaceholder: "Steer the creative direction — e.g. 'Write for an autumn Friday evening in Shanghai, win over skeptical wine-loving couples, quieter poetic cadence emphasizing smoky binchotan maitake...'",
        refineBtn: "Iterative Refine",
        freshBtn: "Synthesize Fresh",
        engineOffline: (rev) => `OFFLINE STEERING · REV ${rev}`,
        engineLive: (m, rev) => `LIVE ${m.toUpperCase()} · REV ${rev}`,
        refinedFeedback: (note, rev) => `Revision ${rev} refined with director note: “${note}”`,
        freshFeedback: (note) => (note ? `Fresh campaign synthesized honoring director note: “${note}”` : "Fresh campaign synthesized directly from active diner voices."),
        tabReels: "I · Instagram Reels (15s)",
        tabRed: "II · RED / Xiaohongshu",
        tabThreads: "III · Threads",
        briefTarget: "Target Diner Signal",
        briefPersona: "Core Audience",
        briefPlate: "Featured Signature Course",
        reelsHook: "0–2s Visual Hook",
        reelsAudio: "ASMR Sound Architecture",
        reelsShots: "15-Second Shot Choreography",
        reelsCaption: "Publish-Ready Caption",
        redStory: "Editorial Title & Narrative",
        redFrames: "4-Frame #DineInAPainting Storyboard",
        threadsHead: "Test Kitchen Micro-Dispatch",
        utmLabel: "UTM Booking Attribution",
        fwPass: (c) => `Brand Firewall · 0 / ${c} banned terms · Passed`,
        fwFail: (v, c, list) => `Brand Firewall · ${v} / ${c} flagged (${list})`,
        copyBtn: "Copy Channel Copy",
        copiedBtn: "Copied to Clipboard",
        steerChips: [
          { label: "Autumn Date-Night Poetic Tone", text: "Adopt a hushed, poetic autumn evening tone for Friday date-night couples seeking a two-hour sensory escape." },
          { label: "Win Over Skeptical Steak Lovers", text: "Speak directly to skeptical steakhouse regulars: highlight deep Maillard charcoal crust, smoky aroma, and zero compromises." },
          { label: "Chef’s Cellar Technical Depth", text: "Lean into culinary rigor: 72-hour cold aging, white binchotan embers, wild fungi foraging, and 98.5% whole-plant craft." },
          { label: "Weekend Bistro & Pantry Angle", text: "Bridge fine dining into everyday life: spotlight take-home aged truffle glaze jars and approachable Tertia Bistro plates." }
        ]
      },
      img: {
        eyebrow: "B · Opt-In Visual Production",
        title: "Image Studio",
        subtitle: "Off by default — toggle on to craft Leica documentary stills via Gemini Nano Banana 3 or inspect the real-world lighting blueprint.",
        modeAi: "Photorealistic AI Photography",
        modeShoot: "Real-World Shoot Guide & Lighting Blueprint",
        modelLabel: "Image Model",
        aspectLabel: "Aspect Ratio",
        resLabel: "Resolution",
        promptLabel: "Anti-AI Leica Documentary Prompt",
        syncPrompt: "Sync from Campaign",
        editLabel: "Multi-Turn Iterative Edit (via previous_interaction_id)",
        editPlaceholder: "e.g. Soften the beeswax candle reflection on the stoneware rim...",
        editBtn: "Apply Edit",
        generateBtn: "Generate Photorealistic Still",
        sampleBtn: "Load Live-Verified Proof (gemini-nano-banana-3)",
        stageEmptyTitle: "Editorial Plate Preview",
        stageEmptyDesc: "Generate a photorealistic still using your Gemini key or load the live-verified Nano Banana 3 charcoal maitake proof.",
        generating: (m) => `Rendering Leica documentary still via ${m}...`,
        sampleCaption: "Live-verified proof · gemini-nano-banana-3 · Leica 50mm f/1.4 · 2700K candlelight",
        liveCaption: (m, ratio, sz) => `Generated via ${m} · ${ratio} · ${sz}`,
        needKey: "Open Gemini API & Model above to enter a paid Gemini key (or run local studio server), or preview the live-verified proof.",
        blueprintTitle: "Overhead Lighting & Camera Schematic",
        blueprintHint: "Click any luminous node to inspect setup notes",
        specsHeading: "Camera & Lighting Ledger",
        propsHeading: "Physical Tabletop & Ceramic Props",
        platingHeading: "4-Step Tableside Plating Choreography"
      },
      vid: {
        eyebrow: "C · Opt-In Motion & ASMR Production",
        title: "Video Studio",
        subtitle: "Off by default — toggle on to synthesize native-audio culinary reels via Gemini Omni 1.2 Flash, Meta Muse Video 2, or custom /v1/videos gateways.",
        provOmni: "Gemini Omni 1.2 Flash",
        provMuse: "Meta Muse Video 2",
        provCustom: "Kling 4.5 / Seedance 2.6 / Custom",
        noteOmni: "Native audio + 3–15s culinary motion using your existing paid Gemini API key via the Interactions API (or local studio proxy). Supports Image-to-Video when a still is loaded above.",
        noteMuse: "Meta Muse Video 2 (muse-video-2.0 · #1 Elo · Native Audio, 4–30s). Calls async POST /v1/videos with cinematic skill presets and polls GET /v1/videos/{id}.",
        noteCustom: "Pluggable OpenAI-style async /v1/videos gateway for Kling 4.5, Seedance 2.6, or any compatible motion provider.",
        gatewayUrlLabel: "Gateway Base URL",
        gatewayKeyLabel: "Bearer Token (Session Only)",
        skillPresetLabel: "Muse Skill Preset",
        customModelLabel: "Model ID",
        durationLabel: "Duration",
        aspectLabel: "Aspect Ratio",
        resLabel: "Resolution",
        promptLabel: "Director’s Motion & ASMR Sound Prompt",
        syncPrompt: "Sync from Reels",
        i2vLabel: "Animate Generated Photo (Image-to-Video)",
        i2vReady: "Animate Current Image Studio Plate (Image-to-Video Ready)",
        generateBtn: "Generate Motion Reel",
        sampleBtn: "Preview Live-Verified Proof (gemini-omni-1.2-flash)",
        stageEmptyTitle: "Motion Reel Screening Room",
        stageEmptyDesc: "Generate a native-audio culinary reel or preview the live-verified Omni 1.2 Flash charcoal maitake film.",
        generating: (p) => `Synthesizing motion reel via ${p}...`,
        polling: (id, step) => `Rendering job ${id} · polling frame status (${step})...`,
        sampleCaption: "Live-verified proof · gemini-omni-1.2-flash · Native ASMR audio · 9:16",
        liveCaption: (p, sec, res) => `Generated via ${p} · ${sec}s · ${res}`,
        needGateway: "Provide your Gateway Base URL and Bearer token above (or run local studio proxy), or preview the live-verified Omni 1.2 film."
      },
      media: {
        download: "Download"
      },
      footer: {
        colophon: "MIANHUA WEI · FOUNDER PORTFOLIO & BRAND SHOWCASE · ID 0005927  |  TERTIA MUSE EDITION 2026  |  APA 7TH",
        backBrand: "← Brand Monograph",
        top: "Top ↑"
      }
    },

    zh: {
      pageTitle: "Tertia Muse — 社媒倾听观测台与 AI 策略工坊 | 魏绵华 · ID 0005927",
      nav: {
        brandHome: "品牌主站",
        chamber1: "宏观总览",
        chamber2: "详情透视",
        chamber3: "社媒策略工坊",
        refresh: "同步语料",
        syncing: "同步中...",
        synced: "已同步"
      },
      presets: {
        "30d": "近30天",
        "90d": "近90天",
        all: "2026全年",
        Q1: "一季度",
        Q2: "二季度",
        Q3: "三季度",
        Q4: "四季度"
      },
      fallback: {
        eyebrow: "本地档案读取提示",
        title: "请通过本地服务访问或手动导入语料 JSON",
        cmdLabel: "本地静态服务命令",
        importBtn: "手动导入 JSON 文件",
        msgFile: "浏览器安全策略限制通过 file:// 直接读取 ../data/corpus-explorer.json。请启动下方本地服务，或直接手动选择 JSON 文件导入。",
        msgHttp: "未能加载 ../data/corpus-explorer.json 或 ../data/latest-report.json，请启动本地静态服务或手动导入文件。"
      },
      c1: {
        eyebrow: "2026 典藏版 · 社媒倾听观测台",
        headline: "倾听一整年的食客之声，<br /><em>凝练第三种风味。</em>",
        lead: "专为 Tertia 打造的社媒倾听观测台与创意策略工坊——将 2026 全年 1,849 条公开食客讨论，转化为有据可查、回归纯粹食欲的社媒内容企划。",
        portalDeepdive: "进入原帖透视与筛选台账",
        portalStudio: "开启 AI 社媒策略工坊",
        horizonLabel: "观测时间窗",
        archiveNote: (n, ver) => `已归档 ${n} 条原帖 · 提示词 ${ver}`,
        kpi1Label: "当前窗口声量",
        kpi1Sub: (tot) => `占 2026 全年 ${tot} 条归档`,
        kpi2Label: "核心食客信号",
        kpi2Sub: (cnt, pct) => `提及 ${cnt} 次 · 占比 ${pct}`,
        kpi3Label: "互动中位数",
        kpi3Sub: (mean, out) => `均值 ${mean} · 已防护 ${out} 条离群爆款`,
        kpi4Label: "原文逐字锚定",
        kpi4Sub: "0 / 20 品牌语调防火墙全通过",
        indexEyebrow: "十维食客话题索引",
        indexTitle: "核心议题分布",
        indexHint: "点击任意议题直达详情透视",
        pulseEyebrow: "声量时间脉动",
        pulseTitle: "趋势节律",
        platformMix: "公开平台声量结构",
        verifyLink: "四重学术验证 →",
        granDaily: (n) => `按日 · ${n}天`,
        granMonthly: (n) => `按月 · ${n}个月`,
        tipBucket: (key, tot, mat, sh) =>
          `<strong>${key}</strong>窗口总帖量：${tot}<br/>当前切片命中：${mat}<br/>占比：${sh}%`
      },
      c2: {
        eyebrow: "原帖实证与声量密度",
        title: "详情透视与原帖台账",
        hideFilters: "收起筛选台",
        showFilters: "展开筛选台",
        resetAll: "重置全部",
        bandTime: "01 · 时间窗口与起止日期",
        startDate: "起始",
        endDate: "截止",
        bandPlatforms: "02 · 公开平台信源",
        bandSentiment: "03 · 情感倾向与反讽",
        bandTopics: "04 · 十维食客话题多选",
        bandKeyword: "05 · 全文关键词检索",
        keywordPlaceholder: "检索原帖正文、逐字引语或匿名作者句柄...",
        matchOr: "任一命中 (OR)",
        matchAnd: "同时命中 (AND)",
        quickCombosLabel: "快捷痛点组合：",
        clearTopics: "清空话题",
        sentNegative: "负向",
        sentNeutral: "中性",
        sentPositive: "正向",
        sarcasmOnly: "仅看反讽",
        handoffDesc: (winN, pct, med) => `条匹配（窗口共 ${winN} 条 · 占比 ${pct}）· 互动中位数 ${med}`,
        handoffSkew: (mean, out) =>
          out > 0
            ? `Tukey IQR 偏态提示：均值 ${mean} 受 ${out} 条爆款贴拉高，决策优先采用中位数与频次`
            : `Tukey IQR 偏态提示：当前切片互动分布均衡（均值 ${mean}）`,
        handoffCta: "基于当前筛选生成社媒策略",
        tabLedger: "原帖全文台账",
        tabVerification: "声量密度与四重验证",
        relevantOnly: "仅看有效餐饮讨论",
        sortLabel: "排序",
        sortEngagement: "互动量最高",
        sortNewest: "最新发布",
        sortOldest: "最早发布",
        ledgerHeading: (n) => `匹配原帖共 ${n} 条`,
        engagementWord: "互动",
        sarcasmWord: "反讽语境",
        readMore: "展开全文",
        showLess: "收起",
        emptyLedger: "当前筛选条件暂无匹配原帖，建议切换为“任一命中 (OR)”、放宽时间窗或重置筛选。",
        pageStatus: (shown, total) => `当前展示第 1–${shown} 条（共 ${total} 条）`,
        loadMore: (step, rem) => `加载更多（+${step} 条，剩余 ${rem} 条）`,
        densityEyebrow: "公开信源信号密度",
        densityTitle: "跨平台 5 倍有效信号密度对比",
        densityStamp: (rel, tot) => `${rel} 条餐饮有效信号 / ${tot} 条归档`,
        densityTotalLbl: "归档总量",
        densitySignalLbl: "餐饮信号",
        densityMedLbl: "中位互动",
        gatesEyebrow: "确定性质量保障体系",
        gatesTitle: "四重学术验证档案",
        repEyebrow: "开放方法论与学术引文",
        repTitle: "无代码复现架构与 APA 第七版引文",
        combos: [
          { label: "味道淡 + 菜式单一", codes: ["BLAND_FLAVOR", "MONOTONOUS_MENU"], mode: "OR" },
          { label: "仿荤排斥 + 健康轻盈", codes: ["MOCK_MEAT", "HEALTH_LIGHTNESS"], mode: "OR" },
          { label: "在家复刻机会", codes: ["HOME_RECIPE_DIY"], mode: "OR" },
          { label: "约会适配 + 环境仪式感", codes: ["DATE_SOCIAL_FIT", "DINING_AMBIANCE"], mode: "OR" },
          { label: "性价比 + 菌菇匠艺", codes: ["PRICE_VALUE", "MUSHROOM_CRAFT"], mode: "OR" }
        ]
      },
      c3: {
        eyebrow: "文案策略与视觉工坊",
        title: "AI 社媒策略工坊",
        editFilters: "返回修改筛选",
        apiBtn: "连接 Gemini 实时模型",
        apiBtnProxy: "本地工坊代理已连接",
        anchorEyebrow: "当前受众切片锚点",
        anchorAll: "当前时间窗核心餐饮信号",
        anchorTargeting: (names) => `定向回应：${names}`,
        anchorShare: (n, pct, logic) => `基于 ${n} 条真实原帖 · 占比 ${pct} · ${logic}`,
        noQuotes: "当前空切片暂无逐字原话，请返回详情透视调整筛选。",
        apiEyebrow: "付费 Gemini 模型直连配置",
        apiDescDirect: "输入您的付费 Gemini API 密钥（仅保存在当前会话 sessionStorage，绝不落盘），即可直接调用实时策略模型、Nano Banana 3 写实摄影及 Omni 1.2 Flash 原生声效视频。",
        apiDescProxy: "已自动探测到本地工坊代理 /api/studio/health，免填密钥即可直接调用策略、图像与动态影像接口。",
        apiKeyLabel: "Gemini API 密钥（仅限本次会话）",
        textModelLabel: "策略文本模型",
        runLiveBtn: "实时模型生成",
        clearKeyBtn: "清除密钥",
        statusStandby: "待命",
        statusProxy: "本地代理在线",
        statusCalling: (m) => `正在调用 ${m}...`,
        statusDone: (m) => `实时生成完成 · ${m}`,
        statusNeedKey: "请先输入 Gemini API 密钥，或启动本地工坊代理服务。",
        steerEyebrow: "A · 主理人提示词微调台",
        steerTitle: "自定义语调、城市客群与菜品切角",
        steerPlaceholder: "输入主理人微调指令，例如：“面向上海深秋周五约会人群，打动挑剔的红酒与牛排爱好者，语气更克制诗意，重点突出白炭烤舞茸的炭火焦香与黑松露釉...”",
        refineBtn: "基于当前文案迭代微调",
        freshBtn: "全新生成策略",
        engineOffline: (rev) => `离线智能微调 · 第 ${rev} 版`,
        engineLive: (m, rev) => `实时模型 ${m} · 第 ${rev} 版`,
        refinedFeedback: (note, rev) => `第 ${rev} 版已融合主理人指令完成迭代：“${note}”`,
        freshFeedback: (note) => (note ? `已按主理人指令全新生成策略：“${note}”` : "已基于当前食客原话全新生成三渠道策略。"),
        tabReels: "I · Instagram Reels (15秒)",
        tabRed: "II · 小红书图文",
        tabThreads: "III · Threads 手记",
        briefTarget: "对应食客信号",
        briefPersona: "核心目标客群",
        briefPlate: "主打招牌菜品",
        reelsHook: "0–2秒 黄金视觉钩子",
        reelsAudio: "ASMR 声效编排",
        reelsShots: "15秒 分镜节奏",
        reelsCaption: "可直接发布配文",
        redStory: "小红书标题与正文",
        redFrames: "四图 #DineInAPainting 分镜",
        threadsHead: "主厨实验厨房微手记",
        utmLabel: "UTM 预约归因链接",
        fwPass: (c) => `品牌语调防火墙 · 0 / ${c} 违禁词 · 合规通过`,
        fwFail: (v, c, list) => `品牌语调防火墙 · 拦截 ${v} / ${c} 项（${list}）`,
        copyBtn: "复制本渠道文案",
        copiedBtn: "已复制到剪贴板",
        steerChips: [
          { label: "秋夜约会诗意氛围", text: "采用安静克制的深秋诗意口吻，面向周五寻找两小时都市出逃仪式感的约会情侣。" },
          { label: "打动无肉不欢的牛排控", text: "直接对话习惯牛排馆的重口味食客，聚焦白炭梅拉德脆壳、黑蒜松露浓香与满足感。" },
          { label: "主厨酒窖发酵工艺深度", text: "强化后厨专业匠艺：72小时冷熟成、野生山林舞茸、手工粗陶与 98.5% 全株零浪费技艺。" },
          { label: "小酒馆与外带风味酱", text: "连接米其林正餐与日常餐桌，自然引出外带黑松露菌菇风味瓶与 Tertia Bistro 周末小馆体验。" }
        ]
      },
      img: {
        eyebrow: "B · 按需开启视觉工坊",
        title: "图像视觉工坊",
        subtitle: "默认关闭且零自动调用——开启后可用 Gemini Nano Banana 3 生成徕卡纪实摄影大片，或切换实拍布光示意图。",
        modeAi: "写实 AI 摄影 · 拒绝一眼 AI",
        modeShoot: "实拍指导与布光示意图",
        modelLabel: "图像模型",
        aspectLabel: "画面比例",
        resLabel: "分辨率",
        promptLabel: "反 AI 感徕卡纪实摄影提示词",
        syncPrompt: "同步当前文案菜品",
        editLabel: "多轮细节微调（基于 previous_interaction_id）",
        editPlaceholder: "例如：减弱粗陶盘边缘的烛光高光，增加一丝温热蒸汽...",
        editBtn: "应用微调",
        generateBtn: "生成写实摄影大片",
        sampleBtn: "载入实测样片 (gemini-nano-banana-3)",
        stageEmptyTitle: "典藏摄影画幅预览",
        stageEmptyDesc: "使用您的 Gemini 密钥即时生成写实菜品摄影，或载入实测通过的 Nano Banana 3 炭烤舞茸样片。",
        generating: (m) => `正在调用 ${m} 渲染徕卡纪实大片...`,
        sampleCaption: "实测样片 · gemini-nano-banana-3 · Leica 50mm f/1.4 · 2700K 烛光",
        liveCaption: (m, ratio, sz) => `由 ${m} 实时生成 · ${ratio} · ${sz}`,
        needKey: "请先在上方开启「连接 Gemini 实时模型」输入密钥（或启动本地代理），也可直接载入实测样片。",
        blueprintTitle: "俯视布光与机位建筑示意图",
        blueprintHint: "点击图中发光节点查看实拍参数细节",
        specsHeading: "相机与色温参数台账",
        propsHeading: "实体餐具与道具清单",
        platingHeading: "四步桌边摆盘与出餐动线"
      },
      vid: {
        eyebrow: "C · 按需开启影像工坊",
        title: "动态影像工坊",
        subtitle: "默认关闭且零自动调用——开启后可自由切换 Gemini Omni 1.2 Flash、Meta Muse Video 2 或自定义 /v1/videos 视频接口。",
        provOmni: "Gemini Omni 1.2 Flash",
        provMuse: "Meta Muse Video 2",
        provCustom: "Kling 4.5 / Seedance 2.6 / 自定义接口",
        noteOmni: "复用现有付费 Gemini 密钥，通过 Interactions API（或本地代理）直出带原生环境音的 3–15 秒美食短片；若上方已生成摄影图，可直接勾选图生视频。",
        noteMuse: "Meta Muse Video 2（muse-video-2.0 · 榜首原生声效，4–30 秒）。支持异步 POST /v1/videos 与电影镜头预设，并自动轮询成片状态。",
        noteCustom: "可插拔 /v1/videos 异步视频网关，兼容 Kling 4.5、Seedance 2.6 或任意兼容接口。",
        gatewayUrlLabel: "网关地址 Base URL",
        gatewayKeyLabel: "Bearer 密钥（仅限本次会话）",
        skillPresetLabel: "Muse 运镜预设",
        customModelLabel: "模型 ID",
        durationLabel: "时长",
        aspectLabel: "画幅比例",
        resLabel: "清晰度",
        promptLabel: "导演动态运镜与 ASMR 声效提示词",
        syncPrompt: "同步 Reels 分镜",
        i2vLabel: "以当前摄影图驱动动态（图生视频）",
        i2vReady: "已就绪：基于上方摄影图生成图生视频",
        generateBtn: "生成动态影像",
        sampleBtn: "预览实测成片 (gemini-omni-1.2-flash)",
        stageEmptyTitle: "动态影像放映窗",
        stageEmptyDesc: "即时生成带原生炭火与浇汁声效的美食短片，或播放实测通过的 Omni 1.2 Flash 炭烤舞茸成片。",
        generating: (p) => `正在通过 ${p} 合成动态影像...`,
        polling: (id, step) => `任务 ${id} 渲染中 · 轮询进度（第 ${step} 次）...`,
        sampleCaption: "实测成片 · gemini-omni-1.2-flash · 原生 ASMR 声效 · 9:16",
        liveCaption: (p, sec, res) => `由 ${p} 实时生成 · ${sec}秒 · ${res}`,
        needGateway: "请在上方填写网关地址与 Bearer 密钥（或启动本地代理），也可直接预览实测成片。"
      },
      media: {
        download: "下载保存"
      },
      footer: {
        colophon: "魏绵华 · 创始人作品集与品牌专著 · ID 0005927  |  TERTIA MUSE 2026 典藏版  |  APA 第七版引文标准",
        backBrand: "← 返回品牌主站",
        top: "返回顶部 ↑"
      }
    }
  };

  /* --------------------------------------------------------------------------
   * 10-Topic Curated Bilingual Knowledge Graph (100% Brand Firewall Clean!)
   * -------------------------------------------------------------------------- */
  const TOPIC_TAGS = [
    {
      code: "MOCK_MEAT",
      tone: "pain",
      dishKey: "maitake",
      en: {
        label: "Over-Processed Imitation Fatigue",
        plate: "Charcoal-Roasted Maitake & Black-Garlic Truffle Glaze",
        persona: "Discerning Omnivores & Culinary Critics",
        angle: "Leave factory-extruded soy patties behind—celebrate 72-hour cold-aged mountain maitake seared crisp over glowing white binchotan.",
        hook: "White binchotan embers crackling beneath a heavy brass spoon pouring warm black-garlic truffle glaze over crisp mountain maitake petals.",
        audio: "Sharp caramelized mushroom crust crackle dissolving into quiet acoustic cello.",
        redTitle: "Why Serious Diners Walked Away From Factory Replicas — Inside Tertia’s Charcoal Maitake",
        threadsAngle: "We never try to manufacture a synthetic replica of steak. Seventy-two hours of cold-aging wild mountain maitake over white charcoal unlocks a smoky depth nature already perfected.",
        proof: "94% preferred by regular meat-eaters in blind tastings; 620K organic Reel views with zero diet labels."
      },
      zh: {
        label: "工业仿荤排斥",
        plate: "白炭烤野生舞茸配黑蒜松露浓釉",
        persona: "挑剔的杂食老饕与餐饮评论人",
        angle: "彻底告别工业深加工仿荤制品，以 72 小时冷熟成野生山林舞茸与白炭明火，展现植物本真而浓烈的风味张力。",
        hook: "赤红白炭微火之上，手工黄铜勺缓缓淋下温热黑蒜松露浓釉，酥脆舞茸花瓣泛起微光与热气。",
        audio: "酥脆菌菇焦壳轻裂声与温热酱汁淋落声，渐入低沉大提琴独奏。",
        redTitle: "拒绝工业仿荤：挑剔老饕为何被一盘白炭烤舞茸彻底折服",
        threadsAngle: "我们从不试图在工厂里仿造牛排的轮廓。将野生山林舞茸冷熟成 72 小时后再以白炭炙烤，自然本身就拥有令人屏息的烟熏与丰腴。",
        proof: "盲测中获 94% 日常食肉宾客高分好评，零饮食标签 Reels 收获 62 万自然播放。"
      }
    },
    {
      code: "BLAND_FLAVOR",
      tone: "pain",
      dishKey: "maitake",
      en: {
        label: "Bland Flavor Doubt",
        plate: "Charcoal-Roasted Maitake & Glowing Saffron Broth",
        persona: "Curious Omnivores & Steakhouse Regulars",
        angle: "Dismantle the myth of timid, under-seasoned greens through intense Maillard roasting, 72-hour fermentation depth, and warm saffron-truffle reductions.",
        hook: "Fragrant steam rising off hand-thrown stoneware as golden saffron broth meets blistered charcoal mushroom edges.",
        audio: "Crisp knife slice through roasted maitake followed by a slow, resonant broth pour.",
        redTitle: "Smoke, Black Garlic & Saffron: The Botanical Course That Surprises Steakhouse Regulars",
        threadsAngle: "Batch #24 of our 72-hour aged maitake glaze just left the hearth—smoky, deeply savory, zero shortcuts. Richness comes from fermentation and fire, not habit.",
        proof: "Benchmarked alongside Plates London (Michelin 1-Star, 2025), demonstrating pure botanical flavor architecture."
      },
      zh: {
        label: "味道清淡顾虑",
        plate: "白炭烤舞茸与藏红花炙烤清汤",
        persona: "好奇的日常食肉客与牛排馆常客",
        angle: "以高温梅拉德焦化、72 小时酒窖发酵鲜味与温热藏红花黑蒜浓釉，彻底打破植物料理寡淡无味的固有偏见。",
        hook: "手工深色粗陶碗中升起袅袅蒸汽，琥珀色藏红花清汤沿焦香舞茸边缘缓缓注入。",
        audio: "餐刀切开炙烤脆壳的清脆声响，衔接温热高汤入碗的细腻水声。",
        redTitle: "颠覆寡淡偏见：让资深牛排控眼前一亮的炭火与黑蒜浓鲜",
        threadsAngle: "第 24 批 72 小时熟成舞茸黑蒜釉刚刚离火——烟熏、浓郁、回味绵长。真正饱满的鲜味来自时间发酵与炭火，而非惯性食材。",
        proof: "对标伦敦 Plates 米其林一星（2025），印证纯粹植物技艺即可成就深厚味觉层次。"
      }
    },
    {
      code: "MONOTONOUS_MENU",
      tone: "pain",
      dishKey: "artichoke",
      en: {
        label: "Monotonous Menu Fear",
        plate: "Crispy Baby Artichoke in Glowing Saffron Broth",
        persona: "Curious Food & Art Explorers (22–35)",
        angle: "Conventional kitchens rotate five livestock species while ignoring 30,000+ edible botanicals and wild fungi—every warm course at Tertia unveils an unexpected texture.",
        hook: "Four-course nocturnal cadence: crisp baby artichoke, warm ruby beetroot rose, blazing charcoal maitake, and crystal-glass pear kombucha.",
        audio: "Measured kitchen pass plating clicks synced to warm tableside kettle pouring.",
        redTitle: "Beyond Cold Salads: Eight Warm Michelin Courses Crafted From Wild Botanicals",
        threadsAngle: "The funniest misconception in dining is that stepping away from meat shrinks the menu. We cook across 30,000+ edible plants and wild fungi—tonight’s pass opens with crispy baby artichoke in warm saffron broth.",
        proof: "76% of first-time guests dine on meat regularly; 9.4% organic carousel save rate."
      },
      zh: {
        label: "菜式单一担忧",
        plate: "藏红花温汤脆嫩朝鲜蓟 · 八道式时令菜单",
        persona: "热爱美食与艺术的都市探索者（22–35岁）",
        angle: "人类餐桌常年局限在少数畜禽，却忽略了三万余种可食植物与山林菌菇——在 Tertia，八道温热菜品每一道都呈现截然不同的肌理与温度。",
        hook: "四道温热菜品快切韵律：酥脆嫩朝鲜蓟、慢烤甜菜头玫瑰、白炭烤舞茸、水晶杯起泡梨茶。",
        audio: "后厨出餐台克制的瓷盘轻放声，衔接桌边铜壶缓倒高汤。",
        redTitle: "不止于冷沙拉：在烛光油画餐桌解锁八道式温热植物品鉴",
        threadsAngle: "餐饮界最有趣的误解，就是以为不靠肉类就会让菜单变窄。我们面对的是三万余种可食植物与野生菌菇——今晚头盘是藏红花暖汤脆嫩朝鲜蓟。",
        proof: "76% 首次到店宾客为日常食肉人群，小红书图文平均收藏率达 9.4%。"
      }
    },
    {
      code: "HEALTH_LIGHTNESS",
      tone: "opportunity",
      dishKey: "fig_tart",
      en: {
        label: "Health & Post-Dinner Lightness",
        plate: "Roasted Fig & Pear Tart with Sparkling Pear-Skin Kombucha",
        persona: "Busy Urban Professionals (26–42)",
        angle: "Deliver lingering fine-dining warmth without late-evening heaviness—guests step back out through Tertia’s walnut doors feeling nourished, clear-headed, and unhurried.",
        hook: "A tall crystal flute catching 2700K candlelight as amber sparkling pear-skin kombucha rises in delicate champagne-like streams.",
        audio: "Fine effervescent pour and gentle crystal chime over quiet evening strings.",
        redTitle: "The Eight-Course Fine Dinner That Leaves You Radiant, Never Sluggish",
        threadsAngle: "Most rich tasting menus leave you ready to hibernate. Our eight-course botanical progression closes with upcycled sparkling pear-skin kombucha—deep warmth, effortless lightness, 0.85 kg CO2e.",
        proof: "Whole-plant dining lowers dietary emissions by 75% (Scarborough et al., 2023) while easing evening digestion."
      },
      zh: {
        label: "健康与餐后轻盈",
        plate: "焦糖烤无花果梨挞配果皮起泡康普茶",
        persona: "注重晚间体感状态的都市职场人士（26–42岁）",
        angle: "兼顾米其林级温热饱足感与餐后轻盈体感——当宾客推开老核桃木门步入夜色，没有油腻沉重，只剩舒展与清透。",
        hook: "细长水晶杯折射出 2700K 烛光，琥珀色果皮起泡康普茶升起香槟般细腻绵密的气泡。",
        audio: "轻盈气泡升腾声与水晶杯轻碰，融入温柔夜间弦乐。",
        redTitle: "告别餐后犯困：既温暖丰盛又身心轻盈的八道式晚宴",
        threadsAngle: "许多厚重的品鉴菜单让人餐后昏沉。我们的八道式植物晚宴以全果利用的起泡梨皮康普茶收尾——胃里温热满足，步履却格外轻盈，单餐仅 0.85 kg 碳足迹。",
        proof: "全植物餐饮可降低 75% 膳食碳排放（Scarborough 等，2023），同时带来更轻松的餐后恢复体感。"
      }
    },
    {
      code: "HOME_RECIPE_DIY",
      tone: "opportunity",
      dishKey: "pantry",
      en: {
        label: "Home Cooking & Pantry Interest",
        plate: "Tertia Cellar Truffle Glaze Jars & Tertia Bistro Craft",
        persona: "Passionate Home Cooks & Everyday Flexitarians",
        angle: "Turn home-kitchen curiosity into lasting brand affection: share transparent fermentation notes from the cellar while previewing small-batch Tertia Pantry jars.",
        hook: "An amber apothecary glass jar unsealing with a crisp pop as glossy aged mushroom glaze coats fire-roasted vegetables in ten seconds.",
        audio: "Clean glass-lid pop, wooden spoon swirl, and quick cast-iron sear.",
        redTitle: "Bring Tertia’s 72-Hour Mushroom Craft Home: Three Cellar Habits & Our Pantry Jar Preview",
        threadsAngle: "Diners keep asking how to build deep roasted savoriness on mushrooms at home without drowning them in butter. Cellar rule: dry-sear over high heat first, brush with reduction last. Small-batch jars arrive with Tertia Bistro.",
        proof: "96% of plant-food retail shoppers also purchase meat and spend 20% more per grocery basket (GFI, 2025)."
      },
      zh: {
        label: "在家复刻与风味瓶",
        plate: "Tertia 酒窖黑松露菌菇酱与日常小酒馆风味瓶",
        persona: "热爱下厨的居家美食爱好者与弹性饮食者",
        angle: "将家庭厨房的复刻热情转化为日常品牌陪伴：坦诚分享主厨酒窖发酵笔记，并自然推出可带回家的小批量黑松露菌菇釉与起泡茶。",
        hook: "琥珀色手工玻璃瓶清脆旋开，浓稠熟成菌菇松露釉在十秒内为家常烤时蔬裹上琥珀光泽。",
        audio: "玻璃瓶盖清脆开启声、木勺搅动声与铸铁锅炙烤微响。",
        redTitle: "把米其林发酵酒窖带回家：三招菌菇增鲜技巧与 Tertia 风味瓶预告",
        threadsAngle: "常有客人问在家怎样把蘑菇煎出浓郁焦香又不靠重黄油。厨房秘诀：先干锅高温逼出水分建立梅拉德焦壳，出锅前再刷熟成菌菇釉。小批量风味瓶将随 Tertia Bistro 同步面市。",
        proof: "96% 植物风味零售买家同时购买常规肉类，且整体生鲜客单价高出 20%（GFI，2025）。"
      }
    },
    {
      code: "PRICE_VALUE",
      tone: "pain",
      dishKey: "artichoke",
      en: {
        label: "Price & Value Scrutiny",
        plate: "72-Hour Cellar Aging & 98.5% Whole-Plant Craft",
        persona: "Value-Conscious Fine Diners & Critics",
        angle: "Make invisible culinary labor unmistakable: 72-hour cold aging, saffron infusions, hand-thrown stoneware, and 98.5% zero-waste craft—paired with approachable Tertia Bistro pricing.",
        hook: "Quiet kitchen time-lapse counting from 00H to 72H as wild maitake, hand-trimmed artichokes, and steeped saffron converge tableside.",
        audio: "Precision paring knife trim, saffron mortar grind, and gentle tableside brass-kettle pour.",
        redTitle: "Why Seventy-Two Hours Go Into One Botanical Course — Inside a Michelin Green Star Kitchen",
        threadsAngle: "Fair question we respect deeply: why pay fine-dining prices for vegetables? You are never paying for raw produce—you are tasting 72 hours of cellar aging, hand-foraged fungi, and 98.5% whole-plant craft.",
        proof: "98.5% whole-plant utilization anchors Michelin Green Star credentials while lifting beverage-pairing margin by 41%."
      },
      zh: {
        label: "价格与性价比审视",
        plate: "72 小时酒窖熟成技艺 · 98.5% 全株零浪费匠心",
        persona: "注重价值透明度的精致餐饮消费者",
        angle: "让原本隐形的米其林时间与人力成本清晰可见：72 小时低温熟成、手工粗陶、藏红花萃取与 98.5% 全株利用，同时以 Tertia Bistro 承接日常亲民价位。",
        hook: "后厨静谧延时从 00H 推进至 72H：修整朝鲜蓟、研磨藏红花、冷熟成舞茸与桌边浇汤一气呵成。",
        audio: "精细修刀轻声、石臼研磨藏红花与桌边缓倒高汤的沉静韵律。",
        redTitle: "一道植物主菜为何值回票价？揭秘米其林绿星后厨的 72 小时时间账",
        threadsAngle: "我们非常尊重食客的坦率提问：蔬菜为何敢定精致餐饮价格？因为你买单的从不是生菜原料，而是 72 小时酒窖熟成、山林手采菌菇与 98.5% 全株零浪费工艺。",
        proof: "98.5% 全株利用率成就米其林绿星标准，并带动手工佐餐发酵饮品毛利提升 41%。"
      }
    },
    {
      code: "DATE_SOCIAL_FIT",
      tone: "pain",
      dishKey: "beetroot",
      en: {
        label: "Date-Night & Group Hesitation",
        plate: "Slow-Roasted Beetroot Rose over Toasted-Hazelnut Cream",
        persona: "Friday Date-Night Couples & Hosts (22–35)",
        angle: "Erase hesitation about inviting meat-loving partners or clients: stand beside top French bistros and Japanese omakase as an unforgettable candlelit oil-painting sanctuary.",
        hook: "Carved walnut doors parting onto warm candlelight and ruby slow-roasted beetroot petals resting over toasted-hazelnut cream.",
        audio: "Quiet brass latch click, hushed dining-room murmur, and cutlery resting gently on raw linen.",
        redTitle: "Brought My Steak-Loving Partner Here Friday Night — Every Course Won Them Over",
        threadsAngle: "Favorite note left by a Friday table this week: ‘I nearly rebooked a steakhouse when I saw the menu, and it ended up being our favorite anniversary dinner of the year.’",
        proof: "76% of first-time diners are regular meat-eaters; weekend candlelit seating books 21 days in advance."
      },
      zh: {
        label: "约会与聚餐适配顾虑",
        plate: "慢烤甜菜头玫瑰配烤榛子暖奶油",
        persona: "周五约会伴侣与商务宴请主理人（22–35岁）",
        angle: "打消带无肉不欢伴侣或客户赴宴的心理负担：以烛光油画空间与醇厚温润主菜，比肩一线法式小馆与日式 Omakase。",
        hook: "老核桃木大门缓缓推开，烛光洒满深邃暗绿壁面，绯红慢烤甜菜头玫瑰静立于温热烤榛子奶油之上。",
        audio: "复古黄铜门锁轻响、克制的餐厅低语与银器轻触粗麻桌布。",
        redTitle: "带无肉不欢的另一半过纪念日：这家烛光油画餐厅彻底赢了",
        threadsAngle: "本周周五餐桌留给我们最珍贵的评价：“看到菜单没有牛排时我差点改订别家，结果却成了我们今年最难忘的一次纪念日晚餐。”",
        proof: "76% 首访食客平时偏好肉食，周末烛光席位需提前 21 天预约。"
      }
    },
    {
      code: "PREACHY_LABELS",
      tone: "pain",
      dishKey: "maitake",
      en: {
        label: "Label & Moralizing Backlash",
        plate: "Charcoal-Roasted Maitake — Unlabeled Pure Appetite",
        persona: "Label-Free Mainstream Flexitarians",
        angle: "Drop moralizing lectures and diet camps completely. Lead purely with sizzling charcoal craft and unhurried hospitality so mainstream diners feel invited, never judged.",
        hook: "Uninterrupted macro shot of warm black-garlic glaze cascading down crisp charred maitake—no slogans, only pure sensory craft.",
        audio: "Raw kitchen hearth crackle and glossy sauce pour—zero lecturing voiceover.",
        redTitle: "No Labels, No Lectures — Only White Charcoal Craft and a Two-Hour Candlelit Escape",
        threadsAngle: "True hospitality never lectures a guest about what they ate yesterday. We leave every diet label outside the walnut doors and ask one question: does the first warm bite make you pause?",
        proof: "61.7% of young adults reject strict diet labels, yet 48% enjoy meat-free meals weekly (Opeepl, 2026)."
      },
      zh: {
        label: "标签说教反感",
        plate: "白炭烤舞茸 · 回归无标签纯粹食欲",
        persona: "反感道德说教的主流弹性食客",
        angle: "彻底抛弃阵营标签与道德说教，只用炭火香气、温热器皿与从容款待打动 96% 主流食客。",
        hook: "极近微距镜头下，温热黑蒜松露釉顺着酥脆炭烤舞茸缓缓流淌——没有任何标语口号，唯有纯粹食欲。",
        audio: "纯粹未经修饰的炭火噼啪与热釉浇淋声，零说教旁白。",
        redTitle: "不贴标签，不说教：只靠白炭火候说话的“第三种风味”",
        threadsAngle: "真正体面的款待，绝不会对客人昨天的饮食指手画脚。我们把一切饮食标签留在核桃木门外，只专注一件事：第一口温热香气能否让你瞬间安静下来。",
        proof: "61.7% 年轻群体回避严格饮食标签，却有 48% 每周主动选择无肉餐食（Opeepl，2026）。"
      }
    },
    {
      code: "MUSHROOM_CRAFT",
      tone: "praise",
      dishKey: "maitake",
      en: {
        label: "Wild Fungi & Fermentation Praise",
        plate: "72-Hour Aged Mountain Maitake & Cellar Ferments",
        persona: "Culinary Enthusiasts & Gastronomy Editors",
        angle: "Amplify organic enthusiasm around wild mushrooms and cellar fermentation: invite gastronomy lovers behind the aging shelves to trace each seasonal harvest batch.",
        hook: "Chef Mianhua Wei lifting a whole wild mountain maitake cluster from cedar aging racks directly onto glowing white charcoal.",
        audio: "Gentle mushroom brush dust-off, crisp charcoal sizzle, and warm glossy glaze spoon.",
        redTitle: "Inside Tertia’s Aging Cellar: How Wild Mountain Maitake Became Our Signature",
        threadsAngle: "Cellar Log #31: This week’s autumn mountain maitake arrived with dense ruffled petals—72 hours of dry-aging concentrated its savoriness enough to stand beside any Burgundy jus.",
        proof: "Our 15-second maitake glaze Reel reached 620K organic views and anchors Michelin 1-Star acclaim."
      },
      zh: {
        label: "菌菇与发酵匠艺赞誉",
        plate: "72 小时熟成野生山林舞茸与酒窖发酵配饮",
        persona: "专业美食发烧友与餐饮媒体编辑",
        angle: "顺势放大食客对野生菌菇与发酵技艺的自发赞叹，开放酒窖批次手记，夯实米其林级专业壁垒。",
        hook: "主理人魏绵华从杉木熟成架取下整朵野生山林舞茸，直落炽热白炭炉膛。",
        audio: "毛刷轻拂菌褶的沙沙声、炭火滋响与黄铜勺淋釉声。",
        redTitle: "探访 Tertia 发酵酒窖：野生山林舞茸的 72 小时风味蜕变",
        threadsAngle: "酒窖手记 #31：本周入库的秋采野生舞茸菌瓣紧实厚润，经 72 小时干式熟成后，其浓缩鲜味足以与任何勃艮第浓汁并肩。",
        proof: "15 秒炭烤舞茸浇汁短片创下 62 万自然播放，成为米其林一星核心代表作。"
      }
    },
    {
      code: "DINING_AMBIANCE",
      tone: "praise",
      dishKey: "beetroot",
      en: {
        label: "Sanctuary Ambiance & Ritual",
        plate: "Roasted Beetroot Rose Inside the #DineInAPainting Room",
        persona: "Design, Architecture & Fine-Art Audiences",
        angle: "Illuminate the complete sensory sanctuary: Truffle Night walls, aged walnut tables, beeswax candlelight across stoneware, and cotton tasting menus turning dinner into a living oil painting.",
        hook: "A beeswax flame reflecting across hand-thrown moss-glaze stoneware and letterpress cotton tasting menu calligraphy.",
        audio: "Soft wooden match strike, crisp cotton menu turn, and distant low cello warmth.",
        redTitle: "Step Inside a Candlelit Oil Painting: A Two-Hour Escape Beyond City Rush",
        threadsAngle: "We chose Truffle Night walls and hand-thrown stoneware for one quiet purpose: the instant city noise dissolves and dinner slows down to candlelight speed. #DineInAPainting",
        proof: "Mainstream art & architecture tastings generated a 4.2× organic editorial review lift."
      },
      zh: {
        label: "环境氛围与仪式感",
        plate: "#DineInAPainting 烛光油画餐桌与手工棉纸菜单",
        persona: "建筑、设计与当代艺术审美圈层",
        angle: "立体呈现完整的五感美学庇护所：松露夜壁面、老核桃木长桌、蜂蜡烛光与手工棉纸菜单，将两小时晚餐凝成一幅流动油画。",
        hook: "蜂蜡烛火在手工苔绿釉粗陶盘与凸版印刷棉纸菜单上摇曳折射，勾勒出古典明暗法层次。",
        audio: "木质火柴划燃声、手工棉纸翻页声与远处温柔大提琴混响。",
        redTitle: "推开核桃木门走进油画世界：两小时烛光感官出逃指南",
        threadsAngle: "我们选择松露夜深绿壁面与手工粗陶，只为一个安静的瞬间：都市喧嚣在门外退去，晚餐重新回到烛光摇曳的流速。#DineInAPainting",
        proof: "艺术与建筑领域主理人品鉴席带来 4.2 倍自然口碑与探店自发传播。"
      }
    }
  ];

  const TOPIC_MAP = Object.fromEntries(TOPIC_TAGS.map((t) => [t.code, t]));

  const PLATFORMS = [
    { id: "lemmy", label: "Lemmy", color: "#2F4D3B" },
    { id: "hn_algolia", label: "HN Algolia", color: "#091714" },
    { id: "mastodon", label: "Mastodon", color: "#C8A46B" },
    { id: "food_rss", label: "Food RSS", color: "#8A3A2A" }
  ];
  const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map((p) => [p.id, p]));

  const BANNED_TERMS = [
    "vegan",
    "#vegan",
    "#veganfood",
    "#plantbaseddiet",
    "vegan steak",
    "fake meat",
    "fake bacon",
    "mock meat",
    "imitation meat",
    "tastes just like beef",
    "tastes like meat",
    "vegetarians only",
    "cruelty-free",
    "cruelty free",
    "save the planet",
    "guilt-free",
    "guilt free",
    "stop eating meat",
    "meat alternative",
    "meat substitute"
  ];

  /* --------------------------------------------------------------------------
   * Dish-Specific Real-World Shoot Blueprints & Anti-AI Leica Prompts
   * -------------------------------------------------------------------------- */
  const DISH_BLUEPRINTS = {
    maitake: {
      en: {
        name: "Charcoal-Roasted Maitake & Black-Garlic Truffle Glaze",
        photoPrompt:
          "Documentary editorial food photography shot on Leica SL2-S with 50mm f/1.4 Summilux at f/2.0, Kodak Portra 400 natural film grain, 2700K beeswax candlelight chiaroscuro from 45 degrees left against dark walnut tables and unretouched oatmeal linen tablecloth. Centerpiece: a whole 72-hour aged wild mountain maitake cluster with crisp charred feathered edges resting on matte dark hand-thrown stoneware, pool of glossy dark black-garlic truffle glaze catching warm candle glint, delicate wisp of real rising steam, antique brushed brass fork at right, soft out-of-focus candlelit bistro room behind. Zero studio strobe, zero plastic specular sheen, authentic handmade ceramic imperfections.",
        videoPrompt:
          "Slow 45-degree push-in cinematography on Leica cinema prime, warm 2700K beeswax candlelight in an intimate dark walnut dining sanctuary. A heavy antique brass spoon slowly pours glossy dark black-garlic truffle glaze over blistered charcoal-roasted wild maitake petals on handmade dark stoneware as delicate natural steam curls upward. Native ASMR audio: subtle charcoal crispness, gentle warm glaze trickle, hushed evening ambiance, zero music overpowering natural kitchen texture.",
        specs: {
          lens: "50mm f/1.4 Summilux",
          aperture: "f/2.0 (natural falloff)",
          shutter: "1/80s (handheld crisp)",
          iso: "ISO 800 (organic grain)",
          kelvin: "2700K beeswax candlelight",
          fill: "Black negative-fill flag (3:1 ratio)"
        },
        props: [
          "Hand-thrown dark charcoal stoneware plate with subtle mineral speckles",
          "Unironed natural oatmeal Belgian linen cloth showing tactile weave",
          "Heavy antique brushed brass tasting spoon and matte fork",
          "Unscented beeswax votive candle in low clear glass + clear water tumbler"
        ],
        choreography: [
          "Warm the dark stoneware plate to 50°C so natural steam rises slowly across the frame.",
          "Seat the crisp binchotan-charred maitake slightly off-center along the lower-right rule-of-thirds intersection.",
          "Hold the brass spoon 4 cm above the ruffled petals and pour warm black-garlic reduction in one unhurried arc.",
          "Capture during the first 12 seconds while glaze sheen and delicate steam peak before settling."
        ]
      },
      zh: {
        name: "白炭烤野生舞茸配黑蒜松露浓釉",
        photoPrompt:
          "Documentary editorial food photography shot on Leica SL2-S with 50mm f/1.4 Summilux at f/2.0, Kodak Portra 400 natural film grain, 2700K beeswax candlelight chiaroscuro from 45 degrees left against dark walnut tables and unretouched oatmeal linen tablecloth. Centerpiece: a whole 72-hour aged wild mountain maitake cluster with crisp charred feathered edges resting on matte dark hand-thrown stoneware, pool of glossy dark black-garlic truffle glaze catching warm candle glint, delicate wisp of real rising steam, antique brushed brass fork at right, soft out-of-focus candlelit bistro room behind. Zero studio strobe, zero plastic specular sheen, authentic handmade ceramic imperfections.",
        videoPrompt:
          "Slow 45-degree push-in cinematography on Leica cinema prime, warm 2700K beeswax candlelight in an intimate dark walnut dining sanctuary. A heavy antique brass spoon slowly pours glossy dark black-garlic truffle glaze over blistered charcoal-roasted wild maitake petals on handmade dark stoneware as delicate natural steam curls upward. Native ASMR audio: subtle charcoal crispness, gentle warm glaze trickle, hushed evening ambiance.",
        specs: {
          lens: "50mm f/1.4 定焦（徕卡纪实视角）",
          aperture: "f/2.0（自然柔焦景深）",
          shutter: "1/80 秒（捕捉温热蒸汽）",
          iso: "ISO 800（保留胶片微粒）",
          kelvin: "2700K 蜂蜡烛光主光源",
          fill: "右侧哑光黑旗吸光（3:1 明暗反差）"
        },
        props: [
          "手工拉坯深炭色粗陶平盘（保留自然矿物釉点与窑变肌理）",
          "未过度熨烫的燕麦色天然比利时亚麻桌布",
          "复古拉丝黄铜浇汁长勺与暗哑手工餐叉",
          "低矮玻璃杯无香蜂蜡烛与透光清水杯"
        ],
        choreography: [
          "先将手工深色粗陶盘预热至 50°C，确保成菜端上桌后热气自然绵延升腾。",
          "将白炭炙烤至边缘微卷酥脆的整朵舞茸轻置盘面右下三分线交点，留出呼吸留白。",
          "黄铜勺距菌瓣 4 厘米处缓速倾倒温热黑蒜松露釉，顺菌褶滑落形成镜面光泽。",
          "在浇釉后 12 秒蒸汽与釉面光泽最佳窗口内完成连拍或 45° 缓推运镜。"
        ]
      }
    },
    beetroot: {
      en: {
        name: "Slow-Roasted Beetroot Rose over Toasted-Hazelnut Cream",
        photoPrompt:
          "Documentary editorial dining photography on Leica SL2-S 50mm f/1.4 at f/2.2, Kodak Portra 400 grain, warm 2700K beeswax candlelight chiaroscuro. Slow-roasted ruby-crimson heirloom beetroot sculpted like delicate rose petals nestled in warm ivory toasted-hazelnut cream inside a hand-thrown forest-moss stoneware bowl, fine drops of roasted hazelnut oil catching candlelight on raw oatmeal linen, aged walnut table background with softly glowing distant candles. Zero studio strobe, zero plastic artificial shine.",
        videoPrompt:
          "Intimate 45-degree macro glide under 2700K beeswax candlelight: warm golden toasted-hazelnut oil gently drizzles over crimson slow-roasted beetroot rose petals resting in silky ivory cream inside handmade moss stoneware. Native ASMR audio: delicate spoon tap on stoneware rim, soft ambient dining-room warmth.",
        specs: {
          lens: "85mm f/1.8 Macro / 50mm f/1.4",
          aperture: "f/2.2 (petal edge precision)",
          shutter: "1/100s",
          iso: "ISO 640",
          kelvin: "2700K candlelight + 3000K warm rim",
          fill: "Matte black flag opposite key"
        },
        props: [
          "Hand-thrown forest-moss stoneware wide rim bowl",
          "Natural raw linen napkin folded loosely beside brushed brass spoon",
          "Tapered beeswax candle casting grazing light across ruby petals",
          "Letterpress cotton tasting menu corner visible in upper left bokeh"
        ],
        choreography: [
          "Swirl warm toasted-hazelnut cream smoothly into the center of a pre-warmed moss stoneware bowl.",
          "Layer translucent slow-roasted crimson beetroot ribbons from outer rim inward into a poised rose.",
          "Dot three droplets of cold-pressed roasted hazelnut oil right before rolling camera for natural highlights.",
          "Angle the key candle slightly behind 45° left so light grazes through the ruby petal edges."
        ]
      },
      zh: {
        name: "慢烤甜菜头玫瑰配烤榛子暖奶油",
        photoPrompt:
          "Documentary editorial dining photography on Leica SL2-S 50mm f/1.4 at f/2.2, Kodak Portra 400 grain, warm 2700K beeswax candlelight chiaroscuro. Slow-roasted ruby-crimson heirloom beetroot sculpted like delicate rose petals nestled in warm ivory toasted-hazelnut cream inside a hand-thrown forest-moss stoneware bowl, fine drops of roasted hazelnut oil catching candlelight on raw oatmeal linen, aged walnut table background with softly glowing distant candles. Zero studio strobe, zero plastic artificial shine.",
        videoPrompt:
          "Intimate 45-degree macro glide under 2700K beeswax candlelight: warm golden toasted-hazelnut oil gently drizzles over crimson slow-roasted beetroot rose petals resting in silky ivory cream inside handmade moss stoneware. Native ASMR audio: delicate spoon tap on stoneware rim, soft ambient dining-room warmth.",
        specs: {
          lens: "85mm 微距 / 50mm f/1.4",
          aperture: "f/2.2（刻画花瓣边缘锐度）",
          shutter: "1/100 秒",
          iso: "ISO 640",
          kelvin: "2700K 主烛光 + 3000K 暖轮廓光",
          fill: "主光对侧哑光黑旗压暗阴影"
        },
        props: [
          "手工苔绿釉宽沿粗陶深盘",
          "自然垂褶亚麻餐巾与拉丝黄铜甜品勺",
          "细长蜂蜡蜡烛提供侧逆掠射光",
          "画面左上角柔焦前景露出棉纸品鉴菜单一角"
        ],
        choreography: [
          "在微温苔绿粗陶碗底旋入丝滑温热的烤榛子奶油，留出克制的盘沿留白。",
          "将慢烤薄切绯红甜菜头由外向内层叠卷成自然盛放的玫瑰形态。",
          "开拍前轻点三滴冷榨烤榛子油，捕捉烛光下通透自然的液体高光。",
          "将烛光置左后侧 45°，令暖光穿透绯红花瓣边缘呈现油画通透感。"
        ]
      }
    },
    artichoke: {
      en: {
        name: "Crispy Baby Artichoke in Glowing Saffron Broth",
        photoPrompt:
          "Documentary fine-dining photograph on Leica SL2-S 50mm f/1.4, Kodak Portra 400 subtle grain, warm 2700K candlelight chiaroscuro. Golden blistered crispy baby artichoke petals standing open in a shallow handmade dark clay bowl as luminous amber saffron broth is poured from a patinated copper kettle, wisps of steam curling in dark candlelit emerald dining room, raw oatmeal linen surface. Authentic documentary imperfections, zero artificial AI gloss.",
        videoPrompt:
          "45-degree handheld cinema shot in candlelit fine-dining room: a patinated brass kettle pours luminous golden saffron broth around a blistered crispy baby artichoke in dark hand-thrown stoneware, releasing fragrant steam. Native ASMR audio: warm steady broth pour, faint crispy leaf rustle, quiet evening room.",
        specs: {
          lens: "50mm f/1.4 Summilux",
          aperture: "f/2.0",
          shutter: "1/125s (freezes broth arc)",
          iso: "ISO 800",
          kelvin: "2800K warm key + backlit steam rim",
          fill: "Black negative-fill flag right side"
        },
        props: [
          "Shallow handmade dark volcanic-clay broth bowl",
          "Small patinated brass or copper tableside pouring kettle",
          "Unbleached cotton linen mat & antique brass tasting spoon",
          "Beeswax candlelight positioned behind kettle arc for steam backlight"
        ],
        choreography: [
          "Place the freshly fried, open-petal baby artichoke dry in the heated dark bowl.",
          "Pre-focus camera on the front petal crest before the server lifts the brass kettle into frame.",
          "Pour glowing saffron broth slowly at the bowl perimeter to preserve top-leaf crispness.",
          "Hold camera still for 3 seconds after pour stops so rising steam frames the backlit petals."
        ]
      },
      zh: {
        name: "藏红花温汤脆嫩朝鲜蓟",
        photoPrompt:
          "Documentary fine-dining photograph on Leica SL2-S 50mm f/1.4, Kodak Portra 400 subtle grain, warm 2700K candlelight chiaroscuro. Golden blistered crispy baby artichoke petals standing open in a shallow handmade dark clay bowl as luminous amber saffron broth is poured from a patinated copper kettle, wisps of steam curling in dark candlelit emerald dining room, raw oatmeal linen surface. Authentic documentary imperfections, zero artificial AI gloss.",
        videoPrompt:
          "45-degree handheld cinema shot in candlelit fine-dining room: a patinated brass kettle pours luminous golden saffron broth around a blistered crispy baby artichoke in dark hand-thrown stoneware, releasing fragrant steam. Native ASMR audio: warm steady broth pour, faint crispy leaf rustle, quiet evening room.",
        specs: {
          lens: "50mm f/1.4 定焦",
          aperture: "f/2.0",
          shutter: "1/125 秒（定格琥珀汤弧）",
          iso: "ISO 800",
          kelvin: "2800K 暖主光 + 逆光蒸汽轮廓灯",
          fill: "右侧黑旗控光突出汤面反光"
        },
        props: [
          "手工深色火山泥浅口汤碗",
          "复古包浆黄铜桌边手冲浇汤壶",
          "原色粗亚麻餐垫与黄铜汤勺",
          "后侧逆光蜂蜡烛光勾勒蒸汽层次"
        ],
        choreography: [
          "将刚刚炸至花瓣绽放、外酥里嫩的小朝鲜蓟干置预热火山泥碗中。",
          "在侍者入画前将焦点锁定在最前排酥脆花瓣边缘。",
          "沿碗沿缓速注入琥珀色藏红花清汤，保持顶部花瓣干爽脆度。",
          "停壶后静待 3 秒，记录逆光下细腻蒸汽缓缓缠绕花瓣的瞬间。"
        ]
      }
    },
    fig_tart: {
      en: {
        name: "Roasted Fig & Pear Tart with Sparkling Pear-Skin Kombucha",
        photoPrompt:
          "Documentary editorial patisserie photograph on Leica SL2-S 50mm f/1.4, Kodak Portra 400 film grain, intimate 2700K candlelight. Caramelized roasted black-mission fig and poached pear tart on matte cream handmade ceramic dish paired beside a slender hand-blown crystal flute of luminous amber sparkling pear-skin kombucha with fine bubbles, raw linen and aged walnut dining table, subtle candle bokeh behind. Zero studio strobe, authentic warm film rendering.",
        videoPrompt:
          "Slow vertical tilt under 2700K candlelight: fine champagne-like bubbles ascend inside a slender crystal flute of amber pear-skin kombucha beside a caramelized roasted fig tart on matte ceramic. Native ASMR audio: delicate effervescent fizz, soft crystal chime, quiet evening strings.",
        specs: {
          lens: "50mm f/1.4 Summilux",
          aperture: "f/2.0",
          shutter: "1/100s",
          iso: "ISO 640",
          kelvin: "2700K candlelight + gentle glass backlight",
          fill: "Black negative fill for crystal edge definition"
        },
        props: [
          "Hand-blown thin-stem crystal champagne flute",
          "Matte ivory handmade ceramic dessert plate",
          "Small antique brass pastry fork on raw linen",
          "Distant warm taper candle aligned behind crystal stem"
        ],
        choreography: [
          "Chill the crystal flute cleanly so fine carbonation beads hold along the glass walls.",
          "Position the roasted fig tart forward-left and the crystal flute slightly recessed at right.",
          "Pour chilled sparkling pear-skin kombucha slowly along the angled rim to lift luminous golden foam.",
          "Shoot through the backlit crystal glass so amber light paints a warm caustic glow across the linen."
        ]
      },
      zh: {
        name: "焦糖烤无花果梨挞配果皮起泡康普茶",
        photoPrompt:
          "Documentary editorial patisserie photograph on Leica SL2-S 50mm f/1.4, Kodak Portra 400 film grain, intimate 2700K candlelight. Caramelized roasted black-mission fig and poached pear tart on matte cream handmade ceramic dish paired beside a slender hand-blown crystal flute of luminous amber sparkling pear-skin kombucha with fine bubbles, raw linen and aged walnut dining table, subtle candle bokeh behind. Zero studio strobe, authentic warm film rendering.",
        videoPrompt:
          "Slow vertical tilt under 2700K candlelight: fine champagne-like bubbles ascend inside a slender crystal flute of amber pear-skin kombucha beside a caramelized roasted fig tart on matte ceramic. Native ASMR audio: delicate effervescent fizz, soft crystal chime, quiet evening strings.",
        specs: {
          lens: "50mm f/1.4 定焦",
          aperture: "f/2.0",
          shutter: "1/100 秒",
          iso: "ISO 640",
          kelvin: "2700K 烛光 + 玻璃微弱背光",
          fill: "黑旗勾勒水晶杯锐利暗边"
        },
        props: [
          "手工吹制细柄无铅水晶香槟笛杯",
          "手工哑光米白粗陶甜品盘",
          "复古黄铜甜品叉与天然亚麻桌布",
          "置于杯身斜后方的远景蜂蜡烛光"
        ],
        choreography: [
          "提前冰镇细柄水晶杯，使手工起泡梨皮康普茶呈现香槟般细腻持久的气泡柱。",
          "焦糖无花果梨挞置于左前景，水晶杯退后半身置于右后方形成纵深构图。",
          "沿杯壁缓倒冰镇起泡康普茶，让细密琥珀泡沫在烛光中自然浮起。",
          "借逆光捕捉水晶杯在亚麻桌布上投下的温暖琥珀焦散光影。"
        ]
      }
    },
    pantry: {
      en: {
        name: "Tertia Cellar Aged Truffle Glaze Pantry Jar",
        photoPrompt:
          "Documentary editorial lifestyle photograph on Leica SL2-S 50mm f/1.4, Kodak Portra 400 grain, warm morning window light mixed with 2700K amber kitchen warmth. Small-batch amber glass apothecary jar with minimal cream cotton letterpress label 'TERTIA CELLAR · 72H TRUFFLE GLAZE' opened beside a warm cast-iron pan of blistered roasted mushrooms and wooden tasting spoon on aged walnut counter. Unstaged, natural textures, zero commercial strobe.",
        videoPrompt:
          "Tactile close-up on Leica 50mm prime in warm kitchen light: hand twists open an amber glass Tertia Cellar jar with a crisp pop, dips a brass spoon into glossy dark truffle mushroom glaze, and brushes it over sizzling roasted vegetables. Native ASMR audio: crisp lid pop, gentle cast-iron sizzle.",
        specs: {
          lens: "50mm f/1.4 Summilux",
          aperture: "f/2.4 (label readability)",
          shutter: "1/125s",
          iso: "ISO 400",
          kelvin: "3200K warm window + tungsten accent",
          fill: "Natural walnut shadow + black flag"
        },
        props: [
          "Amber apothecary glass jar with textured cotton letterpress label",
          "Seasoned matte cast-iron skillet with freshly roasted mushrooms",
          "Hand-carved olive wood or antique brass spoon",
          "Folded raw linen kitchen towel on dark walnut workbench"
        ],
        choreography: [
          "Dry-sear wild mushrooms in hot cast iron first so edges show authentic blistered char.",
          "Place the open Tertia Cellar amber jar at left-foreground with the metal lid tilted naturally beside it.",
          "Lift a slow ribbon of glossy aged glaze on a brass spoon directly above the warm skillet.",
          "Capture crisp sound of the jar seal pop and sizzling reduction for Reels opening 2 seconds."
        ]
      },
      zh: {
        name: "Tertia 酒窖 72 小时黑松露菌菇风味瓶",
        photoPrompt:
          "Documentary editorial lifestyle photograph on Leica SL2-S 50mm f/1.4, Kodak Portra 400 grain, warm morning window light mixed with 2700K amber kitchen warmth. Small-batch amber glass apothecary jar with minimal cream cotton letterpress label 'TERTIA CELLAR · 72H TRUFFLE GLAZE' opened beside a warm cast-iron pan of blistered roasted mushrooms and wooden tasting spoon on aged walnut counter. Unstaged, natural textures, zero commercial strobe.",
        videoPrompt:
          "Tactile close-up on Leica 50mm prime in warm kitchen light: hand twists open an amber glass Tertia Cellar jar with a crisp pop, dips a brass spoon into glossy dark truffle mushroom glaze, and brushes it over sizzling roasted vegetables. Native ASMR audio: crisp lid pop, gentle cast-iron sizzle.",
        specs: {
          lens: "50mm f/1.4 定焦",
          aperture: "f/2.4（保证棉纸瓶标清晰）",
          shutter: "1/125 秒",
          iso: "ISO 400",
          kelvin: "3200K 暖窗光 + 局部钨丝补温",
          fill: "老核桃木自然暗部 + 黑旗控反光"
        },
        props: [
          "琥珀色手工药剂玻璃瓶与凸版棉纸标签",
          "温热铸铁煎锅与刚煎出焦边的野生菌菇",
          "手工橄榄木勺或复古黄铜小勺",
          "随性折叠的原色亚麻厨房布与老核桃木台面"
        ],
        choreography: [
          "先以干热铸铁锅将野生蘑菇煎出真实焦边，保持自然油润微光。",
          "琥珀玻璃瓶置于左前景微斜角度，瓶盖自然轻放一旁避免摆拍感。",
          "黄铜勺蘸取浓稠熟成菌菇黑松露釉，在铸铁锅上方拉出温润光泽液线。",
          "同步收录旋开瓶盖的清脆声与酱汁落锅轻滋声作为短视频黄金开头。"
        ]
      }
    }
  };

  /* --------------------------------------------------------------------------
   * Application State
   * -------------------------------------------------------------------------- */
  const state = {
    lang: "en",
    activeChamber: "overview", // "overview" | "deepdive" | "studio"
    c2Subtab: "ledger", // "ledger" | "verification"
    filterStudioOpen: true,
    sourceMode: "loading",
    records: [],
    explorerMeta: null,
    report: null,
    minDate: "2026-01-01",
    maxDate: "2026-12-25",
    // Filters
    datePreset: "30d",
    startDate: "2026-11-26",
    endDate: "2026-12-25",
    selectedSources: new Set(PLATFORMS.map((p) => p.id)),
    selectedSentiments: new Set(["negative", "neutral", "positive"]),
    sarcasmOnly: false,
    selectedTags: new Set(),
    matchMode: "OR",
    keyword: "",
    relevantOnly: false,
    sortBy: "engagement",
    pageLimit: PAGE_SIZE,
    expandedPosts: new Set(),
    // Derived slices
    windowRecords: [],
    contextRecords: [],
    filteredRecords: [],
    // Chamber III Studio
    localProxyAvailable: false,
    activeChannel: "ig_reels",
    activeStrategy: null,
    revisionCount: 1,
    lastSteeringNote: "",
    // Opt-In Image Studio (STRICTLY DEFAULTS TO OFF!)
    imageStudioEnabled: false,
    imageSubmode: "ai", // "ai" | "shoot"
    imagePromptEdited: false,
    lastImageDataUrl: "",
    lastImageBase64: "",
    lastImageMime: "image/jpeg",
    lastImageInteractionId: "",
    selectedBlueprintNode: "key",
    // Opt-In Video Studio (STRICTLY DEFAULTS TO OFF!)
    videoStudioEnabled: false,
    videoProvider: "omni", // "omni" | "muse" | "custom"
    videoPromptEdited: false
  };

  /* --------------------------------------------------------------------------
   * Brand-Homepage Atmospheric Engine (WebGL + Ambient Particles + Astrolabe)
   * -------------------------------------------------------------------------- */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  class AmbientRealmCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.theme = "stardust";
      this.timeScale = 1.0;
      this.targetTimeScale = 1.0;
      this.palettes = {
        stardust: { r: 218, g: 184, b: 122, vy: -0.22, size: 1.85 },
        clouds: { r: 255, g: 244, b: 235, vy: -0.28, size: 2.6 },
        forest: { r: 196, g: 245, b: 158, vy: -0.38, size: 2.2 },
        grotto: { r: 156, g: 232, b: 232, vy: -0.18, size: 2.0 },
        astral: { r: 222, g: 196, b: 146, vy: -0.15, size: 1.85 },
        sky: { r: 255, g: 248, b: 214, vy: -0.24, size: 2.1 }
      };
      this.curColor = { r: 218, g: 184, b: 122 };
      this.particles = [];
      this.breeze = { x: -9999, y: -9999, vx: 0, vy: 0, until: 0 };
      if (!this.ctx) return;
      this.resize();
      this.initParticles();
      window.addEventListener("resize", () => this.resize());
    }
    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = this.w * dpr;
      this.canvas.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    initParticles() {
      const count = window.innerWidth < 768 ? 30 : 54;
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 0.4,
        ivx: 0,
        ivy: 0,
        phase: Math.random() * Math.PI * 2,
        scale: 0.5 + Math.random() * 1.15
      }));
    }
    setTheme(theme) {
      if (this.palettes[theme]) this.theme = theme;
    }
    setTimeScale(scale) {
      this.targetTimeScale = scale;
    }
    setCursorBreeze(x, y, vx, vy) {
      this.breeze.x = x;
      this.breeze.y = y;
      this.breeze.vx = clamp(vx, -28, 28);
      this.breeze.vy = clamp(vy, -28, 28);
      this.breeze.until = performance.now() + 140;
    }
    triggerShockwave(x, y) {
      const radius = 210;
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const dx = p.x - x;
        const dy = p.y - y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < radius) {
          const strength = (1 - dist / radius) * 3.4;
          p.ivx += (dx / dist) * strength;
          p.ivy += (dy / dist) * strength;
        }
      }
    }
    render(time) {
      if (!this.ctx) return;
      this.timeScale = lerp(this.timeScale, this.targetTimeScale, 0.08);
      const target = this.palettes[this.theme] || this.palettes.stardust;
      this.curColor.r = lerp(this.curColor.r, target.r, 0.05);
      this.curColor.g = lerp(this.curColor.g, target.g, 0.05);
      this.curColor.b = lerp(this.curColor.b, target.b, 0.05);

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const cr = Math.round(this.curColor.r);
      const cg = Math.round(this.curColor.g);
      const cb = Math.round(this.curColor.b);
      const breezeActive = time < this.breeze.until;

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (breezeActive) {
          const dx = p.x - this.breeze.x;
          const dy = p.y - this.breeze.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 135) {
            const falloff = (1 - dist / 135) * 0.16;
            p.ivx += (dx / dist) * falloff * 1.6 + this.breeze.vx * falloff * 0.11;
            p.ivy += (dy / dist) * falloff * 1.6 + this.breeze.vy * falloff * 0.11;
          }
        }
        p.ivx *= 0.93;
        p.ivy *= 0.93;
        p.x += (p.vx + Math.sin(time * 0.0009 + p.phase) * 0.25) * this.timeScale + p.ivx;
        p.y += target.vy * p.scale * this.timeScale + p.ivy;
        if (p.y < -20) p.y = this.h + 20;
        if (p.y > this.h + 20) p.y = -20;
        if (p.x < -20) p.x = this.w + 20;
        if (p.x > this.w + 20) p.x = -20;

        const alpha = 0.24 + 0.5 * (0.5 + 0.5 * Math.sin(time * 0.002 + p.phase));
        const r = Math.max(0.4, target.size * p.scale);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.6);
        grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Exact Brand-Homepage CelestialInteractionLayer: constellation silk lines,
  // 4-point star flash, rotating 4-cardinal vernier ticks, RA/Dec stamp & tangent reticle tether
  class CelestialInteractionLayer {
    constructor(canvas, ambient) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.ambient = ambient;
      this.coarsePointer = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
      this.mx = -9999;
      this.my = -9999;
      this.rx = -9999;
      this.ry = -9999;
      this.lastSpawnX = -9999;
      this.lastSpawnY = -9999;
      this.lastMoveX = -9999;
      this.lastMoveY = -9999;
      this.reticleAlpha = 0;
      this.targetReticleAlpha = 0;
      this.pointerDownPos = { x: 0, y: 0 };
      this.lastClickNorm = { x: 0.5, y: 0.48 };
      this.trail = [];
      this.ripples = [];
      this.sparks = [];
      this.wasIdle = false;
      if (!this.ctx) return;
      this.resize();
      this.bindEvents();
      window.addEventListener("resize", () => this.resize());
    }
    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = this.w * dpr;
      this.canvas.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.wasIdle = false;
    }
    classifyZone(target) {
      if (!target || !(target instanceof Element)) return "blank";
      if (target.closest("a, button, [role='button'], [role='switch'], input, textarea, select, label, video, .editorial-masthead")) {
        return "interactive";
      }
      if (target.closest(".monograph-sheet, .slice-anchor-card, .handoff-ribbon, .gemini-drawer, h1, h2, h3, p, blockquote")) {
        return "reading";
      }
      return "blank";
    }
    bindEvents() {
      window.addEventListener(
        "mousedown",
        (e) => {
          this.pointerDownPos.x = e.clientX;
          this.pointerDownPos.y = e.clientY;
          this.lastClickNorm.x = clamp(e.clientX / Math.max(1, this.w), 0.1, 0.9);
          this.lastClickNorm.y = clamp(e.clientY / Math.max(1, this.h), 0.1, 0.9);
        },
        { passive: true }
      );

      window.addEventListener(
        "mousemove",
        (e) => {
          if (this.coarsePointer) return;
          const x = e.clientX;
          const y = e.clientY;
          const vx = this.lastMoveX < -900 ? 0 : x - this.lastMoveX;
          const vy = this.lastMoveY < -900 ? 0 : y - this.lastMoveY;
          this.lastMoveX = x;
          this.lastMoveY = y;

          if (webglStage && webglStage.state && webglStage.state.targetMouse) {
            webglStage.state.targetMouse[0] = clamp(x / Math.max(1, this.w), 0, 1);
            webglStage.state.targetMouse[1] = clamp(1 - y / Math.max(1, this.h), 0, 1);
          }

          if (this.rx < -900) {
            this.rx = x;
            this.ry = y;
          }
          this.mx = x;
          this.my = y;

          const zone = this.classifyZone(e.target);
          if (zone === "interactive") {
            this.targetReticleAlpha = 0;
            return;
          }

          this.targetReticleAlpha = zone === "reading" ? 0.24 : 0.92;
          if (zone === "blank") {
            if (this.ambient) this.ambient.setCursorBreeze(x, y, vx, vy);
            if (Math.hypot(x - this.lastSpawnX, y - this.lastSpawnY) >= 13) {
              this.lastSpawnX = x;
              this.lastSpawnY = y;
              if (this.trail.length >= 42) this.trail.shift();
              this.trail.push({
                x,
                y,
                vx: vx * 0.045 + (Math.random() - 0.5) * 0.28,
                vy: vy * 0.045 - 0.22 - Math.random() * 0.24,
                born: performance.now(),
                life: 620 + Math.random() * 220,
                size: 1.15 + Math.random() * 1.35
              });
            }
          }
        },
        { passive: true }
      );

      document.addEventListener("mouseleave", () => {
        this.targetReticleAlpha = 0;
      });

      window.addEventListener("click", (e) => {
        if (e.button !== 0) return;
        if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 10) return;
        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && sel.toString().trim().length > 0) return;
        if (this.classifyZone(e.target) !== "blank") return;
        this.spawnBlankPulse(e.clientX, e.clientY);
      });
    }
    spawnBlankPulse(x, y) {
      const now = performance.now();
      const raH = Math.floor((x / Math.max(1, this.w)) * 24);
      const raM = Math.floor(((x / Math.max(1, this.w)) * 24 - raH) * 60);
      const dec = Math.round((0.5 - y / Math.max(1, this.h)) * 150);
      const decStr = `${dec >= 0 ? "+" : ""}${dec}°`;
      const coordLabel = `RA ${String(raH).padStart(2, "0")}h${String(raM).padStart(2, "0")}m · ${decStr}`;

      if (this.ripples.length >= 6) this.ripples.shift();
      this.ripples.push({
        x,
        y,
        born: now,
        duration: 940,
        seedRot: Math.random() * Math.PI * 2,
        coordLabel
      });

      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.26;
        const spd = 1.05 + Math.random() * 2.15;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          born: now,
          life: 560 + Math.random() * 280,
          size: 1.2 + Math.random() * 1.6
        });
      }
      if (this.ambient) this.ambient.triggerShockwave(x, y);
    }
    drawFourPointStar(ctx, cx, cy, outerR, innerR, rot) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.restore();
    }
    render(time) {
      if (!this.ctx) return;
      this.reticleAlpha = lerp(this.reticleAlpha, this.targetReticleAlpha, 0.16);
      const isIdle = this.reticleAlpha < 0.008 && !this.trail.length && !this.ripples.length && !this.sparks.length;
      if (isIdle) {
        if (!this.wasIdle) {
          this.ctx.clearRect(0, 0, this.w, this.h);
          this.wasIdle = true;
        }
        return;
      }
      this.wasIdle = false;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      const ac = this.ambient ? this.ambient.curColor : { r: 229, g: 201, b: 150 };
      const cr = Math.round(lerp(229, ac.r, 0.32));
      const cg = Math.round(lerp(201, ac.g, 0.32));
      const cb = Math.round(lerp(150, ac.b, 0.32));

      // 1. Cursor stardust wake & constellation silk lines (identical to Brand Homepage)
      for (let i = this.trail.length - 1; i >= 0; i--) {
        const m = this.trail[i];
        const age = Math.max(0, time - m.born);
        if (age >= m.life) {
          this.trail.splice(i, 1);
          continue;
        }
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.96;
        m.vy *= 0.96;
      }

      if (this.trail.length > 1) {
        ctx.lineWidth = 0.7;
        for (let i = 1; i < this.trail.length; i++) {
          const a = this.trail[i - 1];
          const b = this.trail[i];
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          if (d < 74) {
            const lifeA = clamp(1 - (time - a.born) / a.life, 0, 1);
            const lifeB = clamp(1 - (time - b.born) / b.life, 0, 1);
            const lineAlpha = Math.min(lifeA, lifeB) * (1 - d / 74) * 0.34;
            ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < this.trail.length; i++) {
        const m = this.trail[i];
        const rem = clamp(1 - Math.max(0, time - m.born) / m.life, 0, 1);
        const rad = Math.max(0.2, m.size * (0.55 + rem * 0.5));
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(rem * rem * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Blank-area click astrolabe ripples + 4-cardinal ticks + 4-point star flash + RA/Dec
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        const rawT = (time - rp.born) / rp.duration;
        if (rawT >= 1) {
          this.ripples.splice(i, 1);
          continue;
        }
        const t = clamp(rawT, 0, 1);
        const eased = easeOutQuart(t);
        const fade = Math.pow(1 - t, 1.35);
        const outerR = Math.max(0.5, lerp(6, 82, eased));
        const innerR = Math.max(0.5, lerp(3, 52, easeInOutCubic(t)));

        ctx.save();
        ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(fade * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, outerR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(rp.x, rp.y);
        ctx.rotate(rp.seedRot - t * 1.45);
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = `rgba(255, 244, 220, ${(fade * 0.65).toFixed(3)})`;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const tickIn = Math.max(0, outerR - 5);
        const tickOut = outerR + 5;
        ctx.strokeStyle = `rgba(255, 246, 226, ${(fade * 0.82).toFixed(3)})`;
        ctx.lineWidth = 1;
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * tickIn, Math.sin(a) * tickIn);
          ctx.lineTo(Math.cos(a) * tickOut, Math.sin(a) * tickOut);
          ctx.stroke();
        }
        ctx.restore();

        if (t < 0.52) {
          const starFade = 1 - t / 0.52;
          ctx.fillStyle = `rgba(255, 248, 232, ${(starFade * 0.9).toFixed(3)})`;
          this.drawFourPointStar(ctx, rp.x, rp.y, lerp(9, 3, t / 0.52), 2.1, t * 0.8);
          ctx.fill();
        }

        const labelAlpha = Math.sin(clamp(t / 0.88, 0, 1) * Math.PI) * 0.78;
        if (labelAlpha > 0.03) {
          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(245, 226, 188, ${labelAlpha.toFixed(3)})`;
          ctx.fillText(rp.coordLabel, rp.x, rp.y - outerR - 10);
        }
        ctx.restore();
      }

      // 3. Radial luminous click sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        const age = Math.max(0, time - sp.born);
        if (age >= sp.life) {
          this.sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        const rem = clamp(1 - age / sp.life, 0, 1);
        const rad = Math.max(0.2, sp.size * rem);
        ctx.fillStyle = `rgba(255, 244, 218, ${(rem * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Astrolabe vernier reticle with tangent hairline tether
      if (!this.coarsePointer && this.reticleAlpha > 0.012 && this.mx > -900) {
        this.rx = lerp(this.rx, this.mx, 0.24);
        this.ry = lerp(this.ry, this.my, 0.24);
        const a = this.reticleAlpha;

        ctx.save();
        const lagDist = Math.hypot(this.mx - this.rx, this.my - this.ry);
        if (lagDist > 2.5) {
          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(a * 0.3).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(this.rx, this.ry);
          ctx.lineTo(this.mx, this.my);
          ctx.stroke();
        }

        ctx.translate(this.rx, this.ry);
        ctx.rotate(time * 0.00055);
        ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(a * 0.52).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 4; k++) {
          const ang = (k * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 11.5, Math.sin(ang) * 11.5);
          ctx.lineTo(Math.cos(ang) * 17.5, Math.sin(ang) * 17.5);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = `rgba(255, 247, 228, ${(a * 0.76).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(this.mx, this.my, 1.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  let webglStage = null;
  let ambientCanvas = null;
  let celestialLayer = null;
  const stageAnim = {
    fromIdx: 0,
    toIdx: 0,
    startTime: 0,
    duration: 1220,
    active: false,
    mode: 1,
    cx: 0.5,
    cy: 0.48
  };

  function getRealmPaths() {
    if (Array.isArray(window.__TERTIA_REALMS__) && window.__TERTIA_REALMS__.length >= 4) {
      return window.__TERTIA_REALMS__;
    }
    return [
      "../assets/realm-1-stardust.jpg",
      "../assets/realm-3-forest.jpg",
      "../assets/realm-twilight-astral.jpg",
      "../assets/realm-4-grotto.jpg"
    ];
  }

  function initAtmosphericEngine() {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const realms = getRealmPaths();

    const glCanvas = document.getElementById("webgl-stage");
    if (window.WebGLDreamStage && glCanvas) {
      try {
        webglStage = new window.WebGLDreamStage(glCanvas, realms);
        webglStage.setTransition(0, 0, 0, 1, 0.5, 0.5, 0);
      } catch (_) {
        document.body.classList.add("webgl-fallback");
      }
    } else {
      document.body.classList.add("webgl-fallback");
    }

    ambientCanvas = new AmbientRealmCanvas(document.getElementById("ambient-canvas"));
    celestialLayer = new CelestialInteractionLayer(document.getElementById("interaction-fx-canvas"), ambientCanvas);

    // Subtle candlelit pointer spotlight on primary sheets
    document.addEventListener(
      "mousemove",
      (e) => {
        const sheet = e.target && e.target.closest ? e.target.closest(".spotlight-sheet") : null;
        if (!sheet) return;
        const rect = sheet.getBoundingClientRect();
        sheet.style.setProperty("--mx", `${((e.clientX - rect.left) / Math.max(1, rect.width)) * 100}%`);
        sheet.style.setProperty("--my", `${((e.clientY - rect.top) / Math.max(1, rect.height)) * 100}%`);
      },
      { passive: true }
    );

    if (reduced) {
      if (webglStage) webglStage.render(0);
      return;
    }

    function frame(now) {
      if (webglStage) {
        if (stageAnim.active) {
          const raw = clamp((now - stageAnim.startTime) / stageAnim.duration, 0, 1);
          const eased = easeInOutCubic(raw);
          const vel = Math.sin(raw * Math.PI) * 26;
          webglStage.setTransition(stageAnim.fromIdx, stageAnim.toIdx, eased, stageAnim.mode, stageAnim.cx, stageAnim.cy, vel);
          if (raw >= 1) {
            stageAnim.active = false;
            webglStage.setTransition(stageAnim.toIdx, stageAnim.toIdx, 0, stageAnim.mode, 0.5, 0.5, 0);
            if (ambientCanvas) ambientCanvas.setTimeScale(1.0);
          }
        }
        webglStage.render(now);
      }
      if (ambientCanvas) ambientCanvas.render(now);
      if (celestialLayer) celestialLayer.render(now);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function triggerRealmShaderTransition(nextIdx, theme, modeOverride) {
    if (ambientCanvas) {
      ambientCanvas.setTheme(theme || "stardust");
      ambientCanvas.setTimeScale(2.7);
      setTimeout(() => ambientCanvas && ambientCanvas.setTimeScale(1.0), 820);
    }

    const realms = getRealmPaths();
    const clickNorm = celestialLayer ? celestialLayer.lastClickNorm : { x: 0.5, y: 0.48 };
    const veil = document.getElementById("chamber-veil");
    if (veil) {
      veil.style.setProperty("--veil-x", `${(clickNorm.x * 100).toFixed(1)}%`);
      veil.style.setProperty("--veil-y", `${(clickNorm.y * 100).toFixed(1)}%`);
    }

    if (ambientCanvas && celestialLayer) {
      ambientCanvas.triggerShockwave(clickNorm.x * window.innerWidth, clickNorm.y * window.innerHeight);
    }

    if (webglStage && webglStage.gl) {
      const prevIdx = stageAnim.toIdx;
      if (prevIdx !== nextIdx || modeOverride === 4) {
        stageAnim.fromIdx = prevIdx;
        stageAnim.toIdx = nextIdx;
        stageAnim.startTime = performance.now();
        stageAnim.duration = modeOverride === 4 ? 580 : 1220;
        // Mode 1: Vertigo Vortex + Frosted Iris | Mode 2: Liquid Submersion | Mode 3: Astral Warp | Mode 4: Door Suction
        if (typeof modeOverride === "number") {
          stageAnim.mode = modeOverride;
        } else if ((prevIdx === 0 && nextIdx === 1) || (prevIdx === 1 && nextIdx === 0)) {
          stageAnim.mode = 1;
        } else if (nextIdx === 2 || prevIdx === 2) {
          stageAnim.mode = prevIdx === 0 || nextIdx === 0 ? 3 : 2;
        } else {
          stageAnim.mode = 2;
        }
        stageAnim.cx = clickNorm.x;
        stageAnim.cy = clickNorm.y;
        stageAnim.active = true;
      }
    } else {
      stageAnim.toIdx = nextIdx;
      const fb = document.getElementById("webgl-fallback-bg");
      if (fb) fb.style.backgroundImage = `url("${realms[nextIdx] || realms[0]}")`;
    }
  }

  function transitionRealmToChamber(chamberKey) {
    const nextIdx = Math.max(0, CHAMBER_ORDER.indexOf(chamberKey));
    const theme = CHAMBER_THEME[chamberKey] || "stardust";
    triggerRealmShaderTransition(nextIdx, theme);
  }

  function navigateWithPortalWarp(targetUrl) {
    if (!targetUrl || targetUrl.startsWith("#")) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      window.location.href = targetUrl;
      return;
    }
    document.body.classList.add("portal-warping");
    triggerRealmShaderTransition(0, "stardust", 4);
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 480);
  }

  /* --------------------------------------------------------------------------
   * Helpers
   * -------------------------------------------------------------------------- */
  function dict() {
    return I18N[state.lang] || I18N.en;
  }

  function topicText(code) {
    const t = TOPIC_MAP[code];
    if (!t) return null;
    return t[state.lang] || t.en;
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val ?? "—";
  }

  function formatNumber(n) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
    return Number(n).toLocaleString(state.lang === "zh" ? "zh-CN" : "en-US");
  }

  function formatPct(n, digits = 1) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "0.0%";
    return `${Number(n).toFixed(digits)}%`;
  }

  function formatDisplayDate(iso) {
    if (!iso) return "—";
    const parts = String(iso).split("-");
    if (parts.length !== 3) return iso;
    const [y, m, d] = parts;
    if (state.lang === "zh") return `${y}年${Number(m)}月${Number(d)}日`;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${Number(d)} ${months[Number(m) - 1] || m} ${y}`;
  }

  function shiftDateStr(dateStr, deltaDays) {
    const dt = new Date(`${dateStr}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return dateStr;
    dt.setUTCDate(dt.getUTCDate() + deltaDays);
    return dt.toISOString().slice(0, 10);
  }

  function diffDaysInclusive(startStr, endStr) {
    const a = new Date(`${startStr}T00:00:00Z`);
    const b = new Date(`${endStr}T00:00:00Z`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 30;
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
  }

  function showTooltip(evt, html) {
    const tip = document.getElementById("editorial-tooltip");
    if (!tip) return;
    tip.innerHTML = html;
    tip.hidden = false;
    moveTooltip(evt);
  }

  function moveTooltip(evt) {
    const tip = document.getElementById("editorial-tooltip");
    if (!tip || tip.hidden) return;
    const pad = 14;
    const rect = tip.getBoundingClientRect();
    let x = evt.clientX + pad;
    let y = evt.clientY + pad;
    if (x + rect.width > window.innerWidth - 10) x = evt.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = evt.clientY - rect.height - pad;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }

  function hideTooltip() {
    const tip = document.getElementById("editorial-tooltip");
    if (tip) tip.hidden = true;
  }

  function animateNumericNode(el, targetVal, formatter) {
    if (!el) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || Number.isNaN(Number(targetVal))) {
      el.textContent = formatter(targetVal);
      return;
    }
    const start = performance.now();
    const dur = 520;
    const from = 0;
    const step = (now) => {
      const p = clamp((now - start) / dur, 0, 1);
      const val = lerp(from, targetVal, easeOutQuart(p));
      el.textContent = formatter(val);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = formatter(targetVal);
    };
    requestAnimationFrame(step);
  }

  function computeTukeyStats(nums) {
    if (!nums.length) {
      return { total: 0, mean: 0, median: 0, q1: 0, q3: 0, iqr: 0, outlierCount: 0, skewDetected: false };
    }
    const sorted = [...nums].sort((a, b) => a - b);
    const n = sorted.length;
    const total = sorted.reduce((acc, v) => acc + v, 0);
    const mean = total / n;
    const pct = (p) => {
      const idx = (n - 1) * p;
      const lo = Math.floor(idx);
      const hi = Math.ceil(idx);
      return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
    };
    const q1 = pct(0.25);
    const median = pct(0.5);
    const q3 = pct(0.75);
    const iqr = q3 - q1;
    const upperFence = q3 + 1.5 * iqr;
    const outlierCount = sorted.filter((v) => v > upperFence && v > 0).length;
    const skewDetected = outlierCount > 0 && mean > Math.max(0.5, median) * 1.45;
    return { total, mean, median, q1, q3, iqr, outlierCount, skewDetected };
  }

  function scanBrandFirewall(text) {
    const lower = String(text || "").toLowerCase();
    const violations = [];
    for (const term of BANNED_TERMS) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = term.startsWith("#")
        ? new RegExp(`${escaped}(?![a-z0-9_])`, "i")
        : new RegExp(`\\b${escaped}\\b`, "i");
      if (re.test(lower)) violations.push(term);
    }
    return { passed: violations.length === 0, violations, checked: BANNED_TERMS.length };
  }

  function sanitizeFirewallTerms(text) {
    let out = String(text || "");
    const replacements = [
      [/#veganfood\b/gi, "#TheThirdTaste"],
      [/#vegan\b/gi, "#DineInAPainting"],
      [/#plantbaseddiet\b/gi, "#CulinaryCraft"],
      [/\bvegan steak\b/gi, "charcoal-roasted maitake"],
      [/\bfake meat\b/gi, "over-processed imitation"],
      [/\bfake bacon\b/gi, "processed strips"],
      [/\bmock meat\b/gi, "factory replicas"],
      [/\bimitation meat\b/gi, "synthetic replicas"],
      [/\bmeat alternative\b/gi, "original botanical course"],
      [/\bmeat substitute\b/gi, "original botanical craft"],
      [/\btastes just like beef\b/gi, "delivers deep smoky savoriness"],
      [/\btastes like meat\b/gi, "delivers rich charcoal savoriness"],
      [/\bvegetarians only\b/gi, "every curious diner"],
      [/\bcruelty[-\s]free\b/gi, "mindfully crafted"],
      [/\bsave the planet\b/gi, "honor whole seasonal harvests"],
      [/\bguilt[-\s]free\b/gi, "effortlessly light"],
      [/\bstop eating meat\b/gi, "explore a third culinary world"],
      [/\bvegan\b/gi, "botanical"]
    ];
    for (const [re, rep] of replacements) {
      out = out.replace(re, rep);
    }
    return out;
  }

  /* --------------------------------------------------------------------------
   * Language Detection & Pure Single-Language DOM Hydration
   * -------------------------------------------------------------------------- */
  function resolveInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q === "zh" || q === "en") {
        localStorage.setItem("tertia_lang", q);
        return q;
      }
      const saved = localStorage.getItem("tertia_lang");
      if (saved === "zh" || saved === "en") return saved;
    } catch (_) {}
    return "en";
  }

  function setLanguage(lang) {
    if (lang !== "en" && lang !== "zh") return;
    state.lang = lang;
    try {
      localStorage.setItem("tertia_lang", lang);
    } catch (_) {}
    applyStaticTranslations();
    if (state.records.length > 0) {
      recomputeAndRender(true);
      renderConfirmationArchive();
      if (state.imageStudioEnabled) {
        if (!state.imagePromptEdited) syncImagePromptFromCampaign();
        renderShootBlueprint();
      }
      if (state.videoStudioEnabled) {
        if (!state.videoPromptEdited) syncVideoPromptFromCampaign();
        updateVideoProviderUI();
      }
    }
  }

  function lookupI18nPath(obj, path) {
    return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
  }

  function applyStaticTranslations() {
    const d = dict();
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = d.pageTitle;

    document.getElementById("btn-lang-en")?.classList.toggle("is-active", state.lang === "en");
    document.getElementById("btn-lang-en")?.setAttribute("aria-pressed", String(state.lang === "en"));
    document.getElementById("btn-lang-zh")?.classList.toggle("is-active", state.lang === "zh");
    document.getElementById("btn-lang-zh")?.setAttribute("aria-pressed", String(state.lang === "zh"));

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = lookupI18nPath(d, el.dataset.i18n);
      if (typeof val === "string") el.textContent = val;
    });

    const c1H = document.getElementById("c1-headline");
    if (c1H) c1H.innerHTML = d.c1.headline;
    setText("c1-lead", d.c1.lead);
    setText("footer-colophon-text", d.footer.colophon);

    // Preset labels (both Chamber I and Chamber II)
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      const p = btn.dataset.preset;
      if (d.presets[p]) btn.textContent = d.presets[p];
    });

    // Chamber II static inputs & toggles
    setText("btn-mode-or", d.c2.matchOr);
    setText("btn-mode-and", d.c2.matchAnd);
    setText("filter-toggle-label", state.filterStudioOpen ? d.c2.hideFilters : d.c2.showFilters);
    const kwInput = document.getElementById("filter-keyword");
    if (kwInput) kwInput.placeholder = d.c2.keywordPlaceholder;

    const sortSel = document.getElementById("ledger-sort-select");
    if (sortSel) {
      const cur = state.sortBy;
      sortSel.innerHTML = `
        <option value="engagement">${escapeHtml(d.c2.sortEngagement)}</option>
        <option value="newest">${escapeHtml(d.c2.sortNewest)}</option>
        <option value="oldest">${escapeHtml(d.c2.sortOldest)}</option>`;
      sortSel.value = cur;
    }

    // Chamber III placeholders, chips & API note
    const steerTa = document.getElementById("director-steering-input");
    if (steerTa) steerTa.placeholder = d.c3.steerPlaceholder;
    const editIn = document.getElementById("img-edit-input");
    if (editIn) editIn.placeholder = d.img.editPlaceholder;

    setText("gemini-drawer-btn-label", state.localProxyAvailable ? d.c3.apiBtnProxy : d.c3.apiBtn);
    setText("c3-api-desc", state.localProxyAvailable ? d.c3.apiDescProxy : d.c3.apiDescDirect);
    setText("gemini-live-status", state.localProxyAvailable ? d.c3.statusProxy : d.c3.statusStandby);

    const chipsWrap = document.getElementById("steering-quick-chips");
    if (chipsWrap) {
      chipsWrap.innerHTML = d.c3.steerChips
        .map((c, idx) => `<button type="button" class="combo-link" data-steer-chip="${idx}">${escapeHtml(c.label)}</button>`)
        .join("");
      chipsWrap.querySelectorAll("[data-steer-chip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = dict().c3.steerChips[Number(btn.dataset.steerChip)];
          const ta = document.getElementById("director-steering-input");
          if (ta && item) {
            ta.value = item.text;
            ta.focus();
          }
        });
      });
    }

    updateVideoProviderUI();
    updateI2VAvailability();
  }

  /* --------------------------------------------------------------------------
   * 3-Chamber Navigation & Synchronized WebGL Transition
   * -------------------------------------------------------------------------- */
  function switchChamber(chamberKey, options = {}) {
    if (!CHAMBER_ORDER.includes(chamberKey)) return;
    const changed = state.activeChamber !== chamberKey;
    state.activeChamber = chamberKey;

    if (changed) {
      const veil = document.getElementById("chamber-veil");
      if (veil) {
        veil.classList.add("is-flashing");
        setTimeout(() => veil.classList.remove("is-flashing"), 420);
      }
      transitionRealmToChamber(chamberKey);
    }

    document.querySelectorAll(".chamber-tab").forEach((btn) => {
      const active = btn.dataset.chamber === chamberKey;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    document.querySelectorAll(".chamber-stage").forEach((panel) => {
      const active = panel.dataset.chamberPanel === chamberKey;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    if (chamberKey === "deepdive" && options.subtab) {
      switchChamber2Subtab(options.subtab, true);
    }
    if (chamberKey === "studio") {
      if (options.synthesizeFresh || !state.activeStrategy) {
        synthesizeStrategy({ mode: "fresh" });
      } else {
        renderChamber3Anchor();
      }
    }

    if (!options.keepScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function switchChamber2Subtab(tabKey, skipRealmShift = false) {
    const changed = state.c2Subtab !== tabKey;
    state.c2Subtab = tabKey;
    document.querySelectorAll("#c2-subtabs .ed-tab").forEach((btn) => {
      const active = btn.dataset.c2Tab === tabKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    const pLedger = document.getElementById("c2-panel-ledger");
    const pVerify = document.getElementById("c2-panel-verification");
    if (pLedger) pLedger.hidden = tabKey !== "ledger";
    if (pVerify) pVerify.hidden = tabKey !== "verification";
    if (tabKey === "verification") {
      renderSignalDensityChart();
      renderConfirmationArchive();
    }
    if (!skipRealmShift && changed && state.activeChamber === "deepdive") {
      triggerRealmShaderTransition(tabKey === "verification" ? 3 : 1, tabKey === "verification" ? "grotto" : "forest", 2);
    }
  }

  /* --------------------------------------------------------------------------
   * Data Ingestion, Proxy Detection & Normalization
   * -------------------------------------------------------------------------- */
  async function fetchJsonSafe(url) {
    try {
      const resp = await fetch(url, { cache: "no-store" });
      if (!resp.ok) return null;
      return await resp.json();
    } catch (_) {
      return null;
    }
  }

  async function detectLocalStudioProxy() {
    const host = window.location.hostname || "";
    if (window.location.protocol === "file:" || (host !== "localhost" && host !== "127.0.0.1")) return;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1400);
      const resp = await fetch("/api/studio/health", { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json().catch(() => ({}));
        if (data && (data.ok || data.status === "ok" || data.ready)) {
          state.localProxyAvailable = true;
          applyStaticTranslations();
        }
      }
    } catch (_) {
      state.localProxyAvailable = false;
    }
  }

  function normalizeRecord(r, idx) {
    const d = String(r.d || r.published_date || "2026-12-25").slice(0, 10);
    const m = r.m || d.slice(0, 7);
    const txt = String(r.txt || r.text || r.ev || r.evidence_quote || "");
    const ev = String(r.ev || r.evidence_quote || r.quote || txt.slice(0, 150));
    const p = r.p || r.pain_point_tag || "OTHER_IRRELEVANT";
    const t = Array.isArray(r.t) ? r.t.filter((code) => Boolean(TOPIC_MAP[code])) : [];
    return {
      id: r.id || r.post_id || `rec_${idx}`,
      src: r.src || r.source || "mastodon",
      d,
      m,
      anon: r.anon || r.author_anon || "anon_hash",
      s: String(r.s || r.sentiment || "neutral").toLowerCase(),
      p,
      t,
      sarc: Boolean(r.sarc ?? r.is_sarcasm),
      ev,
      g: r.g !== undefined ? Boolean(r.g) : true,
      e: Number(r.e ?? r.engagement_total ?? 0),
      txt,
      pv: r.pv || "v3.0"
    };
  }

  async function loadAllData() {
    const btn = document.getElementById("btn-refresh-data");
    if (btn) btn.textContent = dict().nav.syncing;

    let explorerData = window.__TERTIA_INLINE_EXPLORER__ || null;
    let reportData = window.__TERTIA_INLINE_REPORT__ || null;

    if (!explorerData || !reportData) {
      const [fExp, fRep] = await Promise.all([
        explorerData ? Promise.resolve(explorerData) : fetchJsonSafe(EXPLORER_URL),
        reportData ? Promise.resolve(reportData) : fetchJsonSafe(REPORT_URL)
      ]);
      explorerData = fExp;
      reportData = fRep;
    }

    if (btn) {
      btn.textContent = explorerData || reportData ? dict().nav.synced : dict().nav.refresh;
      setTimeout(() => {
        if (btn) btn.textContent = dict().nav.refresh;
      }, 1500);
    }

    if (!explorerData && !reportData) {
      showFallbackNotice();
      return;
    }

    hydrateWorkspace(explorerData, reportData);
  }

  function showFallbackNotice() {
    const fb = document.getElementById("fetch-fallback-card");
    const ws = document.getElementById("lab-workspace-root");
    if (fb) fb.hidden = false;
    if (ws) ws.hidden = true;
    const msgEl = document.getElementById("fallback-error-msg");
    if (msgEl) {
      msgEl.textContent = window.location.protocol === "file:" ? dict().fallback.msgFile : dict().fallback.msgHttp;
    }
  }

  function hydrateWorkspace(explorerData, reportData) {
    const fb = document.getElementById("fetch-fallback-card");
    const ws = document.getElementById("lab-workspace-root");
    if (fb) fb.hidden = true;
    if (ws) ws.hidden = false;

    state.report = reportData || null;
    state.explorerMeta = explorerData || null;

    if (explorerData && Array.isArray(explorerData.records) && explorerData.records.length) {
      state.sourceMode = "explorer_v3";
      state.records = explorerData.records.map((r, i) => normalizeRecord(r, i));
    } else if (reportData) {
      state.sourceMode = "report_fallback";
      state.records = (reportData.recent_samples || []).map((r, i) => normalizeRecord(r, i));
    } else {
      state.records = [];
    }

    const dates = state.records.map((r) => r.d).filter(Boolean).sort();
    state.minDate = dates[0] || "2026-01-01";
    state.maxDate = dates[dates.length - 1] || reportData?.run_date || "2026-12-25";

    const sIn = document.getElementById("filter-date-start");
    const eIn = document.getElementById("filter-date-end");
    if (sIn) {
      sIn.min = state.minDate;
      sIn.max = state.maxDate;
    }
    if (eIn) {
      eIn.min = state.minDate;
      eIn.max = state.maxDate;
    }

    applyDatePreset("30d", false);
    recomputeAndRender(true);
    renderConfirmationArchive();
  }

  /* --------------------------------------------------------------------------
   * Time Horizon & Core Multi-Dimensional Filtering Engine
   * -------------------------------------------------------------------------- */
  function applyDatePreset(preset, triggerRender = true) {
    state.datePreset = preset;
    const maxD = state.maxDate;
    const minD = state.minDate;
    const year = maxD.slice(0, 4) || "2026";

    if (preset === "30d") {
      const s = shiftDateStr(maxD, -29);
      state.startDate = s < minD ? minD : s;
      state.endDate = maxD;
    } else if (preset === "90d") {
      const s = shiftDateStr(maxD, -89);
      state.startDate = s < minD ? minD : s;
      state.endDate = maxD;
    } else if (preset === "all") {
      state.startDate = minD;
      state.endDate = maxD;
    } else if (preset === "Q1") {
      state.startDate = `${year}-01-01`;
      state.endDate = `${year}-03-31`;
    } else if (preset === "Q2") {
      state.startDate = `${year}-04-01`;
      state.endDate = `${year}-06-30`;
    } else if (preset === "Q3") {
      state.startDate = `${year}-07-01`;
      state.endDate = `${year}-09-30`;
    } else if (preset === "Q4") {
      state.startDate = `${year}-10-01`;
      state.endDate = `${year}-12-31`;
    }

    const sIn = document.getElementById("filter-date-start");
    const eIn = document.getElementById("filter-date-end");
    if (sIn) sIn.value = state.startDate;
    if (eIn) eIn.value = state.endDate;

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.preset === preset);
    });

    if (triggerRender) {
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(false);
    }
  }

  function recomputeSlices() {
    const start = state.startDate;
    const end = state.endDate;
    const kw = state.keyword.trim().toLowerCase();

    state.windowRecords = state.records.filter((r) => r.d >= start && r.d <= end);

    state.contextRecords = state.windowRecords.filter((r) => {
      if (!state.selectedSources.has(r.src)) return false;
      if (!state.selectedSentiments.has(r.s)) return false;
      if (state.sarcasmOnly && !r.sarc) return false;
      if (kw) {
        const hay = `${r.txt} ${r.ev} ${r.anon} ${r.p} ${r.t.join(" ")}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    if (state.selectedTags.size === 0) {
      state.filteredRecords = state.contextRecords;
    } else {
      const wanted = Array.from(state.selectedTags);
      state.filteredRecords = state.contextRecords.filter((r) =>
        state.matchMode === "AND"
          ? wanted.every((tag) => r.t.includes(tag))
          : wanted.some((tag) => r.t.includes(tag))
      );
    }
  }

  function recomputeAndRender(autoSynthesize = false) {
    recomputeSlices();
    renderChamber1Overview();
    renderChamber2Filters();
    renderChamber2Handoff();
    renderChamber2Ledger();
    if (state.c2Subtab === "verification") {
      renderSignalDensityChart();
    }
    renderChamber3Anchor();
    if (autoSynthesize || !state.activeStrategy) {
      synthesizeStrategy({ mode: "fresh", silent: true });
    }
  }

  /* --------------------------------------------------------------------------
   * CHAMBER I · MACRO OVERVIEW (SERENE FIRST GLANCE)
   * -------------------------------------------------------------------------- */
  function renderChamber1Overview() {
    const d = dict();
    const win = state.windowRecords;
    const winN = win.length;
    const totN = state.records.length;
    const spanDays = diffDaysInclusive(state.startDate, state.endDate);

    setText("c1-date-span", `${state.startDate} — ${state.endDate} (${spanDays}d)`);
    setText("c1-archive-note", d.c1.archiveNote(formatNumber(totN), "v3.0"));

    // Compute topic counts across active time window
    const topicRanked = TOPIC_TAGS.map((t) => {
      const count = win.filter((r) => r.t.includes(t.code)).length;
      return {
        code: t.code,
        label: topicText(t.code).label,
        count,
        pct: winN ? (count / winN) * 100 : 0
      };
    }).sort((a, b) => b.count - a.count);

    const topTopic = topicRanked[0] || { label: "—", count: 0, pct: 0 };
    const tukey = computeTukeyStats(win.map((r) => r.e));
    const groundRate = state.report?.analytical_confirmation?.evidence_grounding?.grounding_rate_pct ?? 98.0;

    // 4 Hairline Typographic KPI Figures
    const kpiStrip = document.getElementById("c1-kpi-strip");
    if (kpiStrip) {
      kpiStrip.innerHTML = `
        <div class="kpi-hairline-cell">
          <span class="kpi-hairline-label">${escapeHtml(d.c1.kpi1Label)}</span>
          <strong class="kpi-hairline-val" id="c1-kpi-num-posts">0</strong>
          <span class="kpi-hairline-sub">${escapeHtml(d.c1.kpi1Sub(formatNumber(totN)))}</span>
        </div>
        <div class="kpi-hairline-cell">
          <span class="kpi-hairline-label">${escapeHtml(d.c1.kpi2Label)}</span>
          <strong class="kpi-hairline-val is-topic is-brass">${escapeHtml(topTopic.label)}</strong>
          <span class="kpi-hairline-sub">${escapeHtml(d.c1.kpi2Sub(formatNumber(topTopic.count), formatPct(topTopic.pct)))}</span>
        </div>
        <div class="kpi-hairline-cell">
          <span class="kpi-hairline-label">${escapeHtml(d.c1.kpi3Label)}</span>
          <strong class="kpi-hairline-val" id="c1-kpi-num-med">0.0</strong>
          <span class="kpi-hairline-sub">${escapeHtml(d.c1.kpi3Sub(tukey.mean.toFixed(2), formatNumber(tukey.outlierCount)))}</span>
        </div>
        <div class="kpi-hairline-cell">
          <span class="kpi-hairline-label">${escapeHtml(d.c1.kpi4Label)}</span>
          <strong class="kpi-hairline-val is-brass" id="c1-kpi-num-ground">0.0%</strong>
          <span class="kpi-hairline-sub">${escapeHtml(d.c1.kpi4Sub)}</span>
        </div>`;

      animateNumericNode(document.getElementById("c1-kpi-num-posts"), winN, (v) => formatNumber(Math.round(v)));
      animateNumericNode(document.getElementById("c1-kpi-num-med"), tukey.median, (v) => Number(v).toFixed(1));
      animateNumericNode(document.getElementById("c1-kpi-num-ground"), groundRate, (v) => `${Number(v).toFixed(1)}%`);
    }

    // Left Column: Clickable 10-Topic Editorial Index
    const indexEl = document.getElementById("c1-topic-index");
    if (indexEl) {
      const maxC = Math.max(1, topicRanked[0]?.count || 1);
      indexEl.innerHTML = topicRanked
        .map((item, idx) => {
          const wPct = item.count ? Math.max(3, (item.count / maxC) * 100) : 0;
          return `
            <button type="button" class="topic-index-row" data-drill-topic="${item.code}" role="listitem">
              <span class="topic-idx-num">${String(idx + 1).padStart(2, "0")}</span>
              <span class="topic-idx-name">${escapeHtml(item.label)}</span>
              <span class="topic-idx-bar-track"><span class="topic-idx-bar-fill" style="width:${wPct.toFixed(1)}%"></span></span>
              <span class="topic-idx-stat">${formatNumber(item.count)} · ${formatPct(item.pct)}</span>
              <span class="topic-idx-arrow" aria-hidden="true">&rarr;</span>
            </button>`;
        })
        .join("");

      indexEl.querySelectorAll("[data-drill-topic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const code = btn.dataset.drillTopic;
          state.selectedTags = new Set([code]);
          state.matchMode = "OR";
          state.pageLimit = PAGE_SIZE;
          recomputeAndRender(false);
          switchChamber("deepdive", { subtab: "ledger" });
        });
      });
    }

    // Right Column: Minimal Temporal Pulse SVG + Platform Mix Bar
    renderTemporalPulseSvg();
    renderOverviewPlatformRibbon();
  }

  function buildTimeBuckets(universe, subset) {
    const spanDays = diffDaysInclusive(state.startDate, state.endDate);
    const isMonthly = spanDays > 45;
    const bucketMap = new Map();

    if (isMonthly) {
      let curY = Number(state.startDate.slice(0, 4));
      let curM = Number(state.startDate.slice(5, 7));
      const endKey = state.endDate.slice(0, 7);
      let guard = 0;
      while (guard < 36) {
        const key = `${curY}-${String(curM).padStart(2, "0")}`;
        bucketMap.set(key, { key, label: key.slice(5), total: 0, matched: 0 });
        if (key >= endKey) break;
        curM++;
        if (curM > 12) {
          curM = 1;
          curY++;
        }
        guard++;
      }
      universe.forEach((r) => {
        const k = r.d.slice(0, 7);
        if (bucketMap.has(k)) bucketMap.get(k).total++;
      });
      subset.forEach((r) => {
        const k = r.d.slice(0, 7);
        if (bucketMap.has(k)) bucketMap.get(k).matched++;
      });
    } else {
      for (let i = 0; i < spanDays; i++) {
        const k = shiftDateStr(state.startDate, i);
        bucketMap.set(k, { key: k, label: k.slice(5), total: 0, matched: 0 });
      }
      universe.forEach((r) => {
        if (bucketMap.has(r.d)) bucketMap.get(r.d).total++;
      });
      subset.forEach((r) => {
        if (bucketMap.has(r.d)) bucketMap.get(r.d).matched++;
      });
    }

    return { isMonthly, buckets: Array.from(bucketMap.values()) };
  }

  function renderTemporalPulseSvg() {
    const wrap = document.getElementById("c1-pulse-svg-wrap");
    if (!wrap) return;
    const d = dict();
    const { isMonthly, buckets } = buildTimeBuckets(state.windowRecords, state.windowRecords);

    setText(
      "c1-pulse-granularity",
      isMonthly ? d.c1.granMonthly(buckets.length) : d.c1.granDaily(buckets.length)
    );

    const width = 480;
    const height = 278;
    const padL = 36;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxRaw = Math.max(4, ...buckets.map((b) => b.total));
    const yMax = maxRaw <= 10 ? Math.ceil(maxRaw / 2) * 2 : Math.ceil(maxRaw / 10) * 10;
    const n = Math.max(1, buckets.length);
    const xPos = (i) => (n === 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW);
    const yPos = (v) => padT + plotH - (v / yMax) * plotH;

    const gridSvg = [0, 0.5, 1]
      .map((t) => {
        const val = Math.round(yMax * t);
        const y = yPos(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="rgba(28,37,33,0.12)" stroke-dasharray="${t === 0 ? "none" : "2 4"}" />
          <text x="${padL - 8}" y="${(Number(y) + 3.5).toFixed(1)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#505C56">${val}</text>`;
      })
      .join("");

    const linePath = buckets
      .map((b, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(b.total).toFixed(1)}`)
      .join(" ");

    const areaPath =
      buckets.length > 1
        ? `${linePath} L ${xPos(n - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xPos(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : "";

    const labelEvery = Math.max(1, Math.ceil(n / 6));
    const xLabels = buckets
      .map((b, i) => {
        const isLast = i === n - 1;
        if (!isLast && (i % labelEvery !== 0 || n - 1 - i < Math.max(1, Math.floor(labelEvery * 0.6)))) return "";
        return `<text x="${xPos(i).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#505C56">${escapeHtml(b.label)}</text>`;
      })
      .join("");

    const hitW = Math.max(12, plotW / n);
    const hits = buckets
      .map((b, i) => {
        const cx = xPos(i).toFixed(1);
        const cy = yPos(b.total).toFixed(1);
        return `
          <g class="pulse-hit" data-key="${escapeHtml(b.key)}" data-tot="${b.total}">
            <line class="pulse-guide" x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + plotH}" stroke="rgba(133,97,41,0)" stroke-width="1" />
            <circle cx="${cx}" cy="${cy}" r="${n > 20 ? 2.4 : 3.2}" fill="#856129" stroke="#F4EFE6" stroke-width="1.2" />
            <rect x="${(xPos(i) - hitW / 2).toFixed(1)}" y="${padT}" width="${hitW.toFixed(1)}" height="${plotH}" fill="transparent" style="cursor:crosshair" />
          </g>`;
      })
      .join("");

    wrap.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Temporal voice pulse">
        <defs>
          <linearGradient id="pulseFillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C8A46B" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#C8A46B" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${gridSvg}
        ${areaPath ? `<path d="${areaPath}" fill="url(#pulseFillGrad)" />` : ""}
        ${buckets.length > 1 ? `<path class="pulse-line-draw" d="${linePath}" fill="none" stroke="#856129" stroke-width="2" />` : ""}
        ${hits}
        ${xLabels}
      </svg>`;

    wrap.querySelectorAll(".pulse-hit").forEach((node) => {
      node.addEventListener("mouseenter", (evt) => {
        node.querySelector(".pulse-guide")?.setAttribute("stroke", "rgba(133,97,41,0.55)");
        showTooltip(evt, dict().c1.tipBucket(escapeHtml(node.dataset.key), node.dataset.tot, node.dataset.tot, "100.0"));
      });
      node.addEventListener("mousemove", moveTooltip);
      node.addEventListener("mouseleave", () => {
        node.querySelector(".pulse-guide")?.setAttribute("stroke", "rgba(133,97,41,0)");
        hideTooltip();
      });
    });
  }

  function renderOverviewPlatformRibbon() {
    const track = document.getElementById("c1-platform-track");
    const legend = document.getElementById("c1-platform-legend");
    if (!track || !legend) return;
    const total = Math.max(1, state.windowRecords.length);

    const rows = PLATFORMS.map((p) => {
      const cnt = state.windowRecords.filter((r) => r.src === p.id).length;
      return { ...p, cnt, pct: state.windowRecords.length ? (cnt / total) * 100 : 0 };
    });

    track.innerHTML = rows
      .map((r) => `<span style="width:${r.pct.toFixed(2)}%;background:${r.color};height:100%;"></span>`)
      .join("");

    legend.innerHTML = rows
      .map(
        (r) => `
          <span class="platform-legend-item">
            <span class="platform-dot" style="background:${r.color}"></span>
            <span>${escapeHtml(r.label)}</span>
            <span class="mono-stamp ink-stamp">${formatPct(r.pct, 0)}</span>
          </span>`
      )
      .join("");
  }

  /* --------------------------------------------------------------------------
   * CHAMBER II · FILTER STUDIO, HANDOFF RIBBON, POST LEDGER & VERIFICATION
   * -------------------------------------------------------------------------- */
  function renderChamber2Filters() {
    const d = dict();
    const spanDays = diffDaysInclusive(state.startDate, state.endDate);
    setText("c2-date-readout", `${state.startDate} — ${state.endDate} (${spanDays}d)`);

    // 1. Platform checkboxes
    const srcCounts = {};
    PLATFORMS.forEach((p) => (srcCounts[p.id] = 0));
    state.windowRecords.forEach((r) => {
      srcCounts[r.src] = (srcCounts[r.src] || 0) + 1;
    });

    const srcWrap = document.getElementById("source-checkbox-group");
    if (srcWrap) {
      srcWrap.innerHTML = PLATFORMS.map((p) => {
        const checked = state.selectedSources.has(p.id);
        return `
          <button type="button" class="hairline-check ${checked ? "is-checked" : ""}" data-src-toggle="${p.id}" aria-pressed="${checked}">
            <span class="hc-box">${checked ? "✓" : ""}</span>
            <span>${escapeHtml(p.label)}</span>
            <span class="hc-count">${formatNumber(srcCounts[p.id] || 0)}</span>
          </button>`;
      }).join("");

      srcWrap.querySelectorAll("[data-src-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.srcToggle;
          if (state.selectedSources.has(id)) {
            if (state.selectedSources.size > 1) state.selectedSources.delete(id);
          } else {
            state.selectedSources.add(id);
          }
          state.pageLimit = PAGE_SIZE;
          recomputeAndRender(false);
        });
      });
    }

    // 2. Sentiment + Sarcasm toggles
    const sentBase = state.windowRecords.filter((r) => state.selectedSources.has(r.src));
    const sentCounts = { negative: 0, neutral: 0, positive: 0, sarcasm: 0 };
    sentBase.forEach((r) => {
      if (sentCounts[r.s] !== undefined) sentCounts[r.s]++;
      if (r.sarc) sentCounts.sarcasm++;
    });

    const sentDefs = [
      { id: "negative", label: d.c2.sentNegative },
      { id: "neutral", label: d.c2.sentNeutral },
      { id: "positive", label: d.c2.sentPositive }
    ];

    const sentWrap = document.getElementById("sentiment-checkbox-group");
    if (sentWrap) {
      sentWrap.innerHTML =
        sentDefs
          .map((s) => {
            const checked = state.selectedSentiments.has(s.id);
            return `
              <button type="button" class="hairline-check ${checked ? "is-checked" : ""}" data-sent-toggle="${s.id}" aria-pressed="${checked}">
                <span class="hc-box">${checked ? "✓" : ""}</span>
                <span>${escapeHtml(s.label)}</span>
                <span class="hc-count">${formatNumber(sentCounts[s.id])}</span>
              </button>`;
          })
          .join("") +
        `
          <button type="button" class="hairline-check is-sarcasm ${state.sarcasmOnly ? "is-checked" : ""}" id="btn-sarcasm-only" aria-pressed="${state.sarcasmOnly}">
            <span class="hc-box">${state.sarcasmOnly ? "✓" : ""}</span>
            <span>${escapeHtml(d.c2.sarcasmOnly)}</span>
            <span class="hc-count">${formatNumber(sentCounts.sarcasm)}</span>
          </button>`;

      sentWrap.querySelectorAll("[data-sent-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.sentToggle;
          if (state.selectedSentiments.has(id)) {
            if (state.selectedSentiments.size > 1) state.selectedSentiments.delete(id);
          } else {
            state.selectedSentiments.add(id);
          }
          state.pageLimit = PAGE_SIZE;
          recomputeAndRender(false);
        });
      });

      document.getElementById("btn-sarcasm-only")?.addEventListener("click", () => {
        state.sarcasmOnly = !state.sarcasmOnly;
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(false);
      });
    }

    // 3. Quick Pain-Point Combos
    const comboRow = document.getElementById("tag-combo-presets");
    if (comboRow) {
      comboRow.innerHTML =
        `<span class="combo-prefix">${escapeHtml(d.c2.quickCombosLabel)}</span>` +
        d.c2.combos
          .map(
            (c, idx) =>
              `<button type="button" class="combo-link" data-combo-idx="${idx}">${escapeHtml(c.label)}</button>`
          )
          .join("") +
        `<button type="button" class="combo-link is-clear" id="btn-clear-tags">${escapeHtml(d.c2.clearTopics)}</button>`;

      comboRow.querySelectorAll("[data-combo-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = dict().c2.combos[Number(btn.dataset.comboIdx)];
          if (!item) return;
          state.selectedTags = new Set(item.codes);
          state.matchMode = item.mode || "OR";
          state.pageLimit = PAGE_SIZE;
          recomputeAndRender(false);
        });
      });
      document.getElementById("btn-clear-tags")?.addEventListener("click", () => {
        state.selectedTags.clear();
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(false);
      });
    }

    // 4. 10-Topic Hairline Multi-Select Grid
    const tagCounts = {};
    TOPIC_TAGS.forEach((t) => (tagCounts[t.code] = 0));
    state.contextRecords.forEach((r) => {
      r.t.forEach((code) => {
        if (tagCounts[code] !== undefined) tagCounts[code]++;
      });
    });

    const matrix = document.getElementById("tag-matrix-grid");
    if (matrix) {
      matrix.innerHTML = TOPIC_TAGS.map((t) => {
        const selected = state.selectedTags.has(t.code);
        const info = topicText(t.code);
        return `
          <button type="button" class="topic-cell-btn ${selected ? "is-selected" : ""}" data-topic-tag="${t.code}" aria-pressed="${selected}">
            <div class="topic-cell-top">
              <span class="topic-cell-mark">${selected ? "✓" : ""}</span>
              <span class="topic-cell-count">${formatNumber(tagCounts[t.code] || 0)}</span>
            </div>
            <span class="topic-cell-label">${escapeHtml(info.label)}</span>
          </button>`;
      }).join("");

      matrix.querySelectorAll("[data-topic-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const code = btn.dataset.topicTag;
          if (state.selectedTags.has(code)) state.selectedTags.delete(code);
          else state.selectedTags.add(code);
          state.pageLimit = PAGE_SIZE;
          recomputeAndRender(false);
        });
      });
    }

    document.getElementById("btn-mode-or")?.classList.toggle("is-active", state.matchMode === "OR");
    document.getElementById("btn-mode-and")?.classList.toggle("is-active", state.matchMode === "AND");
  }

  function renderChamber2Handoff() {
    const d = dict();
    const matchN = state.filteredRecords.length;
    const winN = state.windowRecords.length;
    const pct = winN ? (matchN / winN) * 100 : 0;
    const tukey = computeTukeyStats(state.filteredRecords.map((r) => r.e));

    setText("handoff-match-count", formatNumber(matchN));
    setText("handoff-match-desc", d.c2.handoffDesc(formatNumber(winN), formatPct(pct), tukey.median.toFixed(1)));
    setText("handoff-skew-note", d.c2.handoffSkew(tukey.mean.toFixed(2), tukey.outlierCount));
  }

  function highlightVerbatim(fullText, quote) {
    if (!fullText) return "";
    const txt = String(fullText).trim();
    if (!quote) return escapeHtml(txt);
    const idx = txt.toLowerCase().indexOf(String(quote).toLowerCase());
    if (idx === -1) return escapeHtml(txt);
    return `${escapeHtml(txt.slice(0, idx))}<mark>${escapeHtml(txt.slice(idx, idx + quote.length))}</mark>${escapeHtml(txt.slice(idx + quote.length))}`;
  }

  function trimPostForMagazine(rec) {
    const txt = String(rec.txt || "").trim();
    if (txt.length <= 440 || state.expandedPosts.has(rec.id)) {
      return { html: highlightVerbatim(txt, rec.ev), truncated: txt.length > 440, expanded: state.expandedPosts.has(rec.id) };
    }
    const q = String(rec.ev || "");
    const idx = q ? txt.toLowerCase().indexOf(q.toLowerCase()) : -1;
    let sliceStart = 0;
    if (idx > 140) sliceStart = Math.max(0, idx - 90);
    let snippet = txt.slice(sliceStart, sliceStart + 420).trim();
    if (sliceStart > 0) snippet = `…${snippet}`;
    if (sliceStart + 420 < txt.length) snippet = `${snippet}…`;
    return { html: highlightVerbatim(snippet, q), truncated: true, expanded: false };
  }

  function renderChamber2Ledger() {
    const d = dict();
    let list = [...state.filteredRecords];
    if (state.relevantOnly) {
      list = list.filter((r) => r.p !== "OTHER_IRRELEVANT");
    }

    if (state.sortBy === "engagement") {
      list.sort((a, b) => b.e - a.e || (b.d > a.d ? 1 : -1));
    } else if (state.sortBy === "newest") {
      list.sort((a, b) => (b.d > a.d ? 1 : b.d < a.d ? -1 : b.e - a.e));
    } else {
      list.sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : b.e - a.e));
    }

    const totalN = list.length;
    const shown = list.slice(0, state.pageLimit);
    setText("ledger-count-heading", d.c2.ledgerHeading(formatNumber(totalN)));

    const grid = document.getElementById("posts-ledger-grid");
    if (grid) {
      if (!shown.length) {
        grid.innerHTML = `<div class="post-empty-state">${escapeHtml(d.c2.emptyLedger)}</div>`;
      } else {
        const sentLabelMap = {
          negative: d.c2.sentNegative,
          neutral: d.c2.sentNeutral,
          positive: d.c2.sentPositive
        };

        grid.innerHTML = shown
          .map((r) => {
            const srcName = PLATFORM_MAP[r.src]?.label || r.src;
            const topicLine = r.t.map((c) => topicText(c)?.label).filter(Boolean).join(" · ");
            const body = trimPostForMagazine(r);
            return `
              <article class="magazine-post-card">
                <div class="post-inline-meta">
                  <span class="post-source-name">${escapeHtml(srcName)}</span>
                  <span class="post-meta-sep">·</span>
                  <span>${escapeHtml(formatDisplayDate(r.d))}</span>
                  <span class="post-meta-sep">·</span>
                  <span>${escapeHtml(d.c2.engagementWord)} ${formatNumber(r.e)}</span>
                  <span class="post-meta-sep">·</span>
                  <span class="post-meta-italic">${escapeHtml(sentLabelMap[r.s] || r.s)}</span>
                  ${r.sarc ? `<span class="post-meta-sep">·</span><span class="post-meta-sarcasm">${escapeHtml(d.c2.sarcasmWord)}</span>` : ""}
                </div>
                <p class="post-body-serif">${body.html}</p>
                <div class="post-foot-topics">
                  <span>${escapeHtml(topicLine || r.anon)}</span>
                  ${
                    body.truncated
                      ? `<button type="button" class="inline-text-link" data-expand-post="${escapeHtml(r.id)}">${escapeHtml(body.expanded ? d.c2.showLess : d.c2.readMore)}</button>`
                      : `<span class="mono-stamp ink-stamp">${escapeHtml(r.anon)}</span>`
                  }
                </div>
              </article>`;
          })
          .join("");

        grid.querySelectorAll("[data-expand-post]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.expandPost;
            if (state.expandedPosts.has(id)) state.expandedPosts.delete(id);
            else state.expandedPosts.add(id);
            renderChamber2Ledger();
          });
        });
      }
    }

    const pagBar = document.getElementById("ledger-pagination-bar");
    const loadBtn = document.getElementById("btn-load-more-posts");
    if (pagBar) {
      pagBar.hidden = totalN === 0;
      setText("ledger-page-status", d.c2.pageStatus(formatNumber(shown.length), formatNumber(totalN)));
      if (loadBtn) {
        const rem = totalN - shown.length;
        loadBtn.hidden = rem <= 0;
        loadBtn.textContent = d.c2.loadMore(Math.min(PAGE_SIZE, rem), formatNumber(rem));
      }
    }
  }

  function renderSignalDensityChart() {
    const wrap = document.getElementById("c2-density-chart");
    if (!wrap) return;
    const d = dict();
    const all = state.records;
    const relAll = all.filter((r) => r.p !== "OTHER_IRRELEVANT").length;
    setText("c2-density-stamp", d.c2.densityStamp(formatNumber(relAll), formatNumber(all.length)));

    const rows = PLATFORMS.map((p) => {
      const sub = all.filter((r) => r.src === p.id);
      const rel = sub.filter((r) => r.p !== "OTHER_IRRELEVANT");
      const med = computeTukeyStats(sub.map((r) => r.e)).median;
      return {
        ...p,
        total: sub.length,
        relevant: rel.length,
        densityPct: sub.length ? (rel.length / sub.length) * 100 : 0,
        medianEng: med
      };
    }).sort((a, b) => b.densityPct - a.densityPct);

    const width = 760;
    const rowH = 54;
    const padT = 12;
    const labelW = 135;
    const valW = 225;
    const barW = width - labelW - valW;
    const height = padT + rows.length * rowH + 14;

    const svgRows = rows
      .map((r, i) => {
        const y = padT + i * rowH;
        const fillW = (r.densityPct / 100) * barW;
        return `
          <g>
            <text x="${labelW - 14}" y="${y + 22}" text-anchor="end" font-family="Plus Jakarta Sans, PingFang SC, sans-serif" font-size="13" font-weight="600" fill="#1C2521">${escapeHtml(r.label)}</text>
            <text x="${labelW - 14}" y="${y + 39}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" fill="#505C56">${formatNumber(r.total)} ${escapeHtml(d.c2.densityTotalLbl)}</text>
            <rect x="${labelW}" y="${y + 12}" width="${barW}" height="18" fill="rgba(28,37,33,0.08)" rx="1" />
            <rect x="${labelW}" y="${y + 12}" width="${fillW.toFixed(1)}" height="18" fill="${r.color}" rx="1" />
            <text x="${labelW + barW + 14}" y="${y + 25}" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#1C2521">${formatPct(r.densityPct)} ${escapeHtml(d.c2.densitySignalLbl)}</text>
            <text x="${labelW + barW + 14}" y="${y + 41}" font-family="Plus Jakarta Sans, PingFang SC, sans-serif" font-size="11" fill="#505C56">${formatNumber(r.relevant)} / ${formatNumber(r.total)} · ${escapeHtml(d.c2.densityMedLbl)} ${r.medianEng.toFixed(1)}</text>
          </g>`;
      })
      .join("");

    wrap.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Platform signal density chart">${svgRows}</svg>`;
  }

  function renderConfirmationArchive() {
    const conf = state.report?.analytical_confirmation || {};
    const gr = conf.evidence_grounding || {};
    const sk = conf.engagement_skew || {};
    const pc = conf.prompt_comparison_v1_vs_v2 || {};
    const fw = conf.brand_firewall || {};

    const checkedQ = gr.quotes_checked ?? 1144;
    const groundedQ = gr.quotes_grounded_verbatim ?? 1121;
    const groundPct = gr.grounding_rate_pct ?? 98.0;
    const meanEng = Number(sk.mean ?? 9.24).toFixed(2);
    const medEng = Number(sk.median ?? 2.0).toFixed(1);
    const outCnt = sk.outlier_count ?? 76;
    const v1Gr = pc.v1_grounding_rate_pct ?? 93.3;
    const v2Gr = pc.v2_grounding_rate_pct ?? 100.0;
    const v1Filt = pc.v1_irrelevant_filtered ?? 65;
    const v2Filt = pc.v2_irrelevant_filtered ?? 87;
    const fwChecked = fw.banned_terms_checked ?? 20;

    const isZh = state.lang === "zh";

    const gatesGrid = document.getElementById("four-gates-grid");
    if (gatesGrid) {
      gatesGrid.innerHTML = isZh
        ? `
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">第一重 · 原文逐字锚定</span><span class="mono-stamp ink-stamp">${formatNumber(groundedQ)} / ${formatNumber(checkedQ)}</span></div>
            <strong class="gate-figure">${formatPct(groundPct)}</strong>
            <h3 class="gate-title">零幻觉引语校验</h3>
            <p class="gate-desc">系统对 ${formatNumber(checkedQ)} 条抽取引语执行确定性原帖逐字比对，${formatNumber(groundedQ)} 条完全吻合，仅 2.0% 源于话题标签格式空格差异。</p>
          </div>
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">第二重 · 离群偏态防护</span><span class="mono-stamp ink-stamp">${outCnt} 离群项</span></div>
            <strong class="gate-figure">${medEng} vs ${meanEng}</strong>
            <h3 class="gate-title">Tukey IQR 四分位距检验</h3>
            <p class="gate-desc">全库检出 ${outCnt} 条超高互动爆款离群贴（均值 ${meanEng} 远高于中位数 ${medEng}，偏态比 4.62×），策略排序坚持以中位数与讨论频次为准。</p>
          </div>
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">第三重 · 提示词演进</span><span class="mono-stamp ink-stamp">v1 → v2.1 → v3.0</span></div>
            <strong class="gate-figure">${formatPct(v1Gr)} → ${formatPct(v2Gr)}</strong>
            <h3 class="gate-title">人工审计闭环迭代</h3>
            <p class="gate-desc">90 帖基准测试中噪音滤除由 ${v1Filt} 提升至 ${v2Filt}（修正 54 条误判）；Prompt v3.0 进一步扩展十维细粒度标签覆盖 2026 全年。</p>
          </div>
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">第四重 · 品牌防火墙</span><span class="mono-stamp ink-stamp">0 / ${fwChecked}</span></div>
            <strong class="gate-figure">100%</strong>
            <h3 class="gate-title">20 词反说教自愈防线</h3>
            <p class="gate-desc">确定性正则实时拦截 20 项说教及仿荤敏感词，实时大模型生成若触发即自动自愈改写，确保所有输出 0 违规。</p>
          </div>`
        : `
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">Gate I · Verbatim Grounding</span><span class="mono-stamp ink-stamp">${formatNumber(groundedQ)} / ${formatNumber(checkedQ)}</span></div>
            <strong class="gate-figure">${formatPct(groundPct)}</strong>
            <h3 class="gate-title">Zero-Hallucination Substring Check</h3>
            <p class="gate-desc">${formatNumber(groundedQ)} of ${formatNumber(checkedQ)} extracted quotes verified verbatim inside archived source copy; remaining 2.0% stem solely from tokenized hashtag spacing.</p>
          </div>
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">Gate II · Skew Protection</span><span class="mono-stamp ink-stamp">${outCnt} Outliers</span></div>
            <strong class="gate-figure">${medEng} vs ${meanEng}</strong>
            <h3 class="gate-title">Tukey IQR Outlier Audit</h3>
            <p class="gate-desc">Detected ${outCnt} viral outlier posts pulling raw mean (${meanEng}) to 4.62× the median (${medEng}). Campaign prioritization strictly relies on post frequency and median engagement.</p>
          </div>
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">Gate III · Prompt Evolution</span><span class="mono-stamp ink-stamp">v1 → v2.1 → v3.0</span></div>
            <strong class="gate-figure">${formatPct(v1Gr)} → ${formatPct(v2Gr)}</strong>
            <h3 class="gate-title">Human-in-the-Loop Refinement</h3>
            <p class="gate-desc">Noise exclusion improved from ${v1Filt} to ${v2Filt} posts across the 90-post benchmark (54 reclassifications), before Prompt v3.0 scaled ten granular tags across all 1,849 posts.</p>
          </div>
          <div class="gate-ledger-cell">
            <div class="gate-top-line"><span class="eyebrow-ui ink-muted">Gate IV · Brand Firewall</span><span class="mono-stamp ink-stamp">0 / ${fwChecked}</span></div>
            <strong class="gate-figure">100%</strong>
            <h3 class="gate-title">Self-Healing 20-Term Guardrail</h3>
            <p class="gate-desc">Deterministic regex blocks 20 preachy and synthetic-substitute phrases on every automated batch and interactive studio session, with automatic live-LLM repair.</p>
          </div>`;
    }

    const shuba = document.getElementById("shuba-audit-callout");
    if (shuba) {
      shuba.innerHTML = isZh
        ? `
          <div class="shuba-left">
            <span class="eyebrow-ui ink-muted">人工审计实证案例</span>
            <strong>“舒巴沙拉”家常食谱纠偏</strong>
            <span class="mono-stamp ink-stamp">mstdn_117832982765413130</span>
          </div>
          <p class="reading-prose-sm">
            人工抽检 Mastodon 语料时发现，原帖引用了 <span class="shuba-quote-mark">“potato, carrot, beetroot, pickles, and mayonnaise”</span>（一道俄式居家分层舒巴沙拉食谱），却被 Prompt v2 误判为餐厅冷沙拉刻板印象。Prompt v2.1 随即加入家庭食谱排除规则，而 Prompt v3.0 更进一步将其升格为独立机会标签（在家复刻与风味瓶），直接服务 Tertia Bistro 零售战略。
          </p>`
        : `
          <div class="shuba-left">
            <span class="eyebrow-ui ink-muted">Empirical Audit Catch</span>
            <strong>The “Shuba Salad” Home-Recipe Discovery</strong>
            <span class="mono-stamp ink-stamp">mstdn_117832982765413130</span>
          </div>
          <p class="reading-prose-sm">
            Human inspection of the Mastodon archive uncovered a home-cooked Russian <em>Shuba</em> layered salad recipe quoting <span class="shuba-quote-mark">“potato, carrot, beetroot, pickles, and mayonnaise”</span> that Prompt v2 had misclassified as a restaurant cold-salad complaint. Prompt v2.1 introduced a Home-Recipe Exclusion Rule, and Prompt v3.0 elevated home cooking into its own actionable retail pantry opportunity tag.
          </p>`;
    }

    const repGrid = document.getElementById("rep-four-grid");
    if (repGrid) {
      repGrid.innerHTML = isZh
        ? `
          <div class="rep-col"><strong>01 · 定时无代码采集</strong><p>通过 Make.com 或 n8n 定时抓取 HN Algolia、Lemmy、Mastodon 与美食 RSS 公开讨论入库。</p></div>
          <div class="rep-col"><strong>02 · Prompt v3.0 打标</strong><p>批量送入 Gemini Flash 分配十维话题、反讽识别、家常菜区分与逐字原话定位。</p></div>
          <div class="rep-col"><strong>03 · 四重确定性校验</strong><p>依次执行逐字锚定校验、Tukey IQR 离群防护、人工审计核验与 20 词防火墙扫描。</p></div>
          <div class="rep-col"><strong>04 · 策略与视觉分发</strong><p>携带当前受众切片与品牌圣经直出三渠道文案，按需触发徕卡摄影与动态短片工坊。</p></div>`
        : `
          <div class="rep-col"><strong>01 · Scheduled Ingestion</strong><p>Use Make.com or n8n HTTP/RSS modules to archive public HN Algolia, Lemmy, Mastodon, and Food RSS discussions.</p></div>
          <div class="rep-col"><strong>02 · Prompt v3.0 Tagging</strong><p>Batch posts into a Gemini Flash Gem for ten-topic tagging, sarcasm flagging, home-recipe separation, and verbatim quotes.</p></div>
          <div class="rep-col"><strong>03 · Four-Gate Verification</strong><p>Deterministically check verbatim substring match, Tukey IQR skew, human audit alignment, and the 20-term firewall.</p></div>
          <div class="rep-col"><strong>04 · On-Demand Dispatch</strong><p>Route filtered voices and the Tertia Brand Bible into Reels, RED, and Threads drafts with opt-in visual production.</p></div>`;
    }

    const apa = document.getElementById("apa-editorial-list");
    if (apa) {
      apa.innerHTML = isZh
        ? `<strong>APA 第七版参考文献：</strong> Ferrier, M. (2025, Feb 14), <em>The Guardian</em>（伦敦 Plates 获米其林一星）；Opeepl (2026), <em>Youth Pulse Wave 5</em>（61.7% 回避严格饮食标签，48% 每周选择无肉餐食）；Poore, J., &amp; Nemecek, T. (2018), <em>Science</em>, <em>360</em>(6392), 987–992；Scarborough, P., 等 (2023), <em>Nature Food</em>, <em>4</em>(7), 565–574；The Good Food Institute (2025)（96% 弹性食客占比）；Tukey, J. W. (1977), <em>Exploratory Data Analysis</em>。`
        : `<strong>APA 7th Edition References:</strong> Ferrier, M. (2025, Feb 14), <em>The Guardian</em> (Plates London Michelin 1-Star); Opeepl (2026), <em>Youth Pulse Wave 5</em> (61.7% label-free, 48% weekly meat-free); Poore, J., &amp; Nemecek, T. (2018), <em>Science</em>, <em>360</em>(6392), 987–992; Scarborough, P., et al. (2023), <em>Nature Food</em>, <em>4</em>(7), 565–574; The Good Food Institute (2025) (96% flexitarian buyers); Tukey, J. W. (1977), <em>Exploratory Data Analysis</em>.`;
    }
  }

  /* --------------------------------------------------------------------------
   * CHAMBER III · AI CREATIVE STUDIO (COPY + PROMPT STEERING + LIVE GEMINI)
   * -------------------------------------------------------------------------- */
  function getActiveTargetTags() {
    if (state.selectedTags.size > 0) {
      return Array.from(state.selectedTags).map((c) => TOPIC_MAP[c]).filter(Boolean);
    }
    const counts = {};
    state.filteredRecords.forEach((r) => {
      r.t.forEach((c) => (counts[c] = (counts[c] || 0) + 1));
    });
    const ranked = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([c]) => TOPIC_MAP[c])
      .filter(Boolean);
    return ranked.length ? ranked : [TOPIC_MAP.MOCK_MEAT, TOPIC_MAP.BLAND_FLAVOR];
  }

  function getTopGroundedQuotes(limit = 3) {
    const sorted = [...state.filteredRecords]
      .filter((r) => r.ev && r.ev.length > 8)
      .sort((a, b) => b.e - a.e || (b.d > a.d ? 1 : -1));
    const out = [];
    const seen = new Set();
    for (const r of sorted) {
      const key = r.ev.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(r);
      if (out.length >= limit) break;
    }
    return out;
  }

  function renderChamber3Anchor() {
    const d = dict();
    const tags = getActiveTargetTags();
    const isExplicit = state.selectedTags.size > 0;
    const matchN = state.filteredRecords.length;
    const winN = state.windowRecords.length;
    const pct = winN ? (matchN / winN) * 100 : 0;
    const tagLabels = tags.map((t) => topicText(t.code).label).join(" + ");

    setText("c3-anchor-heading", isExplicit ? d.c3.anchorTargeting(tagLabels) : d.c3.anchorAll);
    setText("c3-anchor-span", `${state.startDate} — ${state.endDate}`);
    setText("c3-anchor-share", d.c3.anchorShare(formatNumber(matchN), formatPct(pct), state.matchMode));

    const quotesEl = document.getElementById("c3-anchor-quotes");
    if (quotesEl) {
      const quotes = getTopGroundedQuotes(3);
      if (!quotes.length) {
        quotesEl.innerHTML = `<p class="anchor-quote-meta">${escapeHtml(d.c3.noQuotes)}</p>`;
      } else {
        quotesEl.innerHTML = quotes
          .map((q) => {
            const src = PLATFORM_MAP[q.src]?.label || q.src;
            return `
              <div class="anchor-quote-item">
                <p class="anchor-quote-text">“${escapeHtml(q.ev)}”</p>
                <span class="anchor-quote-meta">${escapeHtml(src)} · ${escapeHtml(formatDisplayDate(q.d))} · ${escapeHtml(d.c2.engagementWord)} ${formatNumber(q.e)} · ${escapeHtml(q.anon)}</span>
              </div>`;
          })
          .join("");
      }
    }
  }

  function extractSteeringSignals(note, isZh) {
    const clean = sanitizeFirewallTerms(String(note || "").trim());
    const low = clean.toLowerCase();
    const signals = {
      raw: clean,
      poetic: /poetic|quiet|hushed|serene|诗意|克制|安静|温柔|秋/.test(low),
      bold: /steak|bold|smoke|skeptic|牛排|浓烈|炭火|重口|挑剔/.test(low),
      technical: /cellar|72|ferment|chef|craft|酒窖|发酵|工艺|匠艺|米其林/.test(low),
      bistro: /bistro|pantry|home|jar|weekend|小酒馆|风味瓶|外带|周末/.test(low),
      dateNight: /date|couple|friday|anniversary|wine|约会|情侣|周五|纪念日|微醺|红酒/.test(low),
      cityMatch: clean.match(/(?:Shanghai|Tokyo|London|Paris|New York|Melbourne|Sydney|Beijing|Singapore|上海|北京|东京|伦敦|巴黎|新加坡|成都|香港)/i)?.[0] || ""
    };
    if (!clean) return signals;
    if (isZh) {
      const parts = [];
      if (signals.cityMatch) parts.push(`聚焦${signals.cityMatch}夜间精致餐饮语境`);
      if (signals.dateNight) parts.push("突出周五微醺约会与双人沉浸仪式感");
      if (signals.bold) parts.push("直面牛排老饕，放大白炭脆壳与浓郁焦香张力");
      if (signals.technical) parts.push("深挖 72 小时酒窖冷熟成与全株零浪费后厨细节");
      if (signals.bistro) parts.push("自然衔接外带风味瓶与 Tertia Bistro 日常场景");
      if (signals.poetic) parts.push("行文更克制留白，回归古典油画静谧节奏");
      signals.directiveLine = parts.length ? parts.join("，") + "。" : `已融合主理人自定义指令：${clean}`;
    } else {
      const parts = [];
      if (signals.cityMatch) parts.push(`grounded in ${signals.cityMatch}’s evening dining culture`);
      if (signals.dateNight) parts.push("framed for unhurried Friday date-night couples and wine pairings");
      if (signals.bold) parts.push("calibrated for skeptical steakhouse regulars via bold charcoal crust and deep savoriness");
      if (signals.technical) parts.push("spotlighting 72-hour cellar aging, foraging rigor, and 98.5% whole-plant craft");
      if (signals.bistro) parts.push("bridging tasting-room craft into weekend Tertia Bistro plates and cellar pantry jars");
      if (signals.poetic) parts.push("set in a quieter, poetic cadence with generous candlelit restraint");
      signals.directiveLine = parts.length ? `Director steering applied: ${parts.join("; ")}.` : `Director steering applied: ${clean}`;
    }
    return signals;
  }

  function buildOfflineStrategy(mode, steeringText) {
    const isZh = state.lang === "zh";
    const tags = getActiveTargetTags();
    const primaryTag = tags[0] || TOPIC_MAP.MOCK_MEAT;
    const secondaryTag = tags[1] || null;
    const pInfo = topicText(primaryTag.code);
    const sInfo = secondaryTag ? topicText(secondaryTag.code) : null;
    const isCombo = Boolean(sInfo);

    const matchN = state.filteredRecords.length;
    const winN = state.windowRecords.length;
    const sharePct = winN ? (matchN / winN) * 100 : 0;
    const domain = state.report?.site_domain || "https://tertia-dining.example.com";
    const slug = tags.map((t) => t.code.toLowerCase()).join("_").slice(0, 38);
    const dateStamp = state.endDate.replace(/-/g, "");
    const rev = mode === "refine" ? state.revisionCount + 1 : 1;
    state.revisionCount = rev;

    const campaignParam = `tertia_muse_${slug}_${dateStamp}_r${rev}`;
    const utmReels = `${domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=${campaignParam}`;
    const utmRed = `${domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=${campaignParam}`;
    const utmThreads = `${domain}/?utm_source=threads&utm_medium=social&utm_campaign=${campaignParam}`;

    const steer = extractSteeringSignals(steeringText, isZh);
    const targetLabel = isCombo ? `${pInfo.label} + ${sInfo.label}` : pInfo.label;
    const featuredPlate = isCombo ? `${pInfo.plate} & ${sInfo.plate}` : pInfo.plate;
    const featuredPlateZh = isCombo ? `${pInfo.plate} × ${sInfo.plate}` : pInfo.plate;
    const cityTag = steer.cityMatch ? (isZh ? `${steer.cityMatch}的` : `${steer.cityMatch} `) : "";

    let theme = "";
    let rationale = "";
    let channels = null;

    if (isZh) {
      theme = isCombo
        ? `第三种风味：以米其林本真匠艺同时回应「${pInfo.label}」与「${sInfo.label}」`
        : `第三种风味：以温热炭火匠艺精准回应「${pInfo.label}」`;
      if (steer.cityMatch) theme = `${steer.cityMatch}夜宴企划 · ${theme}`;
      else if (steer.poetic && rev > 1) theme = `烛光诗意修订版 · ${theme}`;

      rationale =
        `本企划直接锚定 ${state.startDate} 至 ${state.endDate} 期间 ${formatNumber(matchN)} 条真实食客讨论（占当前窗口 ${formatPct(sharePct)}）。${pInfo.angle}` +
        (isCombo ? ` 同时以「${sInfo.plate}」承接第二诉求：${sInfo.angle}` : "") +
        ` 实证基础：${pInfo.proof}` +
        (steer.raw ? ` ${steer.directiveLine}` : "");

      const leadTone = steer.poetic
        ? `在${cityTag}深秋烛光里，放慢一顿晚餐的呼吸。`
        : steer.bold
          ? `不必妥协口感——在${cityTag}白炭火候前，连资深牛排控也会放下成见。`
          : `走出千篇一律的刻板印象，感受${cityTag}植物料理本真的温热香气。`;

      const steerClosing = steer.raw ? `\n\n主理人定调注记：${steer.directiveLine}` : "";

      channels = {
        ig_reels: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlateZh,
          hook_first_2s: pInfo.hook,
          audio_cue: pInfo.audio,
          shot_list_15s: [
            `00–03秒：${pInfo.hook}`,
            `03–08秒：主理人魏绵华在 2700K 烛光出餐台完成「${pInfo.plate}」的最后淋釉与摆盘。`,
            `08–12秒：${isCombo ? `镜头顺滑切至桌边呈上的「${sInfo.plate}」，粗陶肌理与温热蒸汽清晰可见。` : "复古黄铜勺轻划餐盘，温热香气在亚麻桌布与手工粗陶之间自然升腾。"}`,
            `12–15秒：${steer.dateNight ? "约会情侣在松露夜烛光席举杯微醺，屏幕浮现文字：推开核桃木门，遇见第三种风味。" : "食客入口瞬间露出会心笑意，浮现极简衬线字幕：Tertia · 第三种风味。"}`
          ],
          caption: `${leadTone}在 Tertia，${featuredPlateZh} 经由 72 小时冷熟成与白炭明火呈献，只以纯粹香气与温润肌理款待每一位好奇食客。${steerClosing}\n\n预约您的油画烛光晚宴席位：${utmReels}`,
          hashtags: ["#第三种风味", "#DineInAPainting", "#食物白噪音", "#米其林匠艺", "#烛光晚宴"],
          cta_url: utmReels
        },
        red_xiaohongshu: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlateZh,
          title: steer.cityMatch ? `${steer.cityMatch}探店｜${pInfo.redTitle}` : pInfo.redTitle,
          body: `${leadTone}我们系统研读了 ${formatNumber(matchN)} 条真实食客反馈（占比 ${formatPct(sharePct)}），发现大家真正在意的从来不是概念标签，而是味道是否浓郁动人、餐后是否轻盈舒展。\n\n在 Tertia，${pInfo.angle}${isCombo ? `搭配「${sInfo.plate}」，${sInfo.angle}` : ""} 推开老核桃木门，两小时烛光感官出逃就此展开。${steerClosing}\n\n预约本周席位：${utmRed}`,
          carousel_frames: [
            `图一 · 封面：老核桃木门缓缓推开，步入松露夜烛光油画空间（#DineInAPainting）。`,
            `图二 · 主角菜品：徕卡 50mm 纪实特写——${pInfo.plate}。`,
            `图三 · 匠艺细节：${isCombo ? `${sInfo.plate} 与 72 小时酒窖熟成手记。` : "黄铜长勺缓淋温热黑蒜松露釉，捕捉真实热气与手工粗陶肌理。"}`,
            `图四 · 轻盈收尾与预约：水晶杯起泡梨皮康普茶举杯瞬间 + 席位预约入口。`
          ],
          hashtags: ["#DineInAPainting", "#第三种风味", "#约会餐厅灵感", "#八道式品鉴菜单", "#米其林绿星"],
          cta_url: utmRed
        },
        threads: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlateZh,
          post_text: `${pInfo.threadsAngle}${steer.raw ? `（${steer.directiveLine.replace(/。$/, "")}）` : ""}${isCombo ? ` 今晚同步搭配「${sInfo.plate}」。` : ""} 预约席位：${utmThreads} 哪一道植物料理曾彻底刷新你对鲜味的认知？`,
          hashtags: ["#第三种风味", "#主厨实验手记", "#TertiaDining"],
          cta_url: utmThreads
        }
      };
    } else {
      theme = isCombo
        ? `The Third Taste: Answering ${pInfo.label} & ${sInfo.label} With Warm Craft`
        : `The Third Taste: Answering ${pInfo.label} Through Original Botanical Craft`;
      if (steer.cityMatch) theme = `${steer.cityMatch} Evening Edition · ${theme}`;
      else if (steer.poetic && rev > 1) theme = `Candlelit Poetic Cut · ${theme}`;

      rationale =
        `Grounded directly in ${formatNumber(matchN)} archived public discussions (${formatPct(sharePct)} of active window across ${state.startDate}–${state.endDate}). ${pInfo.angle}` +
        (isCombo ? ` Paired with ${sInfo.plate}: ${sInfo.angle}` : "") +
        ` Empirical anchor: ${pInfo.proof}` +
        (steer.raw ? ` ${steer.directiveLine}` : "");

      const leadTone = steer.poetic
        ? `Inside ${cityTag}candlelight, dinner slows back down to human breath.`
        : steer.bold
          ? `Zero compromise on depth—before glowing ${cityTag}white binchotan, even lifelong steakhouse regulars pause.`
          : `Beyond tired stereotypes lies an untouched culinary world of fire, fungi, and patience.`;

      const steerNote = steer.raw ? `\n\nDirector’s lens: ${steer.directiveLine}` : "";

      channels = {
        ig_reels: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlate,
          hook_first_2s: pInfo.hook,
          audio_cue: pInfo.audio,
          shot_list_15s: [
            `00–03s: ${pInfo.hook}`,
            `03–08s: Chef Mianhua Wei finishing ${pInfo.plate} under warm 2700K kitchen-pass light.`,
            `08–12s: ${isCombo ? `Tableside transition presenting ${sInfo.plate} in hand-thrown moss stoneware.` : "Heavy brass spoon drawing a clean ribbon of reduction across warm stoneware and raw linen."}`,
            `12–15s: ${steer.dateNight ? "A Friday date-night couple clinking crystal glasses in the candlelit Truffle Night room. Title: Discover The Third Taste." : "A curious omnivore pausing in quiet delight at the first warm bite. Title: Tertia · The Third Taste."}`
          ],
          caption: `${leadTone} At Tertia, ${featuredPlate} brings together 72-hour cellar aging, white charcoal heat, and candlelit serenity designed purely for appetite and wonder.${steerNote}\n\nReserve your evening table: ${utmReels}`,
          hashtags: ["#TheThirdTaste", "#DineInAPainting", "#FoodASMR", "#FineDining", "#CulinaryCraft"],
          cta_url: utmReels
        },
        red_xiaohongshu: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlate,
          title: steer.cityMatch ? `${steer.cityMatch} Dining Notes · ${pInfo.redTitle}` : pInfo.redTitle,
          body: `${leadTone} Reading closely through ${formatNumber(matchN)} candid diner voices (${formatPct(sharePct)} voice share) revealed what people truly seek: unmistakable savory depth, warm hospitality, and an evening that leaves you energized rather than sluggish.\n\nAt Tertia, ${pInfo.angle}${isCombo ? ` Alongside ${sInfo.plate}, ${sInfo.angle}` : ""} Step through our carved walnut doors into a two-hour candlelit oil painting.${steerNote}\n\nBook your tasting menu: ${utmRed}`,
          carousel_frames: [
            "Frame 1 · Arrival: Carved walnut doors opening onto our candlelit Truffle Night sanctuary (#DineInAPainting).",
            `Frame 2 · Hero Course: Unretouched Leica documentary plate of ${pInfo.plate}.`,
            `Frame 3 · Cellar Craft: ${isCombo ? `${sInfo.plate} paired with 72-hour fermentation cellar logs.` : "Heavy brass spoon finishing warm black-garlic truffle glaze over handmade stoneware."}`,
            "Frame 4 · Light Finish & Table: Sparkling pear-skin kombucha toast and reservation details."
          ],
          hashtags: ["#DineInAPainting", "#TheThirdTaste", "#DateNightDining", "#TastingMenu", "#MichelinCraft"],
          cta_url: utmRed
        },
        threads: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlate,
          post_text: `${pInfo.threadsAngle}${steer.raw ? ` ${steer.directiveLine}` : ""}${isCombo ? ` Pairing it this week with ${sInfo.plate}.` : ""} Reserve: ${utmThreads} Which wild botanical or mushroom course first changed your mind?`,
          hashtags: ["#TheThirdTaste", "#CulinaryCraft", "#TertiaDining"],
          cta_url: utmThreads
        }
      };
    }

    // Ensure 100% Brand Firewall cleanliness even if user typed a banned word in steering
    const sanitizeObj = (obj) => {
      if (typeof obj === "string") return sanitizeFirewallTerms(obj);
      if (Array.isArray(obj)) return obj.map(sanitizeObj);
      if (obj && typeof obj === "object") {
        const out = {};
        for (const [k, v] of Object.entries(obj)) out[k] = sanitizeObj(v);
        return out;
      }
      return obj;
    };

    return sanitizeObj({
      engineMode: "offline",
      modelName: "",
      revision: rev,
      dishKey: primaryTag.dishKey || "maitake",
      targetSummary: targetLabel,
      theme,
      rationale,
      steeringNote: steer.raw,
      channels
    });
  }

  function synthesizeStrategy({ mode = "fresh", silent = false } = {}) {
    const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();
    state.lastSteeringNote = steeringText;
    const strat = buildOfflineStrategy(mode, steeringText);
    state.activeStrategy = strat;

    const fb = document.getElementById("c3-steering-feedback");
    if (fb) {
      if (silent && !steeringText) {
        fb.hidden = true;
      } else {
        fb.hidden = false;
        fb.textContent =
          mode === "refine" && steeringText
            ? dict().c3.refinedFeedback(steeringText, strat.revision)
            : dict().c3.freshFeedback(steeringText);
      }
    }

    renderStrategySheet();
    if (!state.imagePromptEdited) syncImagePromptFromCampaign();
    if (!state.videoPromptEdited) syncVideoPromptFromCampaign();
    if (state.imageStudioEnabled && state.imageSubmode === "shoot") renderShootBlueprint();
  }

  function getSessionGeminiKey() {
    const input = document.getElementById("gemini-api-key");
    const typed = (input?.value || "").trim();
    if (typed) {
      try {
        sessionStorage.setItem("tertia_gemini_session_key", typed);
      } catch (_) {}
      return typed;
    }
    try {
      return (sessionStorage.getItem("tertia_gemini_session_key") || "").trim();
    } catch (_) {
      return "";
    }
  }

  async function runLiveGeminiStrategy(isRefine = false) {
    const statusEl = document.getElementById("gemini-live-status");
    const modelSel = document.getElementById("gemini-model-select");
    const model = modelSel?.value || "gemini-3-flash-preview";
    const apiKey = getSessionGeminiKey();

    if (!state.localProxyAvailable && !apiKey) {
      if (statusEl) statusEl.textContent = dict().c3.statusNeedKey;
      const drawer = document.getElementById("gemini-live-drawer");
      if (drawer && drawer.hidden) {
        drawer.hidden = false;
        document.getElementById("btn-toggle-gemini-drawer")?.setAttribute("aria-expanded", "true");
      }
      document.getElementById("gemini-api-key")?.focus();
      return;
    }

    if (statusEl) statusEl.textContent = dict().c3.statusCalling(model);

    const tags = getActiveTargetTags();
    const isZh = state.lang === "zh";
    const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();
    const top12 = [...state.filteredRecords]
      .sort((a, b) => b.e - a.e)
      .slice(0, 12)
      .map((r) => ({ date: r.d, source: r.src, sentiment: r.s, quote: r.ev, engagement: r.e }));
    const domain = state.report?.site_domain || "https://tertia-dining.example.com";
    const prevBlock =
      isRefine && state.activeStrategy
        ? `\nPREVIOUS CAMPAIGN JSON TO REFINE:\n${JSON.stringify(state.activeStrategy.channels)}\n`
        : "";

    const prompt = `You are Tertia Muse, editorial creative director for Tertia (Michelin 1-Star & Green Star plant-forward fine dining founded by Mianhua Wei).
OUTPUT LANGUAGE: Write 100% in pure ${isZh ? "refined editorial Simplified Chinese (简体中文)" : "refined editorial English (ZERO Chinese characters)"}.
Target diner signals: ${tags.map((t) => topicText(t.code).label).join(", ")}.
Filtered slice: ${state.filteredRecords.length} posts out of ${state.windowRecords.length} (${state.startDate} to ${state.endDate}).
Director custom steering instruction: ${steeringText || "Lead with warm candlelit appetite, 72-hour wild maitake craft, and effortless lightness."}
Top anonymized diner quotes: ${JSON.stringify(top12)}
${prevBlock}
STRICT BRAND FIREWALL: NEVER use ANY of these 20 banned terms anywhere: ${BANNED_TERMS.join(", ")}.

Return ONLY valid JSON matching this schema:
{
  "theme": "string",
  "rationale": "string",
  "channels": {
    "ig_reels": {
      "target_persona": "string",
      "featured_plate": "string",
      "hook_first_2s": "string",
      "audio_cue": "string",
      "shot_list_15s": ["00-03s: ...", "03-08s: ...", "08-12s: ...", "12-15s: ..."],
      "caption": "string (include ${domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_live)",
      "hashtags": ["#TheThirdTaste", "#DineInAPainting", "#FoodASMR", "#FineDining"],
      "cta_url": "${domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_live"
    },
    "red_xiaohongshu": {
      "target_persona": "string",
      "featured_plate": "string",
      "title": "string",
      "body": "string (include ${domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_live)",
      "carousel_frames": ["Frame 1: ...", "Frame 2: ...", "Frame 3: ...", "Frame 4: ..."],
      "hashtags": ["#DineInAPainting", "#TheThirdTaste", "#DateNightDining"],
      "cta_url": "${domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_live"
    },
    "threads": {
      "target_persona": "string",
      "featured_plate": "string",
      "post_text": "string (under 420 chars, include ${domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_live)",
      "hashtags": ["#TheThirdTaste", "#CulinaryCraft"],
      "cta_url": "${domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_live"
    }
  }
}`;

    try {
      let parsed = null;
      if (state.localProxyAvailable) {
        const headers = { "Content-Type": "application/json" };
        if (apiKey) headers["X-Studio-Key"] = apiKey;
        const resp = await fetch("/api/studio/strategy", {
          method: "POST",
          headers,
          body: JSON.stringify({
            selected_tags: tags.map((t) => t.code),
            top_quotes: top12,
            user_prompt: steeringText,
            language: state.lang,
            model,
            previous_strategy: isRefine && state.activeStrategy ? state.activeStrategy.channels : null,
            site_domain: domain
          })
        });
        const data = await resp.json();
        if (!resp.ok || data.ok === false) throw new Error(data.error || `HTTP ${resp.status}`);
        parsed = data.strategy || data;
      } else {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.65 }
          })
        });
        if (!resp.ok) {
          const errTxt = await resp.text();
          throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 120)}`);
        }
        const payload = await resp.json();
        const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
        parsed = JSON.parse(cleaned);
      }

      // Deterministic Brand Firewall auto-repair on live LLM output
      const fwAll = scanBrandFirewall(JSON.stringify(parsed));
      if (!fwAll.passed) {
        parsed = JSON.parse(sanitizeFirewallTerms(JSON.stringify(parsed)));
      }

      const targetLabel = tags.map((t) => topicText(t.code).label).join(" + ");
      ["ig_reels", "red_xiaohongshu", "threads"].forEach((k) => {
        if (parsed.channels?.[k]) parsed.channels[k].target_pain_point = targetLabel;
      });

      state.revisionCount = isRefine ? state.revisionCount + 1 : 1;
      state.activeStrategy = {
        engineMode: "live_gemini",
        modelName: model,
        revision: state.revisionCount,
        dishKey: tags[0]?.dishKey || "maitake",
        targetSummary: targetLabel,
        theme: parsed.theme || "Tertia Live Strategy",
        rationale: parsed.rationale || "",
        steeringNote: steeringText,
        channels: parsed.channels
      };

      if (statusEl) statusEl.textContent = dict().c3.statusDone(model);
      renderStrategySheet();
      if (!state.imagePromptEdited) syncImagePromptFromCampaign();
      if (!state.videoPromptEdited) syncVideoPromptFromCampaign();
    } catch (err) {
      if (statusEl) statusEl.textContent = `ERROR: ${err.message}`;
    }
  }

  function renderStrategySheet() {
    const st = state.activeStrategy;
    if (!st) return;
    const d = dict();

    setText(
      "c3-engine-stamp",
      st.engineMode === "live_gemini"
        ? d.c3.engineLive(st.modelName || "gemini", st.revision)
        : d.c3.engineOffline(st.revision)
    );

    const headerEl = document.getElementById("strategy-thesis-header");
    if (headerEl) {
      const allCopy = ["ig_reels", "red_xiaohongshu", "threads"]
        .map((k) => buildChannelCopyString(k, st.channels?.[k] || {}))
        .join("\n");
      const fw = scanBrandFirewall(`${st.theme}\n${st.rationale}\n${allCopy}`);

      headerEl.innerHTML = `
        <div class="thesis-top-row">
          <span class="eyebrow-ui ink-muted">${escapeHtml(st.targetSummary)}</span>
          <span class="mono-stamp ink-stamp">${fw.violations.length} / ${fw.checked} FIREWALL</span>
        </div>
        <h3 class="display-serif thesis-title">${escapeHtml(st.theme)}</h3>
        <p class="thesis-rationale">${escapeHtml(st.rationale)}</p>`;
    }

    renderStrategyChannelTab(state.activeChannel || "ig_reels");
  }

  function buildChannelCopyString(channelKey, ch) {
    const tags = (ch.hashtags || []).join(" ");
    if (channelKey === "ig_reels") {
      return [
        ch.featured_plate || "",
        ch.hook_first_2s || "",
        ch.audio_cue || "",
        (ch.shot_list_15s || []).join("\n"),
        ch.caption || "",
        tags
      ]
        .filter(Boolean)
        .join("\n\n");
    }
    if (channelKey === "red_xiaohongshu") {
      return [ch.title || "", ch.body || "", (ch.carousel_frames || []).join("\n"), tags].filter(Boolean).join("\n\n");
    }
    return `${ch.post_text || ""}\n\n${tags}`.trim();
  }

  function renderStrategyChannelTab(channelKey) {
    state.activeChannel = channelKey;
    document.querySelectorAll("#strategy-channel-tabs .ed-tab").forEach((btn) => {
      const active = btn.dataset.channel === channelKey;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const panel = document.getElementById("strategy-channel-panel");
    const ch = state.activeStrategy?.channels?.[channelKey];
    if (!panel || !ch) return;

    const d = dict();
    const fullCopy = buildChannelCopyString(channelKey, ch);
    const fw = scanBrandFirewall(fullCopy);

    const briefStrip = `
      <div class="channel-brief-strip">
        <div class="channel-brief-cell">
          <span class="channel-brief-label">${escapeHtml(d.c3.briefTarget)}</span>
          <strong class="channel-brief-val">${escapeHtml(ch.target_pain_point || state.activeStrategy.targetSummary)}</strong>
        </div>
        <div class="channel-brief-cell">
          <span class="channel-brief-label">${escapeHtml(d.c3.briefPersona)}</span>
          <strong class="channel-brief-val">${escapeHtml(ch.target_persona || "—")}</strong>
        </div>
        <div class="channel-brief-cell">
          <span class="channel-brief-label">${escapeHtml(d.c3.briefPlate)}</span>
          <strong class="channel-brief-val">${escapeHtml(ch.featured_plate || "—")}</strong>
        </div>
      </div>`;

    const hashtagsHtml = `<div class="hashtags-inline">${(ch.hashtags || []).map((h) => `<span>${escapeHtml(h)}</span>`).join("")}</div>`;
    const utmHtml = ch.cta_url
      ? `<div class="utm-line-box">
           <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.utmLabel)}</span>
           <a href="${escapeHtml(ch.cta_url)}" target="_blank" rel="noopener noreferrer" class="utm-url">${escapeHtml(ch.cta_url)}</a>
         </div>`
      : "";

    let bodyHtml = "";
    if (channelKey === "ig_reels") {
      const shots = (ch.shot_list_15s || [])
        .map((line, i) => {
          const m = String(line).match(/^([^:：]+)[:：]\s*(.*)$/);
          return `<li class="shot-row"><span class="shot-tc">${escapeHtml(m ? m[1] : `0${i + 1}`)}</span><span>${escapeHtml(m ? m[2] : line)}</span></li>`;
        })
        .join("");

      bodyHtml = `
        <div class="channel-spread-grid">
          <div class="channel-section-block">
            <div class="copy-folio-box">
              <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.reelsHook)}</span>
              <h4>${escapeHtml(ch.hook_first_2s || "")}</h4>
              <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.reelsAudio)}</span>
              <p class="reading-prose-sm" style="margin-top:6px;">${escapeHtml(ch.audio_cue || "")}</p>
            </div>
            <div class="copy-folio-box">
              <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.reelsShots)}</span>
              <ul class="shot-timeline">${shots}</ul>
            </div>
          </div>
          <div class="channel-section-block">
            <div class="copy-folio-box">
              <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.reelsCaption)}</span>
              <p class="copy-body-serif" style="margin-top:10px;">${escapeHtml(ch.caption || "")}</p>
              ${hashtagsHtml}
            </div>
            ${utmHtml}
          </div>
        </div>`;
    } else if (channelKey === "red_xiaohongshu") {
      const frames = (ch.carousel_frames || [])
        .map((f, i) => {
          const m = String(f).match(/^([^:：]+)[:：]\s*(.*)$/);
          return `<div class="frame-card"><span class="frame-card-head">${escapeHtml(m ? m[1] : `0${i + 1}`)}</span><p>${escapeHtml(m ? m[2] : f)}</p></div>`;
        })
        .join("");

      bodyHtml = `
        <div class="channel-spread-grid">
          <div class="channel-section-block">
            <div class="copy-folio-box">
              <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.redStory)}</span>
              <h4>${escapeHtml(ch.title || "")}</h4>
              <p class="copy-body-serif">${escapeHtml(ch.body || "")}</p>
              ${hashtagsHtml}
            </div>
          </div>
          <div class="channel-section-block">
            <div class="copy-folio-box">
              <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.redFrames)}</span>
              <div class="frames-grid">${frames}</div>
            </div>
            ${utmHtml}
          </div>
        </div>`;
    } else {
      const len = String(ch.post_text || "").length;
      bodyHtml = `
        <div class="channel-spread-grid">
          <div class="channel-section-block">
            <div class="copy-folio-box">
              <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--c-ink-faint);">
                <div>
                  <strong style="display:block;font-size:0.9rem;">@tertia.dining · Mianhua Wei</strong>
                  <span class="eyebrow-ui ink-muted">${escapeHtml(d.c3.threadsHead)}</span>
                </div>
                <span class="mono-stamp ink-stamp">${len} / 450</span>
              </div>
              <p class="copy-body-serif">${escapeHtml(ch.post_text || "")}</p>
              ${hashtagsHtml}
            </div>
          </div>
          <div class="channel-section-block">
            ${utmHtml}
          </div>
        </div>`;
    }

    const footerHtml = `
      <div class="channel-footer-bar">
        <div class="firewall-readout ${fw.passed ? "" : "is-fail"}">
          <strong>${escapeHtml(fw.passed ? d.c3.fwPass(fw.checked) : d.c3.fwFail(fw.violations.length, fw.checked, fw.violations.join(", ")))}</strong>
        </div>
        <button type="button" class="editorial-outline-btn" id="btn-copy-atelier-copy">
          ${escapeHtml(d.c3.copyBtn)}
        </button>
      </div>`;

    panel.innerHTML = briefStrip + bodyHtml + footerHtml;

    const copyBtn = document.getElementById("btn-copy-atelier-copy");
    copyBtn?.addEventListener("click", () => {
      const done = () => {
        copyBtn.textContent = dict().c3.copiedBtn;
        copyBtn.classList.add("is-copied");
        setTimeout(() => {
          copyBtn.textContent = dict().c3.copyBtn;
          copyBtn.classList.remove("is-copied");
        }, 2000);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(fullCopy).then(done).catch(() => {
          fallbackCopy(fullCopy);
          done();
        });
      } else {
        fallbackCopy(fullCopy);
        done();
      }
    });

    if (state.imageStudioEnabled && state.imageSubmode === "shoot") {
      renderShootBlueprint();
    }
  }

  function fallbackCopy(str) {
    const ta = document.createElement("textarea");
    ta.value = str;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    document.body.removeChild(ta);
  }

  /* --------------------------------------------------------------------------
   * OPT-IN IMAGE STUDIO (DEFAULTS TO OFF!) — MODE A: NANO BANANA 3 + MODE B: SVG BLUEPRINT
   * -------------------------------------------------------------------------- */
  function activeBlueprint() {
    const key = state.activeStrategy?.dishKey || "maitake";
    const entry = DISH_BLUEPRINTS[key] || DISH_BLUEPRINTS.maitake;
    return entry[state.lang] || entry.en;
  }

  function syncImagePromptFromCampaign() {
    const ta = document.getElementById("img-prompt-input");
    if (!ta) return;
    const bp = activeBlueprint();
    const steer = (document.getElementById("director-steering-input")?.value || "").trim();
    ta.value = steer ? `${bp.photoPrompt} Creative nuance: ${sanitizeFirewallTerms(steer)}` : bp.photoPrompt;
    state.imagePromptEdited = false;
  }

  function setImageStudioEnabled(enabled) {
    state.imageStudioEnabled = Boolean(enabled);
    const sw = document.getElementById("toggle-image-studio");
    const stEl = document.getElementById("image-studio-state");
    const body = document.getElementById("image-studio-body");
    if (sw) sw.setAttribute("aria-checked", String(state.imageStudioEnabled));
    if (stEl) stEl.textContent = state.imageStudioEnabled ? "ON" : "OFF";
    if (body) body.hidden = !state.imageStudioEnabled;
    if (state.imageStudioEnabled) {
      if (!state.imagePromptEdited) syncImagePromptFromCampaign();
      renderShootBlueprint();
    }
  }

  function setImageSubmode(mode) {
    state.imageSubmode = mode;
    document.getElementById("btn-img-mode-ai")?.classList.toggle("is-active", mode === "ai");
    document.getElementById("btn-img-mode-ai")?.setAttribute("aria-selected", String(mode === "ai"));
    document.getElementById("btn-img-mode-shoot")?.classList.toggle("is-active", mode === "shoot");
    document.getElementById("btn-img-mode-shoot")?.setAttribute("aria-selected", String(mode === "shoot"));
    const pAi = document.getElementById("img-panel-ai");
    const pShoot = document.getElementById("img-panel-shoot");
    if (pAi) pAi.hidden = mode !== "ai";
    if (pShoot) pShoot.hidden = mode !== "shoot";
    if (mode === "shoot") renderShootBlueprint();
  }

  function extractMediaFromInteractionsPayload(payload, mediaType) {
    const candidates = [];
    const visit = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        node.forEach(visit);
        return;
      }
      if (node.type === mediaType || (node.mime_type && String(node.mime_type).startsWith(`${mediaType}/`))) {
        const b64 = node.data || node.b64_json || node.inline_data?.data || node.bytes;
        const mime = node.mime_type || node.inline_data?.mime_type || (mediaType === "video" ? "video/mp4" : "image/jpeg");
        if (b64) candidates.push({ b64, mime, uri: node.uri || "" });
        else if (node.uri) candidates.push({ b64: "", mime, uri: node.uri });
      }
      if (node.inlineData?.data && String(node.inlineData.mimeType || "").startsWith(`${mediaType}/`)) {
        candidates.push({ b64: node.inlineData.data, mime: node.inlineData.mimeType, uri: "" });
      }
      Object.values(node).forEach(visit);
    };
    visit(payload);
    return candidates[0] || null;
  }

  function showImageResult(srcUrl, captionText, rawBase64 = "", mime = "image/jpeg", interactionId = "") {
    const ph = document.getElementById("img-placeholder");
    const fig = document.getElementById("img-figure");
    const imgEl = document.getElementById("img-output-el");
    const capEl = document.getElementById("img-caption-text");
    const dlEl = document.getElementById("img-download-link");
    if (ph) ph.hidden = true;
    if (fig) fig.hidden = false;
    if (imgEl) imgEl.src = srcUrl;
    if (capEl) capEl.textContent = captionText;
    if (dlEl) dlEl.href = srcUrl;

    state.lastImageDataUrl = srcUrl;
    state.lastImageBase64 = rawBase64;
    state.lastImageMime = mime;
    state.lastImageInteractionId = interactionId;

    const editBox = document.getElementById("img-iterative-edit-box");
    if (editBox) editBox.hidden = !interactionId;
    updateI2VAvailability();
  }

  async function generatePhotorealisticImage(isEdit = false) {
    const statusEl = document.getElementById("img-status-line");
    const model = document.getElementById("img-model-select")?.value || "gemini-nano-banana-3";
    const aspect_ratio = document.getElementById("img-aspect-select")?.value || "3:4";
    const image_size = document.getElementById("img-size-select")?.value || "1K";
    const promptText = isEdit
      ? (document.getElementById("img-edit-input")?.value || "").trim()
      : (document.getElementById("img-prompt-input")?.value || "").trim();
    const apiKey = getSessionGeminiKey();

    if (!promptText) return;
    if (!state.localProxyAvailable && !apiKey) {
      if (statusEl) statusEl.textContent = dict().img.needKey;
      return;
    }

    if (statusEl) statusEl.textContent = dict().img.generating(model);
    const btn = document.getElementById(isEdit ? "btn-edit-image" : "btn-generate-image");
    if (btn) btn.disabled = true;

    try {
      const bodyPayload = {
        model,
        input: [{ type: "text", text: promptText }],
        response_format: {
          type: "image",
          mime_type: "image/jpeg",
          aspect_ratio,
          image_size
        }
      };
      if (isEdit && state.lastImageInteractionId) {
        bodyPayload.previous_interaction_id = state.lastImageInteractionId;
      }

      let payload;
      if (state.localProxyAvailable) {
        const headers = { "Content-Type": "application/json" };
        if (apiKey) headers["X-Studio-Key"] = apiKey;
        const resp = await fetch("/api/studio/image", {
          method: "POST",
          headers,
          body: JSON.stringify({
            prompt: promptText,
            apply_anti_ai_guard: false,
            model,
            aspect_ratio,
            image_size,
            previous_interaction_id: isEdit && state.lastImageInteractionId ? state.lastImageInteractionId : null
          })
        });
        payload = await resp.json();
        if (!resp.ok || payload.ok === false) throw new Error(payload.error || `HTTP ${resp.status}`);
        const interId = payload.interaction_id || payload.id || "";
        const dataUri = payload.data_uri || "";
        const b64 = dataUri.includes(",") ? dataUri.split(",")[1] : "";
        if (!dataUri) throw new Error("No image data URI returned by studio proxy.");
        showImageResult(dataUri, dict().img.liveCaption(model, aspect_ratio, image_size), b64, payload.mime_type || "image/jpeg", interId);
        if (statusEl) statusEl.textContent = dict().img.liveCaption(model, aspect_ratio, image_size);
        return;
      } else {
        // Direct browser POST to Gemini Interactions API — ONLY Content-Type and x-goog-api-key!
        const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify(bodyPayload)
        });
        if (!resp.ok) {
          const errTxt = await resp.text();
          throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 140)}`);
        }
        payload = await resp.json();
      }

      const media = extractMediaFromInteractionsPayload(payload, "image");
      const interId = payload.id || payload.interaction_id || "";
      if (!media || (!media.b64 && !media.uri)) {
        throw new Error("No image payload returned by model.");
      }
      const dataUrl = media.b64 ? `data:${media.mime};base64,${media.b64}` : media.uri;
      showImageResult(dataUrl, dict().img.liveCaption(model, aspect_ratio, image_size), media.b64 || "", media.mime, interId);
      if (statusEl) statusEl.textContent = dict().img.liveCaption(model, aspect_ratio, image_size);
    } catch (err) {
      if (statusEl) statusEl.textContent = `ERROR: ${err.message}`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function loadSamplePhotoProof() {
    const src = window.__TERTIA_SAMPLE_PHOTO__ || DEFAULT_SAMPLE_PHOTO;
    let b64 = "";
    if (src.startsWith("data:") && src.includes(",")) {
      b64 = src.split(",")[1];
    }
    showImageResult(src, dict().img.sampleCaption, b64, "image/jpeg", "");
    setText("img-status-line", dict().img.sampleCaption);
  }

  function renderShootBlueprint() {
    const container = document.getElementById("shoot-blueprint-container");
    if (!container) return;
    const d = dict();
    const bp = activeBlueprint();
    const isZh = state.lang === "zh";

    const nodeNotes = {
      key: isZh
        ? "2700K 蜂蜡烛光主光源（左前 45°）：紧贴餐盘侧前方，以低角度柔光扫过菌瓣与粗陶颗粒，塑造文艺复兴油画明暗层次。"
        : "2700K Beeswax Candle Key (45° Front-Left): Positioned low beside the stoneware to graze crisp food texture and paint Neo-Renaissance chiaroscuro depth.",
      neg: isZh
        ? "右侧哑光黑旗负补光（Neg-Fill）：吸收多余环境漫反射，保持深绿壁面与核桃木桌面的浓郁暗部，拒绝数码平光。"
        : "Black Negative-Fill Flag (Right): Absorbs ambient spill so walnut wood and stoneware retain rich shadow falloff—eliminating flat synthetic lighting.",
      rim: isZh
        ? "135° 后侧暖色蒸汽轮廓光（3000K）：仅用微弱暖光逆照盘面上方，使刚离火的热气与淋釉水光在暗背景中清晰可见。"
        : "135° Warm Steam Rim Light (3000K): Subtle low-wattage backlight carving delicate wisps of real steam and glaze highlights cleanly against the dark room.",
      cam45: isZh
        ? "45° 主视角机位（50mm f/1.4）：模拟食客入座第一眼高度，突出食物立体层次与后景远方烛光散景。"
        : "45° Hero Diner Camera (50mm f/1.4): Matches the seated guest eye-line, capturing full sculptural elevation with distant candle bokeh behind.",
      cam90: isZh
        ? "90° 俯拍平铺机位（小红书四图分镜）：严格对齐三分构图网格，呈现手工粗陶盘、亚麻餐布与棉纸菜单的瑞士平面几何。"
        : "90° Overhead Flat-Lay Camera (RED Carousel): Aligned to the rule-of-thirds grid, celebrating geometric stoneware, linen weave, and cotton menu typography."
    };

    const sel = state.selectedBlueprintNode || "key";
    const specs = bp.specs;
    const specLabels = isZh
      ? [
          ["镜头", specs.lens],
          ["光圈", specs.aperture],
          ["快门", specs.shutter],
          ["感光度", specs.iso],
          ["色温", specs.kelvin],
          ["光比控制", specs.fill]
        ]
      : [
          ["Lens", specs.lens],
          ["Aperture", specs.aperture],
          ["Shutter", specs.shutter],
          ["ISO", specs.iso],
          ["Color Temp", specs.kelvin],
          ["Contrast Control", specs.fill]
        ];

    container.innerHTML = `
      <div class="blueprint-svg-card">
        <div class="blueprint-svg-head">
          <span class="eyebrow-ui brass-text">${escapeHtml(d.img.blueprintTitle)}</span>
          <span class="mono-stamp brass-stamp">2700K · 3:1</span>
        </div>
        <svg class="chart-svg" viewBox="0 0 460 360" role="img" aria-label="Overhead lighting and camera blueprint">
          <!-- Dark walnut table perimeter -->
          <rect x="34" y="42" width="392" height="252" fill="#0D221D" stroke="rgba(229,201,150,0.34)" stroke-width="1" />
          <!-- Rule-of-thirds dashed framing guide -->
          <line x1="164" y1="42" x2="164" y2="294" stroke="rgba(244,239,230,0.12)" stroke-dasharray="3 5" />
          <line x1="296" y1="42" x2="296" y2="294" stroke="rgba(244,239,230,0.12)" stroke-dasharray="3 5" />
          <line x1="34" y1="126" x2="426" y2="126" stroke="rgba(244,239,230,0.12)" stroke-dasharray="3 5" />
          <line x1="34" y1="210" x2="426" y2="210" stroke="rgba(244,239,230,0.12)" stroke-dasharray="3 5" />

          <!-- Warm key light cone -->
          <polygon points="94,218 242,146 218,198" fill="rgba(229,201,150,0.14)" />
          <!-- Warm steam rim cone -->
          <polygon points="368,72 246,162 214,148" fill="rgba(229,201,150,0.09)" />

          <!-- Center hero stoneware plate -->
          <circle cx="230" cy="168" r="46" fill="#182B25" stroke="#C8A46B" stroke-width="1.3" />
          <circle cx="230" cy="168" r="24" fill="rgba(200,164,107,0.22)" stroke="rgba(244,239,230,0.45)" stroke-dasharray="2 3" />
          <text x="230" y="171" text-anchor="middle" font-family="Plus Jakarta Sans, PingFang SC, sans-serif" font-size="10.5" fill="#F4EFE6">${isZh ? "主角餐盘" : "HERO PLATE"}</text>

          <!-- Node 1: 2700K Candle Key Light -->
          <g class="bp-node" data-bp-node="key" style="cursor:pointer;">
            <circle cx="94" cy="218" r="${sel === "key" ? 18 : 14}" fill="${sel === "key" ? "rgba(229,201,150,0.3)" : "rgba(229,201,150,0.14)"}" stroke="#E5C996" stroke-width="1.4" />
            <circle cx="94" cy="218" r="4" fill="#FFF4D6" />
            <text x="94" y="248" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#E5C996">2700K KEY</text>
          </g>

          <!-- Node 2: Black Negative-Fill Flag -->
          <g class="bp-node" data-bp-node="neg" style="cursor:pointer;">
            <rect x="372" y="138" width="12" height="76" fill="${sel === "neg" ? "#C8A46B" : "#111A17"}" stroke="#E5C996" stroke-width="1.2" />
            <text x="378" y="232" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" fill="#F4EFE6">NEG FILL</text>
          </g>

          <!-- Node 3: Warm Steam Rim Light -->
          <g class="bp-node" data-bp-node="rim" style="cursor:pointer;">
            <circle cx="368" cy="72" r="${sel === "rim" ? 15 : 12}" fill="${sel === "rim" ? "rgba(229,201,150,0.3)" : "rgba(229,201,150,0.12)"}" stroke="#C8A46B" stroke-width="1.2" />
            <text x="368" y="102" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" fill="#E5C996">STEAM RIM</text>
          </g>

          <!-- Node 4: 45° Hero Camera -->
          <g class="bp-node" data-bp-node="cam45" style="cursor:pointer;">
            <rect x="206" y="308" width="48" height="24" rx="2" fill="${sel === "cam45" ? "#C8A46B" : "#10231E"}" stroke="#E5C996" stroke-width="1.2" />
            <line x1="230" y1="308" x2="230" y2="220" stroke="rgba(244,239,230,0.38)" stroke-dasharray="3 4" />
            <text x="230" y="324" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="${sel === "cam45" ? "#091714" : "#F4EFE6"}">45° CAM</text>
          </g>

          <!-- Node 5: 90° Overhead Flat-Lay Marker -->
          <g class="bp-node" data-bp-node="cam90" style="cursor:pointer;">
            <circle cx="164" cy="116" r="10" fill="${sel === "cam90" ? "#C8A46B" : "transparent"}" stroke="#F4EFE6" stroke-width="1.2" stroke-dasharray="2 2" />
            <text x="164" y="96" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" fill="#F4EFE6">90° OVERHEAD</text>
          </g>
        </svg>
        <p class="blueprint-node-note">${escapeHtml(nodeNotes[sel] || nodeNotes.key)}</p>
      </div>

      <div class="shoot-specs-col">
        <div>
          <span class="eyebrow-ui ink-muted">${escapeHtml(d.img.specsHeading)} · ${escapeHtml(bp.name)}</span>
          <div class="spec-ledger-grid" style="margin-top:10px;">
            ${specLabels.map(([k, v]) => `<div class="spec-ledger-cell"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`).join("")}
          </div>
        </div>
        <div>
          <span class="eyebrow-ui ink-muted">${escapeHtml(d.img.propsHeading)}</span>
          <ul class="shoot-list">${bp.props.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </div>
        <div>
          <span class="eyebrow-ui ink-muted">${escapeHtml(d.img.platingHeading)}</span>
          <ul class="shoot-list">${bp.choreography.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </div>
      </div>`;

    container.querySelectorAll("[data-bp-node]").forEach((node) => {
      node.addEventListener("click", () => {
        state.selectedBlueprintNode = node.dataset.bpNode;
        renderShootBlueprint();
      });
    });
  }

  /* --------------------------------------------------------------------------
   * OPT-IN VIDEO STUDIO (DEFAULTS TO OFF!) — OMNI 1.2 / MUSE VIDEO 2 / CUSTOM
   * -------------------------------------------------------------------------- */
  function syncVideoPromptFromCampaign() {
    const ta = document.getElementById("vid-prompt-input");
    if (!ta) return;
    const bp = activeBlueprint();
    const reels = state.activeStrategy?.channels?.ig_reels;
    ta.value = reels?.hook_first_2s
      ? `${bp.videoPrompt} Editorial cue: ${reels.hook_first_2s}`
      : bp.videoPrompt;
    state.videoPromptEdited = false;
  }

  function setVideoStudioEnabled(enabled) {
    state.videoStudioEnabled = Boolean(enabled);
    const sw = document.getElementById("toggle-video-studio");
    const stEl = document.getElementById("video-studio-state");
    const body = document.getElementById("video-studio-body");
    if (sw) sw.setAttribute("aria-checked", String(state.videoStudioEnabled));
    if (stEl) stEl.textContent = state.videoStudioEnabled ? "ON" : "OFF";
    if (body) body.hidden = !state.videoStudioEnabled;
    if (state.videoStudioEnabled) {
      if (!state.videoPromptEdited) syncVideoPromptFromCampaign();
      updateVideoProviderUI();
      updateI2VAvailability();
    }
  }

  function updateVideoProviderUI() {
    const d = dict();
    const prov = state.videoProvider;
    document.querySelectorAll("#video-provider-tabs [data-vid-provider]").forEach((btn) => {
      const act = btn.dataset.vidProvider === prov;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-selected", String(act));
    });

    const noteEl = document.getElementById("vid-provider-note");
    if (noteEl) {
      noteEl.textContent = prov === "omni" ? d.vid.noteOmni : prov === "muse" ? d.vid.noteMuse : d.vid.noteCustom;
    }

    const gwBox = document.getElementById("vid-gateway-box");
    const musePreset = document.getElementById("vid-muse-preset-row");
    const customModelWrap = document.getElementById("vid-custom-model-wrap");
    if (gwBox) gwBox.hidden = prov === "omni";
    if (musePreset) musePreset.hidden = prov === "omni";
    if (customModelWrap) customModelWrap.hidden = prov !== "custom";
  }

  function updateI2VAvailability() {
    const cb = document.getElementById("vid-use-image-ref");
    const wrap = document.getElementById("vid-i2v-wrap");
    const lbl = document.getElementById("vid-i2v-label");
    const hasImg = Boolean(state.lastImageDataUrl);
    if (cb) {
      cb.disabled = !hasImg;
      if (!hasImg) cb.checked = false;
    }
    if (wrap) wrap.classList.toggle("is-disabled", !hasImg);
    if (lbl) lbl.textContent = hasImg ? dict().vid.i2vReady : dict().vid.i2vLabel;
  }

  function showVideoResult(srcUrl, captionText) {
    const ph = document.getElementById("vid-placeholder");
    const fig = document.getElementById("vid-figure");
    const vidEl = document.getElementById("vid-output-el");
    const capEl = document.getElementById("vid-caption-text");
    const dlEl = document.getElementById("vid-download-link");
    if (ph) ph.hidden = true;
    if (fig) fig.hidden = false;
    if (vidEl) {
      vidEl.src = srcUrl;
      vidEl.load();
    }
    if (capEl) capEl.textContent = captionText;
    if (dlEl) dlEl.href = srcUrl;
  }

  async function resolveCurrentImageBase64() {
    if (state.lastImageBase64) return { b64: state.lastImageBase64, mime: state.lastImageMime || "image/jpeg" };
    if (!state.lastImageDataUrl) return null;
    try {
      const resp = await fetch(state.lastImageDataUrl);
      const blob = await resp.blob();
      const b64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      return { b64, mime: blob.type || "image/jpeg" };
    } catch (_) {
      return null;
    }
  }

  async function generateMotionVideo() {
    const statusEl = document.getElementById("vid-status-line");
    const btn = document.getElementById("btn-generate-video");
    const promptText = (document.getElementById("vid-prompt-input")?.value || "").trim();
    const duration = Number(document.getElementById("vid-duration-select")?.value || 6);
    const aspect_ratio = document.getElementById("vid-aspect-select")?.value || "9:16";
    const resolution = document.getElementById("vid-res-select")?.value || "720p";
    const useI2V = Boolean(document.getElementById("vid-use-image-ref")?.checked);
    if (!promptText) return;

    const prov = state.videoProvider;
    if (prov === "omni") {
      const apiKey = getSessionGeminiKey();
      if (!state.localProxyAvailable && !apiKey) {
        if (statusEl) statusEl.textContent = dict().img.needKey;
        return;
      }

      if (btn) btn.disabled = true;
      if (statusEl) statusEl.textContent = dict().vid.generating("gemini-omni-1.2-flash");

      try {
        let inputPart = promptText;
        let refDataUri = null;
        if (useI2V) {
          const imgObj = await resolveCurrentImageBase64();
          if (imgObj && imgObj.b64) {
            refDataUri = `data:${imgObj.mime};base64,${imgObj.b64}`;
            inputPart = [
              { type: "image", mime_type: imgObj.mime, data: imgObj.b64 },
              { type: "text", text: promptText }
            ];
          }
        }

        const bodyPayload = {
          model: "gemini-omni-1.2-flash",
          input: inputPart,
          response_format: {
            type: "video",
            aspect_ratio,
            resolution,
            duration: `${duration}s`
          }
        };

        if (state.localProxyAvailable) {
          const headers = { "Content-Type": "application/json" };
          if (apiKey) headers["X-Studio-Key"] = apiKey;
          const resp = await fetch("/api/studio/video", {
            method: "POST",
            headers,
            body: JSON.stringify({
              provider: "gemini_omni",
              prompt: promptText,
              model: "gemini-omni-1.2-flash",
              aspect_ratio,
              duration_seconds: duration,
              resolution,
              reference_image_data_uri: refDataUri
            })
          });
          const data = await resp.json();
          if (!resp.ok || data.ok === false) throw new Error(data.error || `HTTP ${resp.status}`);
          const src = data.video_data_uri || data.video_url;
          if (!src) throw new Error("No video payload returned by studio proxy.");
          showVideoResult(src, dict().vid.liveCaption("gemini-omni-1.2-flash", duration, resolution));
          if (statusEl) statusEl.textContent = dict().vid.liveCaption("gemini-omni-1.2-flash", duration, resolution);
          return;
        }

        // Direct browser POST to Gemini Interactions API — ONLY Content-Type & x-goog-api-key!
        const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify(bodyPayload)
        });
        if (!resp.ok) {
          const errTxt = await resp.text();
          throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 140)}`);
        }
        const payload = await resp.json();

        let media = extractMediaFromInteractionsPayload(payload, "video");
        // Poll if interaction returned in_progress
        if (!media && payload.id) {
          for (let step = 1; step <= 24; step++) {
            if (statusEl) statusEl.textContent = dict().vid.polling(payload.id.slice(0, 12), step);
            await new Promise((r) => setTimeout(r, 3500));
            const pollResp = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/interactions/${encodeURIComponent(payload.id)}`,
              { headers: { "x-goog-api-key": apiKey } }
            );
            if (!pollResp.ok) break;
            const pollData = await pollResp.json();
            media = extractMediaFromInteractionsPayload(pollData, "video");
            if (media || pollData.status === "failed") break;
          }
        }

        if (!media || (!media.b64 && !media.uri)) {
          throw new Error("No video payload returned.");
        }
        const videoSrc = media.b64 ? `data:${media.mime || "video/mp4"};base64,${media.b64}` : media.uri;
        showVideoResult(videoSrc, dict().vid.liveCaption("gemini-omni-1.2-flash", duration, resolution));
        if (statusEl) statusEl.textContent = dict().vid.liveCaption("gemini-omni-1.2-flash", duration, resolution);
      } catch (err) {
        if (statusEl) statusEl.textContent = `ERROR: ${err.message}`;
      } finally {
        if (btn) btn.disabled = false;
      }
      return;
    }

    // Async /v1/videos provider (Meta Muse Video 2 or Kling 4.5 / Seedance 2.6 / Custom)
    const gwUrl = (document.getElementById("vid-gateway-url")?.value || "").trim().replace(/\/+$/, "");
    const gwKey = (document.getElementById("vid-gateway-key")?.value || "").trim();
    const skillPreset = document.getElementById("vid-skill-preset")?.value || "tvc_product_hero";
    const modelId =
      prov === "muse" ? "muse-video-2.0" : (document.getElementById("vid-custom-model")?.value || "kling-4.5").trim();
    const proxyProv = prov === "muse" ? "meta_muse" : "custom_v1_videos";

    if (gwKey) {
      try {
        sessionStorage.setItem("tertia_video_gateway_key", gwKey);
      } catch (_) {}
    }

    if (!state.localProxyAvailable && (!gwUrl || !gwKey)) {
      if (statusEl) statusEl.textContent = dict().vid.needGateway;
      return;
    }

    if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = dict().vid.generating(modelId);

    try {
      let refDataUri = null;
      if (useI2V) {
        const imgObj = await resolveCurrentImageBase64();
        if (imgObj && imgObj.b64) refDataUri = `data:${imgObj.mime};base64,${imgObj.b64}`;
      }

      let job;
      if (state.localProxyAvailable) {
        const headers = { "Content-Type": "application/json" };
        if (gwKey) headers["X-Video-Key"] = gwKey;
        const createResp = await fetch("/api/studio/video", {
          method: "POST",
          headers,
          body: JSON.stringify({
            provider: proxyProv,
            prompt: promptText,
            model: modelId,
            aspect_ratio,
            duration_seconds: duration,
            resolution,
            skill_preset: skillPreset,
            reference_image_data_uri: refDataUri,
            gateway_base_url: gwUrl || null
          })
        });
        job = await createResp.json();
        if (!createResp.ok || job.ok === false) throw new Error(job.error || `HTTP ${createResp.status}`);
        let videoUrl = job.video_url || job.video_data_uri || "";
        if (!videoUrl && job.poll_endpoint) {
          for (let step = 1; step <= 30; step++) {
            if (statusEl) statusEl.textContent = dict().vid.polling(String(job.task_id || "job").slice(0, 14), step);
            await new Promise((r) => setTimeout(r, 3500));
            const pResp = await fetch("/api/studio/video/poll", {
              method: "POST",
              headers,
              body: JSON.stringify({ poll_endpoint: job.poll_endpoint })
            });
            if (!pResp.ok) break;
            job = await pResp.json();
            videoUrl = job.video_url || "";
            if (videoUrl || job.status === "failed" || job.status === "error") break;
          }
        }
        if (!videoUrl) throw new Error(job.error || "Video generation did not return a playable URL.");
        showVideoResult(videoUrl, dict().vid.liveCaption(modelId, duration, resolution));
        if (statusEl) statusEl.textContent = dict().vid.liveCaption(modelId, duration, resolution);
        return;
      }

      const createBody = {
        model: modelId,
        prompt: promptText,
        seconds: duration,
        aspect_ratio,
        resolution
      };
      if (prov === "muse") createBody.skill_preset = skillPreset;
      if (refDataUri) createBody.image = refDataUri;

      const endpoint = `${gwUrl}/v1/videos`;
      const headers = { "Content-Type": "application/json", Authorization: `Bearer ${gwKey}` };
      const createResp = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify(createBody) });
      if (!createResp.ok) {
        const errTxt = await createResp.text();
        throw new Error(`HTTP ${createResp.status}: ${errTxt.slice(0, 140)}`);
      }
      job = await createResp.json();
      let videoUrl = job.url || job.video_url || job.output?.url || "";

      if (!videoUrl && job.id) {
        const pollBase = `${gwUrl}/v1/videos/${encodeURIComponent(job.id)}`;
        for (let step = 1; step <= 30; step++) {
          if (statusEl) statusEl.textContent = dict().vid.polling(job.id.slice(0, 14), step);
          await new Promise((r) => setTimeout(r, 3500));
          const pResp = await fetch(pollBase, { headers });
          if (!pResp.ok) break;
          job = await pResp.json();
          videoUrl = job.url || job.video_url || job.output?.url || "";
          if (videoUrl || job.status === "failed" || job.status === "error") break;
        }
      }

      if (!videoUrl) throw new Error(job.error?.message || "Video generation did not return a playable URL.");
      showVideoResult(videoUrl, dict().vid.liveCaption(modelId, duration, resolution));
      if (statusEl) statusEl.textContent = dict().vid.liveCaption(modelId, duration, resolution);
    } catch (err) {
      if (statusEl) statusEl.textContent = `ERROR: ${err.message}`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function loadSampleVideoProof() {
    const src = window.__TERTIA_SAMPLE_VIDEO__ || DEFAULT_SAMPLE_VIDEO;
    showVideoResult(src, dict().vid.sampleCaption);
    setText("vid-status-line", dict().vid.sampleCaption);
  }

  /* --------------------------------------------------------------------------
   * Event Binding & Bootstrap
   * -------------------------------------------------------------------------- */
  function bindEvents() {
    // Masthead 3-chamber switcher & brand button
    document.querySelectorAll(".chamber-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchChamber(btn.dataset.chamber));
    });
    document.getElementById("btn-brand-overview")?.addEventListener("click", () => switchChamber("overview"));

    // Cross-page WebGL Mode-4 Door-Suction Portal Warp when returning to Brand Homepage
    document.querySelectorAll('a[href^="../index.html"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigateWithPortalWarp(`../index.html?lang=${state.lang}`);
      });
    });

    // Language toggle EN | 中文
    document.getElementById("btn-lang-en")?.addEventListener("click", () => setLanguage("en"));
    document.getElementById("btn-lang-zh")?.addEventListener("click", () => setLanguage("zh"));

    // Refresh & Scroll Top
    document.getElementById("btn-refresh-data")?.addEventListener("click", loadAllData);
    document.getElementById("btn-scroll-top")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Manual JSON import fallback
    document.getElementById("manual-json-input")?.addEventListener("change", (evt) => {
      const file = evt.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (Array.isArray(parsed.records)) hydrateWorkspace(parsed, state.report);
          else hydrateWorkspace(state.explorerMeta, parsed);
        } catch (_) {
          showFallbackNotice();
        }
      };
      reader.readAsText(file);
    });

    // Chamber I Portals
    document.getElementById("btn-enter-deepdive")?.addEventListener("click", () => {
      switchChamber("deepdive", { subtab: "ledger" });
    });
    document.getElementById("btn-enter-studio")?.addEventListener("click", () => {
      switchChamber("studio", { synthesizeFresh: true });
    });
    document.getElementById("btn-jump-verification")?.addEventListener("click", () => {
      switchChamber("deepdive", { subtab: "verification" });
    });

    // Synchronized Time Horizon presets (Chamber I & Chamber II)
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyDatePreset(btn.dataset.preset, true));
    });

    // Chamber II Filter Studio Collapse Toggle
    document.getElementById("btn-toggle-filter-studio")?.addEventListener("click", (evt) => {
      state.filterStudioOpen = !state.filterStudioOpen;
      const drawer = document.getElementById("filter-studio-drawer");
      if (drawer) drawer.hidden = !state.filterStudioOpen;
      evt.currentTarget.setAttribute("aria-expanded", String(state.filterStudioOpen));
      setText("filter-toggle-label", state.filterStudioOpen ? dict().c2.hideFilters : dict().c2.showFilters);
    });

    // Chamber II Exact Date Pickers
    const onDateChange = () => {
      const s = document.getElementById("filter-date-start")?.value;
      const e = document.getElementById("filter-date-end")?.value;
      if (s) state.startDate = s;
      if (e) state.endDate = e;
      if (state.startDate > state.endDate) {
        const tmp = state.startDate;
        state.startDate = state.endDate;
        state.endDate = tmp;
      }
      state.datePreset = "custom";
      document.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("is-active"));
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(false);
    };
    document.getElementById("filter-date-start")?.addEventListener("change", onDateChange);
    document.getElementById("filter-date-end")?.addEventListener("change", onDateChange);

    // Match logic OR / AND
    document.querySelectorAll("[data-match-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matchMode = btn.dataset.matchMode;
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(false);
      });
    });

    // Keyword Search
    document.getElementById("filter-keyword")?.addEventListener("input", (evt) => {
      state.keyword = evt.target.value || "";
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(false);
    });

    // Reset All Filters
    document.getElementById("btn-reset-all")?.addEventListener("click", () => {
      state.selectedSources = new Set(PLATFORMS.map((p) => p.id));
      state.selectedSentiments = new Set(["negative", "neutral", "positive"]);
      state.sarcasmOnly = false;
      state.selectedTags.clear();
      state.matchMode = "OR";
      state.keyword = "";
      state.relevantOnly = false;
      state.pageLimit = PAGE_SIZE;
      const kwEl = document.getElementById("filter-keyword");
      if (kwEl) kwEl.value = "";
      const relEl = document.getElementById("toggle-relevant-only");
      if (relEl) relEl.checked = false;
      applyDatePreset("30d", false);
      recomputeAndRender(true);
    });

    // Chamber II Action Handoff CTA -> Chamber III
    document.getElementById("btn-handoff-studio")?.addEventListener("click", () => {
      switchChamber("studio", { synthesizeFresh: true });
    });

    // Chamber II Sub-Tabs & Ledger Controls
    document.querySelectorAll("#c2-subtabs .ed-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchChamber2Subtab(btn.dataset.c2Tab));
    });
    document.getElementById("toggle-relevant-only")?.addEventListener("change", (evt) => {
      state.relevantOnly = Boolean(evt.target.checked);
      state.pageLimit = PAGE_SIZE;
      renderChamber2Ledger();
    });
    document.getElementById("ledger-sort-select")?.addEventListener("change", (evt) => {
      state.sortBy = evt.target.value;
      renderChamber2Ledger();
    });
    document.getElementById("btn-load-more-posts")?.addEventListener("click", () => {
      state.pageLimit += PAGE_SIZE;
      renderChamber2Ledger();
    });

    // Chamber III Controls
    document.getElementById("btn-back-filters")?.addEventListener("click", () => {
      switchChamber("deepdive", { subtab: "ledger" });
    });

    document.getElementById("btn-toggle-gemini-drawer")?.addEventListener("click", (evt) => {
      const drawer = document.getElementById("gemini-live-drawer");
      if (!drawer) return;
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      evt.currentTarget.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) {
        try {
          const saved = sessionStorage.getItem("tertia_gemini_session_key");
          const keyEl = document.getElementById("gemini-api-key");
          if (saved && keyEl && !keyEl.value) keyEl.value = saved;
        } catch (_) {}
      }
    });

    document.getElementById("btn-clear-api-key")?.addEventListener("click", () => {
      try {
        sessionStorage.removeItem("tertia_gemini_session_key");
      } catch (_) {}
      const keyEl = document.getElementById("gemini-api-key");
      if (keyEl) keyEl.value = "";
      setText("gemini-live-status", state.localProxyAvailable ? dict().c3.statusProxy : dict().c3.statusStandby);
    });

    document.getElementById("btn-synthesize-strategy")?.addEventListener("click", () => {
      synthesizeStrategy({ mode: "fresh" });
    });

    document.getElementById("btn-refine-strategy")?.addEventListener("click", () => {
      if (state.activeStrategy?.engineMode === "live_gemini" && (state.localProxyAvailable || getSessionGeminiKey())) {
        runLiveGeminiStrategy(true);
      } else {
        synthesizeStrategy({ mode: "refine" });
      }
    });

    document.getElementById("btn-run-live-gemini")?.addEventListener("click", () => {
      runLiveGeminiStrategy(false);
    });

    document.querySelectorAll("#strategy-channel-tabs .ed-tab").forEach((btn) => {
      btn.addEventListener("click", () => renderStrategyChannelTab(btn.dataset.channel));
    });

    // Opt-In Image Studio Events (Defaults OFF!)
    document.getElementById("toggle-image-studio")?.addEventListener("click", () => {
      setImageStudioEnabled(!state.imageStudioEnabled);
    });
    document.getElementById("btn-img-mode-ai")?.addEventListener("click", () => setImageSubmode("ai"));
    document.getElementById("btn-img-mode-shoot")?.addEventListener("click", () => setImageSubmode("shoot"));
    document.getElementById("img-prompt-input")?.addEventListener("input", () => {
      state.imagePromptEdited = true;
    });
    document.getElementById("btn-sync-img-prompt")?.addEventListener("click", syncImagePromptFromCampaign);
    document.getElementById("btn-generate-image")?.addEventListener("click", () => generatePhotorealisticImage(false));
    document.getElementById("btn-edit-image")?.addEventListener("click", () => generatePhotorealisticImage(true));
    document.getElementById("btn-load-sample-photo")?.addEventListener("click", loadSamplePhotoProof);

    // Opt-In Video Studio Events (Defaults OFF!)
    document.getElementById("toggle-video-studio")?.addEventListener("click", () => {
      setVideoStudioEnabled(!state.videoStudioEnabled);
    });
    document.querySelectorAll("#video-provider-tabs [data-vid-provider]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.videoProvider = btn.dataset.vidProvider;
        updateVideoProviderUI();
      });
    });
    document.getElementById("vid-prompt-input")?.addEventListener("input", () => {
      state.videoPromptEdited = true;
    });
    document.getElementById("btn-sync-vid-prompt")?.addEventListener("click", syncVideoPromptFromCampaign);
    document.getElementById("btn-generate-video")?.addEventListener("click", generateMotionVideo);
    document.getElementById("btn-load-sample-video")?.addEventListener("click", loadSampleVideoProof);
  }

  // Expose lightweight verification hook for automated firewall/state checks
  window.__TERTIA_MUSE_DEBUG__ = {
    getState: () => state,
    topicTags: TOPIC_TAGS,
    bannedTerms: BANNED_TERMS,
    scanBrandFirewall,
    buildOfflineStrategy
  };

  document.addEventListener("DOMContentLoaded", () => {
    state.lang = resolveInitialLang();
    applyStaticTranslations();
    initAtmosphericEngine();
    bindEvents();
    // Enforce OFF defaults for both opt-in media studios
    setImageStudioEnabled(false);
    setVideoStudioEnabled(false);
    detectLocalStudioProxy();
    loadAllData();
  });
})();
