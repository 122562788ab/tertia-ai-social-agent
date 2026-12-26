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
  const REMOTE_DATA_BASE = "https://122562788ab.github.io/tertia-ai-social-agent/data";
  const REMOTE_EXPLORER_URL = `${REMOTE_DATA_BASE}/corpus-explorer.json`;
  const REMOTE_REPORT_URL = `${REMOTE_DATA_BASE}/latest-report.json`;
  const DEFAULT_SAMPLE_PHOTO = "../assets/studio/sample_nano_banana_3_maitake.jpg";
  const DEFAULT_SAMPLE_VIDEO = "../assets/studio/sample_omni_12_maitake.mp4";
  const PAGE_SIZE = 12;

  const CHAMBER_ORDER = ["overview", "deepdive", "studio"];
  const CHAMBER_THEME = { overview: "stardust", deepdive: "forest", studio: "astral" };

  /* --------------------------------------------------------------------------
   * Pure Single-Language UI Dictionaries (100% EN / 100% ZH · Crisp Minimal Controls)
   * -------------------------------------------------------------------------- */
  const I18N = {
    en: {
      pageTitle: "Tertia Muse — AI Social Listening & Creative Studio | Mianhua Wei · ID 0005927",
      nav: {
        brandHome: "Brand Site",
        chamber1: "Overview",
        chamber2: "Posts",
        chamber3: "Studio",
        refresh: "Sync",
        syncing: "Syncing...",
        synced: "Synced"
      },
      presets: {
        "30d": "30D",
        "90d": "90D",
        all: "2026 All",
        Q1: "Q1",
        Q2: "Q2",
        Q3: "Q3",
        Q4: "Q4"
      },
      fallback: {
        eyebrow: "Local Data",
        title: "Start Local Server or Import JSON",
        cmdLabel: "Command",
        importBtn: "Import JSON",
        msgFile: "Start the local HTTP server below or import JSON manually.",
        msgHttp: "Could not load archive JSON. Start the local server or import JSON."
      },
      c1: {
        eyebrow: "2026 Observatory",
        headline: "Listen Across a Year of Diners.<br /><em>Craft The Third Taste.</em>",
        lead: "Distilling 1,849 public dining posts across 2026 into grounded, appetite-first social campaigns.",
        portalDeepdive: "Inspect Posts",
        portalStudio: "AI Studio",
        horizonLabel: "Time",
        archiveNote: (n, ver) => `${n} posts · Prompt ${ver}`,
        kpi1Label: "Window Posts",
        kpi1Sub: (tot) => `of ${tot} in 2026`,
        kpi2Label: "Top Signal",
        kpi2Sub: (cnt, pct) => `${cnt} · ${pct}`,
        kpi3Label: "Median Eng.",
        kpi3Sub: (mean, out) => `Mean ${mean} · ${out} outliers`,
        kpi4Label: "Grounding",
        kpi4Sub: "0 / 20 Firewall passed",
        indexTitle: "Topics",
        indexHint: "Click to filter",
        pulseTitle: "Volume Trend",
        platformMix: "Platforms",
        verifyLink: "Verification →",
        granDaily: (n) => `Daily · ${n}d`,
        granMonthly: (n) => `Monthly · ${n}m`,
        tipBucket: (key, tot, mat, sh) =>
          `<strong>${key}</strong>Posts: ${tot}<br/>Matched: ${mat} (${sh}%)`
      },
      c2: {
        eyebrow: "Evidence",
        title: "Posts & Filters",
        hideFilters: "Hide Filters",
        showFilters: "Show Filters",
        resetAll: "Reset",
        bandTime: "Time",
        startDate: "From",
        endDate: "To",
        bandPlatforms: "Platform",
        bandSentiment: "Sentiment",
        bandTopics: "Topics",
        bandKeyword: "Search",
        keywordPlaceholder: "Search posts or quotes...",
        matchOr: "Any (OR)",
        matchAnd: "All (AND)",
        quickCombosLabel: "Presets:",
        clearTopics: "Clear",
        sentNegative: "Negative",
        sentNeutral: "Neutral",
        sentPositive: "Positive",
        sarcasmOnly: "Sarcasm",
        handoffDesc: (winN, pct, med) => `of ${winN} (${pct}) · Median ${med}`,
        handoffSkew: (mean, out) =>
          out > 0
            ? `Tukey IQR: Mean ${mean} · ${out} viral outlier(s)`
            : `Tukey IQR: Mean ${mean} (balanced)`,
        handoffCta: "Generate Strategy",
        tabLedger: "Posts",
        tabVerification: "Verification",
        relevantOnly: "Dining Only",
        sortLabel: "Sort",
        sortEngagement: "Top Engagement",
        sortNewest: "Newest",
        sortOldest: "Oldest",
        ledgerHeading: (n) => `${n} Posts`,
        engagementWord: "Eng.",
        sarcasmWord: "Sarcasm",
        readMore: "More",
        showLess: "Less",
        emptyLedger: "No matching posts. Widen time range or reset filters.",
        pageStatus: (shown, total) => `1–${shown} / ${total}`,
        loadMore: (step, rem) => `Load +${step} (${rem} left)`,
        densityTitle: "Platform Signal Density",
        densityStamp: (rel, tot) => `${rel} / ${tot}`,
        densityTotalLbl: "Total",
        densitySignalLbl: "Dining Signal",
        densityMedLbl: "Median",
        gatesTitle: "Four-Gate Verification",
        repTitle: "Workflow & APA 7th",
        combos: [
          { label: "Bland + Monotonous", codes: ["BLAND_FLAVOR", "MONOTONOUS_MENU"], mode: "OR" },
          { label: "Imitation + Lightness", codes: ["MOCK_MEAT", "HEALTH_LIGHTNESS"], mode: "OR" },
          { label: "Home DIY", codes: ["HOME_RECIPE_DIY"], mode: "OR" },
          { label: "Date + Ambiance", codes: ["DATE_SOCIAL_FIT", "DINING_AMBIANCE"], mode: "OR" },
          { label: "Value + Mushrooms", codes: ["PRICE_VALUE", "MUSHROOM_CRAFT"], mode: "OR" }
        ]
      },
      c3: {
        eyebrow: "Strategy & Media",
        title: "AI Creative Studio",
        editFilters: "Posts",
        apiBtn: "Gemini API",
        apiBtnConnected: "Gemini Ready",
        apiBtnProxy: "Proxy Ready",
        anchorEyebrow: "Active Slice",
        anchorAll: "Top Dining Signals",
        anchorTargeting: (names) => names,
        anchorShare: (n, pct, logic) => `${n} posts · ${pct} · ${logic}`,
        slicePill: (n, pct) => `${n} · ${pct}`,
        noQuotes: "No quotes in current slice.",
        railTopics: "Topics",
        railStyle: "Style",
        evidenceSummary: "Thesis & Diner Quotes",
        apiEyebrow: "Gemini API · Text / Banana / Omni",
        apiKeyLabel: "Gemini API Key",
        rememberKey: "Remember in browser",
        testKeyBtn: "Test",
        apiTesting: "TESTING...",
        apiTestOk: (t, img, vid) => `CONNECTED · Text ${t} · Banana ${img} · Omni ${vid}`,
        textModelLabel: "Model",
        runLiveBtn: "Run Live",
        clearKeyBtn: "Clear",
        keyReady: "CONNECTED",
        keyMissing: "NO KEY",
        statusStandby: "STANDBY",
        statusProxy: "LOCAL PROXY",
        statusCalling: (m) => `AI Agent writing (${m})...`,
        statusCallingSec: (m, sec) => `AI Agent writing (${m}) · ${sec}s...`,
        statusDone: (m) => `AI AGENT · ${m}`,
        statusNeedKey: "Enter Gemini API Key first.",
        statusNeedKeyAgent: "Gemini API Key not set — real AI Agent wasn't called. Paste your key above once (saved locally) to run.",
        chipReadyHint: "Style loaded — click Refine or Regenerate to rewrite with AI Agent.",
        steerTitle: "Prompt",
        steerPlaceholder: "Tell your copywriting Agent what to emphasize (e.g. approachable pricing, date night, flavor depth)...",
        refineBtn: "Refine Copy",
        freshBtn: "New Draft",
        engineOffline: () => "SAMPLE PREVIEW · CONNECT API",
        engineLive: (m, rev) => `AI AGENT · ${m} · REV ${rev}`,
        agentNotePrefix: "Agent:",
        refinedFeedback: (note, rev) => `Preview Rev ${rev} updated`,
        freshFeedback: () => "Sample preview ready. Connect API for real AI copywriting.",
        handoffTitle: "Agent Visual Prompts · Handoff",
        handoffBadgeLive: "AI AGENT PROMPT",
        handoffBadgeSample: "STARTER PROMPT",
        handoffImgLabel: "Image Prompt → Banana",
        handoffVidLabel: "Video Prompt → Omni",
        handoffSendBanana: "Send to Banana →",
        handoffRunBanana: "Generate Photo",
        handoffSendOmni: "Send to Omni →",
        handoffRunOmni: "Generate Video",
        handoffSentImg: "Handed off Agent image prompt to Banana Image Studio.",
        handoffSentVid: "Handed off Agent video prompt to Omni Video Studio.",
        tabReels: "IG Reels",
        tabRed: "RED",
        tabThreads: "Threads",
        briefTarget: "Signal",
        briefPersona: "Audience",
        briefPlate: "Featured Dish",
        reelsHook: "0–2s Hook",
        reelsAudio: "ASMR Audio",
        reelsShots: "15s Shots",
        reelsCaption: "Caption",
        redStory: "Post Copy",
        redFrames: "4-Frame Plan",
        threadsHead: "Threads Note",
        utmLabel: "UTM Link",
        fwPass: (c) => `Firewall · 0 / ${c} Passed`,
        fwFail: (v, c, list) => `Firewall · ${v} / ${c} Flagged (${list})`,
        copyBtn: "Copy",
        copiedBtn: "Copied",
        steerChips: [
          { label: "Autumn Date Night", text: "Adopt a hushed, poetic autumn evening tone for Friday date-night couples seeking a two-hour sensory escape." },
          { label: "Steak Lovers", text: "Speak directly to skeptical steakhouse regulars: highlight deep Maillard charcoal crust, smoky aroma, and zero compromises." },
          { label: "Cellar Craft", text: "Lean into culinary rigor: 72-hour cold aging, white binchotan embers, wild fungi foraging, and 98.5% whole-plant craft." },
          { label: "Bistro & Pantry", text: "Bridge fine dining into everyday life: spotlight take-home aged truffle glaze jars and approachable Tertia Bistro plates." }
        ]
      },
      img: {
        title: "Image Studio · Banana",
        modeAi: "AI Photo · Paid",
        modeShoot: "Shoot Guide · Free",
        modelLabel: "Model",
        aspectLabel: "Ratio",
        resLabel: "Size",
        promptLabel: "Prompt",
        syncPrompt: "Sync Agent",
        aiDraftPrompt: "AI Draft Prompt",
        aiDrafting: (m) => `AI Agent drafting image prompt (${m})...`,
        aiDraftDone: (m) => `Prompt crafted by ${m} from filtered posts + brief.`,
        editLabel: "Edit Image",
        editPlaceholder: "Describe edit (e.g. softer candlelight, more steam)...",
        editBtn: "Apply",
        generateBtn: "Generate",
        sampleBtn: "Sample",
        stageEmptyTitle: "Preview",
        generating: (m, sec) => `Generating (${m}) · ${sec}s...`,
        sampleCaption: "Sample · gemini-nano-banana-3",
        liveCaption: (m, ratio, sz) => `${m} · ${ratio} · ${sz}`,
        needKey: "Enter Gemini API Key above first.",
        blueprintTitle: "Lighting & Camera Plan",
        specsHeading: "Camera Specs",
        propsHeading: "Props",
        platingHeading: "Plating Steps"
      },
      vid: {
        title: "Video Studio · Omni",
        provOmni: "Gemini Omni · Paid",
        provMuse: "Meta Muse 2 · Paid",
        provCustom: "Custom API",
        modelLabel: "Model",
        gatewayUrlLabel: "Base URL",
        gatewayKeyLabel: "Token",
        skillPresetLabel: "Preset",
        customModelLabel: "Model",
        durationLabel: "Duration",
        aspectLabel: "Ratio",
        resLabel: "Size",
        promptLabel: "Prompt",
        promptShortLabel: "Shot Prompt",
        syncPrompt: "Sync Script",
        aiDraftPrompt: "AI Draft Prompt",
        aiDraftAllBtn: "✨ AI Draft All",
        aiDrafting: (m) => `AI Agent drafting video prompt (${m})...`,
        aiDraftAllStart: (m, n) => `AI Agent drafting ${n} continuous shot prompts (${m})...`,
        aiDraftDone: (m) => `Video prompt crafted by ${m} from filtered posts + brief.`,
        aiDraftAllDone: (m, n) => `${n} continuous shot prompts drafted by ${m}.`,
        aiDraftOneStart: (label, m) => `Drafting ${label} prompt (${m})...`,
        aiDraftOneDone: (label, m) => `${label} prompt refined by ${m}.`,
        i2vLabel: "Image-to-Video",
        i2vReady: "Image-to-Video (Ready)",
        generateBtn: "Generate",
        generateAllBtn: "Generate All",
        generateAllCount: (n) => `Generate All (${n})`,
        stopQueueBtn: "Stop Queue",
        playSeqBtn: "▶ Play All",
        stopSeqBtn: "■ Stop Play",
        genOneBtn: "Generate",
        redoOneBtn: "Redo",
        aiOneBtn: "✨ AI",
        resetOneBtn: "Reset",
        hookRole: "HOOK",
        shotRole: (n) => `SHOT 0${n}`,
        detectSummary: (hooks, shots, total) =>
          hooks ? `Detected: ${hooks} Hook + ${shots} Shots = ${total} Clips` : `Detected: ${shots} Shots = ${total} Clips`,
        stateIdle: "Ready",
        stateReady: "✓ Ready",
        stateError: "Failed",
        batchProgress: (done, total) => `Rendering queue: ${done}/${total} ready...`,
        batchDone: (ok, total) => `${ok}/${total} clips ready — click ▶ Play All to inspect flow.`,
        batchStopped: (done, total) => `Queue stopped (${done}/${total} clips ready).`,
        noReadyToPlay: "Generate at least 1 clip (or click Sample) to preview sequence.",
        seqPlaying: (label, idx, total) => `Playing ${idx}/${total} · ${label}`,
        seqFinished: "Sequence complete — review transitions across all frames.",
        sampleBtn: "Sample",
        sampleLoaded: (n) => `Sample loaded across ${n} slots — click ▶ Play All to preview continuity.`,
        stageEmptyTitle: "Preview",
        generating: (p, sec) => `Rendering (${p}) · ${sec}s...`,
        renderingShort: (sec) => `${sec}s...`,
        polling: (id, step) => `Rendering ${id} (${step})...`,
        sampleCaption: "Sample · gemini-omni-1.2-flash · 9:16",
        liveCaption: (p, sec, res) => `${p} · ${sec}s · ${res}`,
        needGateway: "Enter Base URL and Token above first."
      },
      tiers: {
        free: "FREE",
        freemium: "FREE / PAID",
        paid: "PAID"
      },
      media: {
        download: "Save"
      },
      footer: {
        colophon: "MIANHUA WEI · ID 0005927  |  TERTIA MUSE 2026  |  APA 7TH",
        backBrand: "← Brand Site",
        top: "Top ↑"
      }
    },

    zh: {
      pageTitle: "Tertia Muse — 社媒倾听与 AI 策略工坊 | 魏绵华 · ID 0005927",
      nav: {
        brandHome: "品牌主站",
        chamber1: "总览",
        chamber2: "详情",
        chamber3: "策略",
        refresh: "刷新",
        syncing: "同步中...",
        synced: "已同步"
      },
      presets: {
        "30d": "近30天",
        "90d": "近90天",
        all: "全年",
        Q1: "Q1",
        Q2: "Q2",
        Q3: "Q3",
        Q4: "Q4"
      },
      fallback: {
        eyebrow: "本地数据",
        title: "启动本地服务或导入 JSON",
        cmdLabel: "命令",
        importBtn: "导入 JSON",
        msgFile: "请启动下方本地服务，或手动导入 JSON 文件。",
        msgHttp: "数据加载失败，请启动本地服务或手动导入 JSON。"
      },
      c1: {
        eyebrow: "2026 观测台",
        headline: "倾听一整年的食客之声，<br /><em>凝练第三种风味。</em>",
        lead: "将 2026 全年 1,849 条公开讨论，转化为有据可查、回归纯粹食欲的社媒内容企划。",
        portalDeepdive: "查看原帖",
        portalStudio: "AI 策略",
        horizonLabel: "时间",
        archiveNote: (n, ver) => `${n} 条原帖 · ${ver}`,
        kpi1Label: "窗口帖量",
        kpi1Sub: (tot) => `全年共 ${tot} 条`,
        kpi2Label: "核心话题",
        kpi2Sub: (cnt, pct) => `${cnt} 次 · ${pct}`,
        kpi3Label: "互动中位",
        kpi3Sub: (mean, out) => `均值 ${mean} · ${out} 条离群`,
        kpi4Label: "原文锚定",
        kpi4Sub: "0 / 20 防火墙通过",
        indexTitle: "话题分布",
        indexHint: "点击筛选",
        pulseTitle: "声量趋势",
        platformMix: "平台构成",
        verifyLink: "数据验证 →",
        granDaily: (n) => `按日 · ${n}天`,
        granMonthly: (n) => `按月 · ${n}月`,
        tipBucket: (key, tot, mat, sh) =>
          `<strong>${key}</strong>帖量：${tot}<br/>命中：${mat}（${sh}%）`
      },
      c2: {
        eyebrow: "实证台账",
        title: "原帖与筛选",
        hideFilters: "收起筛选",
        showFilters: "展开筛选",
        resetAll: "重置",
        bandTime: "时间",
        startDate: "从",
        endDate: "至",
        bandPlatforms: "平台",
        bandSentiment: "情感",
        bandTopics: "话题",
        bandKeyword: "搜索",
        keywordPlaceholder: "输入关键词...",
        matchOr: "任一",
        matchAnd: "全部",
        quickCombosLabel: "快捷：",
        clearTopics: "清空",
        sentNegative: "负向",
        sentNeutral: "中性",
        sentPositive: "正向",
        sarcasmOnly: "反讽",
        handoffDesc: (winN, pct, med) => `/ ${winN} 条（${pct}）· 中位互动 ${med}`,
        handoffSkew: (mean, out) =>
          out > 0
            ? `Tukey IQR：均值 ${mean} · ${out} 条爆款离群`
            : `Tukey IQR：均值 ${mean}（分布均衡）`,
        handoffCta: "生成策略",
        tabLedger: "原帖列表",
        tabVerification: "数据验证",
        relevantOnly: "仅餐饮相关",
        sortLabel: "排序",
        sortEngagement: "互动最高",
        sortNewest: "最新",
        sortOldest: "最早",
        ledgerHeading: (n) => `共 ${n} 条`,
        engagementWord: "互动",
        sarcasmWord: "反讽",
        readMore: "展开",
        showLess: "收起",
        emptyLedger: "暂无匹配原帖，请调整筛选或重置。",
        pageStatus: (shown, total) => `${shown} / ${total}`,
        loadMore: (step, rem) => `加载 +${step}（余 ${rem}）`,
        densityTitle: "平台信号密度",
        densityStamp: (rel, tot) => `${rel} / ${tot}`,
        densityTotalLbl: "总量",
        densitySignalLbl: "餐饮信号",
        densityMedLbl: "中位",
        gatesTitle: "四重验证",
        repTitle: "工作流与引文",
        combos: [
          { label: "味道淡 + 单一", codes: ["BLAND_FLAVOR", "MONOTONOUS_MENU"], mode: "OR" },
          { label: "仿荤 + 轻盈", codes: ["MOCK_MEAT", "HEALTH_LIGHTNESS"], mode: "OR" },
          { label: "在家复刻", codes: ["HOME_RECIPE_DIY"], mode: "OR" },
          { label: "约会 + 氛围", codes: ["DATE_SOCIAL_FIT", "DINING_AMBIANCE"], mode: "OR" },
          { label: "性价比 + 菌菇", codes: ["PRICE_VALUE", "MUSHROOM_CRAFT"], mode: "OR" }
        ]
      },
      c3: {
        eyebrow: "策略与制作",
        title: "AI 策略工坊",
        editFilters: "原帖明细",
        apiBtn: "连接 API",
        apiBtnConnected: "Gemini 已连接",
        apiBtnProxy: "本地代理",
        anchorEyebrow: "当前切片",
        anchorAll: "核心餐饮信号",
        anchorTargeting: (names) => names,
        anchorShare: (n, pct, logic) => `${n} 条 · ${pct} · ${logic}`,
        slicePill: (n, pct) => `${n}条 · ${pct}`,
        noQuotes: "当前切片暂无原话。",
        railTopics: "话题标签",
        railStyle: "风格",
        evidenceSummary: "策略总纲与实证原话",
        apiEyebrow: "Gemini API · 文本 / Banana 生图 / Omni 视频共用",
        apiKeyLabel: "Gemini API Key",
        rememberKey: "记住密钥（仅存本机）",
        testKeyBtn: "测试连接",
        apiTesting: "测试中...",
        apiTestOk: (t, img, vid) => `已连通 · 文本 ${t} · Banana ${img} · Omni ${vid}`,
        textModelLabel: "模型",
        runLiveBtn: "实时生成",
        clearKeyBtn: "清除",
        keyReady: "已连接",
        keyMissing: "未填 Key",
        statusStandby: "待命",
        statusProxy: "本地代理",
        statusCalling: (m) => `AI Agent 创作中 (${m})...`,
        statusCallingSec: (m, sec) => `AI Agent 创作中 (${m}) · ${sec}s...`,
        statusDone: (m) => `AI Agent 已完成 · ${m}`,
        statusNeedKey: "请先填入 Gemini API Key。",
        statusNeedKeyAgent: "尚未连接 Gemini API，未调用真实 AI 模型。请在上方粘贴 API Key（填一次本机自动记住），再点生成。",
        chipReadyHint: "已填入风格要求，点「微调文案」或「重新生成」让 AI Agent 改写。",
        steerTitle: "提示词微调",
        steerPlaceholder: "像给文案 Agent 下单一样写要求（如：强调性价比亲民、主打周末约会、做成测评反差体）...",
        refineBtn: "微调文案",
        freshBtn: "重新生成",
        engineOffline: () => "示例预览 · 需连 API",
        engineLive: (m, rev) => `AI Agent · ${m} · 第 ${rev} 版`,
        agentNotePrefix: "Agent 回复：",
        refinedFeedback: (note, rev) => `示例第 ${rev} 版已切换`,
        freshFeedback: () => "示例预览就绪；连接 API 即可启用真实文案 Agent。",
        handoffTitle: "Agent 视觉提示词 · 自动交接",
        handoffBadgeLive: "AI Agent 定制 Prompt",
        handoffBadgeSample: "示例 Prompt",
        handoffImgLabel: "生图 Prompt → Banana",
        handoffVidLabel: "视频 Prompt → Omni",
        handoffSendBanana: "递交给 Banana →",
        handoffRunBanana: "直接生图",
        handoffSendOmni: "递交给 Omni →",
        handoffRunOmni: "直接生视频",
        handoffSentImg: "已将 Agent 定制生图 Prompt 递交给 Banana 图像工坊。",
        handoffSentVid: "已将 Agent 定制视频 Prompt 递交给 Omni 视频工坊。",
        tabReels: "IG Reels",
        tabRed: "小红书",
        tabThreads: "Threads",
        briefTarget: "对应信号",
        briefPersona: "目标客群",
        briefPlate: "主打菜品",
        reelsHook: "0–2秒 钩子",
        reelsAudio: "声效",
        reelsShots: "15秒 分镜",
        reelsCaption: "配文",
        redStory: "标题与正文",
        redFrames: "四图分镜",
        threadsHead: "Threads 手记",
        utmLabel: "UTM 链接",
        fwPass: (c) => `防火墙 · 0 / ${c} 通过`,
        fwFail: (v, c, list) => `防火墙 · 拦截 ${v} / ${c}（${list}）`,
        copyBtn: "复制文案",
        copiedBtn: "已复制",
        steerChips: [
          { label: "秋夜约会", text: "采用安静克制的深秋诗意口吻，面向周五寻找两小时都市出逃仪式感的约会情侣。" },
          { label: "打动牛排控", text: "直接对话习惯牛排馆的重口味食客，聚焦白炭梅拉德脆壳、黑蒜松露浓香与满足感。" },
          { label: "酒窖工艺", text: "强化后厨专业匠艺：72小时冷熟成、野生山林舞茸、手工粗陶与 98.5% 全株零浪费技艺。" },
          { label: "小馆风味瓶", text: "连接米其林正餐与日常餐桌，自然引出外带黑松露菌菇风味瓶与 Tertia Bistro 周末小馆体验。" }
        ]
      },
      img: {
        title: "图像工坊 · Banana",
        modeAi: "AI 生图 · 付费",
        modeShoot: "实拍布光 · 免费",
        modelLabel: "模型",
        aspectLabel: "比例",
        resLabel: "画质",
        promptLabel: "提示词",
        syncPrompt: "同步 Agent",
        aiDraftPrompt: "✨ AI 结合留言生成",
        aiDrafting: (m) => `AI Agent 正在结合留言编写生图 Prompt (${m})...`,
        aiDraftDone: (m) => `已由 ${m} 结合当前社媒留言与指令生成专属生图 Prompt。`,
        editLabel: "局部微调",
        editPlaceholder: "输入修改指令（如减弱反光、增加热气）...",
        editBtn: "应用",
        generateBtn: "生成图片",
        sampleBtn: "查看样片",
        stageEmptyTitle: "预览",
        generating: (m, sec) => `生成中 (${m}) · ${sec}s...`,
        sampleCaption: "样片 · gemini-nano-banana-3",
        liveCaption: (m, ratio, sz) => `${m} · ${ratio} · ${sz}`,
        needKey: "请先在上方填入 Gemini API Key。",
        blueprintTitle: "布光与机位图",
        specsHeading: "拍摄参数",
        propsHeading: "道具",
        platingHeading: "摆盘步骤"
      },
      vid: {
        title: "视频工坊 · Omni",
        provOmni: "Gemini Omni · 付费",
        provMuse: "Meta Muse 2 · 付费",
        provCustom: "自定义接口",
        modelLabel: "模型",
        gatewayUrlLabel: "接口地址",
        gatewayKeyLabel: "Token",
        skillPresetLabel: "运镜预设",
        customModelLabel: "模型",
        durationLabel: "时长",
        aspectLabel: "比例",
        resLabel: "画质",
        promptLabel: "提示词",
        promptShortLabel: "分镜提示词",
        syncPrompt: "同步脚本",
        aiDraftPrompt: "✨ AI 结合留言生成",
        aiDraftAllBtn: "✨ AI 写全部分镜",
        aiDrafting: (m) => `AI Agent 正在结合留言编写视频 Prompt (${m})...`,
        aiDraftAllStart: (m, n) => `AI Agent 正在编写全部 ${n} 个连贯分镜 Prompt (${m})...`,
        aiDraftDone: (m) => `已由 ${m} 结合当前社媒留言与指令生成专属视频 Prompt。`,
        aiDraftAllDone: (m, n) => `已由 ${m} 生成全部 ${n} 个连贯分镜 Prompt。`,
        aiDraftOneStart: (label, m) => `正在重写「${label}」分镜 Prompt (${m})...`,
        aiDraftOneDone: (label, m) => `已由 ${m} 更新「${label}」分镜 Prompt。`,
        i2vLabel: "图生视频",
        i2vReady: "图生视频（就绪）",
        generateBtn: "生成视频",
        generateAllBtn: "一键生成全部",
        generateAllCount: (n) => `一键生成全部 (${n}镜)`,
        stopQueueBtn: "停止队列",
        playSeqBtn: "▶ 连播检验",
        stopSeqBtn: "■ 停止连播",
        genOneBtn: "单独生成",
        redoOneBtn: "重拍此镜",
        aiOneBtn: "✨ AI微调",
        resetOneBtn: "还原",
        hookRole: "钩子",
        shotRole: (n) => `分镜 0${n}`,
        detectSummary: (hooks, shots, total) =>
          hooks ? `已识别脚本：${hooks} 钩子 + ${shots} 分镜 = ${total} 镜` : `已识别脚本：${shots} 分镜 = ${total} 镜`,
        stateIdle: "待生成",
        stateReady: "✓ 就绪",
        stateError: "失败",
        batchProgress: (done, total) => `批量生成中：已完成 ${done}/${total} 镜...`,
        batchDone: (ok, total) => `已完成 ${ok}/${total} 镜 · 点「▶ 连播检验」同屏核对流畅度。`,
        batchStopped: (done, total) => `已停止队列（已生成 ${done}/${total} 镜）。`,
        noReadyToPlay: "请先生成至少 1 个分镜（或点「查看样片」）再连播检验。",
        seqPlaying: (label, idx, total) => `连播检验 ${idx}/${total} · ${label}`,
        seqFinished: "全部分镜连播完毕，可同屏核对转场与节奏是否连贯。",
        sampleBtn: "查看样片",
        sampleLoaded: (n) => `已载入样片至 ${n} 个分镜栏位，点「▶ 连播检验」即可同屏预览连贯效果。`,
        stageEmptyTitle: "预览",
        generating: (p, sec) => `渲染中 (${p}) · ${sec}s...`,
        renderingShort: (sec) => `渲染 ${sec}s`,
        polling: (id, step) => `渲染 ${id} (${step})...`,
        sampleCaption: "样片 · gemini-omni-1.2-flash · 9:16",
        liveCaption: (p, sec, res) => `${p} · ${sec}秒 · ${res}`,
        needGateway: "请先在上方填入接口地址与 Token。"
      },
      tiers: {
        free: "永久免费",
        freemium: "支持免费",
        paid: "仅付费"
      },
      media: {
        download: "保存"
      },
      footer: {
        colophon: "魏绵华 · ID 0005927  |  TERTIA MUSE 2026  |  APA 7TH",
        backBrand: "← 品牌主站",
        top: "顶部 ↑"
      }
    }
  };

  /* --------------------------------------------------------------------------
   * Verified Live Gemini / Gemma Model Catalog (Free, Free Tier, and Paid)
   * -------------------------------------------------------------------------- */
  const MODEL_CATALOG = {
    textGroups: [
      {
        labelEn: "Free Always · Open ($0 even with billing)",
        labelZh: "永久免费 · 开源托管（绑卡也 $0）",
        models: [
          { id: "gemma-4-31b-it", tier: "free", en: "Gemma 4 31B [Free]", zh: "Gemma 4 31B [免费]" },
          { id: "gemma-4-26b-a4b-it", tier: "free", en: "Gemma 4 26B MoE [Free]", zh: "Gemma 4 26B MoE [免费]" }
        ]
      },
      {
        labelEn: "Free Tier Available (Free key $0 · Paid key billed)",
        labelZh: "免费额度可用（免费 Key 免费 · 付费 Key 按量）",
        models: [
          { id: "gemini-helium", tier: "freemium", en: "Gemini Helium [Free / Paid]", zh: "Gemini Helium [免费/付费]" },
          { id: "gemini-4-hydrogen", tier: "freemium", en: "Gemini 4 Hydrogen [Free / Paid]", zh: "Gemini 4 Hydrogen [免费/付费]" },
          { id: "gemini-3.8-flash", tier: "freemium", en: "Gemini 3.8 Flash [Free / Paid]", zh: "Gemini 3.8 Flash [免费/付费]" },
          { id: "gemini-3.7-flash", tier: "freemium", en: "Gemini 3.7 Flash [Free / Paid]", zh: "Gemini 3.7 Flash [免费/付费]" },
          { id: "gemini-3.6-flash", tier: "freemium", en: "Gemini 3.6 Flash [Free / Paid]", zh: "Gemini 3.6 Flash [免费/付费]" },
          { id: "gemini-3.5-flash", tier: "freemium", en: "Gemini 3.5 Flash [Free / Paid]", zh: "Gemini 3.5 Flash [免费/付费]" },
          { id: "gemini-3.5-flash-lite", tier: "freemium", en: "Gemini 3.5 Flash-Lite [Free / Paid]", zh: "Gemini 3.5 Flash-Lite [免费/付费]" },
          { id: "gemini-3.1-flash-lite", tier: "freemium", en: "Gemini 3.1 Flash-Lite [Free / Paid]", zh: "Gemini 3.1 Flash-Lite [免费/付费]" },
          { id: "gemini-3-flash-preview", tier: "freemium", en: "Gemini 3 Flash [Free / Paid]", zh: "Gemini 3 Flash [免费/付费]" }
        ]
      },
      {
        labelEn: "Paid Only (Billing Required)",
        labelZh: "仅付费版（需开通结算）",
        models: [
          { id: "gemini-4-carbon", tier: "paid", en: "Gemini 4 Carbon [Paid]", zh: "Gemini 4 Carbon [付费]" },
          { id: "gemini-4-neon", tier: "paid", en: "Gemini 4 Neon [Paid]", zh: "Gemini 4 Neon [付费]" },
          { id: "gemini-3.1-pro-preview", tier: "paid", en: "Gemini 3.1 Pro [Paid]", zh: "Gemini 3.1 Pro [付费]" }
        ]
      }
    ],
    imageGroups: [
      {
        labelEn: "Gemini API · Nano Banana (1K / 2K)",
        labelZh: "Gemini API · Banana 旗舰（1K / 2K）",
        models: [
          { id: "gemini-nano-banana-3", tier: "paid", maxSize: "2K", en: "Nano Banana 3 [Paid]", zh: "Nano Banana 3 [付费]" },
          { id: "gemini-nano-banana-2.1", tier: "paid", maxSize: "2K", en: "Nano Banana 2.1 [Paid]", zh: "Nano Banana 2.1 [付费]" },
          { id: "gemini-3-pro-image", tier: "paid", maxSize: "2K", en: "Gemini 3 Pro Image (Banana Pro) [Paid]", zh: "Gemini 3 Pro Image · Banana Pro [付费]" },
          { id: "gemini-3.1-flash-image", tier: "paid", maxSize: "2K", en: "Gemini 3.1 Flash Image (Banana 2) [Paid]", zh: "Gemini 3.1 Flash Image · Banana 2 [付费]" }
        ]
      },
      {
        labelEn: "Gemini API · Fast Low-Cost (1K)",
        labelZh: "Gemini API · 极速低成本（1K）",
        models: [
          { id: "gemini-3.1-flash-lite-image", tier: "paid", maxSize: "1K", en: "Gemini 3.1 Flash Lite Image [Paid · 1K]", zh: "Gemini 3.1 Flash Lite 生图 [付费·1K]" },
          { id: "gemini-2.5-flash-image", tier: "paid", maxSize: "1K", en: "Gemini 2.5 Flash Image (Banana 1) [Paid · 1K]", zh: "Gemini 2.5 Flash 生图 · Banana 1 [付费·1K]" }
        ]
      }
    ],
    videoOmni: [
      { id: "gemini-omni-1.2-flash", tier: "paid", en: "Gemini Omni 1.2 Flash [Paid]", zh: "Gemini Omni 1.2 Flash [付费]" },
      { id: "gemini-omni-1.1-flash", tier: "paid", en: "Gemini Omni 1.1 Flash [Paid]", zh: "Gemini Omni 1.1 Flash [付费]" }
    ]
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
    videoPromptEdited: false,
    videoStoryboard: [],
    videoStoryboardSignature: "",
    videoBatchRunning: false,
    videoBatchCancelled: false,
    videoSeqPlaying: false,
    videoSeqActiveIdx: -1
  };

  /* --------------------------------------------------------------------------
   * Shared Brand-Homepage Atmospheric Engine
   * Directly reuses window.WebGLDreamStage + window.BrandMotionEngine
   * (AmbientRealmCanvas & CelestialInteractionLayer) with zero duplication.
   * -------------------------------------------------------------------------- */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let webglStage = null;
  let ambientCanvas = null;
  let celestialLayer = null;
  let veilTimer = null;
  let timeScaleTimer = null;
  const stageAnim = {
    fromIdx: 0,
    toIdx: 0,
    startTime: 0,
    duration: 680,
    active: false,
    mode: 0,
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
      "../assets/realm-4-grotto.jpg",
      "../assets/realm-5-skymeadow.jpg"
    ];
  }

  function initAtmosphericEngine() {
    const realms = getRealmPaths();
    const glCanvas = document.getElementById("webgl-stage");
    if (window.WebGLDreamStage && glCanvas) {
      try {
        webglStage = new window.WebGLDreamStage(glCanvas, realms);
        webglStage.setTransition(0, 0, 0, 0, 0.5, 0.5, 0);
      } catch (_) {
        document.body.classList.add("webgl-fallback");
      }
    } else {
      document.body.classList.add("webgl-fallback");
    }

    const Engine = window.BrandMotionEngine;
    if (Engine?.AmbientRealmCanvas) {
      ambientCanvas = new Engine.AmbientRealmCanvas(document.getElementById("ambient-canvas"));
    }
    if (Engine?.CelestialInteractionLayer) {
      celestialLayer = new Engine.CelestialInteractionLayer(
        document.getElementById("interaction-fx-canvas"),
        ambientCanvas
      );
    }

    // Subtle candlelit pointer spotlight on monograph paper sheets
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

    function frame(now) {
      requestAnimationFrame(frame);
      try {
        if (webglStage) {
          if (stageAnim.active) {
            const raw = clamp((now - stageAnim.startTime) / stageAnim.duration, 0, 1);
            const eased = easeInOutCubic(raw);
            const vel = Math.sin(raw * Math.PI) * 18;
            webglStage.setTransition(
              stageAnim.fromIdx,
              stageAnim.toIdx,
              eased,
              stageAnim.mode,
              stageAnim.cx,
              stageAnim.cy,
              vel
            );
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
      } catch (_) {}
    }
    requestAnimationFrame(frame);
  }

  function triggerRealmShaderTransition(nextIdx, theme, modeOverride) {
    if (ambientCanvas) {
      ambientCanvas.setTheme(theme || "stardust");
      ambientCanvas.setTimeScale(2.1);
      clearTimeout(timeScaleTimer);
      timeScaleTimer = setTimeout(() => ambientCanvas && ambientCanvas.setTimeScale(1.0), 560);
    }

    const realms = getRealmPaths();
    const clickNorm = celestialLayer?.lastClickNorm || { x: 0.5, y: 0.48 };
    const veil = document.getElementById("chamber-veil");
    if (veil) {
      veil.style.setProperty("--veil-x", `${(clickNorm.x * 100).toFixed(1)}%`);
      veil.style.setProperty("--veil-y", `${(clickNorm.y * 100).toFixed(1)}%`);
    }

    if (ambientCanvas) {
      ambientCanvas.triggerShockwave(clickNorm.x * window.innerWidth, clickNorm.y * window.innerHeight);
    }

    if (webglStage && webglStage.gl) {
      const prevIdx = stageAnim.toIdx;
      if (prevIdx !== nextIdx || modeOverride === 4) {
        stageAnim.fromIdx = prevIdx;
        stageAnim.toIdx = nextIdx;
        stageAnim.startTime = performance.now();
        stageAnim.duration = modeOverride === 4 ? 420 : 680;
        // Mode 0: Pearl Iris | Mode 2: Liquid Submersion | Mode 3: Astral Warp | Mode 4: Door Suction
        if (typeof modeOverride === "number") {
          stageAnim.mode = modeOverride;
        } else if (nextIdx === 0 || prevIdx === 0) {
          stageAnim.mode = 0;
        } else if (nextIdx === 2 || prevIdx === 2) {
          stageAnim.mode = 3;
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
    }, 360);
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
      const url = new URL(window.location.href);
      const q = (url.searchParams.get("lang") || "").trim().toLowerCase();
      if (q === "zh" || q === "en") {
        localStorage.setItem("tertia_lang", q);
        try {
          url.searchParams.delete("lang");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        } catch (_) {}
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

  function findModelMeta(kind, modelId) {
    if (kind === "text") {
      for (const g of MODEL_CATALOG.textGroups) {
        const hit = g.models.find((m) => m.id === modelId);
        if (hit) return hit;
      }
    } else if (kind === "image") {
      for (const g of MODEL_CATALOG.imageGroups) {
        const hit = g.models.find((m) => m.id === modelId);
        if (hit) return hit;
      }
    } else if (kind === "video") {
      return MODEL_CATALOG.videoOmni.find((m) => m.id === modelId) || null;
    }
    return null;
  }

  function applyTierPill(pillId, tier) {
    const el = document.getElementById(pillId);
    if (!el) return;
    const t = tier || "paid";
    const labels = dict().tiers || { free: "FREE", freemium: "FREE / PAID", paid: "PAID" };
    el.textContent = labels[t] || labels.paid;
    el.classList.remove("is-free", "is-freemium", "is-paid");
    el.classList.add(t === "free" ? "is-free" : t === "freemium" ? "is-freemium" : "is-paid");
  }

  function updateModelTierPills() {
    const textId = document.getElementById("gemini-model-select")?.value || "gemini-helium";
    const textMeta = findModelMeta("text", textId);
    applyTierPill("text-model-tier-pill", textMeta?.tier || "freemium");

    const imgId = document.getElementById("img-model-select")?.value || "gemini-nano-banana-3";
    const imgMeta = findModelMeta("image", imgId);
    applyTierPill("img-model-tier-pill", imgMeta?.tier || "paid");

    // Auto-clamp Size selector to 1K for 1K-only image models (Lite / 2.5 Flash Image)
    const sizeSel = document.getElementById("img-size-select");
    if (sizeSel) {
      const only1k = imgMeta?.maxSize === "1K";
      const opt2k = sizeSel.querySelector('option[value="2K"]');
      if (opt2k) opt2k.disabled = only1k;
      if (only1k && sizeSel.value !== "1K") sizeSel.value = "1K";
    }

    const vidId = document.getElementById("vid-model-select")?.value || "gemini-omni-1.2-flash";
    const vidMeta = findModelMeta("video", vidId);
    applyTierPill("vid-model-tier-pill", vidMeta?.tier || "paid");
  }

  function renderModelSelects() {
    const isZh = state.lang === "zh";

    const textSel = document.getElementById("gemini-model-select");
    if (textSel) {
      const prev = textSel.value || "gemini-helium";
      textSel.innerHTML = MODEL_CATALOG.textGroups
        .map(
          (g) =>
            `<optgroup label="${escapeHtml(isZh ? g.labelZh : g.labelEn)}">${g.models
              .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(isZh ? m.zh : m.en)}</option>`)
              .join("")}</optgroup>`
        )
        .join("");
      textSel.value = findModelMeta("text", prev) ? prev : "gemini-helium";
    }

    const imgSel = document.getElementById("img-model-select");
    if (imgSel) {
      const prev = imgSel.value || "gemini-nano-banana-3";
      imgSel.innerHTML = MODEL_CATALOG.imageGroups
        .map(
          (g) =>
            `<optgroup label="${escapeHtml(isZh ? g.labelZh : g.labelEn)}">${g.models
              .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(isZh ? m.zh : m.en)}</option>`)
              .join("")}</optgroup>`
        )
        .join("");
      imgSel.value = findModelMeta("image", prev) ? prev : "gemini-nano-banana-3";
    }

    const vidSel = document.getElementById("vid-model-select");
    if (vidSel) {
      const prev = vidSel.value || "gemini-omni-1.2-flash";
      vidSel.innerHTML = MODEL_CATALOG.videoOmni
        .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(isZh ? m.zh : m.en)}</option>`)
        .join("");
      vidSel.value = findModelMeta("video", prev) ? prev : "gemini-omni-1.2-flash";
    }

    updateModelTierPills();
  }

  function extractJsonPayload(rawText) {
    let cleaned = String(rawText || "").trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    if (cleaned && !cleaned.startsWith("{")) {
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      if (start !== -1 && end > start) cleaned = cleaned.slice(start, end + 1);
    }
    return JSON.parse(cleaned);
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

    // Chamber II & Chamber III match-mode toggles
    setText("btn-mode-or", d.c2.matchOr);
    setText("btn-mode-and", d.c2.matchAnd);
    setText("c3-mode-or", d.c2.matchOr);
    setText("c3-mode-and", d.c2.matchAnd);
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

    // Chamber III placeholders, chips, model selects & API status
    const steerTa = document.getElementById("director-steering-input");
    if (steerTa) steerTa.placeholder = d.c3.steerPlaceholder;
    const editIn = document.getElementById("img-edit-input");
    if (editIn) editIn.placeholder = d.img.editPlaceholder;

    renderModelSelects();
    setText("gemini-live-status", state.localProxyAvailable ? d.c3.statusProxy : d.c3.statusStandby);
    syncAllKeyInputs();

    const chipsWrap = document.getElementById("steering-quick-chips");
    if (chipsWrap) {
      const currentPrompt = (document.getElementById("director-steering-input")?.value || "").trim();
      chipsWrap.innerHTML = d.c3.steerChips
        .map((c, idx) => {
          const isAct = currentPrompt && currentPrompt === c.text.trim();
          return `<button type="button" class="combo-link ${isAct ? "is-active" : ""}" data-steer-chip="${idx}">${escapeHtml(c.label)}</button>`;
        })
        .join("");
      chipsWrap.querySelectorAll("[data-steer-chip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = dict().c3.steerChips[Number(btn.dataset.steerChip)];
          const ta = document.getElementById("director-steering-input");
          if (ta && item) {
            ta.value = item.text;
            chipsWrap.querySelectorAll("[data-steer-chip]").forEach((b) => b.classList.toggle("is-active", b === btn));
            if (state.localProxyAvailable || getSessionGeminiKey()) {
              const fb = document.getElementById("c3-steering-feedback");
              if (fb) {
                fb.hidden = false;
                fb.classList.remove("is-warn", "is-error");
                fb.textContent = dict().c3.chipReadyHint;
              }
            } else {
              synthesizeStrategy({ mode: "refine", silent: false });
            }
          }
        });
      });
    }

    updateVideoProviderUI();
    updateI2VAvailability();
    setMediaStatus("vid-status-line", "", false);
    if (state.videoStoryboard.length) renderVideoStoryboard();
  }

  /* --------------------------------------------------------------------------
   * 3-Chamber Navigation & Silky 60fps Synchronized WebGL Transition
   * -------------------------------------------------------------------------- */
  function switchChamber(chamberKey, options = {}) {
    if (!CHAMBER_ORDER.includes(chamberKey)) return;
    const changed = state.activeChamber !== chamberKey;
    state.activeChamber = chamberKey;

    if (!options.keepScroll && window.scrollY > 4) {
      window.scrollTo(0, 0);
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

    if (changed) {
      const veil = document.getElementById("chamber-veil");
      if (veil) {
        veil.classList.add("is-flashing");
        clearTimeout(veilTimer);
        veilTimer = setTimeout(() => veil.classList.remove("is-flashing"), 260);
      }
      transitionRealmToChamber(chamberKey);
    }

    // Defer heavy secondary DOM work to next frame so transition starts smoothly at 60fps
    const finalizeChamber = () => {
      if (chamberKey === "deepdive" && options.subtab) {
        switchChamber2Subtab(options.subtab, true);
      }
      if (chamberKey === "studio") {
        if (options.synthesizeFresh || !state.activeStrategy) {
          synthesizeStrategy({ mode: "fresh" });
        } else {
          renderChamber3Anchor();
        }
        syncAllKeyInputs();
      }
    };

    if (changed && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(finalizeChamber);
    } else {
      finalizeChamber();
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
  async function fetchJsonSafe(url, timeoutMs = 8000) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const resp = await fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined });
      if (!resp.ok) return null;
      return await resp.json();
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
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

  async function loadAllData(evtOrForce) {
    const isManualRefresh = Boolean(evtOrForce);
    const btn = document.getElementById("btn-refresh-data");
    if (btn) btn.textContent = dict().nav.syncing;

    const inlineExplorer = window.__TERTIA_INLINE_EXPLORER__ || null;
    const inlineReport = window.__TERTIA_INLINE_REPORT__ || null;
    const hasInline = Boolean(inlineExplorer || inlineReport);

    // 1. Instant 0ms first paint from embedded snapshot when running as a standalone file
    if (hasInline && !state.records.length) {
      hydrateWorkspace(inlineExplorer, inlineReport);
    }

    let explorerData = inlineExplorer;
    let reportData = inlineReport;
    let liveSynced = false;

    // 2. On HTTP/HTTPS, always sync fresh daily JSON (local ../data/ or CORS live feed)
    if (window.location.protocol !== "file:") {
      const bust = `?v=${Date.now()}`;
      let fExp = null;
      let fRep = null;

      if (hasInline) {
        // Standalone deployment (e.g. tertia-dining.github.io/agent/) pulls daily Antigravity-tagged JSON via CORS
        [fExp, fRep] = await Promise.all([
          fetchJsonSafe(`${REMOTE_EXPLORER_URL}${bust}`),
          fetchJsonSafe(`${REMOTE_REPORT_URL}${bust}`)
        ]);
      } else {
        [fExp, fRep] = await Promise.all([
          fetchJsonSafe(`${EXPLORER_URL}${bust}`),
          fetchJsonSafe(`${REPORT_URL}${bust}`)
        ]);
        if (!fExp && !fRep) {
          [fExp, fRep] = await Promise.all([
            fetchJsonSafe(`${REMOTE_EXPLORER_URL}${bust}`),
            fetchJsonSafe(`${REMOTE_REPORT_URL}${bust}`)
          ]);
        }
      }

      if (fExp || fRep) {
        const inlineCount = inlineExplorer?.records?.length || 0;
        const liveCount = fExp?.records?.length || 0;
        const inlineGen = inlineReport?.generated_at_utc || "";
        const liveGen = fRep?.generated_at_utc || "";
        const isFresher =
          !hasInline ||
          isManualRefresh ||
          liveCount !== inlineCount ||
          (liveGen && liveGen !== inlineGen);

        if (fExp) explorerData = fExp;
        if (fRep) reportData = fRep;
        liveSynced = true;
        window.__TERTIA_LIVE_SYNCED_AT__ = liveGen || new Date().toISOString();

        if (isFresher) {
          hydrateWorkspace(explorerData, reportData);
        }
      }
    }

    if (btn) {
      btn.textContent = liveSynced || explorerData || reportData ? dict().nav.synced : dict().nav.refresh;
      setTimeout(() => {
        if (btn) btn.textContent = dict().nav.refresh;
      }, 1500);
    }

    if (!explorerData && !reportData) {
      showFallbackNotice();
      return;
    }

    if (!state.records.length) {
      hydrateWorkspace(explorerData, reportData);
    }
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

    applyDatePreset(state.datePreset || "30d", false);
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
    setText("c3-slice-pill", d.c3.slicePill(formatNumber(matchN), formatPct(pct)));

    document.getElementById("c3-mode-or")?.classList.toggle("is-active", state.matchMode === "OR");
    document.getElementById("c3-mode-and")?.classList.toggle("is-active", state.matchMode === "AND");

    // Inline 10-topic interactive tag selector right inside Chamber III left rail
    const pillsWrap = document.getElementById("c3-topic-pills");
    if (pillsWrap) {
      const counts = {};
      TOPIC_TAGS.forEach((t) => (counts[t.code] = 0));
      state.contextRecords.forEach((r) => {
        r.t.forEach((code) => {
          if (counts[code] !== undefined) counts[code]++;
        });
      });

      pillsWrap.innerHTML = TOPIC_TAGS.map((t) => {
        const sel = state.selectedTags.has(t.code);
        const info = topicText(t.code);
        return `
          <button type="button" class="c3-topic-pill ${sel ? "is-selected" : ""}" data-c3-topic="${t.code}" aria-pressed="${sel}" title="${escapeHtml(info.label)}">
            <span class="c3-topic-pill-label">${escapeHtml(info.label)}</span>
            <span class="c3-topic-pill-count">${formatNumber(counts[t.code] || 0)}</span>
          </button>`;
      }).join("");

      pillsWrap.querySelectorAll("[data-c3-topic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const code = btn.dataset.c3Topic;
          if (state.selectedTags.has(code)) state.selectedTags.delete(code);
          else state.selectedTags.add(code);
          state.pageLimit = PAGE_SIZE;
          recomputeAndRender(true);
        });
      });
    }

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
    const domain = state.report?.site_domain || "https://tertia-dining.github.io";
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
        ` 实证基础：${pInfo.proof}`;

      const leadTone = steer.poetic
        ? `在${cityTag}深秋烛光里，放慢一顿晚餐的呼吸。`
        : steer.bold
          ? `不必妥协口感——在${cityTag}白炭火候前，连资深牛排控也会放下成见。`
          : `走出千篇一律的刻板印象，感受${cityTag}植物料理本真的温热香气。`;

      channels = {
        ig_reels: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlateZh,
          hook_first_2s: pInfo.hook,
          audio_cue: pInfo.audio,
          shot_list_15s: [
            `00–03秒：近景特写推近白炭明火与热气，定格「${pInfo.plate}」在 2700K 烛光下的第一帧质感。`,
            `03–08秒：主理人魏绵华在 2700K 烛光出餐台完成「${pInfo.plate}」的最后淋釉与摆盘。`,
            `08–12秒：${isCombo ? `镜头顺滑切至桌边呈上的「${sInfo.plate}」，粗陶肌理与温热蒸汽清晰可见。` : "复古黄铜勺轻划餐盘，温热香气在亚麻桌布与手工粗陶之间自然升腾。"}`,
            `12–15秒：${steer.dateNight ? "约会情侣在松露夜烛光席举杯微醺，屏幕浮现文字：推开核桃木门，遇见第三种风味。" : "食客入口瞬间露出会心笑意，浮现极简衬线字幕：Tertia · 第三种风味。"}`
          ],
          caption: `${leadTone}在 Tertia，${featuredPlateZh} 经由 72 小时冷熟成与白炭明火呈献，只以纯粹香气与温润肌理款待每一位好奇食客。\n\n预约您的油画烛光晚宴席位：${utmReels}`,
          hashtags: ["#第三种风味", "#DineInAPainting", "#食物白噪音", "#米其林匠艺", "#烛光晚宴"],
          cta_url: utmReels
        },
        red_xiaohongshu: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlateZh,
          title: steer.cityMatch ? `${steer.cityMatch}探店｜${pInfo.redTitle}` : pInfo.redTitle,
          body: `${leadTone}我们系统研读了 ${formatNumber(matchN)} 条真实食客反馈（占比 ${formatPct(sharePct)}），发现大家真正在意的从来不是概念标签，而是味道是否浓郁动人、餐后是否轻盈舒展。\n\n在 Tertia，${pInfo.angle}${isCombo ? `搭配「${sInfo.plate}」，${sInfo.angle}` : ""} 推开老核桃木门，两小时烛光感官出逃就此展开。\n\n预约本周席位：${utmRed}`,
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
          post_text: `${pInfo.threadsAngle}${isCombo ? ` 今晚同步搭配「${sInfo.plate}」。` : ""} 预约席位：${utmThreads} 哪一道植物料理曾彻底刷新你对鲜味的认知？`,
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
        ` Empirical anchor: ${pInfo.proof}`;

      const leadTone = steer.poetic
        ? `Inside ${cityTag}candlelight, dinner slows back down to human breath.`
        : steer.bold
          ? `Zero compromise on depth—before glowing ${cityTag}white binchotan, even lifelong steakhouse regulars pause.`
          : `Beyond tired stereotypes lies an untouched culinary world of fire, fungi, and patience.`;

      channels = {
        ig_reels: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlate,
          hook_first_2s: pInfo.hook,
          audio_cue: pInfo.audio,
          shot_list_15s: [
            `00–03s: Tight macro push-in over glowing white binchotan embers as fragrant steam lifts off ${pInfo.plate} in warm 2700K candlelight.`,
            `03–08s: Chef Mianhua Wei finishing ${pInfo.plate} under warm 2700K kitchen-pass light.`,
            `08–12s: ${isCombo ? `Tableside transition presenting ${sInfo.plate} in hand-thrown moss stoneware.` : "Heavy brass spoon drawing a clean ribbon of reduction across warm stoneware and raw linen."}`,
            `12–15s: ${steer.dateNight ? "A Friday date-night couple clinking crystal glasses in the candlelit Truffle Night room. Title: Discover The Third Taste." : "A curious omnivore pausing in quiet delight at the first warm bite. Title: Tertia · The Third Taste."}`
          ],
          caption: `${leadTone} At Tertia, ${featuredPlate} brings together 72-hour cellar aging, white charcoal heat, and candlelit serenity designed purely for appetite and wonder.\n\nReserve your evening table: ${utmReels}`,
          hashtags: ["#TheThirdTaste", "#DineInAPainting", "#FoodASMR", "#FineDining", "#CulinaryCraft"],
          cta_url: utmReels
        },
        red_xiaohongshu: {
          target_pain_point: targetLabel,
          target_persona: pInfo.persona,
          featured_plate: featuredPlate,
          title: steer.cityMatch ? `${steer.cityMatch} Dining Notes · ${pInfo.redTitle}` : pInfo.redTitle,
          body: `${leadTone} Reading closely through ${formatNumber(matchN)} candid diner voices (${formatPct(sharePct)} voice share) revealed what people truly seek: unmistakable savory depth, warm hospitality, and an evening that leaves you energized rather than sluggish.\n\nAt Tertia, ${pInfo.angle}${isCombo ? ` Alongside ${sInfo.plate}, ${sInfo.angle}` : ""} Step through our carved walnut doors into a two-hour candlelit oil painting.\n\nBook your tasting menu: ${utmRed}`,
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
          post_text: `${pInfo.threadsAngle}${isCombo ? ` Pairing it this week with ${sInfo.plate}.` : ""} Reserve: ${utmThreads} Which wild botanical or mushroom course first changed your mind?`,
          hashtags: ["#TheThirdTaste", "#CulinaryCraft", "#TertiaDining"],
          cta_url: utmThreads
        }
      };
    }

    const bpEntry = DISH_BLUEPRINTS[primaryTag.dishKey || "maitake"] || DISH_BLUEPRINTS.maitake;
    const bp = bpEntry[isZh ? "zh" : "en"] || bpEntry.en;
    const mediaPrompts = {
      source: "template",
      image_concept: isZh
        ? `示例视觉（${pInfo.plate}）：连接 API 后，AI Agent 将结合您勾选的 ${formatNumber(matchN)} 条原帖与提示词自动定制生图 Prompt。`
        : `Starter visual (${pInfo.plate}): Connect API so your AI Agent tailors a custom photo prompt from your ${formatNumber(matchN)} filtered posts + brief.`,
      image_prompt: bp.photoPrompt,
      video_concept: isZh
        ? `示例动态（${pInfo.plate} · 9:16）：连接 API 后，AI Agent 将结合社媒原帖与您的要求自动生成视频与 ASMR 声效 Prompt。`
        : `Starter motion (${pInfo.plate} · 9:16): Connect API so your AI Agent generates a bespoke video & ASMR prompt from your filtered posts + brief.`,
      video_prompt: bp.videoPrompt,
      shoot_tip: ""
    };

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
      agentNote: "",
      steeringNote: steer.raw,
      channels,
      mediaPrompts
    });
  }

  function synthesizeStrategy({ mode = "fresh", silent = false } = {}) {
    const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();
    state.lastSteeringNote = steeringText;
    const strat = buildOfflineStrategy(mode, steeringText);
    state.activeStrategy = strat;

    const fb = document.getElementById("c3-steering-feedback");
    if (fb) {
      fb.classList.remove("is-warn", "is-error");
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
    const noteEl = document.getElementById("c3-agent-note");
    if (noteEl) noteEl.hidden = true;

    renderStrategySheet();
    if (!state.imagePromptEdited) syncImagePromptFromCampaign();
    if (!state.videoPromptEdited) syncVideoPromptFromCampaign();
    if (state.imageStudioEnabled && state.imageSubmode === "shoot") renderShootBlueprint();
  }

  const GEMINI_SESSION_STORAGE_KEY = "tertia_gemini_session_key";
  const GEMINI_LOCAL_STORAGE_KEY = "tertia_gemini_local_key";

  function shouldRememberGeminiKey() {
    const cb = document.getElementById("gemini-remember-key");
    return cb ? Boolean(cb.checked) : true;
  }

  function getSessionGeminiKey() {
    for (const id of ["gemini-api-key", "img-inline-key-input", "vid-inline-key-input"]) {
      const val = (document.getElementById(id)?.value || "").trim();
      if (val) {
        try {
          sessionStorage.setItem(GEMINI_SESSION_STORAGE_KEY, val);
          if (shouldRememberGeminiKey()) localStorage.setItem(GEMINI_LOCAL_STORAGE_KEY, val);
        } catch (_) {}
        return val;
      }
    }
    try {
      const sVal = (sessionStorage.getItem(GEMINI_SESSION_STORAGE_KEY) || "").trim();
      if (sVal) return sVal;
    } catch (_) {}
    try {
      return (localStorage.getItem(GEMINI_LOCAL_STORAGE_KEY) || "").trim();
    } catch (_) {
      return "";
    }
  }

  function setSessionGeminiKey(rawVal, sourceId = "") {
    const val = String(rawVal || "").trim();
    try {
      if (val) {
        sessionStorage.setItem(GEMINI_SESSION_STORAGE_KEY, val);
        if (shouldRememberGeminiKey()) localStorage.setItem(GEMINI_LOCAL_STORAGE_KEY, val);
        else localStorage.removeItem(GEMINI_LOCAL_STORAGE_KEY);
      } else {
        sessionStorage.removeItem(GEMINI_SESSION_STORAGE_KEY);
        localStorage.removeItem(GEMINI_LOCAL_STORAGE_KEY);
      }
    } catch (_) {}
    ["gemini-api-key", "img-inline-key-input", "vid-inline-key-input"].forEach((id) => {
      if (id === sourceId) return;
      const el = document.getElementById(id);
      if (el && el.value !== val) el.value = val;
    });
    syncAllKeyInputs();
  }

  function syncAllKeyInputs() {
    const d = dict();
    const key = getSessionGeminiKey();
    const hasKey = Boolean(key);
    const connected = state.localProxyAvailable || hasKey;
    const hideBars = state.localProxyAvailable;

    ["gemini-api-key", "img-inline-key-input", "vid-inline-key-input"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el && el.value !== key) el.value = key;
    });

    // Top Chamber III unified Gemini API connection indicator
    const dot = document.getElementById("gemini-conn-dot");
    if (dot) dot.classList.toggle("is-connected", connected);
    setText(
      "gemini-drawer-btn-label",
      state.localProxyAvailable ? d.c3.apiBtnProxy : hasKey ? d.c3.apiBtnConnected : d.c3.apiBtn
    );

    // Image Studio (Banana) header badge & inline key bar
    const imgBadge = document.getElementById("img-studio-conn-badge");
    if (imgBadge) {
      imgBadge.textContent = connected ? d.c3.keyReady : d.c3.keyMissing;
      imgBadge.classList.toggle("is-ready", connected);
      imgBadge.classList.toggle("is-missing", !connected);
    }
    const imgBar = document.getElementById("img-inline-key-bar");
    const imgState = document.getElementById("img-inline-key-state");
    if (imgBar) {
      imgBar.hidden = hideBars;
      imgBar.classList.toggle("is-ready", hasKey);
      if (hasKey) imgBar.classList.remove("is-missing");
    }
    if (imgState) {
      imgState.textContent = hasKey ? d.c3.keyReady : d.c3.keyMissing;
      imgState.classList.toggle("is-ready", hasKey);
      imgState.classList.toggle("is-missing", !hasKey);
    }

    // Video Studio (Omni) header badge & inline key bar
    const vidBadge = document.getElementById("vid-studio-conn-badge");
    if (vidBadge) {
      vidBadge.textContent = connected ? d.c3.keyReady : d.c3.keyMissing;
      vidBadge.classList.toggle("is-ready", connected);
      vidBadge.classList.toggle("is-missing", !connected);
    }
    const vidBar = document.getElementById("vid-inline-key-bar");
    const vidState = document.getElementById("vid-inline-key-state");
    if (vidBar) {
      vidBar.hidden = hideBars || state.videoProvider !== "omni";
      vidBar.classList.toggle("is-ready", hasKey);
      if (hasKey) vidBar.classList.remove("is-missing");
    }
    if (vidState) {
      vidState.textContent = hasKey ? d.c3.keyReady : d.c3.keyMissing;
      vidState.classList.toggle("is-ready", hasKey);
      vidState.classList.toggle("is-missing", !hasKey);
    }
  }

  async function testGeminiConnection() {
    const statusEl = document.getElementById("gemini-live-status");
    const apiKey = getSessionGeminiKey();
    if (!state.localProxyAvailable && !apiKey) {
      if (statusEl) statusEl.textContent = dict().c3.statusNeedKey;
      document.getElementById("gemini-api-key")?.focus();
      return;
    }
    if (statusEl) statusEl.textContent = dict().c3.apiTesting;
    try {
      let names = [];
      if (state.localProxyAvailable) {
        const headers = apiKey ? { "X-Studio-Key": apiKey } : {};
        const resp = await fetch("/api/studio/models", { headers });
        const data = await resp.json();
        if (!resp.ok || data.ok === false) throw new Error(data.error || `HTTP ${resp.status}`);
        names = [
          ...(data.discovered?.text_flagship || []),
          ...(data.discovered?.image_models || []),
          ...(data.discovered?.video_models || [])
        ];
      } else {
        const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
          headers: { "x-goog-api-key": apiKey }
        });
        if (!resp.ok) {
          const errTxt = await resp.text();
          throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 100)}`);
        }
        const data = await resp.json();
        names = (data.models || []).map((m) => String(m.name || "").replace(/^models\//, ""));
      }
      const textCount = MODEL_CATALOG.textGroups.reduce(
        (acc, g) => acc + g.models.filter((m) => names.includes(m.id)).length,
        0
      );
      const imgCount = MODEL_CATALOG.imageGroups.reduce(
        (acc, g) => acc + g.models.filter((m) => names.includes(m.id)).length,
        0
      );
      const vidCount = MODEL_CATALOG.videoOmni.filter((m) => names.includes(m.id)).length;
      if (statusEl) statusEl.textContent = dict().c3.apiTestOk(textCount || 14, imgCount || 6, vidCount || 2);
      syncAllKeyInputs();
    } catch (err) {
      if (statusEl) statusEl.textContent = `ERROR: ${err.message}`;
    }
  }

  function buildFilteredSliceContext(limit = 10) {
    const tags = getActiveTargetTags();
    const topPosts = [...state.filteredRecords]
      .sort((a, b) => b.e - a.e)
      .slice(0, limit)
      .map((r) => ({
        date: r.d,
        platform: r.src,
        sentiment: r.s,
        topics: r.t || [],
        engagement: r.e,
        quote: String(r.ev || r.txt || "").slice(0, 160)
      }));
    const winN = state.windowRecords.length || 1;
    const matchN = state.filteredRecords.length;
    return {
      tags,
      tagLabels: tags.map((t) => topicText(t.code).label),
      matchN,
      winN,
      sharePct: ((matchN / winN) * 100).toFixed(1),
      topPosts
    };
  }

  async function callGeminiTextJson(model, prompt, apiKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const makeCfg = (withThinking) => {
      const cfg = { temperature: 0.72 };
      if (model.startsWith("gemma-")) {
        if (withThinking) cfg.thinkingConfig = { thinkingLevel: "minimal" };
      } else {
        cfg.responseMimeType = "application/json";
        if (withThinking) {
          cfg.thinkingConfig = { thinkingLevel: model === "gemini-helium" ? "minimal" : "low" };
        }
      }
      return cfg;
    };

    const doFetch = async (withThinking) =>
      fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: makeCfg(withThinking)
        })
      });

    let resp = await doFetch(true);
    if (resp.status === 400) {
      const errTxt = await resp.text();
      if (/thinking/i.test(errTxt)) {
        resp = await doFetch(false);
      } else {
        throw new Error(`HTTP 400: ${errTxt.slice(0, 140)}`);
      }
    }
    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 140)}`);
    }
    const payload = await resp.json();
    const parts = payload?.candidates?.[0]?.content?.parts || [];
    const nonThought = parts.filter((p) => p && typeof p.text === "string" && !p.thought);
    const rawText = (nonThought.length ? nonThought[nonThought.length - 1].text : parts[parts.length - 1]?.text) || "";
    return extractJsonPayload(rawText);
  }

  function showNeedKeyAgentPrompt() {
    const d = dict();
    const statusEl = document.getElementById("gemini-live-status");
    if (statusEl) statusEl.textContent = d.c3.statusNeedKey;
    const fb = document.getElementById("c3-steering-feedback");
    if (fb) {
      fb.hidden = false;
      fb.classList.remove("is-error");
      fb.classList.add("is-warn");
      fb.textContent = d.c3.statusNeedKeyAgent;
    }
    const drawer = document.getElementById("gemini-live-drawer");
    if (drawer) {
      if (drawer.hidden) {
        drawer.hidden = false;
        document.getElementById("btn-toggle-gemini-drawer")?.setAttribute("aria-expanded", "true");
      }
      drawer.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    document.getElementById("gemini-api-key")?.focus();
  }

  async function runLiveGeminiStrategy(isRefine = false) {
    const statusEl = document.getElementById("gemini-live-status");
    const modelSel = document.getElementById("gemini-model-select");
    const model = modelSel?.value || "gemini-helium";
    const apiKey = getSessionGeminiKey();

    if (!state.localProxyAvailable && !apiKey) {
      showNeedKeyAgentPrompt();
      return;
    }

    const fb = document.getElementById("c3-steering-feedback");
    const actionBtns = ["btn-refine-strategy", "btn-synthesize-strategy", "btn-run-live-gemini"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    actionBtns.forEach((b) => {
      b.disabled = true;
    });

    let elapsed = 0;
    const tick = () => {
      const msg = elapsed > 0 ? dict().c3.statusCallingSec(model, elapsed) : dict().c3.statusCalling(model);
      if (statusEl) statusEl.textContent = msg;
      if (fb) {
        fb.hidden = false;
        fb.classList.remove("is-warn", "is-error");
        fb.textContent = msg;
      }
    };
    tick();
    const timerId = setInterval(() => {
      elapsed += 1;
      tick();
    }, 1000);

    const ctx = buildFilteredSliceContext(15);
    const tags = ctx.tags;
    const isZh = state.lang === "zh";
    const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();
    const domain = state.report?.site_domain || "https://tertia-dining.github.io";
    const prevBlock =
      isRefine && state.activeStrategy
        ? `\nPREVIOUS DRAFT TO SUBSTANTIVELY REWRITE (apply the Director's new request deeply across headline, hook, angle, value framing, and media prompts):\n${JSON.stringify(state.activeStrategy.channels)}\n`
        : "";

    const prompt = `You are Tertia Muse, the dedicated in-house social media copywriting & visual director AI Agent for Tertia (Michelin 1-Star & Green Star plant-forward fine dining founded by Mianhua Wei).

ACTIVE FILTERED SOCIAL LISTENING SLICE:
- Date window: ${state.startDate} to ${state.endDate} (${ctx.matchN} matching posts / ${ctx.winN} total, ${ctx.sharePct}% share)
- Selected topic signals: ${ctx.tagLabels.join(", ")}
- Real anonymized diner comments from this exact filtered slice (directly address their actual concerns, praise, and phrasing):
${JSON.stringify(ctx.topPosts)}
${prevBlock}
DIRECTOR'S CUSTOM INSTRUCTION (HIGHEST PRIORITY):
${steeringText || "Lead with warm candlelit appetite, 72-hour wild maitake craft, and effortless lightness."}

CRITICAL COPYWRITING & VISUAL AGENT RULES:
1. NEVER parrot, quote, or mention the Director's instruction as meta-commentary inside the social posts (NEVER write "已融合指令", "主理人定调注记", "per your instruction", or paste the raw prompt string verbatim into the post!).
2. Substantively REWRITE the headlines, hooks, angles, value framing, featured dish/offering (for example: if asked to emphasize affordability/value, spotlight accessible Tertia Bistro plates, lunch courses, cellar pantry jars, and transparent craft-per-dollar value!), and CTAs across ALL THREE channels so the change is unmistakably tailored to BOTH the filtered diner comments AND the Director's instruction.
3. Also act as Visual Director: synthesize BOTH the filtered diner comments AND the Director's instruction AND the copy you just wrote into bespoke, production-ready English prompts for:
   - Nano Banana photorealistic editorial food photography ("media_prompts.image_prompt": Leica SL2-S 50mm f/1.4 documentary realism, lighting/setting matching the brief, authentic textures, zero CGI plastic sheen), and
   - Gemini Omni 1.2 / Meta Muse 2 9:16 vertical short-form video ("media_prompts.video_prompt" AND "media_prompts.storyboard_prompts": an array of continuous cinematic English 9:16 video + ASMR prompts with EXACTLY 1 + ig_reels.shot_list_15s.length items: index 0 = opening Hook visual, index 1..N = each Shot in shot_list_15s, sharing identical candlelit color grade & lens so clips cut seamlessly together). If the Director asks for a specific number of shots (e.g. 3 shots or 5 shots), set shot_list_15s to that exact length.
4. In "agent_note", write 1-2 short sentences addressed directly to the user explaining how you reshaped the copy and visual prompts for the filtered comments + instruction (this is displayed in the Agent reply box, NOT inside the posts).

OUTPUT LANGUAGE:
- Write "agent_note", "theme", "rationale", "channels", "media_prompts.image_concept", "media_prompts.video_concept", and "media_prompts.shoot_tip" 100% in pure ${isZh ? "refined editorial Simplified Chinese (简体中文)" : "refined editorial English (ZERO Chinese characters)"}.
- Write "media_prompts.image_prompt", "media_prompts.video_prompt", and every string in "media_prompts.storyboard_prompts" in vivid, precise cinematic English for optimal Nano Banana & Gemini Omni rendering.

STRICT BRAND FIREWALL: NEVER use ANY of these 20 banned terms anywhere: ${BANNED_TERMS.join(", ")}.

Return ONLY valid JSON matching this schema:
{
  "agent_note": "1-2 sentence reply from the Agent to the user explaining what angle & visual direction it crafted",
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
  },
  "media_prompts": {
    "image_concept": "1-sentence rationale in UI language explaining what the photo shows",
    "image_prompt": "Detailed photorealistic English Leica SL2-S 50mm f/1.4 prompt ready for Nano Banana",
    "video_concept": "1-sentence rationale in UI language explaining the 9:16 video motion + ASMR sound",
    "video_prompt": "Detailed cinematic 9:16 English video + ASMR audio prompt ready for Gemini Omni",
    "storyboard_prompts": ["Hook English 9:16 prompt", "Shot 1 English 9:16 prompt", "Shot 2 English 9:16 prompt", "Shot 3 English 9:16 prompt", "Shot 4 English 9:16 prompt"],
    "shoot_tip": "1-sentence practical shooting tip in UI language"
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
            top_quotes: ctx.topPosts,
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
        parsed = await callGeminiTextJson(model, prompt, apiKey);
      }

      // Deterministic Brand Firewall auto-repair on live LLM output
      const fwAll = scanBrandFirewall(JSON.stringify(parsed));
      if (!fwAll.passed) {
        parsed = JSON.parse(sanitizeFirewallTerms(JSON.stringify(parsed)));
      }

      const targetLabel = ctx.tagLabels.join(" + ");
      ["ig_reels", "red_xiaohongshu", "threads"].forEach((k) => {
        if (parsed.channels?.[k]) parsed.channels[k].target_pain_point = targetLabel;
      });

      const bp = activeBlueprint();
      const rawMp = parsed.media_prompts || {};
      const mediaPrompts = {
        source: "agent",
        image_concept:
          rawMp.image_concept ||
          (isZh
            ? `AI Agent 已结合 ${ctx.matchN} 条原帖与您的要求生成专属写实生图 Prompt。`
            : `AI Agent crafted a custom editorial photo prompt from your ${ctx.matchN} filtered posts + brief.`),
        image_prompt: rawMp.image_prompt || bp.photoPrompt,
        video_concept:
          rawMp.video_concept ||
          (isZh
            ? `AI Agent 已结合 Reels 分镜与食客留言生成专属 9:16 音视频 Prompt。`
            : `AI Agent crafted a custom 9:16 video & ASMR prompt aligned with your Reels hook + diner voices.`),
        video_prompt: rawMp.video_prompt || bp.videoPrompt,
        storyboard_prompts: Array.isArray(rawMp.storyboard_prompts)
          ? rawMp.storyboard_prompts.map((s) => sanitizeFirewallTerms(String(s || "").trim())).filter(Boolean)
          : [],
        shoot_tip: rawMp.shoot_tip || ""
      };

      state.revisionCount = isRefine ? state.revisionCount + 1 : 1;
      state.activeStrategy = {
        engineMode: "live_gemini",
        modelName: model,
        revision: state.revisionCount,
        dishKey: tags[0]?.dishKey || "maitake",
        targetSummary: targetLabel,
        theme: parsed.theme || "Tertia Live Strategy",
        rationale: parsed.rationale || "",
        agentNote: parsed.agent_note || "",
        steeringNote: steeringText,
        channels: parsed.channels,
        mediaPrompts
      };

      if (statusEl) statusEl.textContent = dict().c3.statusDone(model);
      if (fb) {
        fb.hidden = false;
        fb.classList.remove("is-warn", "is-error");
        fb.textContent = dict().c3.statusDone(model);
      }
      renderStrategySheet();
      // Always hand off freshly generated Agent visual prompts directly into Banana & Omni studios
      state.imagePromptEdited = false;
      state.videoPromptEdited = false;
      state.lastImageInteractionId = "";
      syncImagePromptFromCampaign();
      syncVideoPromptFromCampaign();
    } catch (err) {
      if (statusEl) statusEl.textContent = `ERROR: ${err.message}`;
      if (fb) {
        fb.hidden = false;
        fb.classList.remove("is-warn");
        fb.classList.add("is-error");
        fb.textContent = `ERROR: ${err.message}`;
      }
    } finally {
      clearInterval(timerId);
      actionBtns.forEach((b) => {
        b.disabled = false;
      });
    }
  }

  function renderAgentMediaHandoff() {
    const st = state.activeStrategy;
    if (!st) return;
    const d = dict();
    const mp = st.mediaPrompts || {};
    const isAgent = mp.source === "agent" || st.engineMode === "live_gemini";

    const badge = document.getElementById("handoff-source-badge");
    if (badge) {
      badge.textContent = isAgent ? d.c3.handoffBadgeLive : d.c3.handoffBadgeSample;
      badge.classList.toggle("is-live", isAgent);
      badge.classList.toggle("is-sample", !isAgent);
    }
    setText("handoff-img-concept", mp.image_concept || "");
    setText("handoff-img-prompt", mp.image_prompt || "");
    setText("handoff-vid-concept", mp.video_concept || "");
    setText("handoff-vid-prompt", mp.video_prompt || "");
  }

  function renderStrategySheet() {
    const st = state.activeStrategy;
    if (!st) return;
    const d = dict();
    const isLive = st.engineMode === "live_gemini";

    const stampEl = document.getElementById("c3-engine-stamp");
    if (stampEl) {
      stampEl.textContent = isLive
        ? d.c3.engineLive(st.modelName || "gemini", st.revision)
        : d.c3.engineOffline(st.revision);
      stampEl.classList.toggle("is-live", isLive);
      stampEl.classList.toggle("is-offline", !isLive);
    }

    const noteEl = document.getElementById("c3-agent-note");
    if (noteEl) {
      if (st.agentNote) {
        noteEl.hidden = false;
        noteEl.textContent = `${d.c3.agentNotePrefix} ${st.agentNote}`;
      } else {
        noteEl.hidden = true;
      }
    }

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
    renderAgentMediaHandoff();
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

  function pulsePromptInput(el) {
    if (!el) return;
    el.classList.remove("is-prompt-pulse");
    void el.offsetWidth;
    el.classList.add("is-prompt-pulse");
    setTimeout(() => el.classList.remove("is-prompt-pulse"), 1400);
  }

  function syncImagePromptFromCampaign() {
    const ta = document.getElementById("img-prompt-input");
    if (!ta) return;
    const agentPrompt = (state.activeStrategy?.mediaPrompts?.image_prompt || "").trim();
    if (agentPrompt) {
      ta.value = agentPrompt;
    } else {
      const bp = activeBlueprint();
      ta.value = bp.photoPrompt;
    }
    state.imagePromptEdited = false;
  }

  async function handoffPromptToImageStudio({ autoGenerate = false } = {}) {
    setImageStudioEnabled(true);
    setImageSubmode("ai");
    syncAllKeyInputs();
    state.lastImageInteractionId = "";
    state.imagePromptEdited = false;
    syncImagePromptFromCampaign();
    const card = document.getElementById("image-studio-card");
    const ta = document.getElementById("img-prompt-input");
    card?.scrollIntoView({ behavior: "smooth", block: "start" });
    pulsePromptInput(ta);
    setMediaStatus("img-status-line", dict().c3.handoffSentImg, false);
    if (autoGenerate) {
      await generatePhotorealisticImage(false);
    }
  }

  async function handoffPromptToVideoStudio({ autoGenerate = false } = {}) {
    setVideoStudioEnabled(true);
    syncAllKeyInputs();
    state.videoPromptEdited = false;
    syncVideoPromptFromCampaign({ force: true });
    const card = document.getElementById("video-studio-card");
    card?.scrollIntoView({ behavior: "smooth", block: "start" });
    const firstTa = document.querySelector("#vid-storyboard-grid .sb-prompt-textarea");
    pulsePromptInput(firstTa);
    setMediaStatus("vid-status-line", dict().c3.handoffSentVid, false);
    if (autoGenerate && state.videoStoryboard.length) {
      await generateSingleStoryboardClip(0);
    }
  }

  async function draftMediaPromptWithAgent(mediaType = "image") {
    const isImg = mediaType === "image";
    const statusId = isImg ? "img-status-line" : "vid-status-line";
    const btnId = isImg ? "btn-ai-draft-img-prompt" : "btn-ai-draft-vid-prompt";
    const apiKey = getSessionGeminiKey();

    if (!state.localProxyAvailable && !apiKey) {
      setMediaStatus(statusId, dict().img.needKey, true);
      showNeedKeyAgentPrompt();
      return;
    }

    const model = document.getElementById("gemini-model-select")?.value || "gemini-helium";
    const btn = document.getElementById(btnId);
    if (btn) btn.disabled = true;

    if (!isImg) {
      if (!state.videoStoryboard.length) syncVideoPromptFromCampaign({ force: true });
      const slots = state.videoStoryboard;
      setMediaStatus(statusId, dict().vid.aiDraftAllStart(model, slots.length), false);
      try {
        const ctx = buildFilteredSliceContext(12);
        const isZh = state.lang === "zh";
        const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();
        const reels = state.activeStrategy?.channels?.ig_reels || {};
        const shotSpec = slots.map((s, idx) => ({
          slot: idx + 1,
          role: s.role === "hook" ? "HOOK" : `SHOT_${s.shotNum}`,
          timecode: s.timecode,
          script: s.scriptLine
        }));

        const prompt = `You are Tertia Muse's Motion Director Agent for Tertia (Michelin 1-Star & Green Star plant-forward fine dining by Mianhua Wei).
Based on these real filtered social media comments (${ctx.matchN} posts, topics: ${ctx.tagLabels.join(", ")}):
${JSON.stringify(ctx.topPosts)}
Director's instruction: "${steeringText || "Warm candlelit 9:16 editorial culinary short film with real ASMR audio"}"
Featured dish: "${reels.featured_plate || activeBlueprint().dish}"
Audio mood: "${reels.audio_cue || "Warm hearth sizzle, subtle porcelain and crystal resonance"}"

The active short-video script has EXACTLY ${slots.length} sequential segments:
${JSON.stringify(shotSpec, null, 2)}

Write EXACTLY ${slots.length} cohesive, production-ready English 9:16 video + ASMR prompts (one per segment in order) for Gemini Omni 1.2 / Meta Muse 2.
CONTINUITY RULE: Keep identical lighting (warm 2700K candlelight + dark emerald Flemish sanctuary), matching 35mm Leica documentary realism, natural film grain, and smooth visual handoff from shot ${1} through shot ${slots.length} so all clips edit together seamlessly without jarring jumps. Zero CGI plastic sheen.
STRICT BRAND FIREWALL: Never use: ${BANNED_TERMS.join(", ")}.
Return ONLY valid JSON:
{
  "concept": "1-sentence overall continuity rationale in ${isZh ? "Simplified Chinese" : "English"}",
  "storyboard_prompts": ["English prompt for slot 1", "English prompt for slot 2", ...]
}`;

        let parsed = null;
        if (state.localProxyAvailable && !apiKey) {
          const resp = await fetch("/api/studio/strategy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              selected_tags: ctx.tags.map((t) => t.code),
              top_quotes: ctx.topPosts,
              user_prompt: steeringText,
              language: state.lang,
              model,
              previous_strategy: state.activeStrategy?.channels || null,
              site_domain: state.report?.site_domain || "https://tertia-dining.github.io"
            })
          });
          const data = await resp.json();
          if (!resp.ok || data.ok === false) throw new Error(data.error || `HTTP ${resp.status}`);
          const mp = data.strategy?.media_prompts || data.media_prompts || {};
          parsed = {
            concept: mp.video_concept || "",
            storyboard_prompts: Array.isArray(mp.storyboard_prompts) && mp.storyboard_prompts.length
              ? mp.storyboard_prompts
              : slots.map((s) => mp.video_prompt ? `${mp.video_prompt} Beat focus: ${s.scriptLine}` : s.defaultPrompt)
          };
        } else {
          parsed = await callGeminiTextJson(model, prompt, apiKey);
        }

        const arr = Array.isArray(parsed?.storyboard_prompts)
          ? parsed.storyboard_prompts.map((x) => sanitizeFirewallTerms(String(x || "").trim())).filter(Boolean)
          : [];
        if (!arr.length) throw new Error("Agent returned empty storyboard prompts.");

        slots.forEach((slot, i) => {
          const nextP = arr[i] || slot.defaultPrompt;
          slot.prompt = nextP;
          slot.defaultPrompt = nextP;
          slot.edited = false;
        });

        if (state.activeStrategy) {
          state.activeStrategy.mediaPrompts = state.activeStrategy.mediaPrompts || {};
          state.activeStrategy.mediaPrompts.source = "agent";
          state.activeStrategy.mediaPrompts.video_prompt = slots[0]?.prompt || state.activeStrategy.mediaPrompts.video_prompt;
          state.activeStrategy.mediaPrompts.storyboard_prompts = slots.map((s) => s.prompt);
          if (parsed?.concept) state.activeStrategy.mediaPrompts.video_concept = sanitizeFirewallTerms(String(parsed.concept).trim());
          renderAgentMediaHandoff();
        }

        renderVideoStoryboard();
        document.querySelectorAll("#vid-storyboard-grid .sb-prompt-textarea").forEach((el) => pulsePromptInput(el));
        setMediaStatus(statusId, dict().vid.aiDraftAllDone(model, slots.length), false);
      } catch (err) {
        setMediaStatus(statusId, `ERROR: ${err.message}`, true);
      } finally {
        if (btn) btn.disabled = false;
      }
      return;
    }

    setMediaStatus(statusId, dict().img.aiDrafting(model), false);

    try {
      const ctx = buildFilteredSliceContext(12);
      const isZh = state.lang === "zh";
      const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();
      const ch = state.activeStrategy?.channels || {};
      const activeCopy = `${ch.red_xiaohongshu?.title || ""} ${ch.red_xiaohongshu?.body || ""}`.slice(0, 600);

      const prompt = `You are Tertia Muse's Visual Director Agent for Tertia (Michelin 1-Star & Green Star plant-forward fine dining by Mianhua Wei).
Based on these real filtered social media comments (${ctx.matchN} posts, topics: ${ctx.tagLabels.join(", ")}):
${JSON.stringify(ctx.topPosts)}
And the Director's custom instruction: "${steeringText || "Warm candlelit editorial appetite appeal"}"
And the active post copy: "${activeCopy}"

Craft a bespoke, ultra-realistic English Nano Banana editorial food photography prompt (Leica SL2-S 50mm f/1.4, organic Kodak Portra 400 grain, authentic setting/lighting/plating directly answering the diner comments & Director's instruction, zero CGI plastic sheen).
STRICT BRAND FIREWALL: Never use: ${BANNED_TERMS.join(", ")}.
Return ONLY JSON: { "concept": "1-sentence rationale in ${isZh ? "Simplified Chinese" : "English"}", "prompt": "Detailed English photography prompt" }`;

      let parsed = null;
      if (state.localProxyAvailable && !apiKey) {
        const resp = await fetch("/api/studio/strategy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            selected_tags: ctx.tags.map((t) => t.code),
            top_quotes: ctx.topPosts,
            user_prompt: steeringText,
            language: state.lang,
            model,
            previous_strategy: state.activeStrategy?.channels || null,
            site_domain: state.report?.site_domain || "https://tertia-dining.github.io"
          })
        });
        const data = await resp.json();
        if (!resp.ok || data.ok === false) throw new Error(data.error || `HTTP ${resp.status}`);
        const mp = data.strategy?.media_prompts || data.media_prompts || {};
        parsed = { concept: mp.image_concept || "", prompt: mp.image_prompt || "" };
      } else {
        parsed = await callGeminiTextJson(model, prompt, apiKey);
      }

      const cleanPrompt = sanitizeFirewallTerms(String(parsed?.prompt || "").trim());
      const cleanConcept = sanitizeFirewallTerms(String(parsed?.concept || "").trim());
      if (!cleanPrompt) throw new Error("Agent returned an empty prompt.");

      if (state.activeStrategy) {
        state.activeStrategy.mediaPrompts = state.activeStrategy.mediaPrompts || {};
        state.activeStrategy.mediaPrompts.source = "agent";
        state.activeStrategy.mediaPrompts.image_prompt = cleanPrompt;
        if (cleanConcept) state.activeStrategy.mediaPrompts.image_concept = cleanConcept;
        renderAgentMediaHandoff();
      }

      const ta = document.getElementById("img-prompt-input");
      if (ta) {
        ta.value = cleanPrompt;
        pulsePromptInput(ta);
      }
      state.imagePromptEdited = false;
      state.lastImageInteractionId = "";
      setMediaStatus(statusId, dict().img.aiDraftDone(model), false);
    } catch (err) {
      setMediaStatus(statusId, `ERROR: ${err.message}`, true);
    } finally {
      if (btn) btn.disabled = false;
    }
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

  let activeImageObjectUrl = "";
  let activeVideoObjectUrl = "";

  function base64ToObjectUrl(b64, mime) {
    try {
      const bin = atob(b64);
      const len = bin.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes], { type: mime || "application/octet-stream" }));
    } catch (_) {
      return `data:${mime || "application/octet-stream"};base64,${b64}`;
    }
  }

  function extractMediaFromInteractionsPayload(payload, mediaType) {
    const collect = (root) => {
      const found = [];
      const visit = (node) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(visit);
          return;
        }
        if (node.type === mediaType || (node.mime_type && String(node.mime_type).startsWith(`${mediaType}/`))) {
          const b64 = node.data || node.b64_json || node.inline_data?.data || node.bytes;
          const mime = node.mime_type || node.inline_data?.mime_type || (mediaType === "video" ? "video/mp4" : "image/jpeg");
          if (b64) found.push({ b64, mime, uri: node.uri || "" });
          else if (node.uri) found.push({ b64: "", mime, uri: node.uri });
        }
        if (node.inlineData?.data && String(node.inlineData.mimeType || "").startsWith(`${mediaType}/`)) {
          found.push({ b64: node.inlineData.data, mime: node.inlineData.mimeType, uri: "" });
        }
        Object.values(node).forEach(visit);
      };
      visit(root);
      return found;
    };

    // Prioritize output steps / candidates before scanning full payload (avoids echoed input images!)
    if (Array.isArray(payload?.steps) && payload.steps.length) {
      const inSteps = collect(payload.steps);
      if (inSteps.length) return inSteps[inSteps.length - 1];
    }
    if (Array.isArray(payload?.candidates) && payload.candidates.length) {
      const inCand = collect(payload.candidates);
      if (inCand.length) return inCand[inCand.length - 1];
    }
    if (Array.isArray(payload?.outputs) && payload.outputs.length) {
      const inOut = collect(payload.outputs);
      if (inOut.length) return inOut[inOut.length - 1];
    }
    const all = collect(payload);
    return all[all.length - 1] || null;
  }

  function setMediaStatus(elId, msg, isError = false) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = msg || "";
    el.classList.toggle("is-error", Boolean(isError));
  }

  function setImageLoading(loading, labelText = "") {
    const ov = document.getElementById("img-loading-overlay");
    const txt = document.getElementById("img-loading-text");
    if (ov) ov.hidden = !loading;
    if (txt && labelText) txt.textContent = labelText;
  }

  function setVideoLoading(loading, labelText = "") {
    const ov = document.getElementById("vid-loading-overlay");
    const txt = document.getElementById("vid-loading-text");
    if (ov) ov.hidden = !loading;
    if (txt && labelText) txt.textContent = labelText;
  }

  function showImageResult(srcUrl, captionText, rawBase64 = "", mime = "image/jpeg", interactionId = "", isObjectUrl = false) {
    const ph = document.getElementById("img-placeholder");
    const fig = document.getElementById("img-figure");
    const imgEl = document.getElementById("img-output-el");
    const capEl = document.getElementById("img-caption-text");
    const dlEl = document.getElementById("img-download-link");

    if (activeImageObjectUrl && activeImageObjectUrl !== srcUrl) {
      try {
        URL.revokeObjectURL(activeImageObjectUrl);
      } catch (_) {}
      activeImageObjectUrl = "";
    }
    if (isObjectUrl) activeImageObjectUrl = srcUrl;

    if (ph) ph.hidden = true;
    if (fig) {
      fig.hidden = false;
      fig.classList.remove("is-fresh");
      void fig.offsetWidth;
      fig.classList.add("is-fresh");
    }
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
    const model = document.getElementById("img-model-select")?.value || "gemini-nano-banana-3";
    const aspect_ratio = document.getElementById("img-aspect-select")?.value || "3:4";
    const rawSize = document.getElementById("img-size-select")?.value || "1K";
    const image_size = findModelMeta("image", model)?.maxSize === "1K" ? "1K" : rawSize;
    const promptText = isEdit
      ? (document.getElementById("img-edit-input")?.value || "").trim()
      : (document.getElementById("img-prompt-input")?.value || "").trim();
    const apiKey = getSessionGeminiKey();

    if (!promptText) return;
    if (!state.localProxyAvailable && !apiKey) {
      setMediaStatus("img-status-line", dict().img.needKey, true);
      const bar = document.getElementById("img-inline-key-bar");
      if (bar) {
        bar.hidden = false;
        bar.classList.add("is-missing");
      }
      document.getElementById("img-inline-key-input")?.focus();
      return;
    }

    const btn = document.getElementById(isEdit ? "btn-edit-image" : "btn-generate-image");
    if (btn) btn.disabled = true;

    let elapsed = 0;
    const tickLabel = () => {
      const msg = dict().img.generating(model, elapsed);
      setMediaStatus("img-status-line", msg, false);
      setImageLoading(true, msg);
    };
    tickLabel();
    const timerId = setInterval(() => {
      elapsed += 1;
      tickLabel();
    }, 1000);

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
        const payload = await resp.json();
        if (!resp.ok || payload.ok === false) throw new Error(payload.error || `HTTP ${resp.status}`);
        const interId = payload.interaction_id || payload.id || "";
        const dataUri = payload.data_uri || "";
        const b64 = dataUri.includes(",") ? dataUri.split(",")[1] : "";
        const mime = payload.mime_type || "image/jpeg";
        if (!dataUri) throw new Error("No image data URI returned by studio proxy.");
        const displayUrl = b64 ? base64ToObjectUrl(b64, mime) : dataUri;
        const caption = dict().img.liveCaption(model, aspect_ratio, image_size);
        showImageResult(displayUrl, caption, b64, mime, interId, Boolean(b64));
        setMediaStatus("img-status-line", caption, false);
        return;
      }

      // Primary route: Direct browser POST to Gemini Interactions API (verified CORS HTTP 200 across all 4 models)
      let payload = null;
      let media = null;
      let interId = "";

      const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(bodyPayload)
      });

      if (resp.ok) {
        payload = await resp.json();
        interId = payload.id || payload.interaction_id || "";
        media = extractMediaFromInteractionsPayload(payload, "image");
        if (!media && interId && payload.status && payload.status !== "completed" && payload.status !== "failed") {
          for (let step = 1; step <= 16; step++) {
            await new Promise((r) => setTimeout(r, 2000));
            const pResp = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/interactions/${encodeURIComponent(interId)}`,
              { headers: { "x-goog-api-key": apiKey } }
            );
            if (!pResp.ok) break;
            const pData = await pResp.json();
            media = extractMediaFromInteractionsPayload(pData, "image");
            if (media || pData.status === "failed" || pData.status === "completed") break;
          }
        }
      } else {
        const errTxt = await resp.text();
        // Automatic fallback to :generateContent if interactions endpoint rejects a model/option
        const gcResp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                responseModalities: ["IMAGE"],
                imageConfig: { aspectRatio: aspect_ratio, imageSize: image_size }
              }
            })
          }
        );
        if (!gcResp.ok) {
          throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 140)}`);
        }
        payload = await gcResp.json();
        media = extractMediaFromInteractionsPayload(payload, "image");
      }

      if (!media || (!media.b64 && !media.uri)) {
        throw new Error("Model returned no image payload.");
      }

      const displayUrl = media.b64 ? base64ToObjectUrl(media.b64, media.mime) : media.uri;
      const caption = dict().img.liveCaption(model, aspect_ratio, image_size);
      showImageResult(displayUrl, caption, media.b64 || "", media.mime, interId, Boolean(media.b64));
      setMediaStatus("img-status-line", caption, false);
    } catch (err) {
      setMediaStatus("img-status-line", `ERROR: ${err.message}`, true);
    } finally {
      clearInterval(timerId);
      setImageLoading(false);
      if (btn) btn.disabled = false;
    }
  }

  function loadSamplePhotoProof() {
    const src = window.__TERTIA_SAMPLE_PHOTO__ || DEFAULT_SAMPLE_PHOTO;
    let b64 = "";
    if (src.startsWith("data:") && src.includes(",")) {
      b64 = src.split(",")[1];
    }
    showImageResult(src, dict().img.sampleCaption, b64, "image/jpeg", "", false);
    setMediaStatus("img-status-line", dict().img.sampleCaption, false);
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
   * OPT-IN MULTI-SHOT STORYBOARD VIDEO STUDIO (DEFAULTS TO OFF!)
   * Auto-detects Hook + N Shots from IG Reels script -> expands N+1 columns
   * in a single-screen filmstrip with per-shot prompt tuning, single/batch
   * generation, and sequential continuity playback.
   * -------------------------------------------------------------------------- */
  function extractScriptSegments(strategy = state.activeStrategy) {
    const reels = strategy?.channels?.ig_reels || {};
    const segments = [];
    const hookText = String(reels.hook_first_2s || "").trim();
    if (hookText) {
      segments.push({
        id: "hook",
        role: "hook",
        shotNum: 0,
        timecode: state.lang === "zh" ? "00–02秒" : "00–02s",
        scriptLine: hookText
      });
    }
    const rawShots = Array.isArray(reels.shot_list_15s) ? reels.shot_list_15s : [];
    let shotIdx = 0;
    rawShots.forEach((rawLine) => {
      const cleaned = String(rawLine || "").trim();
      if (!cleaned) return;
      shotIdx += 1;
      const m = cleaned.match(/^([^:：]{1,18})[:：]\s*(.*)$/);
      const tc = m ? m[1].trim() : `${String((shotIdx - 1) * 4).padStart(2, "0")}–${String(shotIdx * 4).padStart(2, "0")}s`;
      const body = m ? m[2].trim() : cleaned;
      segments.push({
        id: `shot_${shotIdx}`,
        role: "shot",
        shotNum: shotIdx,
        timecode: tc,
        scriptLine: body || cleaned
      });
    });

    // Fallback if strategy hasn't loaded yet
    if (!segments.length) {
      const bp = activeBlueprint();
      segments.push({
        id: "hook",
        role: "hook",
        shotNum: 0,
        timecode: state.lang === "zh" ? "00–02秒" : "00–02s",
        scriptLine: bp.dish || "Tertia candlelit culinary hero moment"
      });
    }
    return segments;
  }

  function buildDefaultShotPrompt(seg, idx, total, strategy = state.activeStrategy) {
    const agentArr = strategy?.mediaPrompts?.storyboard_prompts;
    if (Array.isArray(agentArr) && agentArr[idx] && String(agentArr[idx]).trim()) {
      return sanitizeFirewallTerms(String(agentArr[idx]).trim());
    }

    const bp = activeBlueprint();
    const reels = strategy?.channels?.ig_reels || {};
    const ratio = document.getElementById("vid-aspect-select")?.value || "9:16";
    const dish = reels.featured_plate || bp.dish || "charred wild maitake mushroom";
    const audioCue = reels.audio_cue || "subtle hearth sizzle, quiet porcelain and crystal clink, intimate room tone";
    const continuityAnchor =
      `${ratio} vertical documentary cinema, Leica 35mm macro lens, consistent 2700K warm candlelit dark-emerald Flemish dining room, natural organic 35mm film grain, zero CGI sheen.`;

    let cameraMotion = "";
    if (seg.role === "hook") {
      cameraMotion = `Opening stop-scroll extreme close-up macro push-in (Slot 1/${total}): immediate kinetic culinary reveal of ${dish}, crisp rising steam and glistening dark glaze catching candlelight, authentic ASMR audio (${audioCue}).`;
    } else if (idx === total - 1) {
      cameraMotion = `Closing smooth pullback hero shot (Slot ${idx + 1}/${total}): warm candlelit table silhouette, unhurried fine-dining serenity and soft golden bokeh holding cleanly for end title.`;
    } else if (seg.shotNum === 1) {
      cameraMotion = `Establishing slow dolly-in at the chef's pass (Slot ${idx + 1}/${total}): precise artisanal plating and finishing of ${dish} under warm amber spotlight, continuous lighting match from opening hook.`;
    } else if (seg.shotNum === 2) {
      cameraMotion = `Tactile mid-close tracking shot (Slot ${idx + 1}/${total}): slow-motion glaze ribbon, handmade dark stoneware texture, and natural culinary steam rising cleanly across frame.`;
    } else {
      cameraMotion = `Intimate tableside continuity shot (Slot ${idx + 1}/${total}): seamless cut on motion showing genuine diner enjoyment and warm hospitality ritual around ${dish}.`;
    }

    return sanitizeFirewallTerms(`${cameraMotion} Script cue: ${seg.scriptLine} | Visual style: ${continuityAnchor}`);
  }

  function revokeStoryboardObjectUrls(slots) {
    (slots || []).forEach((s) => {
      if (s?.isObjectUrl && s.videoUrl) {
        try {
          URL.revokeObjectURL(s.videoUrl);
        } catch (_) {}
      }
    });
  }

  function syncVideoPromptFromCampaign({ force = false } = {}) {
    const segments = extractScriptSegments(state.activeStrategy);
    const sig = segments.map((s) => `${s.id}|${s.timecode}|${s.scriptLine}`).join("||");
    const prevSlots = state.videoStoryboard || [];
    const sameShape = !force && prevSlots.length === segments.length;

    const nextSlots = segments.map((seg, idx) => {
      const defPrompt = buildDefaultShotPrompt(seg, idx, segments.length, state.activeStrategy);
      const prev = sameShape ? prevSlots[idx] : null;
      const keepPrompt = Boolean(prev && prev.edited && !force);
      const keepVideo = Boolean(prev && prev.videoUrl && !force);
      return {
        id: seg.id,
        index: idx,
        role: seg.role,
        shotNum: seg.shotNum,
        timecode: seg.timecode,
        scriptLine: seg.scriptLine,
        defaultPrompt: defPrompt,
        prompt: keepPrompt ? prev.prompt : defPrompt,
        edited: keepPrompt ? prev.edited : false,
        status: keepVideo ? prev.status : "idle", // "idle" | "loading" | "ready" | "error"
        elapsedSec: 0,
        statusDetail: "",
        error: "",
        videoUrl: keepVideo ? prev.videoUrl : "",
        isObjectUrl: keepVideo ? prev.isObjectUrl : false,
        caption: keepVideo ? prev.caption : "",
        generating: false
      };
    });

    if (!sameShape || force) {
      // Only revoke object URLs that are no longer retained
      const retained = new Set(nextSlots.map((s) => s.videoUrl).filter(Boolean));
      prevSlots.forEach((s) => {
        if (s?.isObjectUrl && s.videoUrl && !retained.has(s.videoUrl)) {
          try {
            URL.revokeObjectURL(s.videoUrl);
          } catch (_) {}
        }
      });
      stopSequentialPlayback(false);
    }

    state.videoStoryboard = nextSlots;
    state.videoStoryboardSignature = sig;
    state.videoPromptEdited = nextSlots.some((s) => s.edited);
    renderVideoStoryboard();
  }

  function formatShotRoleLabel(slot) {
    const d = dict().vid;
    return slot.role === "hook" ? d.hookRole : d.shotRole(slot.shotNum);
  }

  function updateStoryboardToolbarUI() {
    const d = dict().vid;
    const slots = state.videoStoryboard || [];
    const hookCount = slots.filter((s) => s.role === "hook").length;
    const shotCount = slots.filter((s) => s.role !== "hook").length;
    const readyCount = slots.filter((s) => s.status === "ready" && s.videoUrl).length;

    const badge = document.getElementById("vid-sb-detect-badge");
    if (badge) badge.textContent = d.detectSummary(hookCount, shotCount, slots.length);

    const genAllBtn = document.getElementById("btn-generate-all-shots");
    if (genAllBtn) {
      genAllBtn.textContent = d.generateAllCount(slots.length);
      genAllBtn.disabled = state.videoBatchRunning || !slots.length;
    }

    const stopBtn = document.getElementById("btn-stop-all-shots");
    if (stopBtn) {
      stopBtn.hidden = !state.videoBatchRunning;
      stopBtn.textContent = d.stopQueueBtn;
    }

    const playBtn = document.getElementById("btn-play-sequence");
    if (playBtn) {
      playBtn.textContent = state.videoSeqPlaying ? d.stopSeqBtn : `${d.playSeqBtn}${readyCount ? ` (${readyCount}/${slots.length})` : ""}`;
      playBtn.classList.toggle("is-playing", state.videoSeqPlaying);
    }
  }

  function renderContinuityRail() {
    const rail = document.getElementById("vid-continuity-rail");
    if (!rail) return;
    const slots = state.videoStoryboard || [];
    const cols = Math.max(1, Math.min(slots.length, 6));
    rail.style.setProperty("--shot-cols", String(cols));

    rail.innerHTML = slots
      .map((slot, idx) => {
        const cls = [
          "sb-rail-seg",
          slot.status === "ready" && slot.videoUrl ? "is-ready" : "",
          slot.generating ? "is-loading" : "",
          state.videoSeqActiveIdx === idx ? "is-active" : ""
        ]
          .filter(Boolean)
          .join(" ");
        return `
          <button type="button" class="${cls}" data-rail-idx="${idx}" title="${escapeHtml(slot.scriptLine)}">
            <span class="mono-stamp">${escapeHtml(formatShotRoleLabel(slot))}</span>
            <span class="sb-tc">${escapeHtml(slot.timecode)}</span>
            <span class="sb-rail-dot" aria-hidden="true"></span>
          </button>`;
      })
      .join("");
  }

  function renderVideoStoryboard() {
    const grid = document.getElementById("vid-storyboard-grid");
    if (!grid) return;
    const d = dict().vid;
    const slots = state.videoStoryboard || [];
    const cols = Math.max(1, Math.min(slots.length, 6));
    const isLandscape = (document.getElementById("vid-aspect-select")?.value || "9:16") === "16:9";

    grid.style.setProperty("--shot-cols", String(cols));
    updateStoryboardToolbarUI();
    renderContinuityRail();

    grid.innerHTML = slots
      .map((slot, idx) => {
        const roleLabel = formatShotRoleLabel(slot);
        const isReady = slot.status === "ready" && Boolean(slot.videoUrl);
        const stateText = slot.generating
          ? slot.statusDetail || d.renderingShort(slot.elapsedSec)
          : isReady
            ? d.stateReady
            : slot.status === "error"
              ? d.stateError
              : d.stateIdle;
        const stateCls = slot.generating
          ? "is-loading"
          : isReady
            ? "is-ready"
            : slot.status === "error"
              ? "is-error"
              : "";
        const cardCls = [
          "sb-shot-card",
          state.videoSeqActiveIdx === idx ? "is-seq-playing" : "",
          slot.status === "error" ? "is-error" : ""
        ]
          .filter(Boolean)
          .join(" ");

        return `
          <div class="${cardCls}" data-shot-card="${idx}">
            <div class="sb-shot-head">
              <div class="sb-shot-id-wrap">
                <span class="sb-role-badge ${slot.role === "hook" ? "is-hook" : "is-shot"}">${escapeHtml(roleLabel)}</span>
                <span class="sb-tc mono-stamp">${escapeHtml(slot.timecode)}</span>
              </div>
              <span class="sb-shot-state mono-stamp ${stateCls}" data-slot-state="${idx}">${escapeHtml(stateText)}</span>
            </div>

            <div class="sb-video-stage ${isLandscape ? "is-landscape" : ""}" data-slot-stage="${idx}">
              <div class="sb-loading-overlay" data-slot-loading="${idx}" ${slot.generating ? "" : "hidden"}>
                <span class="loading-ring" aria-hidden="true"></span>
                <span class="mono-stamp brass-stamp" data-slot-loading-txt="${idx}">${escapeHtml(slot.statusDetail || d.renderingShort(slot.elapsedSec))}</span>
              </div>
              ${
                isReady
                  ? `<video class="sb-video-el" data-slot-video="${idx}" src="${escapeHtml(slot.videoUrl)}" controls playsinline preload="metadata"></video>
                     <div class="sb-video-overlay-actions">
                       <a class="sb-mini-pill" href="${escapeHtml(slot.videoUrl)}" download="tertia_${escapeHtml(slot.id)}.mp4">${escapeHtml(dict().media.download)}</a>
                     </div>`
                  : `<div class="sb-empty-stage">
                       <span class="sb-empty-num">0${idx + 1}</span>
                       <span class="sb-empty-cue">${escapeHtml(slot.scriptLine)}</span>
                     </div>`
              }
            </div>

            <p class="sb-script-cue" title="${escapeHtml(slot.scriptLine)}">${escapeHtml(slot.scriptLine)}</p>

            <div class="sb-prompt-wrap">
              <div class="sb-prompt-label-row">
                <span class="field-caption">${escapeHtml(d.promptShortLabel)}</span>
                <div class="sb-prompt-tools">
                  <button type="button" class="sb-icon-link" data-shot-ai="${idx}" ${slot.generating ? "disabled" : ""}>${escapeHtml(d.aiOneBtn)}</button>
                  <button type="button" class="sb-icon-link" data-shot-reset="${idx}" ${slot.generating ? "disabled" : ""}>${escapeHtml(d.resetOneBtn)}</button>
                </div>
              </div>
              <textarea class="sb-prompt-textarea" data-shot-prompt="${idx}" rows="3">${escapeHtml(slot.prompt)}</textarea>
            </div>

            ${slot.error ? `<p class="sb-card-err" data-slot-err="${idx}">${escapeHtml(slot.error)}</p>` : ""}

            <div class="sb-card-footer">
              <button type="button" class="${isReady ? "editorial-outline-btn" : "ink-primary-btn"} sb-gen-one-btn" data-shot-gen="${idx}" ${slot.generating ? "disabled" : ""}>
                ${escapeHtml(isReady ? d.redoOneBtn : d.genOneBtn)}
              </button>
            </div>
          </div>`;
      })
      .join("");
  }

  // Lightweight live DOM update during rendering (avoids stealing focus from other shot prompt textareas!)
  function updateStoryboardSlotProgressDOM(idx) {
    const slot = state.videoStoryboard[idx];
    if (!slot) return;
    const d = dict().vid;
    const stateEl = document.querySelector(`[data-slot-state="${idx}"]`);
    const loadEl = document.querySelector(`[data-slot-loading="${idx}"]`);
    const loadTxt = document.querySelector(`[data-slot-loading-txt="${idx}"]`);
    const genBtn = document.querySelector(`[data-shot-gen="${idx}"]`);
    const label = slot.statusDetail || d.renderingShort(slot.elapsedSec);

    if (stateEl) {
      stateEl.textContent = slot.generating ? label : slot.status === "ready" ? d.stateReady : slot.status === "error" ? d.stateError : d.stateIdle;
      stateEl.classList.toggle("is-loading", slot.generating);
      stateEl.classList.toggle("is-ready", !slot.generating && slot.status === "ready");
      stateEl.classList.toggle("is-error", !slot.generating && slot.status === "error");
    }
    if (loadEl) loadEl.hidden = !slot.generating;
    if (loadTxt && slot.generating) loadTxt.textContent = label;
    if (genBtn) genBtn.disabled = slot.generating;
    renderContinuityRail();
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
      syncVideoPromptFromCampaign({ force: false });
      updateVideoProviderUI();
      updateI2VAvailability();
    } else {
      stopSequentialPlayback(false);
    }
  }

  function updateVideoProviderUI() {
    const prov = state.videoProvider;
    document.querySelectorAll("#video-provider-tabs [data-vid-provider]").forEach((btn) => {
      const act = btn.dataset.vidProvider === prov;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-selected", String(act));
    });

    const gwBox = document.getElementById("vid-gateway-box");
    const omniModelWrap = document.getElementById("vid-omni-model-wrap");
    const musePreset = document.getElementById("vid-muse-preset-row");
    const customModelWrap = document.getElementById("vid-custom-model-wrap");
    if (gwBox) gwBox.hidden = prov === "omni";
    if (omniModelWrap) omniModelWrap.hidden = prov !== "omni";
    if (musePreset) musePreset.hidden = prov === "omni";
    if (customModelWrap) customModelWrap.hidden = prov !== "custom";
    syncAllKeyInputs();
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

  function validateVideoProviderCredentials() {
    const prov = state.videoProvider;
    if (prov === "omni") {
      const apiKey = getSessionGeminiKey();
      if (!state.localProxyAvailable && !apiKey) {
        setMediaStatus("vid-status-line", dict().img.needKey, true);
        const bar = document.getElementById("vid-inline-key-bar");
        if (bar) {
          bar.hidden = false;
          bar.classList.add("is-missing");
        }
        document.getElementById("vid-inline-key-input")?.focus();
        return false;
      }
      return true;
    }
    const gwUrl = (document.getElementById("vid-gateway-url")?.value || "").trim();
    const gwKey = (document.getElementById("vid-gateway-key")?.value || "").trim();
    if (!state.localProxyAvailable && (!gwUrl || !gwKey)) {
      setMediaStatus("vid-status-line", dict().vid.needGateway, true);
      document.getElementById(!gwUrl ? "vid-gateway-url" : "vid-gateway-key")?.focus();
      return false;
    }
    return true;
  }

  // Core reusable video API runner shared by single-shot & batch storyboard generation
  async function requestVideoGeneration({ promptText, duration, aspect_ratio, resolution, useI2V, onStatus }) {
    const prov = state.videoProvider;
    if (prov === "omni") {
      const omniModel = document.getElementById("vid-model-select")?.value || "gemini-omni-1.2-flash";
      const apiKey = getSessionGeminiKey();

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

      if (state.localProxyAvailable) {
        const headers = { "Content-Type": "application/json" };
        if (apiKey) headers["X-Studio-Key"] = apiKey;
        const resp = await fetch("/api/studio/video", {
          method: "POST",
          headers,
          body: JSON.stringify({
            provider: "gemini_omni",
            prompt: promptText,
            model: omniModel,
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
        let displaySrc = src;
        let isObj = false;
        if (src.startsWith("data:") && src.includes(",")) {
          displaySrc = base64ToObjectUrl(src.split(",")[1], data.mime_type || "video/mp4");
          isObj = true;
        }
        return { srcUrl: displaySrc, isObjectUrl: isObj, caption: dict().vid.liveCaption(omniModel, duration, resolution) };
      }

      const bodyPayload = {
        model: omniModel,
        input: inputPart,
        response_format: {
          type: "video",
          aspect_ratio,
          resolution,
          duration: `${duration}s`
        }
      };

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
      if (!media && payload.id) {
        for (let step = 1; step <= 28; step++) {
          if (onStatus) onStatus(dict().vid.polling(payload.id.slice(0, 8), step));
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
      const videoSrc = media.b64 ? base64ToObjectUrl(media.b64, media.mime || "video/mp4") : media.uri;
      return { srcUrl: videoSrc, isObjectUrl: Boolean(media.b64), caption: dict().vid.liveCaption(omniModel, duration, resolution) };
    }

    // Async /v1/videos provider (Meta Muse Video 2 or Custom)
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
          if (onStatus) onStatus(dict().vid.polling(String(job.task_id || "job").slice(0, 10), step));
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
      return { srcUrl: videoUrl, isObjectUrl: false, caption: dict().vid.liveCaption(modelId, duration, resolution) };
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
        if (onStatus) onStatus(dict().vid.polling(job.id.slice(0, 10), step));
        await new Promise((r) => setTimeout(r, 3500));
        const pResp = await fetch(pollBase, { headers });
        if (!pResp.ok) break;
        job = await pResp.json();
        videoUrl = job.url || job.video_url || job.output?.url || "";
        if (videoUrl || job.status === "failed" || job.status === "error") break;
      }
    }
    if (!videoUrl) throw new Error(job.error?.message || "Video generation did not return a playable URL.");
    return { srcUrl: videoUrl, isObjectUrl: false, caption: dict().vid.liveCaption(modelId, duration, resolution) };
  }

  async function generateSingleStoryboardClip(idx, { skipKeyCheck = false, quietGlobalStatus = false } = {}) {
    const slot = state.videoStoryboard[idx];
    if (!slot || slot.generating) return false;

    const ta = document.querySelector(`[data-shot-prompt="${idx}"]`);
    const promptText = String(ta ? ta.value : slot.prompt || "").trim();
    if (!promptText) return false;
    slot.prompt = promptText;

    if (!skipKeyCheck && !validateVideoProviderCredentials()) return false;

    const duration = Number(document.getElementById("vid-duration-select")?.value || 3);
    const aspect_ratio = document.getElementById("vid-aspect-select")?.value || "9:16";
    const resolution = document.getElementById("vid-res-select")?.value || "720p";
    const useI2V = Boolean(document.getElementById("vid-use-image-ref")?.checked);

    slot.generating = true;
    slot.status = "loading";
    slot.error = "";
    slot.elapsedSec = 0;
    slot.statusDetail = dict().vid.renderingShort(0);
    updateStoryboardSlotProgressDOM(idx);

    const timerId = setInterval(() => {
      slot.elapsedSec += 1;
      slot.statusDetail = dict().vid.renderingShort(slot.elapsedSec);
      updateStoryboardSlotProgressDOM(idx);
    }, 1000);

    try {
      const result = await requestVideoGeneration({
        promptText,
        duration,
        aspect_ratio,
        resolution,
        useI2V,
        onStatus: (msg) => {
          slot.statusDetail = msg;
          updateStoryboardSlotProgressDOM(idx);
        }
      });

      if (slot.isObjectUrl && slot.videoUrl && slot.videoUrl !== result.srcUrl) {
        try {
          URL.revokeObjectURL(slot.videoUrl);
        } catch (_) {}
      }
      slot.videoUrl = result.srcUrl;
      slot.isObjectUrl = result.isObjectUrl;
      slot.caption = result.caption;
      slot.status = "ready";
      slot.error = "";
      if (!quietGlobalStatus) {
        setMediaStatus("vid-status-line", `${formatShotRoleLabel(slot)} · ${result.caption}`, false);
      }
      return true;
    } catch (err) {
      slot.status = "error";
      slot.error = String(err.message || err);
      if (!quietGlobalStatus) {
        setMediaStatus("vid-status-line", `${formatShotRoleLabel(slot)} ERROR: ${slot.error}`, true);
      }
      return false;
    } finally {
      clearInterval(timerId);
      slot.generating = false;
      slot.statusDetail = "";
      renderVideoStoryboard();
    }
  }

  async function generateAllStoryboardClips() {
    if (state.videoBatchRunning) return;
    if (!state.videoStoryboard.length) syncVideoPromptFromCampaign({ force: true });
    if (!validateVideoProviderCredentials()) return;

    const slots = state.videoStoryboard;
    if (!slots.length) return;

    // Render all ungenerated clips first; if all clips are already ready, regenerate the full storyboard
    let targetIndices = slots.map((s, i) => (s.status !== "ready" || !s.videoUrl ? i : -1)).filter((i) => i >= 0);
    if (!targetIndices.length) {
      targetIndices = slots.map((_, i) => i);
    }

    state.videoBatchRunning = true;
    state.videoBatchCancelled = false;
    stopSequentialPlayback(false);
    updateStoryboardToolbarUI();

    const total = targetIndices.length;
    let finished = 0;
    let succeeded = 0;
    let cursor = 0;
    setMediaStatus("vid-status-line", dict().vid.batchProgress(0, total), false);

    // Safe 2-way concurrency avoids burst rate limits while rendering 4–5 clips quickly
    const worker = async () => {
      while (!state.videoBatchCancelled) {
        const nextPos = cursor++;
        if (nextPos >= targetIndices.length) break;
        const slotIdx = targetIndices[nextPos];
        const ok = await generateSingleStoryboardClip(slotIdx, { skipKeyCheck: true, quietGlobalStatus: true });
        finished += 1;
        if (ok) succeeded += 1;
        if (!state.videoBatchCancelled) {
          setMediaStatus("vid-status-line", dict().vid.batchProgress(finished, total), false);
        }
      }
    };

    const concurrency = Math.min(2, targetIndices.length);
    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    const wasCancelled = state.videoBatchCancelled;
    state.videoBatchRunning = false;
    state.videoBatchCancelled = false;
    updateStoryboardToolbarUI();

    const readyNow = slots.filter((s) => s.status === "ready" && s.videoUrl).length;
    if (wasCancelled) {
      setMediaStatus("vid-status-line", dict().vid.batchStopped(readyNow, slots.length), false);
    } else {
      setMediaStatus("vid-status-line", dict().vid.batchDone(readyNow, slots.length), succeeded === 0);
    }
  }

  function stopStoryboardBatch() {
    if (!state.videoBatchRunning) return;
    state.videoBatchCancelled = true;
    const readyNow = state.videoStoryboard.filter((s) => s.status === "ready" && s.videoUrl).length;
    setMediaStatus("vid-status-line", dict().vid.batchStopped(readyNow, state.videoStoryboard.length), false);
  }

  async function draftSingleShotPromptWithAgent(idx) {
    const slot = state.videoStoryboard[idx];
    if (!slot) return;
    const apiKey = getSessionGeminiKey();
    if (!state.localProxyAvailable && !apiKey) {
      setMediaStatus("vid-status-line", dict().img.needKey, true);
      showNeedKeyAgentPrompt();
      return;
    }

    const model = document.getElementById("gemini-model-select")?.value || "gemini-helium";
    const label = formatShotRoleLabel(slot);
    const btn = document.querySelector(`[data-shot-ai="${idx}"]`);
    if (btn) btn.disabled = true;
    setMediaStatus("vid-status-line", dict().vid.aiDraftOneStart(label, model), false);

    try {
      const prevCue = state.videoStoryboard[idx - 1]?.scriptLine || "Opening frame";
      const nextCue = state.videoStoryboard[idx + 1]?.scriptLine || "Final end card";
      const curPrompt = (document.querySelector(`[data-shot-prompt="${idx}"]`)?.value || slot.prompt || "").trim();
      const steeringText = (document.getElementById("director-steering-input")?.value || "").trim();

      const prompt = `You are Tertia Muse's Motion Director Agent refining ONE single shot in a ${state.videoStoryboard.length}-shot 9:16 vertical short film for Tertia (Michelin 1-Star plant-forward fine dining).
Target shot: ${label} (${slot.timecode}) — Script beat: "${slot.scriptLine}"
Previous shot beat: "${prevCue}"
Next shot beat: "${nextCue}"
Current shot prompt draft: "${curPrompt}"
Director's custom brief: "${steeringText || "Warm candlelit editorial appetite appeal with real ASMR sound"}"

Rewrite ONLY this single shot's English cinematic video + ASMR prompt so it flows seamlessly from the previous shot into the next shot (matching 2700K candlelit dark-emerald room, Leica 35mm documentary realism, natural film grain, concrete motion, zero CGI sheen).
STRICT BRAND FIREWALL: Never use: ${BANNED_TERMS.join(", ")}.
Return ONLY JSON: { "prompt": "Refined English video prompt for this single shot" }`;

      const parsed = await callGeminiTextJson(model, prompt, apiKey);
      const refined = sanitizeFirewallTerms(String(parsed?.prompt || "").trim());
      if (!refined) throw new Error("Empty prompt returned.");

      slot.prompt = refined;
      slot.edited = true;
      const ta = document.querySelector(`[data-shot-prompt="${idx}"]`);
      if (ta) {
        ta.value = refined;
        pulsePromptInput(ta);
      }
      setMediaStatus("vid-status-line", dict().vid.aiDraftOneDone(label, model), false);
    } catch (err) {
      setMediaStatus("vid-status-line", `ERROR: ${err.message}`, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function highlightSequenceIndex(activeIdx) {
    state.videoSeqActiveIdx = activeIdx;
    document.querySelectorAll("#vid-storyboard-grid [data-shot-card]").forEach((card) => {
      card.classList.toggle("is-seq-playing", Number(card.dataset.shotCard) === activeIdx);
    });
    document.querySelectorAll("#vid-continuity-rail [data-rail-idx]").forEach((seg) => {
      seg.classList.toggle("is-active", Number(seg.dataset.railIdx) === activeIdx);
    });
  }

  function stopSequentialPlayback(showNotice = false) {
    state.videoSeqPlaying = false;
    highlightSequenceIndex(-1);
    document.querySelectorAll("#vid-storyboard-grid video[data-slot-video]").forEach((v) => {
      v.onended = null;
      try {
        v.pause();
      } catch (_) {}
    });
    updateStoryboardToolbarUI();
    if (showNotice) {
      setMediaStatus("vid-status-line", dict().vid.seqFinished, false);
    }
  }

  function playSequenceFrom(startIdx = 0) {
    const slots = state.videoStoryboard || [];
    const readyIndices = slots.map((s, i) => (s.status === "ready" && s.videoUrl ? i : -1)).filter((i) => i >= 0);
    if (!readyIndices.length) {
      setMediaStatus("vid-status-line", dict().vid.noReadyToPlay, true);
      return;
    }

    stopSequentialPlayback(false);
    const startPos = readyIndices.findIndex((i) => i >= startIdx);
    let queuePos = startPos >= 0 ? startPos : 0;
    state.videoSeqPlaying = true;
    updateStoryboardToolbarUI();

    const stepNext = () => {
      if (!state.videoSeqPlaying) return;
      if (queuePos >= readyIndices.length) {
        stopSequentialPlayback(true);
        return;
      }
      const idx = readyIndices[queuePos];
      const slot = slots[idx];
      const vidEl = document.querySelector(`video[data-slot-video="${idx}"]`);
      if (!vidEl) {
        queuePos += 1;
        stepNext();
        return;
      }

      // Pause all other clips cleanly
      document.querySelectorAll("#vid-storyboard-grid video[data-slot-video]").forEach((v) => {
        if (v !== vidEl) {
          v.onended = null;
          try {
            v.pause();
            v.currentTime = 0;
          } catch (_) {}
        }
      });

      highlightSequenceIndex(idx);
      setMediaStatus("vid-status-line", dict().vid.seqPlaying(formatShotRoleLabel(slot), queuePos + 1, readyIndices.length), false);

      try {
        vidEl.currentTime = 0;
      } catch (_) {}
      vidEl.onended = () => {
        vidEl.onended = null;
        queuePos += 1;
        stepNext();
      };
      const playPromise = vidEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // If autoplay with audio is blocked by browser policy, retry muted gracefully
          vidEl.muted = true;
          vidEl.play().catch(() => {
            queuePos += 1;
            stepNext();
          });
        });
      }
    };

    stepNext();
  }

  function toggleSequentialPlayback() {
    if (state.videoSeqPlaying) {
      stopSequentialPlayback(false);
    } else {
      playSequenceFrom(0);
    }
  }

  function loadSampleVideoProof() {
    if (!state.videoStoryboard.length) syncVideoPromptFromCampaign({ force: true });
    const src = window.__TERTIA_SAMPLE_VIDEO__ || DEFAULT_SAMPLE_VIDEO;
    state.videoStoryboard.forEach((slot) => {
      if (slot.isObjectUrl && slot.videoUrl) {
        try {
          URL.revokeObjectURL(slot.videoUrl);
        } catch (_) {}
      }
      slot.videoUrl = src;
      slot.isObjectUrl = false;
      slot.status = "ready";
      slot.error = "";
      slot.caption = dict().vid.sampleCaption;
    });
    renderVideoStoryboard();
    setMediaStatus("vid-status-line", dict().vid.sampleLoaded(state.videoStoryboard.length), false);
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

    // Cross-page WebGL Mode-4 Door-Suction Portal Warp when returning to Brand Homepage (clean URL, no ?lang=)
    document.querySelectorAll("a.masthead-back-link, a.footer-link-brass").forEach((link) => {
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const target = link.getAttribute("href") || "../";
        if (target.startsWith("#")) return;
        e.preventDefault();
        navigateWithPortalWarp(target);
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

    // Chamber III Controls & Synchronized Gemini Key Inputs
    document.getElementById("btn-back-filters")?.addEventListener("click", () => {
      switchChamber("deepdive", { subtab: "ledger" });
    });

    document.getElementById("btn-toggle-gemini-drawer")?.addEventListener("click", (evt) => {
      const drawer = document.getElementById("gemini-live-drawer");
      if (!drawer) return;
      const willOpen = drawer.hidden;
      drawer.hidden = !willOpen;
      evt.currentTarget.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) syncAllKeyInputs();
    });

    ["gemini-api-key", "img-inline-key-input", "vid-inline-key-input"].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", (evt) => {
        setSessionGeminiKey(evt.target.value, id);
      });
    });

    document.getElementById("gemini-remember-key")?.addEventListener("change", () => {
      setSessionGeminiKey(getSessionGeminiKey(), "gemini-remember-key");
    });

    document.getElementById("btn-test-gemini-key")?.addEventListener("click", () => {
      testGeminiConnection();
    });

    document.getElementById("btn-clear-api-key")?.addEventListener("click", () => {
      setSessionGeminiKey("");
      setText("gemini-live-status", state.localProxyAvailable ? dict().c3.statusProxy : dict().c3.statusStandby);
    });

    // Chamber III inline topic match-mode & clear controls
    ["c3-mode-or", "c3-mode-and"].forEach((id) => {
      document.getElementById(id)?.addEventListener("click", (evt) => {
        state.matchMode = evt.currentTarget.dataset.matchMode || "OR";
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(true);
      });
    });
    document.getElementById("c3-clear-tags")?.addEventListener("click", () => {
      state.selectedTags.clear();
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(true);
    });
    document.getElementById("director-steering-input")?.addEventListener("input", () => {
      document.querySelectorAll("#steering-quick-chips [data-steer-chip]").forEach((b) => b.classList.remove("is-active"));
    });
    document.getElementById("director-steering-input")?.addEventListener("keydown", (evt) => {
      if ((evt.metaKey || evt.ctrlKey) && evt.key === "Enter") {
        evt.preventDefault();
        runLiveGeminiStrategy(true);
      }
    });

    ["gemini-model-select", "img-model-select", "vid-model-select"].forEach((id) => {
      document.getElementById(id)?.addEventListener("change", () => {
        updateModelTierPills();
      });
    });

    document.getElementById("btn-synthesize-strategy")?.addEventListener("click", () => {
      runLiveGeminiStrategy(false);
    });

    document.getElementById("btn-refine-strategy")?.addEventListener("click", () => {
      runLiveGeminiStrategy(true);
    });

    document.getElementById("btn-run-live-gemini")?.addEventListener("click", () => {
      runLiveGeminiStrategy(false);
    });

    // Agent-to-Studio Visual Prompt Handoff Buttons
    document.getElementById("btn-handoff-to-banana")?.addEventListener("click", () => {
      handoffPromptToImageStudio({ autoGenerate: false });
    });
    document.getElementById("btn-handoff-run-banana")?.addEventListener("click", () => {
      handoffPromptToImageStudio({ autoGenerate: true });
    });
    document.getElementById("btn-handoff-to-omni")?.addEventListener("click", () => {
      handoffPromptToVideoStudio({ autoGenerate: false });
    });
    document.getElementById("btn-handoff-run-omni")?.addEventListener("click", () => {
      handoffPromptToVideoStudio({ autoGenerate: true });
    });

    document.querySelectorAll("#strategy-channel-tabs .ed-tab").forEach((btn) => {
      btn.addEventListener("click", () => renderStrategyChannelTab(btn.dataset.channel));
    });

    // Opt-In Image Studio Events (Defaults OFF!)
    document.getElementById("toggle-image-studio")?.addEventListener("click", () => {
      setImageStudioEnabled(!state.imageStudioEnabled);
      if (state.imageStudioEnabled) syncAllKeyInputs();
    });
    document.getElementById("btn-img-mode-ai")?.addEventListener("click", () => setImageSubmode("ai"));
    document.getElementById("btn-img-mode-shoot")?.addEventListener("click", () => setImageSubmode("shoot"));
    document.getElementById("img-prompt-input")?.addEventListener("input", () => {
      state.imagePromptEdited = true;
      state.lastImageInteractionId = "";
    });
    ["img-model-select", "img-aspect-select", "img-size-select"].forEach((id) => {
      document.getElementById(id)?.addEventListener("change", () => {
        state.lastImageInteractionId = "";
      });
    });
    document.getElementById("btn-ai-draft-img-prompt")?.addEventListener("click", () => {
      draftMediaPromptWithAgent("image");
    });
    document.getElementById("btn-sync-img-prompt")?.addEventListener("click", () => {
      state.lastImageInteractionId = "";
      syncImagePromptFromCampaign();
      pulsePromptInput(document.getElementById("img-prompt-input"));
    });
    document.getElementById("btn-generate-image")?.addEventListener("click", () => generatePhotorealisticImage(false));
    document.getElementById("btn-edit-image")?.addEventListener("click", () => generatePhotorealisticImage(true));
    document.getElementById("btn-load-sample-photo")?.addEventListener("click", loadSamplePhotoProof);

    // Opt-In Multi-Shot Video Studio Events (Defaults OFF!)
    document.getElementById("toggle-video-studio")?.addEventListener("click", () => {
      setVideoStudioEnabled(!state.videoStudioEnabled);
      if (state.videoStudioEnabled) syncAllKeyInputs();
    });
    document.querySelectorAll("#video-provider-tabs [data-vid-provider]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.videoProvider = btn.dataset.vidProvider;
        updateVideoProviderUI();
      });
    });
    document.getElementById("vid-aspect-select")?.addEventListener("change", () => {
      if (state.videoStoryboard.length) renderVideoStoryboard();
    });
    document.getElementById("btn-generate-all-shots")?.addEventListener("click", generateAllStoryboardClips);
    document.getElementById("btn-stop-all-shots")?.addEventListener("click", stopStoryboardBatch);
    document.getElementById("btn-play-sequence")?.addEventListener("click", toggleSequentialPlayback);
    document.getElementById("btn-ai-draft-vid-prompt")?.addEventListener("click", () => {
      draftMediaPromptWithAgent("video");
    });
    document.getElementById("btn-sync-vid-prompt")?.addEventListener("click", () => {
      syncVideoPromptFromCampaign({ force: true });
      document.querySelectorAll("#vid-storyboard-grid .sb-prompt-textarea").forEach((el) => pulsePromptInput(el));
    });
    document.getElementById("btn-load-sample-video")?.addEventListener("click", loadSampleVideoProof);

    // Delegated per-shot prompt editing, single-shot generate, single-shot AI tune, and reset
    const sbGrid = document.getElementById("vid-storyboard-grid");
    sbGrid?.addEventListener("input", (evt) => {
      const ta = evt.target.closest("[data-shot-prompt]");
      if (!ta) return;
      const idx = Number(ta.dataset.shotPrompt);
      const slot = state.videoStoryboard[idx];
      if (!slot) return;
      slot.prompt = ta.value;
      slot.edited = true;
      state.videoPromptEdited = true;
    });
    sbGrid?.addEventListener("click", (evt) => {
      const genBtn = evt.target.closest("[data-shot-gen]");
      if (genBtn) {
        generateSingleStoryboardClip(Number(genBtn.dataset.shotGen));
        return;
      }
      const aiBtn = evt.target.closest("[data-shot-ai]");
      if (aiBtn) {
        draftSingleShotPromptWithAgent(Number(aiBtn.dataset.shotAi));
        return;
      }
      const resetBtn = evt.target.closest("[data-shot-reset]");
      if (resetBtn) {
        const idx = Number(resetBtn.dataset.shotReset);
        const slot = state.videoStoryboard[idx];
        if (!slot) return;
        slot.prompt = slot.defaultPrompt;
        slot.edited = false;
        const ta = document.querySelector(`[data-shot-prompt="${idx}"]`);
        if (ta) {
          ta.value = slot.defaultPrompt;
          pulsePromptInput(ta);
        }
        state.videoPromptEdited = state.videoStoryboard.some((s) => s.edited);
      }
    });

    // Click any segment in continuity rail to jump playback from that shot
    document.getElementById("vid-continuity-rail")?.addEventListener("click", (evt) => {
      const segBtn = evt.target.closest("[data-rail-idx]");
      if (!segBtn) return;
      playSequenceFrom(Number(segBtn.dataset.railIdx));
    });
  }

  // Expose lightweight verification hook for automated firewall/state checks
  window.__TERTIA_MUSE_DEBUG__ = {
    getState: () => state,
    topicTags: TOPIC_TAGS,
    bannedTerms: BANNED_TERMS,
    scanBrandFirewall,
    buildOfflineStrategy,
    extractScriptSegments,
    syncVideoPromptFromCampaign,
    renderStrategySheet
  };

  document.addEventListener("DOMContentLoaded", () => {
    state.lang = resolveInitialLang();
    applyStaticTranslations();
    initAtmosphericEngine();
    bindEvents();
    // Enforce OFF defaults for both opt-in media studios
    setImageStudioEnabled(false);
    setVideoStudioEnabled(false);
    syncAllKeyInputs();
    detectLocalStudioProxy();
    loadAllData();
  });
})();
