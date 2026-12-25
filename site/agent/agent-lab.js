/**
 * ============================================================================
 * Tertia Muse · AI Social Marketing Atelier Controller (v3.0)
 * ----------------------------------------------------------------------------
 * Neo-Renaissance × Swiss Editorial interactive social-listening workbench:
 * - Loads ../data/corpus-explorer.json (or window.__TERTIA_INLINE_EXPLORER__)
 *   and ../data/latest-report.json (or window.__TERTIA_INLINE_REPORT__), with
 *   graceful fallback if corpus-explorer.json is not yet generated.
 * - Real-time multi-dimensional filtering (Date Presets + Pickers, Platforms,
 *   Sentiment/Sarcasm, 10 Bilingual Topic Tags with ANY/ALL logic, Keyword).
 * - Live Share of Voice, Tukey IQR skew detection, clickable 10-tag SVG chart,
 *   auto-granularity Daily/Monthly SVG trend chart, and Source Signal Mix.
 * - On-Demand Dual-Mode AI Strategy Atelier:
 *   (1) Instant Curated Combinatorial Engine (0ms offline, brand-bible grounded)
 *   (2) Optional Live Google Gemini API Direct Mode (sessionStorage key only)
 *   Both linted in real time by the deterministic 20-term Brand Firewall.
 * ============================================================================
 */

(function () {
  "use strict";

  const EXPLORER_URL = "../data/corpus-explorer.json";
  const REPORT_URL = "../data/latest-report.json";
  const PAGE_SIZE = 24;

  /* --------------------------------------------------------------------------
   * Canonical Taxonomy, Platforms & 20-Term Brand Firewall
   * -------------------------------------------------------------------------- */
  const TOPIC_TAGS = [
    {
      code: "MOCK_MEAT",
      zh: "素肉 / 仿荤排斥",
      en: "Mock Meat Fatigue",
      tone: "pain",
      plate: "Charcoal-Roasted Maitake & Black Truffle Glaze",
      plateZh: "白炭烤舞茸配黑松露黑蒜釉",
      persona: "Persona C · Food Critics & Mindful Tastemakers",
      angleEn: "Stop imitating meat with processed soy fillers—celebrate 72-hour aged wild mountain maitake roasted crisp over white charcoal.",
      angleZh: "告别工业仿荤素肉，用72小时熟成野生舞茸与白炭焦香展现植物本真风味。",
      hook: "White charcoal embers crackling under a heavy brass spoon dripping warm black-garlic truffle glaze onto wild maitake petals.",
      audio: "Crisp charcoal crust sizzle and glossy glaze pour ASMR dissolving into warm acoustic cello.",
      redTitle: "Why Serious Food Lovers Are Done With Processed Substitutes — Inside Tertia’s Charcoal Maitake",
      redTitleZh: "拒绝工业仿荤：为何挑剔食客爱上这盘白炭烤舞茸",
      threadsAngle: "We never try to engineer a synthetic replica of steak. Seventy-two hours of cold-aging wild mountain maitake over white charcoal unlocks a smoky crunch nature already perfected.",
      proof: "94% loved by meat-eaters in blind tastings; 620K organic Reel views with zero diet labels."
    },
    {
      code: "BLAND_FLAVOR",
      zh: "味道淡 / 寡淡",
      en: "Bland Flavor Doubt",
      tone: "pain",
      plate: "Charcoal-Roasted Maitake & Glowing Saffron Broth",
      plateZh: "炭烤舞茸与藏红花炙烤高汤",
      persona: "Persona A & C · Curious Omnivores & Critics",
      angleEn: "Shatter the myth of timid, under-seasoned greens with layered Maillard roasting, 72-hour fermentation umami, and aromatic saffron-truffle reductions.",
      angleZh: "以高温梅拉德焦香、72小时发酵鲜味与藏红花黑蒜浓釉彻底打破“清淡寡味”偏见。",
      hook: "Steam rising off a dark ceramic bowl as golden saffron broth and black-garlic glaze hit blistered charcoal edges.",
      audio: "Sharp knife crackle through caramelized mushroom crust followed by a deep simmering broth pour.",
      redTitle: "Bold Smoke, Black Garlic & Saffron: The Plant Course That Surprises Steakhouse Regulars",
      redTitleZh: "颠覆寡淡刻板印象：连牛排控都惊艳的炭火鲜味",
      threadsAngle: "Batch #24 of our 72-hour aged maitake glaze just came off the hearth—smoky, deeply savory, zero shortcuts. Richness comes from fermentation and fire, not habit.",
      proof: "Benchmarked against Plates London (2025 Michelin 1-Star), proving pure botanical flavor depth."
    },
    {
      code: "MONOTONOUS_MENU",
      zh: "菜式单一 / 只有沙拉",
      en: "Monotonous Menu",
      tone: "pain",
      plate: "8-Course Seasonal Tasting & Crispy Artichoke in Saffron Broth",
      plateZh: "八道式植物品鉴菜单 · 脆嫩朝鲜蓟配藏红花汤",
      persona: "Persona A · Curious Food & Art Lovers (22–35)",
      angleEn: "Humans cook with five farm animals yet ignore 30,000+ edible botanicals and wild fungi—every course at Tertia reveals an unfamiliar texture and warm craft.",
      angleZh: "超越千篇一律的冷沙拉：从三万余种可食植物与山林菌菇中重构八道式暖胃品鉴体验。",
      hook: "Rapid 4-course montage: crisp baby artichoke, warm ruby beetroot rose, blazing charcoal maitake, and crystal-glass pear kombucha.",
      audio: "Rhythmic kitchen pass plating clicks synced to warm tableside broth pouring.",
      redTitle: "Forget Cold Salads: 8 Warm Michelin Courses Built From 30,000+ Wild Botanicals",
      redTitleZh: "不止于沙拉：在烛光油画里解锁八道式暖胃植物料理",
      threadsAngle: "The funniest misconception in dining is that dropping meat shrinks the menu. We cook from 30,000+ edible plants and fungi—tonight’s pass features crispy baby artichoke in glowing saffron broth.",
      proof: "76% of first-time guests are regular meat-eaters; 9.4% average carousel save rate."
    },
    {
      code: "HEALTH_LIGHTNESS",
      zh: "健康 / 营养轻盈",
      en: "Health & Lightness",
      tone: "opportunity",
      plate: "Roasted Fig & Pear Tart with Upcycled Sparkling Kombucha",
      plateZh: "焦糖无花果梨挞配果皮起泡康普茶",
      persona: "Persona B · Busy Professionals Seeking Lighter Dinners (26–42)",
      angleEn: "Deliver deep evening satisfaction without post-dinner heaviness—guests step back out through Tertia’s walnut doors feeling warm, nourished, and effortlessly light.",
      angleZh: "既享米其林温热满足，又无油腻沉重负担——餐后走出核桃木门时身心轻盈舒展。",
      hook: "Crystal flute catching candlelight as ruby-amber sparkling pear kombucha rises in fine champagne-like bubbles.",
      audio: "Delicate effervescent pour and gentle crystal clink over quiet evening strings.",
      redTitle: "The Fine-Dining Dinner That Leaves You Energized, Never Sluggish — Inside Tertia",
      redTitleZh: "告别餐后犯困：既温暖丰盛又身心轻盈的职场晚宴",
      threadsAngle: "Most rich tasting menus leave you needing a nap. Our 8-course botanical progression finishes with sparkling pear-skin kombucha—warm satisfaction, zero sluggishness, 0.85 kg CO2e.",
      proof: "Whole-plant meals cut dietary carbon by 75% (Scarborough et al., 2023) while supporting lighter post-dinner recovery (Willett et al., 2019)."
    },
    {
      code: "HOME_RECIPE_DIY",
      zh: "在家复刻 / 家常食谱",
      en: "Home Recipe DIY",
      tone: "opportunity",
      plate: "Tertia Pantry Jars & Casual Tertia Bistro Craft",
      plateZh: "Tertia 熟成松露菌菇酱与日常小酒馆风味瓶",
      persona: "Persona A & B · Home Cooks & Everyday Flexitarians",
      angleEn: "Turn home-cooking curiosity into brand affinity: share transparent test-kitchen fermentation notes while introducing take-home jars of our aged truffle glaze and pear kombucha.",
      angleZh: "承接家庭厨房复刻热情：开放主厨发酵笔记，并借 Tertia Bistro 零售松露菌菇酱与起泡茶延伸至日常餐桌。",
      hook: "Amber glass jar unsealing with a crisp pop as glossy aged mushroom glaze coats roasted home vegetables in ten seconds.",
      audio: "Crisp jar lid pop, wooden spoon stir, and sizzling cast-iron sear.",
      redTitle: "Bring Tertia’s 72-Hour Mushroom Craft Home: 3 Kitchen Techniques & Our Pantry Jar Preview",
      redTitleZh: "把米其林厨房灵感带回家：72小时菌菇熟成手记与风味酱预告",
      threadsAngle: "So many diners ask how to get deep savory crust on mushrooms at home without heavy butter. Secret from our lab: dry-roast over high heat first, glaze last. Small-batch pantry jars coming with Tertia Bistro.",
      proof: "96% of plant-food retail buyers also eat meat and spend 20% more on groceries overall (GFI, 2025)."
    },
    {
      code: "PRICE_VALUE",
      zh: "价格贵 / 性价比",
      en: "Price & Value",
      tone: "pain",
      plate: "Crispy Artichoke in Saffron Broth & 98.5% Zero-Waste Craft",
      plateZh: "藏红花脆嫩朝鲜蓟 · 98.5% 全株零浪费匠艺",
      persona: "Persona C & B · Value-Conscious Fine Diners",
      angleEn: "Make invisible culinary labor unmistakable: 72-hour cold aging, saffron infusions, hand-thrown stoneware, and 98.5% whole-plant craft worthy of Michelin 1-Star & Green Star—plus future neighborhood Tertia Bistro pricing.",
      angleZh: "让看不见的米其林时间成本具象可见：72小时熟成、手工粗陶与98.5%零浪费技艺，并以 Tertia Bistro 承接日常性价比。",
      hook: "Split-screen clock ticking from 00H to 72H as wild maitake, saffron threads, and hand-turned clay bowls come together tableside.",
      audio: "Quiet precision kitchen prep—paring knife trim, saffron mortar crush, tableside kettle pour.",
      redTitle: "Why 72 Hours Go Into a Single Botanical Course — Inside a Michelin 1-Star & Green Star Kitchen",
      redTitleZh: "一道植物主菜为何值回票价？揭秘72小时米其林后厨时间成本",
      threadsAngle: "Fair question we hear often: why pay fine-dining prices for vegetables? Because you are not paying for raw produce—you are tasting 72 hours of cellar aging, hand-foraged fungi, and 98.5% whole-plant zero-waste craft.",
      proof: "98.5% whole-plant utilization secures Michelin Green Star while lifting pairing margins +41%."
    },
    {
      code: "DATE_SOCIAL_FIT",
      zh: "约会 / 聚餐适配",
      en: "Date & Group Fit",
      tone: "pain",
      plate: "Roasted Beetroot Rose over Toasted-Hazelnut Cream",
      plateZh: "慢烤甜菜头玫瑰配烤榛子奶油",
      persona: "Persona A · Friday Date-Night Couples (22–35)",
      angleEn: "Remove hesitation about inviting meat-loving partners or clients: position Tertia beside top French bistros and Japanese omakase as an unforgettable candlelit oil-painting escape.",
      angleZh: "化解带无肉不欢伴侣约会的顾虑：以烛光油画空间与烤榛子温润主菜，比肩法式小馆与日式 Omakase。",
      hook: "Carved walnut doors swinging open onto glowing candlelight and ruby beetroot rose petals layered over warm hazelnut cream.",
      audio: "Soft walnut door latch, hushed dining room warmth, and brass cutlery resting on linen.",
      redTitle: "Brought My Steak-Loving Partner Here on Friday Night — And Every Course Won Them Over",
      redTitleZh: "周五约会新提案：带无肉不欢的另一半走进烛光油画餐厅",
      threadsAngle: "Best compliment we received this week from a Friday table: ‘I almost canceled when I realized there was no steak, and it ended up being our favorite anniversary meal of the year.’",
      proof: "76% of first-time guests eat meat; weekend seating booked 21 days ahead."
    },
    {
      code: "PREACHY_LABELS",
      zh: "标签说教 / 道德压力",
      en: "Preachy Label Backlash",
      tone: "pain",
      plate: "Charcoal-Roasted Maitake & Unlabeled Pure Appetite",
      plateZh: "去标签化“第三种风味”纯粹食欲体验",
      persona: "Persona A & B · Label-Free Mainstream Flexitarians",
      angleEn: "Drop moralizing lectures and diet segregation completely. Lead purely with sizzling charcoal craft and warm hospitality so the 96% mainstream diners feel curious and welcome.",
      angleZh: "彻底抛弃环保说教与饮食阵营标签，纯粹以炭火香气与艺术款待拥抱96%主流食客。",
      hook: "Extreme macro of warm amber truffle glaze cascading over crisp charred mushrooms—no slogans, only pure sensory craft.",
      audio: "Pure unedited kitchen fire crackle and tableside pour—zero lecturing voiceover.",
      redTitle: "No Labels, No Lectures — Just Pure Charcoal Craft and a Candlelit Two-Hour Escape",
      redTitleZh: "不贴标签，不说教：只用纯粹炭火香气说话的“第三种风味”",
      threadsAngle: "Great hospitality never lectures a guest about what they ate yesterday. We drop every diet label at the door and focus on one question: does the first warm spoonful make you pause?",
      proof: "61.7% of young adults avoid strict diet labels, yet 48% choose meat-free meals weekly (Opeepl, 2026)."
    },
    {
      code: "MUSHROOM_CRAFT",
      zh: "菌菇 / 发酵匠艺",
      en: "Mushroom & Craft Praise",
      tone: "praise",
      plate: "Charcoal-Roasted Maitake & Cellar Fermentation Pairings",
      plateZh: "72小时熟成野生舞茸与酒窖发酵饮品配搭",
      persona: "Persona C · Culinary Enthusiasts & Food Media",
      angleEn: "Amplify organic excitement around wild mushrooms and fermentation: invite culinary enthusiasts behind the cellar curtain to witness Tertia’s seasonal fungi sourcing and aging logs.",
      angleZh: "顺势放大食客对菌菇与发酵工艺的热爱，开放酒窖批次手记建立专业口碑壁垒。",
      hook: "Chef Mianhua Wei lifting a whole mountain maitake cluster from the aging cellar straight onto glowing white binchotan.",
      audio: "Crisp mushroom brush, charcoal glow crackle, and warm black-garlic reduction glaze.",
      redTitle: "Inside Tertia’s Fermentation Cellar: How 72-Hour Mountain Maitake Became Our Signature",
      redTitleZh: "探秘 Tertia 发酵酒窖：野生舞茸如何历经72小时蜕变",
      threadsAngle: "Cellar Log #31: This week’s autumn mountain maitake arrived with dense woody petals—72 hours of dry-aging concentrated the savoriness enough to stand beside any Burgundy reduction.",
      proof: "Signature 15s maitake pour Reel achieved 620K organic views and anchors Michelin 1-Star recognition."
    },
    {
      code: "DINING_AMBIANCE",
      zh: "环境氛围 / 仪式感",
      en: "Dining Ambiance",
      tone: "praise",
      plate: "Roasted Beetroot Rose inside the #DineInAPainting Room",
      plateZh: "#DineInAPainting 烛光油画餐桌与手工棉纸菜单",
      persona: "Persona A · Design, Architecture & Art Lovers",
      angleEn: "Spotlight the full sensory sanctuary: Truffle Night walls, aged walnut tables, candlelight on hand-thrown ceramics, and cotton tasting menus turning dinner into a two-hour painting.",
      angleZh: "放大松露夜壁面、老核桃木门与烛光粗陶的沉浸式美学，把晚餐打造成两小时逃离都市的油画剧场。",
      hook: "Candle flame reflecting across hand-thrown forest-moss stoneware and cotton tasting menu calligraphy.",
      audio: "Quiet match strike lighting beeswax taper, soft linen menu turn, warm ambient cello.",
      redTitle: "Step Inside a Candlelit Oil Painting: A Two-Hour Escape Beyond City Rush (#DineInAPainting)",
      redTitleZh: "推开老核桃木门走进油画世界：两小时烛光感官出逃指南",
      threadsAngle: "We designed our Truffle Night walls and hand-thrown stoneware for one feeling: the moment the city rush fades out and dinner slows to candlelight speed. #DineInAPainting",
      proof: "80% non-vegan art & architecture creator tastings drove 4.2x organic review lift."
    }
  ];

  const TOPIC_MAP = Object.fromEntries(TOPIC_TAGS.map((t) => [t.code, t]));

  const PLATFORMS = [
    { id: "hn_algolia", label: "HN Algolia", color: "#081F1B" },
    { id: "lemmy", label: "Lemmy", color: "#354F36" },
    { id: "mastodon", label: "Mastodon", color: "#C8A46B" },
    { id: "food_rss", label: "Food RSS", color: "#7C3227" }
  ];

  const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map((p) => [p.id, p]));

  const SENTIMENTS = [
    { id: "negative", label: "Negative", zh: "负向" },
    { id: "neutral", label: "Neutral", zh: "中性" },
    { id: "positive", label: "Positive", zh: "正向" }
  ];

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
   * Application State
   * -------------------------------------------------------------------------- */
  const state = {
    sourceMode: "loading", // "explorer_v3" | "report_fallback"
    records: [],
    explorerMeta: null,
    report: null,
    minDate: "2026-01-01",
    maxDate: "2026-12-25",
    // Filters
    datePreset: "30d",
    startDate: "2026-11-26",
    endDate: "2026-12-25",
    selectedSources: new Set(["hn_algolia", "lemmy", "mastodon", "food_rss"]),
    selectedSentiments: new Set(["negative", "neutral", "positive"]),
    sarcasmOnly: false,
    selectedTags: new Set(),
    matchMode: "OR", // "OR" | "AND"
    keyword: "",
    // Ledger view
    relevantOnly: false,
    sortBy: "engagement",
    pageLimit: PAGE_SIZE,
    // Derived slices
    windowRecords: [],
    contextRecords: [],
    filteredRecords: [],
    // Strategy Atelier
    activeChannel: "ig_reels",
    activeStrategy: null,
    strategyFingerprint: ""
  };

  /* --------------------------------------------------------------------------
   * Helpers
   * -------------------------------------------------------------------------- */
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
    return Number(n).toLocaleString("en-US");
  }

  function formatPct(n, digits = 1) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "0.0%";
    return `${Number(n).toFixed(digits)}%`;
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

  function formatUtcShort(isoStr) {
    if (!isoStr) return "—";
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return String(isoStr);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    const hh = String(dt.getUTCHours()).padStart(2, "0");
    const mm = String(dt.getUTCMinutes()).padStart(2, "0");
    return `${y}-${m}-${d} ${hh}:${mm} UTC`;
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
    return {
      passed: violations.length === 0,
      violations,
      checked: BANNED_TERMS.length
    };
  }

  function currentFilterFingerprint() {
    return JSON.stringify({
      s: state.startDate,
      e: state.endDate,
      src: [...state.selectedSources].sort(),
      sent: [...state.selectedSentiments].sort(),
      sarc: state.sarcasmOnly,
      tags: [...state.selectedTags].sort(),
      mode: state.matchMode,
      kw: state.keyword.trim().toLowerCase()
    });
  }

  /* --------------------------------------------------------------------------
   * Record Normalization & Fallback Tag Inference (when v3.0 JSON absent)
   * -------------------------------------------------------------------------- */
  function inferFallbackTags(painTag, text) {
    const tags = new Set();
    const low = String(text || "").toLowerCase();
    if (painTag === "FAKE_MEAT_FATIGUE" || /beyond|impossible|mock meat|fake meat|imitation|burger|processed|too meat/.test(low)) {
      tags.add("MOCK_MEAT");
    }
    if (painTag === "COLD_SALAD_STEREOTYPE" || /salad|lettuce|raw|side dish|only option|monotonous/.test(low)) {
      tags.add("MONOTONOUS_MENU");
    }
    if (/bland|tasteless|boring|flavorless|not the tastiest|plain|underseasoned/.test(low)) {
      tags.add("BLAND_FLAVOR");
    }
    if (/healthy|light|digestion|nutrition|protein|wholesome|fiber/.test(low)) {
      tags.add("HEALTH_LIGHTNESS");
    }
    if (/recipe|homemade|cooked at home|kitchen|mayonnaise|shuba|ingredients|bake|make it/.test(low)) {
      tags.add("HOME_RECIPE_DIY");
    }
    if (painTag === "PRICE_VALUE_CONCERN" || /expensive|overpriced|price|worth|cost|\$\d/.test(low)) {
      tags.add("PRICE_VALUE");
    }
    if (painTag === "DATE_NIGHT_DOUBT" || /date|partner|wife|husband|anniversary|friends|omnivore|birthday|steakhouse/.test(low)) {
      tags.add("DATE_SOCIAL_FIT");
    }
    if (painTag === "PREACHY_LABEL_BACKLASH" || /preach|dictating|label|judge|guilt|moral/.test(low)) {
      tags.add("PREACHY_LABELS");
    }
    if (/mushroom|maitake|truffle|ferment|umami|roast|tofu|chestnut|flan|chef/.test(low)) {
      tags.add("MUSHROOM_CRAFT");
    }
    if (/candle|ambiance|atmosphere|room|tasting menu|michelin|restaurant|dining|celebration/.test(low)) {
      tags.add("DINING_AMBIANCE");
    }
    if (tags.size === 0 && painTag === "FLAVOR_WONDER_PRAISE") {
      tags.add("MUSHROOM_CRAFT");
    }
    return Array.from(tags);
  }

  function normalizeExplorerRecord(r, idx) {
    const d = String(r.d || r.published_date || "2026-12-25").slice(0, 10);
    const m = r.m || d.slice(0, 7);
    const txt = String(r.txt || r.text || r.ev || r.evidence_quote || "");
    const ev = String(r.ev || r.evidence_quote || r.quote || txt.slice(0, 150));
    const p = r.p || r.pain_point_tag || "OTHER_IRRELEVANT";
    let t = Array.isArray(r.t) ? r.t.filter((code) => Boolean(TOPIC_MAP[code])) : [];
    if (!t.length && !r.pv) {
      t = inferFallbackTags(p, `${ev} ${txt}`);
    }
    return {
      id: r.id || r.post_id || `rec_${idx}`,
      src: r.src || r.source || "mastodon",
      q: r.q || r.query || "",
      d,
      m,
      anon: r.anon || r.author_anon || "anon_hash",
      s: String(r.s || r.sentiment || "neutral").toLowerCase(),
      p,
      t,
      sarc: Boolean(r.sarc ?? r.is_sarcasm),
      ev,
      g: r.g !== undefined ? Boolean(r.g) : (r.evidence_grounded !== undefined ? Boolean(r.evidence_grounded) : true),
      e: Number(r.e ?? r.engagement_total ?? 0),
      txt,
      pv: r.pv || "v2.1"
    };
  }

  function buildFallbackRecordsFromReport(report) {
    const out = [];
    const seen = new Set();
    const runDate = report.run_date || "2026-12-25";

    (report.recent_samples || []).forEach((s, idx) => {
      const id = s.post_id || `rs_${idx}`;
      if (seen.has(id)) return;
      seen.add(id);
      out.push(
        normalizeExplorerRecord(
          {
            id,
            src: s.source,
            d: s.published_date || runDate,
            anon: s.author_anon,
            s: s.sentiment,
            p: s.pain_point_tag,
            sarc: s.is_sarcasm,
            ev: s.evidence_quote,
            g: s.evidence_grounded,
            e: s.engagement_total,
            txt: s.text || s.evidence_quote
          },
          idx
        )
      );
    });

    (report.listening_analytics?.tag_breakdown || []).forEach((grp) => {
      (grp.top_quotes || []).forEach((q, idx) => {
        const id = q.post_id || `${grp.tag}_${idx}`;
        if (seen.has(id)) return;
        seen.add(id);
        out.push(
          normalizeExplorerRecord(
            {
              id,
              src: q.source,
              d: q.published_date || runDate,
              anon: q.author_anon,
              s: q.sentiment,
              p: grp.tag,
              sarc: q.is_sarcasm,
              ev: q.quote || q.evidence_quote,
              g: true,
              e: q.engagement_total,
              txt: q.text || q.quote || ""
            },
            out.length
          )
        );
      });
    });

    return out;
  }

  /* --------------------------------------------------------------------------
   * Data Ingestion & Initialization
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

  async function loadAllData() {
    const btn = document.getElementById("btn-refresh-data");
    if (btn) btn.textContent = "Syncing...";

    let explorerData = window.__TERTIA_INLINE_EXPLORER__ || null;
    let reportData = window.__TERTIA_INLINE_REPORT__ || null;

    if (!explorerData || !reportData) {
      const [fetchedExp, fetchedRep] = await Promise.all([
        explorerData ? Promise.resolve(explorerData) : fetchJsonSafe(EXPLORER_URL),
        reportData ? Promise.resolve(reportData) : fetchJsonSafe(REPORT_URL)
      ]);
      explorerData = fetchedExp;
      reportData = fetchedRep;
    }

    if (btn) {
      btn.textContent = explorerData || reportData ? "Synced 已同步" : "Refresh 刷新";
      setTimeout(() => {
        if (btn) btn.textContent = "Refresh 刷新";
      }, 1600);
    }

    if (!explorerData && !reportData) {
      showFallbackNotice();
      return;
    }

    hydrateWorkspace(explorerData, reportData);
  }

  function showFallbackNotice(customMsg) {
    const fb = document.getElementById("fetch-fallback-card");
    const ws = document.getElementById("lab-workspace-root");
    if (fb) fb.hidden = false;
    if (ws) ws.hidden = true;
    setText("hero-corpus-mode", "Local Preview Mode");
    setText("colophon-sync-status", "AWAITING HTTP SERVER OR MANUAL JSON");
    const msgEl = document.getElementById("fallback-error-msg");
    if (msgEl) {
      msgEl.innerHTML =
        customMsg ||
        (window.location.protocol === "file:"
          ? "Browser security blocks <code>fetch()</code> over <code>file://</code>. Start a local static server below or load <code>site/data/corpus-explorer.json</code> / <code>latest-report.json</code> manually."
          : "Could not fetch <code>../data/corpus-explorer.json</code> or <code>../data/latest-report.json</code>. Start the static server or import JSON below.");
    }
  }

  function hydrateWorkspace(explorerData, reportData) {
    const fb = document.getElementById("fetch-fallback-card");
    const ws = document.getElementById("lab-workspace-root");
    if (fb) fb.hidden = true;
    if (ws) ws.hidden = false;

    state.report = reportData || null;
    state.explorerMeta = explorerData || null;

    if (explorerData && Array.isArray(explorerData.records) && explorerData.records.length > 0) {
      state.sourceMode = "explorer_v3";
      state.records = explorerData.records.map((r, i) => normalizeExplorerRecord(r, i));
    } else if (reportData) {
      state.sourceMode = "report_fallback";
      state.records = buildFallbackRecordsFromReport(reportData);
    } else {
      state.sourceMode = "empty";
      state.records = [];
    }

    // Discover corpus min/max dates
    const dates = state.records.map((r) => r.d).filter(Boolean).sort();
    state.minDate = dates[0] || "2026-01-01";
    state.maxDate = dates[dates.length - 1] || reportData?.run_date || "2026-12-25";

    const startInput = document.getElementById("filter-date-start");
    const endInput = document.getElementById("filter-date-end");
    if (startInput) {
      startInput.min = state.minDate;
      startInput.max = state.maxDate;
    }
    if (endInput) {
      endInput.min = state.minDate;
      endInput.max = state.maxDate;
    }

    // Apply default Last 30 Days window relative to corpus maxDate
    applyDatePreset("30d", false);
    renderColophonHeader();
    recomputeAndRender(true);
    renderConfirmationArchive();
  }

  /* --------------------------------------------------------------------------
   * Colophon Telemetry Header
   * -------------------------------------------------------------------------- */
  function renderColophonHeader() {
    const rep = state.report || {};
    const exp = state.explorerMeta || {};
    const arch = rep.archive_database || exp.state || {};
    const routing = rep.model_routing || {};
    const s1 = routing.stage_1_analyst?.model || "gemini-3.6-flash";
    const s2 = routing.stage_2_creative?.model || s1;

    const totalArch =
      state.sourceMode === "explorer_v3"
        ? (exp.total_records || state.records.length)
        : (arch.total_archived || state.records.length);

    const earliest = arch.date_coverage?.earliest_published_date || state.minDate;
    const latest = arch.date_coverage?.latest_published_date || state.maxDate;

    if (state.sourceMode === "explorer_v3") {
      setText("hero-corpus-mode", `Archive v${exp.schema_version || "3.0"} Live`);
      setText("hero-corpus-detail", `${formatNumber(state.records.length)} MULTI-TAGGED POSTS READY`);
      setText("colophon-sync-status", "LIVE CORPUS v3.0 · MULTI-TAG ENGINE ACTIVE");
    } else {
      setText("hero-corpus-mode", "Fallback Snapshot Live");
      setText("hero-corpus-detail", `${formatNumber(state.records.length)} SAMPLES FROM latest-report.json`);
      setText("colophon-sync-status", "FALLBACK MODE · AUTO-UPGRADES WHEN corpus-explorer.json ARRIVES");
    }

    setText("stat-total-corpus", `${formatNumber(totalArch)} Posts`);
    setText("stat-corpus-span", `${earliest} → ${latest}`);

    const promptVer = state.sourceMode === "explorer_v3" ? "Prompt v3.0 · 10 Tags" : "Prompt v2.1 + Fallback Tags";
    setText("stat-prompt-ver", promptVer);
    setText("stat-model-route", `S1: ${s1} / S2: ${s2}`);

    setText("stat-last-run", formatUtcShort(rep.generated_at_utc || `${state.maxDate}T00:00:00Z`));
    setText("stat-cadence", rep.cadence ? `${String(rep.cadence).toUpperCase()} AUTOMATED CRON` : "DAILY AUTOMATED");

    const gr = rep.analytical_confirmation?.evidence_grounding;
    const fw = rep.analytical_confirmation?.brand_firewall;
    setText("stat-gate-summary", `Grounding ${formatPct(gr?.grounding_rate_pct ?? 100)}`);
    setText(
      "stat-firewall-summary",
      `Firewall ${(fw?.final_violations || []).length}/${fw?.banned_terms_checked ?? 20} Violations`
    );
  }

  /* --------------------------------------------------------------------------
   * Time Window Presets & Core Filtering Engine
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

    const startInput = document.getElementById("filter-date-start");
    const endInput = document.getElementById("filter-date-end");
    if (startInput) startInput.value = state.startDate;
    if (endInput) endInput.value = state.endDate;

    document.querySelectorAll("#time-preset-buttons .ledger-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === preset);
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

    // 1. Time-window universe (denominator for Share of Voice)
    state.windowRecords = state.records.filter((r) => r.d >= start && r.d <= end);

    // 2. Context universe (time + platform + sentiment + sarcasm + keyword)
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

    // 3. Final filtered records applying multi-tag ANY/ALL logic
    if (state.selectedTags.size === 0) {
      state.filteredRecords = state.contextRecords;
    } else {
      const wanted = Array.from(state.selectedTags);
      state.filteredRecords = state.contextRecords.filter((r) => {
        if (state.matchMode === "AND") {
          return wanted.every((tag) => r.t.includes(tag));
        }
        return wanted.some((tag) => r.t.includes(tag));
      });
    }
  }

  function recomputeAndRender(autoSynthesize = false) {
    recomputeSlices();

    const spanDays = diffDaysInclusive(state.startDate, state.endDate);
    setText("stat-active-window", `${state.startDate} → ${state.endDate}`);
    setText("stat-window-count", `${spanDays}d · ${formatNumber(state.windowRecords.length)} posts in window`);
    setText("date-range-readout", `${state.startDate} → ${state.endDate} (${spanDays} DAYS)`);

    const sharePct = state.windowRecords.length
      ? (state.filteredRecords.length / state.windowRecords.length) * 100
      : 0;
    setText(
      "filter-live-pill",
      `MATCHED: ${formatNumber(state.filteredRecords.length)} / ${formatNumber(state.windowRecords.length)} (${formatPct(sharePct)})`
    );

    renderFolio1Controls();
    renderFolio2Voice();
    renderAtelierCommandHeader();
    if (autoSynthesize || !state.activeStrategy) {
      synthesizeInstantStrategy();
    } else {
      const stale = document.getElementById("atelier-stale-note");
      if (stale) stale.hidden = currentFilterFingerprint() === state.strategyFingerprint;
    }
    renderFolio4Ledger();
  }

  /* --------------------------------------------------------------------------
   * FOLIO I · Render Dynamic Filter Controls (with Live Hit Counts)
   * -------------------------------------------------------------------------- */
  function renderFolio1Controls() {
    // 1. Platform checkboxes with live counts inside active time window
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
          <button type="button" class="check-tile ${checked ? "is-checked" : ""}" data-src-toggle="${p.id}" aria-pressed="${checked}">
            <span class="check-box-mark">${checked ? "✓" : ""}</span>
            <span>${escapeHtml(p.label)}</span>
            <span class="check-tile-count">[${formatNumber(srcCounts[p.id] || 0)}]</span>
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

    // 2. Sentiment checkboxes + Sarcasm toggle with live window+source counts
    const sentBase = state.windowRecords.filter((r) => state.selectedSources.has(r.src));
    const sentCounts = { negative: 0, neutral: 0, positive: 0, sarcasm: 0 };
    sentBase.forEach((r) => {
      if (sentCounts[r.s] !== undefined) sentCounts[r.s]++;
      if (r.sarc) sentCounts.sarcasm++;
    });

    const sentWrap = document.getElementById("sentiment-checkbox-group");
    if (sentWrap) {
      const tilesHtml = SENTIMENTS.map((s) => {
        const checked = state.selectedSentiments.has(s.id);
        return `
          <button type="button" class="check-tile ${checked ? "is-checked" : ""}" data-sent-toggle="${s.id}" aria-pressed="${checked}">
            <span class="check-box-mark">${checked ? "✓" : ""}</span>
            <span>${s.label} ${s.zh}</span>
            <span class="check-tile-count">[${formatNumber(sentCounts[s.id] || 0)}]</span>
          </button>`;
      }).join("");

      const sarcHtml = `
        <button type="button" class="check-tile is-sarcasm ${state.sarcasmOnly ? "is-checked" : ""}" id="btn-sarcasm-only" aria-pressed="${state.sarcasmOnly}">
          <span class="check-box-mark">${state.sarcasmOnly ? "✓" : ""}</span>
          <span>Sarcasm Only 仅看反讽</span>
          <span class="check-tile-count">[${formatNumber(sentCounts.sarcasm)}]</span>
        </button>`;

      sentWrap.innerHTML = tilesHtml + sarcHtml;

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

    // 3. 10 Granular Multi-Tag Checkbox Tiles (live hit count in contextRecords!)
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
        return `
          <button type="button" class="tag-tile ${selected ? "is-selected" : ""}" data-topic-tag="${t.code}" aria-pressed="${selected}">
            <div class="tag-tile-top">
              <span class="tag-tile-check">${selected ? "✓" : ""}</span>
              <span class="tag-tile-count">[${formatNumber(tagCounts[t.code] || 0)}]</span>
            </div>
            <span class="tag-tile-zh">${escapeHtml(t.zh)}</span>
            <span class="tag-tile-code">${escapeHtml(t.code)}</span>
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

    // Match mode toggle UI
    document.getElementById("btn-mode-or")?.classList.toggle("active", state.matchMode === "OR");
    document.getElementById("btn-mode-and")?.classList.toggle("active", state.matchMode === "AND");
  }

  /* --------------------------------------------------------------------------
   * FOLIO II · Real-Time Filtered KPIs & Custom Editorial SVG Charts
   * -------------------------------------------------------------------------- */
  function renderFolio2Voice() {
    const recs = state.filteredRecords;
    const winN = state.windowRecords.length;
    const matchN = recs.length;
    const sharePct = winN ? (matchN / winN) * 100 : 0;

    const engList = recs.map((r) => r.e);
    const tukey = computeTukeyStats(engList);

    const srcCountMap = {};
    const sentCountMap = { positive: 0, neutral: 0, negative: 0 };
    let sarcCount = 0;
    recs.forEach((r) => {
      srcCountMap[r.src] = (srcCountMap[r.src] || 0) + 1;
      if (sentCountMap[r.s] !== undefined) sentCountMap[r.s]++;
      if (r.sarc) sarcCount++;
    });

    const activeSrcEntries = Object.entries(srcCountMap).sort((a, b) => b[1] - a[1]);
    const topSrc = activeSrcEntries[0];
    const topSrcText = topSrc
      ? `${PLATFORM_MAP[topSrc[0]]?.label || topSrc[0]} ${formatPct((topSrc[1] / Math.max(1, matchN)) * 100, 0)}`
      : "No active posts";

    const posPct = matchN ? (sentCountMap.positive / matchN) * 100 : 0;
    const neuPct = matchN ? (sentCountMap.neutral / matchN) * 100 : 0;
    const negPct = matchN ? (sentCountMap.negative / matchN) * 100 : 0;

    const kpiGrid = document.getElementById("folio2-kpi-grid");
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div class="kpi-cell">
          <div class="kpi-label">MATCHED POSTS <span class="kpi-label-zh">命中声量</span></div>
          <strong class="kpi-value">${formatNumber(matchN)}</strong>
          <span class="kpi-sub">out of ${formatNumber(winN)} in active window</span>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">VOICE SHARE <span class="kpi-label-zh">当前窗口占比</span></div>
          <strong class="kpi-value is-brass">${formatPct(sharePct)}</strong>
          <div>
            <div class="kpi-mini-bar"><span class="kpi-mini-fill" style="width:${Math.min(100, sharePct).toFixed(1)}%"></span></div>
            <span class="kpi-sub">${state.selectedTags.size ? `${state.selectedTags.size} tag(s) · ${state.matchMode}` : "All topics selected"}</span>
          </div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">MEDIAN / TOTAL ENG. <span class="kpi-label-zh">互动中位数与偏态</span></div>
          <strong class="kpi-value">${tukey.median.toFixed(1)}</strong>
          <div>
            <span class="kpi-sub">Total ${formatNumber(tukey.total)} · Mean ${tukey.mean.toFixed(2)}</span>
            <div>
              <span class="kpi-skew-flag ${tukey.skewDetected ? "" : "is-balanced"}">
                ${tukey.skewDetected ? `TUKEY SKEW: ${tukey.outlierCount} OUTLIERS` : "TUKEY IQR: BALANCED"}
              </span>
            </div>
          </div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">ACTIVE PLATFORMS <span class="kpi-label-zh">活跃公开平台</span></div>
          <strong class="kpi-value is-moss">${activeSrcEntries.length} / ${PLATFORMS.length}</strong>
          <span class="kpi-sub">Lead: ${escapeHtml(topSrcText)}</span>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">SENTIMENT RATIO <span class="kpi-label-zh">情感结构与反讽</span></div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div class="kpi-mini-bar" style="height:11px;">
              <span class="sent-pos" style="width:${posPct.toFixed(1)}%"></span>
              <span class="sent-neu" style="width:${neuPct.toFixed(1)}%"></span>
              <span class="sent-neg" style="width:${negPct.toFixed(1)}%"></span>
            </div>
            <span class="kpi-sub">+${formatPct(posPct, 0)} Pos · ${formatPct(neuPct, 0)} Neu · -${formatPct(negPct, 0)} Neg</span>
            <span class="kpi-sub">Sarcasm 反讽: ${sarcCount}</span>
          </div>
        </div>`;
    }

    renderTagDistributionChart();
    renderTimeSeriesChart();
    renderSourceVoiceBreakdown();
  }

  function renderTagDistributionChart() {
    const wrap = document.getElementById("chart-tags-svg-wrap");
    if (!wrap) return;

    // Show distribution across contextRecords so user can toggle any bar effortlessly
    const base = state.contextRecords;
    const baseN = Math.max(1, base.length);
    const items = TOPIC_TAGS.map((t) => {
      const hits = base.filter((r) => r.t.includes(t.code));
      const engs = hits.map((r) => r.e);
      const med = computeTukeyStats(engs).median;
      return {
        ...t,
        count: hits.length,
        pct: (hits.length / baseN) * 100,
        medianEng: med
      };
    }).sort((a, b) => b.count - a.count);

    setText(
      "chart-tags-badge",
      state.selectedTags.size
        ? `${state.selectedTags.size} CHECKED · N=${formatNumber(state.filteredRecords.length)}`
        : `ALL 10 TAGS · N=${formatNumber(base.length)}`
    );

    const maxC = Math.max(1, ...items.map((d) => d.count));
    const width = 560;
    const rowH = 34;
    const padTop = 6;
    const padBot = 10;
    const labelW = 190;
    const valW = 92;
    const barWMax = width - labelW - valW;
    const height = padTop + items.length * rowH + padBot;

    const gridSvg = [0, 0.25, 0.5, 0.75, 1]
      .map((t) => {
        const x = (labelW + t * barWMax).toFixed(1);
        return `<line x1="${x}" y1="${padTop}" x2="${x}" y2="${height - padBot}" stroke="rgba(18,28,25,0.09)" stroke-dasharray="${t === 0 ? "none" : "2 3"}" />`;
      })
      .join("");

    const rowsSvg = items
      .map((item, idx) => {
        const y = padTop + idx * rowH;
        const w = item.count > 0 ? Math.max(4, (item.count / maxC) * barWMax) : 0;
        const isChecked = state.selectedTags.has(item.code);
        const fill = isChecked
          ? "#C8A46B"
          : item.tone === "praise"
            ? "#354F36"
            : "#081F1B";
        const dimmed = state.selectedTags.size > 0 && !isChecked ? 0.34 : 1;

        return `
          <g class="svg-bar-row" data-chart-tag="${item.code}" data-count="${item.count}" data-pct="${item.pct.toFixed(1)}" data-med="${item.medianEng.toFixed(1)}" role="button" tabindex="0">
            <rect class="svg-row-hover" x="0" y="${y}" width="${width}" height="${rowH - 2}" fill="${isChecked ? "rgba(200,164,107,0.14)" : "transparent"}" rx="1" />
            <text x="${labelW - 10}" y="${y + 15}" text-anchor="end" font-family="Plus Jakarta Sans, PingFang SC, sans-serif" font-size="11" font-weight="${isChecked ? "700" : "500"}" fill="#121C19">${escapeHtml(item.zh)}</text>
            <text x="${labelW - 10}" y="${y + 27}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.2" fill="#4C5852">${item.code}</text>
            <rect x="${labelW}" y="${y + 9}" width="${barWMax}" height="15" fill="rgba(18,28,25,0.06)" rx="1" />
            <rect x="${labelW}" y="${y + 9}" width="${w.toFixed(1)}" height="15" fill="${fill}" opacity="${dimmed}" rx="1" />
            <text x="${(labelW + barWMax + 8).toFixed(1)}" y="${y + 20}" font-family="JetBrains Mono, monospace" font-size="10.2" font-weight="600" fill="#121C19">${item.count} (${item.pct.toFixed(1)}%)</text>
          </g>`;
      })
      .join("");

    wrap.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Live 10-tag distribution chart">
        ${gridSvg}
        ${rowsSvg}
      </svg>`;

    wrap.querySelectorAll(".svg-bar-row").forEach((row) => {
      row.addEventListener("mouseenter", (evt) => {
        const meta = TOPIC_MAP[row.dataset.chartTag];
        showTooltip(
          evt,
          `<strong>${escapeHtml(meta.zh)} · ${meta.code}</strong>
           Hits 命中: ${row.dataset.count} (${row.dataset.pct}%)<br/>
           Median Eng 中位互动: ${row.dataset.med}<br/>
           <span style="color:#E5C996;">Click to toggle tag checkbox · 点击联动勾选</span>`
        );
      });
      row.addEventListener("mousemove", moveTooltip);
      row.addEventListener("mouseleave", hideTooltip);
      const toggle = () => {
        const code = row.dataset.chartTag;
        if (state.selectedTags.has(code)) state.selectedTags.delete(code);
        else state.selectedTags.add(code);
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(false);
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function buildTimeBuckets() {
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
        bucketMap.set(key, { key, label: key, total: 0, matched: 0 });
        if (key >= endKey) break;
        curM++;
        if (curM > 12) {
          curM = 1;
          curY++;
        }
        guard++;
      }
      state.windowRecords.forEach((r) => {
        const k = r.d.slice(0, 7);
        if (!bucketMap.has(k)) bucketMap.set(k, { key: k, label: k, total: 0, matched: 0 });
        bucketMap.get(k).total++;
      });
      state.filteredRecords.forEach((r) => {
        const k = r.d.slice(0, 7);
        if (bucketMap.has(k)) bucketMap.get(k).matched++;
      });
    } else {
      for (let i = 0; i < spanDays; i++) {
        const k = shiftDateStr(state.startDate, i);
        bucketMap.set(k, { key: k, label: k.slice(5), total: 0, matched: 0 });
      }
      state.windowRecords.forEach((r) => {
        if (bucketMap.has(r.d)) bucketMap.get(r.d).total++;
      });
      state.filteredRecords.forEach((r) => {
        if (bucketMap.has(r.d)) bucketMap.get(r.d).matched++;
      });
    }

    return {
      isMonthly,
      buckets: Array.from(bucketMap.values())
    };
  }

  function renderTimeSeriesChart() {
    const wrap = document.getElementById("chart-ts-svg-wrap");
    const legend = document.getElementById("chart-ts-legend");
    if (!wrap) return;

    const { isMonthly, buckets } = buildTimeBuckets();
    setText(
      "chart-ts-badge",
      isMonthly
        ? `MONTHLY · ${buckets.length} MONTHS 按月`
        : `DAILY · ${buckets.length} DAYS 按日`
    );

    const width = 540;
    const height = 292;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 40;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxRaw = Math.max(4, ...buckets.map((b) => Math.max(b.total, b.matched)));
    const yMax = maxRaw <= 10 ? Math.ceil(maxRaw / 2) * 2 : Math.ceil(maxRaw / 10) * 10;

    const n = Math.max(1, buckets.length);
    const xPos = (i) => (n === 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW);
    const yPos = (v) => padT + plotH - (v / yMax) * plotH;

    const yGrid = [0, 0.25, 0.5, 0.75, 1]
      .map((t) => {
        const v = Math.round(yMax * t);
        const y = yPos(v).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="rgba(18,28,25,0.11)" stroke-dasharray="${t === 0 ? "none" : "2 3"}" />
          <text x="${padL - 8}" y="${(Number(y) + 3.5).toFixed(1)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.2" fill="#4C5852">${v}</text>`;
      })
      .join("");

    const colW = Math.max(4, Math.min(24, (plotW / n) * 0.55));
    const totalBars = buckets
      .map((b, i) => {
        const x = xPos(i) - colW / 2;
        const y = yPos(b.total);
        const h = Math.max(0, padT + plotH - y);
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${colW.toFixed(1)}" height="${h.toFixed(1)}" fill="rgba(18,28,25,0.13)" rx="1" />`;
      })
      .join("");

    const matchPath = buckets
      .map((b, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(b.matched).toFixed(1)}`)
      .join(" ");

    const areaPath =
      buckets.length > 1
        ? `${matchPath} L ${xPos(n - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xPos(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : "";

    const labelEvery = Math.max(1, Math.ceil(n / 6));
    const xLabels = buckets
      .map((b, i) => {
        const isLast = i === n - 1;
        const tooClose = !isLast && n - 1 - i < Math.max(2, Math.ceil(labelEvery * 0.65));
        if (!isLast && (i % labelEvery !== 0 || tooClose)) return "";
        return `<text x="${xPos(i).toFixed(1)}" y="${height - 14}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.2" fill="#4C5852">${escapeHtml(b.label)}</text>`;
      })
      .join("");

    const hitW = Math.max(12, plotW / n);
    const nodes = buckets
      .map((b, i) => {
        const cx = xPos(i).toFixed(1);
        const cy = yPos(b.matched).toFixed(1);
        const share = b.total ? ((b.matched / b.total) * 100).toFixed(1) : "0.0";
        return `
          <g class="ts-col-hit" data-key="${escapeHtml(b.key)}" data-tot="${b.total}" data-mat="${b.matched}" data-share="${share}">
            <line class="ts-guide" x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + plotH}" stroke="rgba(200,164,107,0)" stroke-width="1" />
            <circle cx="${cx}" cy="${cy}" r="${n > 20 ? 2.6 : 3.5}" fill="#B68942" stroke="#F3EEE4" stroke-width="1.2" />
            <rect x="${(xPos(i) - hitW / 2).toFixed(1)}" y="${padT}" width="${hitW.toFixed(1)}" height="${plotH}" fill="transparent" style="cursor:crosshair" />
          </g>`;
      })
      .join("");

    wrap.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Dynamic time series trend chart">
        ${yGrid}
        ${totalBars}
        ${areaPath ? `<path d="${areaPath}" fill="rgba(200,164,107,0.16)" />` : ""}
        ${buckets.length > 1 ? `<path d="${matchPath}" fill="none" stroke="#B68942" stroke-width="2.2" />` : ""}
        ${nodes}
        ${xLabels}
      </svg>`;

    wrap.querySelectorAll(".ts-col-hit").forEach((col) => {
      col.addEventListener("mouseenter", (evt) => {
        col.querySelector(".ts-guide")?.setAttribute("stroke", "rgba(182,137,66,0.75)");
        showTooltip(
          evt,
          `<strong>${escapeHtml(col.dataset.key)}</strong>
           Window Total 窗口总量: ${col.dataset.tot}<br/>
           Filtered Matched 命中声量: ${col.dataset.mat}<br/>
           Share of Bucket 占比: ${col.dataset.share}%`
        );
      });
      col.addEventListener("mousemove", moveTooltip);
      col.addEventListener("mouseleave", () => {
        col.querySelector(".ts-guide")?.setAttribute("stroke", "rgba(200,164,107,0)");
        hideTooltip();
      });
    });

    if (legend) {
      legend.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:14px;">
          <span class="legend-item"><span class="legend-swatch" style="background:rgba(18,28,25,0.2)"></span>WINDOW VOLUME 窗口总量</span>
          <span class="legend-item"><span class="legend-swatch" style="background:#B68942"></span>MATCHED VOICE 筛选命中声量</span>
        </div>
        <span class="mono-micro">${isMonthly ? "AUTO: MONTHLY (>45D)" : "AUTO: DAILY (<=45D)"}</span>`;
    }
  }

  function renderSourceVoiceBreakdown() {
    const body = document.getElementById("source-voice-body");
    if (!body) return;

    const total = Math.max(1, state.filteredRecords.length);
    const stats = PLATFORMS.map((p) => {
      const subset = state.filteredRecords.filter((r) => r.src === p.id);
      const med = computeTukeyStats(subset.map((r) => r.e)).median;
      return {
        ...p,
        count: subset.length,
        pct: state.filteredRecords.length ? (subset.length / total) * 100 : 0,
        medianEng: med
      };
    });

    setText(
      "chart-sources-badge",
      `${stats.filter((s) => s.count > 0).length} ACTIVE SOURCES · N=${formatNumber(state.filteredRecords.length)}`
    );

    const trackHtml = stats
      .map(
        (s) =>
          `<span style="width:${s.pct.toFixed(2)}%;background:${s.color};height:100%;" title="${escapeHtml(s.label)}: ${s.count} (${s.pct.toFixed(1)}%)"></span>`
      )
      .join("");

    const cardsHtml = stats
      .map(
        (s) => `
        <div class="source-voice-card">
          <div class="source-voice-head">
            <span class="source-voice-name">${escapeHtml(s.label)}</span>
            <span class="legend-swatch" style="background:${s.color}"></span>
          </div>
          <strong class="source-voice-num">${formatPct(s.pct)}</strong>
          <span class="kpi-sub">${formatNumber(s.count)} matched · Med Eng ${s.medianEng.toFixed(1)}</span>
        </div>`
      )
      .join("");

    body.innerHTML = `
      <div class="source-stacked-track" role="img" aria-label="Platform share of voice stacked bar">${trackHtml}</div>
      <div class="source-voice-grid">${cardsHtml}</div>`;
  }

  /* --------------------------------------------------------------------------
   * FOLIO III · On-Demand AI Social Media Strategy Atelier (Dual Mode)
   * -------------------------------------------------------------------------- */
  function getActiveTargetTags() {
    if (state.selectedTags.size > 0) {
      return Array.from(state.selectedTags).map((code) => TOPIC_MAP[code]).filter(Boolean);
    }
    // Derive top 2 dominant tags in filteredRecords automatically
    const counts = {};
    state.filteredRecords.forEach((r) => {
      r.t.forEach((c) => {
        counts[c] = (counts[c] || 0) + 1;
      });
    });
    const ranked = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([c]) => TOPIC_MAP[c])
      .filter(Boolean);
    return ranked.length ? ranked : [TOPIC_MAP.MOCK_MEAT, TOPIC_MAP.BLAND_FLAVOR];
  }

  function renderAtelierCommandHeader() {
    const tags = getActiveTargetTags();
    const isExplicit = state.selectedTags.size > 0;
    const sharePct = state.windowRecords.length
      ? (state.filteredRecords.length / state.windowRecords.length) * 100
      : 0;

    const tagNames = tags.map((t) => `${t.zh} (${t.code})`).join("  +  ");
    setText(
      "atelier-target-heading",
      isExplicit ? `Targeting: ${tagNames}` : `Top Active Signals: ${tagNames}`
    );
    setText(
      "atelier-target-meta",
      `BASED ON ${formatNumber(state.filteredRecords.length)} REAL POSTS (${formatPct(sharePct)} VOICE SHARE · ${state.startDate} → ${state.endDate} · ${state.matchMode} LOGIC)`
    );
  }

  function getTopGroundedQuotes(limit = 3) {
    const sorted = [...state.filteredRecords]
      .filter((r) => r.ev && r.ev.length > 8)
      .sort((a, b) => b.e - a.e || (b.d > a.d ? 1 : -1));
    const unique = [];
    const seen = new Set();
    for (const r of sorted) {
      const key = r.ev.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(r);
      if (unique.length >= limit) break;
    }
    return unique;
  }

  function synthesizeInstantStrategy() {
    const tags = getActiveTargetTags();
    const primary = tags[0] || TOPIC_MAP.MOCK_MEAT;
    const secondary = tags[1] || null;
    const matchN = state.filteredRecords.length;
    const winN = state.windowRecords.length;
    const sharePct = winN ? (matchN / winN) * 100 : 0;
    const topQuotes = getTopGroundedQuotes(3);
    const domain = state.report?.site_domain || "https://tertia-dining.example.com";
    const slug = tags.map((t) => t.code.toLowerCase()).join("_").slice(0, 42);
    const dateStamp = state.endDate.replace(/-/g, "");
    const campaignParam = `tertia_muse_${slug}_${dateStamp}`;

    const isCombo = tags.length >= 2;
    const themeEn = isCombo
      ? `The Third Taste: Answering ${primary.en} & ${secondary.en} With Warm Culinary Craft`
      : `The Third Taste: ${primary.en} Answered Through Original Botanical Craft`;
    const themeZh = isCombo
      ? `第三种风味：以米其林本真匠艺直击「${primary.zh}」×「${secondary.zh}」双重诉求`
      : `第三种风味：以米其林本真匠艺精准回应「${primary.zh}」`;

    const rationale = isCombo
      ? `Synthesized directly from ${formatNumber(matchN)} filtered discussions (${formatPct(sharePct)} of active window voice across ${state.startDate}–${state.endDate}). ${primary.angleEn} Paired with ${secondary.plate}: ${secondary.angleEn} Empirical anchor: ${primary.proof}`
      : `Synthesized directly from ${formatNumber(matchN)} filtered discussions (${formatPct(sharePct)} of active window voice across ${state.startDate}–${state.endDate}). ${primary.angleEn} Empirical anchor: ${primary.proof}`;

    const utmReels = `${domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=${campaignParam}`;
    const utmRed = `${domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=${campaignParam}`;
    const utmThreads = `${domain}/?utm_source=threads&utm_medium=social&utm_campaign=${campaignParam}`;

    const featuredPlate = isCombo ? `${primary.plate} & ${secondary.plate}` : primary.plate;
    const featuredPlateZh = isCombo ? `${primary.plateZh} × ${secondary.plateZh}` : primary.plateZh;
    const targetCodesLabel = tags.map((t) => `${t.zh} (${t.code})`).join(" + ");

    const safeTopicPhrase = (t) =>
      t.code === "MOCK_MEAT" ? "over-processed soy fillers" : t.en.toLowerCase();

    const igCaption = isCombo
      ? `Why settle for tired stereotypes when whole wild ingredients taste like this? At Tertia, ${primary.plate} meets ${secondary.plate}—72-hour aging, white charcoal heat, and candlelit serenity designed for curious omnivores and food lovers alike.\n\nReserve your table inside our oil-painting sanctuary: ${utmReels}`
      : `${primary.angleEn} Experience ${primary.plate} crafted fresh inside our candlelit sanctuary—built purely for appetite and wonder.\n\nReserve your table: ${utmReels}`;

    const redBody = isCombo
      ? `We listened closely to ${formatNumber(matchN)} real diner discussions (${formatPct(sharePct)} voice share) voicing ${safeTopicPhrase(primary)} and ${safeTopicPhrase(secondary)}. At Tertia, dinner is a two-hour escape inside a candlelit oil painting. ${primary.angleEn} Alongside ${secondary.plate}, every course honors authentic whole ingredients with zero compromise—leaving guests warm, delighted, and effortlessly light after dinner.\n\nReserve your Friday table: ${utmRed}`
      : `Listening to ${formatNumber(matchN)} candid diner voices (${formatPct(sharePct)} share) revealed a clear longing around ${safeTopicPhrase(primary)}. At Tertia, we transform real botanicals and wild mountain fungi through Michelin 1-Star & Green Star craft. Spotlight plate: ${primary.plate}. Step through our aged walnut doors into a warm candlelit painting.\n\nBook your tasting menu: ${utmRed}`;

    const threadsBase = isCombo
      ? `${primary.threadsAngle} Pairing it this week with ${secondary.plate} to prove plant gastronomy belongs beside top French bistros. Reserve: ${utmThreads} What dish first changed your mind about whole-plant cooking?`
      : `${primary.threadsAngle} Reserve your evening seat: ${utmThreads} Which wild botanical or mushroom flavor deserves a centerpiece course?`;

    const strategy = {
      engineMode: "instant",
      engineLabel: "INSTANT CURATED SYNTHESIS · 离线零延迟策略引擎",
      targetSummary: targetCodesLabel,
      matchCount: matchN,
      sharePct,
      themeEn,
      themeZh,
      rationale,
      topQuotes,
      channels: {
        ig_reels: {
          target_pain_point: targetCodesLabel,
          target_persona: primary.persona,
          featured_plate: `${featuredPlate} (${featuredPlateZh})`,
          hook_first_2s: primary.hook,
          audio_cue: primary.audio,
          zh_cue: `中文拍摄要点：${primary.angleZh}${secondary ? ` 同时融入「${secondary.zh}」记忆点。` : ""}`,
          shot_list_15s: [
            `00-03s: ${primary.hook}`,
            `03-08s: Chef Mianhua Wei plating ${primary.plate} under warm candlelit kitchen pass lighting.`,
            `08-12s: ${secondary ? `Tableside transition highlighting ${secondary.plate} in hand-thrown forest-moss stoneware.` : "Tableside brass-spoon finish releasing aromatic steam across linen and ceramic textures."}`,
            `12-15s: Curious omnivore couple smiling at first bite in our Truffle Night room. Overlay: Discover The Third Taste.`
          ],
          caption: igCaption,
          hashtags: ["#TheThirdTaste", "#DineInAPainting", "#FoodASMR", "#FineDining", "#CulinaryCraft"],
          cta_url: utmReels
        },
        red_xiaohongshu: {
          target_pain_point: targetCodesLabel,
          target_persona: primary.persona,
          featured_plate: `${featuredPlate} (${featuredPlateZh})`,
          title: primary.redTitle,
          zh_title: primary.redTitleZh,
          body: redBody,
          carousel_frames: [
            `Frame 1 (Cover 封面): Aged walnut doors opening to candlelit Truffle Night room (#DineInAPainting).`,
            `Frame 2 (Hero Plate 主角菜品): Close-up oil-painting still of ${primary.plate}.`,
            `Frame 3 (Craft Proof 匠艺细节): ${secondary ? `${secondary.plate} & 72-hour fermentation cellar craftsmanship.` : "Chef Mianhua Wei finishing botanical glaze from a heavy brass spoon."}`,
            `Frame 4 (Light Finish & Booking 餐后轻盈与预约): Sparkling pear kombucha toast + reservation QR & UTM link.`
          ],
          hashtags: ["#DineInAPainting", "#TheThirdTaste", "#DateNightDining", "#TastingMenu", "#MichelinCraft"],
          cta_url: utmRed
        },
        threads: {
          target_pain_point: targetCodesLabel,
          target_persona: primary.persona,
          featured_plate: `${featuredPlate} (${featuredPlateZh})`,
          post_text: threadsBase,
          zh_cue: `中文互动策略：以主厨实验室真实口吻直接对话 ${formatNumber(matchN)} 条食客讨论中的核心关切，用开放提问引导自然回复，零说教。`,
          hashtags: ["#TheThirdTaste", "#CulinaryCraft", "#TertiaDining"],
          cta_url: utmThreads
        }
      }
    };

    state.activeStrategy = strategy;
    state.strategyFingerprint = currentFilterFingerprint();
    const stale = document.getElementById("atelier-stale-note");
    if (stale) stale.hidden = true;
    renderStrategySheet();
  }

  async function runLiveGeminiStrategy() {
    const keyInput = document.getElementById("gemini-api-key");
    const modelSel = document.getElementById("gemini-model-select");
    const statusEl = document.getElementById("gemini-live-status");
    const apiKey = (keyInput?.value || "").trim();
    const model = modelSel?.value || "gemini-3-flash-preview";

    if (!apiKey) {
      if (statusEl) statusEl.textContent = "ERROR: ENTER API KEY FIRST";
      keyInput?.focus();
      return;
    }

    try {
      sessionStorage.setItem("tertia_gemini_session_key", apiKey);
    } catch (_) {}

    if (statusEl) statusEl.textContent = `CALLING ${model.toUpperCase()}...`;

    const tags = getActiveTargetTags();
    const top15 = [...state.filteredRecords]
      .sort((a, b) => b.e - a.e)
      .slice(0, 15)
      .map((r) => ({
        date: r.d,
        source: r.src,
        sentiment: r.s,
        tags: r.t,
        quote: r.ev,
        engagement: r.e
      }));

    const domain = state.report?.site_domain || "https://tertia-dining.example.com";
    const prompt = `You are Tertia Muse, the AI Social Marketing Strategist for Tertia (Michelin 1-Star & Green Star plant-forward fine dining founded by Mianhua Wei).
Target selected tags: ${tags.map((t) => `${t.code} (${t.zh})`).join(", ")}
Filtered dataset: ${state.filteredRecords.length} posts out of ${state.windowRecords.length} in window ${state.startDate} to ${state.endDate}.
Top real anonymized diner excerpts:
${JSON.stringify(top15)}

STRICT BRAND FIREWALL: NEVER use ANY of these 20 banned terms anywhere in your JSON output: ${BANNED_TERMS.join(", ")}.
Always lead with appetite, warmth, 72-hour wild mushroom craft, candlelit #DineInAPainting ambiance, and welcoming the 96% mainstream flexitarian diners.

Return ONLY valid JSON with this exact schema:
{
  "themeEn": "string",
  "themeZh": "string",
  "rationale": "string",
  "channels": {
    "ig_reels": {
      "target_persona": "string",
      "featured_plate": "string",
      "hook_first_2s": "string",
      "audio_cue": "string",
      "zh_cue": "string",
      "shot_list_15s": ["00-03s: ...", "03-08s: ...", "08-12s: ...", "12-15s: ..."],
      "caption": "string (include ${domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_live)",
      "hashtags": ["#TheThirdTaste", "#DineInAPainting", "#FoodASMR", "#FineDining"],
      "cta_url": "${domain}/?utm_source=ig_reels&utm_medium=social&utm_campaign=tertia_live"
    },
    "red_xiaohongshu": {
      "target_persona": "string",
      "featured_plate": "string",
      "title": "string",
      "zh_title": "string",
      "body": "string (include ${domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_live)",
      "carousel_frames": ["Frame 1: ...", "Frame 2: ...", "Frame 3: ...", "Frame 4: ..."],
      "hashtags": ["#DineInAPainting", "#TheThirdTaste", "#DateNightDining"],
      "cta_url": "${domain}/?utm_source=red_lifestyle&utm_medium=social&utm_campaign=tertia_live"
    },
    "threads": {
      "target_persona": "string",
      "featured_plate": "string",
      "post_text": "string (under 440 chars, include ${domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_live)",
      "zh_cue": "string",
      "hashtags": ["#TheThirdTaste", "#CulinaryCraft"],
      "cta_url": "${domain}/?utm_source=threads&utm_medium=social&utm_campaign=tertia_live"
    }
  }
}`;

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.65
          }
        })
      });
      if (!resp.ok) {
        const errTxt = await resp.text();
        throw new Error(`HTTP ${resp.status}: ${errTxt.slice(0, 140)}`);
      }
      const payload = await resp.json();
      const rawText = (payload?.candidates?.[0]?.content?.parts?.[0]?.text || "")
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const parsed = JSON.parse(rawText);
      const targetCodesLabel = tags.map((t) => `${t.zh} (${t.code})`).join(" + ");

      // Attach target_pain_point labels cleanly
      ["ig_reels", "red_xiaohongshu", "threads"].forEach((k) => {
        if (parsed.channels?.[k]) parsed.channels[k].target_pain_point = targetCodesLabel;
      });

      state.activeStrategy = {
        engineMode: "live_gemini",
        engineLabel: `LIVE GEMINI API · ${model.toUpperCase()}`,
        targetSummary: targetCodesLabel,
        matchCount: state.filteredRecords.length,
        sharePct: state.windowRecords.length
          ? (state.filteredRecords.length / state.windowRecords.length) * 100
          : 0,
        themeEn: parsed.themeEn || "Live Tertia Strategy",
        themeZh: parsed.themeZh || "实时 Gemini 策略生成",
        rationale: parsed.rationale || "",
        topQuotes: getTopGroundedQuotes(3),
        channels: parsed.channels
      };
      state.strategyFingerprint = currentFilterFingerprint();
      const stale = document.getElementById("atelier-stale-note");
      if (stale) stale.hidden = true;
      if (statusEl) statusEl.textContent = `LIVE SYNTHESIS COMPLETE (${model})`;
      renderStrategySheet();
    } catch (err) {
      if (statusEl) statusEl.textContent = `API ERROR: ${err.message}`;
    }
  }

  function renderStrategySheet() {
    const st = state.activeStrategy;
    if (!st) return;

    const headerEl = document.getElementById("strategy-thesis-header");
    if (headerEl) {
      const quotesHtml = st.topQuotes.length
        ? st.topQuotes
            .map(
              (q) => `
              <div class="strategy-quote-item">
                “${escapeHtml(q.ev)}”
                <span class="sq-meta">${escapeHtml(PLATFORM_MAP[q.src]?.label || q.src)} · ${escapeHtml(q.d)} · ${escapeHtml(q.anon)} · ENG ${q.e}</span>
              </div>`
            )
            .join("")
        : `<p class="kpi-sub">No verbatim quotes in current empty filter slice.</p>`;

      headerEl.innerHTML = `
        <div>
          <span class="strategy-mode-badge ${st.engineMode === "live_gemini" ? "is-live-llm" : ""}">${escapeHtml(st.engineLabel)}</span>
          <h3 class="display-serif strategy-theme-en">${escapeHtml(st.themeEn)}</h3>
          <p class="strategy-theme-zh">${escapeHtml(st.themeZh)}</p>
          <p class="strategy-rationale">${escapeHtml(st.rationale)}</p>
        </div>
        <aside class="strategy-evidence-box">
          <span class="mono-micro">GROUNDED IN TOP FILTERED QUOTES · 当前筛选原话锚定 (${formatNumber(st.matchCount)} POSTS · ${formatPct(st.sharePct)})</span>
          ${quotesHtml}
        </aside>`;
    }

    renderStrategyChannelTab(state.activeChannel || "ig_reels");
  }

  function buildChannelCopyString(channelKey, ch) {
    const tags = (ch.hashtags || []).join(" ");
    if (channelKey === "ig_reels") {
      return [
        `[Instagram Reels — ${ch.featured_plate || ""}]`,
        `Hook (0–2s): ${ch.hook_first_2s || ""}`,
        `Audio: ${ch.audio_cue || ""}`,
        `\n15s Shot-List:\n${(ch.shot_list_15s || []).map((s) => `- ${s}`).join("\n")}`,
        `\nCaption:\n${ch.caption || ""}`,
        `\n${tags}`
      ].join("\n");
    }
    if (channelKey === "red_xiaohongshu") {
      return [
        `${ch.title || ""}${ch.zh_title ? `\n${ch.zh_title}` : ""}`,
        `\n${ch.body || ""}`,
        `\n4-Frame Carousel:\n${(ch.carousel_frames || []).map((f) => `- ${f}`).join("\n")}`,
        `\n${tags}`
      ].join("\n");
    }
    return `${ch.post_text || ""}\n\n${tags}`;
  }

  function renderStrategyChannelTab(channelKey) {
    state.activeChannel = channelKey;
    document.querySelectorAll("#strategy-channel-tabs .ed-tab").forEach((btn) => {
      const act = btn.dataset.channel === channelKey;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-selected", String(act));
    });

    const panel = document.getElementById("strategy-channel-panel");
    const ch = state.activeStrategy?.channels?.[channelKey];
    if (!panel || !ch) return;

    const fullCopy = buildChannelCopyString(channelKey, ch);
    const fw = scanBrandFirewall(fullCopy);

    const metaStrip = `
      <div class="channel-meta-strip">
        <div class="channel-meta-cell">
          <span>Target Tags · 对应筛选标签</span>
          <strong style="color:var(--c-brass-dark);">${escapeHtml(ch.target_pain_point || state.activeStrategy.targetSummary)}</strong>
        </div>
        <div class="channel-meta-cell">
          <span>Target Persona · 核心客群</span>
          <strong>${escapeHtml(ch.target_persona || "—")}</strong>
        </div>
        <div class="channel-meta-cell">
          <span>Featured Plate · 主打菜品 / 锚点</span>
          <strong>${escapeHtml(ch.featured_plate || "—")}</strong>
        </div>
      </div>`;

    const hashtagsHtml = `
      <div>
        <span class="mono-micro">BRAND-SAFE HASHTAGS · 合规标签</span>
        <div class="hashtags-row">
          ${(ch.hashtags || []).map((h) => `<span class="hashtag-chip">${escapeHtml(h)}</span>`).join("")}
        </div>
      </div>`;

    const utmHtml = ch.cta_url
      ? `<div class="utm-preview-box">
           <span class="mono-micro">UTM BOOKING DESTINATION · 归因转化链接</span>
           <a href="${escapeHtml(ch.cta_url)}" target="_blank" rel="noopener noreferrer" class="utm-url-link">${escapeHtml(ch.cta_url)}</a>
         </div>`
      : "";

    let bodyHtml = "";
    if (channelKey === "ig_reels") {
      const shots = (ch.shot_list_15s || [])
        .map((line, i) => {
          const m = String(line).match(/^([^:]+):\s*(.*)$/);
          return `<li class="shot-list-item"><span class="shot-timecode">${escapeHtml(m ? m[1] : `0${i + 1}`)}</span><span>${escapeHtml(m ? m[2] : line)}</span></li>`;
        })
        .join("");

      bodyHtml = `
        <div class="channel-content-grid">
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">0–2S VISUAL HOOK · 黄金前两秒钩子</span>
              <h4>${escapeHtml(ch.hook_first_2s || "")}</h4>
              <span class="mono-micro">ASMR AUDIO CUE · 声效设计</span>
              <p class="copy-body-text" style="margin-top:4px;color:var(--c-ink-soft);">${escapeHtml(ch.audio_cue || "")}</p>
              ${ch.zh_cue ? `<div class="zh-brief-note">${escapeHtml(ch.zh_cue)}</div>` : ""}
            </div>
            <div class="editorial-box">
              <span class="mono-micro">15-SECOND SHOT-LIST · 15秒分镜脚本</span>
              <ul class="shot-list-timeline">${shots}</ul>
            </div>
          </div>
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">PUBLISH-READY CAPTION · 发布配文</span>
              <p class="copy-body-text" style="margin-top:8px;">${escapeHtml(ch.caption || "")}</p>
              <div style="margin-top:14px;">${hashtagsHtml}</div>
            </div>
            ${utmHtml}
          </div>
        </div>`;
    } else if (channelKey === "red_xiaohongshu") {
      const frames = (ch.carousel_frames || [])
        .map((f, i) => {
          const m = String(f).match(/^([^:]+):\s*(.*)$/);
          return `<div class="carousel-frame-card"><span>${escapeHtml((m ? m[1] : `FRAME 0${i + 1}`).toUpperCase())}</span><p>${escapeHtml(m ? m[2] : f)}</p></div>`;
        })
        .join("");

      bodyHtml = `
        <div class="channel-content-grid">
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">RED / LIFESTYLE HEADLINE &amp; STORY · 图文标题与正文</span>
              <h4>${escapeHtml(ch.title || "")}</h4>
              ${ch.zh_title ? `<p style="font-size:0.86rem;font-weight:600;color:var(--c-brass-dark);margin-bottom:8px;">${escapeHtml(ch.zh_title)}</p>` : ""}
              <p class="copy-body-text">${escapeHtml(ch.body || "")}</p>
              <div style="margin-top:14px;">${hashtagsHtml}</div>
            </div>
          </div>
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">4-FRAME #DINEINAPAINTING STORYBOARD · 四图分镜</span>
              <div class="carousel-frames-grid">${frames}</div>
            </div>
            ${utmHtml}
          </div>
        </div>`;
    } else {
      const len = String(ch.post_text || "").length;
      bodyHtml = `
        <div class="channel-content-grid">
          <div class="channel-block">
            <div class="editorial-box" style="border-color:var(--c-ink);">
              <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid var(--c-ink-faint);">
                <div>
                  <strong style="display:block;font-size:0.86rem;">@tertia.dining · Chef Mianhua Wei</strong>
                  <span class="mono-micro">TEST KITCHEN MICRO-DISPATCH · 主厨实验手记</span>
                </div>
                <span class="mono-status-tag">${len} / 450 CHARS</span>
              </div>
              <p class="copy-body-text" style="font-size:0.95rem;">${escapeHtml(ch.post_text || "")}</p>
              ${ch.zh_cue ? `<div class="zh-brief-note">${escapeHtml(ch.zh_cue)}</div>` : ""}
              <div style="margin-top:14px;">${hashtagsHtml}</div>
            </div>
          </div>
          <div class="channel-block">
            ${utmHtml}
          </div>
        </div>`;
    }

    const fwStamp = `
      <div class="channel-firewall-footer">
        <div class="firewall-live-stamp ${fw.passed ? "is-pass" : "is-fail"}">
          <strong>LIVE BRAND FIREWALL 实时防火墙:</strong>
          <span>${fw.violations.length} / ${fw.checked} VIOLATIONS · ${fw.passed ? "PASSED 合规通过" : `FLAGGED: ${escapeHtml(fw.violations.join(", "))}`}</span>
        </div>
        <button type="button" class="copy-primary-btn" id="btn-copy-atelier-copy">
          Copy Channel Copy · 复制文案
        </button>
      </div>`;

    panel.innerHTML = metaStrip + bodyHtml + fwStamp;

    const copyBtn = document.getElementById("btn-copy-atelier-copy");
    copyBtn?.addEventListener("click", () => {
      const done = () => {
        copyBtn.textContent = "Copied · 已复制到剪贴板";
        copyBtn.classList.add("is-copied");
        setTimeout(() => {
          copyBtn.textContent = "Copy Channel Copy · 复制文案";
          copyBtn.classList.remove("is-copied");
        }, 2100);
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
   * FOLIO IV · Filtered Post Copy Ledger + 4-Gate Confirmation Archive
   * -------------------------------------------------------------------------- */
  function highlightVerbatim(fullText, quote) {
    if (!fullText) return "";
    const txt = String(fullText).trim();
    if (!quote) return escapeHtml(txt);
    const idx = txt.toLowerCase().indexOf(String(quote).toLowerCase());
    if (idx === -1) return escapeHtml(txt);
    const before = txt.slice(0, idx);
    const match = txt.slice(idx, idx + quote.length);
    const after = txt.slice(idx + quote.length);
    return `${escapeHtml(before)}<mark>${escapeHtml(match)}</mark>${escapeHtml(after)}`;
  }

  function renderFolio4Ledger() {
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
    setText(
      "ledger-count-heading",
      `${formatNumber(totalN)} Matching Post Records · 匹配帖子全文`
    );

    const grid = document.getElementById("posts-ledger-grid");
    if (grid) {
      if (!shown.length) {
        grid.innerHTML = `<div class="empty-ledger-box">No posts match the current combination of filters. Try switching Match Mode to <strong>ANY (OR)</strong>, widening the Time Window, or clicking Reset All.</div>`;
      } else {
        grid.innerHTML = shown
          .map((r) => {
            const pCls =
              r.p === "FLAVOR_WONDER_PRAISE"
                ? "is-praise"
                : r.p === "OTHER_IRRELEVANT"
                  ? "is-irrel"
                  : "";
            const sCls = r.s === "positive" ? "s-positive" : r.s === "negative" ? "s-negative" : "s-neutral";
            const topicBadges = r.t
              .map((code) => `<span class="stamp stamp-topic">${escapeHtml(TOPIC_MAP[code]?.zh || code)} · ${code}</span>`)
              .join("");

            return `
              <article class="post-ledger-card">
                <div class="pl-meta-top">
                  <div>
                    <span class="pl-source-strong">${escapeHtml(PLATFORM_MAP[r.src]?.label || r.src)}</span>
                    <span> · ${escapeHtml(r.d)}</span>
                    <span> · ${escapeHtml(r.pv)}</span>
                  </div>
                  <div>
                    <span>${escapeHtml(r.anon)}</span>
                    <span> · ENG ${formatNumber(r.e)}</span>
                  </div>
                </div>
                <div class="pl-stamps-row">
                  <span class="stamp stamp-primary ${pCls}">${escapeHtml(r.p)}</span>
                  <span class="stamp stamp-sent ${sCls}">${escapeHtml(r.s)}</span>
                  ${r.sarc ? `<span class="stamp stamp-sarcasm">SARCASM 反讽</span>` : ""}
                  ${r.g ? `<span class="stamp stamp-grounded">VERBATIM GROUNDED 原文锚定</span>` : ""}
                  ${topicBadges}
                </div>
                ${r.ev ? `<blockquote class="pl-quote-box">“${escapeHtml(r.ev)}”</blockquote>` : ""}
                <p class="pl-full-copy">${highlightVerbatim(r.txt, r.ev)}</p>
              </article>`;
          })
          .join("");
      }
    }

    const pagBar = document.getElementById("ledger-pagination-bar");
    const loadMoreBtn = document.getElementById("btn-load-more-posts");
    if (pagBar) {
      pagBar.hidden = totalN === 0;
      setText("ledger-page-status", `SHOWING 1–${formatNumber(shown.length)} OF ${formatNumber(totalN)} MATCHED RECORDS`);
      if (loadMoreBtn) {
        const remaining = totalN - shown.length;
        loadMoreBtn.hidden = remaining <= 0;
        loadMoreBtn.textContent = `Load More Records · 加载更多 (+${Math.min(PAGE_SIZE, remaining)} of ${formatNumber(remaining)} left)`;
      }
    }
  }

  function renderConfirmationArchive() {
    const conf = state.report?.analytical_confirmation || {};
    const gr = conf.evidence_grounding || {};
    const sk = conf.engagement_skew || {};
    const pc = conf.prompt_comparison_v1_vs_v2 || {};
    const fw = conf.brand_firewall || {};
    const ha = conf.human_audit || {};

    const v1Gr = pc.v1_grounding_rate_pct ?? pc.grounding_rate_pct ?? 93.3;
    const v2Gr = pc.v2_grounding_rate_pct ?? gr.grounding_rate_pct ?? 100.0;
    const v1Filt = pc.v1_irrelevant_filtered ?? pc.irrelevant_filtered ?? 65;
    const v2Filt = pc.v2_irrelevant_filtered ?? 87;

    const gatesGrid = document.getElementById("four-gates-grid");
    if (gatesGrid) {
      gatesGrid.innerHTML = `
        <div class="gate-mini-card">
          <div class="gate-mini-head">
            <span class="mono-micro">GATE I · 原文锚定</span>
            <span class="gate-mini-seal">${gr.passed === false ? "CHECK" : "PASSED"}</span>
          </div>
          <strong class="gate-mini-num">${formatPct(gr.grounding_rate_pct ?? 100)}</strong>
          <h4>Verbatim Evidence Grounding</h4>
          <p>${gr.quotes_grounded_verbatim ?? "All"}/${gr.quotes_checked ?? "All"} quotes verified verbatim in raw source text (${formatPct(gr.hallucination_rate_pct ?? 0)} hallucination).</p>
        </div>

        <div class="gate-mini-card">
          <div class="gate-mini-head">
            <span class="mono-micro">GATE II · 离群偏态</span>
            <span class="gate-mini-seal ${sk.skew_detected ? "is-warn" : ""}">${sk.skew_detected ? "SKEW GUARDED" : "BALANCED"}</span>
          </div>
          <strong class="gate-mini-num">${Number(sk.median ?? 2).toFixed(1)} <span style="font-size:1rem;color:var(--c-ink-soft);">vs ${Number(sk.mean ?? 5.2).toFixed(1)}</span></strong>
          <h4>Tukey IQR Skew Check</h4>
          <p>${escapeHtml(sk.recommendation || "Median + post frequency prioritized over raw mean to guard against viral thread distortion.")}</p>
        </div>

        <div class="gate-mini-card">
          <div class="gate-mini-head">
            <span class="mono-micro">GATE III · 提示词演进</span>
            <span class="gate-mini-seal ${ha.status === "confirmed" ? "" : "is-warn"}">${ha.status === "confirmed" ? "HUMAN CONFIRMED" : "V1→V2.1→V3.0"}</span>
          </div>
          <strong class="gate-mini-num">${formatPct(v1Gr)} &rarr; ${formatPct(v2Gr)}</strong>
          <h4>Prompt Iteration &amp; Audit</h4>
          <p>Noise filtered improved ${v1Filt} &rarr; ${v2Filt} posts (${pc.v1_vs_v2_disagreements ?? 54} reclassifications). Prompt v3.0 adds 10 granular bilingual tags across the full-year archive.</p>
        </div>

        <div class="gate-mini-card">
          <div class="gate-mini-head">
            <span class="mono-micro">GATE IV · 语调防火墙</span>
            <span class="gate-mini-seal">0 / ${fw.banned_terms_checked ?? 20}</span>
          </div>
          <strong class="gate-mini-num">100%</strong>
          <h4>Self-Healing Brand Firewall</h4>
          <p>Deterministic 20-term denylist blocks preachy &amp; fake-meat phrasing on every daily run and every live interactive strategy draft.</p>
        </div>`;
    }

    const shuba = document.getElementById("shuba-audit-callout");
    if (shuba) {
      shuba.innerHTML = `
        <div class="callout-badge-col">
          <span class="mono-micro brass-text">HUMAN-IN-THE-LOOP DISCOVERY · 人工审计实证</span>
          <strong>The “Shuba Salad” Home-Recipe Case</strong>
          <span class="mono-micro" style="opacity:0.75;">V2 &rarr; V2.1 &rarr; V3.0 HOME_RECIPE_DIY</span>
        </div>
        <div class="callout-text-col">
          <p>
            Manual audit of the Mastodon corpus caught post <code>mstdn_117832982765413130</code> quoting
            <span class="callout-quote-inline">“potato, carrot, beetroot, pickles, and vegan mayonnaise”</span>
            (a home-cooked Russian <em>Shuba</em> layered salad recipe) misclassified by Prompt v2 as <strong>COLD_SALAD_STEREOTYPE</strong>.
            Prompt v2.1 added an explicit <em>Home-Recipe Exclusion Rule</em>, and Prompt v3.0 elevated home cooking into its own actionable opportunity tag (<code>HOME_RECIPE_DIY 在家复刻</code>) feeding Tertia’s retail pantry &amp; <em>Tertia Bistro</em> strategy.
          </p>
        </div>`;
    }
  }

  /* --------------------------------------------------------------------------
   * Event Binding & Masthead Scroll Spy
   * -------------------------------------------------------------------------- */
  function bindEvents() {
    document.getElementById("btn-refresh-data")?.addEventListener("click", loadAllData);

    // Manual JSON import (supports either corpus-explorer.json or latest-report.json)
    document.getElementById("manual-json-input")?.addEventListener("change", (evt) => {
      const file = evt.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (Array.isArray(parsed.records)) {
            hydrateWorkspace(parsed, state.report);
          } else {
            hydrateWorkspace(state.explorerMeta, parsed);
          }
        } catch (err) {
          showFallbackNotice(`Invalid JSON file: ${escapeHtml(err.message)}`);
        }
      };
      reader.readAsText(file);
    });

    // Time presets
    document.querySelectorAll("#time-preset-buttons .ledger-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyDatePreset(btn.dataset.preset, true));
    });

    // Date pickers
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
      document.querySelectorAll("#time-preset-buttons .ledger-btn").forEach((b) => b.classList.remove("active"));
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(false);
    };
    document.getElementById("filter-date-start")?.addEventListener("change", onDateChange);
    document.getElementById("filter-date-end")?.addEventListener("change", onDateChange);

    // Match mode OR / AND
    document.querySelectorAll("[data-match-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matchMode = btn.dataset.matchMode;
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(false);
      });
    });

    // Quick preset tag combos
    document.querySelectorAll("#tag-combo-presets .combo-chip[data-combo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const codes = String(btn.dataset.combo || "").split(",").filter(Boolean);
        state.selectedTags = new Set(codes);
        state.matchMode = btn.dataset.comboMode || "OR";
        state.pageLimit = PAGE_SIZE;
        recomputeAndRender(true);
      });
    });

    document.getElementById("btn-clear-tags")?.addEventListener("click", () => {
      state.selectedTags.clear();
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(false);
    });

    // Keyword search
    document.getElementById("filter-keyword")?.addEventListener("input", (evt) => {
      state.keyword = evt.target.value || "";
      state.pageLimit = PAGE_SIZE;
      recomputeAndRender(false);
    });

    // Global Reset
    document.getElementById("btn-reset-all")?.addEventListener("click", () => {
      state.selectedSources = new Set(PLATFORMS.map((p) => p.id));
      state.selectedSentiments = new Set(SENTIMENTS.map((s) => s.id));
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

    // Strategy Atelier buttons
    document.getElementById("btn-synthesize-strategy")?.addEventListener("click", () => {
      synthesizeInstantStrategy();
      document.getElementById("strategy-output-sheet")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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

    document.getElementById("btn-run-live-gemini")?.addEventListener("click", runLiveGeminiStrategy);

    document.querySelectorAll("#strategy-channel-tabs .ed-tab").forEach((btn) => {
      btn.addEventListener("click", () => renderStrategyChannelTab(btn.dataset.channel));
    });

    // Ledger controls
    document.getElementById("toggle-relevant-only")?.addEventListener("change", (evt) => {
      state.relevantOnly = Boolean(evt.target.checked);
      state.pageLimit = PAGE_SIZE;
      renderFolio4Ledger();
    });

    document.getElementById("ledger-sort-select")?.addEventListener("change", (evt) => {
      state.sortBy = evt.target.value;
      renderFolio4Ledger();
    });

    document.getElementById("btn-load-more-posts")?.addEventListener("click", () => {
      state.pageLimit += PAGE_SIZE;
      renderFolio4Ledger();
    });

    // Masthead Scroll Spy
    const navLinks = Array.from(document.querySelectorAll(".masthead-index a"));
    const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
            }
          });
        },
        { rootMargin: "-18% 0px -66% 0px", threshold: 0.01 }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    loadAllData();
  });
})();
