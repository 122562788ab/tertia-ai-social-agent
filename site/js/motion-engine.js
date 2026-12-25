/**
 * ============================================================================
 * Motion Engine V2 · 元素接力轉場、非線性變速鏡頭與物理互動引擎
 * ----------------------------------------------------------------------------
 * 核心升級：
 * 1. 全程追蹤滾軸瞬時速度 (scrollVelocity)，驅動動態傾斜與 WebGL 色散呼吸。
 * 2. 五段前景元素跨幕接力 (Pearl Dive -> 720° Vortex + Frosted Iris ->
 *    Bubble Liquid Submersion -> Astral Arch Warp -> Slow-Mo & Weightless Door Suction)。
 * 3. BubblePhysicsEngine: 真實 2D 彈簧引力、圓體碰撞分離與滑鼠推力物理模擬。
 * 4. 高密度三維銅版畫線框雕塑：跨形態變形時加入陀螺儀大角度翻轉與頂點爆發張力。
 * ============================================================================
 */

(function () {
  "use strict";

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  // ==========================================================================
  // 1. 全域環境微粒子畫布（支援書房開門前的「子彈時間慢動作浮塵」timeScale 控制！）
  // ==========================================================================
  class AmbientRealmCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.theme = "stardust";
      this.timeScale = 1.0;
      this.palettes = {
        stardust: { r: 218, g: 184, b: 122, vy: -0.22, size: 1.8 },
        clouds: { r: 255, g: 244, b: 235, vy: -0.28, size: 2.6 },
        forest: { r: 196, g: 245, b: 158, vy: -0.38, size: 2.2 },
        grotto: { r: 156, g: 232, b: 232, vy: -0.18, size: 2.0 },
        astral: { r: 222, g: 196, b: 146, vy: -0.15, size: 1.8 },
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
      this.timeScale = scale;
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
        const r = Math.max(0.3, target.size * p.scale);

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.6);
        grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${alpha})`);
        grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ==========================================================================
  // 2. 3D 珍珠光澤品牌星球（支援滾軸接力轉場時 spinBoost 狂飆旋轉！）
  // ==========================================================================
  class PearlescentBrandOrb {
    constructor(canvas, badges) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.badges = badges || [];
      this.rotY = 0;
      this.rotX = 0.22;
      this.velY = 0.0055;
      this.spinBoost = 1;
      this.badgeFade = 1;
      this.isDragging = false;
      this.lastX = 0;
      this.lastY = 0;

      this.visible = true;
      if (!this.ctx) return;
      this.setupNodes();
      this.bindInteraction();
      this.resize();
      this.observeVisibility();
      window.addEventListener("resize", () => this.resize());
    }

    observeVisibility() {
      if (!window.IntersectionObserver || !this.canvas) return;
      const io = new IntersectionObserver((entries) => {
        if (entries[0]) this.visible = entries[0].isIntersecting;
      });
      io.observe(this.canvas);
    }

    setupNodes() {
      const n = this.badges.length;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      this.nodes = this.badges.map((label, i) => {
        const y = 1 - (i / Math.max(1, n - 1)) * 1.65 - 0.1;
        const radius = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        return {
          label,
          x: Math.cos(theta) * radius,
          y: clamp(y, -0.82, 0.82),
          z: Math.sin(theta) * radius
        };
      });
    }

    bindInteraction() {
      const c = this.canvas;
      const start = (x, y) => {
        this.isDragging = true;
        this.lastX = x;
        this.lastY = y;
      };
      const move = (x, y) => {
        if (!this.isDragging) return;
        const dx = x - this.lastX;
        const dy = y - this.lastY;
        this.rotY += dx * 0.009;
        this.rotX = clamp(this.rotX + dy * 0.006, -0.8, 0.8);
        this.velY = dx * 0.0018 || 0.005;
        this.lastX = x;
        this.lastY = y;
      };
      const end = () => {
        this.isDragging = false;
      };

      c.addEventListener("mousedown", (e) => start(e.clientX, e.clientY));
      window.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
      window.addEventListener("mouseup", end);
      c.addEventListener("touchstart", (e) => e.touches[0] && start(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      c.addEventListener("touchmove", (e) => e.touches[0] && move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      c.addEventListener("touchend", end);
    }

    resize() {
      if (!this.canvas) return;
      // 使用 clientWidth 取得未受父層 CSS transform:scale 放大的真實佈局尺寸！
      const size = Math.max(260, this.canvas.clientWidth || 370);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.size = size;
      this.canvas.width = size * dpr;
      this.canvas.height = size * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setFlightState(boost, badgeFade) {
      this.spinBoost = boost;
      this.badgeFade = badgeFade;
    }

    render() {
      if (!this.ctx || !this.visible || this.spinBoost > 13.5) return;
      if (!this.isDragging) {
        this.velY = lerp(this.velY, 0.0055, 0.04);
        this.rotY += this.velY * this.spinBoost;
        this.rotX = lerp(this.rotX, 0.22 + (this.spinBoost - 1) * 0.05, 0.05);
      }

      const ctx = this.ctx;
      const s = this.size;
      const cx = s / 2;
      const cy = s / 2;
      const R = s * 0.35;

      ctx.clearRect(0, 0, s, s);

      const halo = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.42);
      halo.addColorStop(0, "rgba(244, 224, 210, 0.3)");
      halo.addColorStop(0.6, "rgba(200, 164, 107, 0.1)");
      halo.addColorStop(1, "rgba(244, 224, 210, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.42, 0, Math.PI * 2);
      ctx.fill();

      const sphereGrad = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.35, R * 0.06, cx, cy, R);
      sphereGrad.addColorStop(0, "#fffdf9");
      sphereGrad.addColorStop(0.32, "#f3ded1");
      sphereGrad.addColorStop(0.68, "#c2b4ad");
      sphereGrad.addColorStop(0.9, "#485d56");
      sphereGrad.addColorStop(1, "#1c332d");

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // 細緻古典黃銅星軌赤道線
      ctx.save();
      ctx.strokeStyle = "rgba(200, 164, 107, 0.42)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * 1.06, R * 0.34, this.rotX * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * 0.34, R * 1.06, -this.rotX * 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (this.badgeFade <= 0.02) return;

      const cosY = Math.cos(this.rotY);
      const sinY = Math.sin(this.rotY);
      const cosX = Math.cos(this.rotX);
      const sinX = Math.sin(this.rotX);

      const projected = this.nodes
        .map((n) => {
          const x1 = n.x * cosY - n.z * sinY;
          const z1 = n.z * cosY + n.x * sinY;
          const y2 = n.y * cosX - z1 * sinX;
          const z2 = z1 * cosX + n.y * sinX;
          return { label: n.label, px: cx + x1 * R * 1.06, py: cy + y2 * R * 1.06, z: z2 };
        })
        .sort((a, b) => a.z - b.z);

      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      projected.forEach((pt) => {
        if (pt.z < -0.1) return;
        const alpha = clamp((pt.z + 0.1) / 1.1, 0.16, 1) * this.badgeFade;
        const scale = lerp(0.82, 1.04, (pt.z + 1) / 2);
        const textW = ctx.measureText(pt.label.toUpperCase()).width;
        const w = (textW + 18) * scale;
        const h = 22 * scale;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.z > 0.42 ? "#0b1d19" : "rgba(243, 238, 228, 0.94)";
        ctx.strokeStyle = pt.z > 0.42 ? "#c8a46b" : "rgba(18, 28, 25, 0.28)";
        ctx.lineWidth = 1;
        ctx.fillRect(pt.px - w / 2, pt.py - h / 2, w, h);
        ctx.strokeRect(pt.px - w / 2, pt.py - h / 2, w, h);

        ctx.fillStyle = pt.z > 0.42 ? "#e5c996" : "#121c19";
        ctx.fillText(pt.label.toUpperCase(), pt.px, pt.py + 0.5);
        ctx.restore();
      });
    }
  }

  // ==========================================================================
  // 3. 2D 彈簧物理碰撞與滑鼠推力氣泡場 (BubblePhysicsEngine)
  // ==========================================================================
  class BubblePhysicsEngine {
    constructor(arenaEl) {
      this.arena = arenaEl;
      this.items = [];
      this.mouse = { x: -9999, y: -9999, active: false };
      this.visible = false;

      if (!this.arena) return;
      this.bindEvents();
      const io = new IntersectionObserver((entries) => {
        if (entries[0]) this.visible = entries[0].isIntersecting;
      });
      io.observe(this.arena);
      window.addEventListener("resize", () => this.measure());
    }

    initFromDOM() {
      if (!this.arena) return;
      this.measure();
      const els = Array.from(this.arena.querySelectorAll(".mind-bubble"));
      const count = els.length;
      this.items = els.map((el, i) => {
        const d = el.offsetWidth || 120;
        const r = d / 2;
        const angle = (i / Math.max(1, count)) * Math.PI * 2;
        const spreadX = this.w * 0.28;
        const spreadY = this.h * 0.24;
        const hx = this.w / 2 + (i === 0 ? 0 : Math.cos(angle) * spreadX);
        const hy = this.h / 2 + (i === 0 ? 0 : Math.sin(angle) * spreadY);
        return {
          el,
          r,
          x: hx + (Math.random() - 0.5) * 20,
          y: hy + (Math.random() - 0.5) * 20,
          hx,
          hy,
          vx: 0,
          vy: 0,
          phase: Math.random() * Math.PI * 2
        };
      });
    }

    measure() {
      if (!this.arena) return;
      this.w = Math.max(320, this.arena.clientWidth || 320);
      this.h = Math.max(180, this.arena.clientHeight || 260);
    }

    bindEvents() {
      this.arena.addEventListener("mousemove", (e) => {
        const rect = this.arena.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.mouse.active = true;
      });
      this.arena.addEventListener("mouseleave", () => {
        this.mouse.active = false;
      });
    }

    step(time) {
      if (!this.visible) return;
      const n = this.items.length;
      if (!n) return;

      for (let i = 0; i < n; i++) {
        const a = this.items[i];
        // 呼吸漂浮目標位 + 柔和彈簧拉力
        const floatX = a.hx + Math.sin(time * 0.0012 + a.phase) * 14;
        const floatY = a.hy + Math.cos(time * 0.0014 + a.phase) * 12;
        a.vx += (floatX - a.x) * 0.018;
        a.vy += (floatY - a.y) * 0.018;

        // 滑鼠磁斥力推開氣泡
        if (this.mouse.active) {
          const dx = a.x - this.mouse.x;
          const dy = a.y - this.mouse.y;
          const dist = Math.hypot(dx, dy) || 1;
          const minD = a.r + 95;
          if (dist < minD) {
            const force = ((minD - dist) / minD) * 2.4;
            a.vx += (dx / dist) * force;
            a.vy += (dy / dist) * force;
          }
        }
      }

      // 氣泡間彈性碰撞分離
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = this.items[i];
          const b = this.items[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const minDist = a.r + b.r + 10;
          if (dist < minDist) {
            const overlap = (minDist - dist) * 0.08;
            const nx = dx / dist;
            const ny = dy / dist;
            a.vx -= nx * overlap;
            a.vy -= ny * overlap;
            b.vx += nx * overlap;
            b.vy += ny * overlap;
          }
        }
      }

      for (let i = 0; i < n; i++) {
        const a = this.items[i];
        a.vx *= 0.86;
        a.vy *= 0.86;
        a.x = clamp(a.x + a.vx, a.r + 8, this.w - a.r - 8);
        a.y = clamp(a.y + a.vy, a.r + 8, this.h - a.r - 8);
        a.el.style.transform = `translate3d(${(a.x - a.r).toFixed(1)}px, ${(a.y - a.r).toFixed(1)}px, 0)`;
      }
    }
  }

  // ==========================================================================
  // 4. 高密度三維銅版畫線框雕塑（變形瞬間加入陀螺儀大角度翻轉與星塵爆發張力！）
  // ==========================================================================
  class WireframeMorphSculpture {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext("2d") : null;
      this.U = 20;
      this.V = 12;
      this.progress = 0;
      this.rotY = 0;

      this.visible = false;
      if (!this.ctx) return;
      this.buildShapes();
      this.resize();
      const io = new IntersectionObserver((entries) => {
        if (entries[0]) this.visible = entries[0].isIntersecting;
      });
      io.observe(this.canvas);
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      if (!this.canvas) return;
      const size = Math.max(260, this.canvas.clientWidth || 420);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.size = size;
      this.canvas.width = size * dpr;
      this.canvas.height = size * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    buildShapes() {
      const U = this.U;
      const V = this.V;
      this.shapes = [[], [], []];
      this.edges = [];

      for (let iv = 0; iv < V; iv++) {
        const vNorm = iv / (V - 1);
        const phi = (vNorm - 0.5) * Math.PI;

        for (let iu = 0; iu < U; iu++) {
          const uNorm = iu / U;
          const theta = uNorm * Math.PI * 2;

          // Shape 0: 天球星盤 (Armillary Sphere)
          const r0 = iv % 3 === 0 ? 1.08 : 0.84;
          this.shapes[0].push({
            x: r0 * Math.cos(phi) * Math.cos(theta),
            y: r0 * Math.sin(phi),
            z: r0 * Math.cos(phi) * Math.sin(theta)
          });

          // Shape 1: 多切面光學稜鏡 (Refractive Octa-Prism)
          const facetTheta = Math.round(uNorm * 6) * ((Math.PI * 2) / 6);
          const crown = 1 - Math.pow(Math.abs(vNorm - 0.5) * 2, 0.82);
          const r1 = 0.08 + 0.98 * crown;
          this.shapes[1].push({
            x: r1 * Math.cos(lerp(theta, facetTheta, 0.82)),
            y: (vNorm - 0.5) * 2.35,
            z: r1 * Math.sin(lerp(theta, facetTheta, 0.82))
          });

          // Shape 2: 諧波扭結共鳴之環 (Harmonic Torus Knot)
          const R_major = 0.78;
          const r_minor = 0.34;
          const tubeAngle = vNorm * Math.PI * 2 + theta * 1.5;
          this.shapes[2].push({
            x: (R_major + r_minor * Math.cos(tubeAngle)) * Math.cos(theta),
            y: r_minor * Math.sin(tubeAngle) * 1.25,
            z: (R_major + r_minor * Math.cos(tubeAngle)) * Math.sin(theta)
          });

          const idx = iv * U + iu;
          this.edges.push([idx, iv * U + ((iu + 1) % U)]);
          if (iv < V - 1) this.edges.push([idx, (iv + 1) * U + iu]);
        }
      }
    }

    setProgress(p) {
      this.progress = clamp(p, 0, 1);
    }

    render() {
      if (!this.ctx || !this.visible) return;
      this.rotY += 0.008;

      let idxA = 0;
      let idxB = 1;
      let rawT = 0;
      if (this.progress < 0.5) {
        idxA = 0;
        idxB = 1;
        rawT = this.progress / 0.5;
      } else {
        idxA = 1;
        idxB = 2;
        rawT = (this.progress - 0.5) / 0.5;
      }

      const localT = easeInOutCubic(rawT);
      // 變形中段產生戲劇化的頂點向外膨脹爆發與陀螺儀快速翻滾！
      const morphBurst = Math.sin(rawT * Math.PI);

      const shapeA = this.shapes[idxA];
      const shapeB = this.shapes[idxB];
      const s = this.size;
      const cx = s / 2;
      const cy = s / 2;
      const scale = s * 0.33 * (1 + morphBurst * 0.16);

      const tiltX = 0.35 + morphBurst * 0.65;
      const dynamicRotY = this.rotY + this.progress * Math.PI * 3.2;
      const cosY = Math.cos(dynamicRotY);
      const sinY = Math.sin(dynamicRotY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      const pts = shapeA.map((a, i) => {
        const b = shapeB[i];
        const scatter = 1 + morphBurst * ((i % 5) * 0.045);
        const x = lerp(a.x, b.x, localT) * scatter;
        const y = lerp(a.y, b.y, localT) * scatter;
        const z = lerp(a.z, b.z, localT) * scatter;

        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;

        const persp = 2.7 / (2.7 - z2 * 0.7);
        return {
          px: cx + x1 * scale * persp,
          py: cy + y2 * scale * persp,
          z: z2
        };
      });

      const ctx = this.ctx;
      ctx.clearRect(0, 0, s, s);

      // 外圍精密古典星盤刻度圈
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-this.progress * Math.PI * 2);
      ctx.strokeStyle = "rgba(200, 164, 107, 0.24)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < this.edges.length; i++) {
        const [i1, i2] = this.edges[i];
        const p1 = pts[i1];
        const p2 = pts[i2];
        const depth = (p1.z + p2.z) * 0.5;
        const alpha = clamp(0.12 + (depth + 1) * 0.36, 0.08, 0.88);

        ctx.strokeStyle =
          depth > 0.28 ? `rgba(244, 239, 230, ${alpha})` : `rgba(200, 164, 107, ${alpha * 0.9})`;
        ctx.lineWidth = depth > 0.32 ? 1.25 : 0.75;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }

      for (let i = 0; i < pts.length; i += 2) {
        const pt = pts[i];
        if (pt.z < 0.15) continue;
        ctx.fillStyle = pt.z > 0.55 ? "#ffffff" : "#e5c996";
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, pt.z > 0.55 ? 2.2 : 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ==========================================================================
  // 5. 全篇一鏡到底時間軸與跨幕元素接力控制器 (ScrollyTimelineController V2)
  // ==========================================================================
  class ScrollyTimelineController {
    constructor(options) {
      this.webgl = options.webgl;
      this.ambient = options.ambient;
      this.orb = options.orb;
      this.morph = options.morph;
      this.bubbles = options.bubbles;
      this.compass = options.compass;
      this.onChapterChange = options.onChapterChange || (() => {});
      this.onGlobalProgress = options.onGlobalProgress || (() => {});

      this.lastScrollY = window.scrollY || 0;
      this.velocity = 0;
      this.currentChapter = 0;
      this.snapActive = false;
      this._doorMaskActive = false;

      this.state = {
        heroP: 0,
        convP: 0,
        vortexP: 0,
        liquidP: 0,
        astralP: 0,
        morphP: 0,
        doorP: 0,
        doorApproachP: 1
      };
      this.applied = {
        heroP: -1,
        convP: -1,
        vortexP: -1,
        liquidP: -1,
        astralP: -1,
        morphP: -1,
        doorP: -1,
        doorApproachP: -1
      };

      this.cacheElements();
      this.measureTracks();
      this.setupRevealObserver();
      this.bindCard3DTilt();
      window.addEventListener("resize", () => this.measureTracks());
      window.addEventListener("load", () => this.measureTracks());
    }

    cacheElements() {
      this.acts = Array.from(document.querySelectorAll(".act-section[data-chapter]"));

      // Handoff 1: Hero 3D 珍珠球飛向中心放大吞沒視口
      this.heroTrack = document.getElementById("hero-handoff-track");
      this.heroCopyRig = document.getElementById("hero-copy-rig");
      this.orbFlightRig = document.getElementById("orb-flight-rig");
      this.orbHint = document.getElementById("orb-hint");
      this.pearlVeil = document.getElementById("pearl-frost-veil");
      this.colophonEl = document.getElementById("cover-compliance-card");

      // Act I: 散落檔案卡聚攏
      this.convTrack = document.getElementById("convergence-track");
      this.convGrid = document.getElementById("convergence-grid-overlay");
      this.convCopy = document.getElementById("convergence-center-copy");
      this.dnaCard = document.getElementById("dna-verified-card");

      // Handoff 2: 720° 天旋地轉 + 毛玻璃小圓圈放大 -> 豁然開朗
      this.vortexTrack = document.getElementById("vortex-portal-track");
      this.vortexCarrier = document.getElementById("vortex-carrier-rig");
      this.vortexSeal = document.getElementById("vortex-astrolabe-seal");
      this.frostedLens = document.getElementById("frosted-iris-lens");
      this.clarityHeadline = document.getElementById("clarity-reveal-headline");

      // Handoff 3: 氣泡膨脹液化潛水
      this.liquidTrack = document.getElementById("liquid-handoff-track");
      this.liquidDroplet = document.getElementById("liquid-droplet-carrier");
      this.liquidCaption = document.getElementById("liquid-caption");

      // Handoff 4: 觀星拱門折躍
      this.astralTrack = document.getElementById("astral-warp-track");
      this.astralPortal = document.getElementById("astral-frame-portal");

      // Act IV: 三維線框雕塑變形
      this.morphTrack = document.getElementById("morph-track");
      this.morphCodeEl = document.getElementById("morph-shape-code");
      this.morphLabelEl = document.getElementById("morph-shape-label");
      this.morphDots = Array.from(document.querySelectorAll("#morph-stage-dots span"));

      // Handoff 5: 新古典油畫書房大門（慢動作蓄力 -> 瞬間失重吸入！）
      this.doorTrack = document.getElementById("doorway-track");
      this.libraryRig = document.getElementById("library-facade");
      this.doorLeft = document.getElementById("door-leaf-left");
      this.doorRight = document.getElementById("door-leaf-right");
      this.doorShadeLeft = document.getElementById("door-shade-left");
      this.doorShadeRight = document.getElementById("door-shade-right");
      this.doorGodrays = document.getElementById("door-seam-godrays");
      this.doorInscription = document.getElementById("door-inscription");
      this.skyHeadline = document.getElementById("sky-welcome-headline");
      this.fragmentChips = Array.from(document.querySelectorAll(".fragment-chip"));
      this.morphCards = Array.from(document.querySelectorAll(".morph-callout-card"));
    }

    measureTracks() {
      this.vh = window.innerHeight || 800;
      this.maxScroll = Math.max(1, document.documentElement.scrollHeight - this.vh);

      const measure = (el) => {
        if (!el) return null;
        return { top: layoutDocTop(el), height: el.offsetHeight || 0 };
      };

      this.metrics = {
        acts: this.acts.map((el) => ({
          chapter: Number(el.dataset.chapter || 0),
          top: layoutDocTop(el)
        })),
        hero: measure(this.heroTrack),
        conv: measure(this.convTrack),
        vortex: measure(this.vortexTrack),
        liquid: measure(this.liquidTrack),
        astral: measure(this.astralTrack),
        morph: measure(this.morphTrack),
        door: measure(this.doorTrack)
      };
    }

    setupRevealObserver() {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) e.target.classList.add("is-visible");
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll(".reveal-up").forEach((el) => io.observe(el));

      const barCard = document.getElementById("dna-analytics-card");
      if (barCard) {
        const barIo = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              document.querySelectorAll(".ledger-bar-line-fill[data-score]").forEach((bar) => {
                bar.style.width = `${bar.dataset.score}%`;
              });
            }
          },
          { threshold: 0.2 }
        );
        barIo.observe(barCard);
      }

      if (window.ResizeObserver && document.body) {
        let roRaf = 0;
        const ro = new ResizeObserver(() => {
          if (roRaf) return;
          roRaf = requestAnimationFrame(() => {
            roRaf = 0;
            this.measureTracks();
          });
        });
        ro.observe(document.body);
      }
    }

    // 作品典藏圖版 3D 滑鼠透視微傾角互動
    bindCard3DTilt() {
      document.addEventListener("mousemove", (e) => {
        const card = e.target.closest(".exhibition-plate-card");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        if (card.closest(".is-stacked-deck")) {
          card.style.setProperty("--tilt-ry", `${(nx * 6.5).toFixed(2)}deg`);
          card.style.setProperty("--tilt-rx", `${(-ny * 6.5).toFixed(2)}deg`);
          return;
        }
        card.style.transform = `perspective(900px) rotateY(${(nx * 9).toFixed(2)}deg) rotateX(${(-ny * 9).toFixed(
          2
        )}deg) translateY(-6px)`;
      });

      document.addEventListener(
        "mouseout",
        (e) => {
          const card = e.target.closest(".exhibition-plate-card");
          if (card && !card.contains(e.relatedTarget)) {
            if (card.closest(".is-stacked-deck")) {
              card.style.removeProperty("--tilt-rx");
              card.style.removeProperty("--tilt-ry");
            } else {
              card.style.transform = "";
            }
          }
        },
        true
      );
    }

    getCachedProgress(m, scrollY) {
      if (!m) return 0;
      const scrollable = Math.max(1, m.height - this.vh);
      return clamp((scrollY - m.top) / scrollable, 0, 1);
    }

    getDoorApproachProgress(mDoor, scrollY) {
      if (!mDoor) return 1;
      const span = Math.max(40, this.vh * 0.96);
      return clamp((scrollY - (mDoor.top - span)) / Math.max(1, span - 24), 0, 1);
    }

    isMetricInRange(m, scrollY) {
      if (!m) return false;
      return m.top - scrollY < this.vh && m.top + m.height - scrollY > 0;
    }

    // 吸附動畫結束瞬間精確鎖定終態，徹底消除停下後的殘餘微調與色散拖尾
    settleAtCurrentScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      this.lastScrollY = scrollY;
      this.velocity = 0;
      const m = this.metrics;

      this.state.heroP = this.getCachedProgress(m.hero, scrollY);
      this.state.convP = this.getCachedProgress(m.conv, scrollY);
      this.state.vortexP = this.getCachedProgress(m.vortex, scrollY);
      this.state.liquidP = this.getCachedProgress(m.liquid, scrollY);
      this.state.astralP = this.getCachedProgress(m.astral, scrollY);
      this.state.morphP = this.getCachedProgress(m.morph, scrollY);
      this.state.doorP = this.getCachedProgress(m.door, scrollY);
      this.state.doorApproachP = this.getDoorApproachProgress(m.door, scrollY);

      this.applied.heroP = this.state.heroP;
      this.applyHeroOrbPlunge(this.state.heroP);

      this.applied.convP = this.state.convP;
      this.applyConvergence(this.state.convP, performance.now());

      this.applied.vortexP = this.state.vortexP;
      this.applyVertigoVortexPortal(this.state.vortexP);

      this.applied.liquidP = this.state.liquidP;
      this.applyLiquidSubmersion(this.state.liquidP);

      this.applied.astralP = this.state.astralP;
      this.applyAstralWarp(this.state.astralP);

      this.applied.morphP = this.state.morphP;
      this.applyMorphStage(this.state.morphP);

      this.applied.doorP = this.state.doorP;
      this.applied.doorApproachP = this.state.doorApproachP;
      this.applySpeedRampedDoorway(
        this.state.doorP,
        this.isMetricInRange(m.door, scrollY),
        this.state.doorApproachP
      );

      this.syncWebGLShader(scrollY);
    }

    update(time) {
      const scrollY = window.scrollY || window.pageYOffset;
      const rawVel = scrollY - this.lastScrollY;
      this.lastScrollY = scrollY;

      if (this.isProgrammaticScroll) {
        this.velocity = clamp(lerp(this.velocity, rawVel, 0.22), -42, 42);
      } else if (Math.abs(rawVel) < 0.5) {
        this.velocity *= 0.6;
        if (Math.abs(this.velocity) < 0.15) this.velocity = 0;
      } else {
        this.velocity = clamp(lerp(this.velocity, rawVel, 0.2), -56, 56);
      }

      this.onGlobalProgress(clamp(scrollY / (this.maxScroll || 1), 0, 1));

      // 零 getBoundingClientRect() 開銷的章節偵測
      const midDocY = scrollY + this.vh * 0.36;
      let activeChap = 0;
      for (let i = 0; i < this.metrics.acts.length; i++) {
        if (this.metrics.acts[i].top <= midDocY) {
          activeChap = this.metrics.acts[i].chapter;
        }
      }
      if (activeChap !== this.currentChapter) {
        this.currentChapter = activeChap;
        this.onChapterChange(activeChap);
      }

      const m = this.metrics;
      // 程式化吸附翻頁時 scrollY 自身已帶精準電影緩動，直接 1:1 跟隨杜絕雙重阻尼滯後！
      const damp = this.isProgrammaticScroll ? 1.0 : 0.24;
      const stepProgress = (cur, target) => {
        if (damp >= 0.999 || Math.abs(target - cur) < 0.0007) return target;
        return lerp(cur, target, damp);
      };

      this.state.heroP = stepProgress(this.state.heroP, this.getCachedProgress(m.hero, scrollY));
      this.state.convP = stepProgress(this.state.convP, this.getCachedProgress(m.conv, scrollY));
      this.state.vortexP = stepProgress(this.state.vortexP, this.getCachedProgress(m.vortex, scrollY));
      this.state.liquidP = stepProgress(this.state.liquidP, this.getCachedProgress(m.liquid, scrollY));
      this.state.astralP = stepProgress(this.state.astralP, this.getCachedProgress(m.astral, scrollY));
      this.state.morphP = stepProgress(this.state.morphP, this.getCachedProgress(m.morph, scrollY));
      this.state.doorP = stepProgress(this.state.doorP, this.getCachedProgress(m.door, scrollY));
      this.state.doorApproachP = stepProgress(
        this.state.doorApproachP,
        this.getDoorApproachProgress(m.door, scrollY)
      );

      // 僅當該幕進度發生變化或處於視窗內時才寫入 DOM 樣式（杜絕離屏無效樣式計算！）
      if (Math.abs(this.state.heroP - this.applied.heroP) > 0.0002) {
        this.applied.heroP = this.state.heroP;
        this.applyHeroOrbPlunge(this.state.heroP);
      }
      if (this.isMetricInRange(m.conv, scrollY) || Math.abs(this.state.convP - this.applied.convP) > 0.0002) {
        this.applied.convP = this.state.convP;
        this.applyConvergence(this.state.convP, time);
      }
      if (Math.abs(this.state.vortexP - this.applied.vortexP) > 0.0002) {
        this.applied.vortexP = this.state.vortexP;
        this.applyVertigoVortexPortal(this.state.vortexP);
      }
      if (Math.abs(this.state.liquidP - this.applied.liquidP) > 0.0002) {
        this.applied.liquidP = this.state.liquidP;
        this.applyLiquidSubmersion(this.state.liquidP);
      }
      if (Math.abs(this.state.astralP - this.applied.astralP) > 0.0002) {
        this.applied.astralP = this.state.astralP;
        this.applyAstralWarp(this.state.astralP);
      }
      if (Math.abs(this.state.morphP - this.applied.morphP) > 0.0002) {
        this.applied.morphP = this.state.morphP;
        this.applyMorphStage(this.state.morphP);
      }
      if (
        Math.abs(this.state.doorP - this.applied.doorP) > 0.0002 ||
        Math.abs(this.state.doorApproachP - this.applied.doorApproachP) > 0.0005
      ) {
        this.applied.doorP = this.state.doorP;
        this.applied.doorApproachP = this.state.doorApproachP;
        this.applySpeedRampedDoorway(
          this.state.doorP,
          this.isMetricInRange(m.door, scrollY),
          this.state.doorApproachP
        );
      }

      if (this.compass && Math.abs(rawVel) > 0.1) {
        this.compass.addScrollImpulse(rawVel);
      }

      if (this.bubbles) this.bubbles.step(time);
      this.syncWebGLShader(scrollY);
    }

    // ------------------------------------------------------------------------
    // Handoff 01: 3D 珍珠球飛向畫面正中央、狂飆旋轉並放大吞沒視口 -> 毛玻璃漸顯雲海
    // ------------------------------------------------------------------------
    applyHeroOrbPlunge(p) {
      const t = clamp((p - 0.08) / 0.92, 0, 1);
      const eased = easeInOutCubic(t);

      // 純 GPU 合成器 transform + opacity（避免大面積 DOM filter:blur 卡頓）
      if (this.heroCopyRig) {
        const copyFade = clamp(1 - t / 0.52, 0, 1);
        this.heroCopyRig.style.opacity = copyFade.toFixed(3);
        this.heroCopyRig.style.transform = `translate3d(${(-t * 160).toFixed(1)}px, ${(-t * 35).toFixed(
          1
        )}px, 0) scale(${(1 - t * 0.12).toFixed(3)})`;
      }
      if (this.colophonEl) {
        this.colophonEl.style.opacity = clamp(1 - t / 0.36, 0, 1).toFixed(3);
      }

      // 右側 3D 珍珠球飛向螢幕正中心 (-22vw)，高速旋轉並放大 9.5 倍吞沒視口！
      if (this.orbFlightRig && this.orb) {
        const isDesktop = window.innerWidth > 840;
        const shiftX = isDesktop ? lerp(0, -21, clamp(t / 0.55, 0, 1)) : 0;
        const shiftY = isDesktop ? lerp(0, 2, clamp(t / 0.55, 0, 1)) : lerp(0, -18, clamp(t / 0.55, 0, 1));
        const zoom = 1 + Math.pow(t, 2.4) * 9.5;
        const orbAlpha = clamp(1 - (t - 0.56) / 0.28, 0, 1);

        this.orbFlightRig.style.transform = `translate3d(${shiftX.toFixed(2)}vw, ${shiftY.toFixed(
          2
        )}vh, 0) scale(${zoom.toFixed(3)})`;
        this.orbFlightRig.style.opacity = orbAlpha.toFixed(3);
        this.orb.setFlightState(1 + t * 14, clamp(1 - (t - 0.12) / 0.42, 0, 1));
      }
      if (this.orbHint) {
        this.orbHint.style.opacity = clamp(1 - t / 0.2, 0, 1).toFixed(3);
      }

      // 穿入珍珠球核心時的乳白毛玻璃閃霧，隨後豁然散去
      if (this.pearlVeil) {
        const veilAlpha = Math.exp(-Math.pow((eased - 0.58) * 5.2, 2)) * 0.85;
        this.pearlVeil.style.opacity = (t < 0.05 ? 0 : veilAlpha).toFixed(3);
      }
    }

    // ------------------------------------------------------------------------
    // Act 01: 三維傾斜散落檔案卡磁吸歸位至瑞士十字網格
    // ------------------------------------------------------------------------
    applyConvergence(p, time) {
      const gridAlpha = clamp((p - 0.22) / 0.4, 0, 1);
      if (this.convGrid) this.convGrid.style.opacity = gridAlpha.toFixed(3);

      const copyAlpha = clamp(1 - (p - 0.14) / 0.3, 0, 1);
      if (this.convCopy) {
        this.convCopy.style.opacity = copyAlpha.toFixed(3);
        this.convCopy.style.transform = `scale(${lerp(1, 0.88, 1 - copyAlpha).toFixed(3)})`;
      }

      const gatherT = easeInOutCubic(clamp((p - 0.16) / 0.54, 0, 1));
      this.fragmentChips.forEach((chip, idx) => {
        const ox = Number(chip.dataset.ox || 0);
        const oy = Number(chip.dataset.oy || 0);
        const orot = Number(chip.dataset.orot || 0);
        const swirlAngle = (1 - gatherT) * orot * 2.2;
        const bobX = Math.sin(time * 0.0016 + idx * 1.4) * 8 * (1 - gatherT);
        const bobY = Math.cos(time * 0.0018 + idx * 1.2) * 8 * (1 - gatherT);

        const curX = lerp(ox, 0, gatherT);
        const curY = lerp(oy, 0, gatherT);
        const chipScale = lerp(1, 0.4, gatherT);
        const chipAlpha = clamp(1 - (gatherT - 0.62) / 0.35, 0, 1);

        chip.style.opacity = chipAlpha.toFixed(3);
        chip.style.transform = `translate(calc(-50% + ${curX}vw + ${bobX.toFixed(
          1
        )}px), calc(-50% + ${curY}vh + ${bobY.toFixed(1)}px)) rotate(${swirlAngle.toFixed(
          1
        )}deg) scale(${chipScale.toFixed(3)})`;
      });

      const cardT = easeOutQuart(clamp((p - 0.54) / 0.36, 0, 1));
      if (this.dnaCard) {
        this.dnaCard.style.opacity = cardT.toFixed(3);
        this.dnaCard.style.transform = `scale(${lerp(0.86, 1, cardT).toFixed(
          3
        )}) translateY(${lerp(32, 0, cardT).toFixed(1)}px)`;
        this.dnaCard.classList.toggle("is-active", cardT > 0.6);
      }
    }

    // ------------------------------------------------------------------------
    // Handoff 02: 720° 天旋地轉漩渦 + 毛玻璃小圓圈動態模糊放大 -> 豁然開朗對焦清晰！
    // ------------------------------------------------------------------------
    applyVertigoVortexPortal(p) {
      // 1. 黃銅星盤狂轉 900° 並將整個雲端字卡捲入 -175° 天旋地轉漩渦！
      if (this.vortexSeal) {
        this.vortexSeal.style.transform = `rotate(${(p * 920).toFixed(1)}deg) scale(${(1 + p * 0.6).toFixed(3)})`;
      }
      if (this.vortexCarrier) {
        const carrierFade = clamp(1 - (p - 0.14) / 0.32, 0, 1);
        const carrierSpin = -Math.pow(p, 1.5) * 185;
        const carrierScale = 1 + Math.pow(p, 1.8) * 1.9;
        this.vortexCarrier.style.opacity = carrierFade.toFixed(3);
        this.vortexCarrier.style.transform = `translate3d(0,0,0) rotate(${carrierSpin.toFixed(
          1
        )}deg) scale(${carrierScale.toFixed(3)})`;
      }

      // 2. 小圓圈折射光圈純 GPU scale + opacity 放大（毛玻璃模糊已交由底層 WebGL GLSL 著色器高速完成！）
      if (this.frostedLens) {
        const lensStart = clamp((p - 0.08) / 0.88, 0, 1);
        const maxScale = (Math.hypot(window.innerWidth, window.innerHeight) / 52) * 1.15;
        const curScale = Math.pow(lensStart, 1.55) * maxScale;
        const lensOpacity = p < 0.04 ? 0 : clamp(1 - (p - 0.66) / 0.24, 0, 1);

        this.frostedLens.style.opacity = lensOpacity.toFixed(3);
        this.frostedLens.style.transform = `translate3d(-50%, -50%, 0) scale(${curScale.toFixed(3)})`;
      }

      // 3. 豁然開朗瞬間：秘林大標題定格浮現
      if (this.clarityHeadline) {
        const revealT = clamp((p - 0.54) / 0.38, 0, 1);
        const eased = easeOutQuart(revealT);
        const residualSpin = lerp(24, 0, eased);
        this.clarityHeadline.style.opacity = eased.toFixed(3);
        this.clarityHeadline.style.transform = `translate3d(0,0,0) scale(${lerp(1.22, 1, eased).toFixed(
          3
        )}) rotate(${residualSpin.toFixed(2)}deg)`;
      }
    }

    // ------------------------------------------------------------------------
    // Handoff 03: 水滴氣泡膨脹液化 -> 潛入水下晶洞
    // ------------------------------------------------------------------------
    applyLiquidSubmersion(p) {
      if (this.liquidDroplet) {
        const maxScale = (Math.hypot(window.innerWidth, window.innerHeight) / 90) * 1.15;
        const sc = 0.6 + Math.pow(p, 1.7) * maxScale;
        const alpha = clamp(1 - (p - 0.68) / 0.28, 0, 1);
        this.liquidDroplet.style.transform = `scale(${sc.toFixed(3)}) rotate(${(p * 120).toFixed(1)}deg)`;
        this.liquidDroplet.style.opacity = alpha.toFixed(3);
      }
      if (this.liquidCaption) {
        const capT = Math.sin(p * Math.PI);
        this.liquidCaption.style.opacity = clamp(capT * 1.25, 0, 1).toFixed(3);
        this.liquidCaption.style.transform = `translateY(${lerp(40, -40, p).toFixed(1)}px)`;
      }
    }

    // ------------------------------------------------------------------------
    // Handoff 04: 穿過觀星拱門畫框 -> 空間折躍（前 30% 為零扭曲清晰閱讀停駐平台）
    // ------------------------------------------------------------------------
    applyAstralWarp(p) {
      if (!this.astralPortal) return;
      if (p <= 0.3) {
        const settleT = easeOutQuart(clamp(p / 0.14, 0, 1));
        const sc = lerp(0.965, 1.0, settleT);
        this.astralPortal.style.transform = `perspective(900px) rotateZ(0.0deg) scale(${sc.toFixed(3)})`;
        this.astralPortal.style.opacity = "1.000";
        return;
      }

      const warpT = clamp((p - 0.3) / 0.7, 0, 1);
      const sc = 1.0 + Math.pow(warpT, 2.15) * 4.8;
      const rot = Math.pow(warpT, 1.15) * 36;
      const alpha = clamp(1 - (warpT - 0.54) / 0.42, 0, 1);
      this.astralPortal.style.transform = `perspective(900px) rotateZ(${rot.toFixed(
        1
      )}deg) scale(${sc.toFixed(3)})`;
      this.astralPortal.style.opacity = alpha.toFixed(3);
    }

    // ------------------------------------------------------------------------
    // Act 04: 三維線框雕塑變形與左右引線卡切換
    // ------------------------------------------------------------------------
    applyMorphStage(p) {
      if (!this.morph) return;
      this.morph.setProgress(p);
      const stages = (window.BRAND_BOOK_DATA && window.BRAND_BOOK_DATA.process.morphStages) || [];
      const activeIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;

      this.morphCards.forEach((card) => {
        card.classList.toggle("is-active", Number(card.dataset.stageIdx) === activeIdx);
      });
      this.morphDots.forEach((dot, i) => dot.classList.toggle("active", i === activeIdx));

      if (stages[activeIdx]) {
        if (this.morphCodeEl) this.morphCodeEl.textContent = stages[activeIdx].code;
        if (this.morphLabelEl) this.morphLabelEl.textContent = stages[activeIdx].shapeLabel;
      }
    }

    // ------------------------------------------------------------------------
    // Handoff 05: 新古典油畫書房大門 —— 頂緣動態羽化融入星空 + 前 54% 子彈時間慢動作推開門縫，
    //             後 46% 非線性指數爆發加速「失重吸入」蔚藍晴空！
    // ------------------------------------------------------------------------
    applySpeedRampedDoorway(p, inDoorRange, approachP = 1) {
      const split = 0.54;
      let doorAngle = 0;
      let rigScale = 1.0;
      let rigRoll = 0;
      let rigAlpha = 1;
      let rayOpacity = 0;
      let rayScaleX = 0.02;

      if (p <= split) {
        const tSlow = p / split;
        doorAngle = Math.pow(tSlow, 1.75) * 16.5;
        rigScale = lerp(1.09, 1.02, Math.sin(tSlow * Math.PI * 0.5));
        rayOpacity = Math.pow(tSlow, 0.8) * 0.96;
        rayScaleX = lerp(0.02, 0.48, Math.pow(tSlow, 1.5));

        if (this.ambient && inDoorRange && approachP > 0.85) {
          this.ambient.setTimeScale(0.22);
        }
      } else {
        const tFast = (p - split) / (1 - split);
        const rush = Math.pow(tFast, 2.85);

        doorAngle = 16.5 + Math.pow(tFast, 1.4) * 104.5;
        rigScale = 1.02 + rush * 8.8;
        rigRoll = -Math.sin(tFast * Math.PI) * 5.8;
        rigAlpha = clamp(1 - (tFast - 0.62) / 0.34, 0, 1);

        rayOpacity = clamp(0.96 - tFast * 1.4, 0, 1);
        rayScaleX = 0.48 + tFast * 1.8;

        if (this.ambient && inDoorRange) {
          this.ambient.setTimeScale(2.6);
        }
      }

      if ((!inDoorRange || approachP <= 0.85) && this.ambient) {
        this.ambient.setTimeScale(1.0);
      }

      const entryReveal = p <= 0.02 ? lerp(0.16, 1.0, easeOutQuart(approachP)) : 1.0;
      const finalRigAlpha = rigAlpha * entryReveal;

      if (this.doorLeft) this.doorLeft.style.transform = `rotateY(${-doorAngle.toFixed(2)}deg)`;
      if (this.doorRight) this.doorRight.style.transform = `rotateY(${doorAngle.toFixed(2)}deg)`;

      const shadeAlpha = clamp(0.18 + (doorAngle / 120) * 0.55, 0.18, 0.75);
      if (this.doorShadeLeft) this.doorShadeLeft.style.opacity = shadeAlpha.toFixed(3);
      if (this.doorShadeRight) this.doorShadeRight.style.opacity = shadeAlpha.toFixed(3);

      if (this.doorGodrays) {
        this.doorGodrays.style.opacity = (rayOpacity * entryReveal).toFixed(3);
        this.doorGodrays.style.transform = `translate3d(-50%, 0, 0) scaleX(${rayScaleX.toFixed(3)})`;
      }

      if (this.doorInscription) {
        const approachTextAlpha = clamp((approachP - 0.42) / 0.58, 0, 1);
        const insAlpha = clamp(1 - (p - 0.36) / 0.2, 0, 1) * approachTextAlpha;
        this.doorInscription.style.opacity = insAlpha.toFixed(3);
      }

      if (this.libraryRig) {
        // 當藏書閣從第五幕星空下方緩緩升起時，頂緣動態 Alpha 羽化徹底消除硬切橫線；到頂鎖定後自動解除遮罩以保持滿幀 3D 穿門效能
        if (approachP < 0.996 && p <= 0.01) {
          const feather = ((1 - Math.pow(approachP, 1.85)) * 46).toFixed(1);
          const mid = (Number(feather) * 0.52).toFixed(1);
          const maskGrad = `linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.52) ${mid}%, rgba(0,0,0,1) ${feather}%)`;
          this.libraryRig.style.webkitMaskImage = maskGrad;
          this.libraryRig.style.maskImage = maskGrad;
          this._doorMaskActive = true;
        } else if (this._doorMaskActive) {
          this.libraryRig.style.webkitMaskImage = "none";
          this.libraryRig.style.maskImage = "none";
          this._doorMaskActive = false;
        }

        this.libraryRig.style.transform = `translate3d(-50%, -50%, 0) scale(${rigScale.toFixed(
          3
        )}) rotateZ(${rigRoll.toFixed(2)}deg)`;
        this.libraryRig.style.opacity = finalRigAlpha.toFixed(3);
      }

      if (this.skyHeadline) {
        const skyT = easeOutQuart(clamp((p - 0.72) / 0.26, 0, 1));
        this.skyHeadline.style.opacity = skyT.toFixed(3);
        this.skyHeadline.style.transform = `translate3d(0,0,0) scale(${lerp(1.16, 1, skyT).toFixed(3)})`;
      }
    }

    // 零跳變連續對接的 WebGL 著色器同步（上下雙向滾動在軌道邊界與阻尼衰減期間紋理 100% 連續）
    syncWebGLShader(scrollY) {
      if (!this.webgl) return;
      const v = this.velocity;
      const m = this.metrics;
      const astralShaderP = clamp((this.state.astralP - 0.3) / 0.7, 0, 1);

      if (m.door && (scrollY >= m.door.top || this.state.doorP > 0.0005)) {
        this.ambient?.setTheme(this.state.doorP > 0.6 ? "sky" : "astral");
        this.webgl.setTransition(4, 5, this.state.doorP, 4, 0.5, 0.52, v);
      } else if (m.astral && (scrollY >= m.astral.top || astralShaderP > 0.0005)) {
        this.ambient?.setTheme(astralShaderP > 0.2 ? "astral" : "grotto");
        this.webgl.setTransition(3, 4, astralShaderP, 3, 0.5, 0.5, v);
      } else if (m.liquid && (scrollY >= m.liquid.top || this.state.liquidP > 0.0005)) {
        this.ambient?.setTheme("grotto");
        this.webgl.setTransition(2, 3, this.state.liquidP, 2, 0.5, 0.5, v);
      } else if (m.vortex && (scrollY >= m.vortex.top || this.state.vortexP > 0.0005)) {
        this.ambient?.setTheme(this.state.vortexP > 0.5 ? "forest" : "clouds");
        this.webgl.setTransition(1, 2, this.state.vortexP, 1, 0.5, 0.5, v);
      } else {
        const p0 = clamp((this.state.heroP - 0.08) / 0.92, 0, 1);
        this.ambient?.setTheme(p0 > 0.55 ? "clouds" : "stardust");
        const cx = lerp(window.innerWidth > 840 ? 0.72 : 0.5, 0.5, clamp(p0 / 0.55, 0, 1));
        this.webgl.setTransition(0, 1, p0, 0, cx, 0.5, v);
      }
    }
  }

  // 純佈局座標計算（完全免疫 .reveal-up translateY(32px) 與 3D 卡片懸停傾斜對座標的污染！）
  function layoutDocTop(el) {
    let y = 0;
    let cur = el;
    while (cur) {
      y += cur.offsetTop || 0;
      const parent = cur.offsetParent;
      if (parent) y += parent.clientTop || 0;
      cur = parent;
    }
    return y;
  }

  let activeSmoothRaf = 0;
  function cancelSmoothScroll() {
    if (activeSmoothRaf) {
      cancelAnimationFrame(activeSmoothRaf);
      activeSmoothRaf = 0;
    }
  }

  function smoothScrollToElement(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    cancelSmoothScroll();
    const startY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - (window.innerHeight || 800));
    const rawTarget = targetId === "chapter-hero" ? 0 : layoutDocTop(el) - 74;
    const targetY = clamp(rawTarget, 0, maxScroll);
    const distance = targetY - startY;
    if (Math.abs(distance) < 2) {
      window.scrollTo(0, targetY);
      return;
    }
    const duration = clamp(Math.abs(distance) * 0.32, 480, 980);
    const startTime = performance.now();

    function step(now) {
      const t = clamp((now - startTime) / duration, 0, 1);
      window.scrollTo(0, startY + distance * easeInOutCubic(t));
      if (t < 1) {
        activeSmoothRaf = requestAnimationFrame(step);
      } else {
        activeSmoothRaf = 0;
      }
    }
    activeSmoothRaf = requestAnimationFrame(step);
  }

  // ==========================================================================
  // 6. AutoSnapDirector V2.7
  // --------------------------------------------------------------------------
  // - Pure layout offsetTop coordinates (0px forward/reverse parity).
  // - Single-page safe-zone centering ([topPad, vh - botPad]) for every stop.
  // - First-Visit Auto-Snap: when Auto Snap is OFF, any unvisited scene still
  //   auto-snaps on its first visit; once visited, revisiting follows the
  //   Auto Snap toggle state (free scroll when OFF, snap when ON).
  // ==========================================================================
  class AutoSnapDirector {
    constructor(options) {
      this.scrolly = options.scrolly;
      this.onUpdateUI = options.onUpdateUI || (() => {});
      this.enabled = options.defaultEnabled !== false;

      this.stops = [];
      this.visitedKeys = new Set();
      this.currentIndex = 0;
      this.isAnimating = false;
      this.firstVisitSnapping = false;
      this.animProgress = 0;
      this.animDirection = 0;
      this.lastSnapDir = 0;
      this.animRaf = 0;

      // Wheel & trackpad momentum state
      this.wheelAccum = 0;
      this.lastWheelTime = 0;
      this.lastWheelAbs = 0;
      this.cooldownUntil = 0;
      this.freeCruiseActive = false;
      this.dwellTimer = 0;

      this.astralZone = null;
      this.freeDetainRaf = 0;

      this.touchStartY = 0;
      this.touchActive = false;

      this.computeStops();
      this.syncIndexToScroll();
      this.markVisited(this.currentIndex);
      this.bindEvents();

      if (this.scrolly) this.scrolly.snapActive = this.enabled;
      this.emitUI(0);
    }

    markVisited(idx) {
      const stop = this.stops[idx];
      if (stop && stop.key) {
        this.visitedKeys.add(stop.key);
      }
    }

    isStopVisited(idx) {
      const stop = this.stops[idx];
      return Boolean(stop && stop.key && this.visitedKeys.has(stop.key));
    }

    countVisitedStops() {
      let count = 0;
      for (let i = 0; i < this.stops.length; i++) {
        if (this.isStopVisited(i)) count++;
      }
      return count;
    }

    computeStops() {
      if (this.scrolly) this.scrolly.measureTracks();

      const vh = window.innerHeight || 800;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const topPad = 70;
      const botPad = 66;
      const usableH = Math.max(240, vh - topPad - botPad);

      const frameBlock = (el) => {
        if (!el) return 0;
        const top = layoutDocTop(el);
        const h = el.offsetHeight || 0;
        if (h > 0 && h <= usableH) {
          return clamp(top - (topPad + (usableH - h) * 0.48), 0, maxScroll);
        }
        return clamp(top - topPad, 0, maxScroll);
      };

      const frameGroup = (firstEl, lastEl) => {
        if (!firstEl) return 0;
        if (!lastEl) return frameBlock(firstEl);
        const top = layoutDocTop(firstEl);
        const bottom = layoutDocTop(lastEl) + (lastEl.offsetHeight || 0);
        const h = Math.max(0, bottom - top);
        if (h > 0 && h <= usableH) {
          return clamp(top - (topPad + (usableH - h) * 0.48), 0, maxScroll);
        }
        return clamp(top - topPad, 0, maxScroll);
      };

      const raw = [];
      const pushStop = (key, y, label, forwardMs, curve = "cinema", chapterId = null) => {
        const cy = Math.round(clamp(y, 0, maxScroll));
        if (raw.length && Math.abs(cy - raw[raw.length - 1].y) < 72) {
          if (chapterId && !raw[raw.length - 1].chapterId) {
            raw[raw.length - 1].chapterId = chapterId;
          }
          return;
        }
        raw.push({ key, y: cy, label, forwardMs, curve, chapterId });
      };

      // 00. Prologue Hero
      pushStop("hero", 0, "Prologue · Cover", 1450, "portal", "chapter-hero");

      // 01. Act I: Market Data, Convergence & Vortex Portal
      const chDnaHeader = document.querySelector("#chapter-dna .act-header");
      if (chDnaHeader) {
        pushStop("dna-intro", frameBlock(chDnaHeader), "Act I · Market Intro", 820, "smooth", "chapter-dna");
      }

      const convTrack = document.getElementById("convergence-track");
      if (convTrack) {
        const cTop = layoutDocTop(convTrack);
        const cEnd = cTop + Math.max(0, convTrack.offsetHeight - vh);
        pushStop("dna-pain", cTop, "Act I · Pain Points", 1180, "cinema");
        pushStop("dna-card", cEnd, "Act I · Positioning Card", 860, "smooth");
      }

      const dnaAnalytics = document.getElementById("dna-analytics-card");
      if (dnaAnalytics) {
        pushStop("dna-data", frameBlock(dnaAnalytics), "Act I · Data & Personas", 860, "smooth");
      }

      const vortexTrack = document.getElementById("vortex-portal-track");
      if (vortexTrack) {
        const vTop = layoutDocTop(vortexTrack);
        const vEnd = vTop + Math.max(0, vortexTrack.offsetHeight - vh);
        pushStop("vortex-in", vTop, "Transition · Vortex Portal", 1550, "vortex");
        pushStop("vortex-out", vEnd, "Transition · Forest Focus", 860, "smooth");
      }

      // 02. Act II: Brand Style Guide & Social Channel Bubbles
      const chIdHeader = document.querySelector("#chapter-identity .act-header");
      if (chIdHeader) {
        pushStop("id-intro", frameBlock(chIdHeader), "Act II · Brand Identity", 820, "smooth", "chapter-identity");
      }

      const idSheet = document.querySelector("#chapter-identity .monograph-sheet");
      if (idSheet) {
        pushStop("id-sheet", frameBlock(idSheet), "Act II · Colors & Voice", 880, "smooth");
      }

      const bubbleStage = document.querySelector(".physics-bubble-stage");
      if (bubbleStage) {
        pushStop("id-bubbles", frameBlock(bubbleStage), "Act II · Social Channels", 1380, "portal");
      }

      // 03. Act III: Signature Dishes, Campaigns & Benchmark
      const chWorksHeader = document.querySelector("#chapter-works .act-header");
      if (chWorksHeader) {
        pushStop("works-intro", frameBlock(chWorksHeader), "Act III · Dishes Intro", 820, "smooth", "chapter-works");
      }

      const filterBar = document.getElementById("works-filter-bar");
      const worksGrid = document.getElementById("works-gallery-grid");
      const plates = Array.from(document.querySelectorAll(".exhibition-plate-card"));
      const isStackedDeck = Boolean(worksGrid && worksGrid.classList.contains("is-stacked-deck"));

      if (isStackedDeck && worksGrid) {
        pushStop(
          "works-row-1",
          filterBar ? frameGroup(filterBar, worksGrid) : frameBlock(worksGrid),
          "Act III · All Highlights",
          880,
          "smooth"
        );
      } else if (plates.length >= 1) {
        const row1End = plates[1] || plates[0];
        pushStop(
          "works-row-1",
          filterBar ? frameGroup(filterBar, row1End) : frameBlock(plates[0]),
          "Act III · Selected Plates",
          880,
          "smooth"
        );
        if (plates.length >= 3) {
          const row2End = plates[3] || plates[2];
          pushStop("works-row-2", frameGroup(plates[2], row2End), "Act III · Plates III–IV", 900, "smooth");
        }
      }

      const astralTrack = document.getElementById("astral-warp-track");
      if (astralTrack) {
        const aTop = layoutDocTop(astralTrack);
        const aSpan = Math.max(0, astralTrack.offsetHeight - vh);
        const anchorY = Math.round(clamp(aTop + aSpan * 0.12, 0, maxScroll));
        this.astralZone = { top: aTop, span: aSpan, anchorY };
        pushStop("astral-arch", anchorY, "Transition · Arch Frame", 1250, "portal");
      } else {
        this.astralZone = null;
      }

      // 04. Act IV: 3 Core Brand Pillars & 3-Stage Resource Workflow
      const chProcessHeader = document.querySelector("#chapter-process .act-header");
      if (chProcessHeader) {
        pushStop("proc-intro", frameBlock(chProcessHeader), "Act IV · Craft Intro", 820, "smooth", "chapter-process");
      }

      const morphTrack = document.getElementById("morph-track");
      if (morphTrack) {
        const mTop = layoutDocTop(morphTrack);
        const mSpan = Math.max(0, morphTrack.offsetHeight - vh);
        pushStop("morph-1", mTop + mSpan * 0.08, "Act IV · Pillar 1: Flavor", 1120, "cinema");
        pushStop("morph-2", mTop + mSpan * 0.5, "Act IV · Pillar 2: Space", 1120, "cinema");
        pushStop("morph-3", mTop + mSpan * 0.92, "Act IV · Pillar 3: Flywheel", 900, "smooth");
      }

      const medallions = document.querySelector(".workflow-medallions-section");
      if (medallions) {
        pushStop("proc-medallions", frameBlock(medallions), "Act IV · Workflow & Budget", 900, "smooth");
      }

      // 05. Act V: Growth Roadmap & Bistro Expansion
      const roadmapIntroUnit = document.getElementById("roadmap-intro-unit");
      const roadmapCompass = document.querySelector(".roadmap-compass-ornament");
      const chRoadmapHeader = document.querySelector("#chapter-roadmap .act-header");
      const roadIntroEl = roadmapIntroUnit || roadmapCompass || chRoadmapHeader;
      if (roadIntroEl) {
        pushStop("road-intro", frameBlock(roadIntroEl), "Act V · Roadmap Compass", 820, "smooth", "chapter-roadmap");
      }

      const roadmapGrid = document.getElementById("roadmap-cards-grid");
      if (roadmapGrid) {
        pushStop("road-grid", frameBlock(roadmapGrid), "Act V · 3-Phase Plan", 920, "smooth");
      }

      // 06. Epilogue: Walnut Doors -> Open Sky -> Contact Card -> APA 7th
      const doorTrack = document.getElementById("doorway-track");
      if (doorTrack) {
        const dTop = layoutDocTop(doorTrack);
        const dEnd = dTop + Math.max(0, doorTrack.offsetHeight - vh);
        pushStop("door-in", dTop, "Epilogue · Walnut Doors", 1750, "doorway", "chapter-finale");
        pushStop("door-sky", dEnd, "Epilogue · Open Sky Q&A", 880, "smooth");
      }

      const callingCard = document.querySelector(".finale-calling-card");
      if (callingCard) {
        pushStop("finale-card", frameBlock(callingCard), "Epilogue · Contact Card", 880, "smooth");
      }

      const apaSec = document.getElementById("apa-section");
      const footerEl = document.querySelector(".colophon-footer");
      if (apaSec) {
        pushStop(
          "finale-apa",
          footerEl ? frameGroup(apaSec, footerEl) : frameBlock(apaSec),
          "Epilogue · APA Sources",
          820,
          "smooth"
        );
      } else {
        pushStop("finale-apa", maxScroll, "Epilogue · Sources", 820, "smooth");
      }

      this.stops = raw.sort((a, b) => a.y - b.y);
      this.currentIndex = clamp(this.currentIndex, 0, Math.max(0, this.stops.length - 1));
    }

    syncIndexToScroll() {
      if (!this.stops.length) return;
      const sy = window.scrollY || window.pageYOffset;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < this.stops.length; i++) {
        const d = Math.abs(this.stops[i].y - sy);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      this.currentIndex = bestIdx;
      this.emitUI(0);
    }

    stopAnimation() {
      if (this.freeDetainRaf) {
        cancelAnimationFrame(this.freeDetainRaf);
        this.freeDetainRaf = 0;
      }
      if (this.isAnimating) {
        cancelAnimationFrame(this.animRaf);
        this.isAnimating = false;
        this.firstVisitSnapping = false;
        this.animProgress = 0;
        this.animDirection = 0;
      }
      if (this.scrolly) {
        this.scrolly.isProgrammaticScroll = false;
        this.scrolly.settleAtCurrentScroll();
      }
      this.emitUI(0);
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (this.scrolly) this.scrolly.snapActive = this.enabled;
      this.freeCruiseActive = false;
      if (!this.enabled) {
        this.stopAnimation();
        this.syncIndexToScroll();
        // The stop currently visible when switching modes is already seen
        const cur = this.stops[this.currentIndex];
        const sy = window.scrollY || window.pageYOffset;
        if (cur && Math.abs(cur.y - sy) <= 56) {
          this.markVisited(this.currentIndex);
        }
      } else {
        if (this.freeDetainRaf) {
          cancelAnimationFrame(this.freeDetainRaf);
          this.freeDetainRaf = 0;
        }
        this.computeStops();
        this.syncIndexToScroll();
        this.markVisited(this.currentIndex);
      }
      this.emitUI(0);
    }

    toggle() {
      this.setEnabled(!this.enabled);
      return this.enabled;
    }

    // In Auto Snap OFF mode, check if scrolling in direction `dir` is entering an UNVISITED scene.
    // - If the upcoming scene in `dir` has NEVER been visited, return its stop index so we auto-snap to it.
    // - If the upcoming scene HAS already been visited, return -1 so scrolling obeys Auto Snap OFF (free scroll).
    findUnvisitedFreeScrollTarget(dir, isFreshGesture) {
      const n = this.stops.length;
      if (!n) return -1;
      const sy = window.scrollY || window.pageYOffset;

      if (dir > 0) {
        let floorIdx = 0;
        for (let i = 0; i < n; i++) {
          if (this.stops[i].y <= sy + 20) floorIdx = i;
          else break;
        }

        if (!this.isStopVisited(floorIdx) && sy < this.stops[floorIdx].y - 8) {
          return floorIdx;
        }

        const nextIdx = floorIdx + 1;
        if (nextIdx >= n || this.isStopVisited(nextIdx)) {
          return -1;
        }

        // nextIdx is UNVISITED!
        // If user was resting at floorIdx (or starting a fresh gesture right at floorIdx), snap immediately.
        // If user was actively free-cruising down through already-visited stops above floorIdx, let them reach
        // floorIdx comfortably and catch as soon as they scroll past floorIdx toward unvisited nextIdx.
        const floorY = this.stops[floorIdx].y;
        const spanToNext = Math.max(120, this.stops[nextIdx].y - floorY);
        const passThreshold = floorY + Math.min(84, spanToNext * 0.15);

        if (!this.freeCruiseActive || (isFreshGesture && Math.abs(sy - floorY) <= 36) || sy >= passThreshold) {
          return nextIdx;
        }
        return -1;
      } else {
        let ceilIdx = n - 1;
        for (let i = n - 1; i >= 0; i--) {
          if (this.stops[i].y >= sy - 20) ceilIdx = i;
          else break;
        }

        if (!this.isStopVisited(ceilIdx) && sy > this.stops[ceilIdx].y + 8) {
          return ceilIdx;
        }

        const prevIdx = ceilIdx - 1;
        if (prevIdx < 0 || this.isStopVisited(prevIdx)) {
          return -1;
        }

        const ceilY = this.stops[ceilIdx].y;
        const spanToPrev = Math.max(120, ceilY - this.stops[prevIdx].y);
        const passThreshold = ceilY - Math.min(84, spanToPrev * 0.15);

        if (!this.freeCruiseActive || (isFreshGesture && Math.abs(sy - ceilY) <= 36) || sy <= passThreshold) {
          return prevIdx;
        }
        return -1;
      }
    }

    evaluateCurve(curveName, t) {
      if (curveName === "doorway") {
        return t < 0.52
          ? 0.48 * (t / 0.52) * (0.65 + 0.35 * (t / 0.52))
          : 0.48 + 0.52 * (1 - Math.pow(1 - (t - 0.52) / 0.48, 2.6));
      }
      if (curveName === "vortex" || curveName === "portal") {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      }
      return easeInOutCubic(t);
    }

    snapToIndex(targetIdx, customDuration, isFirstVisitAuto = false) {
      if (!this.stops.length) return;
      cancelSmoothScroll();
      if (this.freeDetainRaf) {
        cancelAnimationFrame(this.freeDetainRaf);
        this.freeDetainRaf = 0;
      }

      const clampedIdx = clamp(targetIdx, 0, this.stops.length - 1);
      const startY = window.scrollY || window.pageYOffset;
      const targetStop = this.stops[clampedIdx];
      const dist = targetStop.y - startY;
      this.freeCruiseActive = false;

      if (Math.abs(dist) < 2) {
        cancelAnimationFrame(this.animRaf);
        this.isAnimating = false;
        this.firstVisitSnapping = false;
        this.animProgress = 0;
        this.animDirection = 0;
        this.currentIndex = clampedIdx;
        this.markVisited(clampedIdx);
        if (dist !== 0) window.scrollTo(0, targetStop.y);
        if (this.scrolly) {
          this.scrolly.isProgrammaticScroll = false;
          this.scrolly.settleAtCurrentScroll();
        }
        this.emitUI(0);
        return;
      }

      const dir = dist >= 0 ? 1 : -1;
      const isSingleStep = Math.abs(clampedIdx - this.currentIndex) <= 1;
      const edgeStop = isSingleStep
        ? dir > 0
          ? this.stops[this.currentIndex]
          : this.stops[clampedIdx]
        : null;

      const baseForward = edgeStop ? edgeStop.forwardMs : clamp(Math.abs(dist) * 0.28, 680, 1250);
      const duration =
        customDuration || (dir < 0 ? clamp(Math.round(baseForward * 0.68), 580, 1050) : baseForward);
      const curve = edgeStop ? edgeStop.curve : "cinema";

      cancelAnimationFrame(this.animRaf);
      this.isAnimating = true;
      this.firstVisitSnapping = Boolean(isFirstVisitAuto && !this.enabled);
      this.animProgress = 0;
      this.animDirection = dir;
      this.lastSnapDir = dir;
      this.currentIndex = clampedIdx;
      if (this.scrolly) this.scrolly.isProgrammaticScroll = true;
      const startTime = performance.now();

      const tick = (now) => {
        const t = clamp((now - startTime) / duration, 0, 1);
        this.animProgress = t;
        if (t >= 0.88) {
          this.markVisited(clampedIdx);
        }
        const eased = dir < 0 ? 1 - this.evaluateCurve(curve, 1 - t) : this.evaluateCurve(curve, t);
        window.scrollTo(0, Math.round(startY + dist * eased));
        this.emitUI(t);

        if (t < 1) {
          this.animRaf = requestAnimationFrame(tick);
        } else {
          window.scrollTo(0, targetStop.y);
          this.markVisited(clampedIdx);
          this.isAnimating = false;
          this.firstVisitSnapping = false;
          this.animProgress = 1;
          this.animDirection = 0;
          this.wheelAccum = 0;
          this.cooldownUntil = performance.now() + 300;
          if (this.scrolly) {
            this.scrolly.isProgrammaticScroll = false;
            this.scrolly.settleAtCurrentScroll();
          }
          this.emitUI(0);
        }
      };

      this.animRaf = requestAnimationFrame(tick);
    }

    step(delta) {
      const dir = delta >= 0 ? 1 : -1;
      if (this.isAnimating) {
        if (dir === this.animDirection && this.animProgress < 0.88) {
          return;
        }
        const nextWhileMoving = clamp(this.currentIndex + dir, 0, this.stops.length - 1);
        if (nextWhileMoving !== this.currentIndex) {
          this.snapToIndex(nextWhileMoving);
        }
        return;
      }

      this.computeStops();
      this.syncIndexToScroll();

      const sy = window.scrollY || window.pageYOffset;
      const curStop = this.stops[this.currentIndex];
      let next = clamp(this.currentIndex + dir, 0, this.stops.length - 1);

      if (curStop && dir < 0 && sy - curStop.y > 48) {
        next = this.currentIndex;
      } else if (curStop && dir > 0 && curStop.y - sy > 48) {
        next = this.currentIndex;
      }

      if (next !== this.currentIndex || Math.abs(sy - this.stops[next].y) > 4) {
        this.snapToIndex(next);
      }
    }

    handleDirectionalKey(dir, isRepeat = false) {
      if (this.enabled) {
        if (!isRepeat) this.step(dir);
        return true;
      }
      // Non-snap mode: intercept ONLY if moving into an unvisited scene
      this.computeStops();
      if (this.isAnimating) {
        return true;
      }
      const unvisitedIdx = this.findUnvisitedFreeScrollTarget(dir, true);
      if (unvisitedIdx >= 0) {
        if (!isRepeat) this.snapToIndex(unvisitedIdx, undefined, true);
        return true;
      }
      return false;
    }

    goToElement(targetId) {
      this.computeStops();

      let targetIdx = this.stops.findIndex((s) => s.chapterId === targetId);
      if (targetIdx < 0) {
        const el = document.getElementById(targetId);
        if (!el) return;
        const targetDocY = targetId === "chapter-hero" ? 0 : Math.max(0, layoutDocTop(el) - 70);
        let minD = Infinity;
        this.stops.forEach((s, idx) => {
          const d = Math.abs(s.y - targetDocY);
          if (d < minD) {
            minD = d;
            targetIdx = idx;
          }
        });
      }

      if (targetIdx < 0) return;

      if (this.enabled || !this.isStopVisited(targetIdx)) {
        this.snapToIndex(targetIdx, 920, !this.enabled);
      } else {
        this.stopAnimation();
        this.currentIndex = targetIdx;
        const destY = this.stops[targetIdx].y;
        const startY = window.scrollY || window.pageYOffset;
        const dist = destY - startY;
        if (Math.abs(dist) < 2) {
          window.scrollTo(0, destY);
        } else {
          smoothScrollToElement(targetId);
        }
        this.emitUI(0);
      }
    }

    isModalOpen() {
      return Boolean(document.querySelector(".modal-backdrop.is-open"));
    }

    bindEvents() {
      window.addEventListener(
        "wheel",
        (e) => {
          if (e.ctrlKey || this.isModalOpen()) return;

          const now = performance.now();
          const dy = e.deltaY;
          const absDy = Math.abs(dy);
          const dt = now - this.lastWheelTime;
          const prevAbs = this.lastWheelAbs;
          this.lastWheelTime = now;
          this.lastWheelAbs = absDy;

          if (absDy < 1.5) return;
          const dir = dy > 0 ? 1 : -1;
          const isFreshGesture = dt > 160 || absDy > prevAbs * 1.4 + 14;

          // ------------------------------------------------------------------
          // Mode B: Auto Snap OFF — First-visit scenes auto-snap; visited scenes scroll freely
          // ------------------------------------------------------------------
          if (!this.enabled) {
            if (this.isAnimating) {
              e.preventDefault();
              if (dir !== this.animDirection && absDy > 42) {
                const revUnvisited = this.findUnvisitedFreeScrollTarget(dir, true);
                if (revUnvisited >= 0) {
                  this.snapToIndex(revUnvisited, undefined, true);
                } else {
                  this.stopAnimation();
                }
              }
              return;
            }

            // Absorb residual same-direction trackpad decay right after a first-visit snap lands
            if (now < this.cooldownUntil && dir === this.lastSnapDir && !isFreshGesture) {
              e.preventDefault();
              return;
            }

            if (dt > 240) {
              this.freeCruiseActive = false;
              this.wheelAccum = 0;
            }

            const unvisitedTarget = this.findUnvisitedFreeScrollTarget(dir, isFreshGesture);
            if (unvisitedTarget >= 0) {
              e.preventDefault();
              this.wheelAccum += dy;
              if (Math.abs(this.wheelAccum) >= 14 || isFreshGesture) {
                this.wheelAccum = 0;
                this.snapToIndex(unvisitedTarget, undefined, true);
              }
              return;
            }

            // Target in scroll direction is already visited -> 100% native free scroll!
            this.freeCruiseActive = true;
            this.wheelAccum = 0;
            return;
          }

          // ------------------------------------------------------------------
          // Mode A: Auto Snap ON — Every scene snaps cleanly
          // ------------------------------------------------------------------
          e.preventDefault();

          if (this.isAnimating) {
            if (dir !== this.animDirection && absDy > 42) {
              this.step(dir);
            }
            return;
          }

          if (now < this.cooldownUntil && !isFreshGesture) {
            return;
          }

          if (dt > 180) this.wheelAccum = 0;
          this.wheelAccum += dy;

          if (Math.abs(this.wheelAccum) >= 16) {
            const stepDir = this.wheelAccum > 0 ? 1 : -1;
            this.wheelAccum = 0;
            this.step(stepDir);
          }
        },
        { passive: false }
      );

      // Touch swipe support (both Auto Snap ON and First-Visit Snap in OFF mode)
      window.addEventListener(
        "touchstart",
        (e) => {
          if (this.isModalOpen() || !e.touches[0]) return;
          this.touchStartY = e.touches[0].clientY;
          this.touchActive = true;
        },
        { passive: true }
      );

      window.addEventListener(
        "touchmove",
        (e) => {
          if (!this.touchActive || this.isModalOpen() || !e.touches[0]) return;
          if (this.enabled || this.isAnimating) {
            e.preventDefault();
            return;
          }
          const dy = this.touchStartY - e.touches[0].clientY;
          if (Math.abs(dy) > 10) {
            const dir = dy > 0 ? 1 : -1;
            if (this.findUnvisitedFreeScrollTarget(dir, true) >= 0) {
              e.preventDefault();
            }
          }
        },
        { passive: false }
      );

      window.addEventListener(
        "touchend",
        (e) => {
          if (!this.touchActive || this.isModalOpen()) return;
          this.touchActive = false;
          const endY = e.changedTouches[0] ? e.changedTouches[0].clientY : this.touchStartY;
          const diff = this.touchStartY - endY;
          if (Math.abs(diff) > 36) {
            const dir = diff > 0 ? 1 : -1;
            if (this.enabled) {
              this.step(dir);
            } else {
              const unvisitedTarget = this.findUnvisitedFreeScrollTarget(dir, true);
              if (unvisitedTarget >= 0) {
                this.snapToIndex(unvisitedTarget, undefined, true);
              }
            }
          }
        },
        { passive: true }
      );

      window.addEventListener(
        "scroll",
        () => {
          if (!this.isAnimating && !this.freeDetainRaf && activeSmoothRaf === 0) {
            this.syncIndexToScroll();
            if (!this.enabled) {
              clearTimeout(this.dwellTimer);
              this.dwellTimer = setTimeout(() => {
                const sy = window.scrollY || window.pageYOffset;
                const cur = this.stops[this.currentIndex];
                if (cur && Math.abs(cur.y - sy) <= 44) {
                  this.markVisited(this.currentIndex);
                  this.emitUI(0);
                }
              }, 380);
            }
          }
        },
        { passive: true }
      );

      window.addEventListener("resize", () => {
        this.computeStops();
        if (!this.isAnimating) this.syncIndexToScroll();
      });
      window.addEventListener("load", () => {
        this.computeStops();
        this.syncIndexToScroll();
        this.markVisited(this.currentIndex);
      });
    }

    emitUI(playProgress) {
      const total = Math.max(1, this.stops.length);
      const idx = clamp(this.currentIndex, 0, total - 1);
      const stop = this.stops[idx];
      this.onUpdateUI({
        enabled: this.enabled,
        index: idx + 1,
        total,
        label: stop ? stop.label : "",
        playProgress: this.isAnimating ? playProgress : 0,
        firstVisitSnapActive: this.firstVisitSnapping,
        visitedCount: this.countVisitedStops()
      });
    }
  }

  // ==========================================================================
  // 7. 嚴格幾何形狀命中測試（僅限圓形油畫獎章環內或方形說明卡片框內，排除四角空白與欄間距）
  // ==========================================================================
  function hitTestMedallionItems(items, clientX, clientY) {
    if (!items || !items.length) return -1;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const ring = item.querySelector(".medallion-portrait-ring");
      if (ring) {
        const rRect = ring.getBoundingClientRect();
        const rcx = rRect.left + rRect.width * 0.5;
        const rcy = rRect.top + rRect.height * 0.5;
        const radius = rRect.width * 0.5;
        if (Math.hypot(clientX - rcx, clientY - rcy) <= radius) {
          return i;
        }
      }
      const sheet = item.querySelector(".medallion-sheet-note");
      if (sheet) {
        const sRect = sheet.getBoundingClientRect();
        if (
          clientX >= sRect.left &&
          clientX <= sRect.right &&
          clientY >= sRect.top &&
          clientY <= sRect.bottom
        ) {
          return i;
        }
      }
    }
    return -1;
  }

  // ==========================================================================
  // 8. 第五幕高反差天球星盤羅盤物理磁針引擎 (InteractiveAstrolabeCompass)
  // ==========================================================================
  class InteractiveAstrolabeCompass {
    constructor(widgetEl, needleEl, readoutEl) {
      this.widget = widgetEl;
      this.needle = needleEl;
      this.readout = readoutEl;
      this.angle = 0;
      this.angVel = 0;
      this.spinMomentum = 0;
      this.lastReadoutDeg = -1;
      this.visible = false;
      this.pointer = { x: 0, y: 0, time: -9999, active: false };

      if (!this.widget || !this.needle) return;
      this.bindEvents();
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries[0]) this.visible = entries[0].isIntersecting;
          },
          { rootMargin: "220px" }
        );
        io.observe(this.widget);
      } else {
        this.visible = true;
      }
    }

    bindEvents() {
      window.addEventListener(
        "mousemove",
        (e) => {
          this.pointer.x = e.clientX;
          this.pointer.y = e.clientY;
          this.pointer.time = performance.now();
          this.pointer.active = true;
        },
        { passive: true }
      );

      this.widget.addEventListener("click", () => this.calibrate());
      this.widget.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.calibrate();
        }
      });
    }

    addScrollImpulse(rawVel) {
      if (!this.visible) return;
      this.angVel = clamp(this.angVel + rawVel * 0.08, -22, 22);
    }

    calibrate() {
      this.spinMomentum = 38;
      if (this.widget) {
        this.widget.classList.remove("is-calibrating");
        void this.widget.offsetWidth;
        this.widget.classList.add("is-calibrating");
      }
    }

    render(time) {
      if (!this.widget || !this.needle || !this.visible) return;

      let targetDeg = Math.sin(time * 0.0013) * 16 + Math.cos(time * 0.0007) * 8;
      if (this.pointer.active && time - this.pointer.time < 3400) {
        const rect = this.widget.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = this.pointer.x - cx;
        const dy = this.pointer.y - cy;
        if (Math.hypot(dx, dy) > 8) {
          targetDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
        }
      }

      if (Math.abs(this.spinMomentum) > 0.35) {
        this.angle += this.spinMomentum;
        this.spinMomentum *= 0.942;
      } else {
        this.spinMomentum = 0;
        const delta = ((((targetDeg - this.angle) % 360) + 540) % 360) - 180;
        this.angVel = (this.angVel + delta * 0.046) * 0.82;
        this.angle += this.angVel;
      }

      this.needle.style.transform = `rotate(${this.angle.toFixed(2)}deg)`;

      if (this.readout) {
        const normDeg = Math.round(((this.angle % 360) + 360) % 360) % 360;
        if (normDeg !== this.lastReadoutDeg) {
          this.lastReadoutDeg = normDeg;
          const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
          const dirLabel = dirs[Math.round(normDeg / 45) % 8];
          this.readout.textContent = `ASTROLABE · ${String(normDeg).padStart(3, "0")}° ${dirLabel}`;
        }
      }
    }
  }

  // ==========================================================================
  // 9. 全域非交互區游標星軌微設計 + 空白區點擊星盤漣漪回饋 (CelestialInteractionLayer)
  // ==========================================================================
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

    classifyZone(target, clientX, clientY) {
      if (document.querySelector(".modal-backdrop.is-open")) return "modal";
      if (!target || !(target instanceof Element)) return "blank";

      // 對三枚圓形油畫獎章區採用嚴格幾何命中：僅圓圈或方形文本框內算互動區，四角留白與欄間距皆為空白星域
      const medTrio = target.closest("#medallions-trio");
      if (medTrio) {
        const items = Array.from(medTrio.querySelectorAll(".medallion-item"));
        return hitTestMedallionItems(items, clientX, clientY) >= 0 ? "interactive" : "blank";
      }

      if (
        target.closest(
          "a, button, [role='button'], [role='switch'], input, textarea, select, label, summary, video, .editorial-masthead, .scrolly-hud, .snap-toggle-dock, .constellation-rail, .orb-canvas-box, .exhibition-plate-card, .mind-bubble, .swatch-card, .roadmap-compass-dial"
        )
      ) {
        return "interactive";
      }

      if (
        target.closest(
          ".monograph-sheet, .morph-callout-card, .roadmap-ledger-grid, .door-threshold-caption, .sky-arrival-plaque, .colophon-footer, h1, h2, h3, h4, p, li, blockquote, .act-index-row, .subsection-heading-wrap"
        )
      ) {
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

          if (this.rx < -900) {
            this.rx = x;
            this.ry = y;
          }
          this.mx = x;
          this.my = y;

          const zone = this.classifyZone(e.target, x, y);
          if (zone === "interactive" || zone === "modal") {
            this.targetReticleAlpha = 0;
            return;
          }

          this.targetReticleAlpha = zone === "reading" ? 0.24 : 0.92;

          if (zone === "blank") {
            if (this.ambient) this.ambient.setCursorBreeze(x, y, vx, vy);
            const dist = Math.hypot(x - this.lastSpawnX, y - this.lastSpawnY);
            if (dist >= 13) {
              this.lastSpawnX = x;
              this.lastSpawnY = y;
              this.spawnWakeMote(x, y, vx, vy);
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
        const dragDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
        if (dragDist > 10) return;

        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && sel.toString().trim().length > 0) return;

        const zone = this.classifyZone(e.target, e.clientX, e.clientY);
        if (zone !== "blank") return;

        this.spawnBlankPulse(e.clientX, e.clientY);
      });
    }

    spawnWakeMote(x, y, vx, vy) {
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

      const isIdle =
        this.reticleAlpha < 0.008 &&
        this.trail.length === 0 &&
        this.ripples.length === 0 &&
        this.sparks.length === 0;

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

      // 混合當前境界色調與古典星盤鎏金色 (#E5C996)
      const ac = this.ambient ? this.ambient.curColor : { r: 229, g: 201, b: 150 };
      const cr = Math.round(lerp(229, ac.r, 0.32));
      const cg = Math.round(lerp(201, ac.g, 0.32));
      const cb = Math.round(lerp(150, ac.b, 0.32));

      // 1. 游標星塵尾跡與星座連絲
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
            const lifeA = clamp(1 - Math.max(0, time - a.born) / a.life, 0, 1);
            const lifeB = clamp(1 - Math.max(0, time - b.born) / b.life, 0, 1);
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
        const remain = clamp(1 - Math.max(0, time - m.born) / m.life, 0, 1);
        const alpha = remain * remain * 0.72;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, Math.max(0.2, m.size * (0.55 + remain * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. 空白區點擊星盤漣漪與天文赤經赤緯座標銘刻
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
        // 外層 1px 建築細線擴散波前
        ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(fade * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, outerR, 0, Math.PI * 2);
        ctx.stroke();

        // 內層反向旋轉星盤刻度虛線環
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

        // 四方位游標短刻度線
        const tickIn = outerR - 5;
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

        // 中心幾何四芒星閃光
        if (t < 0.52) {
          const starFade = 1 - t / 0.52;
          ctx.fillStyle = `rgba(255, 248, 232, ${(starFade * 0.9).toFixed(3)})`;
          this.drawFourPointStar(ctx, rp.x, rp.y, lerp(9, 3, t / 0.52), 2.1, t * 0.8);
          ctx.fill();
        }

        // 極簡古典天文觀測座標浮印
        const labelAlpha = Math.sin(clamp(t / 0.88, 0, 1) * Math.PI) * 0.78;
        if (labelAlpha > 0.03) {
          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(245, 226, 188, ${labelAlpha.toFixed(3)})`;
          ctx.fillText(rp.coordLabel, rp.x, rp.y - outerR - 10);
        }
        ctx.restore();
      }

      // 3. 點擊迸發的星塵微粒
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
        const remain = clamp(1 - age / sp.life, 0, 1);
        ctx.fillStyle = `rgba(255, 244, 218, ${(remain * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, Math.max(0.2, sp.size * remain), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. 非交互區跟隨星盤游標分劃環 (Astrolabe Vernier Reticle)
      if (!this.coarsePointer && this.reticleAlpha > 0.012 && this.mx > -900) {
        this.rx = lerp(this.rx, this.mx, 0.24);
        this.ry = lerp(this.ry, this.my, 0.24);
        const a = this.reticleAlpha;

        ctx.save();
        // 滑鼠精確星點與阻尼外環之間的極細切線游絲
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

  window.BrandMotionEngine = {
    AmbientRealmCanvas,
    PearlescentBrandOrb,
    BubblePhysicsEngine,
    WireframeMorphSculpture,
    ScrollyTimelineController,
    AutoSnapDirector,
    InteractiveAstrolabeCompass,
    CelestialInteractionLayer,
    hitTestMedallionItems,
    smoothScrollToElement,
    cancelSmoothScroll
  };
})();

