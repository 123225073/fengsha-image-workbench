/* ==========================================================================
   风沙生图工作台 · 原生 WebGL 3D 样机渲染引擎 (Zero-Dependency)
   - 支持悬浮画框 / 商业展板 / 电脑屏幕 / 精装礼盒 4 款高精度 3D 载体
   - 支持星夜冷光 / 暖金展厅 / 霓虹赛博 / 纯净柔光 4 种实时动态展厅光影
   - 原生 Canvas 输出，支持 60fps 无弹窗 MediaRecorder 录屏、一键 360° 环绕运镜与高清 PNG 截图
   ========================================================================== */

(() => {
  const LIGHT_THEMES = {
    starlight: {
      bgBase: [0.027, 0.047, 0.063],
      glow1: [0.424, 0.910, 0.776, 0.25],
      glow1Pos: [0.50, 0.24],
      glow2: [0.361, 0.525, 0.902, 0.20],
      glow2Pos: [0.52, 0.90],
      keyColor: [0.92, 0.98, 1.0],
      fillColor: [0.34, 0.78, 0.72],
      rimColor: [0.48, 0.92, 0.80]
    },
    warmgold: {
      bgBase: [0.078, 0.063, 0.043],
      glow1: [0.965, 0.808, 0.478, 0.30],
      glow1Pos: [0.45, 0.22],
      glow2: [0.714, 0.463, 0.259, 0.22],
      glow2Pos: [0.60, 0.88],
      keyColor: [1.0, 0.93, 0.82],
      fillColor: [0.82, 0.58, 0.32],
      rimColor: [0.98, 0.82, 0.50]
    },
    cyber: {
      bgBase: [0.035, 0.031, 0.078],
      glow1: [0.0, 0.922, 0.839, 0.30],
      glow1Pos: [0.24, 0.25],
      glow2: [0.831, 0.337, 1.0, 0.28],
      glow2Pos: [0.78, 0.72],
      keyColor: [0.88, 0.98, 1.0],
      fillColor: [0.78, 0.34, 0.96],
      rimColor: [0.12, 0.95, 0.88]
    },
    soft: {
      bgBase: [0.110, 0.137, 0.149],
      glow1: [0.941, 0.961, 0.949, 0.26],
      glow1Pos: [0.50, 0.34],
      glow2: [0.70, 0.78, 0.76, 0.14],
      glow2Pos: [0.50, 0.86],
      keyColor: [1.0, 1.0, 0.99],
      fillColor: [0.76, 0.82, 0.84],
      rimColor: [0.92, 0.96, 0.95]
    },
    crimson: {
      bgBase: [0.068, 0.018, 0.022],
      glow1: [0.96, 0.24, 0.20, 0.32],
      glow1Pos: [0.35, 0.22],
      glow2: [0.98, 0.72, 0.28, 0.24],
      glow2Pos: [0.72, 0.84],
      keyColor: [1.0, 0.88, 0.82],
      fillColor: [0.90, 0.28, 0.22],
      rimColor: [0.98, 0.74, 0.34]
    },
    aurora: {
      bgBase: [0.018, 0.052, 0.078],
      glow1: [0.22, 0.82, 1.0, 0.30],
      glow1Pos: [0.28, 0.20],
      glow2: [0.30, 0.98, 0.72, 0.24],
      glow2Pos: [0.74, 0.76],
      keyColor: [0.88, 0.98, 1.0],
      fillColor: [0.24, 0.76, 0.96],
      rimColor: [0.42, 0.98, 0.84]
    },
    gallery: {
      bgBase: [0.032, 0.034, 0.038],
      glow1: [1.0, 0.96, 0.88, 0.24],
      glow1Pos: [0.50, 0.10],
      glow2: [0.65, 0.62, 0.56, 0.10],
      glow2Pos: [0.50, 0.92],
      keyColor: [1.0, 0.97, 0.92],
      fillColor: [0.52, 0.54, 0.58],
      rimColor: [0.94, 0.90, 0.82]
    },
    holo: {
      bgBase: [0.048, 0.026, 0.088],
      glow1: [0.94, 0.34, 0.96, 0.32],
      glow1Pos: [0.22, 0.28],
      glow2: [0.34, 0.88, 1.0, 0.28],
      glow2Pos: [0.80, 0.72],
      keyColor: [0.96, 0.92, 1.0],
      fillColor: [0.86, 0.38, 0.96],
      rimColor: [0.38, 0.94, 0.98]
    }
  };

  /* -------------------- 矩阵与向量数学工具 -------------------- */
  function mat4Identity() {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4Translate(x, y, z) {
    const m = mat4Identity();
    m[12] = x; m[13] = y; m[14] = z;
    return m;
  }

  function mat4Scale(x, y, z) {
    const m = mat4Identity();
    m[0] = x; m[5] = y; m[10] = z;
    return m;
  }

  function mat4RotateX(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([
      1, 0, 0, 0,
      0, c, s, 0,
      0, -s, c, 0,
      0, 0, 0, 1
    ]);
  }

  function mat4RotateY(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([
      c, 0, -s, 0,
      0, 1, 0, 0,
      s, 0, c, 0,
      0, 0, 0, 1
    ]);
  }

  /* -------------------- 几何体构建器 -------------------- */
  function createBoxGeometry(w, h, d, options = {}) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const onlyFaces = options.faces || ["front", "back", "right", "left", "top", "bottom"];
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const faceDefs = {
      front: {
        n: [0, 0, 1],
        v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]],
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      },
      back: {
        n: [0, 0, -1],
        v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]],
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      },
      right: {
        n: [1, 0, 0],
        v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]],
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      },
      left: {
        n: [-1, 0, 0],
        v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]],
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      },
      top: {
        n: [0, 1, 0],
        v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]],
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      },
      bottom: {
        n: [0, -1, 0],
        v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]],
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      }
    };

    let vertOffset = 0;
    for (const name of onlyFaces) {
      const f = faceDefs[name];
      if (!f) continue;
      for (let i = 0; i < 4; i++) {
        positions.push(...f.v[i]);
        normals.push(...f.n);
        uvs.push(...f.uv[i]);
      }
      indices.push(
        vertOffset, vertOffset + 1, vertOffset + 2,
        vertOffset, vertOffset + 2, vertOffset + 3
      );
      vertOffset += 4;
    }

    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      uvs: new Float32Array(uvs),
      indices: new Uint16Array(indices)
    };
  }

  /* -------------------- 着色器源码 -------------------- */
  const BG_VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.999, 1.0);
    }
  `;

  const BG_FS = `
    precision mediump float;
    varying vec2 vUv;
    uniform vec3 uBgBase;
    uniform vec4 uGlow1;
    uniform vec2 uGlow1Pos;
    uniform vec4 uGlow2;
    uniform vec2 uGlow2Pos;
    uniform float uAspect;
    uniform float uShadowAlpha;
    uniform sampler2D uBgTex;
    uniform float uHasBgTex;

    void main() {
      vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
      vec3 col = uBgBase;

      if (uHasBgTex > 0.5) {
        vec3 texCol = texture2D(uBgTex, uv).rgb;
        col = texCol * 0.86;
      } else {
        vec2 d1 = (uv - uGlow1Pos) * vec2(1.0, 1.15);
        float g1 = exp(-dot(d1, d1) * 5.2) * uGlow1.a;
        col += uGlow1.rgb * g1;

        vec2 d2 = (uv - uGlow2Pos) * vec2(1.05, 1.25);
        float g2 = exp(-dot(d2, d2) * 5.8) * uGlow2.a;
        col += uGlow2.rgb * g2;
      }

      // 柔和地面椭圆投影
      vec2 ds = (uv - vec2(0.5, 0.855)) * vec2(uAspect * 1.45, 7.6);
      float shadow = exp(-dot(ds, ds) * 1.8) * uShadowAlpha;
      col = mix(col, vec3(0.01, 0.015, 0.02), shadow);

      // 电影感微暗角
      vec2 dv = uv - 0.5;
      float vig = 1.0 - dot(dv, dv) * 0.55;
      col *= clamp(vig, 0.65, 1.04);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const MESH_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;
    uniform mat4 uModel;
    uniform mat4 uViewProj;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(mat3(uModel) * aNorm);
      vUv = aUv;
      gl_Position = uViewProj * wp;
    }
  `;

  const MESH_FS = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform float uUseTex;
    uniform vec3 uBaseColor;
    uniform float uShininess;
    uniform float uSpecStrength;
    uniform float uAmbient;
    uniform vec3 uKeyColor;
    uniform vec3 uFillColor;
    uniform vec3 uRimColor;
    uniform vec3 uCamPos;
    uniform float uIsArt;
    uniform float uImgScale;
    uniform vec2 uImgOffset;

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(uCamPos - vWorldPos);

      vec3 L1 = normalize(vec3(2.4, 3.2, 4.2));
      vec3 L2 = normalize(vec3(-3.0, -0.8, 2.2));
      vec3 L3 = normalize(vec3(0.0, 2.8, -3.5));

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);
      float diff3 = max(dot(N, L3), 0.0);

      vec3 H1 = normalize(L1 + V);
      float spec1 = pow(max(dot(N, H1), 0.0), uShininess) * uSpecStrength;

      vec3 H2 = normalize(L2 + V);
      float spec2 = pow(max(dot(N, H2), 0.0), uShininess * 0.7) * uSpecStrength * 0.35;

      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

      vec3 albedo = uBaseColor;
      if (uUseTex > 0.5) {
        vec2 sampleUv = vUv;
        if (uIsArt > 0.5) {
          sampleUv = (vUv - 0.5) / max(0.35, uImgScale) + 0.5 - uImgOffset;
          if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
            albedo = vec3(0.07, 0.09, 0.11);
          } else {
            albedo = texture2D(uTex, sampleUv).rgb;
          }
        } else {
          albedo = texture2D(uTex, sampleUv).rgb;
        }
      }

      // 作品画面保留更高自发光/清晰度，避免暗角死黑
      vec3 lighting = vec3(uAmbient)
        + uKeyColor * diff1 * (uUseTex > 0.5 ? 0.42 : 0.78)
        + uFillColor * diff2 * (uUseTex > 0.5 ? 0.14 : 0.34)
        + uRimColor * diff3 * 0.18;

      vec3 col = albedo * lighting
        + uKeyColor * spec1
        + uFillColor * spec2
        + uRimColor * fresnel * (uUseTex > 0.5 ? 0.10 : 0.24);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const err = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error("Shader compile error: " + err);
    }
    return shader;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const err = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error("Program link error: " + err);
    }
    return prog;
  }

  /* -------------------- 离屏纹理生成（POT 高清 Mipmap） -------------------- */
  function createKeyboardCanvas() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#354047");
    grad.addColorStop(0.65, "#232b30");
    grad.addColorStop(1, "#181e22");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // 键盘凹槽
    ctx.fillStyle = "rgba(8, 12, 15, 0.55)";
    ctx.fillRect(42, 46, 428, 224);

    // 键帽阵列
    const rows = 5;
    const cols = 13;
    const padX = 52;
    const padY = 58;
    const gap = 5;
    const keyW = (408 - gap * (cols - 1)) / cols;
    const keyH = (200 - gap * (rows - 1)) / rows;
    ctx.fillStyle = "#101518";
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        if (r === 4 && col >= 4 && col <= 8) {
          if (col === 4) {
            ctx.fillRect(padX + col * (keyW + gap), padY + r * (keyH + gap), keyW * 5 + gap * 4, keyH);
          }
          continue;
        }
        ctx.fillRect(padX + col * (keyW + gap), padY + r * (keyH + gap), keyW, keyH);
      }
    }

    // 玻璃触控板
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.fillRect(166, 308, 180, 142);
    ctx.strokeRect(166, 308, 180, 142);
    return c;
  }

  function createCoverTextureCanvas(img, targetAspect, size = 1024) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#101619";
    ctx.fillRect(0, 0, size, size);

    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const imgAspect = iw / ih;

    let sx = 0, sy = 0, sw = iw, sh = ih;
    if (targetAspect) {
      if (imgAspect > targetAspect) {
        sw = ih * targetAspect;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / targetAspect;
        sy = (ih - sh) / 2;
      }
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
    return c;
  }

  function uploadCanvasTexture(gl, sourceCanvas) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const ext = gl.getExtension("EXT_texture_filter_anisotropic")
      || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    if (ext) {
      const maxAniso = gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4;
      gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
    }
    return tex;
  }

  /* -------------------- 主引擎类 -------------------- */
  class Mockup3DEngine {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance"
      });
      if (!gl) throw new Error("WebGL unavailable");
      this.gl = gl;

      this.bgProg = createProgram(gl, BG_VS, BG_FS);
      this.meshProg = createProgram(gl, MESH_VS, MESH_FS);

      // 全屏背景 Quad
      this.bgVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bgVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      this.keyboardTex = uploadCanvasTexture(gl, createKeyboardCanvas());
      this.bgTex = null;
      this.artTextures = {};
      this.sourceImg = null;
      this.imgAspect = 4 / 3;
      this.meshes = [];

      this.state = {
        model: "frame",
        light: "starlight",
        rx: -10,
        ry: -24,
        zoom: 1,
        imgScale: 1,
        imgOffsetX: 0,
        imgOffsetY: 0
      };

      this.destroyed = false;
      this.resize();
    }

    resize() {
      if (this.destroyed) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // H.264 / MP4 YUV420 编码器严格要求宽高为偶数，对齐偶数避免 125%/150% 缩放下录屏丢帧
      const w = Math.max(640, Math.round((rect.width || 720) * dpr)) & ~1;
      const h = Math.max(440, Math.round((rect.height || 540) * dpr)) & ~1;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    loadImage(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        if (!url.startsWith("blob:") && !url.startsWith("data:")) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          if (this.destroyed) return;
          this.sourceImg = img;
          const iw = img.naturalWidth || img.width || 4;
          const ih = img.naturalHeight || img.height || 3;
          this.imgAspect = Math.max(0.55, Math.min(1.85, iw / ih));
          this.clearArtTextures();
          this.rebuildModel();
          this.render();
          resolve(img);
        };
        img.onerror = () => reject(new Error("图片加载失败"));
        img.src = url;
      });
    }

    loadBackgroundImage(url) {
      if (!url) {
        if (this.bgTex) { this.gl.deleteTexture(this.bgTex); this.bgTex = null; }
        this.render();
        return Promise.resolve();
      }
      return new Promise((resolve, reject) => {
        const img = new Image();
        if (!url.startsWith("blob:") && !url.startsWith("data:")) img.crossOrigin = "anonymous";
        img.onload = () => {
          if (this.destroyed) return;
          if (this.bgTex) this.gl.deleteTexture(this.bgTex);
          const c = createCoverTextureCanvas(img, this.canvas.width / Math.max(1, this.canvas.height), 1024);
          this.bgTex = uploadCanvasTexture(this.gl, c);
          this.render();
          resolve(img);
        };
        img.onerror = () => reject(new Error("背景加载失败"));
        img.src = url;
      });
    }

    clearArtTextures() {
      const gl = this.gl;
      for (const k of Object.keys(this.artTextures)) {
        gl.deleteTexture(this.artTextures[k]);
      }
      this.artTextures = {};
    }

    getArtTexture(key, aspect) {
      if (!this.sourceImg) return null;
      if (!this.artTextures[key]) {
        const c = createCoverTextureCanvas(this.sourceImg, aspect, 1024);
        this.artTextures[key] = uploadCanvasTexture(this.gl, c);
      }
      return this.artTextures[key];
    }

    clearMeshes() {
      const gl = this.gl;
      for (const m of this.meshes) {
        gl.deleteBuffer(m.vboPos);
        gl.deleteBuffer(m.vboNorm);
        gl.deleteBuffer(m.vboUv);
        gl.deleteBuffer(m.ibo);
      }
      this.meshes = [];
    }

    addMesh(geom, localMatrix, material) {
      const gl = this.gl;
      const vboPos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vboPos);
      gl.bufferData(gl.ARRAY_BUFFER, geom.positions, gl.STATIC_DRAW);

      const vboNorm = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vboNorm);
      gl.bufferData(gl.ARRAY_BUFFER, geom.normals, gl.STATIC_DRAW);

      const vboUv = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vboUv);
      gl.bufferData(gl.ARRAY_BUFFER, geom.uvs, gl.STATIC_DRAW);

      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

      this.meshes.push({
        vboPos, vboNorm, vboUv, ibo,
        count: geom.indices.length,
        localMatrix: localMatrix || mat4Identity(),
        material
      });
    }

    rebuildModel() {
      this.clearMeshes();
      const model = this.state.model;

      if (model === "frame") {
        // 悬浮画框：按图片实际比例自适应，不裁切
        const aspect = this.imgAspect;
        const maxW = 2.45;
        const maxH = 1.95;
        let artW = maxW;
        let artH = artW / aspect;
        if (artH > maxH) {
          artH = maxH;
          artW = artH * aspect;
        }
        const border = 0.14;
        const depth = 0.15;
        const tex = this.getArtTexture("frame", aspect);

        // 金属暗曜石外框
        this.addMesh(createBoxGeometry(artW + border * 2, artH + border * 2, depth), mat4Identity(), {
          color: [0.14, 0.18, 0.20],
          shininess: 48,
          specStrength: 0.42,
          ambient: 0.34
        });
        // 内嵌微亮银边
        this.addMesh(
          createBoxGeometry(artW + 0.035, artH + 0.035, 0.02, {faces: ["front"]}),
          mat4Translate(0, 0, depth / 2 + 0.002),
          {color: [0.68, 0.75, 0.72], shininess: 64, specStrength: 0.5, ambient: 0.4}
        );
        // 作品画布
        this.addMesh(
          createBoxGeometry(artW, artH, 0.02, {faces: ["front"]}),
          mat4Translate(0, 0, depth / 2 + 0.006),
          {texture: tex, color: [0.18, 0.22, 0.24], shininess: 72, specStrength: 0.22, ambient: 0.78}
        );
      } else if (model === "standee") {
        // 商业展板
        const w = 1.56, h = 2.34, d = 0.10;
        const tex = this.getArtTexture("standee", (w - 0.10) / (h - 0.10));
        // 展板银灰铝合金机身
        this.addMesh(createBoxGeometry(w, h, d), mat4Translate(0, 0.10, 0), {
          color: [0.42, 0.48, 0.46],
          shininess: 62,
          specStrength: 0.55,
          ambient: 0.36
        });
        // 展板正面海报
        this.addMesh(
          createBoxGeometry(w - 0.10, h - 0.10, 0.01, {faces: ["front"]}),
          mat4Translate(0, 0.10, d / 2 + 0.004),
          {texture: tex, color: [0.2, 0.24, 0.26], shininess: 64, specStrength: 0.20, ambient: 0.78}
        );
        // 稳重金属底座
        this.addMesh(
          createBoxGeometry(w + 0.32, 0.10, 0.68),
          mat4Translate(0, -h / 2 + 0.05, 0.04),
          {color: [0.14, 0.19, 0.21], shininess: 52, specStrength: 0.48, ambient: 0.32}
        );
      } else if (model === "laptop") {
        // 超薄笔记本电脑
        const w = 2.55, h = 1.62, lidD = 0.06;
        const deckD = 1.68, deckH = 0.075;
        const tex = this.getArtTexture("laptop", (w - 0.16) / (h - 0.20));

        // 屏幕盖（微仰 12°）
        const lidPivot = mat4Multiply(
          mat4Translate(0, 0.22, -0.52),
          mat4RotateX(-0.14)
        );
        this.addMesh(createBoxGeometry(w, h, lidD), lidPivot, {
          color: [0.17, 0.21, 0.24],
          shininess: 68,
          specStrength: 0.55,
          ambient: 0.35
        });
        // 屏幕发光显示区
        const screenMat = mat4Multiply(lidPivot, mat4Translate(0, 0.02, lidD / 2 + 0.004));
        this.addMesh(
          createBoxGeometry(w - 0.16, h - 0.20, 0.008, {faces: ["front"]}),
          screenMat,
          {texture: tex, color: [0.15, 0.18, 0.20], shininess: 90, specStrength: 0.24, ambient: 0.84}
        );
        // 机身底座（略宽）
        const deckMat = mat4Translate(0, -0.60, 0.22);
        this.addMesh(createBoxGeometry(w + 0.18, deckH, deckD), deckMat, {
          color: [0.22, 0.27, 0.30],
          shininess: 70,
          specStrength: 0.58,
          ambient: 0.36
        });
        // 键盘与触控板表面
        this.addMesh(
          createBoxGeometry(w + 0.12, 0.01, deckD - 0.06, {faces: ["top"]}),
          mat4Translate(0, -0.60 + deckH / 2 + 0.002, 0.22),
          {texture: this.keyboardTex, color: [0.2, 0.24, 0.26], shininess: 32, specStrength: 0.18, ambient: 0.65}
        );
      } else if (model === "phone") {
        // 全面屏旗舰手机
        const w = 1.18, h = 2.40, d = 0.11;
        const tex = this.getArtTexture("phone", (w - 0.10) / (h - 0.12));
        // 钛金属中框与机身
        this.addMesh(createBoxGeometry(w, h, d), mat4Identity(), {
          color: [0.16, 0.20, 0.23],
          shininess: 88,
          specStrength: 0.65,
          ambient: 0.36
        });
        // 正面全面屏显示区
        this.addMesh(
          createBoxGeometry(w - 0.09, h - 0.11, 0.01, {faces: ["front"]}),
          mat4Translate(0, 0, d / 2 + 0.004),
          {texture: tex, color: [0.14, 0.18, 0.20], shininess: 96, specStrength: 0.26, ambient: 0.85}
        );
        // 背面摄像头模组凸起
        this.addMesh(
          createBoxGeometry(0.42, 0.44, 0.04),
          mat4Translate(0.24, 0.72, -d / 2 - 0.02),
          {color: [0.09, 0.12, 0.14], shininess: 90, specStrength: 0.7, ambient: 0.32}
        );
      } else if (model === "billboard") {
        // 户外巨幅商业灯箱大屏
        const w = 2.75, h = 1.62, d = 0.18;
        const tex = this.getArtTexture("billboard", (w - 0.14) / (h - 0.14));
        // 大屏厚重钢架外箱
        this.addMesh(createBoxGeometry(w, h, d), mat4Translate(0, 0.28, 0), {
          color: [0.11, 0.15, 0.18],
          shininess: 52,
          specStrength: 0.48,
          ambient: 0.32
        });
        // LED 高亮广告画面
        this.addMesh(
          createBoxGeometry(w - 0.14, h - 0.14, 0.012, {faces: ["front"]}),
          mat4Translate(0, 0.28, d / 2 + 0.004),
          {texture: tex, color: [0.18, 0.22, 0.24], shininess: 76, specStrength: 0.24, ambient: 0.88}
        );
        // 立柱支撑
        this.addMesh(
          createBoxGeometry(0.26, 0.92, 0.22),
          mat4Translate(0, -0.92, -0.02),
          {color: [0.18, 0.23, 0.26], shininess: 60, specStrength: 0.52, ambient: 0.34}
        );
        // 地面基座
        this.addMesh(
          createBoxGeometry(1.15, 0.10, 0.58),
          mat4Translate(0, -1.38, 0),
          {color: [0.13, 0.17, 0.20], shininess: 46, specStrength: 0.4, ambient: 0.32}
        );
      } else if (model === "box") {
        // 精装礼盒
        const w = 1.62, h = 1.98, d = 1.12;
        const frontTex = this.getArtTexture("box_front", w / h);
        const sideTex = this.getArtTexture("box_side", d / h);

        // 顶底哑光深盒盖
        this.addMesh(createBoxGeometry(w, h, d, {faces: ["top", "bottom"]}), mat4Identity(), {
          color: [0.14, 0.19, 0.20],
          shininess: 44,
          specStrength: 0.38,
          ambient: 0.35
        });
        // 前后两面贴图
        this.addMesh(createBoxGeometry(w, h, d, {faces: ["front", "back"]}), mat4Identity(), {
          texture: frontTex,
          color: [0.16, 0.22, 0.24],
          shininess: 54,
          specStrength: 0.22,
          ambient: 0.74
        });
        // 左右两面贴图
        this.addMesh(createBoxGeometry(w, h, d, {faces: ["left", "right"]}), mat4Identity(), {
          texture: sideTex,
          color: [0.16, 0.22, 0.24],
          shininess: 54,
          specStrength: 0.22,
          ambient: 0.66
        });
      }
    }

    setState(patch) {
      const modelChanged = patch.model && patch.model !== this.state.model;
      Object.assign(this.state, patch);
      if (modelChanged) this.rebuildModel();
      this.render();
    }

    render() {
      if (this.destroyed) return;
      const gl = this.gl;
      const theme = LIGHT_THEMES[this.state.light] || LIGHT_THEMES.starlight;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const aspect = w / Math.max(1, h);

      gl.viewport(0, 0, w, h);
      gl.clearColor(theme.bgBase[0], theme.bgBase[1], theme.bgBase[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 1. 绘制展厅氛围背景 + 地面柔光投影
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.useProgram(this.bgProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bgVbo);
      const bgPosLoc = gl.getAttribLocation(this.bgProg, "aPos");
      gl.enableVertexAttribArray(bgPosLoc);
      gl.vertexAttribPointer(bgPosLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform3fv(gl.getUniformLocation(this.bgProg, "uBgBase"), theme.bgBase);
      gl.uniform4fv(gl.getUniformLocation(this.bgProg, "uGlow1"), theme.glow1);
      gl.uniform2fv(gl.getUniformLocation(this.bgProg, "uGlow1Pos"), theme.glow1Pos);
      gl.uniform4fv(gl.getUniformLocation(this.bgProg, "uGlow2"), theme.glow2);
      gl.uniform2fv(gl.getUniformLocation(this.bgProg, "uGlow2Pos"), theme.glow2Pos);
      gl.uniform1f(gl.getUniformLocation(this.bgProg, "uAspect"), aspect);
      gl.uniform1f(gl.getUniformLocation(this.bgProg, "uShadowAlpha"), 0.58);
      gl.uniform1f(gl.getUniformLocation(this.bgProg, "uHasBgTex"), this.bgTex ? 1.0 : 0.0);
      if (this.bgTex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
        gl.uniform1i(gl.getUniformLocation(this.bgProg, "uBgTex"), 0);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 2. 绘制 3D 样机模型
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.useProgram(this.meshProg);

      const camZ = 5.4 / Math.max(0.55, Math.min(1.6, this.state.zoom || 1));
      const proj = mat4Perspective((38 * Math.PI) / 180, aspect, 0.1, 40);
      const view = mat4Translate(0, 0.04, -camZ);
      const viewProj = mat4Multiply(proj, view);

      const rxRad = (this.state.rx * Math.PI) / 180;
      const ryRad = (this.state.ry * Math.PI) / 180;
      const rigMatrix = mat4Multiply(mat4RotateX(rxRad), mat4RotateY(ryRad));

      gl.uniformMatrix4fv(gl.getUniformLocation(this.meshProg, "uViewProj"), false, viewProj);
      gl.uniform3fv(gl.getUniformLocation(this.meshProg, "uKeyColor"), theme.keyColor);
      gl.uniform3fv(gl.getUniformLocation(this.meshProg, "uFillColor"), theme.fillColor);
      gl.uniform3fv(gl.getUniformLocation(this.meshProg, "uRimColor"), theme.rimColor);
      gl.uniform3fv(gl.getUniformLocation(this.meshProg, "uCamPos"), [0, 0, camZ]);

      const posLoc = gl.getAttribLocation(this.meshProg, "aPos");
      const normLoc = gl.getAttribLocation(this.meshProg, "aNorm");
      const uvLoc = gl.getAttribLocation(this.meshProg, "aUv");
      const modelLoc = gl.getUniformLocation(this.meshProg, "uModel");
      const useTexLoc = gl.getUniformLocation(this.meshProg, "uUseTex");
      const baseColorLoc = gl.getUniformLocation(this.meshProg, "uBaseColor");
      const shininessLoc = gl.getUniformLocation(this.meshProg, "uShininess");
      const specLoc = gl.getUniformLocation(this.meshProg, "uSpecStrength");
      const ambientLoc = gl.getUniformLocation(this.meshProg, "uAmbient");
      const texLoc = gl.getUniformLocation(this.meshProg, "uTex");
      const isArtLoc = gl.getUniformLocation(this.meshProg, "uIsArt");
      const imgScaleLoc = gl.getUniformLocation(this.meshProg, "uImgScale");
      const imgOffsetLoc = gl.getUniformLocation(this.meshProg, "uImgOffset");

      gl.uniform1f(imgScaleLoc, this.state.imgScale || 1.0);
      gl.uniform2fv(imgOffsetLoc, [this.state.imgOffsetX || 0, this.state.imgOffsetY || 0]);

      for (const mesh of this.meshes) {
        const modelMat = mat4Multiply(rigMatrix, mesh.localMatrix);
        gl.uniformMatrix4fv(modelLoc, false, modelMat);

        const mat = mesh.material;
        const hasTex = Boolean(mat.texture);
        const isArt = hasTex && mat.texture !== this.keyboardTex;
        gl.uniform1f(useTexLoc, hasTex ? 1.0 : 0.0);
        gl.uniform1f(isArtLoc, isArt ? 1.0 : 0.0);
        gl.uniform3fv(baseColorLoc, mat.color || [0.2, 0.2, 0.2]);
        gl.uniform1f(shininessLoc, mat.shininess || 48);
        gl.uniform1f(specLoc, mat.specStrength ?? 0.3);
        gl.uniform1f(ambientLoc, mat.ambient ?? 0.4);

        if (hasTex) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, mat.texture);
          gl.uniform1i(texLoc, 0);
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vboPos);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vboNorm);
        gl.enableVertexAttribArray(normLoc);
        gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vboUv);
        gl.enableVertexAttribArray(uvLoc);
        gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }
    }

    destroy() {
      this.destroyed = true;
      this.clearMeshes();
      this.clearArtTextures();
      if (this.keyboardTex) this.gl.deleteTexture(this.keyboardTex);
      if (this.bgTex) this.gl.deleteTexture(this.bgTex);
      if (this.bgVbo) this.gl.deleteBuffer(this.bgVbo);
      if (this.bgProg) this.gl.deleteProgram(this.bgProg);
      if (this.meshProg) this.gl.deleteProgram(this.meshProg);
    }
  }

  window.Mockup3DEngine = Mockup3DEngine;
})();
