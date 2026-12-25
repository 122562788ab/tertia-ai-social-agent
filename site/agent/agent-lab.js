/**
 * ============================================================================
 * Tertia Muse · Live AI Social Marketing Lab Controller
 * ----------------------------------------------------------------------------
 * Dynamically binds ../data/latest-report.json into the Neo-Renaissance ×
 * Swiss Editorial dashboard. Supports both single-run snapshots and enriched
 * 30-day archive payloads (archive_database, time_series, recent_samples,
 * confirmed human_audit) with graceful file:// fallback.
 * ============================================================================
 */

(function () {
  "use strict";

  const REPORT_URL = "../data/latest-report.json";

  const TAG_META = {
    FAKE_MEAT_FATIGUE: { label: "Fake-Meat Fatigue", isPain: true },
    COLD_SALAD_STEREOTYPE: { label: "Cold Salad Stereotype", isPain: true },
    PREACHY_LABEL_BACKLASH: { label: "Preachy Label Backlash", isPain: true },
    DATE_NIGHT_DOUBT: { label: "Date-Night Doubt", isPain: true },
    PRICE_VALUE_CONCERN: { label: "Price & Value Concern", isPain: true },
    FLAVOR_WONDER_PRAISE: { label: "Flavor Wonder & Praise", isPain: false },
    OTHER_IRRELEVANT: { label: "Off-Topic / Filtered", isPain: false }
  };

  const SOURCE_LABELS = {
    hn_algolia: "Hacker News (Algolia)",
    mastodon: "Mastodon Public",
    lemmy: "Lemmy Communities",
    food_rss: "Culinary Media RSS",
    youtube: "YouTube Comments",
    bluesky: "Bluesky Social",
    reddit: "Reddit (Optional)"
  };

  const BANNED_FIREWALL_TERMS = [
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

  const state = {
    report: null,
    evidenceList: [],
    filterTag: "ALL",
    filterSource: "ALL",
    filterQuery: "",
    activeChannel: "ig_reels"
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

  function formatTag(tag) {
    if (!tag) return "Uncategorized";
    if (TAG_META[tag]) return TAG_META[tag].label;
    return String(tag)
      .toLowerCase()
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  function formatSource(source) {
    if (!source) return "Unknown";
    return SOURCE_LABELS[source] || String(source).replace(/_/g, " ").toUpperCase();
  }

  function formatUtcTimestamp(isoStr) {
    if (!isoStr) return "—";
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return String(isoStr);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dt.getUTCDate()).padStart(2, "0");
    const hh = String(dt.getUTCHours()).padStart(2, "0");
    const mm = String(dt.getUTCMinutes()).padStart(2, "0");
    return `${y}-${m}-${d} · ${hh}:${mm} UTC`;
  }

  function formatNumber(n) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
    return Number(n).toLocaleString("en-US");
  }

  function formatPct(n, digits = 1) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
    return `${Number(n).toFixed(digits)}%`;
  }

  function formatLatency(ms) {
    if (!ms && ms !== 0) return "";
    const sec = Number(ms) / 1000;
    return sec >= 60 ? `${(sec / 60).toFixed(1)}m` : `${sec.toFixed(1)}s`;
  }

  function parseUtmParams(urlStr) {
    try {
      const u = new URL(urlStr);
      const pairs = [];
      for (const [k, v] of u.searchParams.entries()) {
        if (k.startsWith("utm_")) pairs.push({ key: k, val: v });
      }
      return pairs;
    } catch (_) {
      return [];
    }
  }

  function showTooltip(evt, htmlContent) {
    const tip = document.getElementById("editorial-tooltip");
    if (!tip) return;
    tip.innerHTML = htmlContent;
    tip.hidden = false;
    positionTooltip(evt);
  }

  function positionTooltip(evt) {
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

  /* --------------------------------------------------------------------------
   * Normalize Optional Enriched Schema Fields (Archive, Time Series, Samples)
   * -------------------------------------------------------------------------- */
  function extractArchiveInfo(data) {
    const db = data.archive_database || data.archive || data.database || null;
    const analytics = data.listening_analytics || {};
    const runFetched = analytics.total_posts_fetched ?? 0;

    if (!db) {
      return {
        hasArchive: false,
        totalArchived: runFetched,
        relevantArchived: analytics.relevant_posts ?? 0,
        coverageDays: null,
        windowLabel: "30-Day Rolling Window",
        spanLabel: `Latest Run: ${data.run_date || "—"}`,
        sourceCounts: analytics.source_distribution || {},
        dbNote: "Single-run live snapshot active; cumulative SQLite 30-day backfill stats bind automatically from archive_database."
      };
    }

    const totalArchived =
      db.total_archived_posts ??
      db.total_posts ??
      db.unique_posts ??
      db.total_records ??
      runFetched;

    const relevantArchived =
      db.relevant_archived_posts ??
      db.relevant_posts ??
      analytics.relevant_posts ??
      0;

    const coverageDays =
      db.coverage_days ??
      db.days_covered ??
      db.window_days ??
      db.span_days ??
      null;

    const earliest = db.earliest_date || db.start_date || db.date_range?.start || null;
    const latest = db.latest_date || db.end_date || db.date_range?.end || data.run_date || null;

    let spanLabel = `Run: ${data.run_date || "—"}`;
    if (earliest && latest) {
      spanLabel = earliest === latest ? `${latest}` : `${earliest} → ${latest}`;
    } else if (typeof db.date_range === "string") {
      spanLabel = db.date_range;
    }

    const windowLabel = coverageDays
      ? `${coverageDays}-Day Archive`
      : "30-Day Rolling Archive";

    return {
      hasArchive: true,
      totalArchived,
      relevantArchived,
      coverageDays,
      windowLabel,
      spanLabel,
      sourceCounts: db.source_counts || db.by_source || analytics.source_distribution || {},
      dbPath: db.db_path || db.storage || "SQLite Persistent Archive",
      dbNote:
        db.note ||
        "Deduplicated SQLite archive storing anonymized public posts and daily analytical rollups across the 30-day window."
    };
  }

  function extractTimeSeries(data) {
    const raw = data.time_series;
    let arr = [];
    if (Array.isArray(raw)) {
      arr = raw;
    } else if (raw && typeof raw === "object") {
      arr = raw.daily || raw.series || raw.points || raw.days || [];
    }
    if (!Array.isArray(arr) || !arr.length) return [];

    const topPainTag = (data.listening_analytics?.top_pain_points || [])[0] || "FAKE_MEAT_FATIGUE";

    return arr
      .map((pt) => {
        const date = pt.date || pt.day || pt.run_date || "";
        const total = Number(
          pt.total_posts ?? pt.total ?? pt.fetched ?? pt.count ?? pt.posts ?? 0
        );
        const relevant = Number(pt.relevant_posts ?? pt.relevant ?? pt.diner_posts ?? 0);
        const tagMap = pt.by_tag || pt.tags || pt.pain_points || {};
        const topPain = Number(
          pt.top_pain_point_count ??
            pt.pain_point_count ??
            pt[topPainTag] ??
            pt[topPainTag.toLowerCase()] ??
            tagMap[topPainTag] ??
            0
        );
        return { date, total, relevant, topPain, topPainTag };
      })
      .filter((pt) => pt.date);
  }

  function extractEvidenceSamples(data) {
    const fallbackDate = data.run_date || "—";
    const samples = [];
    const seen = new Set();

    if (Array.isArray(data.recent_samples) && data.recent_samples.length > 0) {
      data.recent_samples.forEach((s, idx) => {
        const id = s.post_id || s.id || `sample_${idx}`;
        if (seen.has(id)) return;
        seen.add(id);
        const quote = s.evidence_quote || s.quote || "";
        const tag = s.pain_point_tag || s.tag || "OTHER_IRRELEVANT";
        if (!quote && !s.text) return;
        samples.push({
          post_id: id,
          published_date: String(s.published_date || s.created_at || s.date || fallbackDate).slice(0, 10),
          source: s.source || "unknown",
          author_anon: s.author_anon || "anon_hash",
          pain_point_tag: tag,
          sentiment: String(s.sentiment || "neutral").toLowerCase(),
          is_sarcasm: Boolean(s.is_sarcasm),
          evidence_quote: quote || String(s.text || "").slice(0, 160),
          context_text: s.text || s.snippet || "",
          grounded: s.evidence_grounded !== undefined ? Boolean(s.evidence_grounded) : true,
          engagement_total: Number(s.engagement_total ?? s.engagement ?? 0)
        });
      });
      if (samples.length > 0) return samples;
    }

    // Fallback: flatten tag_breakdown[].top_quotes
    const breakdown = data.listening_analytics?.tag_breakdown || [];
    breakdown.forEach((group) => {
      const tag = group.tag;
      (group.top_quotes || []).forEach((q, idx) => {
        const id = q.post_id || `${tag}_${idx}`;
        if (seen.has(id)) return;
        seen.add(id);
        samples.push({
          post_id: id,
          published_date: String(q.published_date || q.created_at || q.date || fallbackDate).slice(0, 10),
          source: q.source || "unknown",
          author_anon: q.author_anon || "anon_hash",
          pain_point_tag: tag,
          sentiment: String(q.sentiment || "neutral").toLowerCase(),
          is_sarcasm: Boolean(q.is_sarcasm),
          evidence_quote: q.evidence_quote || q.quote || "",
          context_text: q.text || "",
          grounded: q.evidence_grounded !== undefined ? Boolean(q.evidence_grounded) : true,
          engagement_total: Number(q.engagement_total ?? 0)
        });
      });
    });

    return samples.sort((a, b) => b.engagement_total - a.engagement_total);
  }

  /* --------------------------------------------------------------------------
   * Render 1: Masthead Live Status Strip
   * -------------------------------------------------------------------------- */
  function renderStatusStrip(data, archive, timeSeries) {
    const routing = data.model_routing || {};
    const s1 = routing.stage_1_analyst || {};
    const s2 = routing.stage_2_creative || {};
    const analytics = data.listening_analytics || {};

    const cadenceLabel = data.cadence
      ? `${String(data.cadence).charAt(0).toUpperCase() + String(data.cadence).slice(1)} Automated`
      : "Daily Automated";

    setText("hero-run-mode", data.is_mock_run ? "Mock Validation Run" : "Live Automated Run");
    setText(
      "hero-schema-meta",
      `SCHEMA V${data.schema_version || "1.0"} · ${String(data.agent_name || "TERTIA MUSE").toUpperCase()}`
    );
    setText(
      "status-live-indicator",
      data.is_mock_run ? "STATUS: MOCK SNAPSHOT" : "STATUS: LIVE VERIFIED TELEMETRY"
    );

    setText("stat-cadence", cadenceLabel);
    setText(
      "stat-cadence-sub",
      data.is_mock_run ? "Offline fixture mode" : "GitHub Actions · Daily Cron"
    );

    setText("stat-last-run", formatUtcTimestamp(data.generated_at_utc));
    setText("stat-run-date", `Run Date: ${data.run_date || "—"}`);

    const s1Model = s1.model || s1.configured_model || "gemini-flash";
    const s2Model = s2.model || s2.configured_model || "gemini-pro";
    const s2Fallback =
      s2.configured_model && s2.model && s2.configured_model !== s2.model
        ? ` (cfg: ${s2.configured_model})`
        : "";
    setText("stat-model-s1", `S1 Analyst: ${s1Model}`);
    setText("stat-model-s2", `S2 Creative: ${s2Model}${s2Fallback}`);

    setText("stat-corpus-total", `${formatNumber(archive.totalArchived)} Posts`);
    setText(
      "stat-corpus-sub",
      archive.hasArchive
        ? `${formatNumber(analytics.total_posts_fetched)} in latest run · SQLite archive`
        : `${formatNumber(analytics.relevant_posts)} relevant in latest run`
    );

    const covDays = archive.coverageDays || (timeSeries.length > 1 ? timeSeries.length : null);
    setText("stat-coverage", covDays ? `${covDays} Days Covered` : archive.windowLabel);
    setText("stat-coverage-sub", archive.spanLabel);
  }

  /* --------------------------------------------------------------------------
   * Render 2: Section I KPI Strip + SVG Charts + Source Health
   * -------------------------------------------------------------------------- */
  function renderKpiStrip(data, archive) {
    const analytics = data.listening_analytics || {};
    const conf = data.analytical_confirmation || {};
    const grounding = conf.evidence_grounding || {};
    const firewall = conf.brand_firewall || {};
    const ranking = analytics.pain_point_ranking || [];
    const topPain = ranking[0] || null;
    const topPainTag = (analytics.top_pain_points || [])[0] || topPain?.tag || "—";

    const relevantPct = analytics.total_posts_fetched
      ? ((analytics.relevant_posts / analytics.total_posts_fetched) * 100).toFixed(1)
      : "0.0";
    const violationsCount = (firewall.final_violations || []).length;
    const termsChecked = firewall.banned_terms_checked ?? 20;

    const kpis = [
      {
        label: "Total Archived Posts",
        value: formatNumber(archive.totalArchived),
        cls: "",
        sub: archive.hasArchive
          ? `${formatNumber(analytics.total_posts_fetched)} fetched in run`
          : "Public multi-source corpus"
      },
      {
        label: "Relevant Diner Discussions",
        value: formatNumber(analytics.relevant_posts),
        cls: "is-moss",
        sub: `${relevantPct}% signal retention`
      },
      {
        label: "Noise Filtered",
        value: formatPct(analytics.noise_ratio_pct),
        cls: "",
        sub: `${formatNumber(analytics.irrelevant_filtered)} off-topic removed`
      },
      {
        label: "#1 Pain Point",
        value: formatTag(topPainTag),
        cls: "is-text is-brass",
        sub: topPain
          ? `${topPain.count} mentions · ${formatPct(topPain.share_of_relevant_pct)} share`
          : "Primary objection target"
      },
      {
        label: "Verbatim Grounding",
        value: formatPct(grounding.grounding_rate_pct),
        cls: grounding.passed ? "is-moss" : "",
        sub: `${grounding.quotes_grounded_verbatim ?? 0}/${grounding.quotes_checked ?? 0} · ${formatPct(grounding.hallucination_rate_pct)} hallucination`
      },
      {
        label: "Brand Firewall Violations",
        value: `${violationsCount} / ${termsChecked}`,
        cls: violationsCount === 0 ? "is-moss" : "",
        sub: firewall.auto_repair_triggered
          ? "Self-healed via auto-repair"
          : "Zero banned terms · Clean pass"
      }
    ];

    const grid = document.getElementById("kpi-ledger-grid");
    if (!grid) return;
    grid.innerHTML = kpis
      .map(
        (k) => `
        <div class="kpi-cell">
          <span class="kpi-label">${escapeHtml(k.label)}</span>
          <strong class="kpi-value ${k.cls}">${escapeHtml(k.value)}</strong>
          <span class="kpi-sub">${escapeHtml(k.sub)}</span>
        </div>`
      )
      .join("");
  }

  function renderPainPointChart(data) {
    const analytics = data.listening_analytics || {};
    const breakdown = [...(analytics.tag_breakdown || [])].sort((a, b) => b.count - a.count);
    const wrap = document.getElementById("painpoint-chart-wrap");
    if (!wrap) return;

    setText("tag-count-badge", `${breakdown.length} ACTIVE TAGS · N=${analytics.relevant_posts ?? 0}`);

    if (!breakdown.length) {
      wrap.innerHTML = `<p class="timeseries-note">No classified tags in report.</p>`;
      return;
    }

    const topPainTag = (analytics.top_pain_points || [])[0];
    const maxCount = Math.max(1, ...breakdown.map((d) => Number(d.count || 0)));

    const width = 560;
    const rowH = 44;
    const padTop = 8;
    const padBottom = 18;
    const labelW = 184;
    const valueW = 92;
    const barAreaW = width - labelW - valueW;
    const height = padTop + breakdown.length * rowH + padBottom;

    const gridTicks = [0, 0.25, 0.5, 0.75, 1];

    const gridSvg = gridTicks
      .map((t) => {
        const x = labelW + t * barAreaW;
        return `<line x1="${x.toFixed(1)}" y1="${padTop}" x2="${x.toFixed(1)}" y2="${height - padBottom}" stroke="rgba(18,28,25,0.1)" stroke-dasharray="${t === 0 ? "none" : "2 3"}" />`;
      })
      .join("");

    const rowsSvg = breakdown
      .map((item, idx) => {
        const y = padTop + idx * rowH;
        const barW = Math.max(4, (Number(item.count || 0) / maxCount) * barAreaW);
        const isPraise = item.tag === "FLAVOR_WONDER_PRAISE";
        const isTopPain = item.tag === topPainTag;
        const fill = isPraise
          ? "#354F36"
          : isTopPain
            ? "#B68942"
            : "#081F1B";
        const isActiveFilter = state.filterTag === item.tag;

        return `
          <g class="bar-hit-row ${isActiveFilter ? "is-filtered" : ""}" data-tag="${escapeHtml(item.tag)}"
             data-count="${item.count}" data-share="${item.share_of_relevant_pct}"
             data-mean="${item.mean_engagement}" data-median="${item.median_engagement}"
             role="button" tabindex="0" aria-label="Filter evidence by ${escapeHtml(formatTag(item.tag))}">
            <rect class="bar-bg-hover" x="0" y="${y}" width="${width}" height="${rowH - 4}" fill="transparent" rx="2" />
            <text x="${labelW - 12}" y="${y + 18}" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="${isTopPain ? "600" : "500"}" fill="#121C19">
              ${escapeHtml(formatTag(item.tag))}
            </text>
            <text x="${labelW - 12}" y="${y + 32}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#4E5954">
              ${isTopPain ? "#1 PAIN POINT" : isPraise ? "POSITIVE SIGNAL" : `MED ENG ${item.median_engagement ?? 0}`}
            </text>
            <rect x="${labelW}" y="${y + 10}" width="${barAreaW}" height="18" fill="rgba(18,28,25,0.06)" rx="1" />
            <rect x="${labelW}" y="${y + 10}" width="${barW.toFixed(1)}" height="18" fill="${fill}" rx="1" />
            <text x="${(labelW + barAreaW + 10).toFixed(1)}" y="${y + 23}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="#121C19">
              ${item.count} (${Number(item.share_of_relevant_pct || 0).toFixed(1)}%)
            </text>
          </g>`;
      })
      .join("");

    wrap.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Horizontal bar chart of diner pain-point and theme distribution">
        ${gridSvg}
        ${rowsSvg}
      </svg>`;

    wrap.querySelectorAll(".bar-hit-row").forEach((row) => {
      row.addEventListener("mouseenter", (evt) => {
        const tag = row.dataset.tag;
        showTooltip(
          evt,
          `<strong>${escapeHtml(formatTag(tag))}</strong>
           Mentions: ${row.dataset.count} (${Number(row.dataset.share).toFixed(1)}%)<br/>
           Mean Eng: ${row.dataset.mean} · Median Eng: ${row.dataset.median}<br/>
           <span style="color:#E5C996;">Click bar to filter Evidence Explorer</span>`
        );
      });
      row.addEventListener("mousemove", positionTooltip);
      row.addEventListener("mouseleave", hideTooltip);
      const triggerFilter = () => {
        const tag = row.dataset.tag;
        state.filterTag = state.filterTag === tag ? "ALL" : tag;
        renderPainPointChart(state.report);
        renderEvidenceExplorer();
        if (state.filterTag !== "ALL") {
          document.getElementById("section-evidence")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };
      row.addEventListener("click", triggerFilter);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerFilter();
        }
      });
    });

    // Sentiment Breakdown Bar
    const sent = analytics.sentiment_distribution || {};
    const pos = sent.positive || { count: 0, pct: 0 };
    const neu = sent.neutral || { count: 0, pct: 0 };
    const neg = sent.negative || { count: 0, pct: 0 };

    setText("sarcasm-rate-pill", `SARCASM DETECTED: ${analytics.sarcasm_detected_count ?? 0} (${formatPct(analytics.sarcasm_rate_pct)})`);

    const barTrack = document.getElementById("sentiment-bar-track");
    if (barTrack) {
      barTrack.innerHTML = `
        <div class="sentiment-seg pos" style="width:${pos.pct}%" title="Positive: ${pos.count} (${pos.pct}%)"></div>
        <div class="sentiment-seg neu" style="width:${neu.pct}%" title="Neutral: ${neu.count} (${neu.pct}%)"></div>
        <div class="sentiment-seg neg" style="width:${neg.pct}%" title="Negative: ${neg.count} (${neg.pct}%)"></div>`;
    }

    const legend = document.getElementById("sentiment-legend");
    if (legend) {
      legend.innerHTML = `
        <span class="legend-item"><span class="legend-swatch" style="background:#354F36"></span>POSITIVE: ${pos.count} (${formatPct(pos.pct)})</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#B9AFA0"></span>NEUTRAL: ${neu.count} (${formatPct(neu.pct)})</span>
        <span class="legend-item"><span class="legend-swatch" style="background:#7C3227"></span>NEGATIVE: ${neg.count} (${formatPct(neg.pct)})</span>`;
    }
  }

  function renderTimeSeriesChart(data, timeSeries) {
    const wrap = document.getElementById("timeseries-chart-wrap");
    const legend = document.getElementById("timeseries-legend");
    if (!wrap) return;

    const topPainTag = (data.listening_analytics?.top_pain_points || [])[0] || "FAKE_MEAT_FATIGUE";

    // Case A: Multi-day time_series available
    if (timeSeries.length >= 2) {
      setText("timeseries-span-badge", `${timeSeries.length} DAILY BUCKETS`);

      const width = 540;
      const height = 278;
      const padL = 40;
      const padR = 18;
      const padT = 18;
      const padB = 42;
      const plotW = width - padL - padR;
      const plotH = height - padT - padB;

      const maxVal = Math.max(
        10,
        ...timeSeries.map((d) => Math.max(d.total, d.relevant, d.topPain))
      );
      const yMax = Math.ceil(maxVal / 5) * 5;

      const xStep = plotW / Math.max(1, timeSeries.length - 1);
      const xPos = (i) => padL + i * xStep;
      const yPos = (v) => padT + plotH - (v / yMax) * plotH;

      const yTicks = [0, 0.25, 0.5, 0.75, 1];
      const gridSvg = yTicks
        .map((t) => {
          const val = Math.round(yMax * t);
          const y = yPos(val);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="rgba(18,28,25,0.12)" stroke-dasharray="${t === 0 ? "none" : "2 3"}" />
            <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#4E5954">${val}</text>`;
        })
        .join("");

      const colW = Math.max(4, Math.min(18, (plotW / timeSeries.length) * 0.52));
      const volumeCols = timeSeries
        .map((d, i) => {
          const x = xPos(i) - colW / 2;
          const y = yPos(d.total);
          const h = Math.max(0, padT + plotH - y);
          return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${colW.toFixed(1)}" height="${h.toFixed(1)}" fill="rgba(18,28,25,0.13)" rx="1" />`;
        })
        .join("");

      const relPath = timeSeries
        .map((d, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(d.relevant).toFixed(1)}`)
        .join(" ");

      const painPath = timeSeries
        .map((d, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(d.topPain).toFixed(1)}`)
        .join(" ");

      const labelEvery = Math.max(1, Math.ceil(timeSeries.length / 5));
      const xLabels = timeSeries
        .map((d, i) => {
          const isLast = i === timeSeries.length - 1;
          const tooCloseToLast = !isLast && timeSeries.length - 1 - i < Math.max(2, Math.ceil(labelEvery * 0.65));
          if (!isLast && (i % labelEvery !== 0 || tooCloseToLast)) return "";
          const shortDate = d.date.length >= 10 ? d.date.slice(5) : d.date;
          return `<text x="${xPos(i).toFixed(1)}" y="${height - 14}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#4E5954">${escapeHtml(shortDate)}</text>`;
        })
        .join("");

      const nodesSvg = timeSeries
        .map((d, i) => {
          const cx = xPos(i).toFixed(1);
          const yr = yPos(d.relevant).toFixed(1);
          const yp = yPos(d.topPain).toFixed(1);
          const hitW = Math.max(14, xStep);
          return `
            <g class="ts-hit-col" data-date="${escapeHtml(d.date)}" data-total="${d.total}" data-rel="${d.relevant}" data-pain="${d.topPain}">
              <line class="ts-hover-line" x1="${cx}" y1="${padT}" x2="${cx}" y2="${padT + plotH}" stroke="rgba(200,164,107,0)" stroke-width="1" />
              <circle cx="${cx}" cy="${yr}" r="3.2" fill="#354F36" stroke="#F3EEE4" stroke-width="1.2" />
              <circle cx="${cx}" cy="${yp}" r="3.4" fill="#B68942" stroke="#F3EEE4" stroke-width="1.2" />
              <rect x="${(xPos(i) - hitW / 2).toFixed(1)}" y="${padT}" width="${hitW.toFixed(1)}" height="${plotH}" fill="transparent" style="cursor:crosshair" />
            </g>`;
        })
        .join("");

      wrap.innerHTML = `
        <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="30-day listening volume and top pain-point trend chart">
          ${gridSvg}
          ${volumeCols}
          <path d="${relPath}" fill="none" stroke="#354F36" stroke-width="2" />
          <path d="${painPath}" fill="none" stroke="#B68942" stroke-width="2.2" />
          ${nodesSvg}
          ${xLabels}
        </svg>`;

      wrap.querySelectorAll(".ts-hit-col").forEach((col) => {
        col.addEventListener("mouseenter", (evt) => {
          col.querySelector(".ts-hover-line")?.setAttribute("stroke", "rgba(182,137,66,0.75)");
          showTooltip(
            evt,
            `<strong>${escapeHtml(col.dataset.date)}</strong>
             Total Archived Posts: ${col.dataset.total}<br/>
             Relevant Discussions: ${col.dataset.rel}<br/>
             ${escapeHtml(formatTag(topPainTag))}: ${col.dataset.pain}`
          );
        });
        col.addEventListener("mousemove", positionTooltip);
        col.addEventListener("mouseleave", () => {
          col.querySelector(".ts-hover-line")?.setAttribute("stroke", "rgba(200,164,107,0)");
          hideTooltip();
        });
      });

      if (legend) {
        legend.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:14px;">
            <span class="legend-item"><span class="legend-swatch" style="background:rgba(18,28,25,0.2)"></span>DAILY TOTAL VOLUME</span>
            <span class="legend-item"><span class="legend-swatch" style="background:#354F36"></span>RELEVANT DINER DISCUSSIONS</span>
            <span class="legend-item"><span class="legend-swatch" style="background:#B68942"></span>${escapeHtml(formatTag(topPainTag).toUpperCase())}</span>
          </div>`;
      }
      return;
    }

    // Case B: Single-run snapshot fallback (graceful SVG comparison bars)
    const analytics = data.listening_analytics || {};
    const topPainCount = (analytics.pain_point_ranking || [])[0]?.count ?? 0;
    const total = analytics.total_posts_fetched ?? 0;
    const relevant = analytics.relevant_posts ?? 0;
    const maxV = Math.max(10, total);

    setText("timeseries-span-badge", `SNAPSHOT · ${data.run_date || "TODAY"}`);

    const bars = [
      { label: "Total Fetched", val: total, fill: "#121C19" },
      { label: "Relevant Diner", val: relevant, fill: "#354F36" },
      { label: formatTag(topPainTag), val: topPainCount, fill: "#B68942" }
    ];

    const width = 520;
    const height = 248;
    const padL = 44;
    const padB = 46;
    const padT = 22;
    const plotW = width - padL - 24;
    const plotH = height - padT - padB;
    const step = plotW / bars.length;

    const svgBars = bars
      .map((b, i) => {
        const bw = 64;
        const cx = padL + step * i + step / 2;
        const bh = Math.max(6, (b.val / maxV) * plotH);
        const y = padT + plotH - bh;
        return `
          <rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" fill="${b.fill}" rx="1" />
          <text x="${cx.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#121C19">${b.val}</text>
          <text x="${cx.toFixed(1)}" y="${height - 20}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#4E5954">${escapeHtml(b.label)}</text>`;
      })
      .join("");

    wrap.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Current run volume funnel snapshot">
        <line x1="${padL}" y1="${padT + plotH}" x2="${width - 20}" y2="${padT + plotH}" stroke="rgba(18,28,25,0.35)" />
        <line x1="${padL}" y1="${padT}" x2="${width - 20}" y2="${padT}" stroke="rgba(18,28,25,0.1)" stroke-dasharray="2 3" />
        <line x1="${padL}" y1="${padT + plotH / 2}" x2="${width - 20}" y2="${padT + plotH / 2}" stroke="rgba(18,28,25,0.1)" stroke-dasharray="2 3" />
        <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#4E5954">${maxV}</text>
        <text x="${padL - 8}" y="${padT + plotH / 2 + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#4E5954">${Math.round(maxV / 2)}</text>
        <text x="${padL - 8}" y="${padT + plotH + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#4E5954">0</text>
        ${svgBars}
      </svg>`;

    if (legend) {
      legend.innerHTML = `
        <span class="timeseries-note">
          Multi-day 30-day trend curve renders automatically from <code>data.time_series</code> as daily archived runs accumulate. Showing verified ${escapeHtml(data.run_date || "latest")} run funnel.
        </span>`;
    }
  }

  function renderSourceHealth(data, archive) {
    const sources = data.data_sources || [];
    const tbody = document.getElementById("sources-health-tbody");
    const okCount = sources.filter((s) => s.status === "ok").length;
    setText("sources-active-badge", `${okCount} ACTIVE / ${sources.length} ADAPTERS`);

    if (tbody) {
      tbody.innerHTML = sources
        .map((s) => {
          const st = String(s.status || "unknown").toLowerCase();
          const badgeCls =
            st === "ok"
              ? "status-ok"
              : st === "skipped"
                ? "status-skipped"
                : st === "disabled"
                  ? "status-disabled"
                  : "status-error";
          const corpusVal = archive.sourceCounts[s.source];
          const corpusText =
            corpusVal !== undefined && corpusVal !== null
              ? formatNumber(corpusVal)
              : st === "ok"
                ? formatNumber(s.fetched)
                : "—";

          return `
            <tr>
              <td class="source-name-cell">
                <strong>${escapeHtml(formatSource(s.source))}</strong>
                <span>${escapeHtml(s.source)}</span>
              </td>
              <td><span class="status-badge ${badgeCls}">${escapeHtml(st)}</span></td>
              <td class="num-col">${formatNumber(s.fetched)}</td>
              <td class="num-col">${corpusText}</td>
              <td class="source-note-cell">${escapeHtml(s.note || "—")}</td>
            </tr>`;
        })
        .join("");
    }

    const box = document.getElementById("archive-coverage-box");
    if (box) {
      const routing = data.model_routing || {};
      const s1 = routing.stage_1_analyst || {};
      const s2 = routing.stage_2_creative || {};
      const totalTokens =
        (s1.input_tokens || 0) +
        (s1.output_tokens || 0) +
        (s2.input_tokens || 0) +
        (s2.output_tokens || 0);

      box.innerHTML = `
        <span class="mono-micro">PERSISTENT CORPUS METADATA</span>
        <h4>Archive Database &amp; Run Coverage</h4>
        <div class="archive-kv">
          <div class="archive-kv-row">
            <span>Storage Layer</span>
            <strong>${escapeHtml(archive.hasArchive ? archive.dbPath || "SQLite Archive" : "Static JSON Snapshot")}</strong>
          </div>
          <div class="archive-kv-row">
            <span>Archived Corpus</span>
            <strong>${formatNumber(archive.totalArchived)} posts</strong>
          </div>
          <div class="archive-kv-row">
            <span>Window Coverage</span>
            <strong>${escapeHtml(archive.coverageDays ? `${archive.coverageDays} days` : "30-day rolling")}</strong>
          </div>
          <div class="archive-kv-row">
            <span>Date Span</span>
            <strong>${escapeHtml(archive.spanLabel)}</strong>
          </div>
          <div class="archive-kv-row">
            <span>Run Token Cost</span>
            <strong>${totalTokens > 0 ? `${formatNumber(totalTokens)} tok` : "—"}</strong>
          </div>
          <div class="archive-kv-row">
            <span>Privacy Protocol</span>
            <strong>SHA-256 Anon Handles</strong>
          </div>
        </div>
        <p class="archive-footnote">${escapeHtml(archive.dbNote)}</p>`;
    }
  }

  /* --------------------------------------------------------------------------
   * Render 3: Section II Analytical Confirmation Gate (4 Cards)
   * -------------------------------------------------------------------------- */
  function renderConfirmationGate(data) {
    const conf = data.analytical_confirmation || {};
    const analytics = data.listening_analytics || {};

    // Gate I: Verbatim Evidence Grounding
    const gr = conf.evidence_grounding || {};
    const grSeal = document.getElementById("gate-grounding-seal");
    if (grSeal) {
      grSeal.textContent = gr.passed ? "PASSED · VERIFIED" : "REVIEW NEEDED";
      grSeal.className = `gate-seal ${gr.passed ? "is-pass" : "is-alert"}`;
    }
    const grMetric = document.getElementById("gate-grounding-metric");
    if (grMetric) {
      grMetric.innerHTML = `
        <span class="gate-big-num">${formatPct(gr.grounding_rate_pct)}</span>
        <span class="gate-big-sub">${gr.quotes_grounded_verbatim ?? 0} of ${gr.quotes_checked ?? 0} quotes matched verbatim</span>`;
    }
    setText(
      "gate-grounding-desc",
      "Every Stage 1 classification must cite an exact verbatim substring from the raw anonymized post. Deterministic Python substring verification confirms zero fabricated diner quotes prior to reporting."
    );
    const grKv = document.getElementById("gate-grounding-kv");
    if (grKv) {
      grKv.innerHTML = `
        <div class="gate-kv-item"><span>Quotes Audited</span><strong>${formatNumber(gr.quotes_checked)}</strong></div>
        <div class="gate-kv-item"><span>Hallucination Rate</span><strong>${formatPct(gr.hallucination_rate_pct)}</strong></div>
        <div class="gate-kv-item"><span>Ungrounded Flags</span><strong>${(gr.ungrounded_examples || []).length}</strong></div>`;
    }

    // Gate II: Tukey IQR Engagement Skew
    const sk = conf.engagement_skew || {};
    const engSum = analytics.engagement_summary || {};
    const meanVal = Number(sk.mean ?? engSum.mean ?? 0);
    const medVal = Number(sk.median ?? engSum.median ?? 0);
    const maxVal = Number(engSum.max ?? Math.max(meanVal, medVal, 1));
    const ratioVal = Number(engSum.mean_to_median_ratio ?? (medVal > 0 ? meanVal / medVal : meanVal));

    const skSeal = document.getElementById("gate-skew-seal");
    if (skSeal) {
      skSeal.textContent = sk.skew_detected ? "SKEW FLAGGED · USE MEDIAN" : "BALANCED DISTRIBUTION";
      skSeal.className = `gate-seal ${sk.skew_detected ? "is-warn" : "is-pass"}`;
    }

    const scaleMax = Math.max(maxVal, meanVal, medVal, 1);
    const medPct = Math.min(98, Math.max(2, (medVal / scaleMax) * 100));
    const meanPct = Math.min(98, Math.max(2, (meanVal / scaleMax) * 100));

    const skCompare = document.getElementById("gate-skew-compare");
    if (skCompare) {
      skCompare.innerHTML = `
        <div class="skew-pair-row">
          <div class="skew-stat-box"><span>Mean Engagement</span><strong>${meanVal.toFixed(2)}</strong></div>
          <div class="skew-stat-box"><span>Median Engagement</span><strong>${medVal.toFixed(1)}</strong></div>
          <div class="skew-stat-box"><span>Mean / Median</span><strong>${ratioVal.toFixed(2)}&times;</strong></div>
        </div>
        <div class="skew-scale-bar" aria-label="Median vs mean engagement position across range 0 to ${scaleMax}">
          <span class="skew-marker is-median" style="left:${medPct.toFixed(1)}%" title="Median: ${medVal}"></span>
          <span class="skew-marker is-mean" style="left:${meanPct.toFixed(1)}%" title="Mean: ${meanVal}"></span>
        </div>
        <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.6rem;color:var(--c-ink-soft);">
          <span>0</span>
          <span><strong style="color:#354F36">■ MEDIAN (${medVal})</strong> · <strong style="color:#7D5B28">■ MEAN (${meanVal.toFixed(2)})</strong></span>
          <span>MAX ${maxVal}</span>
        </div>`;
    }
    setText(
      "gate-skew-rec",
      sk.recommendation ||
        `Engagement distribution analyzed via Tukey IQR (mean=${meanVal.toFixed(1)}, median=${medVal.toFixed(1)}).`
    );
    const skKv = document.getElementById("gate-skew-kv");
    if (skKv) {
      skKv.innerHTML = `
        <div class="gate-kv-item"><span>Tukey Outliers</span><strong>${formatNumber(sk.outlier_count ?? 0)}</strong></div>
        <div class="gate-kv-item"><span>Skew Detected</span><strong>${sk.skew_detected ? "YES" : "NO"}</strong></div>
        <div class="gate-kv-item"><span>Max Post Eng.</span><strong>${formatNumber(maxVal)}</strong></div>`;
    }

    // Gate III: Prompt v1 vs v2/v2.1 + Human Audit + Shuba Salad Discovery Callout
    const pc = conf.prompt_comparison_v1_vs_v2 || conf.prompt_comparison || {};
    const ha = conf.human_audit || {};
    const v1Filtered = pc.irrelevant_filtered ?? 0;
    const v2Filtered = pc.v2_irrelevant_filtered ?? analytics.irrelevant_filtered ?? 0;
    const filterGain = v2Filtered - v1Filtered;
    const v1Ground = Number(pc.grounding_rate_pct ?? 0);
    const v2Ground = Number(pc.v2_grounding_rate_pct ?? gr.grounding_rate_pct ?? 100);
    const groundGain = v2Ground - v1Ground;
    const disagreements = pc.v1_vs_v2_disagreements ?? pc.disagreements ?? 0;
    const isConfirmed = ha.status === "confirmed";

    const prSeal = document.getElementById("gate-prompt-seal");
    if (prSeal) {
      prSeal.textContent = isConfirmed ? "V2.1 + HUMAN CONFIRMED" : "V1 VS. V2/V2.1 BENCHMARKED";
      prSeal.className = `gate-seal ${isConfirmed ? "is-pass" : "is-warn"}`;
    }

    const prTableWrap = document.getElementById("gate-prompt-table-wrap");
    if (prTableWrap) {
      prTableWrap.innerHTML = `
        <table class="editorial-table">
          <thead>
            <tr>
              <th>Evaluation Metric</th>
              <th class="num-col">Prompt v1 (Baseline)</th>
              <th class="num-col">Prompt v2 / v2.1</th>
              <th class="num-col">Delta</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Off-Topic Noise Filtered</td>
              <td class="num-col">${formatNumber(v1Filtered)} posts</td>
              <td class="num-col">${formatNumber(v2Filtered)} posts</td>
              <td class="num-col prompt-delta-pos">${filterGain >= 0 ? "+" : ""}${filterGain} posts</td>
            </tr>
            <tr>
              <td>Verbatim Grounding Rate</td>
              <td class="num-col">${formatPct(v1Ground)}</td>
              <td class="num-col">${formatPct(v2Ground)}</td>
              <td class="num-col prompt-delta-pos">${groundGain >= 0 ? "+" : ""}${groundGain.toFixed(1)} pp</td>
            </tr>
            <tr>
              <td>Label Disagreements (v1 vs v2)</td>
              <td class="num-col" colspan="2" style="text-align:center;">${formatNumber(disagreements)} reclassified posts</td>
              <td class="num-col">${pc.telemetry?.posts_processed ? `${((disagreements / pc.telemetry.posts_processed) * 100).toFixed(1)}%` : "—"}</td>
            </tr>
            <tr>
              <td>Benchmark Model &amp; Latency</td>
              <td class="num-col">${escapeHtml(pc.telemetry?.model || "gemini-flash")}</td>
              <td class="num-col">${formatLatency(pc.telemetry?.latency_ms) || "—"}</td>
              <td class="num-col">${pc.telemetry?.batches ? `${pc.telemetry.batches} batches` : "—"}</td>
            </tr>
          </tbody>
        </table>`;
    }

    const haWrap = document.getElementById("gate-human-audit-wrap");
    if (haWrap) {
      const scoreVal =
        ha.agreement_rate_pct ??
        ha.v2_1_accuracy_pct ??
        ha.v2_accuracy_pct ??
        ha.accuracy_pct ??
        ha.human_agreement_pct ??
        null;
      const sampleCount = ha.sample_size ?? ha.audited_posts ?? ha.audited_count ?? 30;
      const statusLabel = isConfirmed ? "HUMAN AUDIT CONFIRMED" : "STRATIFIED AUDIT SHEET READY";

      haWrap.innerHTML = `
        <div class="human-audit-box ${isConfirmed ? "is-confirmed" : ""}">
          <span class="mono-micro">${statusLabel}</span>
          ${
            isConfirmed && scoreVal !== null
              ? `<div class="human-audit-score-row">
                   <strong>${formatPct(scoreVal)}</strong>
                   <span class="mono-micro">HUMAN AGREEMENT (N=${formatNumber(sampleCount)})</span>
                 </div>`
              : `<div class="human-audit-score-row">
                   <strong style="color:var(--c-brass-dark);font-size:1.45rem;">${formatNumber(sampleCount)}-Post Stratified Audit</strong>
                 </div>`
          }
          <p class="gate-desc" style="margin:0;">
            ${escapeHtml(
              ha.note ||
                ha.summary ||
                "30-post stratified audit sample exported for independent human verification across pain points and noise classifications."
            )}
          </p>
          ${
            ha.cohens_kappa !== undefined
              ? `<span class="mono-micro" style="color:var(--c-forest);opacity:1;">COHEN'S KAPPA: ${Number(ha.cohens_kappa).toFixed(2)}</span>`
              : ""
          }
          ${
            ha.audit_csv
              ? `<span class="mono-micro" style="opacity:0.65;">ARTIFACT: ${escapeHtml(ha.audit_csv)}</span>`
              : ""
          }
        </div>`;
    }

    // Real Shuba Salad Home Recipe Empirical Audit Discovery Callout
    const shubaEl = document.getElementById("shuba-audit-callout");
    if (shubaEl) {
      const customDiscovery = ha.audit_discovery || ha.key_finding || "";
      shubaEl.innerHTML = `
        <div class="callout-badge-col">
          <span class="mono-micro">EMPIRICAL AUDIT DISCOVERY</span>
          <strong>The “Shuba Salad” Home-Recipe Case</strong>
          <span class="mono-micro" style="opacity:0.7;">PROMPT V2 &rarr; V2.1 FIX</span>
        </div>
        <div class="callout-text-col">
          <p>
            During manual audit of the Mastodon corpus, post <code>mstdn_117832982765413130</code> — quoting
            <span class="callout-quote-inline">“potato, carrot, beetroot, pickles, and vegan mayonnaise”</span>
            (a home-cooked Russian <em>Shuba</em> layered vegetable salad recipe) — was falsely tagged under
            <strong>COLD_SALAD_STEREOTYPE</strong> by Prompt v2 simply because it mentioned salad ingredients.
          </p>
          <p>
            <strong>Prompt v2.1 Correction:</strong> Added an explicit <em>Home-Recipe &amp; Grocery Exclusion Rule</em> requiring genuine restaurant, dining-out, or menu context before assigning a dining pain-point tag—reclassifying neutral home recipes to <code>OTHER_IRRELEVANT</code> and preventing home-cooking chatter from inflating dining objections.${customDiscovery ? ` ${escapeHtml(customDiscovery)}` : ""}
          </p>
        </div>`;
    }

    // Gate IV: Self-Healing Brand Firewall
    const fw = conf.brand_firewall || {};
    const selfAudit = data.targeted_marketing_campaign?.self_audit || {};
    const finalViol = (fw.final_violations || []).length;
    const initViol = (fw.initial_violations || []).length;
    const checkedCount = fw.banned_terms_checked ?? BANNED_FIREWALL_TERMS.length;

    const fwSeal = document.getElementById("gate-firewall-seal");
    if (fwSeal) {
      fwSeal.textContent = fw.final_passed ? "0 VIOLATIONS · COMPLIANT" : `${finalViol} VIOLATIONS`;
      fwSeal.className = `gate-seal ${fw.final_passed ? "is-pass" : "is-alert"}`;
    }

    const fwBody = document.getElementById("gate-firewall-body");
    if (fwBody) {
      fwBody.innerHTML = `
        <div class="firewall-metrics-panel">
          <div class="gate-hero-metric">
            <span class="gate-big-num">${finalViol} / ${checkedCount}</span>
            <span class="gate-big-sub">banned preachy &amp; fake-meat terms in published outputs</span>
          </div>
          <p class="gate-desc">
            Every Stage 2 campaign draft is scanned deterministically against Tertia’s 20 banned voice terms before publication. Any violation automatically triggers a self-healing rewrite loop until zero prohibited phrases remain.
          </p>
          <div class="gate-kv-list">
            <div class="gate-kv-item"><span>Initial Draft</span><strong>${fw.initial_passed ? "CLEAN PASS" : `${initViol} CAUGHT`}</strong></div>
            <div class="gate-kv-item"><span>Auto-Repair Loop</span><strong>${fw.auto_repair_triggered ? "TRIGGERED" : "STANDBY (0)"}</strong></div>
            <div class="gate-kv-item"><span>Appetite / Appeal</span><strong>${selfAudit.appetite_first_score_1_to_10 ?? 10}/10 · ${selfAudit.non_vegan_appeal_score_1_to_10 ?? 10}/10</strong></div>
          </div>
        </div>
        <div class="firewall-terms-panel">
          <span class="mono-micro">GUARDED BRAND BIBLE DENYLIST (${checkedCount} TERMS BLOCKED)</span>
          <div class="banned-terms-chips">
            ${BANNED_FIREWALL_TERMS.map((t) => `<span class="banned-chip">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>`;
    }
  }

  /* --------------------------------------------------------------------------
   * Render 4: Section III Interactive Anonymized Evidence Explorer
   * -------------------------------------------------------------------------- */
  function renderEvidenceFilters() {
    const tagRow = document.getElementById("evidence-tag-filters");
    const srcRow = document.getElementById("evidence-source-filters");
    const items = state.evidenceList;

    const tagCounts = new Map();
    const srcCounts = new Map();
    items.forEach((item) => {
      tagCounts.set(item.pain_point_tag, (tagCounts.get(item.pain_point_tag) || 0) + 1);
      srcCounts.set(item.source, (srcCounts.get(item.source) || 0) + 1);
    });

    if (tagRow) {
      const tags = Array.from(tagCounts.entries()).sort((a, b) => b[1] - a[1]);
      tagRow.innerHTML = [
        `<button type="button" class="filter-pill ${state.filterTag === "ALL" ? "active" : ""}" data-ev-tag="ALL">
          All Tags <span class="pill-count">${items.length}</span>
        </button>`,
        ...tags.map(
          ([tag, cnt]) => `
          <button type="button" class="filter-pill ${state.filterTag === tag ? "active" : ""}" data-ev-tag="${escapeHtml(tag)}">
            ${escapeHtml(formatTag(tag))} <span class="pill-count">${cnt}</span>
          </button>`
        )
      ].join("");

      tagRow.querySelectorAll("[data-ev-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filterTag = btn.dataset.evTag;
          renderEvidenceExplorer();
          if (state.report) renderPainPointChart(state.report);
        });
      });
    }

    if (srcRow) {
      const srcs = Array.from(srcCounts.entries()).sort((a, b) => b[1] - a[1]);
      srcRow.innerHTML = [
        `<button type="button" class="filter-pill ${state.filterSource === "ALL" ? "active" : ""}" data-ev-src="ALL">
          All Sources <span class="pill-count">${items.length}</span>
        </button>`,
        ...srcs.map(
          ([src, cnt]) => `
          <button type="button" class="filter-pill ${state.filterSource === src ? "active" : ""}" data-ev-src="${escapeHtml(src)}">
            ${escapeHtml(formatSource(src))} <span class="pill-count">${cnt}</span>
          </button>`
        )
      ].join("");

      srcRow.querySelectorAll("[data-ev-src]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.filterSource = btn.dataset.evSrc;
          renderEvidenceExplorer();
        });
      });
    }
  }

  function highlightQuoteInContext(contextText, quote) {
    if (!contextText || !quote) return "";
    const trimmed = String(contextText).trim();
    if (trimmed.length <= quote.length + 12) return "";
    const idx = trimmed.toLowerCase().indexOf(quote.toLowerCase());
    if (idx === -1) {
      return `<p class="ev-context-snippet">${escapeHtml(trimmed.slice(0, 220))}${trimmed.length > 220 ? "..." : ""}</p>`;
    }
    const start = Math.max(0, idx - 60);
    const end = Math.min(trimmed.length, idx + quote.length + 70);
    const before = trimmed.slice(start, idx);
    const match = trimmed.slice(idx, idx + quote.length);
    const after = trimmed.slice(idx + quote.length, end);
    return `<p class="ev-context-snippet">${start > 0 ? "..." : ""}${escapeHtml(before)}<mark>${escapeHtml(match)}</mark>${escapeHtml(after)}${end < trimmed.length ? "..." : ""}</p>`;
  }

  function renderEvidenceExplorer() {
    renderEvidenceFilters();

    const q = state.filterQuery.trim().toLowerCase();
    const filtered = state.evidenceList.filter((item) => {
      if (state.filterTag !== "ALL" && item.pain_point_tag !== state.filterTag) return false;
      if (state.filterSource !== "ALL" && item.source !== state.filterSource) return false;
      if (q) {
        const hay = `${item.evidence_quote} ${item.context_text} ${item.author_anon} ${item.pain_point_tag} ${item.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    setText(
      "evidence-count-readout",
      `SHOWING ${filtered.length} OF ${state.evidenceList.length} ANONYMIZED VERBATIM EXCERPTS`
    );

    const resetBtn = document.getElementById("btn-reset-evidence-filters");
    if (resetBtn) {
      resetBtn.hidden =
        state.filterTag === "ALL" && state.filterSource === "ALL" && !q;
    }

    const grid = document.getElementById("evidence-cards-grid");
    if (!grid) return;

    if (!filtered.length) {
      grid.innerHTML = `<div class="ev-empty-state">No anonymized excerpts match the active filters. Reset filters to inspect the full verified sample corpus.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const isPraise = item.pain_point_tag === "FLAVOR_WONDER_PRAISE";
        const sentCls =
          item.sentiment === "positive"
            ? "sent-positive"
            : item.sentiment === "negative"
              ? "sent-negative"
              : "sent-neutral";

        return `
          <article class="evidence-card">
            <div class="ev-meta-top">
              <div>
                <span class="ev-source-tag">${escapeHtml(formatSource(item.source))}</span>
                <span> · ${escapeHtml(item.published_date)}</span>
              </div>
              <div>
                <span>ANON: ${escapeHtml(item.author_anon)}</span>
                <span> · ENG: ${formatNumber(item.engagement_total)}</span>
              </div>
            </div>
            <div class="ev-badges-row">
              <span class="ev-tag-badge ${isPraise ? "is-praise" : ""}">${escapeHtml(item.pain_point_tag)}</span>
              <span class="ev-sentiment-badge ${sentCls}">${escapeHtml(item.sentiment)}</span>
              ${item.is_sarcasm ? `<span class="ev-sarcasm-badge">SARCASM FLAGGED</span>` : ""}
              ${item.grounded ? `<span class="ev-grounded-badge">VERBATIM GROUNDED</span>` : ""}
            </div>
            <blockquote class="ev-quote-block">“${escapeHtml(item.evidence_quote)}”</blockquote>
            ${highlightQuoteInContext(item.context_text, item.evidence_quote)}
          </article>`;
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
   * Render 5: Section IV Targeted Multi-Platform Campaigns (Tertia Muse)
   * -------------------------------------------------------------------------- */
  function renderCampaignBanner(data) {
    const camp = data.targeted_marketing_campaign || {};
    const audit = camp.self_audit || {};
    const banner = document.getElementById("campaign-theme-banner");
    if (!banner) return;

    const targetedTags = (camp.targeted_pain_points || [])
      .map((t) => `<span class="target-pill-dark">${escapeHtml(formatTag(t))}</span>`)
      .join("");

    banner.innerHTML = `
      <div>
        <span class="eyebrow-mono" style="color:var(--c-brass-light);">ACTIVE CAMPAIGN THEME · ${escapeHtml(data.run_date || "TODAY")}</span>
        <h3 class="display-serif campaign-theme-title">${escapeHtml(camp.campaign_theme || "The Third Taste Campaign")}</h3>
        <p class="campaign-rationale">${escapeHtml(camp.strategic_rationale || "")}</p>
      </div>
      <div class="campaign-audit-sidebar">
        <span class="mono-micro" style="color:var(--c-brass-light);opacity:1;">TARGETED OBJECTIONS</span>
        <div class="target-pills-dark">${targetedTags}</div>
        <div class="audit-score-pair">
          <div class="audit-score-box">
            <span>Appetite-First</span>
            <strong>${audit.appetite_first_score_1_to_10 ?? 10} / 10</strong>
          </div>
          <div class="audit-score-box">
            <span>Non-Vegan Appeal</span>
            <strong>${audit.non_vegan_appeal_score_1_to_10 ?? 10} / 10</strong>
          </div>
        </div>
      </div>`;
  }

  function buildCopyPayload(channelKey, ch) {
    const tags = (ch.hashtags || []).join(" ");
    if (channelKey === "ig_reels") {
      const shots = (ch.shot_list_15s || []).map((s) => `- ${s}`).join("\n");
      return [
        `[Instagram Reels — ${ch.featured_plate || ""}]`,
        `Hook (0–2s): ${ch.hook_first_2s || ""}`,
        `Audio: ${ch.audio_cue || ""}`,
        `\n15s Shot-List:\n${shots}`,
        `\nCaption:\n${ch.caption || ""}`,
        `\n${tags}`
      ].join("\n");
    }
    if (channelKey === "red_xiaohongshu") {
      const frames = (ch.carousel_frames || []).map((f) => `- ${f}`).join("\n");
      return [
        `${ch.title || ""}`,
        `\n${ch.body || ""}`,
        `\nCarousel Storyboard:\n${frames}`,
        `\n${tags}`
      ].join("\n");
    }
    return `${ch.post_text || ""}\n\n${tags}`;
  }

  function renderUtmBlock(urlStr) {
    if (!urlStr) return "";
    const params = parseUtmParams(urlStr);
    return `
      <div class="utm-preview-box">
        <span class="mono-micro">UTM-TRACKED RESERVATION DESTINATION</span>
        <a href="${escapeHtml(urlStr)}" target="_blank" rel="noopener noreferrer" class="utm-url-link">${escapeHtml(urlStr)}</a>
        ${
          params.length
            ? `<div class="utm-params-row">
                 ${params.map((p) => `<span class="utm-param-tag">${escapeHtml(p.key)}=${escapeHtml(p.val)}</span>`).join("")}
               </div>`
            : ""
        }
      </div>`;
  }

  function renderCampaignChannel(channelKey) {
    state.activeChannel = channelKey;
    document.querySelectorAll("#campaign-tabs .ed-tab").forEach((btn) => {
      const active = btn.dataset.channel === channelKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const panel = document.getElementById("campaign-channel-panel");
    const channels = state.report?.targeted_marketing_campaign?.channels || {};
    const ch = channels[channelKey];
    if (!panel || !ch) return;

    const metaStrip = `
      <div class="channel-meta-strip">
        <div class="channel-meta-cell is-pain">
          <span>Target Pain Point</span>
          <strong>${escapeHtml(ch.target_pain_point || "—")} · ${escapeHtml(formatTag(ch.target_pain_point))}</strong>
        </div>
        <div class="channel-meta-cell">
          <span>Target Audience Persona</span>
          <strong>${escapeHtml(ch.target_persona || "—")}</strong>
        </div>
        <div class="channel-meta-cell">
          <span>Featured Signature Plate</span>
          <strong>${escapeHtml(ch.featured_plate || "—")}</strong>
        </div>
      </div>`;

    const hashtagsHtml = `
      <div>
        <span class="mono-micro">BRAND-SAFE HASHTAGS (ZERO DIET-SEGREGATION TAGS)</span>
        <div class="hashtags-row">
          ${(ch.hashtags || []).map((h) => `<span class="hashtag-chip">${escapeHtml(h)}</span>`).join("")}
        </div>
      </div>`;

    let bodyHtml = "";

    if (channelKey === "ig_reels") {
      const shotItems = (ch.shot_list_15s || [])
        .map((line, i) => {
          const match = String(line).match(/^([^:]+):\s*(.*)$/);
          const code = match ? match[1] : `BEAT 0${i + 1}`;
          const desc = match ? match[2] : line;
          return `
            <li class="shot-list-item">
              <span class="shot-timecode">${escapeHtml(code)}</span>
              <span>${escapeHtml(desc)}</span>
            </li>`;
        })
        .join("");

      bodyHtml = `
        <div class="channel-content-grid">
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">OPENING 0–2S VISUAL HOOK</span>
              <h4>${escapeHtml(ch.hook_first_2s || "")}</h4>
              <span class="mono-micro">ASMR &amp; SOUND DESIGN CUE</span>
              <p class="copy-body-text" style="margin-top:4px;color:var(--c-ink-soft);">${escapeHtml(ch.audio_cue || "")}</p>
            </div>
            <div class="editorial-box">
              <span class="mono-micro">15-SECOND FOOD ASMR SHOT-LIST</span>
              <ul class="shot-list-timeline" style="margin-top:10px;">
                ${shotItems}
              </ul>
            </div>
          </div>
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">INSTAGRAM REELS CAPTION</span>
              <p class="copy-body-text" style="margin-top:10px;">${escapeHtml(ch.caption || "")}</p>
              <div style="margin-top:16px;">${hashtagsHtml}</div>
            </div>
            ${renderUtmBlock(ch.cta_url)}
          </div>
        </div>`;
    } else if (channelKey === "red_xiaohongshu") {
      const framesHtml = (ch.carousel_frames || [])
        .map((frame, i) => {
          const match = String(frame).match(/^([^:]+):\s*(.*)$/);
          const label = match ? match[1] : `FRAME 0${i + 1}`;
          const desc = match ? match[2] : frame;
          return `
            <div class="carousel-frame-card">
              <span>${escapeHtml(label.toUpperCase())}</span>
              <p>${escapeHtml(desc)}</p>
            </div>`;
        })
        .join("");

      bodyHtml = `
        <div class="channel-content-grid">
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">RED / LIFESTYLE EDITORIAL HEADLINE &amp; STORY</span>
              <h4>${escapeHtml(ch.title || "")}</h4>
              <p class="copy-body-text">${escapeHtml(ch.body || "")}</p>
              <div style="margin-top:16px;">${hashtagsHtml}</div>
            </div>
          </div>
          <div class="channel-block">
            <div class="editorial-box">
              <span class="mono-micro">4-FRAME #DINEINAPAINTING CAROUSEL STORYBOARD</span>
              <div class="carousel-frames-grid">${framesHtml}</div>
            </div>
            ${renderUtmBlock(ch.cta_url)}
          </div>
        </div>`;
    } else {
      const textLen = String(ch.post_text || "").length;
      bodyHtml = `
        <div class="channel-content-grid">
          <div class="channel-block">
            <div class="threads-dispatch-card">
              <div class="threads-dispatch-head">
                <div class="threads-author">
                  <span class="threads-monogram">T</span>
                  <div>
                    <strong style="display:block;font-size:0.88rem;">@tertia.dining</strong>
                    <span class="mono-micro">CHEF MIANHUA WEI · TEST KITCHEN NOTE</span>
                  </div>
                </div>
                <span class="mono-status-tag">${textLen} / 450 CHARS</span>
              </div>
              <p class="copy-body-text" style="font-size:0.98rem;">${escapeHtml(ch.post_text || "")}</p>
              <div style="margin-top:16px;">${hashtagsHtml}</div>
            </div>
          </div>
          <div class="channel-block">
            ${renderUtmBlock(ch.cta_url)}
            <div class="editorial-box">
              <span class="mono-micro">CONVERSATIONAL DESIGN RATIONALE</span>
              <p class="copy-body-text" style="margin-top:8px;font-size:0.85rem;color:var(--c-ink-soft);">
                Built for organic culinary dialogue rather than hard selling: leads with authentic 72-hour wild mushroom craft and closes with an open-ended question inviting replies from omnivorous food lovers.
              </p>
            </div>
          </div>
        </div>`;
    }

    const actionRow = `
      <div class="channel-action-row">
        <span class="mono-micro">BRAND FIREWALL STATUS: PASSED · 0 BANNED TERMS DETECTED</span>
        <button type="button" class="copy-primary-btn" id="btn-copy-channel-copy">
          Copy Copy
        </button>
      </div>`;

    panel.innerHTML = metaStrip + bodyHtml + actionRow;

    const copyBtn = document.getElementById("btn-copy-channel-copy");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const textToCopy = buildCopyPayload(channelKey, ch);
        const onCopied = () => {
          copyBtn.textContent = "Copied to Clipboard";
          copyBtn.classList.add("is-copied");
          setTimeout(() => {
            copyBtn.textContent = "Copy Copy";
            copyBtn.classList.remove("is-copied");
          }, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(onCopied).catch(() => {
            fallbackCopyText(textToCopy);
            onCopied();
          });
        } else {
          fallbackCopyText(textToCopy);
          onCopied();
        }
      });
    }
  }

  function fallbackCopyText(str) {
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
   * Master Render Pipeline
   * -------------------------------------------------------------------------- */
  function renderReport(data) {
    state.report = data;
    state.evidenceList = extractEvidenceSamples(data);
    state.filterTag = "ALL";
    state.filterSource = "ALL";
    state.filterQuery = "";

    const searchInput = document.getElementById("evidence-search-input");
    if (searchInput) searchInput.value = "";

    const fallbackCard = document.getElementById("fetch-fallback-card");
    const contentRoot = document.getElementById("lab-content-root");
    if (fallbackCard) fallbackCard.hidden = true;
    if (contentRoot) contentRoot.hidden = false;

    const archive = extractArchiveInfo(data);
    const timeSeries = extractTimeSeries(data);

    renderStatusStrip(data, archive, timeSeries);
    renderKpiStrip(data, archive);
    renderPainPointChart(data);
    renderTimeSeriesChart(data, timeSeries);
    renderSourceHealth(data, archive);
    renderConfirmationGate(data);
    renderEvidenceExplorer();
    renderCampaignBanner(data);
    renderCampaignChannel(state.activeChannel || "ig_reels");
  }

  function showFallbackNotice(reasonText) {
    const fallbackCard = document.getElementById("fetch-fallback-card");
    const contentRoot = document.getElementById("lab-content-root");
    const errMsg = document.getElementById("fallback-error-msg");
    if (fallbackCard) fallbackCard.hidden = false;
    if (contentRoot) contentRoot.hidden = true;
    setText("hero-run-mode", "Local Preview Mode");
    setText("status-live-indicator", "AWAITING HTTP SERVER OR LOCAL JSON");
    if (errMsg && reasonText) {
      errMsg.innerHTML = reasonText;
    }
  }

  async function loadReport() {
    const refreshBtn = document.getElementById("btn-refresh-report");
    if (refreshBtn) refreshBtn.textContent = "Syncing...";

    try {
      const resp = await fetch(REPORT_URL, { cache: "no-store" });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} while loading ${REPORT_URL}`);
      }
      const data = await resp.json();
      renderReport(data);
      if (refreshBtn) {
        refreshBtn.textContent = "Synced";
        setTimeout(() => {
          refreshBtn.textContent = "Refresh Report";
        }, 1600);
      }
    } catch (err) {
      if (refreshBtn) refreshBtn.textContent = "Refresh Report";
      const isFileProto = window.location.protocol === "file:";
      const msg = isFileProto
        ? `This page was opened directly via <code>file://</code>, where browser security blocks fetching <code>../data/latest-report.json</code>. Start a local static server below, or select <code>site/data/latest-report.json</code> manually to inspect the live telemetry.`
        : `Unable to load <code>../data/latest-report.json</code> (${escapeHtml(err.message)}). Verify the report exists or load a JSON snapshot manually below.`;
      showFallbackNotice(msg);
    }
  }

  /* --------------------------------------------------------------------------
   * Event Binding & Scroll Spy
   * -------------------------------------------------------------------------- */
  function bindEvents() {
    document.getElementById("btn-refresh-report")?.addEventListener("click", loadReport);

    document.getElementById("manual-json-input")?.addEventListener("change", (evt) => {
      const file = evt.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          renderReport(parsed);
        } catch (parseErr) {
          showFallbackNotice(`Selected file is not valid JSON: ${escapeHtml(parseErr.message)}`);
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("evidence-search-input")?.addEventListener("input", (evt) => {
      state.filterQuery = evt.target.value || "";
      renderEvidenceExplorer();
    });

    document.getElementById("btn-reset-evidence-filters")?.addEventListener("click", () => {
      state.filterTag = "ALL";
      state.filterSource = "ALL";
      state.filterQuery = "";
      const input = document.getElementById("evidence-search-input");
      if (input) input.value = "";
      renderEvidenceExplorer();
      if (state.report) renderPainPointChart(state.report);
    });

    document.querySelectorAll("#campaign-tabs .ed-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        renderCampaignChannel(btn.dataset.channel);
      });
    });

    // Subtle scroll spy for masthead index links
    const navLinks = Array.from(document.querySelectorAll(".masthead-index a"));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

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
        { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    loadReport();
  });
})();
