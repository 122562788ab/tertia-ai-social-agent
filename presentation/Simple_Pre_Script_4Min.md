# Tertia Muse — Ultra-Simple 3.5–4.0 Min Presentation Script (极简口语版文字稿)

> **目标时长 / Timing**：约 **3 分 40 秒**（英文仅 ~500 词，语速轻松自然，含 30 秒切看板实机点击），留足 **1 分钟以上** 给课堂讨论。
> **用词标准 / Style**：最简单的日常英语 + 最短的句子，零学术生僻词，脱稿好念好记，逐页对应 8 页 Slides（按 `L` 键可随时切换 PPT 中英文）。

---

## Slide 1 · 开场（0:00 – 0:15 · 15s）

**English**
Hi everyone! I'm Mianhua Wei, student ID 0005927.
Today I'll share how I built an AI marketing agent for my midterm brand, **Tertia** — a plant-based fine dining restaurant.
I'll share four simple things: our data, how we checked it, how we use it, and what I learned.

**中文**
大家好！我是魏绵华，学号 0005927。
今天分享我为期中植物餐饮品牌 **Tertia** 做的 AI 营销 Agent。
我聊四件简单的事：收了什么数据、怎么核对、怎么用、以及收获。

---

## Slide 2 · 为什么不用普通 AI？（0:15 – 0:35 · 20s）

**English**
Why not just ask a normal AI to write our posts?
When we tried, it kept saying "#vegan", "fake meat", and "save the planet".
But **96%** of plant-based buyers also eat meat, and over **61%** of young people dislike food labels.
So normal AI pushes away real diners.
That's why we built a 4-step loop: collect real posts, check the AI, make better content, and learn.

**中文**
为什么不直接让普通 AI 写文案？
它张口就是 `#vegan`、假肉、拯救地球。
但 **96%** 买植物料理的人也吃肉，超 **61%** 年轻人不喜欢饮食标签，普通 AI 反而劝退客人。
所以我们做了四步闭环：收集原帖、核对 AI、生成内容、总结反思。

---

## Slide 3 · 收集了什么数据？（0:35 – 1:05 · 30s）

**English**
First, the data.
We grew our dataset from 90 posts to **1,849 public posts** across all of 2026, from Lemmy, Hacker News, Mastodon, and food news. All usernames are hidden for privacy.
Here was a big find: Hacker News and Lemmy had **5 times** more useful food talk than Mastodon.
By focusing on better sites, we got **882** useful dining posts.
What do people dislike most?
First, fake meat — **28.6%**.
Second, high price — **15.1%**.

**中文**
先看数据。
我们把样本从 90 条扩到了 2026 全年 **1,849 条**公开帖子（来自 Lemmy、Hacker News、Mastodon 和美食资讯），全部隐藏了用户名。
大发现是：HN 和 Lemmy 的有效餐饮讨论是 Mastodon 的 **5 倍**。聚焦高质量平台后，拿到 **882 条**有效食客发言。
大家最吐槽两点：第一，假肉疲劳（**28.6%**）；第二，价格偏贵（**15.1%**）。

---

## Slide 4 · 提示词和模型设计（1:05 – 1:35 · 30s）

**English**
Next, we split the AI into two jobs.
Step 1 is an **Analyst AI** that reads posts and adds tags. We improved this prompt three times, from v1 to v3. Now it tags **10 clear topics** — like bland taste, price, and date night — and catches **21** sarcastic posts.
Step 2 is our **Creative AI**. It writes posts for Instagram Reels, RED, and Threads, plus matching photo and video prompts.
We can also swap between free and paid Gemini models anytime.
And at the bottom, non-coders can copy this whole loop using Make, Google Sheets, and Gemini Gem.

**中文**
接着我们把 AI 拆成两步。
第一步**分析 AI**负责打标签，提示词改了三版（v1 到 v3），现在能打 **10 个细分标签**（味道淡、价格、约会等），还抓出 **21 条**反讽。
第二步**创作 AI**负责写三平台文案，并同步写出配图和视频提示词。
系统支持随时切换免费或付费 Gemini 模型；底部也给出了 Make + Sheets + Gemini Gem 的零代码复刻办法。

---

## Slide 5 · 四道防出错检查（1:35 – 2:05 · 30s）

**English**
We never trust AI blindly, so we added **4 quick checks**.
First, **viral posts**: **76** viral posts — one with 881 likes — pulled the average up to 9, while the middle number was only 2. So we rank by count and middle number, not average.
Second, **quote check**: **98%** of AI quotes matched the real posts word for word, with zero made-up quotes.
Third, **human check**: by reading 30 posts ourselves, we caught a funny bug — AI thought a home Christmas salad was a restaurant complaint!
Fourth, **banned words**: **20 banned words** like "#vegan" and "fake meat" — **zero** got through.

**中文**
我们加了**四道简单核查**防止 AI 胡说：
第一，**防爆款拉偏**：抓出 **76 条**爆款（最高 881 赞），把均值拉到 9，其实中位数只有 2，所以按频次和中位数排名。
第二，**查原话**：**98%** 引用与原文逐字一致，0 编造。
第三，**人工抽检**：手动看 30 条时抓出一个搞笑误判——AI 把家常圣诞沙拉当成了餐厅差评！
第四，**禁用词检查**：20 个禁用词，**0 次**违规。

---

## Slide 6 · 现场演示看板（2:05 – 3:05 · 60s）

*(先 10 秒看这页，切浏览器演示 40 秒，切回 10 秒收尾)*

**English**
Now let me show you the live tool!
Our brand website and AI dashboard are online together, with three simple tabs: **Overview**, **Posts**, and **AI Studio**.
*(Switch to live dashboard)*
In **Overview**, we see the whole year fast.
In **Posts**, we filter by time or topic and read real diner comments.
Now click **AI Studio** — everything sits on one screen!
On the left, I pick topics like **Price** and **Date Night**, and type a simple note like *"show we are affordable"*.
The AI reads those real posts and writes fresh copy for IG Reels, RED, and Threads on the right.
Right below, it also creates custom photo and video prompts. One click sends them to **Banana** for real photos or **Omni** for short videos — both stay **OFF** by default to save API cost.
*(Switch back to Slide 6)*

**中文**
现在直接看线上工具！
品牌官网和看板都在网上，看板分三页：**总览、详情、策略**。
*（切到在线看板）*
**总览**看全年大盘，**详情**按时间和标签看真实原话。
点开**策略工坊**，全部操作一屏搞定：左边选「价格 + 约会」，输入一句「强调我们便宜」，AI 读完筛选出的真实留言，右边立刻重写三平台文案。
下方还会自动写好生图和视频提示词，一键交给 **Banana** 出写实图、交给 **Omni** 出短视频——两个开关默认都是**关闭**的，不点不花钱。
*（切回第 6 页）*

---

## Slide 7 · 三点收获 + 课堂讨论（3:05 – 3:35 · 30s）

**English**
Three quick lessons I learned:
One, **good rules and human checks matter more than fancy prompts.**
Two, **use free models for daily work, and paid models only for final copy, photos, and videos.**
Three, **own your website and protect user privacy.**

Now I'd love to hear from you:
**Where should humans stop AI from posting on its own?**
And **what funny post — like our Christmas salad — could trick your AI?**

**中文**
三点简单收获：
一，**好规则加人工核对，比花哨提示词更重要**；
二，**日常用免费模型，出精稿和图视频再用付费模型**；
三，**做自有网站、保护用户隐私**。

也想听听大家的看法：
**哪一步必须人把关、不能让 AI 自动发？**
以及，**你们的品牌可能会遇到什么像“圣诞沙拉”一样骗过 AI 的帖子？**

---

## Slide 8 · 参考文献与提问（3:35 – 3:45 · 10s）

**English**
Here are all my APA 7th references and open data sources.
Thank you everyone — let's discuss!

**中文**
最后一页是完整的 APA 第七版参考文献与数据来源。
谢谢大家，欢迎提问交流！
