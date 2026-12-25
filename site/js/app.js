/**
 * ============================================================================
 * App Controller V2 · 瑞士期刊排版渲染器與 WebGL / 物理引擎總成
 * ============================================================================
 */

(function () {
  "use strict";

  const data = window.BRAND_BOOK_DATA;
  if (!data) return;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text !== undefined) el.textContent = text;
  };

  function renderTemplateContent() {
    const { meta, chapters, dna, identity, works, process, roadmap, finale } = data;

    if (!meta.presentationModeDefault) {
      document.body.classList.remove("presentation-mode");
      document.body.classList.add("portfolio-mode");
      setText("mode-label", "Brand View");
    }

    // 頂部期刊眉題
    setText("nav-monogram", dna.structuredCard.monogram || "AR");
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

    // 左側星軌刻度 + 底部膠片導覽列
    const rail = document.getElementById("constellation-rail");
    const hudPills = document.getElementById("hud-chapter-pills");
    if (rail && hudPills) {
      rail.innerHTML = chapters
        .map(
          (c, idx) => `
          <button type="button" class="rail-dot-btn ${idx === 0 ? "active" : ""}" data-target="${c.id}" aria-label="${c.title}">
            <span class="rail-dot"></span>
            <span class="rail-tooltip">${c.code} · ${c.title}</span>
          </button>`
        )
        .join("");

      hudPills.innerHTML = chapters
        .map(
          (c, idx) => `
          <button type="button" class="hud-pill ${idx === 0 ? "active" : ""}" data-target="${c.id}" title="${c.title}">
            ${c.code}
          </button>`
        )
        .join("");
    }

    // 01. 品牌基因與瑞士網格聚攏
    setText("dna-eyebrow", dna.eyebrow);
    setText("dna-headline", dna.headline);
    setText("dna-subheadline", dna.subheadline);
    setText("dna-chaos-statement", dna.chaosStatement);

    const fragLayer = document.getElementById("fragments-layer");
    if (fragLayer) {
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

    renderDnaAnalytics(0);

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
      voiceMatrix.innerHTML = identity.guidelines.voice
        .map(
          (v) => `
          <div class="voice-card">
            <span class="voice-index">${v.index}.</span>
            <h4>${v.dimension}</h4>
            <div class="voice-rule-block">
              <span class="voice-rule-label">DO · WHAT WE SAY</span>
              <p>${v.doText}</p>
            </div>
            <div class="voice-rule-block">
              <span class="voice-rule-label">AVOID · WHAT WE SKIP</span>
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
      updateBubbleInspector(identity.bubbles[0]);
    }

    // 03. 代表作品典藏圖版（全油畫實繪插圖）
    setText("works-eyebrow", works.eyebrow);
    setText("works-headline", works.headline);
    setText("works-subheadline", works.subheadline);

    const filterBar = document.getElementById("works-filter-bar");
    if (filterBar) {
      filterBar.innerHTML = works.categories
        .map(
          (cat, i) => `
          <button type="button" class="filter-pill ${i === 0 ? "active" : ""}" data-cat="${cat}">
            ${cat}
          </button>`
        )
        .join("");
    }
    renderWorksGallery(works.categories[0]);

    // 04. 設計理念與造物流程（含真實古典油畫圓形浮雕章）
    setText("process-eyebrow", process.eyebrow);
    setText("process-headline", process.headline);
    setText("process-subheadline", process.subheadline);

    const leftCol = document.getElementById("morph-left-col");
    const rightCol = document.getElementById("morph-right-col");
    if (leftCol && rightCol) {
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
    }

    setText("workflow-title", process.workflowTitle);
    const medallionsTrio = document.getElementById("medallions-trio");
    if (medallionsTrio) {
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

    // 05. Growth Roadmap
    setText("roadmap-eyebrow", roadmap.eyebrow);
    setText("roadmap-headline", roadmap.headline);
    setText("roadmap-subheadline", roadmap.subheadline);

    const roadmapGrid = document.getElementById("roadmap-cards-grid");
    if (roadmapGrid) {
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

    setText(
      "footer-copy",
      `MIANHUA WEI · FOUNDER PORTFOLIO & BRAND SHOWCASE · ID ${meta.studentId}  |  ${meta.brandNameEn.toUpperCase()} EDITION 2026  |  APA 7TH EDITION`
    );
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

  function renderDnaAnalytics(activeTabIndex, playNow = false) {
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

      if (playNow || dnaIsInView) {
        animateDnaBars();
      }
    }
  }

  function updateBubbleInspector(bubble) {
    if (!bubble) return;
    setText("inspector-tag", `${bubble.category}  |  INDEX ${bubble.weight}`);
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

  function renderWorksGallery(category) {
    const grid = document.getElementById("works-gallery-grid");
    if (!grid) return;
    const allLabel = data.works.categories[0];
    const isStackedDeck = category === allLabel;
    const filtered = isStackedDeck
      ? data.works.items
      : data.works.items.filter((item) => item.category === category);

    grid.classList.toggle("is-stacked-deck", isStackedDeck);
    if (isStackedDeck) {
      grid.dataset.activeIdx = "0";
    } else {
      delete grid.dataset.activeIdx;
    }

    grid.innerHTML = filtered
      .map((w, idx) => {
        const stackAttrs = isStackedDeck
          ? ` data-deck-idx="${idx}"`
          : "";
        const stackClass = isStackedDeck && idx === 0 ? " is-deck-active" : "";
        return `
        <article class="exhibition-plate-card${stackClass}" data-work-id="${w.id}"${stackAttrs} tabindex="0" role="button" aria-label="View details: ${w.title}">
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
            <span class="plate-inspect-link">VIEW FULL CASE STUDY →</span>
          </div>
        </article>`;
      })
      .join("");
  }

  function openWorkModal(workId, stateRef) {
    const item = data.works.items.find((w) => w.id === workId);
    const modal = document.getElementById("work-modal");
    if (!item || !modal) return;

    stateRef?.snap?.stopAnimation?.();
    window.BrandMotionEngine?.cancelSmoothScroll?.();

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

    const sheet = modal.querySelector(".modal-sheet");
    if (sheet) sheet.scrollTop = 0;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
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
        setText("copy-toast", `COPIED · ${name} (${hex})`);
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
        renderWorksGallery(filterBtn.dataset.cat);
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
      setText("mode-label", isPortfolio ? "Brand View" : "Report View");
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
    renderTemplateContent();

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

    const stateRef = { activeChapter: 0 };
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
        if (snapBtn) {
          snapBtn.classList.toggle("is-on", enabled);
          snapBtn.setAttribute("aria-checked", String(enabled));
        }
        if (snapTag) snapTag.textContent = enabled ? "ON" : "OFF";
        if (snapSub) {
          const iStr = String(index).padStart(2, "0");
          const tStr = String(total).padStart(2, "0");
          if (enabled) {
            snapSub.textContent = `SCENE ${iStr} / ${tStr}`;
          } else if (firstVisitSnapActive) {
            snapSub.textContent = `FIRST VISIT · ${iStr}/${tStr}`;
          } else {
            snapSub.textContent = visitedCount >= total ? "FREE SCROLL" : `FREE · ${visitedCount}/${tStr} SEEN`;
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

    function loop(now) {
      scrolly.update(now);
      webgl.render(now);
      ambient.render(now);
      interactionFx.render(now);
      compass.render(now);
      orb.render();
      morph.render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();

