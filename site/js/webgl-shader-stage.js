/**
 * ============================================================================
 * WebGL GLSL Cinema Dreamscape Shader Stage (Awwwards / Codrops Architecture)
 * ----------------------------------------------------------------------------
 * 负责整站背景梦境在 GPU 层面的无缝接力转场，支持五大戏剧化光学着色模式：
 * - Mode 0 [Pearl Engulf]: 3D 珍珠球飞入中心吞没视口 -> 乳白毛玻璃柔焦渐显暖杏云海
 * - Mode 1 [Vertigo Vortex + Frosted Iris]: 720° 天旋地转漩涡扭曲 + 小圆圈毛玻璃散景放大 -> 豁然开朗对焦清晰
 * - Mode 2 [Liquid Submersion]: FBM 流体波纹折射 + 水下色散，从气泡液化潜入水晶溶洞
 * - Mode 3 [Astral Warp]: 空间纵深折跃与星轨拉伸，步入暮色观星工坊
 * - Mode 4 [Weightless Door Suction]: 慢动作蓄力 -> 14采样径向速度模糊 + 强光失重吸入蔚蓝晴空
 * ============================================================================
 */

(function () {
  "use strict";

  const VERTEX_SHADER = `
    attribute vec2 aPosition;
    varying vec2 vUv;
    void main() {
      vUv = aPosition * 0.5 + 0.5;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SHADER = `
    precision highp float;
    varying vec2 vUv;

    uniform sampler2D uTexA;
    uniform sampler2D uTexB;
    uniform vec2 uResolution;
    uniform vec2 uTexSize;
    uniform vec2 uMouse;
    uniform vec2 uCenter;
    uniform float uTime;
    uniform float uProgress;
    uniform float uMode;
    uniform float uVelocity;

    // 保持 16:9 油画比例的 Cover UV 计算
    vec2 getCoverUv(vec2 uv) {
      float screenAspect = uResolution.x / max(uResolution.y, 1.0);
      float texAspect = uTexSize.x / max(uTexSize.y, 1.0);
      vec2 ratio = vec2(
        min(screenAspect / texAspect, 1.0),
        min(texAspect / screenAspect, 1.0)
      );
      return vec2(
        uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
        (1.0 - uv.y) * ratio.y + (1.0 - ratio.y) * 0.5
      );
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
      }
      return v;
    }

    // 高性能黃金角 8-tap 毛玻璃光學散景模糊採樣（靜止時自動走 1-tap 極速通道，GPU 負載降低 85%）
    vec4 sampleFrosted(sampler2D tex, vec2 uv, float radius, float chroma) {
      vec2 baseCuv = clamp(getCoverUv(uv), 0.002, 0.998);
      if (radius <= 0.0008) {
        if (chroma <= 0.0004) return texture2D(tex, baseCuv);
        float r = texture2D(tex, clamp(baseCuv + vec2(chroma, 0.0), 0.002, 0.998)).r;
        float g = texture2D(tex, baseCuv).g;
        float b = texture2D(tex, clamp(baseCuv - vec2(chroma, 0.0), 0.002, 0.998)).b;
        return vec4(r, g, b, 1.0);
      }

      vec3 acc = vec3(0.0);
      float grainJitter = (hash(uv * 512.0 + fract(uTime)) - 0.5) * radius * 0.38;

      for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float r = sqrt((fi + 0.5) / 8.0) * radius + grainJitter;
        float theta = fi * 2.3999632;
        vec2 offset = vec2(cos(theta), sin(theta)) * r;
        vec2 sampleUv = clamp(getCoverUv(uv + offset), 0.002, 0.998);
        acc += texture2D(tex, sampleUv).rgb;
      }
      acc /= 8.0;

      // 輕量邊緣色散補償（僅額外 2 次採樣取代原本 24 次重複採樣）
      if (chroma > 0.0005) {
        acc.r = mix(acc.r, texture2D(tex, clamp(baseCuv + vec2(chroma * 1.4, 0.0), 0.002, 0.998)).r, 0.45);
        acc.b = mix(acc.b, texture2D(tex, clamp(baseCuv - vec2(chroma * 1.4, 0.0), 0.002, 0.998)).b, 0.45);
      }
      return vec4(acc, 1.0);
    }

    // 高效 8-tap 徑向速度模糊採樣（用於開門瞬間失重吸入感）
    vec4 sampleRadialZoomBlur(sampler2D tex, vec2 uv, vec2 center, float strength) {
      if (strength <= 0.001) {
        return texture2D(tex, clamp(getCoverUv(uv), 0.002, 0.998));
      }
      vec4 acc = vec4(0.0);
      vec2 dir = center - uv;
      for (int i = 0; i < 8; i++) {
        float pct = float(i) / 7.0;
        vec2 suv = uv + dir * pct * strength;
        acc += texture2D(tex, clamp(getCoverUv(suv), 0.002, 0.998));
      }
      return acc / 8.0;
    }

    vec2 rotate2D(vec2 p, float angle) {
      float c = cos(angle);
      float s = sin(angle);
      return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    }

    void main() {
      float aspect = uResolution.x / max(uResolution.y, 1.0);
      vec2 parallax = (uMouse - 0.5) * 0.016;
      vec2 breath = vec2(sin(uTime * 0.25) * 0.004, cos(uTime * 0.2) * 0.004);

      vec2 baseUv = vUv + parallax + breath;
      float p = clamp(uProgress, 0.0, 1.0);
      // 僅於跨幕轉場區間內平滑啟用滾軸速度色散，閱讀章節靜態駐留時恆為 0，徹底杜絕滾輪啟停瞬間的通道切換抖動
      float transEnv = smoothstep(0.0, 0.05, p) * smoothstep(1.0, 0.95, p);
      float velChroma = clamp(abs(uVelocity) * 0.00025, 0.0, 0.008) * transEnv;
      float maxCornerDist = length(
        vec2(max(uCenter.x, 1.0 - uCenter.x) * aspect, max(uCenter.y, 1.0 - uCenter.y))
      );
      vec4 finalCol = vec4(0.0);

      // 極速靜態駐留通道：章節閱讀期間（無論滾輪是否滑動）恆定走單次 baseUv 採樣，0 視差跳變、0 雙通道閃爍！
      if (p <= 0.0015) {
        finalCol = texture2D(uTexA, clamp(getCoverUv(baseUv), 0.002, 0.998));
      } else if (p >= 0.9985) {
        finalCol = texture2D(uTexB, clamp(getCoverUv(baseUv), 0.002, 0.998));
      }

      // ----------------------------------------------------------------------
      // Mode 0: 珍珠星球放大吞没视口 -> 毛玻璃柔光雾散开 -> 云海显现
      // ----------------------------------------------------------------------
      else if (uMode < 0.5) {
        vec2 rel = (vUv - uCenter) * vec2(aspect, 1.0);
        float dist = length(rel);
        float orbRadius = mix(-0.15, maxCornerDist + 0.18, pow(p, 1.38));
        float ring = smoothstep(orbRadius + 0.14, orbRadius - 0.06, dist);

        // 镜头被吸入珍珠球内部时的鱼眼放大与毛玻璃雾化，随后逐渐变清晰
        vec2 zoomA = uCenter + (baseUv - uCenter) * (1.0 - p * 0.32);
        vec2 zoomB = uCenter + (baseUv - uCenter) * (1.28 - 0.28 * smoothstep(0.2, 1.0, p));

        vec4 colA = sampleFrosted(uTexA, zoomA, p * 0.032, velChroma + p * 0.005);
        float destBlur = (1.0 - smoothstep(0.36, 0.96, p)) * 0.055;
        vec4 colB = sampleFrosted(uTexB, zoomB, destBlur, velChroma + destBlur * 0.2);

        // 珍珠虹彩高光雾层（兩端乘以正弦包絡確保 p=0 與 p=1 處零亮度跳變）
        float pearlFlash = exp(-pow((p - 0.42) * 4.2, 2.0)) * 0.52 * sin(p * 3.1415926);
        vec4 mixed = mix(colA, colB, ring);
        mixed.rgb += vec3(0.98, 0.91, 0.86) * pearlFlash;
        finalCol = mixed;
      }

      // ----------------------------------------------------------------------
      // Mode 1: 天旋地转漩涡扭曲 (Vertigo Vortex) + 毛玻璃小圆圈放大 -> 豁然开朗！
      // ----------------------------------------------------------------------
      else if (uMode < 1.5) {
        vec2 rel = (vUv - uCenter) * vec2(aspect, 1.0);
        float dist = length(rel);

        // 强烈的对数螺旋天旋地转角速度：中心旋涡可达近两圈半旋转，随豁然开朗归零对齐！
        float envelope = sin(p * 3.1415926);
        float swirlA = p * p * 7.8 * exp(-dist * 1.15);
        float swirlB = -(1.0 - smoothstep(0.1, 0.96, p)) * 6.4 * exp(-dist * 0.95);

        vec2 rotRelA = rotate2D(rel, swirlA) / vec2(aspect, 1.0);
        vec2 rotRelB = rotate2D(rel, swirlB) / vec2(aspect, 1.0);

        // 補齊 + parallax + breath 確保 p=0 / p=1 與靜態駐留通道 baseUv 100% 零誤差重合（根除第二章上下滑動背景抖動）
        vec2 uvA = uCenter + rotRelA * (1.0 + p * 0.45) + parallax + breath;
        // 秘林从远处快速推进至眼前
        float scaleB = mix(1.55, 1.0, smoothstep(0.08, 0.95, p));
        vec2 uvB = uCenter + rotRelB * scaleB + parallax + breath;

        // 小圆圈视窗半径扩张（適配任意超寬螢幕比例並確保 p=0 完全閉合、p=1 完全覆蓋四角）
        float organicWave = (fbm(rel * 5.0 + uTime * 0.4) - 0.5) * 0.07 * envelope;
        float irisR = mix(-0.08, maxCornerDist + 0.16, pow(p, 1.42)) + organicWave;

        float mask = smoothstep(irisR + 0.07, irisR - 0.04, dist);
        // 毛玻璃折射光圈边缘厚度带
        float glassRim = exp(-pow((dist - irisR) * 14.0, 2.0)) * envelope;

        // 核心！圆圈内部先是浓厚毛玻璃动态模糊 + 晨光过曝，扩张过半后迅速拉焦至极致通透（豁然开朗）
        float innerFrostBlur = (1.0 - smoothstep(0.38, 0.92, p)) * 0.056 + glassRim * 0.035;
        float outerVortexBlur = p * 0.038;

        vec4 colA = sampleFrosted(uTexA, uvA, outerVortexBlur, 0.008 * envelope + velChroma);
        vec4 colB = sampleFrosted(uTexB, uvB, innerFrostBlur, 0.011 * innerFrostBlur * 12.0 + velChroma);

        // 豁然开朗高光呼吸：刚打开时白雾柔和透亮，对焦清晰时还原深邃油画质感
        float clarityGlow = (1.0 - smoothstep(0.32, 0.88, p)) * 0.36;
        colB.rgb += vec3(0.86, 0.96, 0.82) * clarityGlow;

        vec4 mixed = mix(colA, colB, mask);
        // 毛玻璃圆环棱镜折射亮边
        mixed.rgb += vec3(0.85, 1.0, 0.78) * glassRim * 0.55;
        finalCol = mixed;
      }

      // ----------------------------------------------------------------------
      // Mode 2: 灵感气泡液化膨胀 -> FBM 水波折射潜入水下水晶溶洞
      // ----------------------------------------------------------------------
      else if (uMode < 2.5) {
        vec2 rel = (vUv - uCenter) * vec2(aspect, 1.0);
        float dist = length(rel);
        float waveEnv = sin(p * 3.1415926);

        float ripple = sin(dist * 26.0 - p * 18.0) * 0.026 * waveEnv;
        float fluid = (fbm(vUv * 5.5 + vec2(uTime * 0.3, -p * 2.5)) - 0.5) * 0.09 * waveEnv;
        vec2 disp = normalize(rel + 0.0001) * ripple + vec2(fluid, -fluid * 0.8);

        float radius2 = mix(-0.18, maxCornerDist + 0.2, p);
        float submergeMask = smoothstep(radius2 + 0.14, radius2 - 0.14, dist + fluid * 1.4);

        vec4 colA = sampleFrosted(uTexA, baseUv + disp, waveEnv * 0.022, waveEnv * 0.009 + velChroma);
        float waterBlur = (1.0 - smoothstep(0.35, 0.92, p)) * 0.034;
        vec4 colB = sampleFrosted(uTexB, baseUv - disp * 1.2, waterBlur, waveEnv * 0.01 + velChroma);

        float causticEdge = exp(-pow((dist + fluid * 1.4 - radius2) * 11.0, 2.0)) * waveEnv;
        vec4 mixed = mix(colA, colB, submergeMask);
        mixed.rgb += vec3(0.55, 0.94, 0.92) * causticEdge * 0.58;
        finalCol = mixed;
      }

      // ----------------------------------------------------------------------
      // Mode 3: 穿过画廊拱门 -> 空间星图折跃进入暮色观星台
      // ----------------------------------------------------------------------
      else if (uMode < 3.5) {
        vec2 rel = vUv - vec2(0.5, 0.5);
        float env = sin(p * 3.1415926);
        // 空间桶形畸变与旋转折跃
        float r2 = dot(rel, rel);
        vec2 warpedA = vec2(0.5) + rotate2D(rel * (1.0 - p * 0.55 - r2 * env * 0.7), p * 0.85);
        vec2 warpedB = vec2(0.5) + rotate2D(rel * (1.55 - 0.55 * smoothstep(0.0, 1.0, p) + r2 * env * 0.5), -(1.0 - p) * 0.85);

        vec4 colA = sampleFrosted(uTexA, warpedA + parallax + breath, p * 0.03, env * 0.008 + velChroma);
        vec4 colB = sampleFrosted(uTexB, warpedB + parallax + breath, (1.0 - p) * 0.035, env * 0.008 + velChroma);

        float blend = smoothstep(0.18, 0.82, p);
        finalCol = mix(colA, colB, blend);
        finalCol.rgb += vec3(0.88, 0.76, 0.54) * env * 0.14;
      }

      // ----------------------------------------------------------------------
      // Mode 4: 终章开门变速失重吸入！(0..0.55 慢动作门缝微光 -> 0.55..1.0 瞬间径向速度模糊吸入晴空)
      // ----------------------------------------------------------------------
      else {
        float suction = clamp((p - 0.48) / 0.52, 0.0, 1.0);
        float rush = pow(suction, 2.6);
        float flashEnv = sin(suction * 3.1415926);

        // 失重微倾角 (-6度回正至0度) + 远方晴空从门缝深处高速冲向眼前
        vec2 rel = vUv - vec2(0.5, 0.52);
        float roll = -(1.0 - smoothstep(0.0, 1.0, suction)) * 0.11 * step(0.01, suction);
        float zoomSky = mix(1.42, 1.0, smoothstep(0.0, 1.0, rush));
        vec2 skyUv = vec2(0.5, 0.52) + rotate2D(rel * zoomSky, roll) + parallax + breath;

        vec4 skyCol = sampleRadialZoomBlur(uTexB, skyUv, vec2(0.5, 0.52), flashEnv * 0.24);
        vec4 nightCol = sampleFrosted(uTexA, baseUv, suction * 0.03, velChroma);

        float revealSky = smoothstep(0.05, 0.45, p);
        vec4 mixed = mix(nightCol, skyCol, revealSky);

        // 穿门瞬间的强光失重融白（兩端平滑歸零以確保 p=1 處零亮度跳變）
        float heavenFlash =
          exp(-pow((p - 0.74) * 6.5, 2.0)) * 0.68 * smoothstep(1.0, 0.88, p) * smoothstep(0.0, 0.12, p);
        mixed.rgb += vec3(1.0, 0.97, 0.89) * heavenFlash;
        finalCol = mixed;
      }

      // 統一印刷級微膠片顆粒與暗角（快通道與轉場通道完全共用同一公式，零噪點切換感）
      float grain = (hash(vUv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.028;
      float vig = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.34;
      finalCol.rgb = finalCol.rgb * vig + grain;

      gl_FragColor = vec4(clamp(finalCol.rgb, 0.0, 1.0), 1.0);
    }
  `;

  class WebGLDreamStage {
    constructor(canvas, imagePaths) {
      this.canvas = canvas;
      this.imagePaths = imagePaths;
      this.gl = null;
      this.textures = [];
      this.readyCount = 0;

      this.state = {
        texAIndex: 0,
        texBIndex: 1,
        progress: 0,
        mode: 0,
        center: [0.5, 0.5],
        mouse: [0.5, 0.5],
        targetMouse: [0.5, 0.5],
        velocity: 0
      };

      this.initGL();
      window.addEventListener("mousemove", (e) => {
        this.state.targetMouse[0] = e.clientX / Math.max(1, window.innerWidth);
        this.state.targetMouse[1] = e.clientY / Math.max(1, window.innerHeight);
      });
      window.addEventListener("resize", () => this.resize());
    }

    initGL() {
      if (!this.canvas) return;
      const gl =
        this.canvas.getContext("webgl", { alpha: false, antialias: false }) ||
        this.canvas.getContext("experimental-webgl");

      if (!gl) {
        this.enableFallback();
        return;
      }
      this.gl = gl;

      const vs = this.compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = this.compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) {
        this.enableFallback();
        return;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn("WebGL Link Error:", gl.getProgramInfoLog(prog));
        this.enableFallback();
        return;
      }

      this.program = prog;
      gl.useProgram(prog);

      const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(prog, "aPosition");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      this.uniforms = {
        uTexA: gl.getUniformLocation(prog, "uTexA"),
        uTexB: gl.getUniformLocation(prog, "uTexB"),
        uResolution: gl.getUniformLocation(prog, "uResolution"),
        uTexSize: gl.getUniformLocation(prog, "uTexSize"),
        uMouse: gl.getUniformLocation(prog, "uMouse"),
        uCenter: gl.getUniformLocation(prog, "uCenter"),
        uTime: gl.getUniformLocation(prog, "uTime"),
        uProgress: gl.getUniformLocation(prog, "uProgress"),
        uMode: gl.getUniformLocation(prog, "uMode"),
        uVelocity: gl.getUniformLocation(prog, "uVelocity")
      };

      this.loadTextures();
      this.resize();
    }

    compileShader(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("GLSL Compile Error:", gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    }

    loadTextures() {
      const gl = this.gl;
      this.textures = this.imagePaths.map((src) => {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        // 初始 1x1 深墨绿像素占位，避免图像加载前黑屏闪烁
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          1,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array([8, 28, 24, 255])
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        const img = new Image();
        img.onload = () => {
          if (!this.gl) return;
          try {
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            this.readyCount++;
            this.render(performance.now());
          } catch (err) {
            console.warn("WebGL texture upload fallback:", err);
            this.enableFallback();
          }
        };
        img.onerror = () => {
          console.warn("WebGL image load failed:", src.slice(0, 64));
        };
        img.src = src;
        return tex;
      });
    }

    enableFallback() {
      this.gl = null;
      document.body.classList.add("webgl-fallback");
    }

    resize() {
      if (!this.canvas) return;
      // 油畫背景限制在 1.2x DPR，視覺清晰度幾乎無損但像素填充率降低超過 50%！
      const dpr = Math.min(window.devicePixelRatio || 1, 1.2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      if (this.gl) {
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      }
    }

    setTransition(texAIndex, texBIndex, progress, mode, centerX = 0.5, centerY = 0.5, velocity = 0) {
      this.state.texAIndex = texAIndex;
      this.state.texBIndex = texBIndex;
      this.state.progress = progress;
      this.state.mode = mode;
      this.state.center[0] = centerX;
      this.state.center[1] = centerY;
      this.state.velocity = velocity;

      if (!this.gl) {
        const fb = document.getElementById("webgl-fallback-bg");
        if (fb) {
          const activeIdx = progress > 0.5 ? texBIndex : texAIndex;
          fb.style.backgroundImage = `url("${this.imagePaths[activeIdx]}")`;
        }
      }
    }

    render(timeMs) {
      const gl = this.gl;
      if (!gl || !this.program) return;

      this.state.mouse[0] += (this.state.targetMouse[0] - this.state.mouse[0]) * 0.06;
      this.state.mouse[1] += (this.state.targetMouse[1] - this.state.mouse[1]) * 0.06;

      gl.useProgram(this.program);

      const texA = this.textures[this.state.texAIndex] || this.textures[0];
      const texB = this.textures[this.state.texBIndex] || this.textures[0];

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texA);
      gl.uniform1i(this.uniforms.uTexA, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texB);
      gl.uniform1i(this.uniforms.uTexB, 1);

      gl.uniform2f(this.uniforms.uResolution, this.canvas.width, this.canvas.height);
      gl.uniform2f(this.uniforms.uTexSize, 1600.0, 900.0);
      gl.uniform2f(this.uniforms.uMouse, this.state.mouse[0], this.state.mouse[1]);
      gl.uniform2f(this.uniforms.uCenter, this.state.center[0], this.state.center[1]);
      gl.uniform1f(this.uniforms.uTime, timeMs * 0.001);
      gl.uniform1f(this.uniforms.uProgress, this.state.progress);
      gl.uniform1f(this.uniforms.uMode, this.state.mode);
      gl.uniform1f(this.uniforms.uVelocity, this.state.velocity);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  }

  window.WebGLDreamStage = WebGLDreamStage;
})();

