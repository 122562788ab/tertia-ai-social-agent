/**
 * ============================================================================
 * App Controller V2 · 瑞士期刊排版渲染器與 WebGL / 物理引擎總成（雙語全量引擎）
 * ============================================================================
 */

(function () {
  "use strict";

  const LANG_STORAGE_KEY = "tertia_lang";

  function getDatasetForLang(lang) {
    if (lang === "zh" && window.BRAND_BOOK_DATA_ZH) return window.BRAND_BOOK_DATA_ZH;
    return window.BRAND_BOOK_DATA_EN || window.BRAND_BOOK_DATA;
  }

  function resolveInitialLang() {
    try {
      const url = new URL(window.location.href);
      const qLang = (url.searchParams.get("lang") || "").trim().toLowerCase();
      if (qLang === "zh" || qLang === "en") {
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, qLang);
        } catch (_) {}
        try {
          url.searchParams.delete("lang");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        } catch (_) {}
        return qLang;
      }
    } catch (_) {}

    try {
      const saved = (window.localStorage.getItem(LANG_STORAGE_KEY) || "").trim().toLowerCase();
      if (saved === "zh" || saved === "en") return saved;
    } catch (_) {}

    return "en";
  }

  let currentLang = resolveInitialLang();
  let data = getDatasetForLang(currentLang);
  if (!data) return;
  window.BRAND_BOOK_DATA = data;

  let activeDnaTabIdx = 0;
  let activeBubbleId = data.identity?.bubbles?.[0]?.id || "b1";
  let activeWorkCatIdx = 0;
  let activeWorkModalId = null;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text !== undefined) el.textContent = text;
  };

  const setHtml = (id, html) => {
    const el = document.getElementById(id);
    if (el && html !== undefined) el.innerHTML = html;
  };

  const setAttr = (id, attr, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.setAttribute(attr, val);
  };

  function formatTemplate(str, vars) {
    if (!str) return "";
    return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
  }

  function syncAgentLinks() {
    const targetHref = "./agent/";
    ["nav-ai-lab-link", "epilogue-ai-lab-cta", "footer-lab-link"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute("href", targetHref);
    });
  }

  function syncModeLabels() {
    const nav = data.ui?.nav;
    if (!nav) return;
    const isPortfolio = document.body.classList.contains("portfolio-mode");
    setText("mode-label", isPortfolio ? nav.modeBrandFull : nav.modeReportFull);
    setText("mode-label-short", isPortfolio ? nav.modeBrandShort : nav.modeReportShort);
  }

  function syncLangSwitcherUI() {
    document.querySelectorAll("#lang-switcher .lang-seg-btn").forEach((btn) => {
      const isMatch = btn.dataset.lang === currentLang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  function localizeCompassReadout() {
    const el = document.getElementById("compass-azimuth-readout");
    const ui = data.ui?.roadmap;
    if (!el || !ui) return;

    const txt = el.textContent || "";
    const match = txt.match(/(\d{3})°\s*([A-Z]{1,2}|[东南西北]{1,2})/);
    const deg = match ? match[1] : "000";
    const rawDir = match ? match[2] : "N";
    const zhToEn = {
      北: "N",
      东北: "NE",
      东: "E",
      东南: "SE",
      南: "S",
      西南: "SW",
      西: "W",
      西北: "NW"
    };
    const dirKey = zhToEn[rawDir] || rawDir;
    const localizedDir = (ui.compassDirs && ui.compassDirs[dirKey]) || dirKey;
    const nextText = `${ui.compassPrefix} · ${deg}° ${localizedDir}`;
    if (el.textContent !== nextText) {
      el.textContent = nextText;
    }
  }

  function renderStaticUI() {
    const ui = data.ui;
    if (!ui) return;

    document.documentElement.lang = ui.htmlLang || (currentLang === "zh" ? "zh-CN" : "en");
    document.title = ui.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && ui.metaDescription) metaDesc.setAttribute("content", ui.metaDescription);

    syncLangSwitcherUI();
    syncAgentLinks();

    // Masthead
    setText("nav-founder-tag", ui.nav.founderTag);
    setAttr("masthead-index", "aria-label", ui.nav.ariaLabel);
    setAttr("constellation-rail", "aria-label", ui.nav.railAriaLabel);
    setAttr("lang-switcher", "aria-label", ui.nav.langSwitcherAria);

    document.querySelectorAll("#masthead-index a[data-nav-idx]").forEach((a) => {
      const idx = Number(a.dataset.navIdx);
      const item = ui.nav.links[idx];
      if (!item) return;
      const romanEl = a.querySelector("span");
      const textEl = a.querySelector(".nav-link-text");
      if (romanEl) romanEl.textContent = item.roman;
      if (textEl) textEl.textContent = item.label;
    });

    setText("nav-ai-lab-full", ui.nav.aiLabFull);
    setText("nav-ai-lab-short", ui.nav.aiLabShort);
    setAttr("nav-ai-lab-link", "title", ui.nav.aiLabTitle);

    syncModeLabels();
    setAttr("btn-toggle-mode", "title", ui.nav.modeToggleTitle);

    setText("guide-label-full", ui.nav.guideFull);
    setText("guide-label-short", ui.nav.guideShort);
    setAttr("btn-open-guide", "title", ui.nav.guideTitle);

    // Auto Snap Dock & Bottom HUD
    setAttr("snap-toggle-dock", "aria-label", ui.snap.dockAria);
    setAttr("btn-snap-toggle", "title", ui.snap.title);
    setText("snap-label", ui.snap.label);

    setAttr("scrolly-hud", "aria-label", ui.hud.ariaLabel);
    setAttr("btn-prev-chapter", "title", ui.hud.prevTitle);
    setAttr("btn-prev-chapter", "aria-label", ui.hud.prevAria);
    setAttr("btn-next-chapter", "title", ui.hud.nextTitle);
    setAttr("btn-next-chapter", "aria-label", ui.hud.nextAria);

    // Hero
    setText("cover-citation-label", ui.hero.citationStandard);
    setText("cover-label-topic", ui.hero.topicLabel);
    setText("cover-label-presenter", ui.hero.presenterLabel);
    setText("cover-label-id", ui.hero.studentIdLabel);
    setText("hero-cta-primary", ui.hero.ctaPrimary);
    setText("hero-cta-secondary", ui.hero.ctaSecondary);
    setAttr("orb-canvas", "aria-label", ui.hero.orbAria);
    setText("orb-hint", ui.hero.orbHint);

    // Act I
    setText("dna-act-roman", ui.dna.actRoman);
    setText("dna-conv-kicker", ui.dna.convKicker);
    setText("dna-positioning-tag", ui.dna.positioningTag);
    setText("btn-shuffle-highlight", ui.dna.highlightPeakBtn);
    setText("vortex-kicker", ui.dna.vortexKicker);
    setText("vortex-heading", ui.dna.vortexHeading);
    setText("vortex-sub-hint", ui.dna.vortexSubHint);
    setText("clarity-eyebrow", ui.dna.clarityEyebrow);
    setText("clarity-heading", ui.dna.clarityHeading);

    // Act II
    setText("identity-act-roman", ui.identity.actRoman);
    setText("id-tab-palettes", ui.identity.tabs.palettes);
    setText("id-tab-typography", ui.identity.tabs.typography);
    setText("id-tab-voice", ui.identity.tabs.voice);
    setText("palette-hint", ui.identity.paletteHint);
    setText("copy-toast", ui.identity.copyPrompt);
    setText("bubble-eyebrow", ui.identity.bubbleEyebrow);
    setAttr("bubble-arena", "aria-label", ui.identity.bubbleArenaAria);
    setText("liquid-eyebrow", ui.identity.liquidEyebrow);
    setText("liquid-heading", ui.identity.liquidHeading);

    // Act III
    setText("works-act-roman", ui.works.actRoman);
    setText("astral-eyebrow", ui.works.astralEyebrow);
    setText("astral-heading", ui.works.astralHeading);

    // Act IV
    setText("process-act-roman", ui.process.actRoman);
    setAttr("morph-sculpture-canvas", "aria-label", ui.process.sculptureAria);
    setText("workflow-eyebrow", ui.process.workflowEyebrow);

    // Act V
    setText("roadmap-act-roman", ui.roadmap.actRoman);
    setAttr("roadmap-compass-widget", "aria-label", ui.roadmap.compassAria);
    setAttr("roadmap-compass-widget", "title", ui.roadmap.compassTitle);
    setText("compass-cardinal-n", ui.roadmap.compassCardinals.N);
    setText("compass-cardinal-e", ui.roadmap.compassCardinals.E);
    setText("compass-cardinal-s", ui.roadmap.compassCardinals.S);
    setText("compass-cardinal-w", ui.roadmap.compassCardinals.W);
    localizeCompassReadout();

    // Act VI
    setText("sky-eyebrow", ui.finale.skyEyebrow);
    setText("finale-card-kicker", ui.finale.callingCardKicker);
    setText("epilogue-lab-label", ui.finale.labCtaTitle);
    setText("epilogue-lab-tag", ui.finale.labCtaTag);
    setText("finale-lab-note", ui.finale.labNote);
    setText("apa-kicker", ui.finale.apaKicker);
    setText("apa-heading", ui.finale.apaHeading);
    setText("apa-badge", ui.finale.apaBadge);
    setText("footer-copy", ui.finale.footerCopy);
    setText("footer-lab-link", ui.finale.footerLabLink);
    setText("footer-back-top", ui.finale.footerBackTop);

    // Modals
    setText("btn-close-work-modal", ui.modals.closeBtn);
    setAttr("btn-close-work-modal", "aria-label", ui.modals.closeWorkAria);
    setText("modal-list-heading", ui.modals.workNotesHeading);

    setText("btn-close-guide-modal", ui.modals.closeBtn);
    setAttr("btn-close-guide-modal", "aria-label", ui.modals.closeGuideAria);
    setText("guide-kicker", ui.modals.guideKicker);
    setText("guide-title", ui.modals.guideTitle);
    setHtml("guide-summary", ui.modals.guideSummaryHtml);
    const guideList = document.getElementById("guide-steps-list");
    if (guideList && Array.isArray(ui.modals.guideStepsHtml)) {
      guideList.innerHTML = ui.modals.guideStepsHtml.map((li) => `<li>${li}</li>`).join("");
    }
  }

  function renderTemplateContent(options = {}) {
    const isLangSwitch = Boolean(options.isLangSwitch);
    const activeChapter = options.activeChapter ?? 0;
    const { meta, chapters, dna, identity, works, process, roadmap, finale, ui } = data;

    if (!isLangSwitch && !meta.presentationModeDefault) {
      document.body.classList.remove("presentation-mode");
      document.body.classList.add("portfolio-mode");
    }

    renderStaticUI();

    // 頂部期刊眉題
    setText("nav-monogram", dna.structuredCard.monogram || "T");
    setText("nav-brand-en", meta.brandNameEn);

    // 00. 展簽式封面與主標題
    setText("cover-course-label", meta.courseLabel);
    setText("cover-topic", meta.reportTopic);
    setText("cover-name", meta.studentName);
    setText("cover-id", meta.studentId);

    setText("hero-subtitle-en", meta.brandSubtitleEn);
    setText("hero-headline", meta.heroHeadline);
    setText("hero-title-zh", meta.heroTitleZh);
    setText("hero-intro", meta.heroIntro);

    const statsBox = document.getElementById("hero-quick-stats");
    if (statsBox) {
      statsBox.innerHTML = meta.quickStats
        .map(
          (s) => `
          <div class="ledger-stat ${s.presentationOnly ? "presentation-only" : ""}">
            <span>${s.code} · ${s.label}</span>
            <strong>${s.value}</strong>
          </div>`
        )
        .join("");
    }

    // 左側星軌刻度 + 底部膠片導覽列（切語時原地更新，保留 active 狀態）
    const rail = document.getElementById("constellation-rail");
    const hudPills = document.getElementById("hud-chapter-pills");
    if (rail && hudPills) {
      const existingRailBtns = Array.from(rail.querySelectorAll(".rail-dot-btn"));
      const existingPills = Array.from(hudPills.querySelectorAll(".hud-pill"));
      if (isLangSwitch && existingRailBtns.length === chapters.length && existingPills.length === chapters.length) {
        chapters.forEach((c, idx) => {
          existingRailBtns[idx].setAttribute("aria-label", c.title);
          const tip = existingRailBtns[idx].querySelector(".rail-tooltip");
          if (tip) tip.textContent = `${c.code} · ${c.title}`;
          existingPills[idx].setAttribute("title", c.title);
          existingPills[idx].textContent = c.code;
        });
      } else {
        rail.innerHTML = chapters
          .map(
            (c, idx) => `
            <button type="button" class="rail-dot-btn ${idx === activeChapter ? "active" : ""}" data-target="${c.id}" aria-label="${c.title}">
              <span class="rail-dot"></span>
              <span class="rail-tooltip">${c.code} · ${c.title}</span>
            </button>`
          )
          .join("");

        hudPills.innerHTML = chapters
          .map(
            (c, idx) => `
            <button type="button" class="hud-pill ${idx === activeChapter ? "active" : ""}" data-target="${c.id}" title="${c.title}">
              ${c.code}
            </button>`
          )
          .join("");
      }
      const curCh = chapters[activeChapter] || chapters[0];
      if (curCh) {
        setText("hud-chapter-title", curCh.title);
        setText("hud-time-badge", curCh.timeHint);
      }
    }

    // 01. 品牌基因與瑞士網格聚攏（切語時原地更新碎片文字，保全 ScrollyTimelineController 引用與變換）
    setText("dna-eyebrow", dna.eyebrow);
    setText("dna-headline", dna.headline);
    setText("dna-subheadline", dna.subheadline);
    setText("dna-chaos-statement", dna.chaosStatement);

    const fragLayer = document.getElementById("fragments-layer");
    if (fragLayer) {
      const existingChips = Array.from(fragLayer.querySelectorAll(".fragment-chip"));
      if (isLangSwitch && existingChips.length === dna.floatingFragments.length) {
        dna.floatingFragments.forEach((f, idx) => {
          const tagEl = existingChips[idx].querySelector(".fragment-tag");
          const txtEl = existingChips[idx].querySelector(".fragment-text");
          if (tagEl) tagEl.textContent = f.tag;
          if (txtEl) txtEl.textContent = f.text;
        });
      } else {
        fragLayer.innerHTML = dna.floatingFragments
          .map(
            (f) => `
            <div class="fragment-chip" data-ox="${f.x}" data-oy="${f.y}" data-orot="${f.rot || 0}">
              <span class="fragment-tag">${f.tag}</span>
              <span class="fragment-text">${f.text}</span>
            </div>`
          )
          .join("");
      }
    }

    setText("dna-crest", dna.structuredCard.monogram);
    setText("dna-badge", dna.structuredCard.catalogueNo);
    setText("dna-statement", dna.structuredCard.statement);

    const pillarsGrid = document.getElementById("dna-pillars-grid");
    if (pillarsGrid) {
      pillarsGrid.innerHTML = dna.structuredCard.pillars
        .map(
          (p) => `
          <div class="dna-pillar-cell">
            <span>${p.code} / ${p.key}</span>
            <strong>${p.val}</strong>
          </div>`
        )
        .join("");
    }

    renderDnaAnalytics(activeDnaTabIdx, false, isLangSwitch);

    // 02. 視覺與語調手冊 + 物理氣泡場
    setText("identity-eyebrow", identity.eyebrow);
    setText("identity-headline", identity.headline);
    setText("identity-subheadline", identity.subheadline);

    const swatchesGrid = document.getElementById("palette-swatches-grid");
    if (swatchesGrid) {
      swatchesGrid.innerHTML = identity.guidelines.palettes
        .map(
          (sw) => `
          <div
            class="swatch-card"
            data-hex="${sw.hex}"
            data-name="${sw.name}"
            style="background:${sw.hex}; color:${sw.textDark ? "#121c19" : "#f4efe6"};"
            role="button"
            tabindex="0"
          >
            <div class="swatch-top-meta">
              <span>${sw.code}</span>
              <span>${sw.hex}</span>
            </div>
            <div>
              <h4 class="swatch-name">${sw.name}</h4>
              <p class="swatch-usage">${sw.usage}</p>
            </div>
          </div>`
        )
        .join("");
    }

    const typeSpecimens = document.getElementById("typography-specimens");
    if (typeSpecimens) {
      typeSpecimens.innerHTML = identity.guidelines.typography
        .map(
          (t) => `
          <div class="type-row">
            <div class="type-meta">
              <span>${t.role}</span>
              <strong>${t.family}</strong>
            </div>
            <div>
              <div class="type-sample">${t.sample}</div>
              <p class="type-desc">${t.desc}</p>
            </div>
          </div>`
        )
        .join("");
    }

    const voiceMatrix = document.getElementById("voice-matrix");
    if (voiceMatrix) {
      const doLabel = ui?.identity?.voiceDoLabel || "DO · WHAT WE SAY";
      const dontLabel = ui?.identity?.voiceDontLabel || "AVOID · WHAT WE SKIP";
      voiceMatrix.innerHTML = identity.guidelines.voice
        .map(
          (v) => `
          <div class="voice-card">
            <span class="voice-index">${v.index}.</span>
            <h4>${v.dimension}</h4>
            <div class="voice-rule-block">
              <span class="voice-rule-label">${doLabel}</span>
              <p>${v.doText}</p>
            </div>
            <div class="voice-rule-block">
              <span class="voice-rule-label">${dontLabel}</span>
              <p>${v.dontText}</p>
            </div>
          </div>`
        )
        .join("");
    }

    setText("bubble-title", identity.bubbleTitle);
    setText("bubble-subtitle", identity.bubbleSubtitle);
    const bubbleArena = document.getElementById("bubble-arena");
    if (bubbleArena && identity.bubbles.length) {
      const existingBubbles = Array.from(bubbleArena.querySelectorAll(".mind-bubble"));
      if (isLangSwitch && existingBubbles.length === identity.bubbles.length) {
        // 原地更新文字，完整保留 BubblePhysicsEngine 的座標、速度與互動狀態
        identity.bubbles.forEach((b, idx) => {
          const btn = existingBubbles[idx];
          btn.dataset.bubbleId = b.id;
          const strongEl = btn.querySelector("strong");
          const spanEl = btn.querySelector("span");
          if (strongEl) strongEl.textContent = b.name;
          if (spanEl) spanEl.textContent = b.category;
        });
      } else {
        bubbleArena.innerHTML = identity.bubbles
          .map((b, idx) => {
            const diameter = Math.round(104 + (b.weight - 68) * 2.1);
            const fg = b.dark ? "#121c19" : "#f4efe6";
            return `
              <button
                type="button"
                class="mind-bubble ${idx === 0 ? "active" : ""}"
                data-bubble-id="${b.id}"
                style="width:${diameter}px; height:${diameter}px; background:${b.color}; color:${fg};"
              >
                <strong>${b.name}</strong>
                <span>${b.category}</span>
              </button>`;
          })
          .join("");
      }
      const selectedBubble =
        identity.bubbles.find((b) => b.id === activeBubbleId) || identity.bubbles[0];
      updateBubbleInspector(selectedBubble);
    }

    // 03. 代表作品典藏圖版（全油畫實繪插圖）
    setText("works-eyebrow", works.eyebrow);
    setText("works-headline", works.headline);
    setText("works-subheadline", works.subheadline);

    const filterBar = document.getElementById("works-filter-bar");
    if (filterBar) {
      if (activeWorkCatIdx >= works.categories.length) activeWorkCatIdx = 0;
      filterBar.innerHTML = works.categories
        .map(
          (cat, i) => `
          <button type="button" class="filter-pill ${i === activeWorkCatIdx ? "active" : ""}" data-cat-idx="${i}" data-cat="${cat}">
            ${cat}
          </button>`
        )
        .join("");
    }
    const worksGrid = document.getElementById("works-gallery-grid");
    const preservedDeckIdx =
      isLangSwitch && worksGrid && worksGrid.dataset.activeIdx !== undefined
        ? Number(worksGrid.dataset.activeIdx)
        : 0;
    renderWorksGallery(activeWorkCatIdx, preservedDeckIdx);

    // 04. 設計理念與造物流程（原地更新文字，保留 ScrollyTimelineController、reveal-up 與獎章景深事件引用）
    setText("process-eyebrow", process.eyebrow);
    setText("process-headline", process.headline);
    setText("process-subheadline", process.subheadline);

    const leftCol = document.getElementById("morph-left-col");
    const rightCol = document.getElementById("morph-right-col");
    if (leftCol && rightCol) {
      const existingMorphCards = document.querySelectorAll(".morph-callout-card");
      if (isLangSwitch && existingMorphCards.length === process.morphStages.length) {
        process.morphStages.forEach((st, idx) => {
          const card = document.querySelector(`.morph-callout-card[data-stage-idx="${idx}"]`);
          if (!card) return;
          const codeEl = card.querySelector(".callout-code");
          const titleEl = card.querySelector(".callout-title");
          const descEl = card.querySelector(".callout-desc");
          const metricEl = card.querySelector(".callout-metric");
          if (codeEl) codeEl.textContent = st.code;
          if (titleEl) titleEl.textContent = st.title;
          if (descEl) descEl.textContent = st.description;
          if (metricEl) metricEl.textContent = st.metric;
        });
      } else {
        leftCol.innerHTML = "";
        rightCol.innerHTML = "";
        process.morphStages.forEach((st, idx) => {
          const cardHtml = `
            <article class="morph-callout-card ${idx === 0 ? "is-active" : ""}" data-stage-idx="${idx}">
              <span class="callout-code">${st.code}</span>
              <h3 class="callout-title">${st.title}</h3>
              <p class="callout-desc">${st.description}</p>
              <span class="callout-metric">${st.metric}</span>
            </article>`;
          if (idx % 2 === 0) leftCol.insertAdjacentHTML("beforeend", cardHtml);
          else rightCol.insertAdjacentHTML("beforeend", cardHtml);
        });
        if (process.morphStages[0]) {
          setText("morph-shape-code", process.morphStages[0].code);
          setText("morph-shape-label", process.morphStages[0].shapeLabel);
        }
      }
    }

    setText("workflow-title", process.workflowTitle);
    const medallionsTrio = document.getElementById("medallions-trio");
    if (medallionsTrio) {
      const existingMedallions = Array.from(medallionsTrio.querySelectorAll(".medallion-item"));
      if (isLangSwitch && existingMedallions.length === process.workflowSteps.length) {
        // 原地更新獎章文案，完整保留 SVG 弧線動畫、reveal-up 可見狀態與滑鼠景深聚焦綁定
        process.workflowSteps.forEach((w, idx) => {
          const item = existingMedallions[idx];
          const enEl = item.querySelector(".medallion-en");
          const h4El = item.querySelector(".medallion-sheet-note h4");
          const pEl = item.querySelector(".medallion-sheet-note p");
          const qEl = item.querySelector(".medallion-quote");
          if (enEl) enEl.textContent = w.en;
          if (h4El) h4El.textContent = w.step;
          if (pEl) pEl.textContent = w.note;
          if (qEl) qEl.textContent = w.quote;
        });
      } else {
        const arcRadius = 112;
        const arcCircumference = (2 * Math.PI * arcRadius).toFixed(2);
        medallionsTrio.innerHTML = process.workflowSteps
          .map((w, idx) => {
            const pctNum = parseFloat(String(w.ratio).replace(/[^0-9.]/g, "")) || 0;
            return `
            <div class="medallion-item reveal-up" data-ratio-pct="${pctNum}">
              <div class="medallion-portrait-ring">
                <svg class="medallion-arc-svg" viewBox="0 0 240 240" aria-hidden="true">
                  <defs>
                    <linearGradient id="medallion-gold-grad-${idx}" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#fff6df" />
                      <stop offset="46%" stop-color="#e5c892" />
                      <stop offset="100%" stop-color="#b98c46" />
                    </linearGradient>
                  </defs>
                  <circle
                    class="medallion-arc-track"
                    cx="120"
                    cy="120"
                    r="${arcRadius}"
                    fill="none"
                  />
                  <line
                    x1="120"
                    y1="3.5"
                    x2="120"
                    y2="13.5"
                    stroke="rgba(255, 245, 222, 0.72)"
                    stroke-width="1.6"
                    stroke-linecap="round"
                  />
                  <circle
                    class="medallion-arc-progress"
                    cx="120"
                    cy="120"
                    r="${arcRadius}"
                    fill="none"
                    stroke="url(#medallion-gold-grad-${idx})"
                    stroke-dasharray="${arcCircumference}"
                    stroke-dashoffset="${arcCircumference}"
                    data-circumference="${arcCircumference}"
                    transform="rotate(-90 120 120)"
                  />
                  <circle
                    class="medallion-arc-dot"
                    cx="120"
                    cy="${120 - arcRadius}"
                    r="4.1"
                    opacity="0"
                  />
                </svg>
                <div class="medallion-img-clip">
                  <img src="${w.image}" alt="" decoding="async" />
                  <div class="medallion-overlay-stat">
                    <span class="medallion-ratio" data-target-pct="${pctNum}">0%</span>
                    <span class="medallion-en">${w.en}</span>
                  </div>
                </div>
              </div>
              <div class="medallion-sheet-note">
                <h4>${w.step}</h4>
                <p>${w.note}</p>
                <span class="medallion-quote">${w.quote}</span>
              </div>
            </div>`;
          })
          .join("");
      }
    }

    // 05. Growth Roadmap（原地更新，保留 .reveal-up.is-visible）
    setText("roadmap-eyebrow", roadmap.eyebrow);
    setText("roadmap-headline", roadmap.headline);
    setText("roadmap-subheadline", roadmap.subheadline);

    const roadmapGrid = document.getElementById("roadmap-cards-grid");
    if (roadmapGrid) {
      const existingCols = Array.from(roadmapGrid.querySelectorAll(".roadmap-col"));
      if (isLangSwitch && existingCols.length === roadmap.phases.length) {
        roadmap.phases.forEach((ph, idx) => {
          const col = existingCols[idx];
          const topSpans = col.querySelectorAll(".roadmap-phase-top span");
          if (topSpans[0]) topSpans[0].textContent = ph.index;
          if (topSpans[1]) topSpans[1].textContent = ph.horizon;
          const h3 = col.querySelector("h3");
          if (h3) h3.textContent = ph.title;
          const goal = col.querySelector(".roadmap-goal");
          if (goal) goal.textContent = ph.goal;
          const ul = col.querySelector(".roadmap-actions-list");
          if (ul) ul.innerHTML = ph.actions.map((act) => `<li>${act}</li>`).join("");
        });
      } else {
        roadmapGrid.innerHTML = roadmap.phases
          .map(
            (ph) => `
            <article class="roadmap-col reveal-up">
              <div class="roadmap-phase-top">
                <span>${ph.index}</span>
                <span>${ph.horizon}</span>
              </div>
              <h3>${ph.title}</h3>
              <p class="roadmap-goal">${ph.goal}</p>
              <ul class="roadmap-actions-list">
                ${ph.actions.map((act) => `<li>${act}</li>`).join("")}
              </ul>
            </article>`
          )
          .join("");
      }
    }

    // 06. Epilogue: Walnut Doors + Brand Card + APA 7th References
    setText("finale-door-eyebrow", finale.doorEyebrow);
    setText("finale-door-quote", finale.doorQuote);
    setText("finale-door-subquote", finale.doorSubquote);
    setText("finale-showcase-title", finale.showcaseTitle);
    setText("finale-showcase-subtitle", finale.showcaseSubtitle);
    setText(
      "finale-brand-name",
      finale.cardTitle || `${meta.brandNameEn} — ${meta.studentName.split(" (")[0]}`
    );
    setText("finale-role", meta.roleTitle);

    const contactsRow = document.getElementById("finale-contacts");
    if (contactsRow) {
      contactsRow.innerHTML = finale.contacts
        .map(
          (c) => `
          <a href="${c.href}" class="contact-pill">
            <strong>${c.label}</strong>
            <span>${c.value}</span>
          </a>`
        )
        .join("");
    }

    setText("apa-note", finale.apaNote);
    const apaList = document.getElementById("apa-list");
    if (apaList) {
      apaList.innerHTML = finale.apaReferences
        .map((ref) => {
          const urlPart = ref.url
            ? ` <a href="${ref.url}" target="_blank" rel="noopener noreferrer">${ref.url}</a>`
            : "";
          return `
            <div class="apa-item" role="listitem">
              ${ref.authors} (${ref.year}). ${ref.titleHtml} ${ref.sourceHtml}${urlPart}
            </div>`;
        })
        .join("");
    }

    // 若作品詳情彈窗曾開啟，一併刷新其語言內容，確保隱藏 DOM 亦零殘留
    if (isLangSwitch && activeWorkModalId) {
      populateWorkModal(activeWorkModalId);
    }
  }

  let dnaAnimRaf = 0;
  let dnaIsInView = false;
  let medallionAnimRaf = 0;
  let medallionsInView = false;

  function resetDnaBarsToZero() {
    if (dnaAnimRaf) {
      cancelAnimationFrame(dnaAnimRaf);
      dnaAnimRaf = 0;
    }
    document.querySelectorAll("#dna-bar-list .ledger-bar-row").forEach((row) => {
      const numEl = row.querySelector(".ledger-count-val");
      const fillEl = row.querySelector(".ledger-bar-line-fill");
      if (numEl) numEl.textContent = "0";
      if (fillEl) fillEl.style.width = "0%";
    });
  }

  function settleDnaBarsToTarget() {
    if (dnaAnimRaf) {
      cancelAnimationFrame(dnaAnimRaf);
      dnaAnimRaf = 0;
    }
    document.querySelectorAll("#dna-bar-list .ledger-bar-row").forEach((row) => {
      const target = Number(row.dataset.scoreVal || 0);
      const numEl = row.querySelector(".ledger-count-val");
      const fillEl = row.querySelector(".ledger-bar-line-fill");
      if (numEl) numEl.textContent = String(target);
      if (fillEl) fillEl.style.width = `${target}%`;
    });
  }

  function animateDnaBars() {
    if (dnaAnimRaf) {
      cancelAnimationFrame(dnaAnimRaf);
      dnaAnimRaf = 0;
    }
    const rows = Array.from(document.querySelectorAll("#dna-bar-list .ledger-bar-row"));
    if (!rows.length) return;

    const specs = rows.map((row, idx) => ({
      target: Number(row.dataset.scoreVal || 0),
      delay: idx * 85,
      numEl: row.querySelector(".ledger-count-val"),
      fillEl: row.querySelector(".ledger-bar-line-fill")
    }));

    specs.forEach((sp) => {
      if (sp.numEl) sp.numEl.textContent = "0";
      if (sp.fillEl) sp.fillEl.style.width = "0%";
    });

    const duration = 1120;
    const startTime = performance.now();

    const step = (now) => {
      let allDone = true;
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i];
        const elapsed = now - startTime - sp.delay;
        const t = Math.max(0, Math.min(1, elapsed / duration));
        if (t < 1) allDone = false;
        const eased = 1 - Math.pow(1 - t, 4);
        const curVal = Math.round(sp.target * eased);
        if (sp.numEl) sp.numEl.textContent = String(curVal);
        if (sp.fillEl) sp.fillEl.style.width = `${(sp.target * eased).toFixed(2)}%`;
      }
      if (!allDone) {
        dnaAnimRaf = requestAnimationFrame(step);
      } else {
        dnaAnimRaf = 0;
      }
    };

    dnaAnimRaf = requestAnimationFrame(step);
  }

  function resetMedallionArcsToZero() {
    if (medallionAnimRaf) {
      cancelAnimationFrame(medallionAnimRaf);
      medallionAnimRaf = 0;
    }
    document.querySelectorAll("#medallions-trio .medallion-item").forEach((item) => {
      const arc = item.querySelector(".medallion-arc-progress");
      const dot = item.querySelector(".medallion-arc-dot");
      const ratioEl = item.querySelector(".medallion-ratio");
      if (arc) {
        const circ = Number(arc.dataset.circumference || 703.72);
        arc.style.strokeDashoffset = circ.toFixed(2);
      }
      if (dot) {
        dot.setAttribute("cx", "120");
        dot.setAttribute("cy", "8");
        dot.setAttribute("opacity", "0");
      }
      if (ratioEl) ratioEl.textContent = "0%";
    });
  }

  function animateMedallionArcs() {
    if (medallionAnimRaf) {
      cancelAnimationFrame(medallionAnimRaf);
      medallionAnimRaf = 0;
    }
    const items = Array.from(document.querySelectorAll("#medallions-trio .medallion-item"));
    if (!items.length) return;

    const radius = 112;
    const specs = items.map((item, idx) => {
      const arc = item.querySelector(".medallion-arc-progress");
      const circ = arc ? Number(arc.dataset.circumference || 703.72) : 703.72;
      return {
        pct: Number(item.dataset.ratioPct || 0),
        delay: idx * 135,
        circ,
        arc,
        dot: item.querySelector(".medallion-arc-dot"),
        ratioEl: item.querySelector(".medallion-ratio")
      };
    });

    resetMedallionArcsToZero();

    const duration = 1240;
    const startTime = performance.now();

    const step = (now) => {
      let allDone = true;
      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i];
        const elapsed = now - startTime - sp.delay;
        const t = Math.max(0, Math.min(1, elapsed / duration));
        if (t < 1) allDone = false;
        const eased = 1 - Math.pow(1 - t, 4);
        const curPct = sp.pct * eased;
        const ratio = curPct / 100;

        if (sp.arc) {
          const offset = sp.circ * (1 - ratio);
          sp.arc.style.strokeDashoffset = offset.toFixed(2);
        }
        if (sp.dot) {
          const theta = -Math.PI * 0.5 + ratio * Math.PI * 2;
          const cx = 120 + radius * Math.cos(theta);
          const cy = 120 + radius * Math.sin(theta);
          sp.dot.setAttribute("cx", cx.toFixed(2));
          sp.dot.setAttribute("cy", cy.toFixed(2));
          sp.dot.setAttribute("opacity", t > 0.02 ? Math.min(1, t * 4).toFixed(2) : "0");
        }
        if (sp.ratioEl) {
          sp.ratioEl.textContent = `${Math.round(curPct)}%`;
        }
      }
      if (!allDone) {
        medallionAnimRaf = requestAnimationFrame(step);
      } else {
        medallionAnimRaf = 0;
      }
    };

    medallionAnimRaf = requestAnimationFrame(step);
  }

  function bindScrollTriggeredMetrics() {
    if (typeof IntersectionObserver !== "function") {
      animateDnaBars();
      animateMedallionArcs();
      return;
    }

    const dnaCard = document.getElementById("dna-analytics-card");
    if (dnaCard) {
      const dnaObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
              if (!dnaIsInView) {
                dnaIsInView = true;
                animateDnaBars();
              }
            } else if (!entry.isIntersecting) {
              dnaIsInView = false;
              resetDnaBarsToZero();
            }
          });
        },
        { threshold: [0, 0.2, 0.45] }
      );
      dnaObs.observe(dnaCard);
    }

    const medSec = document.getElementById("workflow-medallions-section");
    if (medSec) {
      const medObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
              if (!medallionsInView) {
                medallionsInView = true;
                animateMedallionArcs();
              }
            } else if (!entry.isIntersecting) {
              medallionsInView = false;
              resetMedallionArcsToZero();
            }
          });
        },
        { threshold: [0, 0.2, 0.45] }
      );
      medObs.observe(medSec);
    }
  }

  function renderDnaAnalytics(activeTabIndex, playNow = false, instantIfInView = false) {
    activeDnaTabIdx = activeTabIndex;
    const tabsData = data.dna.analyticsTabs;
    const tabsBox = document.getElementById("dna-tabs");
    const barList = document.getElementById("dna-bar-list");
    const tab = tabsData[activeTabIndex] || tabsData[0];

    if (tabsBox) {
      tabsBox.innerHTML = tabsData
        .map(
          (t, i) => `
          <button type="button" class="ed-tab ${i === activeTabIndex ? "active" : ""}" data-dna-tab="${i}">
            ${t.tabName}
          </button>`
        )
        .join("");
    }

    setText("dna-chart-title", tab.title);
    setText("dna-chart-subtitle", tab.subtitle);

    if (barList) {
      barList.innerHTML = tab.items
        .map(
          (item) => `
          <div class="ledger-bar-row" data-score-val="${item.score}">
            <div class="ledger-big-num"><span class="ledger-count-val">0</span><small style="font-size:1.05rem">%</small></div>
            <div>
              <div class="ledger-bar-meta">
                <div>
                  <span class="ledger-bar-title">${item.label}</span>
                  <span class="ledger-bar-en">${item.en || ""}</span>
                </div>
                <span class="ledger-bar-note">${item.note}</span>
              </div>
              <div class="ledger-bar-line-track">
                <div class="ledger-bar-line-fill" data-score="${item.score}" style="width: 0%;"></div>
              </div>
            </div>
          </div>`
        )
        .join("");

      if (instantIfInView && dnaIsInView) {
        settleDnaBarsToTarget();
      } else if (playNow || dnaIsInView) {
        animateDnaBars();
      }
    }
  }

  function updateBubbleInspector(bubble) {
    if (!bubble) return;
    activeBubbleId = bubble.id;
    const idxLabel = data.ui?.identity?.inspectorIndexLabel || "INDEX";
    setText("inspector-tag", `${bubble.category}  |  ${idxLabel} ${bubble.weight}`);
    setText("inspector-name", bubble.name);
    setText("inspector-desc", bubble.desc);
  }

  function setActiveDeckCard(grid, idx) {
    if (!grid || !grid.classList.contains("is-stacked-deck")) return;
    const nextStr = String(idx);
    if (grid.dataset.activeIdx === nextStr) return;
    grid.dataset.activeIdx = nextStr;
    grid.querySelectorAll(".exhibition-plate-card").forEach((card) => {
      const isMatch = card.dataset.deckIdx === nextStr;
      card.classList.toggle("is-deck-active", isMatch);
      if (!isMatch) {
        card.style.removeProperty("--tilt-rx");
        card.style.removeProperty("--tilt-ry");
      }
    });
  }

  function renderWorksGallery(catIndexOrName, preservedDeckIdx = 0) {
    const grid = document.getElementById("works-gallery-grid");
    if (!grid) return;

    let catIdx = 0;
    if (typeof catIndexOrName === "number") {
      catIdx = Math.max(0, Math.min(data.works.categories.length - 1, catIndexOrName));
    } else {
      const found = data.works.categories.indexOf(catIndexOrName);
      catIdx = found >= 0 ? found : 0;
    }
    activeWorkCatIdx = catIdx;

    const category = data.works.categories[catIdx];
    const isStackedDeck = catIdx === 0;
    const filtered = isStackedDeck
      ? data.works.items
      : data.works.items.filter((item) => item.category === category);

    const safeDeckIdx = Math.max(0, Math.min(filtered.length - 1, preservedDeckIdx || 0));

    grid.classList.toggle("is-stacked-deck", isStackedDeck);
    if (isStackedDeck) {
      grid.dataset.activeIdx = String(safeDeckIdx);
    } else {
      delete grid.dataset.activeIdx;
    }

    const inspectLabel = data.ui?.works?.inspectLink || "VIEW FULL CASE STUDY →";
    const ariaPrefix = data.ui?.works?.viewDetailsAria || "View details: ";

    grid.innerHTML = filtered
      .map((w, idx) => {
        const stackAttrs = isStackedDeck ? ` data-deck-idx="${idx}"` : "";
        const stackClass = isStackedDeck && idx === safeDeckIdx ? " is-deck-active" : "";
        return `
        <article class="exhibition-plate-card${stackClass}" data-work-id="${w.id}"${stackAttrs} tabindex="0" role="button" aria-label="${ariaPrefix}${w.title}">
          <div class="plate-meta-top">
            <span>${w.plateNo} · ${w.tag}</span>
            <span>${w.year}</span>
          </div>
          <div class="plate-image-window">
            <img src="${w.image}" alt="${w.title}" decoding="async" />
          </div>
          <div class="plate-caption-body">
            <div class="plate-metric-line">${w.metrics}</div>
            <h3 class="plate-title">${w.title}</h3>
            <p class="plate-subtitle">${w.subtitle}</p>
            <p class="plate-summary">${w.summary}</p>
            <span class="plate-inspect-link">${inspectLabel}</span>
          </div>
        </article>`;
      })
      .join("");
  }

  function populateWorkModal(workId) {
    const item = data.works.items.find((w) => w.id === workId);
    if (!item) return false;
    activeWorkModalId = workId;

    const img = document.getElementById("modal-image");
    if (img) {
      img.src = item.image;
      img.alt = item.title;
    }
    setText("modal-plate-no", `${item.plateNo} · ${item.tag}`);
    setText("modal-category-year", `${item.category}  |  ${item.year}`);
    setText("modal-metrics", item.metrics);
    setText("modal-title", item.title);
    setText("modal-subtitle", item.subtitle);
    setText("modal-summary", item.summary);

    const list = document.getElementById("modal-details-list");
    if (list) {
      list.innerHTML = item.details.map((d) => `<li>${d}</li>`).join("");
    }
    return true;
  }

  function openWorkModal(workId, stateRef) {
    const modal = document.getElementById("work-modal");
    if (!modal || !populateWorkModal(workId)) return;

    stateRef?.snap?.stopAnimation?.();
    window.BrandMotionEngine?.cancelSmoothScroll?.();

    const sheet = modal.querySelector(".modal-sheet");
    if (sheet) sheet.scrollTop = 0;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function switchLanguage(nextLang, stateRef) {
    const normalized = nextLang === "zh" ? "zh" : "en";
    if (normalized === currentLang) return;

    currentLang = normalized;
    data = getDatasetForLang(currentLang);
    window.BRAND_BOOK_DATA = data;

    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch (_) {}

    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.delete("lang");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    } catch (_) {}

    renderTemplateContent({
      isLangSwitch: true,
      activeChapter: stateRef?.activeChapter ?? 0
    });

    // 同步更新 3D 星球標籤、雕塑 HUD、羅盤讀數、自動定格狀態與滾軸軌道測量
    if (stateRef?.orb) {
      stateRef.orb.badges = data.meta.orbitBadges || [];
      stateRef.orb.setupNodes();
    }
    if (stateRef?.compass) {
      stateRef.compass.lastReadoutDeg = -1;
      localizeCompassReadout();
    }
    if (stateRef?.scrolly) {
      stateRef.scrolly.applyMorphStage(stateRef.scrolly.state.morphP);
      stateRef.scrolly.measureTracks();
    }
    if (stateRef?.snap) {
      stateRef.snap.computeStops();
      stateRef.snap.emitUI(0);
    }
  }

  // 三枚流程油畫獎章：嚴格限制僅於「圓形畫框內」或「方形文本框內」懸停時整體突出並開啟景深；四角空白與間距處完全歸零無景深
  function bindMedallionFocusDepth() {
    const trio = document.getElementById("medallions-trio");
    const hitTest = window.BrandMotionEngine?.hitTestMedallionItems;
    if (!trio || !hitTest) return;

    const items = Array.from(trio.querySelectorAll(".medallion-item"));
    if (!items.length) return;

    let activeIdx = -1;
    let lastX = -9999;
    let lastY = -9999;
    let pointerInsideSection = false;

    const applyFocusIndex = (nextIdx) => {
      if (nextIdx === activeIdx) return;
      activeIdx = nextIdx;
      items.forEach((el, idx) => {
        if (activeIdx < 0) {
          el.classList.remove("is-focused", "is-receded");
        } else {
          el.classList.toggle("is-focused", idx === activeIdx);
          el.classList.toggle("is-receded", idx !== activeIdx);
        }
      });
    };

    trio.addEventListener(
      "mousemove",
      (e) => {
        pointerInsideSection = true;
        lastX = e.clientX;
        lastY = e.clientY;
        applyFocusIndex(hitTest(items, e.clientX, e.clientY));
      },
      { passive: true }
    );

    trio.addEventListener("mouseleave", () => {
      pointerInsideSection = false;
      applyFocusIndex(-1);
    });

    window.addEventListener(
      "scroll",
      () => {
        if (!pointerInsideSection || lastX < -900) return;
        const rect = trio.getBoundingClientRect();
        if (lastX < rect.left || lastX > rect.right || lastY < rect.top || lastY > rect.bottom) {
          pointerInsideSection = false;
          applyFocusIndex(-1);
        } else {
          applyFocusIndex(hitTest(items, lastX, lastY));
        }
      },
      { passive: true }
    );
  }

  // 彈窗開啟期間徹底阻斷背景頁面滾輪與觸控穿透（卡片外滾動 0px 穿透；卡片內滾動至頂底邊界亦不外溢）
  function bindModalScrollIsolation() {
    const getOpenModal = () => document.querySelector(".modal-backdrop.is-open");

    window.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey) return;
        const openModal = getOpenModal();
        if (!openModal) return;

        const sheet = e.target instanceof Element ? e.target.closest(".modal-sheet") : null;
        if (!sheet) {
          e.preventDefault();
          return;
        }

        const canScrollY = sheet.scrollHeight > sheet.clientHeight + 1;
        if (!canScrollY) {
          e.preventDefault();
          return;
        }

        const dy = e.deltaY;
        const atTop = sheet.scrollTop <= 0 && dy < 0;
        const atBottom = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 1 && dy > 0;
        if (atTop || atBottom) {
          e.preventDefault();
        }
      },
      { passive: false, capture: true }
    );

    let lastTouchY = 0;
    window.addEventListener(
      "touchstart",
      (e) => {
        if (!getOpenModal() || !e.touches[0]) return;
        lastTouchY = e.touches[0].clientY;
      },
      { passive: true, capture: true }
    );

    window.addEventListener(
      "touchmove",
      (e) => {
        const openModal = getOpenModal();
        if (!openModal || !e.touches[0]) return;

        const sheet = e.target instanceof Element ? e.target.closest(".modal-sheet") : null;
        if (!sheet) {
          e.preventDefault();
          return;
        }

        const canScrollY = sheet.scrollHeight > sheet.clientHeight + 1;
        if (!canScrollY) {
          e.preventDefault();
          return;
        }

        const curY = e.touches[0].clientY;
        const dy = lastTouchY - curY;
        lastTouchY = curY;
        const atTop = sheet.scrollTop <= 0 && dy < 0;
        const atBottom = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 1 && dy > 0;
        if (atTop || atBottom) {
          e.preventDefault();
        }
      },
      { passive: false, capture: true }
    );
  }

  function bindUIEvents(stateRef) {
    const { smoothScrollToElement, cancelSmoothScroll } = window.BrandMotionEngine;

    document.addEventListener("click", (e) => {
      const langBtn = e.target.closest("#lang-switcher .lang-seg-btn");
      if (langBtn && langBtn.dataset.lang) {
        switchLanguage(langBtn.dataset.lang, stateRef);
        return;
      }

      const labLink = e.target.closest("#nav-ai-lab-link, #epilogue-ai-lab-cta, #footer-lab-link");
      if (labLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
        const href = labLink.getAttribute("href");
        if (href && !href.startsWith("#")) {
          e.preventDefault();
          const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (reduced) {
            window.location.href = href;
            return;
          }
          document.body.classList.add("portal-warping");
          if (stateRef?.ambient) stateRef.ambient.setTimeScale(2.8);
          if (stateRef?.webgl && stateRef.webgl.gl) {
            const start = performance.now();
            const fromIdx = stateRef.webgl.state?.texAIndex ?? 0;
            const warpStep = (now) => {
              const p = Math.min(1, (now - start) / 480);
              stateRef.webgl.setTransition(fromIdx, 0, p, 4, 0.5, 0.5, Math.sin(p * Math.PI) * 32);
              if (p < 1) requestAnimationFrame(warpStep);
            };
            requestAnimationFrame(warpStep);
          }
          setTimeout(() => {
            window.location.href = href;
          }, 460);
          return;
        }
      }

      const scrollLink = e.target.closest("[data-scroll-to]");
      if (scrollLink) {
        e.preventDefault();
        if (stateRef.snap) stateRef.snap.goToElement(scrollLink.dataset.scrollTo);
        else smoothScrollToElement(scrollLink.dataset.scrollTo);
        return;
      }

      const navBtn = e.target.closest("[data-target]");
      if (navBtn) {
        if (stateRef.snap) stateRef.snap.goToElement(navBtn.dataset.target);
        else smoothScrollToElement(navBtn.dataset.target);
        return;
      }

      const dnaTab = e.target.closest("[data-dna-tab]");
      if (dnaTab) {
        renderDnaAnalytics(Number(dnaTab.dataset.dnaTab), true);
        stateRef.scrolly?.measureTracks();
        stateRef.snap?.computeStops();
        return;
      }

      const idTab = e.target.closest("[data-id-tab]");
      if (idTab) {
        const key = idTab.dataset.idTab;
        document.querySelectorAll("[data-id-tab]").forEach((b) => b.classList.toggle("active", b === idTab));
        document.querySelectorAll(".id-tab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === `panel-${key}`);
        });
        stateRef.scrolly?.measureTracks();
        stateRef.snap?.computeStops();
        return;
      }

      const swatch = e.target.closest(".swatch-card");
      if (swatch) {
        const hex = swatch.dataset.hex;
        const name = swatch.dataset.name;
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(hex).catch(() => {});
        }
        const fmt = data.ui?.identity?.copiedFmt || "COPIED · {name} ({hex})";
        setText("copy-toast", formatTemplate(fmt, { name, hex }));
        return;
      }

      const bubbleBtn = e.target.closest(".mind-bubble");
      if (bubbleBtn) {
        const found = data.identity.bubbles.find((b) => b.id === bubbleBtn.dataset.bubbleId);
        document.querySelectorAll(".mind-bubble").forEach((el) => el.classList.toggle("active", el === bubbleBtn));
        updateBubbleInspector(found);
        return;
      }

      const filterBtn = e.target.closest(".filter-pill");
      if (filterBtn) {
        document.querySelectorAll(".filter-pill").forEach((el) => el.classList.toggle("active", el === filterBtn));
        const catIdx = Number(filterBtn.dataset.catIdx);
        renderWorksGallery(Number.isNaN(catIdx) ? filterBtn.dataset.cat : catIdx);
        stateRef.scrolly?.measureTracks();
        stateRef.snap?.computeStops();
        return;
      }

      const workCard = e.target.closest(".exhibition-plate-card");
      if (workCard) {
        const deckGrid = workCard.closest(".exhibition-plates-grid.is-stacked-deck");
        if (deckGrid && !workCard.classList.contains("is-deck-active") && workCard.dataset.deckIdx !== undefined) {
          setActiveDeckCard(deckGrid, Number(workCard.dataset.deckIdx));
          return;
        }
        openWorkModal(workCard.dataset.workId, stateRef);
      }
    });

    const worksGridEl = document.getElementById("works-gallery-grid");
    if (worksGridEl) {
      worksGridEl.addEventListener("pointerover", (e) => {
        if (e.pointerType === "touch") return;
        if (!worksGridEl.classList.contains("is-stacked-deck")) return;
        const card = e.target instanceof Element ? e.target.closest(".exhibition-plate-card[data-deck-idx]") : null;
        if (card) {
          setActiveDeckCard(worksGridEl, Number(card.dataset.deckIdx));
        }
      });

      worksGridEl.addEventListener("focusin", (e) => {
        if (!worksGridEl.classList.contains("is-stacked-deck")) return;
        const card = e.target instanceof Element ? e.target.closest(".exhibition-plate-card[data-deck-idx]") : null;
        if (card) {
          setActiveDeckCard(worksGridEl, Number(card.dataset.deckIdx));
        }
      });
    }

    document.getElementById("btn-shuffle-highlight")?.addEventListener("click", () => {
      const rows = Array.from(document.querySelectorAll("#dna-bar-list .ledger-bar-row"));
      let maxScore = -1;
      rows.forEach((r) => {
        maxScore = Math.max(maxScore, Number(r.dataset.scoreVal || 0));
      });
      rows.forEach((r) => {
        r.classList.toggle("is-spotlight", Number(r.dataset.scoreVal || 0) === maxScore);
      });
    });

    document.getElementById("btn-toggle-mode")?.addEventListener("click", () => {
      const isPortfolio = document.body.classList.toggle("portfolio-mode");
      document.body.classList.toggle("presentation-mode", !isPortfolio);
      syncModeLabels();
      stateRef.scrolly?.measureTracks();
      stateRef.snap?.computeStops();
    });

    document.getElementById("btn-snap-toggle")?.addEventListener("click", () => {
      stateRef.snap?.toggle();
    });

    const workModal = document.getElementById("work-modal");
    const guideModal = document.getElementById("guide-modal");
    const closeModals = () => {
      [workModal, guideModal].forEach((m) => {
        m?.classList.remove("is-open");
        m?.setAttribute("aria-hidden", "true");
      });
    };

    document.getElementById("btn-open-guide")?.addEventListener("click", () => {
      stateRef.snap?.stopAnimation?.();
      cancelSmoothScroll?.();
      const sheet = guideModal?.querySelector(".modal-sheet");
      if (sheet) sheet.scrollTop = 0;
      guideModal?.classList.add("is-open");
      guideModal?.setAttribute("aria-hidden", "false");
    });

    document.getElementById("btn-close-work-modal")?.addEventListener("click", closeModals);
    document.getElementById("btn-close-guide-modal")?.addEventListener("click", closeModals);
    [workModal, guideModal].forEach((m) => {
      m?.addEventListener("click", (e) => {
        if (e.target === m) closeModals();
      });
    });

    bindMedallionFocusDepth();
    bindScrollTriggeredMetrics();
    bindModalScrollIsolation();

    const stepChapter = (delta) => {
      const nextIdx = Math.max(0, Math.min(data.chapters.length - 1, stateRef.activeChapter + delta));
      const targetId = data.chapters[nextIdx].id;
      if (stateRef.snap) stateRef.snap.goToElement(targetId);
      else smoothScrollToElement(targetId);
    };

    document.getElementById("btn-prev-chapter")?.addEventListener("click", () => stepChapter(-1));
    document.getElementById("btn-next-chapter")?.addEventListener("click", () => stepChapter(1));

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModals();
        return;
      }
      const activeModal = workModal?.classList.contains("is-open")
        ? workModal
        : guideModal?.classList.contains("is-open")
          ? guideModal
          : null;
      if (activeModal) {
        if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) {
          if (e.key === " " && e.target && e.target.closest("button, a")) return;
          e.preventDefault();
          const sheet = activeModal.querySelector(".modal-sheet");
          if (sheet && sheet.scrollHeight > sheet.clientHeight + 1) {
            const pageStep = Math.max(120, sheet.clientHeight * 0.8);
            if (e.key === "ArrowDown") sheet.scrollBy({ top: 56, behavior: "smooth" });
            else if (e.key === "ArrowUp") sheet.scrollBy({ top: -56, behavior: "smooth" });
            else if (e.key === "PageDown" || e.key === " ") sheet.scrollBy({ top: pageStep, behavior: "smooth" });
            else if (e.key === "PageUp") sheet.scrollBy({ top: -pageStep, behavior: "smooth" });
            else if (e.key === "Home") sheet.scrollTo({ top: 0, behavior: "smooth" });
            else if (e.key === "End") sheet.scrollTo({ top: sheet.scrollHeight, behavior: "smooth" });
          }
        }
        return;
      }
      if (e.target && e.target.closest("input, textarea, select, [contenteditable='true']")) return;

      if (e.key === "s" || e.key === "S") {
        if (e.repeat) return;
        e.preventDefault();
        stateRef.snap?.toggle();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (!e.repeat) stepChapter(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!e.repeat) stepChapter(-1);
      } else if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        if (e.key === " " && e.target && e.target.closest("button, a")) return;
        if (stateRef.snap?.handleDirectionalKey?.(1, e.repeat)) {
          e.preventDefault();
        }
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        if (stateRef.snap?.handleDirectionalKey?.(-1, e.repeat)) {
          e.preventDefault();
        }
      }
    });
  }

  function bootstrap() {
    renderTemplateContent({ isLangSwitch: false, activeChapter: 0 });

    const webgl = new window.WebGLDreamStage(document.getElementById("webgl-stage"), [
      "assets/realm-1-stardust.jpg",
      "assets/realm-2-clouds.jpg",
      "assets/realm-3-forest.jpg",
      "assets/realm-4-grotto.jpg",
      "assets/realm-twilight-astral.jpg",
      "assets/realm-5-skymeadow.jpg"
    ]);

    const {
      AmbientRealmCanvas,
      PearlescentBrandOrb,
      BubblePhysicsEngine,
      WireframeMorphSculpture,
      ScrollyTimelineController,
      AutoSnapDirector,
      InteractiveAstrolabeCompass,
      CelestialInteractionLayer
    } = window.BrandMotionEngine;

    const ambient = new AmbientRealmCanvas(document.getElementById("ambient-canvas"));
    const interactionFx = new CelestialInteractionLayer(
      document.getElementById("interaction-fx-canvas"),
      ambient
    );
    const compass = new InteractiveAstrolabeCompass(
      document.getElementById("roadmap-compass-widget"),
      document.getElementById("compass-needle-group"),
      document.getElementById("compass-azimuth-readout")
    );
    const orb = new PearlescentBrandOrb(document.getElementById("orb-canvas"), data.meta.orbitBadges);
    const bubbles = new BubblePhysicsEngine(document.getElementById("bubble-arena"));
    bubbles.initFromDOM();
    const morph = new WireframeMorphSculpture(document.getElementById("morph-sculpture-canvas"));

    const stateRef = {
      activeChapter: 0,
      webgl,
      ambient,
      orb,
      compass,
      bubbles,
      morph
    };
    const hudTitle = document.getElementById("hud-chapter-title");
    const hudTime = document.getElementById("hud-time-badge");
    const hudBar = document.getElementById("hud-progress-bar");
    const hudPct = document.getElementById("hud-percent");

    const scrolly = new ScrollyTimelineController({
      webgl,
      ambient,
      orb,
      morph,
      bubbles,
      compass,
      onChapterChange: (chapIdx) => {
        stateRef.activeChapter = chapIdx;
        const ch = data.chapters[chapIdx];
        if (ch) {
          if (hudTitle) hudTitle.textContent = ch.title;
          if (hudTime) hudTime.textContent = ch.timeHint;
        }
        document.querySelectorAll(".rail-dot-btn").forEach((b, i) => b.classList.toggle("active", i === chapIdx));
        document.querySelectorAll(".hud-pill").forEach((b, i) => b.classList.toggle("active", i === chapIdx));
        document.querySelectorAll(".masthead-index a").forEach((a) => {
          a.classList.toggle("active", ch && a.dataset.scrollTo === ch.id);
        });
      },
      onGlobalProgress: (p) => {
        const pct = String(Math.round(p * 100)).padStart(2, "0");
        if (hudBar) hudBar.style.width = `${(p * 100).toFixed(2)}%`;
        if (hudPct) hudPct.textContent = `${pct}%`;
      }
    });

    stateRef.scrolly = scrolly;

    const snapBtn = document.getElementById("btn-snap-toggle");
    const snapTag = document.getElementById("snap-state-tag");
    const snapSub = document.getElementById("snap-sub-status");
    const snapBar = document.getElementById("snap-play-progress");

    const snap = new AutoSnapDirector({
      scrolly,
      defaultEnabled: true,
      onUpdateUI: ({ enabled, index, total, playProgress, firstVisitSnapActive, visitedCount }) => {
        const snapUi = data.ui?.snap;
        if (snapBtn) {
          snapBtn.classList.toggle("is-on", enabled);
          snapBtn.setAttribute("aria-checked", String(enabled));
        }
        if (snapTag) {
          snapTag.textContent = enabled ? (snapUi?.on || "ON") : (snapUi?.off || "OFF");
        }
        if (snapSub) {
          const iStr = String(index).padStart(2, "0");
          const tStr = String(total).padStart(2, "0");
          if (enabled) {
            snapSub.textContent = formatTemplate(snapUi?.sceneFmt || "SCENE {i} / {t}", {
              i: iStr,
              t: tStr
            });
          } else if (firstVisitSnapActive) {
            snapSub.textContent = formatTemplate(snapUi?.firstVisitFmt || "FIRST VISIT · {i}/{t}", {
              i: iStr,
              t: tStr
            });
          } else {
            snapSub.textContent =
              visitedCount >= total
                ? (snapUi?.freeScroll || "FREE SCROLL")
                : formatTemplate(snapUi?.freeSeenFmt || "FREE · {v}/{t} SEEN", {
                    v: visitedCount,
                    t: tStr
                  });
          }
        }
        if (snapBar) {
          snapBar.style.width = `${(playProgress * 100).toFixed(1)}%`;
        }
      }
    });
    stateRef.snap = snap;

    const refreshLayoutMetrics = () => {
      scrolly.measureTracks();
      snap.computeStops();
      if (!snap.isAnimating) snap.syncIndexToScroll();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshLayoutMetrics).catch(() => {});
    }
    document.querySelectorAll("img").forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", refreshLayoutMetrics, { once: true });
      }
    });

    bindUIEvents(stateRef);

    window.addEventListener("storage", (e) => {
      if (e.key === LANG_STORAGE_KEY && (e.newValue === "en" || e.newValue === "zh")) {
        switchLanguage(e.newValue, stateRef);
      }
    });

    function loop(now) {
      requestAnimationFrame(loop);
      try {
        if (!document.body.classList.contains("portal-warping")) {
          scrolly.update(now);
        }
        webgl.render(now);
        ambient.render(now);
        interactionFx.render(now);
        compass.render(now);
        localizeCompassReadout();
        orb.render();
        morph.render();
      } catch (_) {}
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
