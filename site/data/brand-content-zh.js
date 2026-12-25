/**
 * ============================================================================
 * Tertia — 品牌全案与社媒营销策略 · 典藏中文版 (Editorial V2.81)
 * ============================================================================
 * 100% 博物馆策展级全中文模式数据字典：
 * - 真实科学与市场实证：牛津大学 (Science / Nature Food)、EAT-Lancet (The Lancet)、
 *   Good Food Institute (2025)、Opeepl (2026) 及伦敦米其林一星标杆 Plates London (2025)。
 * - 品牌与料理叙事：Tertia —— 坐拥米其林一星与绿星的当代植物精致料理餐厅，
 *   拒绝仿荤素肉，以 30,000+ 天然植物与山野菌菇开辟「第三种风味」，
 *   邀城市主流食客步入烛光油画秘境，并以日常小馆 Tertia Bistro 融入都市日常餐桌。
 * ============================================================================
 */

window.BRAND_BOOK_DATA_ZH = {
  // --------------------------------------------------------------------------
  // 00. 封面展签与主理人信息（提案主题、主理人姓名、学号）
  // --------------------------------------------------------------------------
  meta: {
    presentationModeDefault: true,
    courseLabel: "魏绵花 · 品牌主理人作品集与品牌全案 · 学号 0005927",
    reportTopic: "《第三种风味》：Tertia 植物精致料理品牌全案与社交媒体营销策略",
    studentName: "魏绵花",
    studentId: "0005927",
    roleTitle: "魏绵花 · 品牌主理人作品集与品牌全案 · 学号 0005927",
    brandNameEn: "Tertia",
    brandSubtitleEn: "米其林一星与绿星 · 当代植物精致料理",
    heroHeadline: "超越肉食与素食，\n探索第三种风味。",
    heroTitleZh:
      "一场步入古典油画的两小时出逃——让植物料理成为所有人的自然之选。",
    heroIntro:
      "我们不只为素食者而设。告别「模仿肉类」的旧路径，我们从三万余种可食用植物与山野菌菇中萃取深邃鲜香，让植物精致料理与法式小馆、意式餐桌及日式割烹并肩，成为城市夜幕下自然而然的晚宴选择。",
    quickStats: [
      { code: "I", label: "核心主张", value: "第三种风味" },
      { code: "II", label: "品牌定位", value: "米其林一星与绿星" },
      { code: "III", label: "现场演讲", value: "7 分钟提案 + 问答", presentationOnly: true }
    ],
    orbitBadges: [
      "第三种风味",
      "米其林一星",
      "拒绝仿荤素肉",
      "山野熟成菌菇",
      "步入油画晚宴",
      "96% 弹性食客",
      "绿星零浪费",
      "社媒自然破圈"
    ]
  },

  // --------------------------------------------------------------------------
  // 章节导航与 7 分钟演讲节奏提示
  // --------------------------------------------------------------------------
  chapters: [
    {
      id: "chapter-hero",
      code: "00",
      roman: "序章",
      title: "序章 · 步入油画之境",
      timeHint: "00:00 – 00:45"
    },
    {
      id: "chapter-dna",
      code: "01",
      roman: "第一幕",
      title: "第一幕 · 市场实证与第三种风味",
      timeHint: "00:45 – 02:05"
    },
    {
      id: "chapter-identity",
      code: "02",
      roman: "第二幕",
      title: "第二幕 · 品牌识别与社媒矩阵",
      timeHint: "02:05 – 03:15"
    },
    {
      id: "chapter-works",
      code: "03",
      roman: "第三幕",
      title: "第三幕 · 招牌菜品与破圈战役",
      timeHint: "03:15 – 04:35"
    },
    {
      id: "chapter-process",
      code: "04",
      roman: "第四幕",
      title: "第四幕 · 厨艺匠心与资源配置",
      timeHint: "04:35 – 05:45"
    },
    {
      id: "chapter-roadmap",
      code: "05",
      roman: "第五幕",
      title: "第五幕 · 增长蓝图与日常小馆",
      timeHint: "05:45 – 06:35"
    },
    {
      id: "chapter-finale",
      code: "06",
      roman: "终章",
      title: "终章 · 推门见晴空与文献溯源",
      timeHint: "06:35 – 07:00"
    }
  ],

  // --------------------------------------------------------------------------
  // 01. 第一幕：市场痛点、真实科学数据与目标客群画像
  // --------------------------------------------------------------------------
  dna: {
    eyebrow: "第一幕 · 市场实证数据、核心受众画像与品牌定位",
    headline: "跳出「仿荤素肉」的陷阱",
    subheadline:
      "绝大多数素食餐厅困于模仿肉类的口感。当我们停止复制牛排，转而发掘唯有植物方能缔造的本真风味，便能开启一片广袤的主流精致餐饮蓝海。",
    chaosStatement:
      "只要植物菜品仍在试图假装成肉，96% 的主流食客就只会视其为退而求其次的替代品——绝非周五夜晚心驰神往的美味。",
    floatingFragments: [
      {
        tag: "痛点 01 / 仿荤排斥",
        text: "过度加工的仿荤素肉，口感总像真肉的拙劣替身，难以赢得挑剔食客",
        x: -27,
        y: -19,
        rot: -8
      },
      {
        tag: "痛点 02 / 冰冷沙拉",
        text: "清淡冷沙拉缺少炭火温度、丰腴质感与晚宴应有的仪式厚重感",
        x: 26,
        y: -18,
        rot: 7
      },
      {
        tag: "痛点 03 / 道德说教",
        text: "居高临下的环保口号让日常食肉者倍感审判，反而筑起心理防线",
        x: -29,
        y: 15,
        rot: 6
      },
      {
        tag: "数据 04 / 青年去标签",
        text: "61.7% 青年拒绝自贴「纯素」标签，但 48% 每周主动选择无肉餐（Opeepl, 2026）",
        x: 25,
        y: 17,
        rot: -6
      },
      {
        tag: "数据 05 / 高消费主力",
        text: "96% 的植物基买家同时吃肉，且家庭食品消费额高出均值 20%（GFI, 2025）",
        x: -4,
        y: -23,
        rot: -4
      },
      {
        tag: "破局 06 / 原创风味库",
        text: "三万余种天然植物与野菌蕴藏着肉类永远无法复刻的馥郁鲜香",
        x: 5,
        y: 23,
        rot: 5
      }
    ],
    structuredCard: {
      catalogueNo: "核心品牌定位 · TERTIA 档案 NO. 01",
      monogram: "T",
      statement:
        "我们从不模仿肉类。相反，我们以炭烤、熟成与自然发酵唤醒原生植物与山野菌菇，缔造「第三种风味」——一个独立于肉食与传统素食之外的全新美食维度。",
      pillars: [
        {
          code: "01",
          key: "风味主张 · 第三种风味",
          val: "从熟成菌菇、炙烤根茎与草本香料中释放烟熏、坚果与深邃鲜味，呈现肉类料理无法企及的风味层次。"
        },
        {
          code: "02",
          key: "空间与仪式 · 步入油画",
          val: "以烛光森境厅堂、手拉陶艺器皿与舒缓上菜节奏，将一顿晚餐雕琢为逃离都市喧嚣的两小时油画秘境。"
        },
        {
          code: "03",
          key: "主流受众 · 拥抱 96% 弹性食客",
          val: "不止步于 4% 纯素小众，而是面向渴望新鲜晚宴体验的 96% 都市食客，与法餐、牛排馆和日料同席竞艳。"
        },
        {
          code: "04",
          key: "米其林双星背书 · 一星与绿星",
          val: "将米其林一星的原创风味高度与绿星零浪费后厨匠艺合二为一，构筑历久弥新的行业权威。"
        }
      ]
    },
    analyticsTabs: [
      {
        tabName: "01 / 权威科学与市场实证",
        title: "为何植物精致料理蕴藏巨大主流潜力",
        subtitle:
          "源自牛津大学（Science / Nature Food）、《柳叶刀》、GFI（2025）与 Opeepl（2026）的实证研究",
        items: [
          {
            label: "单餐碳排放较传统高肉饮食锐减",
            en: "牛津大学 55,504 人大样本实证",
            score: 75,
            note: "温室气体排放降低 75%，生物多样性损耗减少 66%，用水量节省 54%（Scarborough et al., 2023）"
          },
          {
            label: "同时食用肉类的植物基主流买家",
            en: "高消费力弹性饮食人群",
            score: 96,
            note: "96% 购买植物基食品的家庭并非严格素食者，且整体食品消费额高出 20%（GFI, 2025）"
          },
          {
            label: "畜牧业占据全球农业用地比例",
            en: "重塑风味供给结构的巨大空间",
            score: 83,
            note: "畜牧业耗费全球 83% 农地，却仅提供 18% 的膳食热量（Poore & Nemecek, 2018）"
          },
          {
            label: "每周主动选择无肉餐的年轻食客",
            en: "去标签化的日常选择",
            score: 48,
            note: "61.7% 年轻人排斥严苛饮食标签，却有近半数每周乐于享用无肉餐食（Opeepl, 2026）"
          },
          {
            label: "降低早发心血管与代谢健康风险",
            en: "丰盛晚宴后的轻盈体感",
            score: 22,
            note: "以天然植物为核心的膳食有益心血管健康，餐后身体舒展轻盈而不觉沉重（Willett et al., 2019）"
          }
        ]
      },
      {
        tabName: "02 / 核心目标客群画像",
        title: "我们为谁而烹：三大清晰客群结构",
        subtitle:
          "社媒核心破圈策略：优先触达热爱美食与审美体验的都市主流人群，而非局限于纯素圈层",
        items: [
          {
            label: "客群 A · 都市美食与艺术探索者（22–35 岁）",
            en: "贡献 55% 目标营收 · 核心破圈主力",
            score: 55,
            note: "厌倦千篇一律的牛排馆、意餐或日料约会模板，被烛光油画氛围与前所未见的植物鲜味深深吸引"
          },
          {
            label: "客群 B · 追求餐后轻盈的都市精英（26–42 岁）",
            en: "贡献 30% 目标营收 · 高复购常客",
            score: 30,
            note: "下班后渴望一顿温热丰腴的精致晚宴，同时告别厚重肉餐带来的肠胃负担与疲惫感"
          },
          {
            label: "客群 C · 美食评论家与先锋风味意见领袖",
            en: "贡献 15% 目标营收 · 口碑传播引擎",
            score: 15,
            note: "排斥工业仿荤素肉，推崇纯粹原创的后厨研发，是餐饮媒体与社交圈层极具公信力的发声者"
          }
        ]
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 02. 第二幕：品牌视觉规范、零说教语调与社媒渠道生态
  // --------------------------------------------------------------------------
  identity: {
    eyebrow: "第二幕 · 视觉识别系统、品牌语调与社媒渠道生态",
    headline: "品牌美学与社媒声腔",
    subheadline:
      "从餐厅光影、棉纸菜单到每一支十五秒短视频，我们恪守一条准则：点燃纯粹的食欲与惊艳，绝不居高临下地教人如何饮食。",
    guidelines: {
      palettes: [
        {
          code: "SW-01",
          name: "松露夜幕绿",
          hex: "#081F1B",
          usage: "晚宴厅堂墙面与菜单封面 · 隔绝都市霓虹，营建沉静幽微的入画序幕",
          textDark: false
        },
        {
          code: "SW-02",
          name: "暖杏烛光粉",
          hex: "#EED5C5",
          usage: "果味康普茶光晕与摇曳烛影 · 为餐桌布置与社媒定格注入温润人情味",
          textDark: true
        },
        {
          code: "SW-03",
          name: "深林苔藓绿",
          hex: "#354F36",
          usage: "山野草本与粗陶釉面 · 呼应三万余种原生植物的本真烹调哲学",
          textDark: false
        },
        {
          code: "SW-04",
          name: "炙烤鎏金铜",
          hex: "#C8A46B",
          usage: "炭火焦糖边缘与黄铜餐具 · 运用于火漆封印、门牌标识与淋汁铜勺",
          textDark: true
        },
        {
          code: "SW-05",
          name: "典藏棉麻纸",
          hex: "#F3EEE4",
          usage: "手工棉纸品鉴单与席位卡 · 在温暖烛火下呈现可触碰的博物馆质感",
          textDark: true
        }
      ],
      typography: [
        {
          role: "典藏衬线体 · 菜单标题与空间导视",
          family: "Cormorant Garamond / 思源宋体",
          sample: "第三种风味 —— 步入油画之境的植物晚宴",
          desc: "高对比古典衬线与端庄宋体相得益彰，赋予每一道菜品标题如艺术展图录般的隽永气韵。"
        },
        {
          role: "现代无衬线 · 菜品叙事与社媒文案",
          family: "Plus Jakarta Sans / 苹方 · 思源黑体",
          sample: "清透克制的正文排版，让 72 小时菌菇熟成与应季农场溯源一目了然。",
          desc: "广泛用于品鉴笔记、菜单内页与社媒长文，确保深厚后厨工艺在阅读间轻盈易懂。"
        },
        {
          role: "等宽数据体 · 发酵批次与碳足迹铭文",
          family: "JetBrains Mono",
          sample: "第 04 道  |  72 小时熟成舞茸  |  0.85 KG CO2E",
          desc: "专用于发酵酒窖标签、熟成时数与零浪费碳排标注，以精密刻度见证真实匠艺。"
        }
      ],
      voice: [
        {
          index: "I",
          dimension: "以食欲先行，绝不制造愧疚",
          doText: "用微距镜头呈现炭烤酥脆舞茸与黄铜勺滴落的温热黑松露汁，让资深肉食者也垂涎欲滴。",
          dontText: "指责食客吃肉，或堆砌说教式的环保口号，让潜在客人产生被审判的抵触情绪。"
        },
        {
          index: "II",
          dimension: "礼赞原生植物，抹去仿荤词汇",
          doText: "直呼食材本名与工艺灵魂，例如「炭烤熟成舞茸」或「藏红花脆嫩洋蓟清汤」。",
          dontText: "使用「纯素牛排」「植物培根」「吃起来像牛肉」等把植物放在次等位置的表述。"
        },
        {
          index: "III",
          dimension: "兜售两小时出逃，而非严苛食谱",
          doText: "将晚宴定位为「周五夜晚步入温暖古典油画」，与顶级法餐、日料平等对话。",
          dontText: "将餐厅贴上「素食者专属」的窄化标签，白白拒 96% 充满好奇的主流食客于门外。"
        }
      ]
    },
    bubbleTitle: "社交媒体渠道矩阵与转化角色拆解",
    bubbleSubtitle:
      "移动指针拨动渠道物理引力场，点击任意气泡查看从公域破圈种草到订座转化的完整职责。",
    bubbles: [
      {
        id: "b1",
        name: "IG Reels",
        weight: 95,
        category: "15 秒风味 ASMR",
        color: "#F3EEE4",
        dark: true,
        desc: "公域破圈引擎：15 秒烛光微距短片，定格餐刀切开焦脆舞茸的酥响与浓郁淋汁。零素食标签，纯以食欲打动人心，目标收藏率 ≥8.5%。"
      },
      {
        id: "b2",
        name: "小红书 / 生活方式",
        weight: 92,
        category: "约会决策种草",
        color: "#102822",
        dark: false,
        desc: "周末晚宴决策中枢：围绕 #在油画里吃晚餐 产出质感图文与真实食评，沉淀「带无肉不欢的伴侣来吃，每道菜都惊艳」的高转化口碑。"
      },
      {
        id: "b3",
        name: "米其林与美食公关",
        weight: 88,
        category: "权威风味背书",
        color: "#D9C3A3",
        dark: true,
        desc: "品牌公信力基石：携手权威餐饮刊物专访主厨团队，深度拆解「第三种风味」如何同时折服米其林一星与绿星评审。"
      },
      {
        id: "b4",
        name: "地图搜索与订座",
        weight: 86,
        category: "高意向订座承接",
        color: "#36523B",
        dark: false,
        desc: "精准搜索截流：重点布局「纪念日晚餐」「创意精致料理」「烛光品鉴菜单」等高意向关键词，而非仅局限于「素食餐厅」。"
      },
      {
        id: "b5",
        name: "YouTube 纪录短片",
        weight: 81,
        category: "后厨溯源故事",
        color: "#223C42",
        dark: false,
        desc: "3 分钟电影质感短片，深入高山菌菇种植者与 72 小时风味熟成实验室，为八道式品鉴菜单积淀深厚文化溢价。"
      },
      {
        id: "b6",
        name: "Threads 互动",
        weight: 78,
        category: "主厨研发随笔",
        color: "#E9DDD0",
        dark: true,
        desc: "鲜活的测试厨房日常——如「第 19 批炭烤梨皮康普茶终于调出清雅烟熏尾韵」——以真实口吻引发食客自发对谈。"
      },
      {
        id: "b7",
        name: "美术馆跨界沙龙",
        weight: 73,
        category: "艺术圈层联动",
        color: "#C8D6CE",
        dark: true,
        desc: "联合当代美术馆与植物香氛工坊举办闭馆后味觉沙龙，将高净值艺术爱好者自然引入 Tertia 的餐桌世界。"
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 03. 第三幕：四道古典油画光影招牌菜与破圈战役拆解
  // --------------------------------------------------------------------------
  works: {
    eyebrow: "第三幕 · 招牌菜品、社媒破圈战役与全球米其林对标",
    headline: "招牌菜品、战役与行业对标",
    subheadline:
      "四幅在温暖油画光影下实拍的代表图版——展现原生植物风味如何驱动社媒破圈，并精准填补市场空白。",
    categories: ["全部典藏", "招牌菜品", "破圈战役", "行业对标"],
    items: [
      {
        id: "w1",
        plateNo: "图版 I",
        category: "招牌菜品",
        year: "米其林一星代表作",
        tag: "第三种风味核心主菜",
        image: "assets/work-1.jpg",
        title: "备长炭炙烤熟成舞茸 · 黑松露黑蒜浓汁",
        subtitle: "拒绝仿荤素肉——经 72 小时干式熟成的山野舞茸，炭火直烤外酥内嫩",
        metrics: "盲测获 94% 肉食者盛赞  |  15 秒短片自然播放 62 万次",
        summary:
          "高山鲜采舞茸经 72 小时风味熟成浓缩深邃鲜味，以备长炭炙烤至花瓣边缘焦香微脆，席间现淋温热黑蒜松露琥珀浓汁。",
        details: [
          "为何完胜仿荤素肉：不靠挤压大豆蛋白模拟牛肉纤维，而是彻底释放真实菌菇经炭烤后独有的酥脆肌理、丰沛汁水与松林烟熏气息。",
          "社媒爆款视觉钩子：15 秒微距镜头捕捉黄铜勺将温热琥珀浓汁缓淋于滋滋作响的舞茸花瓣之上，全程零「素食」标签即斩获 62 万自然播放。",
          "米其林级风味证明：向挑剔食评人与主流食客证明，纯粹原生植物匠艺同样足以担纲精致晚宴的灵魂主菜。"
        ]
      },
      {
        id: "w2",
        plateNo: "图版 II",
        category: "破圈战役",
        year: "旗舰社媒战役",
        tag: "周五约会夜破圈企划",
        image: "assets/work-2.jpg",
        title: "慢烤红菜头玫瑰 · #在油画里吃晚餐",
        subtitle: "重塑周五晚宴灵感，化寻常晚餐为烛光摇曳的油画入梦之旅",
        metrics: "76% 首访食客为非素食者  |  笔记平均收藏率 9.4%",
        summary:
          "慢烤红宝石与黄金甜菜薄片手工卷折如玫瑰绽放，佐烘烤榛果绵密浓霜，领衔 #在油画里吃晚餐 战役，为都市情侣提供法餐与牛排之外的浪漫新选项。",
        details: [
          "击碎「素食等于冷沙拉」刻板印象：多数约会食客因担心冰冷寡淡而避开素食餐厅；温热焦香的根茎花瓣配醇厚榛果酱，兼具暖意与高级浪漫。",
          "跨圈层达人共创：80% 受邀品鉴官为法餐评论人、建筑摄影师与生活方式情侣账号，而非垂直素食博主，实现真正意义的破圈种草。",
          "量化增长实效：首季周末席位提前 21 天全部订满，主动提及「无肉不欢的朋友每道都赞不绝口」的自然好评暴增 4.2 倍。"
        ]
      },
      {
        id: "w3",
        plateNo: "图版 III",
        category: "行业对标",
        year: "全球标杆对标",
        tag: "国际米其林战略对标",
        image: "assets/work-3.jpg",
        title: "金黄脆嫩洋蓟配藏红花澄清汤 · 市场对标",
        subtitle: "对标 2025 英国首家米其林一星植物餐厅 Plates London 与传统竞品",
        metrics: "深度对标 3 家米其林标杆  |  约会晚宴预订拉动 2.3 倍",
        summary:
          "香煎嫩洋蓟心浸润于流光溢彩的藏红花热清汤之中，以此锚定行业战略对标——阐明 Tertia 如何超越仿荤馆与轻食沙拉，并承续全球先锋脉络。",
        details: [
          "全球米其林标杆启示：借鉴 2025 年荣膺英国首家米其林一星的植物餐厅 Plates London——将「极致美味」置于饮食标签之上，我们更进一步融汇油画级烛光款待美学。",
          "清晰市场空白带：传统素菜馆执着仿荤，轻食沙拉缺乏晚宴仪式；Tertia 独占「古典油画氛围 × 原创第三种风味」黄金生态位。",
          "全链路感官仪式：从社媒上的古典油画质感短片，到推开雕花胡桃木门、手触粗陶餐盘与席间注汤，每一帧都在入口前点燃期待。"
        ]
      },
      {
        id: "w4",
        plateNo: "图版 IV",
        category: "招牌菜品",
        year: "米其林绿星匠艺",
        tag: "零浪费全植物餐酒搭配",
        image: "assets/work-4.jpg",
        title: "焦糖烤无花果梨挞 · 果皮发酵康普茶配饮",
        subtitle: "将后厨鲜果余料升华为水晶杯里的琥珀佳酿，印证米其林绿星实力",
        metrics: "全株食材利用率 98.5%  |  餐饮配饮加购率提升 41%",
        summary:
          "焦糖酥烤香梨薄片、蜜渍新鲜无花果与香草燕麦凝脂，佐以削余梨皮与浆果渣二次发酵而成的气泡宝石康普茶，让美味与零浪费浑然天成。",
        details: [
          "可持续与高毛利双赢：后厨果皮边料摇身一变成为高毛利招牌无酒精配饮，拉动客单价提升 32%，同时铸就米其林绿星硬核背书。",
          "微醺之外的新一代举杯文化：都市年轻职场人钟爱无宿醉负担的高级水晶杯祝酒仪式，成为餐桌上分享率最高的定格瞬间。",
          "可核验的低碳足迹：整套八道式晚宴加配饮仅产生 0.85 kg CO2e，不足传统牛排晚宴碳排放的五分之一（Poore & Nemecek, 2018）。"
        ]
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 04. 第四幕：三大品牌支柱（3D 黄铜雕塑）与三阶段资源配置
  // --------------------------------------------------------------------------
  process: {
    eyebrow: "第四幕 · 品牌哲学、沉浸体验与资源配置方案",
    headline: "哲学、匠艺与资源配置",
    subheadline:
      "三大品牌支柱串联后厨风味研发、烛光空间美学与社媒口碑飞轮，并辅以清晰的三阶段落地工作流与预算配比。",
    morphStages: [
      {
        code: "支柱 01  /  风味研发匠艺",
        title: "第三种风味：停止模仿肉类，唤醒原生植物深度",
        shapeLabel: "天球星盘 · 第三种风味",
        description:
          "人类餐桌常食的畜禽寥寥无几，大自然却孕育了三万余种可食用植物与山野菌菇。我们不问「如何做出像牛排的素肉」，而是以炙烤、熟成与发酵雕琢肉类无法企及的鲜醇纵深。",
        metric: "零仿荤素肉  |  30,000+ 天然可食植物"
      },
      {
        code: "支柱 02  /  空间与餐桌仪式",
        title: "步入油画之境：光影、器皿与节奏构筑都市庇护所",
        shapeLabel: "光学棱镜 · 烛光秘境",
        description:
          "为让晚宴成为暂别尘嚣的两小时精神出逃，我们将松露暗绿墙面、暖杏摇曳烛火、温润胡桃木桌与定制手拉陶器融为一体，使每一次入席都宛若步入古典画布。",
        metric: "烛光油画厅堂  |  手工陶器与晚宴节奏"
      },
      {
        code: "支柱 03  /  社媒增长飞轮",
        title: "以好奇代替说教：让肉食爱好者成为忠实常客",
        shapeLabel: "谐波扭结 · 口碑飞轮",
        description:
          "极具食欲的微距短片吸引非素食者踏入木门；「第三种风味」颠覆其味觉预期；餐后丰足却轻盈舒畅的体感促使其携友复访，驱动持久的自发口碑裂变。",
        metric: "70%+ 非素食食客  |  自发口碑复购"
      }
    ],
    workflowTitle: "三阶段落地工作流与核心资源预算分配",
    workflowSteps: [
      {
        step: "一、后厨风味研发与农场直采",
        en: "研发与农场溯源",
        ratio: "30%",
        image: "assets/work-3.jpg",
        note: "核心资源：发酵与熟成测试厨房、合作有机高山农场及消费洞察调研。打磨 72 小时菌菇熟成工艺、零浪费果饮配搭与应季八道式菜单。",
        quote: "「以实证科学洞察市场缝隙，再用第一口温热浓汁彻底融化旧日偏见。」"
      },
      {
        step: "二、油画空间、视觉识别与影像",
        en: "空间、视觉与短片",
        ratio: "45%",
        image: "assets/work-1.jpg",
        note: "核心资源：空间灯光设计师、手作陶艺家、艺术指导与美食微距摄制团队。打造烛光厅堂、手工棉纸菜单、专属器皿及油画光影短视频资产。",
        quote: "「从社媒刷到的第一帧烛光短片，到亲手推开胡桃木门，处处皆如入画。」"
      },
      {
        step: "三、盲测品鉴与社媒增长运营",
        en: "品鉴与社媒 KPI",
        ratio: "25%",
        image: "assets/work-2.jpg",
        note: "核心资源：媒体盲测品鉴席、Instagram / 小红书精准种草预算及订座归因分析。持续追踪笔记收藏率、非素食首访占比与 90 天复购率。",
        quote: "「最高明的营销从不劝人吃素，而是让食肉者惊叹发帖：等等，这竟然全是植物？」"
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 05. 第五幕：三阶段增长蓝图与 SMART KPI（米其林旗舰 -> Tertia Bistro）
  // --------------------------------------------------------------------------
  roadmap: {
    eyebrow: "第五幕 · 三阶段增长路线图、SMART 目标与日常小馆延展",
    headline: "从米其林殿堂走向日常餐桌",
    subheadline:
      "先以米其林一星与绿星旗舰店树立植物料理的风味天花板，再通过轻松亲切的城市邻里小馆「Tertia Bistro」，让第三种风味融入每周日常。",
    phases: [
      {
        index: "第一阶段",
        horizon: "第 0–6 个月 · 旗舰破圈",
        title: "盲测引爆声量与周五约会夜破圈",
        goal: "以难以抗拒的真实食欲，彻底扭转主流城市食客对植物料理「仿荤或冷沙拉」的刻板印象。",
        actions: [
          "揭幕烛光旗舰餐厅，在 Instagram 与小红书围绕 #在油画里吃晚餐 发布 12 支微距美食短片",
          "举办 4 场主厨盲测晚宴，确保 80% 受邀嘉宾为主流美食评论人、情侣及艺术意见领袖",
          "SMART 目标：斩获 60 万+ 自然播放、平均笔记收藏率 ≥8.5%、周末上座率达到 92%"
        ]
      },
      {
        index: "第二阶段",
        horizon: "第 6–18 个月 · 权威确立",
        title: "摘得米其林一星与绿星双重荣誉",
        goal: "将「第三种风味」确立为备受尊崇的独立精致餐饮品类，同时稳固以非素食者为主体的客群结构。",
        actions: [
          "推出四季流转品鉴菜单与零浪费果味康普茶餐配，冲击米其林一星与绿星双料殊荣",
          "上线 3 分钟高山农场至餐桌 YouTube 纪录短片，并携手美术馆共创「可食用的油画」沙龙",
          "SMART 目标：非素食食客占比稳定 ≥70%、90 天复购预订达 38%、品牌主动搜索量增长 250%"
        ]
      },
      {
        index: "第三阶段",
        horizon: "第 2–3 年 · 日常普惠",
        title: "开设邻里小馆「Tertia Bistro」融入日常",
        goal: "保持旗舰店的艺术标杆高度，同时让第三种风味化作工作日与周末随手可得的温暖餐桌选择。",
        actions: [
          "在城市核心街区开设休闲副牌「Tertia Bistro」，以亲切小馆价位供应温热植物小盘菜与自然发酵饮品",
          "推出瓶装熟成舞茸黑松露风味酱与起泡烤梨康普茶零售线，将 Tertia 美味延伸至家庭餐桌",
          "SMART 愿景：Tertia Bistro 实现日均 3.2+ 翻台率，让「今晚吃第三种风味」如法餐、意餐、日料般自然"
        ]
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 06. 终章：推开胡桃木书房门见晴空 + 严格 APA 第七版参考文献
  // --------------------------------------------------------------------------
  finale: {
    cardTitle: "Tertia — 第三种风味",
    doorEyebrow: "终章 · 推开胡桃木双扇门，步出油画之境",
    doorQuote: "「步入一幅油画享用晚宴；带着满身轻盈与焕新重返人间。」",
    doorSubquote: "继续滚动 · 推开双门，感受植物精致盛宴落幕后的清澈与舒展",
    showcaseTitle: "感谢聆听 · 敬请指教（Q&A）",
    showcaseSubtitle:
      "欢迎就「第三种风味」品牌定位、牛津与 GFI 实证洞察、沉浸式空间设计或社媒落地策略展开深入交流。",
    contacts: [
      { label: "席位预订", value: "tertia.com/book", href: "#chapter-hero" },
      { label: "官方社媒", value: "@tertia.dining", href: "#chapter-identity" },
      { label: "主理人邮箱", value: "mianhua.wei@tertia.com", href: "mailto:mianhua.wei@tertia.com" }
    ],
    apaNote:
      "以下全部文献严格遵循 APA 第七版学术规范（含悬挂缩进、期刊与卷号斜体及 20 位以上作者省略规则），保留英文原刊题录以确保学术引用精准可查：",
    apaReferences: [
      {
        authors: "Ferrier, M.",
        year: "2025, February 14",
        titleHtml:
          "“Butter is a perception”: Inside the UK’s first plant-based Michelin-starred restaurant.",
        sourceHtml: "<em>The Guardian</em>.",
        url: "https://www.theguardian.com/food/2025/feb/14/butter-is-a-perception-inside-the-uks-first-plant-based-michelin-starred-restaurant"
      },
      {
        authors: "Grand View Research.",
        year: "2026",
        titleHtml:
          "<em>Vegan food market size, share &amp; trends analysis report by product, by distribution channel, by region, and segment forecasts, 2026–2033</em>.",
        sourceHtml: "Grand View Research.",
        url: "https://www.grandviewresearch.com/industry-analysis/vegan-food-market"
      },
      {
        authors: "Opeepl.",
        year: "2026",
        titleHtml:
          "<em>The rise of plant-based consumers in 2026: Youth Pulse Wave 5 insights on label-free flexitarian habits</em>.",
        sourceHtml: "Opeepl Consumer Insights.",
        url: "https://www.opeepl.com/blog/the-rise-of-plant-based-consumers-in-2025"
      },
      {
        authors: "Poore, J., & Nemecek, T.",
        year: "2018",
        titleHtml: "Reducing food’s environmental impacts through producers and consumers.",
        sourceHtml: "<em>Science</em>, <em>360</em>(6392), 987–992.",
        url: "https://doi.org/10.1126/science.aaq0216"
      },
      {
        authors:
          "Scarborough, P., Clark, M., Cobiac, L., Papier, K., Knuppel, A., Lynch, J., Harrington, R., Key, T., & Springmann, M.",
        year: "2023",
        titleHtml:
          "Vegans, vegetarians, fish-eaters and meat-eaters in the UK show discrepant environmental impacts.",
        sourceHtml: "<em>Nature Food</em>, <em>4</em>(7), 565–574.",
        url: "https://doi.org/10.1038/s43016-023-00795-w"
      },
      {
        authors: "The Good Food Institute.",
        year: "2025",
        titleHtml:
          "<em>Plant-based retail market overview: Purchase dynamics and flexitarian household expenditure</em>.",
        sourceHtml: "The Good Food Institute.",
        url: "https://gfi.org/marketresearch/"
      },
      {
        authors:
          "Willett, W., Rockström, J., Loken, B., Springmann, M., Lang, T., Vermeulen, S., Garnett, T., Tilman, D., DeClerck, F., Wood, A., Jonell, M., Clark, M., Gordon, L. J., Fanzo, J., Hawkes, C., Zurayk, R., Rivera, J. A., De Vries, W., Majele Sibanda, L., ... Murray, C. J. L.",
        year: "2019",
        titleHtml:
          "Food in the Anthropocene: The EAT–<em>Lancet</em> Commission on healthy diets from sustainable food systems.",
        sourceHtml: "<em>The Lancet</em>, <em>393</em>(10170), 447–492.",
        url: "https://doi.org/10.1016/S0140-6736(18)31788-4"
      }
    ]
  },

  // --------------------------------------------------------------------------
  // 07. 100% 全中文界面控件与弹窗字典
  // --------------------------------------------------------------------------
  ui: {
    htmlLang: "zh-CN",
    pageTitle: "Tertia · 第三种风味 — 魏绵花 · 品牌主理人作品集与品牌全案",
    metaDescription:
      "Tertia — 超越肉食与素食，探索第三种风味。魏绵花品牌主理人作品集、米其林植物料理品牌全案与 AI 社媒营销实验室。",
    nav: {
      founderTag: "魏绵花 · 品牌主理人作品集 · 学号 0005927",
      ariaLabel: "章节导航",
      railAriaLabel: "左侧章节星轨导航",
      links: [
        { roman: "I.", label: "洞察" },
        { roman: "II.", label: "视觉" },
        { roman: "III.", label: "菜品" },
        { roman: "IV.", label: "匠艺" },
        { roman: "V.", label: "蓝图" },
        { roman: "VI.", label: "溯源" }
      ],
      langSwitcherAria: "切换语言",
      aiLabFull: "AI 营销实验室 →",
      aiLabShort: "AI 实验室 →",
      aiLabTitle: "进入 Tertia Muse — 实时 AI 社媒聆听与营销策略实验室",
      modeReportFull: "报告模式",
      modeReportShort: "报告",
      modeBrandFull: "纯净品牌",
      modeBrandShort: "品牌",
      modeToggleTitle: "在「报告模式」（含封面信息与 7 分钟演讲节奏提示）与「纯净品牌」视图之间切换",
      guideFull: "演讲提要",
      guideShort: "提要",
      guideTitle: "查看品牌提案结构与演讲提要"
    },
    snap: {
      dockAria: "自动定格翻页开关",
      title: "开启：每个场景平滑自动定格。关闭：未浏览场景首次到达自动定格，已阅场景自由滚动（快捷键：S）",
      label: "自动定格",
      on: "开启",
      off: "关闭",
      sceneFmt: "场景 {i} / {t}",
      firstVisitFmt: "初访定格 · {i}/{t}",
      freeScroll: "自由浏览",
      freeSeenFmt: "自由浏览 · 已阅 {v}/{t}"
    },
    hud: {
      ariaLabel: "章节与进度导航",
      prevTitle: "上一章节 (←)",
      prevAria: "上一章节",
      nextTitle: "下一章节 (→)",
      nextAria: "下一章节"
    },
    hero: {
      citationStandard: "学术引用规范 · APA 第七版",
      topicLabel: "提案主题",
      presenterLabel: "主理人 / 演讲人",
      studentIdLabel: "学号",
      ctaPrimary: "步入油画之境",
      ctaSecondary: "匠艺哲学与资源配置",
      orbAria: "交互式 3D 第三种风味理念星体",
      orbHint: "拖拽旋转星体  /  向下滚动步入油画之境"
    },
    dna: {
      actRoman: "第一幕",
      convKicker: "市场洞察 · 向下滚动聚合行业痛点与实证数据",
      positioningTag: "第三种风味 · 核心品牌定位",
      highlightPeakBtn: "高亮核心峰值指标",
      vortexKicker: "场景转场 · 潜入森境厨房",
      vortexHeading: "潜入森境厨房",
      vortexSubHint: "继续滚动 · 穿过柔焦光圈步入风味秘境",
      clarityEyebrow: "第二幕 · 品牌识别与社媒矩阵",
      clarityHeading: "第三种风味，由此苏醒。"
    },
    identity: {
      actRoman: "第二幕",
      tabs: {
        palettes: "I · 品牌色彩体系",
        typography: "II · 菜单与社媒字体",
        voice: "III · 品牌语调准则"
      },
      paletteHint: "点击下方任意品牌色卡，即可复制对应 HEX 色值：",
      copyPrompt: "点击色卡复制色值",
      copiedFmt: "已复制 · {name} ({hex})",
      voiceDoLabel: "倡导 · 我们如何表达",
      voiceDontLabel: "忌讳 · 我们绝不触碰",
      bubbleEyebrow: "社交媒体渠道生态矩阵",
      bubbleArenaAria: "交互式社交媒体渠道气泡引力场",
      inspectorIndexLabel: "权重指数",
      liquidEyebrow: "潜入第三幕 · 风味典藏图鉴",
      liquidHeading: "招牌菜品、战役与行业对标"
    },
    works: {
      actRoman: "第三幕",
      inspectLink: "查看完整策展剖析 →",
      viewDetailsAria: "查看详情：",
      astralEyebrow: "步入第四幕 · 厨艺研发与空间美学",
      astralHeading: "从风味本源到餐桌秘境"
    },
    process: {
      actRoman: "第四幕",
      sculptureAria: "随三大品牌支柱动态演变的 3D 线框雕塑",
      workflowEyebrow: "落地工作流与核心资源配置"
    },
    roadmap: {
      actRoman: "第五幕",
      compassAria: "交互式天球星盘罗盘 · 移动指针引导磁针方向，点击触发 360 度校准旋转",
      compassTitle: "移动光标引导星盘磁针 · 点击重新校准",
      compassPrefix: "星盘方位",
      compassCardinals: { N: "北", E: "东", S: "南", W: "西" },
      compassDirs: { N: "北", NE: "东北", E: "东", SE: "东南", S: "南", SW: "西南", W: "西", NW: "西北" }
    },
    finale: {
      skyEyebrow: "终章 · 推门见晴空",
      callingCardKicker: "品牌主理人作品集与全案展示 · 席位预订与提案联络",
      labCtaTitle: "AI 营销实验室",
      labCtaTag: "Tertia Muse 实时洞察中枢 →",
      labNote: "多源社媒自动聆听 · 策略确权闸门 · 多平台原生文案生成",
      apaKicker: "参考文献 · 权威科学、市场与行业实证溯源",
      apaHeading: "参考文献（APA 第七版规范）",
      apaBadge: "APA 第七版 · 悬挂缩进",
      footerCopy:
        "魏绵花 · 品牌主理人作品集与品牌全案 · 学号 0005927  |  TERTIA 2026 典藏版  |  APA 第七版规范",
      footerLabLink: "AI 营销实验室 →",
      footerBackTop: "返回顶部 ↑"
    },
    modals: {
      closeBtn: "关闭 [ESC]",
      closeWorkAria: "关闭详情",
      closeGuideAria: "关闭演讲提要",
      workNotesHeading: "核心营销策略与后厨匠艺笔记",
      guideKicker: "提案叙事结构 · 品牌全案与社媒营销总纲",
      guideTitle: "本品牌全案提案的叙事架构",
      guideSummaryHtml:
        "<strong>Tertia</strong> 是一份兼具深度与诗意的<strong>品牌全案与社交媒体营销提案</strong>——将<strong>权威科学与市场实证</strong>融入原创的<strong>米其林植物精致料理品牌</strong>：",
      guideStepsHtml: [
        "<strong>市场洞察与受众画像（第一幕）：</strong>将牛津大学、《柳叶刀》、GFI 与 Opeepl 真实研究数据与三大清晰客群串联，精准面向 96% 都市弹性食客，而非局限于严格纯素人群。",
        "<strong>品牌识别、招牌菜品与对标（第二至三幕）：</strong>系统构建色彩体系、菜单字体、零说教品牌语调、社媒渠道角色、四道「第三种风味」招牌图版，以及对标英国米其林一星 <em>Plates London</em> 的市场蓝海分析。",
        "<strong>沉浸体验、预算分配与增长蓝图（第四至六幕）：</strong>涵括厨艺研发与烛光空间匠艺、三阶段资源配比（30% / 45% / 25%）、从米其林旗舰店到日常邻里小馆 <code>Tertia Bistro</code> 的 SMART 指标，以及严格 APA 第七版文献溯源。"
      ]
    }
  }
};
