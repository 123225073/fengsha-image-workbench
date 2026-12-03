/* ==========================================================================
   风沙生图工作台 · 创意玩法中心 4.0 — 视觉魔术双模块（旗舰升级版）
   1. 隐形艺术二维码 & 眯眼视错觉 (qr-illusion)
      - 100% 零依赖标准 ISO/IEC 18004 二维码编码器 (UTF-8 Byte Mode, ECC H, V1-V6)
      - 双图融合（二维码 + 样式参考图）+ 16 款艺术风格 & 自定义 + AI 提示词优化
      - 全出血零白边提示词架构 + 柔光羽化锚点强化 + 原生 BarcodeDetector 扫码实测
      - 眯眼藏字奇画 & 180° 倒置双面视错觉 + 交互式检视器 + 6 秒揭秘 MP4
   2. 万物爆炸拆解 / X 光图鉴 (explode-view)
      - 专属实物照片上传 / 拖拽 / 资产库快选 / AI 现场生成待拆解原型
      - 上传即自动 VLM 识图识别主体并填充 6 层部件清单（清晰可编辑增删改排序）
      - 8 大殿堂级拆解美学风格 + 交互式激光扫光对比滑块 + 6 秒变身 MP4
   ========================================================================== */

(() => {
  "use strict";

  /* ========================================================================
     0. 模块专属样式注入（暗曜石玻璃质感，幂等单次注入，单一样式真相源）
     ======================================================================== */
  function ensureVisualModuleStyles() {
    if (typeof document === "undefined" || document.getElementById("labs-visual-module-styles")) return;
    const style = document.createElement("style");
    style.id = "labs-visual-module-styles";
    style.textContent = `
      /* --- 模块 1: 隐形艺术二维码 & 眯眼视错觉 (.labs-qr-* / .labs-illusion-*) --- */
      .labs-qr-mode-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 6px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: rgba(8, 14, 17, 0.78);
      }
      .labs-qr-mode-btn {
        flex: 1 1 180px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 40px;
        padding: 8px 14px;
        border-radius: 10px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--muted);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 160ms ease;
      }
      .labs-qr-mode-btn:hover {
        color: var(--fg);
        background: rgba(255, 255, 255, 0.04);
      }
      .labs-qr-mode-btn[aria-pressed="true"] {
        border-color: rgba(216, 242, 162, 0.48);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.16), rgba(108, 232, 198, 0.12));
        color: var(--accent);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
      }
      .labs-qr-slot-card {
        display: grid;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: linear-gradient(155deg, rgba(16, 25, 30, 0.84), rgba(9, 14, 18, 0.9));
        transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
      }
      .labs-qr-slot-card.is-style-card {
        border-color: rgba(108, 232, 198, 0.28);
        background:
          radial-gradient(ellipse 70% 90% at 100% 0%, rgba(108, 232, 198, 0.08), transparent 60%),
          linear-gradient(155deg, rgba(16, 26, 30, 0.86), rgba(9, 15, 19, 0.92));
      }
      .labs-qr-slot-card.is-drop-hover {
        border-style: dashed;
        border-color: var(--accent);
        box-shadow: 0 0 0 2px rgba(216, 242, 162, 0.22), inset 0 0 20px rgba(216, 242, 162, 0.08);
      }
      .labs-qr-slot-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .labs-qr-slot-title {
        font-size: 13px;
        font-weight: 700;
        color: var(--fg);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .labs-qr-guide-box {
        display: grid;
        grid-template-columns: 112px minmax(0, 1fr);
        gap: 12px;
        align-items: center;
        padding: 10px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: rgba(7, 12, 16, 0.72);
        transition: border-color 160ms ease, box-shadow 160ms ease;
      }
      .labs-qr-guide-box.is-drop-hover {
        border-style: dashed;
        border-color: var(--accent);
        box-shadow: inset 0 0 0 1px rgba(216, 242, 162, 0.45);
      }
      .labs-qr-guide-canvas {
        width: 112px;
        height: 112px;
        border-radius: 10px;
        background: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.16);
        image-rendering: pixelated;
        display: block;
      }
      .labs-qr-guide-meta {
        display: grid;
        gap: 5px;
        min-width: 0;
      }
      .labs-qr-style-body {
        display: grid;
        grid-template-columns: 92px minmax(0, 1fr);
        gap: 12px;
        align-items: center;
      }
      .labs-qr-style-thumb {
        width: 92px;
        height: 92px;
        border-radius: 10px;
        border: 1.5px dashed rgba(108, 232, 198, 0.34);
        background: rgba(7, 13, 17, 0.85);
        display: grid;
        place-items: center;
        overflow: hidden;
        color: var(--muted);
        font-size: 11px;
        text-align: center;
        padding: 4px;
      }
      .labs-qr-style-thumb.has-img {
        border-style: solid;
        border-color: rgba(216, 242, 162, 0.48);
        padding: 0;
      }
      .labs-qr-style-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .labs-asset-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .labs-asset-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        max-width: 150px;
        padding: 3px 8px 3px 4px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.035);
        color: var(--muted);
        font-size: 11.5px;
        cursor: pointer;
        transition: all 140ms ease;
      }
      .labs-asset-chip:hover {
        color: var(--fg);
        border-color: rgba(216, 242, 162, 0.45);
        background: rgba(216, 242, 162, 0.08);
      }
      .labs-asset-chip.is-active {
        color: var(--accent);
        border-color: rgba(216, 242, 162, 0.62);
        background: rgba(216, 242, 162, 0.14);
      }
      .labs-asset-chip img {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        object-fit: cover;
        flex-shrink: 0;
      }
      .labs-asset-chip span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .labs-qr-theme-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-height: 172px;
        overflow-y: auto;
        padding: 2px 4px 2px 0;
        scrollbar-width: thin;
      }
      .labs-qr-theme-grid .btn {
        font-size: 12px;
        padding: 5px 10px;
        min-height: 30px;
      }
      .labs-qr-prompt-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .labs-qr-polish-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        min-height: 28px;
        border-radius: 999px;
        border: 1px solid rgba(216, 242, 162, 0.48);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.18), rgba(108, 232, 198, 0.14));
        color: var(--accent);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 160ms ease;
      }
      .labs-qr-polish-btn:hover:not(:disabled) {
        border-color: rgba(216, 242, 162, 0.8);
        box-shadow: 0 0 14px rgba(216, 242, 162, 0.22);
        transform: translateY(-1px);
      }
      .labs-qr-polish-btn:disabled {
        opacity: 0.6;
        cursor: wait;
      }
      .labs-qr-stage-inner {
        width: 100%;
        display: grid;
        justify-items: center;
        gap: 14px;
      }
      .labs-qr-composite-wrap {
        position: relative;
        width: min(100%, 540px);
        aspect-ratio: 1 / 1;
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid rgba(216, 242, 162, 0.24);
        background: #0a1014;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
      }
      .labs-qr-composite-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .labs-qr-verify-bar {
        width: min(100%, 540px);
        display: grid;
        gap: 10px;
        padding: 14px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: rgba(10, 17, 21, 0.84);
      }
      .labs-qr-verify-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 9px 12px;
        border-radius: 10px;
        font-size: 13px;
        line-height: 1.45;
        word-break: break-all;
      }
      .labs-qr-verify-badge.is-pass {
        border: 1px solid rgba(108, 232, 198, 0.45);
        background: rgba(20, 62, 54, 0.55);
        color: #9ff7df;
      }
      .labs-qr-verify-badge.is-warn {
        border: 1px solid rgba(241, 204, 126, 0.42);
        background: rgba(68, 52, 20, 0.45);
        color: #f6dc9b;
      }
      .labs-qr-verify-badge.is-info {
        border: 1px solid rgba(130, 180, 220, 0.35);
        background: rgba(18, 36, 52, 0.48);
        color: #c8e5ff;
      }
      .labs-qr-slider-row {
        display: grid;
        gap: 6px;
      }
      .labs-qr-slider-row input[type="range"] {
        width: 100%;
        accent-color: var(--accent);
      }

      /* 视错觉检视器 */
      .labs-illusion-inspector {
        width: 100%;
        display: grid;
        justify-items: center;
        gap: 14px;
      }
      .labs-illusion-frame {
        position: relative;
        width: min(100%, 540px);
        aspect-ratio: 1 / 1;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(216, 242, 162, 0.24);
        background: #070c0f;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.62);
      }
      .labs-illusion-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 720ms cubic-bezier(0.22, 1, 0.36, 1), filter 90ms linear;
        will-change: transform, filter;
      }
      .labs-illusion-img.is-flipped {
        transform: rotate(180deg);
      }
      .labs-illusion-tag {
        position: absolute;
        top: 12px;
        left: 12px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(216, 242, 162, 0.35);
        background: rgba(7, 13, 16, 0.78);
        backdrop-filter: blur(8px);
        color: var(--accent);
        font-size: 12px;
        font-weight: 600;
        pointer-events: none;
      }
      .labs-illusion-controls {
        width: min(100%, 540px);
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 14px;
        align-items: center;
        padding: 14px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: rgba(10, 17, 21, 0.84);
      }
      .labs-illusion-loupe-dock {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-left: 12px;
        border-left: 1px solid var(--border);
      }
      .labs-illusion-loupe {
        display: grid;
        justify-items: center;
        gap: 4px;
      }
      .labs-illusion-loupe-box {
        width: 84px;
        height: 84px;
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid rgba(108, 232, 198, 0.4);
        background: #060a0d;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
      }
      .labs-illusion-loupe-box.is-tiny {
        width: 50px;
        height: 50px;
        border-radius: 8px;
      }
      .labs-illusion-loupe-box img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 720ms cubic-bezier(0.22, 1, 0.36, 1), filter 90ms linear;
      }
      .labs-illusion-loupe span {
        font-size: 11px;
        color: var(--muted);
      }

      /* --- 模块 2: 万物爆炸拆解 / X 光图鉴 (.labs-explode-*) --- */
      .labs-explode-photo-card {
        display: grid;
        grid-template-columns: 152px minmax(0, 1fr);
        gap: 16px;
        align-items: center;
        padding: 14px 16px;
        border-radius: 16px;
        border: 1px solid rgba(108, 232, 198, 0.32);
        background:
          radial-gradient(ellipse 60% 100% at 0% 0%, rgba(108, 232, 198, 0.10), transparent 60%),
          radial-gradient(ellipse 50% 100% at 100% 100%, rgba(216, 242, 162, 0.08), transparent 60%),
          rgba(9, 16, 20, 0.88);
        transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
      }
      .labs-explode-photo-card.is-drop-hover {
        border-style: dashed;
        border-color: var(--accent);
        box-shadow: 0 0 0 2px rgba(216, 242, 162, 0.24), inset 0 0 24px rgba(216, 242, 162, 0.10);
      }
      .labs-explode-photo-thumb {
        width: 152px;
        height: 152px;
        border-radius: 12px;
        border: 1.5px dashed rgba(108, 232, 198, 0.38);
        background: rgba(6, 11, 15, 0.86);
        display: grid;
        place-items: center;
        overflow: hidden;
        padding: 8px;
        text-align: center;
        color: var(--muted);
        font-size: 12px;
      }
      .labs-explode-photo-thumb.has-img {
        border-style: solid;
        border-color: rgba(216, 242, 162, 0.45);
        padding: 0;
      }
      .labs-explode-photo-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .labs-explode-proto-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        padding-top: 8px;
        border-top: 1px dashed rgba(255, 255, 255, 0.09);
      }
      .labs-explode-proto-bar .input {
        flex: 1 1 220px;
        min-height: 34px;
        padding: 5px 10px;
        font-size: 12.5px;
      }
      .labs-explode-stage-box {
        position: relative;
        width: 100%;
        display: grid;
        justify-items: center;
        gap: 14px;
      }
      .labs-explode-drop-preview {
        width: min(100%, 520px);
        min-height: 440px;
        display: grid;
        place-items: center;
        gap: 12px;
        padding: 20px;
        border-radius: 16px;
        border: 1.5px dashed rgba(108, 232, 198, 0.32);
        background: rgba(8, 15, 19, 0.72);
        text-align: center;
        transition: border-color 160ms ease, background-color 160ms ease;
      }
      .labs-explode-drop-preview.is-drop-hover {
        border-color: var(--accent);
        background: rgba(216, 242, 162, 0.08);
      }
      .labs-explode-drop-preview img {
        max-width: 100%;
        max-height: 360px;
        border-radius: 12px;
        object-fit: contain;
        border: 1px solid var(--border);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.52);
      }
      .labs-explode-canvas-wrap {
        position: relative;
        width: min(100%, 540px);
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(108, 232, 198, 0.32);
        background: #060b0e;
        box-shadow: 0 24px 68px rgba(0, 0, 0, 0.65);
        cursor: ns-resize;
        touch-action: none;
        user-select: none;
      }
      .labs-explode-canvas {
        width: 100%;
        height: auto;
        display: block;
      }
      .labs-explode-slider-card {
        width: min(100%, 540px);
        display: grid;
        gap: 10px;
        padding: 14px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: rgba(10, 17, 21, 0.86);
      }
      .labs-explode-slider-card input[type="range"] {
        width: 100%;
        accent-color: var(--accent-2);
      }
      .labs-explode-parts-list {
        display: grid;
        gap: 10px;
        max-height: 430px;
        overflow-y: auto;
        padding-right: 4px;
        scrollbar-width: thin;
      }
      .labs-explode-part-row {
        display: grid;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: rgba(11, 18, 22, 0.84);
        transition: border-color 140ms ease;
      }
      .labs-explode-part-row:focus-within {
        border-color: rgba(108, 232, 198, 0.45);
      }
      .labs-explode-part-head {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
      }
      .labs-explode-part-idx {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 26px;
        height: 26px;
        padding: 0 4px;
        flex-shrink: 0;
        border-radius: 999px;
        background: rgba(108, 232, 198, 0.16);
        border: 1px solid rgba(108, 232, 198, 0.44);
        color: var(--accent-2);
        font-size: 11px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .labs-explode-part-name {
        flex: 1 1 0;
        min-width: 0;
      }
      .labs-explode-part-spec {
        width: 120px;
        flex: 0 0 120px;
      }
      .labs-explode-part-actions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .labs-explode-part-act {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 28px;
        padding: 0;
        border-radius: 7px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.04);
        color: var(--muted);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: all 140ms ease;
      }
      .labs-explode-part-act:hover:not(:disabled) {
        color: var(--fg);
        border-color: rgba(216, 242, 162, 0.5);
        background: rgba(216, 242, 162, 0.12);
      }
      .labs-explode-part-act.is-del:hover:not(:disabled) {
        color: #ff9c9c;
        border-color: rgba(255, 120, 120, 0.55);
        background: rgba(255, 92, 92, 0.16);
      }
      .labs-explode-part-act:disabled {
        opacity: 0.3;
        cursor: not-allowed;
      }
      .labs-explode-part-note {
        width: 100%;
      }
      .labs-explode-part-sub {
        display: grid;
        grid-template-columns: 112px minmax(0, 1fr);
        gap: 8px;
      }
      .labs-explode-part-row .input {
        min-height: 32px;
        padding: 5px 9px;
        font-size: 12.5px;
      }
      .labs-explode-parts-empty {
        padding: 16px;
        border-radius: 10px;
        border: 1px dashed var(--border);
        text-align: center;
        color: var(--muted);
        font-size: 12.5px;
      }
      @media (max-width: 780px) {
        .labs-illusion-controls {
          grid-template-columns: 1fr;
        }
        .labs-illusion-loupe-dock {
          border-left: none;
          border-top: 1px solid var(--border);
          padding-left: 0;
          padding-top: 10px;
          justify-content: center;
        }
        .labs-qr-guide-box,
        .labs-qr-style-body,
        .labs-explode-photo-card {
          grid-template-columns: 1fr;
          justify-items: center;
          text-align: center;
        }
        .labs-explode-part-head {
          flex-wrap: wrap;
        }
        .labs-explode-part-spec {
          flex: 1 1 110px;
          width: auto;
        }
      }
    `;
    document.head.prepend(style);
  }

  /* ========================================================================
     1. 100% 零依赖标准 ISO/IEC 18004 二维码编码引擎
        - UTF-8 Byte Mode (0100)
        - 首选 ECC Level H (Versions 1–6，最高 30% 纠错率，专为艺术二维码设计)
        - 超长内容自动平滑降级到 V6 Level Q / M / L，确保绝不报错
        - GF(256) 域本原多项式 0x11d Reed-Solomon 分块纠错与交织
        - 8 掩模全四项标准罚分评选 + 15-bit BCH(15,5) 格式信息
     ======================================================================== */
  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  })();

  function qrGfMul(a, b) {
    return a === 0 || b === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
  }

  function qrRsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const root = QR_GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= qrGfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function qrRsComputeEc(data, ecCount) {
    const gen = qrRsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j++) rem[j] = rem[j + 1];
      rem[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          rem[j] ^= qrGfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // ISO/IEC 18004 Table 9 参数表：优先 V1–V6 Level H，长文本平滑支持 V6 Q/M/L
  const QR_SPECS = [
    {version: 1, ecc: "H", eccBits: 2, size: 21, ecPerBlock: 17, groups: [{count: 1, dataCw: 9}],  align: []},
    {version: 2, ecc: "H", eccBits: 2, size: 25, ecPerBlock: 28, groups: [{count: 1, dataCw: 16}], align: [6, 18]},
    {version: 3, ecc: "H", eccBits: 2, size: 29, ecPerBlock: 22, groups: [{count: 2, dataCw: 13}], align: [6, 22]},
    {version: 4, ecc: "H", eccBits: 2, size: 33, ecPerBlock: 16, groups: [{count: 4, dataCw: 9}],  align: [6, 26]},
    {version: 5, ecc: "H", eccBits: 2, size: 37, ecPerBlock: 22, groups: [{count: 2, dataCw: 11}, {count: 2, dataCw: 12}], align: [6, 30]},
    {version: 6, ecc: "H", eccBits: 2, size: 41, ecPerBlock: 28, groups: [{count: 4, dataCw: 15}], align: [6, 34]},
    // 超长 URL 平滑扩展（同样属于 V6 无需版本信息块）
    {version: 6, ecc: "Q", eccBits: 3, size: 41, ecPerBlock: 24, groups: [{count: 4, dataCw: 19}], align: [6, 34]},
    {version: 6, ecc: "M", eccBits: 0, size: 41, ecPerBlock: 16, groups: [{count: 4, dataCw: 27}], align: [6, 34]},
    {version: 6, ecc: "L", eccBits: 1, size: 41, ecPerBlock: 18, groups: [{count: 2, dataCw: 68}], align: [6, 34]}
  ];

  function qrSpecDataCodewords(spec) {
    return spec.groups.reduce((sum, g) => sum + g.count * g.dataCw, 0);
  }

  function qrFormatBits(eccBits, maskId) {
    const data5 = ((eccBits & 3) << 3) | (maskId & 7);
    let rem = data5;
    for (let i = 0; i < 10; i++) {
      rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    }
    return (((data5 << 10) | (rem & 0x3ff)) ^ 0x5412) & 0x7fff;
  }

  function qrMaskPredicate(maskId, r, c) {
    switch (maskId) {
      case 0: return ((r + c) & 1) === 0;
      case 1: return (r & 1) === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return ((Math.floor(r / 2) + Math.floor(c / 3)) & 1) === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) & 1) === 0;
      case 7: return ((((r + c) % 2) + ((r * c) % 3)) & 1) === 0;
      default: return false;
    }
  }

  function qrComputePenalty(matrix) {
    const n = matrix.length;
    let penalty = 0;

    // 规则 1：同色连续 >= 5
    for (let r = 0; r < n; r++) {
      let runVal = matrix[r][0], runLen = 1;
      for (let c = 1; c < n; c++) {
        if (matrix[r][c] === runVal) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runVal = matrix[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }
    for (let c = 0; c < n; c++) {
      let runVal = matrix[0][c], runLen = 1;
      for (let r = 1; r < n; r++) {
        if (matrix[r][c] === runVal) {
          runLen++;
        } else {
          if (runLen >= 5) penalty += 3 + (runLen - 5);
          runVal = matrix[r][c];
          runLen = 1;
        }
      }
      if (runLen >= 5) penalty += 3 + (runLen - 5);
    }

    // 规则 2：2x2 同色方块
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = matrix[r][c];
        if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // 规则 3：类定位符图案 10111010000 或 00001011101
    const matchFinderLike = (getVal) => {
      let hits = 0;
      for (let i = 0; i <= n - 11; i++) {
        const p1 = getVal(i) === 1 && getVal(i + 1) === 0 && getVal(i + 2) === 1 && getVal(i + 3) === 1 &&
          getVal(i + 4) === 1 && getVal(i + 5) === 0 && getVal(i + 6) === 1 &&
          getVal(i + 7) === 0 && getVal(i + 8) === 0 && getVal(i + 9) === 0 && getVal(i + 10) === 0;
        const p2 = getVal(i) === 0 && getVal(i + 1) === 0 && getVal(i + 2) === 0 && getVal(i + 3) === 0 &&
          getVal(i + 4) === 1 && getVal(i + 5) === 0 && getVal(i + 6) === 1 && getVal(i + 7) === 1 &&
          getVal(i + 8) === 1 && getVal(i + 9) === 0 && getVal(i + 10) === 1;
        if (p1 || p2) hits++;
      }
      return hits * 40;
    };
    for (let r = 0; r < n; r++) penalty += matchFinderLike(c => matrix[r][c]);
    for (let c = 0; c < n; c++) penalty += matchFinderLike(r => matrix[r][c]);

    // 规则 4：深浅模块比例平衡
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) if (matrix[r][c]) dark++;
    }
    const pct = (dark * 100) / (n * n);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    penalty += k * 10;

    return penalty;
  }

  function qrWriteFormatInfo(matrix, eccBits, maskId) {
    const size = matrix.length;
    const bits = qrFormatBits(eccBits, maskId);
    // 副本 1：左上角定位符外沿
    for (let i = 0; i <= 5; i++) matrix[i][8] = (bits >> i) & 1;
    matrix[7][8] = (bits >> 6) & 1;
    matrix[8][8] = (bits >> 7) & 1;
    matrix[8][7] = (bits >> 8) & 1;
    for (let i = 9; i <= 14; i++) matrix[8][14 - i] = (bits >> i) & 1;

    // 副本 2：右上角下沿 + 左下角右沿
    for (let i = 0; i <= 7; i++) matrix[8][size - 1 - i] = (bits >> i) & 1;
    for (let i = 8; i <= 14; i++) matrix[size - 15 + i][8] = (bits >> i) & 1;
  }

  function encodeQRCode(text) {
    const rawStr = String(text || "").trim();
    if (!rawStr) return {error: "请输入二维码的完整内容。"};
    const encoder = new TextEncoder();
    const utf8 = encoder.encode(rawStr);

    // 选择最小可用版本（优先 V1-V6 Level H）
    let spec = null;
    for (const s of QR_SPECS) {
      const totalDataCw = qrSpecDataCodewords(s);
      const maxBytes = Math.floor((totalDataCw * 8 - 12) / 8);
      if (utf8.length <= maxBytes) {
        spec = s;
        break;
      }
    }
    if (!spec) {
      const maxBytes = qrSpecDataCodewords(QR_SPECS[QR_SPECS.length - 1]) - 2;
      return {error: `二维码支持最多 ${maxBytes} 个 UTF-8 字节，当前为 ${utf8.length} 字节。请缩短内容或上传完整二维码。`};
    }

    const totalDataCw = qrSpecDataCodewords(spec);
    const totalDataBits = totalDataCw * 8;

    // 1. 构造位流：Mode(0100) + Length(8-bit) + UTF-8 Bytes + Terminator + Pad
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0x4, 4); // Byte Mode
    pushBits(utf8.length, 8);
    for (let i = 0; i < utf8.length; i++) pushBits(utf8[i], 8);

    const termLen = Math.min(4, totalDataBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCodewords.push(b);
    }
    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (dataCodewords.length < totalDataCw) {
      dataCodewords.push(padBytes[padIdx & 1]);
      padIdx++;
    }

    // 2. 分块并计算 Reed-Solomon 纠错码字
    const blocks = [];
    let offset = 0;
    for (const g of spec.groups) {
      for (let i = 0; i < g.count; i++) {
        const blockData = new Uint8Array(dataCodewords.slice(offset, offset + g.dataCw));
        offset += g.dataCw;
        const blockEc = qrRsComputeEc(blockData, spec.ecPerBlock);
        blocks.push({data: blockData, ec: blockEc});
      }
    }

    // 3. 码字交织
    const interleaved = [];
    const maxBlockData = Math.max(...blocks.map(b => b.data.length));
    for (let i = 0; i < maxBlockData; i++) {
      for (const b of blocks) {
        if (i < b.data.length) interleaved.push(b.data[i]);
      }
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (const b of blocks) interleaved.push(b.ec[i]);
    }

    const streamBits = [];
    for (let i = 0; i < interleaved.length; i++) {
      const cw = interleaved[i];
      for (let bit = 7; bit >= 0; bit--) streamBits.push((cw >> bit) & 1);
    }

    // 4. 初始化矩阵与功能图案
    const size = spec.size;
    const base = Array.from({length: size}, () => new Uint8Array(size));
    const isFunc = Array.from({length: size}, () => new Uint8Array(size));

    const setFunc = (r, c, val) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      base[r][c] = val ? 1 : 0;
      isFunc[r][c] = 1;
    };

    // 4.1 三个 7x7 定位符 + 1 模块白边分隔符
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inBox && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(r, c, dark ? 1 : 0);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // 4.2 校正图形（V2–V6）
    if (spec.align.length) {
      for (const cy of spec.align) {
        for (const cx of spec.align) {
          const overlapsFinder =
            (cy === 6 && cx === 6) ||
            (cy === 6 && cx === size - 7) ||
            (cy === size - 7 && cx === 6);
          if (overlapsFinder) continue;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const dist = Math.max(Math.abs(dr), Math.abs(dc));
              setFunc(cy + dr, cx + dc, dist !== 1 ? 1 : 0);
            }
          }
        }
      }
    }

    // 4.3 时序图案（第 6 行、第 6 列）
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, (i & 1) === 0 ? 1 : 0);
      if (!isFunc[i][6]) setFunc(i, 6, (i & 1) === 0 ? 1 : 0);
    }

    // 4.4 暗模块 (4*version + 9, 8)
    setFunc(4 * spec.version + 9, 8, 1);

    // 4.5 预留格式信息区域（防止数据位覆盖）
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[i][8]) setFunc(i, 8, 0);
      if (!isFunc[8][i]) setFunc(8, i, 0);
    }
    for (let i = size - 8; i < size; i++) {
      if (!isFunc[8][i]) setFunc(8, i, 0);
      if (i >= size - 7 && !isFunc[i][8]) setFunc(i, 8, 0);
    }

    // 5. Z 字形填充数据与纠错位（自动跳过第 6 列，剩余位补 0）
    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? (size - 1 - step) : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[r][c]) {
            base[r][c] = bitIdx < streamBits.length ? streamBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // 6. 评估 8 种掩模并选择罚分最低者
    let bestMask = 0;
    let bestPenalty = Infinity;
    let bestMatrix = null;

    for (let maskId = 0; maskId < 8; maskId++) {
      const cand = base.map(row => new Uint8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && qrMaskPredicate(maskId, r, c)) {
            cand[r][c] ^= 1;
          }
        }
      }
      qrWriteFormatInfo(cand, spec.eccBits, maskId);
      const p = qrComputePenalty(cand);
      if (p < bestPenalty) {
        bestPenalty = p;
        bestMask = maskId;
        bestMatrix = cand;
      }
    }

    return {
      version: spec.version,
      ecc: spec.ecc,
      size,
      mask: bestMask,
      matrix: bestMatrix,
      byteLength: utf8.length,
      blocks // 便于内部校验
    };
  }

  function renderQRMatrixToCanvas(canvas, qr, pixelSize = 768, quietModules = 4) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    if (!qr?.matrix) return;
    const totalMods = qr.size + quietModules * 2;
    const cell = pixelSize / totalMods;
    ctx.fillStyle = "#000000";
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          const x = Math.floor((c + quietModules) * cell);
          const y = Math.floor((r + quietModules) * cell);
          const x2 = Math.floor((c + quietModules + 1) * cell);
          const y2 = Math.floor((r + quietModules + 1) * cell);
          ctx.fillRect(x, y, Math.max(1, x2 - x), Math.max(1, y2 - y));
        }
      }
    }
    return {quietModules, totalMods, cell};
  }

  /* ========================================================================
     2. 模块 1：隐形艺术二维码 & 眯眼视错觉 (qr-illusion)
     ======================================================================== */
  const QR_GUIDE_QUIET = 2; // 极简安全静区，彻底杜绝 AI 生成厚重白边框

  const QR_THEMES = [
    {
      id: "ink-mountain",
      name: "新中式水墨山水",
      prompt: "东方新中式青绿水墨山水长卷，云雾缭绕的叠嶂峰峦、古松亭台、石桥流水与宣纸飞白烟云，以浓墨山石与亭檐阴影承接暗部、云海溪水与宣纸留白承接亮部，朱红篆印与古建窗格自然伪装角落定位结构，国画大师级全画幅意境"
    },
    {
      id: "dunhuang-gold",
      name: "敦煌飞天金箔",
      prompt: "敦煌莫高窟盛唐壁画与金箔岩彩艺术，飞天飘带、藻井莲花、祥云宝塔与斑驳石青朱砂矿彩，以深邃青金岩彩阴影与璀璨金箔高光自然编织明暗拓扑，藻井方胜纹样与莲花宝框巧妙呼应定位角标，博物馆典藏级华美质感"
    },
    {
      id: "cyber-city",
      name: "45°微缩赛博都市",
      prompt: "45° 等距微缩赛博朋克未来都市鸟瞰，黑曜石摩天楼体、全息立交桥、霓虹青紫灯牌与发光街道网格，深色建筑顶面与璀璨发光航道自然化作画作明暗脉络，停机坪与霓虹中庭框架巧妙伪装定位区，电影级 3D 微缩光影"
    },
    {
      id: "ghibli-pastoral",
      name: "吉卜力治愈田园",
      prompt: "宫崎骏吉卜力手绘动画风格治愈夏日田园，青翠树荫小径、红瓦木屋、盛开花海、蓬松积云与闪光溪流，茂密树冠暗影与阳光草坡自然承接深浅层次，木屋花窗与风车庭院巧妙化作定位角标，温柔清新电影绘本美感"
    },
    {
      id: "coffee-latte",
      name: "精品咖啡拉花",
      prompt: "精品手冲意式拿铁俯拍微距艺术摄影，深烘焙浓缩油脂、焦糖可可粉纹理与丝滑绵密奶泡拉花交织成优雅漩涡与枝叶，深褐浓缩区与奶油高光自然形成明暗结构，杯耳与雕花拉花徽章呼应定位标，美食杂志级温暖光影"
    },
    {
      id: "ukiyo-wave",
      name: "浮世绘巨浪",
      prompt: "葛饰北斋古典浮世绘木版画，翻涌的普鲁士靛蓝巨浪、飞溅白沫浪花、远方雪顶富士山与木质扁舟，版画套色暗部海浪与米白浪花自然构成明暗骨架，浮世绘落款印章与浪花卷框巧妙伪装角标，和纸木刻典藏质感"
    },
    {
      id: "monet-garden",
      name: "莫奈油画花园",
      prompt: "克劳德·莫奈印象派厚涂油画风格，静谧睡莲池塘、紫藤垂柳、木质拱桥与阳光斑驳的繁花草径，深绿荷叶水影与明亮日光水波笔触自然编织画面结构，花架方亭与睡莲花簇巧妙呼应定位区，美术馆油画笔触肌理"
    },
    {
      id: "bauhaus-arch",
      name: "极简包豪斯建筑",
      prompt: "极简包豪斯与安藤忠雄现代主义建筑摄影，清水混凝土几何体块、红黄蓝克制点缀、正午阳光切出的利落建筑投影与通透明亮白墙，真实建筑光影体块自然承接明暗拓扑，几何天井与方窗巧妙形成定位框，普利兹克建筑美学"
    },
    {
      id: "cute-pet",
      name: "萌宠绒毛肖像",
      prompt: "治愈系超萌毛绒萌宠艺术画卷，软萌布偶猫或微笑柴犬被毛线花球、针织格纹毛毯、向日葵与温暖窗影环绕，细腻绒毛暗影与明亮阳光毯面自然形成结构层次，毛绒方枕与花环徽章巧妙伪装角标，棚拍与绘本级萌趣质感"
    },
    {
      id: "neon-market",
      name: "霓虹赛博夜市",
      prompt: "东亚繁华复古霓虹夜市雨夜俯拍插画，湿润反光青石街道、错落深色屋檐、发光霓虹招牌与热气腾腾的灯笼摊位，深沉屋顶阴影与暖金青霓虹高光自然构成明暗结构，方灯笼阵与招牌灯箱巧妙伪装定位区，烟火电影氛围"
    },
    {
      id: "french-vintage",
      name: "法式复古插画",
      prompt: "巴黎黄金年代法式复古艺术海报插画，浪漫露天咖啡馆、锻铁阳台、盛开玫瑰、条纹遮阳棚与柔和午后斜阳，丝网印刷颗粒感深色绿植铁艺与奶油米白墙面交错成画，复古雕花窗框与画框徽章巧妙化作定位角标"
    },
    {
      id: "steampunk-mech",
      name: "蒸汽朋克精密机械",
      prompt: "维多利亚蒸汽朋克精密黄铜机械与钟表奇观，咬合齿轮、黄铜管路、发亮真空管与深色铸铁底板，暗沉机械深槽与抛光金铜反光自然编织明暗结构，罗盘仪表盘与雕花方框巧妙伪装定位区，工业幻想超清细节"
    },
    {
      id: "blue-white-porcelain",
      name: "青花瓷釉下彩",
      prompt: "景德镇官窑青花瓷釉下彩艺术画卷，温润影青玉质瓷釉上晕染苏麻离青钴蓝缠枝莲、瑞鹤、山石与云纹，浓淡分明的青花墨韵与清透亮白瓷面自然承载结构层次，青花回纹方框与锦纹印记巧妙伪装角标，传世瓷器高光釉感"
    },
    {
      id: "aurora-glacier",
      name: "极光冰川秘境",
      prompt: "北欧极夜极光冰川奇境航拍，深邃玄武岩冰谷、幽蓝冰川裂缝与夜空中流淌的翡翠极光、璀璨雪原，深色山脊冰影与明亮积雪极光自然交织出画面骨架，冰晶棱镜折射与观测灯塔方框巧妙呼应定位区，国家地理史诗风光"
    },
    {
      id: "dopamine-toy",
      name: "多巴胺潮玩手办",
      prompt: "高饱和多巴胺糖果色潮流盲盒微缩乐园，Q弹磨砂 PVC 潮玩小人、透明亚克力积木、彩虹云朵与趣味几何滑梯，浓郁撞色阴影与高光糖果色块自然形成明暗层次，潮玩展示盒与发光方砖巧妙化作定位角标，C4D 潮玩质感"
    },
    {
      id: "gothic-stained-glass",
      name: "暗黑哥特彩绘玻璃",
      prompt: "欧洲中世纪大教堂暗黑哥特玫瑰彩绘玻璃艺术，深黑铅条勾勒出宝石红、钴蓝、琥珀金与祖母绿透光琉璃花窗，厚重暗黑铅框与璀璨圣光透射玻璃天然构成极佳明暗结构，哥特尖拱方花窗自然伪装定位区，神圣华丽光影"
    },
    {
      id: "custom",
      name: "✨ 自由自定义风格",
      prompt: "完全遵照用户的自定义画面描述与/或上传的样式参考图自由演绎艺术风格，打造独一无二的全出血大师级隐形艺术二维码"
    }
  ];

  const QR_STRENGTHS = [
    {
      id: "balanced",
      name: "美学无痕融合（推荐）",
      hint: "有机柔化引导 + 高颜值全画幅融绘，彻底告别黑白马赛克贴片感，兼顾艺术美感与可扫性",
      blurPx: 2.6,
      darkHex: "#2a3036",
      lightHex: "#d6dce2",
      promptClause: "【美学无痕融绘策略】以极具绘画连贯性的笔触、材质纹理与立体光影将整幅画面自然贯通，把参考图的柔和明暗分布 100% 转化为真实的自然景物（如羽毛暗影与金光、花瓣与枝叶、云雾与山脊、建筑窗格与反光），绝对禁止出现生硬的黑白像素方块或贴片感，让作品首先是一幅惊艳的独立艺术画作，同时在整体明暗韵律中暗藏可识别结构。"
    },
    {
      id: "stealth",
      name: "极致艺术隐形",
      hint: "几乎完全看不出二维码痕迹，画作颜值拉满；如需扫码可用下方柔和锚点滑块轻调",
      blurPx: 3.8,
      darkHex: "#383f47",
      lightHex: "#ccd3da",
      promptClause: "【极致艺术隐形策略】以美术馆典藏级艺术完整性为最高追求，将参考图的明暗拓扑完全溶解于宏大细腻的景物光影、流体色彩与笔触肌理中，完全杜绝任何人工几何方块、马赛克或二维码贴块痕迹，仅保留诗意的明暗节奏。"
    },
    {
      id: "scannable",
      name: "高易扫稳健",
      hint: "保留更清晰的景物明暗反差与伪装角标，适合需要手机秒扫的商业物料",
      blurPx: 1.5,
      darkHex: "#1c2228",
      lightHex: "#e4e8ec",
      promptClause: "【高易扫艺术融合策略】画面中每个深色拓扑区均使用饱满浓郁的暗部景物/浓影/深色材质演绎，每个浅色拓扑区均使用清透明亮的高光景物/云雾/受光面演绎，严禁生硬粘贴黑白马赛克方块，全部用真实画面材质自然表达明暗反差，三个角标巧妙化作画面中协调的灯笼、窗格、印章或装饰徽章。"
    }
  ];

  const SQUINT_QUICK_WORDS = ["暴富", "平安", "爱你", "风沙", "上岸", "开心"];

  const SQUINT_LAYOUTS = [
    {id: "horizontal", name: "横向大字"},
    {id: "vertical", name: "竖向印章"},
    {id: "two-line", name: "双行居中"}
  ];

  const SQUINT_SCENES = [
    {id: "snow-peaks", name: "雪山云海", desc: "巍峨雪峰暗影与翻涌白色云海自然排布成隐藏笔画，史诗航拍风光摄影"},
    {id: "retro-street", name: "复古街拍人群", desc: "复古胶片欧洲广场与林荫大道，穿着深浅大衣的行人、树影与石板反光自然构成文字轮廓"},
    {id: "coffee-beans", name: "咖啡豆平铺", desc: "俯拍微距浅米色亚麻桌上散落的深烘焙咖啡豆、肉桂与阴影，巧妙排布出隐藏字形"},
    {id: "mist-bamboo", name: "晨雾竹林", desc: "新中式晨雾深翠竹林与林间穿透的白雾光线，竹干与暗影交织出含蓄文字意象"},
    {id: "ocean-rocks", name: "海浪礁石", desc: "无人机高空俯拍深蓝礁石海岸与翻滚纯白浪花泡沫，海岸线走势潜藏醒目文字"},
    {id: "classic-arch", name: "古典建筑群", desc: "古老欧洲或东方古典建筑屋顶群落航拍，深色瓦檐阴影与明亮天井广场形成隐藏结构"},
    {id: "oil-sunflower", name: "梵高油画花海", desc: "厚涂印象派油画笔触的灿烂向日葵与深蓝柏树花田，深浅色块自然编织文字形态"},
    {id: "nebula-galaxy", name: "星云深空银河", desc: "哈勃望远镜级别的璀璨星云、暗物质尘埃带与耀眼恒星群，宇宙尘埃暗影自然隐现大字"},
    {id: "ink-scroll", name: "泼墨山水长卷", desc: "宋代大师水墨山水意境，浓墨山峦松石与大片宣纸留白云水构成写意暗字"},
    {id: "cyber-rain", name: "赛博霓虹雨巷", desc: "雨夜未来都市霓虹倒影、深色建筑剪影与耀眼冷暖光束自然排布出隐藏文字"},
    {id: "custom", name: "✨ 自由定制场景", desc: "完全按下方自定义场景与画风描述创作"}
  ];

  const FLIP_STYLES = [
    {id: "oil-fantasy", name: "奇幻大师油画", prompt: "殿堂级古典奇幻油画厚涂笔触，细腻明暗过渡与电影级戏剧光影"},
    {id: "woodcut", name: "复古铜版画", prompt: "19世纪精致古典铜版画与精细线条雕版艺术，克制高级配色与对称版画美学"},
    {id: "guofeng-ink", name: "东方水墨青绿", prompt: "东方宋画青绿山水与工笔水墨美学，宣纸肌理、飘逸云岚与留白构图"},
    {id: "ghibli-book", name: "治愈系绘本水彩", prompt: "吉卜力电影级透明水彩与童话绘本光影，温暖通透的笔触与柔和色彩"},
    {id: "surreal-photo", name: "超现实电影摄影", prompt: "大师级超现实主义电影实拍质感，写实材质纹理、丁达尔光束与8K细节"},
    {id: "custom", name: "✨ 自定义画风", prompt: "完全遵循用户自定义艺术画风描述"}
  ];

  const FLIP_PRESETS = [
    {
      id: "mountain-cat",
      label: "雪山孤峰 ⇄ 沉睡巨猫",
      up: "宁静苍茫的月夜雪山孤峰与松林倒影，冷银月光与云雾缭绕，国风奇幻插画",
      down: "一只毛茸茸蜷缩在柔光云端中安详沉睡的神秘巨猫特写，温暖治愈绘本光影"
    },
    {
      id: "temple-smile",
      label: "古刹灯火 ⇄ 神秘微笑",
      up: "悬崖云海之上飞檐翘角的东方古刹与温暖灯笼夜景，宏大电影氛围",
      down: "光影交错中浮现的一张优雅神秘的蒙娜丽莎式古典人像微笑剪影，油画质感"
    },
    {
      id: "forest-nebula",
      label: "森林小径 ⇄ 浩瀚星云",
      up: "阳光透过参天古树穹顶洒下的童话森林幽静小径，绿意盎然与丁达尔光束",
      down: "深邃宇宙中绚丽旋转的星云漩涡与璀璨群星银河，科幻史诗视觉"
    },
    {
      id: "sail-swan",
      label: "帆船夕阳 ⇄ 优雅天鹅",
      up: "金色落日余晖下乘风破浪的古典白帆船与波光粼粼海面，印象派油画",
      down: "一只修长优雅的纯白天鹅在静谧微光湖面上低头戏水，唯美镜面构图"
    },
    {
      id: "fox-peacock",
      label: "林间灵狐 ⇄ 开屏孔雀",
      up: "秋日落叶森林中回眸凝望的赤红九尾灵狐，蓬松大尾化作流云光影",
      down: "华丽翡翠蓝金翎羽盛大开屏的贵族孔雀，羽眼化作斑驳暖光与星点"
    },
    {
      id: "whale-island",
      label: "深海巨鲸 ⇄ 云端浮岛",
      up: "深邃蔚蓝海底游弋的发光蓝鲸，背脊伴随气泡与海流光影",
      down: "漂浮在金色晚霞云海中的空中天空之城浮岛，瀑布垂落与古树城堡"
    },
    {
      id: "knight-princess",
      label: "白马骑士 ⇄ 古堡公主",
      up: "披风飞扬、手执长剑伫立在月光高崖的英勇中世纪骑士剪影",
      down: "身着华丽曳地长裙、站在拱形玫瑰花窗前的优雅古典公主侧影"
    },
    {
      id: "dragon-phoenix",
      label: "青云游龙 ⇄ 浴火凤凰",
      up: "穿梭在青金云涛之间的威严东方祥龙，云纹翻涌气势磅礴",
      down: "展翅扶摇直上的赤金浴火凤凰，尾羽化作绚丽晚霞与金光"
    }
  ];

  const qrState = {
    subMode: "qr", // qr | squint | flip
    // Mode A: QR (双图融合)
    qrInputMode: "text", // text | upload
    qrText: "https://fengsha.studio",
    qrUploadUrl: "",
    qrUploadName: "",
    qrUploadAssetId: "",
    // Slot 2: 样式参考图（可选）
    qrStyleImgUrl: "",
    qrStyleImgName: "",
    qrStyleImgAssetId: "",
    qrTheme: "ink-mountain",
    qrStrength: "balanced",
    qrCustomPrompt: "",
    qrPolishing: false,
    qrPolishTip: "",
    qrReinforce: 0, // 0..45
    qrResultUrl: "",
    qrVerifyState: null, // {level: 'pass'|'warn'|'info', text: string, score?: number}
    qrVerifying: false,
    // Mode B: Squint
    squintText: "暴富",
    squintLayout: "horizontal",
    squintScene: "snow-peaks",
    squintCustomPrompt: "",
    squintPolishing: false,
    squintPolishTip: "",
    squintResultUrl: "",
    // Mode C: Flip
    flipPreset: "mountain-cat",
    flipStyle: "oil-fantasy",
    flipCustomStyle: "",
    flipUpPrompt: FLIP_PRESETS[0].up,
    flipDownPrompt: FLIP_PRESETS[0].down,
    flipPolishing: false,
    flipPolishTip: "",
    flipResultUrl: "",
    // Inspector shared
    blurPx: 0,
    flipped: false,
    // Runtime
    busy: false,
    startAt: 0,
    recording: false,
    recordProgress: 0,
    status: ""
  };

  let qrCore = null;
  let qrRenderToken = 0;
  let qrEncodedCache = null;
  let qrUploadedImg = null;
  let qrResultImg = null;
  let qrResultImgUrl = "";

  function getEncodedQR() {
    if (qrEncodedCache && qrEncodedCache._text === qrState.qrText) return qrEncodedCache;
    const encoded = encodeQRCode(qrState.qrText);
    encoded._text = qrState.qrText;
    qrEncodedCache = encoded;
    return encoded;
  }

  // 智能检测上传二维码（含微信名片/收款码截图）的核心矩阵包围盒，自动裁掉多余黑框、白卡片与底部文字
  function detectUploadedQRCoreBounds(img) {
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (!iw || !ih) return {sx: 0, sy: 0, sw: iw || 1, sh: ih || 1};
    try {
      const sampleW = 192;
      const sampleH = Math.max(64, Math.round((ih / iw) * sampleW));
      const c = document.createElement("canvas");
      c.width = sampleW;
      c.height = sampleH;
      const ctx = c.getContext("2d", {willReadFrequently: true});
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

      // 统计每行/每列的黑白高对比跳变次数（二维码区域具有极高的高频黑白跳变特征，而纯色背景/大白边跳变接近 0）
      const rowEdge = new Float32Array(sampleH);
      const colEdge = new Float32Array(sampleW);
      const luma = (x, y) => {
        const i = (y * sampleW + x) * 4;
        return data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      };
      for (let y = 1; y < sampleH - 1; y++) {
        let edges = 0;
        for (let x = 1; x < sampleW - 1; x++) {
          const diff = Math.abs(luma(x, y) - luma(x - 1, y));
          if (diff > 65) {
            edges++;
            colEdge[x]++;
          }
        }
        rowEdge[y] = edges;
      }

      const maxRow = Math.max(...rowEdge);
      const maxCol = Math.max(...colEdge);
      if (maxRow < 12 || maxCol < 12) {
        const side = Math.min(iw, ih);
        return {sx: Math.round((iw - side) / 2), sy: Math.round((ih - side) / 2), sw: side, sh: side};
      }

      const rThresh = maxRow * 0.28;
      const cThresh = maxCol * 0.28;
      let top = 0, bottom = sampleH - 1, left = 0, right = sampleW - 1;
      while (top < sampleH - 1 && rowEdge[top] < rThresh) top++;
      while (bottom > top && rowEdge[bottom] < rThresh) bottom--;
      while (left < sampleW - 1 && colEdge[left] < cThresh) left++;
      while (right > left && colEdge[right] < cThresh) right--;

      const bw = right - left + 1;
      const bh = bottom - top + 1;
      if (bw < sampleW * 0.25 || bh < sampleH * 0.25) {
        const side = Math.min(iw, ih);
        return {sx: Math.round((iw - side) / 2), sy: Math.round((ih - side) / 2), sw: side, sh: side};
      }

      // 规整为正方形核心裁切区，并保留极窄 1.5% 边缘避免切坏定位角
      const sidePx = Math.max(bw, bh);
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2;
      const pad = sidePx * 0.015;
      const half = sidePx / 2 + pad;
      const sx = Math.max(0, Math.round(((cx - half) / sampleW) * iw));
      const sy = Math.max(0, Math.round(((cy - half) / sampleH) * ih));
      const ex = Math.min(iw, Math.round(((cx + half) / sampleW) * iw));
      const ey = Math.min(ih, Math.round(((cy + half) / sampleH) * ih));
      const side = Math.max(32, Math.min(ex - sx, ey - sy));
      return {sx, sy, sw: side, sh: side};
    } catch {
      const side = Math.min(iw, ih);
      return {sx: Math.round((iw - side) / 2), sy: Math.round((ih - side) / 2), sw: side, sh: side};
    }
  }

  function drawUploadedQRToGuideCanvas(canvas, img, pixelSize = 768) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pixelSize, pixelSize);
    if (!img) return;
    const crop = detectUploadedQRCoreBounds(img);
    const pad = Math.round(pixelSize * 0.025);
    const box = pixelSize - pad * 2;
    ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, pad, pad, box, box);
  }

  // 生成专供 AI 生图模型的「有机柔化明暗拓扑引导图」（彻底消除死黑死白锐利马赛克引发的生硬贴片！）
  function renderOrganicQRGuideForAI(canvas, {inputMode, uploadedImg, encodedQr, strengthId = "balanced", pixelSize = 768}) {
    const st = QR_STRENGTHS.find(s => s.id === strengthId) || QR_STRENGTHS[0];
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    const ctx = canvas.getContext("2d");

    // 柔和中性灰底（避免纯白边框诱发 AI 生成白框或贴片边界）
    ctx.fillStyle = st.lightHex || "#d6dce2";
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    // 先在离屏画布生成圆润/裁切版核心矩阵
    const raw = document.createElement("canvas");
    raw.width = pixelSize;
    raw.height = pixelSize;
    const rctx = raw.getContext("2d");
    rctx.fillStyle = st.lightHex || "#d6dce2";
    rctx.fillRect(0, 0, pixelSize, pixelSize);

    if (inputMode === "upload" && uploadedImg) {
      const crop = detectUploadedQRCoreBounds(uploadedImg);
      const pad = Math.round(pixelSize * 0.06);
      const box = pixelSize - pad * 2;
      rctx.drawImage(uploadedImg, crop.sx, crop.sy, crop.sw, crop.sh, pad, pad, box, box);
      // 将纯黑/纯白重映射为柔和有机灰阶，打破模型直接复制黑白二维码贴片的惯性
      try {
        const imgData = rctx.getImageData(0, 0, pixelSize, pixelSize);
        const d = imgData.data;
        const lo = strengthId === "stealth" ? 58 : strengthId === "scannable" ? 32 : 44;
        const hi = strengthId === "stealth" ? 202 : strengthId === "scannable" ? 226 : 214;
        for (let i = 0; i < d.length; i += 4) {
          const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
          const mapped = Math.round(lo + (lum / 255) * (hi - lo));
          d[i] = d[i + 1] = d[i + 2] = mapped;
        }
        rctx.putImageData(imgData, 0, 0);
      } catch {}
    } else if (encodedQr) {
      // 使用圆润液滴圆角模块替代锋利直角像素，显著提升 AI 有机绘画融合度
      const quiet = QR_GUIDE_QUIET + 1;
      const total = encodedQr.size + quiet * 2;
      const cell = pixelSize / total;
      rctx.fillStyle = st.darkHex || "#2a3036";
      for (let r = 0; r < encodedQr.size; r++) {
        for (let c = 0; c < encodedQr.size; c++) {
          if (!encodedQr.matrix[r][c]) continue;
          const x = (c + quiet) * cell;
          const y = (r + quiet) * cell;
          const isFinder = isFinderOrTimingModule(r, c, encodedQr.size);
          if (isFinder) {
            qrCore.roundRectPath(rctx, x + cell * 0.04, y + cell * 0.04, cell * 0.92, cell * 0.92, cell * 0.32);
            rctx.fill();
          } else {
            rctx.beginPath();
            rctx.arc(x + cell * 0.5, y + cell * 0.5, cell * 0.48, 0, Math.PI * 2);
            rctx.fill();
          }
        }
      }
    }

    // 施加柔和羽化模糊 + 边缘径向渐隐，让 AI 将其理解为整体构图明暗光影骨架而非生硬二维码
    ctx.save();
    if ("filter" in ctx && st.blurPx > 0) {
      ctx.filter = `blur(${st.blurPx}px)`;
    }
    ctx.drawImage(raw, 0, 0);
    ctx.restore();

    const edgeGrad = ctx.createRadialGradient(
      pixelSize / 2, pixelSize / 2, pixelSize * 0.36,
      pixelSize / 2, pixelSize / 2, pixelSize * 0.62
    );
    edgeGrad.addColorStop(0, "rgba(128,136,144,0)");
    edgeGrad.addColorStop(1, "rgba(128,136,144,0.34)");
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, pixelSize, pixelSize);
  }

  function drawSquintGuideCanvas(canvas, text, layout, pixelSize = 768) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    const clean = String(text || "暴富").trim().slice(0, 6) || "暴富";
    const chars = Array.from(clean);
    const fontFamily = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Heiti SC", sans-serif';
    ctx.fillStyle = "#080808";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (layout === "vertical") {
      const count = chars.length;
      const maxH = pixelSize * 0.84;
      const fontSize = Math.min(pixelSize * 0.42, Math.floor(maxH / Math.max(1, count) * 0.92));
      ctx.font = `900 ${fontSize}px ${fontFamily}`;
      const step = maxH / Math.max(1, count);
      const top = (pixelSize - step * (count - 1)) / 2;
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, pixelSize / 2, top + idx * step);
      });
    } else if (layout === "two-line" && chars.length >= 2) {
      const split = Math.ceil(chars.length / 2);
      const line1 = chars.slice(0, split).join("");
      const line2 = chars.slice(split).join("");
      const maxLineChars = Math.max(line1.length, line2.length);
      const fontSize = Math.min(pixelSize * 0.36, Math.floor((pixelSize * 0.84) / Math.max(1, maxLineChars)));
      ctx.font = `900 ${fontSize}px ${fontFamily}`;
      ctx.fillText(line1, pixelSize / 2, pixelSize * 0.31);
      ctx.fillText(line2, pixelSize / 2, pixelSize * 0.69);
    } else {
      const count = chars.length;
      const fontSize = Math.min(pixelSize * 0.56, Math.floor((pixelSize * 0.88) / Math.max(1, count * 0.96)));
      ctx.font = `900 ${fontSize}px ${fontFamily}`;
      const measured = ctx.measureText(clean).width;
      const fitScale = measured > pixelSize * 0.88 ? (pixelSize * 0.88) / measured : 1;
      ctx.save();
      ctx.translate(pixelSize / 2, pixelSize / 2);
      ctx.scale(fitScale, Math.min(1.18, fitScale * 1.15));
      ctx.fillText(clean, 0, 0);
      ctx.restore();
    }
  }

  function isFinderOrTimingModule(r, c, size) {
    const inTL = r < 8 && c < 8;
    const inTR = r < 8 && c >= size - 8;
    const inBL = r >= size - 8 && c < 8;
    return inTL || inTR || inBL;
  }

  function drawQRCompositeCanvas(canvas, resultImg, reinforcePct) {
    if (!canvas || !resultImg) return;
    const W = 768, H = 768;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(resultImg, 0, 0, W, H);

    const strength = Math.max(0, Math.min(45, Number(reinforcePct || 0))) / 45;
    if (strength <= 0.001) return;

    if (qrState.qrInputMode === "upload" && qrUploadedImg) {
      // 上传二维码：羽化柔光 + 正片叠底微对比强化，绝不产生生硬白边与死黑方块
      const off = document.createElement("canvas");
      drawUploadedQRToGuideCanvas(off, qrUploadedImg, W);

      // 使用中心羽化遮罩避免外边缘泛白
      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = W;
      maskCanvas.height = H;
      const mctx = maskCanvas.getContext("2d");
      mctx.drawImage(off, 0, 0, W, H);
      mctx.globalCompositeOperation = "destination-in";
      const rad = mctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.56);
      rad.addColorStop(0, "rgba(255,255,255,1)");
      rad.addColorStop(0.82, "rgba(255,255,255,0.85)");
      rad.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = rad;
      mctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.16 + strength * 0.44;
      ctx.drawImage(maskCanvas, 0, 0, W, H);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.18 + strength * 0.42;
      ctx.drawImage(maskCanvas, 0, 0, W, H);
      ctx.restore();
      return;
    }

    // 标准内置编码 QR：无白边！采用正片叠底 + 柔光微对比点 + 羽化定位角标融合
    const qr = getEncodedQR();
    if (qrState.qrInputMode !== "text" || !qr.matrix) return;
    const quiet = QR_GUIDE_QUIET;
    const totalMods = qr.size + quiet * 2;
    const cell = W / totalMods;

    // 1. 数据区柔光微对比度校准（保留画面色彩与笔触，不画死黑方片）
    const darkAlpha = strength * 0.34;
    const lightAlpha = strength * 0.32;
    const radius = cell * (0.24 + strength * 0.12);

    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = `rgba(18, 22, 28, ${darkAlpha.toFixed(3)})`;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (isFinderOrTimingModule(r, c, qr.size) || !qr.matrix[r][c]) continue;
        const cx = (c + quiet + 0.5) * cell;
        const cy = (r + quiet + 0.5) * cell;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = `rgba(255, 255, 255, ${lightAlpha.toFixed(3)})`;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (isFinderOrTimingModule(r, c, qr.size) || qr.matrix[r][c]) continue;
        const cx = (c + quiet + 0.5) * cell;
        const cy = (r + quiet + 0.5) * cell;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. 三个 7×7 定位角标：羽化光晕 + multiply/soft-light 柔和强化（拒绝生硬贴片）
    const finderDarkAlpha = Math.min(0.82, 0.18 + strength * 0.62);
    const finderLightAlpha = Math.min(0.68, 0.14 + strength * 0.50);
    const finderCorners = [
      [0, 0],
      [0, qr.size - 7],
      [qr.size - 7, 0]
    ];
    for (const [r0, c0] of finderCorners) {
      const fx = (c0 + quiet) * cell;
      const fy = (r0 + quiet) * cell;
      const fcx = fx + cell * 3.5;
      const fcy = fy + cell * 3.5;

      // 羽化外分隔柔光晕（无硬边白框）
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      const halo = ctx.createRadialGradient(fcx, fcy, cell * 2.8, fcx, fcy, cell * 5.2);
      halo.addColorStop(0, `rgba(255, 255, 255, ${(finderLightAlpha * 0.95).toFixed(3)})`);
      halo.addColorStop(0.76, `rgba(255, 255, 255, ${(finderLightAlpha * 0.55).toFixed(3)})`);
      halo.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(fcx, fcy, cell * 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 中间 5×5 柔亮隔离环（soft-light + 轻 screen，保持原画色调）
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = `rgba(248, 252, 255, ${(finderLightAlpha * 0.58).toFixed(3)})`;
      qrCore.roundRectPath(ctx, fx + cell * 0.92, fy + cell * 0.92, cell * 5.16, cell * 5.16, cell * 0.55);
      ctx.fill();
      ctx.restore();

      // 外 7×7 暗框与内 3×3 暗心（multiply 正片叠底，透出底层画作色彩质感）
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.strokeStyle = `rgba(12, 16, 22, ${finderDarkAlpha.toFixed(3)})`;
      ctx.lineWidth = cell * 0.96;
      qrCore.roundRectPath(ctx, fx + cell * 0.5, fy + cell * 0.5, cell * 6, cell * 6, cell * 0.65);
      ctx.stroke();

      ctx.fillStyle = `rgba(12, 16, 22, ${finderDarkAlpha.toFixed(3)})`;
      qrCore.roundRectPath(ctx, fx + cell * 2.02, fy + cell * 2.02, cell * 2.96, cell * 2.96, cell * 0.48);
      ctx.fill();
      ctx.restore();
    }
  }

  function analyzeFinderContrastOnCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const data = ctx.getImageData(0, 0, W, H).data;
    const sampleLuma = (px, py) => {
      const ix = Math.max(0, Math.min(W - 1, Math.round(px)));
      const iy = Math.max(0, Math.min(H - 1, Math.round(py)));
      const idx = (iy * W + ix) * 4;
      return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    };

    const qr = qrState.qrInputMode === "text" ? getEncodedQR() : {size: 29, matrix: null};
    const quiet = QR_GUIDE_QUIET;
    const totalMods = qr.size + quiet * 2;
    const cell = W / totalMods;

    const corners = [
      [0, 0],
      [0, qr.size - 7],
      [qr.size - 7, 0]
    ];
    let cornerScoreSum = 0;
    for (const [r0, c0] of corners) {
      let darkSum = 0, darkCnt = 0, lightSum = 0, lightCnt = 0;
      for (let dr = 0; dr < 7; dr++) {
        for (let dc = 0; dc < 7; dc++) {
          const isDark = dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          const l = sampleLuma((c0 + dc + quiet + 0.5) * cell, (r0 + dr + quiet + 0.5) * cell);
          if (isDark) { darkSum += l; darkCnt++; } else { lightSum += l; lightCnt++; }
        }
      }
      const diff = (lightSum / Math.max(1, lightCnt)) - (darkSum / Math.max(1, darkCnt));
      cornerScoreSum += Math.max(0, Math.min(100, (diff / 145) * 100));
    }
    const finderScore = cornerScoreSum / 3;

    let moduleScore = finderScore;
    if (qr.matrix) {
      let darkSum = 0, darkCnt = 0, lightSum = 0, lightCnt = 0;
      for (let r = 0; r < qr.size; r++) {
        for (let c = 0; c < qr.size; c++) {
          const l = sampleLuma((c + quiet + 0.5) * cell, (r + quiet + 0.5) * cell);
          if (qr.matrix[r][c]) { darkSum += l; darkCnt++; } else { lightSum += l; lightCnt++; }
        }
      }
      const modDiff = (lightSum / Math.max(1, lightCnt)) - (darkSum / Math.max(1, darkCnt));
      moduleScore = Math.max(0, Math.min(100, (modDiff / 120) * 100));
    }

    const total = Math.round(finderScore * 0.62 + moduleScore * 0.38);
    return {total, finderScore: Math.round(finderScore), moduleScore: Math.round(moduleScore)};
  }

  let qrVerificationVersion = 0;
  function clearQRVerification(host) {
    ++qrVerificationVersion;
    qrState.qrVerifyState = null;
    const badge = host.querySelector("[data-qr-verify-result]");
    if (badge) {
      badge.className = "meta";
      badge.textContent = "内容或画面已更新，请重新检测。";
    }
  }

  async function verifyArtQRScannability(canvas, inputMode, expectedText, sourceImage) {
    if (!canvas) return {level: "warn", text: "尚未加载可检测的二维码画布。"};

    // 1. 优先调用浏览器原生 BarcodeDetector 实测解码
    if (typeof window.BarcodeDetector === "function") {
      try {
        const detector = new window.BarcodeDetector({formats: ["qr_code"]});
        const detected = await detector.detect(canvas);
        const values = detected.map(code => code.rawValue).filter(Boolean);
        if (values.length) {
          let expected = expectedText;
          if (inputMode === "upload") {
            const originals = sourceImage ? await detector.detect(sourceImage) : [];
            expected = originals.length === 1 ? originals[0].rawValue : "";
          }
          if (!expected) return {level: "info", text: `成图可读，原内容尚未核对：${values.join("、")}`};
          if (values.length === 1 && values[0] === expected) {
            return {level: "pass", text: `已扫码核对，内容一致：${expected}`};
          }
          return {level: "warn", text: `成图解码与所选内容不一致。实际读到：${values.join("、")}`};
        }
      } catch {
        // 某些环境构造 BarcodeDetector 可能不支持 qr_code，继续走对比度诊断
      }
    }

    // 2. 对比度与定位锚点智能分析
    if (inputMode === "text" && getEncodedQR().error) return {level: "warn", text: getEncodedQR().error};
    const stats = analyzeFinderContrastOnCanvas(canvas);
    const hasNative = typeof window.BarcodeDetector === "function";
    if (stats.total >= 72) {
      return {
        level: "info",
        score: stats.total,
        text: hasNative
          ? `🔎 定位角标对比度 ${stats.finderScore}% · 综合结构分 ${stats.total}%（原生引擎未瞬时命中，可将「定位锚点柔和强化」轻调 +8%~18% 后复测，或直接微信扫一扫验证）`
          : `🔎 当前浏览器未开放原生扫码接口 · 画布锚点对比度 ${stats.finderScore}% / 综合易扫度 ${stats.total}%（结构清晰，建议用手机微信直接扫码复核）`
      };
    }
    return {
      level: "warn",
      score: stats.total,
      text: `⚠️ 定位角标对比度偏低（${stats.finderScore}% · 综合 ${stats.total}%）：艺术融合度很高，向右拖动下方「定位锚点柔和强化滑块」至 18%–35% 后复测，即可无痕大幅提升扫码率！`
    };
  }

  async function exportIllusionRevealVideo(host) {
    const url = qrState.subMode === "squint" ? qrState.squintResultUrl : qrState.flipResultUrl;
    if (!url || qrState.recording) return;
    qrState.recording = true;
    qrState.recordProgress = 0;
    qrState.status = "🎬 正在录制 6 秒视错觉揭秘短视频…";
    qrCore.renderStage();

    try {
      const img = await qrCore.loadImg(url);
      const canvas = document.createElement("canvas");
      canvas.width = 720;
      canvas.height = 720;
      const ctx = canvas.getContext("2d");
      const W = 720, H = 720;
      const isSquint = qrState.subMode === "squint";
      const curPreset = FLIP_PRESETS.find(p => p.id === qrState.flipPreset);
      const upTag = curPreset ? curPreset.label.split("⇄")[0].trim() : "正向视角";
      const downTag = curPreset ? curPreset.label.split("⇄")[1].trim() : "倒置 180° 惊喜";

      const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const drawCaptionPill = (text, accent = false) => {
        ctx.save();
        ctx.font = '600 22px "Microsoft YaHei", "PingFang SC", sans-serif';
        const tw = ctx.measureText(text).width;
        const pw = Math.min(W - 60, tw + 44);
        const ph = 46;
        const px = (W - pw) / 2;
        const py = H - 72;
        ctx.fillStyle = "rgba(8, 14, 18, 0.80)";
        qrCore.roundRectPath(ctx, px, py, pw, ph, 23);
        ctx.fill();
        ctx.strokeStyle = accent ? "rgba(216, 242, 162, 0.72)" : "rgba(108, 232, 198, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = accent ? "#d8f2a2" : "#eaf4f2";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, W / 2, py + ph / 2);
        ctx.restore();
      };

      const res = await qrCore.recordCanvasAnimation({
        canvas,
        durationMs: 6000,
        fps: 30,
        drawFrame: (p) => {
          // 暗曜石底板
          const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.75);
          bg.addColorStop(0, "#101b20");
          bg.addColorStop(1, "#060a0d");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          if (isSquint) {
            // 0..0.22 清晰展示 -> 0.22..0.52 拉远+眯眼模糊显字 -> 0.52..0.76 悬停揭秘 -> 0.76..1.0 还原
            let squintPhase = 0;
            if (p < 0.22) squintPhase = 0;
            else if (p < 0.52) squintPhase = easeInOut((p - 0.22) / 0.30);
            else if (p < 0.76) squintPhase = 1;
            else squintPhase = 1 - easeInOut((p - 0.76) / 0.24);

            const scale = 1 - squintPhase * 0.42;
            const blurVal = squintPhase * 10.5;
            const contrastVal = 1 + squintPhase * 0.48;
            const drawSize = Math.round(W * 0.92 * scale);
            const dx = (W - drawSize) / 2;
            const dy = (H - drawSize) / 2 - 14;

            ctx.save();
            ctx.filter = blurVal > 0.1 ? `blur(${blurVal.toFixed(1)}px) contrast(${contrastVal.toFixed(2)})` : "none";
            qrCore.roundRectPath(ctx, dx, dy, drawSize, drawSize, 18);
            ctx.clip();
            ctx.drawImage(img, dx, dy, drawSize, drawSize);
            ctx.restore();

            ctx.save();
            ctx.strokeStyle = squintPhase > 0.4 ? "rgba(216, 242, 162, 0.55)" : "rgba(255, 255, 255, 0.16)";
            ctx.lineWidth = 2;
            qrCore.roundRectPath(ctx, dx, dy, drawSize, drawSize, 18);
            ctx.stroke();
            ctx.restore();

            if (p < 0.24) {
              drawCaptionPill("正常直视：看似一幅寻常风景奇画？", false);
            } else if (p < 0.78) {
              drawCaptionPill(`眯眼 / 拉远视角 · 隐藏字「${qrState.squintText}」浮现！`, true);
            } else {
              drawCaptionPill("风沙生图工作台 · 眯眼视错觉", false);
            }
          } else {
            // 180° 丝滑倒置揭秘
            let angle = 0;
            if (p < 0.25) angle = 0;
            else if (p < 0.65) angle = easeInOut((p - 0.25) / 0.40) * Math.PI;
            else angle = Math.PI;

            const pulse = p >= 0.25 && p <= 0.65 ? Math.sin(((p - 0.25) / 0.40) * Math.PI) : 0;
            const drawSize = Math.round(W * (0.86 - pulse * 0.08));

            ctx.save();
            ctx.translate(W / 2, H / 2 - 14);
            ctx.rotate(angle);
            qrCore.roundRectPath(ctx, -drawSize / 2, -drawSize / 2, drawSize, drawSize, 18);
            ctx.clip();
            ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.restore();

            // 旋转外环光效
            if (pulse > 0.02) {
              ctx.save();
              ctx.strokeStyle = `rgba(108, 232, 198, ${(pulse * 0.55).toFixed(3)})`;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(W / 2, H / 2 - 14, drawSize * 0.56, -Math.PI / 2, -Math.PI / 2 + angle * 2);
              ctx.stroke();
              ctx.restore();
            }

            if (p < 0.28) {
              drawCaptionPill(`正向视角：${upTag}`, false);
            } else if (p < 0.64) {
              drawCaptionPill(`正在 180° 倒置画面 · ${Math.round((angle / Math.PI) * 180)}°`, false);
            } else {
              drawCaptionPill(`倒置 180° 揭秘：${downTag}`, true);
            }
          }
        },
        onProgress: (prog) => {
          qrState.recordProgress = Math.round(prog * 100);
          const btn = host?.querySelector("[data-illusion-export-video]");
          if (btn) btn.textContent = `🎬 录制中 ${qrState.recordProgress}%…`;
        }
      });

      const fname = isSquint
        ? `眯眼视错觉-${qrCore.sanitizeName(qrState.squintText, "hidden")}.${res.ext}`
        : `倒置双面视错觉-${qrCore.sanitizeName(qrState.flipPreset, "anagram")}.${res.ext}`;
      qrCore.triggerBlobDownload(res.blob, fname);
      setTimeout(() => { try { URL.revokeObjectURL(res.url); } catch {} }, 4000);
      qrState.status = `✨ 6 秒视错觉揭秘短视频已导出（${fname}）！`;
    } catch (err) {
      qrState.status = "视频导出提示：" + (err?.message || "请使用新版 Chrome / Edge 浏览器重试");
    } finally {
      qrState.recording = false;
      qrState.recordProgress = 0;
      qrCore.renderStage();
    }
  }

  function buildQRPrompt(hasStyleRef = false) {
    const theme = QR_THEMES.find(t => t.id === qrState.qrTheme) || QR_THEMES[0];
    const strength = QR_STRENGTHS.find(s => s.id === qrState.qrStrength) || QR_STRENGTHS[0];
    const custom = String(qrState.qrCustomPrompt || "").trim();

    const styleLine = hasStyleRef
      ? [
          "【双图深度融合指令 — 严格继承第 2 张样式参考图】",
          "必须严格继承第 2 张样式参考图的画风、色彩体系、笔触质感、核心主体形象与视觉氛围，将第 1 张二维码引导图的明暗空间拓扑天衣无缝地编织进第 2 张样式图的画面结构之中，宛如原作者亲手创作的隐藏二维码典藏版！",
          theme.id !== "custom" ? `辅助美学基调参考：${theme.name}（${theme.prompt}）。` : ""
        ].filter(Boolean).join("\n")
      : (theme.id !== "custom"
        ? `【艺术视觉主题】${theme.name} — ${theme.prompt}。`
        : "【艺术视觉主题】自由定制高定艺术画作（严格遵循下方自定义画面构想）。");

    const customLine = custom ? `【画面场景与主体构想】${custom}` : "";

    return [
      "基于上传的第 1 张柔和明暗光影拓扑参考图，创作一幅浑然天成、令人惊叹的「满画幅艺术隐藏结构大师画作」（1:1 全出血艺术作品）。",
      "【最高美学铁律 — 彻底杜绝黑白马赛克与二维码贴片感！】绝对禁止在画面中央粘贴或保留一块生硬的黑白二维码方块、像素格点、黑色小方块阵或明显的方形边界！绝对禁止像把二维码贴在画上一样割裂！整张 1:1 画面必须是100% 连贯流动、元素直达四边的完整艺术大作！",
      "【100% 真实景物材质转译】将第 1 张参考图中的柔和明暗分布，完全自然地转译为画作内部真实流动的景物、肌理与光影——例如凤凰羽毛的深红暗影与璀璨金光、山峦浓墨与流动云海、建筑屋檐与璀璨灯火、花瓣枝叶与斑驳日光、水流波纹与星云光晕——让观者第一眼只看到一幅绝美的艺术作品，毫无机械格点与拼接违和感。",
      styleLine,
      customLine,
      strength.promptClause,
      "禁止出现白边相框、多余文字水印或乱码，色彩高级和谐、构图大气流畅、8K 超清艺术细节。"
    ].filter(Boolean).join("\n");
  }

  function buildSquintPrompt() {
    const scene = SQUINT_SCENES.find(s => s.id === qrState.squintScene) || SQUINT_SCENES[0];
    const clean = String(qrState.squintText || "暴富").trim().slice(0, 8) || "暴富";
    const custom = String(qrState.squintCustomPrompt || "").trim();
    const sceneLine = custom
      ? (scene.id === "custom"
          ? `伪装自然场景与艺术画风：${custom}。`
          : `伪装自然场景：${scene.name}（${scene.desc}），并深度融合以下自定义创意风格：${custom}。`)
      : `伪装自然场景：${scene.name} — ${scene.desc}。`;
    return [
      `基于上传的黑白粗体字形结构参考图（隐藏文字为「${clean}」），创作一幅极具病毒传播力的「眯眼隐藏字视错觉奇画」（Squint Optical Illusion）。`,
      sceneLine,
      "【核心视错觉结构要求】画面必须看起来完全是一幅自然连贯、构图合理的写实摄影或大师艺术画，绝不能出现生硬的字体边框或直接把文字贴在图上！",
      "必须严格利用自然界中的深色阴影、暗部物体（如山岩、树影、人群衣着、咖啡豆、花叶暗面）对应参考图的黑色笔画区，利用明亮受光面、云海、白雪、高光与浅色背景对应白色背景区，使得正常直视时自然隐蔽、眯起眼睛或缩小远看时文字瞬间清晰浮现！",
      "高审美光影，映画级细节质感，满画幅全出血构图，禁止多余水印。"
    ].join("\n");
  }

  function buildFlipPrompt() {
    const up = qrState.flipUpPrompt.trim() || FLIP_PRESETS[0].up;
    const down = qrState.flipDownPrompt.trim() || FLIP_PRESETS[0].down;
    const styleObj = FLIP_STYLES.find(s => s.id === qrState.flipStyle) || FLIP_STYLES[0];
    const customStyle = String(qrState.flipCustomStyle || "").trim();
    const styleClause = customStyle
      ? (styleObj.id === "custom"
          ? `【统一艺术画风】${customStyle}。`
          : `【统一艺术画风】${styleObj.name}（${styleObj.prompt}），融合自定义风格：${customStyle}。`)
      : `【统一艺术画风】${styleObj.name} — ${styleObj.prompt}。`;
    return [
      "创作一幅殿堂级「180° 倒置双面视错觉奇画」（180-degree Visual Anagram / Upside-Down Optical Illusion），1:1 正方形对称中心构图。",
      styleClause,
      `【正向观看（0°）】画面呈现：${up}。`,
      `【上下倒置 180° 观看】同一幅画面中的明暗体块、轮廓曲线、光斑与色彩无缝重构，清晰呈现出：${down}。`,
      "【艺术技法要求】巧妙共享核心轮廓线、色彩过渡与虚实光影（如山峰倒影化作生物轮廓、云雾光点化作眼眸与星光），画面整体浑然一体、高级审美，禁止出现生硬的中间分割线或拼贴痕迹，禁止任何文字水印。"
    ].join("\n");
  }

  async function handleSquintPolishPrompt() {
    if (qrState.squintPolishing || qrState.busy) return;
    qrState.squintPolishing = true;
    qrState.squintPolishTip = "";
    const scene = SQUINT_SCENES.find(s => s.id === qrState.squintScene) || SQUINT_SCENES[0];
    const text = String(qrState.squintText || "暴富").trim() || "暴富";
    qrState.status = `✨ 正在为隐藏字「${text}」调用 AI 视觉导演优化眯眼视错觉场景与风格…`;
    qrCore.renderStage();
    try {
      const draft = String(qrState.squintCustomPrompt || "").trim();
      const seed = draft
        ? `隐藏字「${text}」，用户想要的场景/画风：${draft}`
        : `隐藏字「${text}」，参考风格「${scene.name}：${scene.desc}」，请重新构思一个更具创意、明暗对比自然且视觉惊艳的眯眼藏字艺术场景`;
      const res = await qrCore.polishPrompt({
        prompt: seed,
        scene: "眯眼藏字视错觉奇画（需要用自然景物的深浅明暗无缝拼出隐藏大字，远看清晰、近看自然）"
      });
      const polished = String(res?.prompt || "").trim();
      if (!polished) throw new Error("未返回有效的优化提示词");
      qrState.squintCustomPrompt = polished;
      qrState.squintPolishTip = res?.tips || "已强化自然明暗拓扑对比，直视隐蔽、眯眼即现！";
      qrState.status = `✨ 眯眼藏字提示词优化完成！${qrState.squintPolishTip}`;
      qrCore.persistLabsState();
    } catch (err) {
      qrState.status = "AI 提示词优化提示：" + (err?.message || "请先登录并确保已配置文本模型");
    } finally {
      qrState.squintPolishing = false;
      if (qrCore.state.activeLab === "qr-illusion") qrCore.renderStage();
    }
  }

  async function handleFlipPolishPrompt() {
    if (qrState.flipPolishing || qrState.busy) return;
    qrState.flipPolishing = true;
    qrState.flipPolishTip = "";
    qrState.status = "✨ 正在调用 AI 视觉导演同步优化正反双面 180° 共享轮廓构图…";
    qrCore.renderStage();
    try {
      const styleObj = FLIP_STYLES.find(s => s.id === qrState.flipStyle) || FLIP_STYLES[0];
      const styleText = qrState.flipCustomStyle.trim() || styleObj.name;
      const seed = [
        `正向(0°)想法：${qrState.flipUpPrompt.trim() || "雪山孤峰"}`,
        `倒置(180°)想法：${qrState.flipDownPrompt.trim() || "沉睡巨猫"}`,
        `期望画风：${styleText}`,
        "请分别扩写正向和倒置的视觉画面描述，使两者在明暗体块、轮廓曲线、色调上高度呼应共享，输出格式请严格分两行，第一行以「正向：」开头，第二行以「倒置：」开头。"
      ].join("\n");
      const res = await qrCore.polishPrompt({
        prompt: seed,
        scene: "180度倒置双面视错觉奇画（Visual Anagram），输出两行：第一行「正向：...」，第二行「倒置：...」"
      });
      const raw = String(res?.prompt || "").trim();
      if (!raw) throw new Error("未返回有效的优化提示词");
      const upMatch = raw.match(/正向[（(0°）)]*[：:]\s*([^\n]+)/);
      const downMatch = raw.match(/倒置[（(180°）)]*[：:]\s*([^\n]+)/);
      if (upMatch && downMatch) {
        qrState.flipUpPrompt = upMatch[1].trim();
        qrState.flipDownPrompt = downMatch[1].trim();
      } else {
        const lines = raw.split(/\n+/).map(s => s.replace(/^[\d.\-*•\s]+/, "").trim()).filter(Boolean);
        if (lines.length >= 2) {
          qrState.flipUpPrompt = lines[0];
          qrState.flipDownPrompt = lines[1];
        } else {
          qrState.flipUpPrompt = raw;
        }
      }
      qrState.flipPolishTip = res?.tips || "已同步优化正反双面共享轮廓与色彩光影！";
      qrState.status = `✨ 180° 双面构图优化完成！${qrState.flipPolishTip}`;
      qrCore.persistLabsState();
    } catch (err) {
      qrState.status = "AI 构图优化提示：" + (err?.message || "请先登录并确保已配置文本模型");
    } finally {
      qrState.flipPolishing = false;
      if (qrCore.state.activeLab === "qr-illusion") qrCore.renderStage();
    }
  }

  async function handleQRPolishPrompt() {
    if (qrState.qrPolishing || qrState.busy) return;
    qrState.qrPolishing = true;
    qrState.qrPolishTip = "";
    const theme = QR_THEMES.find(t => t.id === qrState.qrTheme) || QR_THEMES[0];
    qrState.status = qrState.qrStyleImgUrl
      ? "✨ 正在结合你上传的样式参考图，调用 AI 视觉导演优化二维码融合提示词…"
      : `✨ 正在为「${theme.name}」调用 AI 视觉导演优化无痕融合提示词…`;
    qrCore.renderStage();

    try {
      let styleAssetId = "";
      if (qrState.qrStyleImgUrl) {
        styleAssetId = await qrCore.ensureImageUploadedToAsset(
          qrState.qrStyleImgUrl,
          qrState.qrStyleImgName || "qr-style-ref",
          qrState.qrStyleImgAssetId
        );
        if (styleAssetId) qrState.qrStyleImgAssetId = styleAssetId;
      }

      const userDraft = String(qrState.qrCustomPrompt || "").trim();
      const message = userDraft || (
        theme.id === "custom"
          ? (styleAssetId ? "请分析我上传的样式参考图，生成将二维码无缝融入此图画风与构图的高级艺术提示词" : "请创作一个极具视觉冲击力与可扫性的大师级隐形艺术二维码场景")
          : `${theme.name}：${theme.prompt}`
      );

      const res = await qrCore.fetchStreamPlan({
        mode: "qr-prompt",
        message,
        style: theme.name,
        imageId: styleAssetId || undefined
      }, {
        title: `✨ AI 流式优化艺术二维码提示词（${theme.name}）`
      });
      const plan = res?.plan || res?.result || res;
      let rawPolished = String(plan?.prompt || "").trim();
      // 防止大模型偶尔把 JSON 字符串原样塞进 prompt 字段
      if (rawPolished.startsWith("{") && rawPolished.includes('"prompt"')) {
        try {
          const inner = JSON.parse(rawPolished);
          if (inner && typeof inner.prompt === "string" && inner.prompt.trim()) {
            rawPolished = inner.prompt.trim();
          }
        } catch {
          const m = rawPolished.match(/"prompt"\s*:\s*"([\s\S]*?)"\s*[,}]/);
          if (m && m[1]) rawPolished = m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').trim();
        }
      }
      const polished = rawPolished;
      if (!polished) throw new Error("未返回有效的优化提示词");

      qrState.qrCustomPrompt = polished;
      qrState.qrPolishTip = String(plan?.tips || "已优化为全出血无白边、自然光影融合的高定艺术二维码提示词。").trim();
      qrState.status = `✨ AI 提示词优化完成！${qrState.qrPolishTip}`;
      qrCore.persistLabsState();
    } catch (err) {
      qrState.status = "AI 提示词优化提示：" + (err?.message || "请先登录并确保已配置文本/视觉模型");
    } finally {
      qrState.qrPolishing = false;
      if (qrCore.state.activeLab === "qr-illusion") {
        qrCore.renderStage();
      }
    }
  }

  async function handleQRGenerate() {
    const targetSubMode = qrState.subMode;
    const hasStyleRef = targetSubMode === "qr" && !!qrState.qrStyleImgUrl;
    const themeObj = QR_THEMES.find(t => t.id === qrState.qrTheme) || QR_THEMES[0];
    const modeLabel = targetSubMode === "qr"
      ? (hasStyleRef ? `双图二维码·${themeObj.name}` : `艺术二维码·${themeObj.name}`)
      : (targetSubMode === "squint" ? `眯眼藏字「${(qrState.squintText || "暴富").slice(0, 6)}」` : "180°倒置双面奇画");

    if (targetSubMode === "qr" && qrState.qrInputMode === "upload" && !qrState.qrUploadUrl) {
      qrState.status = "请先上传或选择一张二维码图片。";
      qrCore.renderStage();
      return;
    }

    // 立即快照当前参数与引导画布，确保用户立刻改参数或切子模式互不干扰
    const snapInputMode = qrState.qrInputMode;
    const snapUploadUrl = qrState.qrUploadUrl;
    const snapUploadedImg = qrUploadedImg;
    const snapEncodedQr = targetSubMode === "qr" && snapInputMode === "text" ? getEncodedQR() : null;
    if (snapEncodedQr?.error) {
      qrState.status = snapEncodedQr.error;
      qrCore.renderStage();
      return;
    }
    const snapStrength = qrState.qrStrength;
    const snapStyleUrl = qrState.qrStyleImgUrl;
    const snapStyleName = qrState.qrStyleImgName;
    const snapStyleId = qrState.qrStyleImgAssetId;
    const snapSquintText = qrState.squintText;
    const snapSquintLayout = qrState.squintLayout;
    const snapPromptBase = targetSubMode === "qr"
      ? buildQRPrompt(hasStyleRef)
      : (targetSubMode === "squint" ? buildSquintPrompt() : buildFlipPrompt());

    const task = qrCore.asyncTasks.start({
      labId: "qr-illusion",
      label: modeLabel,
      meta: {subMode: targetSubMode}
    });
    qrState.status = `⚡ 已将「${modeLabel}」加入后台异步队列（可继续修改风格或切换玩法并行生成下一张）…`;
    qrCore.renderStage();

    try {
      const imageIds = [];
      let prompt = snapPromptBase;

      if (targetSubMode === "qr") {
        const guideCanvas = document.createElement("canvas");
        renderOrganicQRGuideForAI(guideCanvas, {
          inputMode: snapInputMode,
          uploadedImg: snapInputMode === "upload" ? (snapUploadedImg || await qrCore.loadImg(snapUploadUrl)) : null,
          encodedQr: snapEncodedQr,
          strengthId: snapStrength,
          pixelSize: 768
        });
        const guideId = await qrCore.uploadCanvasToAsset(guideCanvas, `qr-guide-${Date.now()}.png`);
        imageIds.push(guideId);

        if (snapStyleUrl) {
          const styleId = await qrCore.ensureImageUploadedToAsset(
            snapStyleUrl,
            snapStyleName || "qr-style-ref",
            snapStyleId
          );
          if (styleId) {
            if (qrState.qrStyleImgUrl === snapStyleUrl) qrState.qrStyleImgAssetId = styleId;
            imageIds.push(styleId);
          }
        }
      } else if (targetSubMode === "squint") {
        const guideCanvas = document.createElement("canvas");
        drawSquintGuideCanvas(guideCanvas, snapSquintText, snapSquintLayout, 768);
        const guideId = await qrCore.uploadCanvasToAsset(guideCanvas, `squint-guide-${Date.now()}.png`);
        imageIds.push(guideId);
      }

      const jobs = await qrCore.submitAiImageJobs([{
        label: modeLabel,
        prompt,
        size: "1024x1024",
        imageIds
      }]);
      const jobId = jobs[0]?.id;
      if (!jobId) throw new Error("任务提交未返回有效编号");

      const out = await qrCore.pollJobUntilDone(jobId);
      if (!out.ok || !out.url) throw new Error(out.error || "生成未完成");

      task.finish(out.url);
      if (targetSubMode === "qr") {
        qrState.qrResultUrl = out.url;
        qrState.qrVerifyState = null;
        qrResultImg = null;
        qrResultImgUrl = "";
        qrState.status = `✨ 「${modeLabel}」已在后台生成完成（耗时 ${task.item.elapsedSec}s）！`;
      } else if (targetSubMode === "squint") {
        qrState.squintResultUrl = out.url;
        qrState.blurPx = 0;
        qrState.flipped = false;
        qrState.status = `✨ 「${modeLabel}」已在后台生成完成（耗时 ${task.item.elapsedSec}s）！`;
      } else {
        qrState.flipResultUrl = out.url;
        qrState.blurPx = 0;
        qrState.flipped = false;
        qrState.status = `✨ 「${modeLabel}」已在后台生成完成（耗时 ${task.item.elapsedSec}s）！`;
      }
      qrCore.persistLabsState();
    } catch (err) {
      const msg = err?.message || "请先登录并确保积分充足";
      task.fail(msg);
      qrState.status = `「${modeLabel}」生成提示：${msg}`;
    } finally {
      if (qrCore.state.activeLab === "qr-illusion") {
        qrCore.renderStage();
      }
    }
  }

  function renderQRModule(host, core) {
    ensureVisualModuleStyles();
    qrCore = core;
    qrRenderToken++;
    const myToken = qrRenderToken;
    const esc = core.escapeHtml;
    const model = core.getSelectedModel();
    const costHint = model?.price ? `（约 ${core.formatPoints(model.price)} 积分）` : "";

    const qrEncoded = qrState.subMode === "qr" && qrState.qrInputMode === "text" ? getEncodedQR() : null;
    const currentIllusionUrl = qrState.subMode === "squint" ? qrState.squintResultUrl : qrState.flipResultUrl;
    const userAssets = (core.getAssets?.() || []).slice(0, 6);
    const qrRunningList = core.asyncTasks.list("qr-illusion").filter(t => t.status === "running");
    const sameModeRunning = qrRunningList.find(t => t.meta?.subMode === qrState.subMode);
    const hasCurrentResult = qrState.subMode === "qr" ? Boolean(qrState.qrResultUrl) : Boolean(currentIllusionUrl);

    // 左侧舞台 HTML（已有成图时不遮挡，仅空舞台且有同模式任务在跑时展示科技感读秒）
    let stageHtml = "";
    if (!hasCurrentResult && sameModeRunning) {
      stageHtml = core.renderGeneratingOverlay(sameModeRunning.startAt, `AI 正在后台创作「${sameModeRunning.label}」（可继续发起下一张）`);
    } else if (qrState.subMode === "qr") {
      if (qrState.qrResultUrl) {
        const vb = qrState.qrVerifyState;
        stageHtml = `
          <div class="labs-qr-stage-inner">
            <div class="labs-qr-composite-wrap">
              <canvas class="labs-qr-composite-canvas labs-zoomable" data-qr-composite title="点击放大查看高清艺术二维码"></canvas>
            </div>
            <div class="labs-qr-verify-bar">
              <div class="labs-qr-slider-row">
                <div class="row-between">
                  <strong style="font-size:13px">定位锚点柔和强化（正片叠底 + 羽化柔光 · 无生硬贴片）</strong>
                  <span class="labs-badge" data-qr-reinforce-val>${qrState.qrReinforce}%</span>
                </div>
                <input type="range" min="0" max="45" step="1" value="${qrState.qrReinforce}" data-qr-reinforce>
                <span class="meta" style="font-size:12px">默认 0% 为纯净全出血 AI 原画；若部分手机识别偏慢，向右柔和微调 12%–30% 即可无痕提升扫码率。</span>
              </div>
              ${vb ? `<div class="labs-qr-verify-badge is-${esc(vb.level)}" data-qr-verify-result>${esc(vb.text)}</div>` : `<div class="meta" style="font-size:12px" data-qr-verify-result>提示：点击「实时检测能否扫码」将调用浏览器原生 BarcodeDetector 与对比度分析验证可扫性。</div>`}
              <div class="row" style="flex-wrap:wrap;gap:8px">
                <button type="button" class="btn btn-primary labs-mini-btn" data-qr-verify ${qrState.qrVerifying ? "disabled" : ""}>
                  ${qrState.qrVerifying ? "正在检测扫码…" : "🔍 实时检测能否扫码"}
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-qr-download>⬇ 下载当前成图 (PNG)</button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-zoom-url="${esc(qrState.qrResultUrl)}" data-zoom-name="艺术隐形二维码原图">🔍 放大原图</button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="qr-illusion">🗑 清空成图</button>
              </div>
            </div>
          </div>`;
      } else {
        stageHtml = `
          <div class="labs-empty-stage">
            <span class="labs-badge" style="justify-self:center">ISO/IEC 18004 · 双图融合 · 满画幅全出血</span>
            <h3 style="margin:6px 0 0;font-size:18px">艺术隐形二维码创作舞台</h3>
            <p class="meta">右侧输入网址/微信号（或上传微信收款码），再选一款 16 大艺术风格，或直接<strong>拖入你最爱的照片作为「样式参考图」</strong>，AI 将彻底消除丑陋白框与机械方块，把二维码天衣无缝地融进整幅艺术大作！</p>
            <p class="meta" style="color:var(--accent-2)">支持内置「✨ AI 优化提示词」、原生扫码引擎实测，以及柔和羽化锚点无痕增强。</p>
          </div>`;
      }
    } else {
      // squint 或 flip 模式舞台
      if (currentIllusionUrl) {
        const blurStyle = qrState.blurPx > 0 ? `blur(${qrState.blurPx}px) contrast(${(1 + qrState.blurPx * 0.035).toFixed(2)})` : "none";
        const flipClass = qrState.flipped ? " is-flipped" : "";
        const tagText = qrState.subMode === "squint"
          ? (qrState.blurPx >= 3 ? `眯眼显字模式 · 模糊 ${qrState.blurPx}px` : `正常视角 · 隐藏字「${qrState.squintText}」`)
          : (qrState.flipped ? "倒置 180° 隐藏视角" : "正向 0° 视角");
        stageHtml = `
          <div class="labs-illusion-inspector">
            <div class="labs-illusion-frame">
              <img src="${esc(currentIllusionUrl)}" alt="视错觉作品" class="labs-illusion-img labs-zoomable${flipClass}" style="filter:${blurStyle}" data-illusion-main data-zoom-url="${esc(currentIllusionUrl)}" data-zoom-name="${esc(qrState.subMode === "squint" ? "眯眼藏字奇画-" + qrState.squintText : "180度倒置视错觉")}">
              <span class="labs-illusion-tag" data-illusion-tag>${esc(tagText)}</span>
            </div>
            <div class="labs-illusion-controls">
              <div class="stack" style="gap:10px">
                <div class="labs-qr-slider-row">
                  <div class="row-between">
                    <strong style="font-size:13px">👁 眯眼模糊检视器（模拟眯眼 / 远看效果）</strong>
                    <span class="labs-badge" data-illusion-blur-val>${qrState.blurPx}px</span>
                  </div>
                  <input type="range" min="0" max="16" step="0.5" value="${qrState.blurPx}" data-illusion-blur>
                </div>
                <div class="row" style="flex-wrap:wrap;gap:8px">
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-illusion-flip>
                    ${qrState.flipped ? "🔄 恢复正向 0°" : "🔄 一键 180° 丝滑翻转"}
                  </button>
                  <button type="button" class="btn btn-primary labs-mini-btn" data-illusion-export-video ${qrState.recording ? "disabled" : ""}>
                    ${qrState.recording ? `🎬 录制中 ${qrState.recordProgress}%…` : "🎬 导出揭秘短视频 (MP4)"}
                  </button>
                  <a class="btn btn-ghost labs-mini-btn" href="${esc(currentIllusionUrl)}" download="${esc(qrState.subMode === "squint" ? "眯眼藏字-" + core.sanitizeName(qrState.squintText, "art") + ".png" : "倒置视错觉.png")}">⬇ 下载原图</a>
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="qr-illusion">🗑 清空</button>
                </div>
              </div>
              <div class="labs-illusion-loupe-dock" title="缩小远看是最快的视错觉检验方式">
                <div class="labs-illusion-loupe">
                  <div class="labs-illusion-loupe-box">
                    <img src="${esc(currentIllusionUrl)}" alt="远看镜" class="${flipClass}" style="filter:${blurStyle}" data-illusion-loupe>
                  </div>
                  <span>缩略远看镜</span>
                </div>
                <div class="labs-illusion-loupe">
                  <div class="labs-illusion-loupe-box is-tiny">
                    <img src="${esc(currentIllusionUrl)}" alt="极远视角" class="${flipClass}" style="filter:blur(${Math.max(1.5, qrState.blurPx * 0.4).toFixed(1)}px) contrast(1.25)" data-illusion-loupe-tiny>
                  </div>
                  <span>极远视角</span>
                </div>
              </div>
            </div>
          </div>`;
      } else {
        stageHtml = `
          <div class="labs-empty-stage">
            <span class="labs-badge" style="justify-self:center">${qrState.subMode === "squint" ? "眯眼视错觉" : "Visual Anagram"}</span>
            <h3 style="margin:6px 0 0;font-size:18px">${qrState.subMode === "squint" ? "眯眼藏字奇画舞台" : "180° 倒置双面视错觉舞台"}</h3>
            <p class="meta">${qrState.subMode === "squint"
              ? "输入 1~6 个汉字（如「暴富」「平安」「风沙」），选择雪山、竹林或街拍等伪装场景，AI 将把文字完美潜藏于光影构图中，眯眼或拉远瞬间浮现！"
              : "正看是巍峨雪山、倒过来看竟是一只沉睡巨猫！选择经典视错觉组合或自定义双面描述，一键创作社交媒体爆款奇画。"}</p>
            <p class="meta" style="color:var(--accent-2)">生成后自带「眯眼模糊滑块 + 缩略远看镜 + 一键 180° 翻转 + 6 秒揭秘短视频导出」。</p>
          </div>`;
      }
    }

    // 右侧控制面板 HTML
    let controlsHtml = "";
    if (qrState.subMode === "qr") {
      controlsHtml = `
        <!-- Slot 1: 二维码来源（必选） -->
        <div class="labs-qr-slot-card">
          <div class="labs-qr-slot-head">
            <span class="labs-qr-slot-title">🔳 1. 二维码来源（必选）</span>
            <span class="labs-badge">${qrState.qrInputMode === "text" ? "QR 编码" : "本地二维码底图"}</span>
          </div>

          <div class="labs-pill-row">
            <button type="button" class="btn btn-secondary labs-mini-btn" data-qr-src-mode="text" aria-pressed="${qrState.qrInputMode === "text"}">🔗 文本 / 网址实时生成</button>
            <button type="button" class="btn btn-secondary labs-mini-btn" data-qr-src-mode="upload" aria-pressed="${qrState.qrInputMode === "upload"}">📷 上传微信 / 收款二维码图</button>
          </div>

          ${qrState.qrInputMode === "text" ? `
            <label class="field">
              <span>二维码内容（网址、文字、微信号或名片链接）</span>
              <input class="input" type="text" value="${esc(qrState.qrText)}" placeholder="https://fengsha.studio" data-qr-text>
            </label>
          ` : `
            <div class="row" style="flex-wrap:wrap;gap:6px;align-items:center">
              <label class="btn btn-primary labs-mini-btn labs-upload-btn">
                📂 选择二维码图片
                <input type="file" accept="image/*" hidden data-qr-upload-file>
              </label>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-qr-upload-picker>🖼 从素材库选图</button>
              ${qrState.qrUploadUrl ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-qr-upload-clear>× 清除</button>` : ""}
            </div>
            <span class="meta" style="font-size:11.5px;line-height:1.4">
              ${qrState.qrUploadName ? `当前文件：${esc(qrState.qrUploadName)}` : "支持微信个人码 / 群码 / 收款码，点击下方虚线框、拖入图片或 Ctrl+V 粘贴均可导入"}
            </span>
          `}

          <div class="labs-qr-guide-box" data-qr-guide-drop style="${qrState.qrInputMode === "upload" ? "cursor:pointer" : ""}" title="${qrState.qrInputMode === "upload" ? "点击此处选择二维码图片，或将图片拖拽到这里" : ""}">
            <canvas class="labs-qr-guide-canvas" data-qr-guide-canvas></canvas>
            <div class="labs-qr-guide-meta">
              <strong style="font-size:12.5px">
                ${qrState.qrInputMode === "text"
                  ? "标准 QR 拓扑引导图"
                  : (qrState.qrUploadUrl ? "✅ 已导入二维码底图" : "等待导入二维码底图")}
              </strong>
              ${qrEncoded ? `
                <span class="labs-badge" style="justify-self:start">${qrEncoded.error ? "等待有效内容" : `V${qrEncoded.version} · ${qrEncoded.ecc} 级容错 · ${qrEncoded.size}×${qrEncoded.size}`}</span>
                <span class="meta" style="font-size:11.5px">${qrEncoded.error ? esc(qrEncoded.error) : `已编码 ${qrEncoded.byteLength} 字节`}</span>
              ` : `
                <span class="meta" style="font-size:11.5px">${qrState.qrUploadUrl ? "已裁切极简静区，可直接用于全出血艺术融合（点击可更换）" : "点此区域直接选图，或将微信/收款码图片拖放进来"}</span>
              `}
            </div>
          </div>
        </div>

        <!-- Slot 2: 样式参考图（可选双图融合） -->
        <div class="labs-qr-slot-card is-style-card" data-qr-style-drop>
          <div class="labs-qr-slot-head">
            <span class="labs-qr-slot-title">🎨 上传样式参考图（将二维码无缝融入此图）</span>
            ${qrState.qrStyleImgUrl
              ? `<button type="button" class="btn btn-ghost labs-mini-btn" style="padding:2px 8px;min-height:26px" data-qr-style-clear>× 清除样式图</button>`
              : `<span class="labs-badge">可选 · 双图融合</span>`}
          </div>

          <div class="labs-qr-style-body">
            <div class="labs-qr-style-thumb${qrState.qrStyleImgUrl ? " has-img" : ""}">
              ${qrState.qrStyleImgUrl
                ? `<img src="${esc(qrState.qrStyleImgUrl)}" alt="${esc(qrState.qrStyleImgName || "样式参考图")}" class="labs-zoomable" data-zoom-url="${esc(qrState.qrStyleImgUrl)}" data-zoom-name="${esc(qrState.qrStyleImgName || "样式参考图")}">`
                : `<span>拖入任意照片<br>或画作作为样式</span>`}
            </div>
            <div class="stack" style="gap:7px;min-width:0">
              <div class="row" style="flex-wrap:wrap;gap:6px">
                <label class="btn btn-secondary labs-mini-btn labs-upload-btn">
                  🖼 上传样式参考图
                  <input type="file" accept="image/*" hidden data-qr-style-file>
                </label>
                ${core.state.sourceUrl ? `
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-qr-style-pick-url="${esc(core.state.sourceUrl)}" data-qr-style-pick-name="${esc(core.state.sourceName || "顶部源图")}" data-qr-style-pick-id="${esc(core.state.sourceAssetId || "")}">
                    ↙ 用顶部源图
                  </button>` : ""}
              </div>
              <span class="meta" style="font-size:11.5px;line-height:1.4">
                ${qrState.qrStyleImgUrl
                  ? `已绑定样式图「${esc(qrState.qrStyleImgName || "参考样式")}」— 生成时将自动双图融合！`
                  : "上传人像、宠物、品牌海报或风景照，AI 会把二维码结构无缝织进这张图的画风与构图里！"}
              </span>
            </div>
          </div>

          ${userAssets.length ? `
            <div class="labs-asset-strip">
              <span class="meta" style="font-size:11px">素材库快选：</span>
              ${userAssets.map(a => `
                <button type="button" class="labs-asset-chip${qrState.qrStyleImgUrl === a.url ? " is-active" : ""}" data-qr-style-pick-url="${esc(a.url)}" data-qr-style-pick-name="${esc(a.name)}" data-qr-style-pick-id="${esc(a.id)}" title="${esc(a.name)}">
                  <img src="${esc(a.url)}" alt="">
                  <span>${esc(a.name)}</span>
                </button>
              `).join("")}
            </div>
          ` : ""}
        </div>

        <!-- 16 款高定艺术风格 + 自定义 -->
        <div class="stack" style="gap:6px">
          <div class="row-between">
            <span style="font-size:13px;color:var(--muted)">16 款高定艺术风格 & 自由自定义</span>
            <span class="meta" style="font-size:11.5px">${esc((QR_THEMES.find(t => t.id === qrState.qrTheme) || QR_THEMES[0]).name)}</span>
          </div>
          <div class="labs-qr-theme-grid">
            ${QR_THEMES.map(t => `<button type="button" class="btn btn-secondary" data-qr-theme="${t.id}" aria-pressed="${qrState.qrTheme === t.id}">${esc(t.name)}</button>`).join("")}
          </div>
        </div>

        <!-- 画面场景描述 + 内置 AI 提示词优化 -->
        <div class="stack" style="gap:6px">
          <div class="labs-qr-prompt-head">
            <span style="font-size:13px;color:var(--muted)">自定义画面场景描述（可选）</span>
            <button type="button" class="labs-qr-polish-btn" data-qr-polish-prompt ${qrState.qrPolishing || qrState.busy ? "disabled" : ""}>
              ${qrState.qrPolishing ? "⏳ AI 优化中…" : "✨ AI 优化提示词"}
            </button>
          </div>
          <textarea class="textarea" rows="3" data-qr-custom-prompt placeholder="例如：把二维码藏进一条穿行在翠绿竹林与涟漪水面的金色锦鲤画卷中，四周花枝与亭影自然延伸到画幅边缘…">${esc(qrState.qrCustomPrompt)}</textarea>
          ${qrState.qrPolishTip ? `<span class="meta" style="font-size:11.5px;color:var(--accent-2)">💡 ${esc(qrState.qrPolishTip)}</span>` : ""}
        </div>

        <!-- 易扫度 × 艺术隐形融合强度 -->
        <div class="stack" style="gap:6px">
          <span style="font-size:13px;color:var(--muted)">易扫度 × 艺术隐形融合强度</span>
          <div class="labs-pill-row">
            ${QR_STRENGTHS.map(s => `<button type="button" class="btn btn-secondary labs-mini-btn" data-qr-strength="${s.id}" aria-pressed="${qrState.qrStrength === s.id}">${esc(s.name)}</button>`).join("")}
          </div>
          <span class="meta" style="font-size:12px">${esc((QR_STRENGTHS.find(s => s.id === qrState.qrStrength) || QR_STRENGTHS[0]).hint)}</span>
        </div>
      `;
    } else if (qrState.subMode === "squint") {
      controlsHtml = `
        <label class="field">
          <span>隐藏大字内容（支持 1–8 个汉字 / 英文 / 数字）</span>
          <input class="input" type="text" value="${esc(qrState.squintText)}" maxlength="8" placeholder="例如：暴富 / 平安 / 爱你 / LUCKY" data-squint-text>
        </label>

        <div class="labs-pill-row">
          ${SQUINT_QUICK_WORDS.map(w => `<button type="button" class="btn btn-ghost labs-mini-btn" data-squint-quick="${esc(w)}">${esc(w)}</button>`).join("")}
        </div>

        <div class="stack" style="gap:6px">
          <span style="font-size:13px;color:var(--muted)">隐藏字排版结构</span>
          <div class="labs-pill-row">
            ${SQUINT_LAYOUTS.map(l => `<button type="button" class="btn btn-secondary" data-squint-layout="${l.id}" aria-pressed="${qrState.squintLayout === l.id}">${esc(l.name)}</button>`).join("")}
          </div>
        </div>

        <div class="labs-qr-guide-box">
          <canvas class="labs-qr-guide-canvas" data-squint-guide-canvas></canvas>
          <div class="labs-qr-guide-meta">
            <strong style="font-size:13px">实时黑白字形引导图</strong>
            <span class="meta" style="font-size:12px">AI 将把黑色笔画区化为自然阴影/暗体块，白色背景区化为云海/高光，实现眯眼即现的神奇错觉。</span>
          </div>
        </div>

        <div class="stack" style="gap:6px">
          <div class="row-between">
            <span style="font-size:13px;color:var(--muted)">视觉伪装场景预设（10 款 + 自由定制）</span>
            <span class="meta" style="font-size:11.5px">${esc((SQUINT_SCENES.find(s => s.id === qrState.squintScene) || SQUINT_SCENES[0]).name)}</span>
          </div>
          <div class="labs-qr-theme-grid">
            ${SQUINT_SCENES.map(sc => `<button type="button" class="btn btn-secondary" data-squint-scene="${sc.id}" aria-pressed="${qrState.squintScene === sc.id}">${esc(sc.name)}</button>`).join("")}
          </div>
        </div>

        <div class="stack" style="gap:6px">
          <div class="labs-qr-prompt-head">
            <span style="font-size:13px;color:var(--muted)">自定义场景与艺术画风（自由输入任意脑洞）</span>
            <button type="button" class="labs-qr-polish-btn" data-squint-polish ${qrState.squintPolishing || qrState.busy ? "disabled" : ""}>
              ${qrState.squintPolishing ? "⏳ AI 优化中…" : "✨ AI 优化提示词"}
            </button>
          </div>
          <textarea class="textarea" rows="3" data-squint-custom-prompt placeholder="例如：一群橘猫与黑猫蜷缩在阳光洒满的米白地毯上，俯拍温馨胶片风；或：莫奈油画睡莲池塘，深绿荷叶与粉白花影构成隐藏文字…">${esc(qrState.squintCustomPrompt)}</textarea>
          ${qrState.squintPolishTip ? `<span class="meta" style="font-size:11.5px;color:var(--accent-2)">💡 ${esc(qrState.squintPolishTip)}</span>` : ""}
        </div>
      `;
    } else {
      controlsHtml = `
        <div class="stack" style="gap:6px">
          <div class="row-between">
            <span style="font-size:13px;color:var(--muted)">8 组经典 180° 双面视错觉灵感</span>
            <button type="button" class="btn btn-ghost labs-mini-btn" data-flip-random>🎲 随机灵感</button>
          </div>
          <div class="labs-qr-theme-grid">
            ${FLIP_PRESETS.map(p => `<button type="button" class="btn btn-secondary" data-flip-preset="${p.id}" aria-pressed="${qrState.flipPreset === p.id}">${esc(p.label)}</button>`).join("")}
          </div>
        </div>

        <div class="stack" style="gap:6px">
          <span style="font-size:13px;color:var(--muted)">统一艺术画风</span>
          <div class="labs-pill-row">
            ${FLIP_STYLES.map(s => `<button type="button" class="btn btn-secondary labs-mini-btn" data-flip-style="${s.id}" aria-pressed="${qrState.flipStyle === s.id}">${esc(s.name)}</button>`).join("")}
          </div>
          <input class="input" type="text" value="${esc(qrState.flipCustomStyle)}" placeholder="可选：输入任意自定义画风（如 浮世绘版画 / 宫崎骏水彩 / 敦煌壁画金箔风）" data-flip-custom-style>
        </div>

        <div class="labs-qr-prompt-head">
          <span style="font-size:13px;color:var(--muted)">正反双面画面描述（支持任意自定义脑洞）</span>
          <button type="button" class="labs-qr-polish-btn" data-flip-polish ${qrState.flipPolishing || qrState.busy ? "disabled" : ""}>
            ${qrState.flipPolishing ? "⏳ AI 优化中…" : "✨ AI 优化双面构图"}
          </button>
        </div>

        <label class="field">
          <span>🔼 正向（0°）看到的画面描述</span>
          <textarea class="textarea" rows="3" data-flip-up placeholder="描述正常正着看时的主体与氛围（如：一只傲娇白猫坐在月亮船上）">${esc(qrState.flipUpPrompt)}</textarea>
        </label>

        <label class="field">
          <span>🔽 倒置（180°）看到的隐藏画面描述</span>
          <textarea class="textarea" rows="3" data-flip-down placeholder="描述把图片上下倒过来后显现的另一重奇观（如：一位戴皇冠的神秘女巫侧影）">${esc(qrState.flipDownPrompt)}</textarea>
        </label>
        ${qrState.flipPolishTip ? `<span class="meta" style="font-size:11.5px;color:var(--accent-2)">💡 ${esc(qrState.flipPolishTip)}</span>` : ""}
      `;
    }

    const runningBadge = qrRunningList.length ? `（后台 ${qrRunningList.length} 项进行中 · 可继续并行）` : "";
    const genBtnLabel = qrState.subMode === "qr"
      ? (qrState.qrStyleImgUrl ? `✨ 双图融合生成隐形艺术二维码${costHint}${runningBadge}` : `✨ 生成满画幅艺术隐形二维码${costHint}${runningBadge}`)
      : (qrState.subMode === "squint" ? `✨ 生成眯眼藏字奇画${costHint}${runningBadge}` : `✨ 生成 180° 倒置双面奇画${costHint}${runningBadge}`);

    const canSubmit = !qrEncoded?.error && !(qrState.subMode === "qr" && qrState.qrInputMode === "upload" && !qrState.qrUploadUrl);

    host.innerHTML = `
      <section class="card labs-workspace stack" style="gap:16px">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2>隐形艺术二维码 & 眯眼视错觉工坊</h2>
            <p class="meta">支持「二维码 + 样式参考图」双图无痕融合、16 款艺术风格与 AI 提示词优化；全异步并发队列，无需等待即可连续创作多张！</p>
          </div>
          ${core.renderModelSelectHtml()}
        </div>

        <div class="labs-qr-mode-bar" role="tablist">
          <button type="button" class="labs-qr-mode-btn" data-qr-submode="qr" aria-pressed="${qrState.subMode === "qr"}">🔳 艺术隐形二维码</button>
          <button type="button" class="labs-qr-mode-btn" data-qr-submode="squint" aria-pressed="${qrState.subMode === "squint"}">👁 眯眼藏字奇画</button>
          <button type="button" class="labs-qr-mode-btn" data-qr-submode="flip" aria-pressed="${qrState.subMode === "flip"}">🔄 180° 倒置双面错觉</button>
        </div>

        ${core.asyncTasks.renderBar("qr-illusion")}
        ${qrState.status ? `<p class="meta labs-banner-note">${esc(qrState.status)}</p>` : ""}

        <div class="labs-split-layout">
          <div class="labs-canvas-stage">${stageHtml}</div>
          <aside class="stack labs-side-panel">
            ${controlsHtml}
            <div class="stack labs-export-group">
              <button type="button" class="btn btn-primary" data-qr-generate ${canSubmit ? "" : "disabled"}>${esc(genBtnLabel)}</button>
            </div>
          </aside>
        </div>
      </section>
    `;

    core.bindModelSelect(host);
    core.bindZoomTriggers(host);
    core.asyncTasks.bindBar(host, "qr-illusion", item => {
      const m = item.meta?.subMode || qrState.subMode;
      qrState.subMode = m;
      if (m === "qr") {
        qrState.qrResultUrl = item.url;
        qrResultImg = null;
        qrResultImgUrl = "";
      } else if (m === "squint") {
        qrState.squintResultUrl = item.url;
      } else {
        qrState.flipResultUrl = item.url;
      }
      qrState.blurPx = 0;
      qrState.flipped = false;
      core.renderStage();
    });

    // 绘制实时引导画布
    if (qrState.subMode === "qr") {
      const guideEl = host.querySelector("[data-qr-guide-canvas]");
      if (guideEl) {
        if (qrState.qrInputMode === "text") {
          renderQRMatrixToCanvas(guideEl, getEncodedQR(), 224, QR_GUIDE_QUIET);
        } else if (qrUploadedImg) {
          drawUploadedQRToGuideCanvas(guideEl, qrUploadedImg, 224);
        } else if (qrState.qrUploadUrl) {
          core.loadImg(qrState.qrUploadUrl).then(img => {
            if (myToken !== qrRenderToken) return;
            qrUploadedImg = img;
            drawUploadedQRToGuideCanvas(guideEl, img, 224);
          }).catch(() => {});
        } else {
          guideEl.width = 224;
          guideEl.height = 224;
          const ctx = guideEl.getContext("2d");
          ctx.fillStyle = "#0e171c";
          ctx.fillRect(0, 0, 224, 224);
          ctx.strokeStyle = "rgba(108, 232, 198, 0.45)";
          ctx.setLineDash([8, 6]);
          ctx.lineWidth = 3;
          ctx.strokeRect(12, 12, 200, 200);
          ctx.setLineDash([]);
          ctx.fillStyle = "#d8f2a2";
          ctx.font = '700 34px "Segoe UI Emoji", "Microsoft YaHei", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("📷", 112, 84);
          ctx.fillStyle = "#9decd6";
          ctx.font = '600 18px "Microsoft YaHei", sans-serif';
          ctx.fillText("点击或拖入", 112, 134);
          ctx.fillText("二维码图片", 112, 160);
        }
      }

      // 绘制合成艺术二维码预览画布
      const compCanvas = host.querySelector("[data-qr-composite]");
      if (compCanvas && qrState.qrResultUrl) {
        const paintComposite = () => {
          if (myToken !== qrRenderToken || !qrResultImg) return;
          drawQRCompositeCanvas(compCanvas, qrResultImg, qrState.qrReinforce);
        };
        if (qrResultImg && qrResultImgUrl === qrState.qrResultUrl) {
          paintComposite();
        } else {
          core.loadImg(qrState.qrResultUrl).then(img => {
            if (myToken !== qrRenderToken) return;
            qrResultImg = img;
            qrResultImgUrl = qrState.qrResultUrl;
            paintComposite();
          }).catch(() => {});
        }
        compCanvas.addEventListener("click", () => {
          try {
            core.openLightbox(compCanvas.toDataURL("image/png"), "隐形艺术二维码");
          } catch {
            core.openLightbox(qrState.qrResultUrl, "隐形艺术二维码");
          }
        });
      }
    } else if (qrState.subMode === "squint") {
      const sqCanvas = host.querySelector("[data-squint-guide-canvas]");
      if (sqCanvas) drawSquintGuideCanvas(sqCanvas, qrState.squintText, qrState.squintLayout, 224);
    }

    // 绑定子模式切换（永不被后台生图阻塞）
    host.querySelectorAll("[data-qr-submode]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (qrState.recording) return;
        qrState.subMode = btn.dataset.qrSubmode || "qr";
        qrState.blurPx = 0;
        qrState.flipped = false;
        core.persistLabsState();
        core.renderStage();
      });
    });

    // Mode A Slot 1 事件绑定
    host.querySelectorAll("[data-qr-src-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.qrInputMode = btn.dataset.qrSrcMode || "text";
        qrState.qrVerifyState = null;
        core.renderStage();
      });
    });

    const textInput = host.querySelector("[data-qr-text]");
    if (textInput) {
      textInput.addEventListener("input", e => {
        qrState.qrText = e.target.value;
        qrEncodedCache = null;
        const guideEl = host.querySelector("[data-qr-guide-canvas]");
        const enc = getEncodedQR();
        if (guideEl) renderQRMatrixToCanvas(guideEl, enc, 224, QR_GUIDE_QUIET);
        const badge = host.querySelector(".labs-qr-guide-meta .labs-badge");
        if (badge) badge.textContent = enc.error ? "等待有效内容" : `V${enc.version} · ${enc.ecc} 级容错 · ${enc.size}×${enc.size}`;
        const meta = host.querySelector(".labs-qr-guide-meta .meta");
        if (meta) meta.textContent = enc.error || `已编码 ${enc.byteLength} 字节`;
        const submit = host.querySelector("[data-qr-generate]");
        if (submit) submit.disabled = Boolean(enc.error);
        clearQRVerification(host);
        const compCanvas = host.querySelector("[data-qr-composite]");
        if (compCanvas && qrResultImg && qrState.qrReinforce > 0) {
          drawQRCompositeCanvas(compCanvas, qrResultImg, qrState.qrReinforce);
        }
      });
      textInput.addEventListener("change", () => core.persistLabsState());
    }

    const loadUploadedQRFile = async (file) => {
      if (!file || !String(file.type || "").startsWith("image/")) return;
      if (qrState.qrUploadUrl && qrState.qrUploadUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(qrState.qrUploadUrl); } catch {}
      }
      const blobUrl = URL.createObjectURL(file);
      qrUploadedImg = null;
      qrState.qrUploadUrl = blobUrl;
      qrState.qrUploadName = file.name || "已上传二维码.png";
      qrState.qrUploadAssetId = "";
      qrState.qrInputMode = "upload";
      qrState.status = `✅ 已导入二维码图片「${qrState.qrUploadName}」，可直接生成全出血隐形艺术二维码！`;
      try {
        const image = await core.loadImg(blobUrl);
        if (qrState.qrUploadUrl !== blobUrl) return;
        qrUploadedImg = image;
      } catch {
        if (qrState.qrUploadUrl !== blobUrl) return;
        qrUploadedImg = null;
      }
      if (core.state.activeLab === "qr-illusion") core.renderStage();
      try {
        const uploadedId = await core.ensureImageUploadedToAsset(blobUrl, qrState.qrUploadName, "");
        if (uploadedId && qrState.qrUploadUrl === blobUrl) {
          qrState.qrUploadAssetId = uploadedId;
          qrState.qrUploadUrl = `/api/assets/${uploadedId}`;
          try { URL.revokeObjectURL(blobUrl); } catch {}
          core.persistLabsState();
        }
      } catch {}
    };

    host.querySelector("[data-qr-upload-file]")?.addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (f) loadUploadedQRFile(f);
      e.target.value = "";
    });

    host.querySelector("[data-qr-upload-picker]")?.addEventListener("click", () => {
      core.openAssetPickerModal({
        title: "选择二维码图片",
        onPick: async item => {
          if (!item?.url) return;
          qrUploadedImg = null;
          qrState.qrUploadUrl = item.url;
          qrState.qrUploadName = item.name || "素材库二维码";
          qrState.qrUploadAssetId = item.assetId || "";
          qrState.qrInputMode = "upload";
          qrState.status = `✅ 已从素材库导入二维码「${qrState.qrUploadName}」！`;
          const image = await core.loadImg(item.url).catch(() => null);
          if (qrState.qrUploadUrl !== item.url) return;
          qrUploadedImg = image;
          core.persistLabsState();
          core.renderStage();
        }
      });
    });

    host.querySelector("[data-qr-upload-clear]")?.addEventListener("click", () => {
      if (qrState.qrUploadUrl && qrState.qrUploadUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(qrState.qrUploadUrl); } catch {}
      }
      qrState.qrUploadUrl = "";
      qrState.qrUploadName = "";
      qrState.qrUploadAssetId = "";
      qrUploadedImg = null;
      qrState.status = "已清除导入的二维码底图。";
      core.persistLabsState();
      core.renderStage();
    });

    const dropBox = host.querySelector("[data-qr-guide-drop]");
    if (dropBox) {
      dropBox.addEventListener("click", () => {
        if (qrState.qrInputMode === "upload") {
          host.querySelector("[data-qr-upload-file]")?.click();
        }
      });
      dropBox.addEventListener("dragover", e => { e.preventDefault(); dropBox.classList.add("is-drop-hover"); });
      dropBox.addEventListener("dragleave", () => dropBox.classList.remove("is-drop-hover"));
      dropBox.addEventListener("drop", e => {
        e.preventDefault();
        dropBox.classList.remove("is-drop-hover");
        const f = e.dataTransfer?.files?.[0];
        if (f && String(f.type || "").startsWith("image/")) loadUploadedQRFile(f);
      });
    }

    // Mode A Slot 2: 样式参考图绑定（本地文件上传 / 拖拽 / 资产库快选 / 清除）
    const loadStyleRefFile = async (file) => {
      if (!file || !String(file.type || "").startsWith("image/")) return;
      if (qrState.qrStyleImgUrl && qrState.qrStyleImgUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(qrState.qrStyleImgUrl); } catch {}
      }
      const blobUrl = URL.createObjectURL(file);
      qrState.qrStyleImgUrl = blobUrl;
      qrState.qrStyleImgName = file.name || "样式参考图.png";
      qrState.qrStyleImgAssetId = "";
      qrState.status = `🎨 已加载样式参考图「${qrState.qrStyleImgName}」，生成时将把二维码无缝融入此图！`;
      core.renderStage();
      // 后台静默转为资产 URL，便于持久化保存
      try {
        const uploadedId = await core.ensureImageUploadedToAsset(blobUrl, qrState.qrStyleImgName, "");
        if (uploadedId && qrState.qrStyleImgUrl === blobUrl) {
          qrState.qrStyleImgAssetId = uploadedId;
          qrState.qrStyleImgUrl = `/api/assets/${uploadedId}`;
          try { URL.revokeObjectURL(blobUrl); } catch {}
          core.persistLabsState();
        }
      } catch {}
    };

    host.querySelector("[data-qr-style-file]")?.addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (f) loadStyleRefFile(f);
    });

    const styleDropCard = host.querySelector("[data-qr-style-drop]");
    if (styleDropCard) {
      styleDropCard.addEventListener("dragover", e => { e.preventDefault(); styleDropCard.classList.add("is-drop-hover"); });
      styleDropCard.addEventListener("dragleave", e => {
        if (!styleDropCard.contains(e.relatedTarget)) styleDropCard.classList.remove("is-drop-hover");
      });
      styleDropCard.addEventListener("drop", e => {
        e.preventDefault();
        styleDropCard.classList.remove("is-drop-hover");
        const f = e.dataTransfer?.files?.[0];
        if (f && String(f.type || "").startsWith("image/")) {
          loadStyleRefFile(f);
          return;
        }
        const draggedUrl = e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "";
        if (draggedUrl && (draggedUrl.startsWith("/api/assets/") || draggedUrl.startsWith("/frontend/") || draggedUrl.startsWith("data:image/"))) {
          const m = draggedUrl.match(/\/api\/assets\/([a-f0-9]{32})/);
          qrState.qrStyleImgUrl = draggedUrl;
          qrState.qrStyleImgName = "拖入样式参考图";
          qrState.qrStyleImgAssetId = m ? m[1] : "";
          qrState.status = "🎨 已绑定拖入的样式参考图，生成时将自动双图融合！";
          core.persistLabsState();
          core.renderStage();
        }
      });
    }

    host.querySelectorAll("[data-qr-style-pick-url]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.qrStyleImgUrl = btn.dataset.qrStylePickUrl || "";
        qrState.qrStyleImgName = btn.dataset.qrStylePickName || "样式参考图";
        qrState.qrStyleImgAssetId = btn.dataset.qrStylePickId || "";
        qrState.status = `🎨 已选用「${qrState.qrStyleImgName}」作为二维码样式参考图！`;
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelector("[data-qr-style-clear]")?.addEventListener("click", () => {
      if (qrState.qrStyleImgUrl && qrState.qrStyleImgUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(qrState.qrStyleImgUrl); } catch {}
      }
      qrState.qrStyleImgUrl = "";
      qrState.qrStyleImgName = "";
      qrState.qrStyleImgAssetId = "";
      qrState.status = "已清除样式参考图，将按所选艺术风格与描述生成。";
      core.persistLabsState();
      core.renderStage();
    });

    // 16 款风格 & 自定义
    host.querySelectorAll("[data-qr-theme]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.qrTheme = btn.dataset.qrTheme;
        core.persistLabsState();
        core.renderStage();
      });
    });

    // 自定义场景描述 + AI 提示词优化
    host.querySelector("[data-qr-custom-prompt]")?.addEventListener("input", e => {
      qrState.qrCustomPrompt = e.target.value;
    });
    host.querySelector("[data-qr-custom-prompt]")?.addEventListener("change", () => core.persistLabsState());
    host.querySelector("[data-qr-polish-prompt]")?.addEventListener("click", handleQRPolishPrompt);

    host.querySelectorAll("[data-qr-strength]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.qrStrength = btn.dataset.qrStrength;
        core.persistLabsState();
        core.renderStage();
      });
    });

    // 定位锚点柔和强化滑块（零闪烁实时重绘合成画布）
    host.querySelector("[data-qr-reinforce]")?.addEventListener("input", e => {
      clearQRVerification(host);
      qrState.qrReinforce = Number(e.target.value || 0);
      const valEl = host.querySelector("[data-qr-reinforce-val]");
      if (valEl) valEl.textContent = `${qrState.qrReinforce}%`;
      const compCanvas = host.querySelector("[data-qr-composite]");
      if (compCanvas && qrResultImg) {
        drawQRCompositeCanvas(compCanvas, qrResultImg, qrState.qrReinforce);
      }
    });
    host.querySelector("[data-qr-reinforce]")?.addEventListener("change", () => core.persistLabsState());

    // 实时检测能否扫码
    host.querySelector("[data-qr-verify]")?.addEventListener("click", async () => {
      if (qrState.qrVerifying) return;
      const compCanvas = host.querySelector("[data-qr-composite]");
      if (!compCanvas || !qrResultImg) return;
      qrState.qrVerifying = true;
      const btn = host.querySelector("[data-qr-verify]");
      if (btn) { btn.disabled = true; btn.textContent = "正在检测扫码…"; }
      try {
        drawQRCompositeCanvas(compCanvas, qrResultImg, qrState.qrReinforce);
        const version = qrVerificationVersion;
        const checked = await verifyArtQRScannability(compCanvas, qrState.qrInputMode, qrState.qrText.trim(), qrUploadedImg);
        if (version === qrVerificationVersion && myToken === qrRenderToken) qrState.qrVerifyState = checked;
      } finally {
        qrState.qrVerifying = false;
        if (core.state.activeLab === "qr-illusion") core.renderStage();
      }
    });

    // 下载合成后的可扫艺术二维码
    host.querySelector("[data-qr-download]")?.addEventListener("click", () => {
      const compCanvas = host.querySelector("[data-qr-composite]");
      if (compCanvas && qrResultImg) {
        try {
          drawQRCompositeCanvas(compCanvas, qrResultImg, qrState.qrReinforce);
          const dataUrl = compCanvas.toDataURL("image/png");
          core.downloadDataUrl(dataUrl, `隐形艺术二维码-${core.sanitizeName(qrState.qrTheme, "art")}.png`);
          return;
        } catch {}
      }
      if (qrState.qrResultUrl) {
        core.downloadDataUrl(qrState.qrResultUrl, `隐形艺术二维码-${core.sanitizeName(qrState.qrTheme, "art")}.png`);
      }
    });

    // Mode B: Squint 事件绑定
    const sqInput = host.querySelector("[data-squint-text]");
    if (sqInput) {
      sqInput.addEventListener("input", e => {
        qrState.squintText = e.target.value.slice(0, 8);
        const c = host.querySelector("[data-squint-guide-canvas]");
        if (c) drawSquintGuideCanvas(c, qrState.squintText, qrState.squintLayout, 224);
      });
      sqInput.addEventListener("change", () => core.persistLabsState());
    }
    host.querySelectorAll("[data-squint-quick]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.squintText = btn.dataset.squintQuick || "暴富";
        core.persistLabsState();
        core.renderStage();
      });
    });
    host.querySelectorAll("[data-squint-layout]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.squintLayout = btn.dataset.squintLayout || "horizontal";
        core.persistLabsState();
        core.renderStage();
      });
    });
    host.querySelectorAll("[data-squint-scene]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.squintScene = btn.dataset.squintScene || "snow-peaks";
        core.persistLabsState();
        core.renderStage();
      });
    });
    host.querySelector("[data-squint-custom-prompt]")?.addEventListener("input", e => {
      qrState.squintCustomPrompt = e.target.value;
    });
    host.querySelector("[data-squint-custom-prompt]")?.addEventListener("change", () => core.persistLabsState());
    host.querySelector("[data-squint-polish]")?.addEventListener("click", handleSquintPolishPrompt);

    // Mode C: Flip 事件绑定
    host.querySelectorAll("[data-flip-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const found = FLIP_PRESETS.find(p => p.id === btn.dataset.flipPreset);
        if (!found) return;
        qrState.flipPreset = found.id;
        qrState.flipUpPrompt = found.up;
        qrState.flipDownPrompt = found.down;
        core.persistLabsState();
        core.renderStage();
      });
    });
    host.querySelector("[data-flip-random]")?.addEventListener("click", () => {
      const others = FLIP_PRESETS.filter(p => p.id !== qrState.flipPreset);
      const pick = others[Math.floor(Math.random() * others.length)] || FLIP_PRESETS[0];
      qrState.flipPreset = pick.id;
      qrState.flipUpPrompt = pick.up;
      qrState.flipDownPrompt = pick.down;
      qrState.status = `🎲 已随机切换双面灵感：「${pick.label}」，你也可以自由修改或点 AI 优化！`;
      core.persistLabsState();
      core.renderStage();
    });
    host.querySelectorAll("[data-flip-style]").forEach(btn => {
      btn.addEventListener("click", () => {
        qrState.flipStyle = btn.dataset.flipStyle || "oil-fantasy";
        core.persistLabsState();
        core.renderStage();
      });
    });
    host.querySelector("[data-flip-custom-style]")?.addEventListener("input", e => {
      qrState.flipCustomStyle = e.target.value;
    });
    host.querySelector("[data-flip-custom-style]")?.addEventListener("change", () => core.persistLabsState());
    host.querySelector("[data-flip-polish]")?.addEventListener("click", handleFlipPolishPrompt);
    host.querySelector("[data-flip-up]")?.addEventListener("input", e => {
      qrState.flipUpPrompt = e.target.value;
    });
    host.querySelector("[data-flip-up]")?.addEventListener("change", () => core.persistLabsState());
    host.querySelector("[data-flip-down]")?.addEventListener("input", e => {
      qrState.flipDownPrompt = e.target.value;
    });
    host.querySelector("[data-flip-down]")?.addEventListener("change", () => core.persistLabsState());

    // 视错觉检视器实时交互（零 DOM 重建，丝滑响应）
    const applyIllusionInspectorVisuals = () => {
      const mainImg = host.querySelector("[data-illusion-main]");
      const loupeImg = host.querySelector("[data-illusion-loupe]");
      const tinyImg = host.querySelector("[data-illusion-loupe-tiny]");
      const tagEl = host.querySelector("[data-illusion-tag]");
      const blurValEl = host.querySelector("[data-illusion-blur-val]");
      const flipBtn = host.querySelector("[data-illusion-flip]");

      const fStr = qrState.blurPx > 0
        ? `blur(${qrState.blurPx}px) contrast(${(1 + qrState.blurPx * 0.035).toFixed(2)})`
        : "none";
      if (mainImg) {
        mainImg.style.filter = fStr;
        mainImg.classList.toggle("is-flipped", qrState.flipped);
      }
      if (loupeImg) {
        loupeImg.style.filter = fStr;
        loupeImg.classList.toggle("is-flipped", qrState.flipped);
      }
      if (tinyImg) {
        tinyImg.style.filter = `blur(${Math.max(1.5, qrState.blurPx * 0.4).toFixed(1)}px) contrast(1.25)`;
        tinyImg.classList.toggle("is-flipped", qrState.flipped);
      }
      if (blurValEl) blurValEl.textContent = `${qrState.blurPx}px`;
      if (flipBtn) flipBtn.textContent = qrState.flipped ? "🔄 恢复正向 0°" : "🔄 一键 180° 丝滑翻转";
      if (tagEl) {
        tagEl.textContent = qrState.subMode === "squint"
          ? (qrState.blurPx >= 3 ? `眯眼显字模式 · 模糊 ${qrState.blurPx}px` : `正常视角 · 隐藏字「${qrState.squintText}」`)
          : (qrState.flipped ? "倒置 180° 隐藏视角" : "正向 0° 视角");
      }
    };

    host.querySelector("[data-illusion-blur]")?.addEventListener("input", e => {
      qrState.blurPx = Number(e.target.value || 0);
      applyIllusionInspectorVisuals();
    });
    host.querySelector("[data-illusion-flip]")?.addEventListener("click", () => {
      qrState.flipped = !qrState.flipped;
      applyIllusionInspectorVisuals();
    });
    host.querySelector("[data-illusion-export-video]")?.addEventListener("click", () => {
      exportIllusionRevealVideo(host);
    });

    // 生成主按钮
    host.querySelector("[data-qr-generate]")?.addEventListener("click", handleQRGenerate);
  }

  /* ========================================================================
     3. 模块 2：万物爆炸拆解 / X 光图鉴 (explode-view)
     ======================================================================== */
  const EXPLODE_STYLES = [
    {
      id: "food-recipe",
      name: "美食悬浮拆解食谱",
      short: "美食悬浮食谱",
      desc: "标明食材层次、克数与风味步骤的高级垂涎静物海报",
      prompt: "高级美食杂志级竖向悬浮爆炸拆解食谱海报（Floating Exploded Food Photography）。所有食材按从上到下的立体顺序在空气中悬浮错落分层，酱汁拉丝与香料微粒凝固在半空，背景为温润高级暖灰/深炭色棚拍质感，柔和电影侧光凸显色泽与新鲜肌理，旁边配以精致细腻的极简引线与中文食材层级/克数标注排版。"
    },
    {
      id: "industrial",
      name: "工业机械爆炸图",
      short: "工业机械棚拍",
      desc: "棚拍黑曜石底 + 精密引线标注，苹果发布会级工业美学",
      prompt: "顶级工业设计博物馆与科技新品发布会级别的三维悬浮爆炸拆解图（Exploded Isometric View）。深邃黑曜石哑光棚拍背景，每一个外壳、镜组、芯片、螺丝与结构件沿中轴线精准悬空分离，金属拉丝、阳极氧化与光学玻璃折射逼真极致，配以细腻锐利的银白色工程引线与干净精致的中文部件参数标注。"
    },
    {
      id: "xray",
      name: "科幻 X 光透明剖面",
      short: "科幻 X 光剖面",
      desc: "半透明外壳 + 霓虹荧光内部结构，赛博蓝青冷光透视",
      prompt: "未来科幻级半透明 X 光透视剖面与微爆炸结构图鉴（Futuristic Translucent X-Ray Cutaway）。外部轮廓呈现水晶般半透明磨砂玻璃质感，内部核心机械、管路与骨架散发霓虹青绿与荧光蓝冷光（Bioluminescent Cyan & Lime Glow），深黑暗室背景，科技感精细数据标尺与引线标注，8K 电影级 Octane 渲染。"
    },
    {
      id: "davinci",
      name: "达芬奇博物手稿",
      short: "达芬奇博物手稿",
      desc: "复古羊皮纸 + 钢笔精细解剖线稿，文艺复兴百科全书质感",
      prompt: "文艺复兴达芬奇手稿与古典博物学百科全书风格的精细解剖爆炸拆解图鉴（Leonardo da Vinci Botanical & Anatomical Codex）。温润做旧复古羊皮纸底纹，褐色铁胆墨水钢笔精密交叉排线与淡彩水彩渲染，主体被优雅拆分展示内部层次与细节特写，配以古典测量标尺、细引线与优雅典雅的中文图鉴注释。"
    },
    {
      id: "architect",
      name: "建筑空间轴测剖面",
      short: "建筑轴测剖面",
      desc: "等距剖切透视 + 空间功能分层，建筑画册典藏质感",
      prompt: "顶级建筑设计事务所作品集级别的等距轴测爆炸剖面图（Architectural Isometric Exploded Axonometric Diagram）。清晰展示外壳屋顶、承重结构、内部空间与动线层级垂直悬浮分离，干净高级美术馆中性底色，精准自然日光投影与细腻材质表现，配以极简专业建筑引线与空间功能标注。"
    },
    {
      id: "blindbox-mold",
      name: "潮流盲盒/手办开模拆解",
      short: "潮玩手办开模",
      desc: "哑光 PVC 分件卡榫 + 磁吸配件 + 包装底座全拆解棚拍",
      prompt: "高端潮玩设计师品牌与泡泡玛特级别的手办/盲盒开模分件爆炸拆解棚拍图鉴（Designer Vinyl Toy Exploded Parts Breakdown）。精致柔和高级工作室浅灰/暖米棚拍底色，主体角色或潮玩按头部、发饰、表情替换件、磁吸配件、服饰主体、透明特效件与印字圆盘底座沿中轴线悬空精准分离，露出细腻卡榫与哑光 PVC/珠光漆材质质感，配以潮玩收藏卡风格极简细引线与中文部件标注。"
    },
    {
      id: "ootd-fashion",
      name: "时尚穿搭 OOTD 单品拆解",
      short: "OOTD 穿搭拆解",
      desc: "杂志级全身穿搭悬浮平铺拆解，鞋包配饰面料一览无余",
      prompt: "VOGUE / POPEYE 杂志级高定时尚穿搭 OOTD 悬浮单品拆解图鉴（Editorial Fashion OOTD Exploded Flat-Lay & Floating Breakdown）。干净高级画廊米白/冷灰棚拍背景，将整体造型的外套、内搭、下装、鞋履、包袋、墨镜与首饰等核心单品立体悬浮有序展开，精细呈现羊毛、丹宁、真皮、丝绸与金属五金的真实面料纹理与褶皱光影，配以高级时尚杂志极简引线、品牌感中文单品名称与材质规格排版。"
    },
    {
      id: "patent-blueprint",
      name: "复古专利工程蓝图",
      short: "复古专利蓝图",
      desc: "普鲁士蓝晒图底纹 + 纯白精密等距剖面制图与公差标注",
      prompt: "19 世纪末至 20 世纪中叶经典工业发明专利局工程蓝图爆炸拆解图（Vintage Prussian Blue Patent Engineering Blueprint）。深邃复古普鲁士蓝晒图纹理背景与细腻经纬方格网，以锐利纯白技术制图线条绘制精确等距悬浮爆炸拆解结构、剖面阴影线、中心装配虚线、尺寸公差箭头与图框标题栏，配以工整复古工程字体中文部件编号与规格说明。"
    }
  ];

  const EXPLODE_STARTERS = [
    {
      id: "phone",
      label: "旗舰智能手机",
      style: "industrial",
      title: "旗舰影像智能手机 · 精密拆解",
      subtitle: "FLAGSHIP SMARTPHONE EXPLODED VIEW",
      summary: "从超瓷晶玻璃到潜望长焦与钛金属中框的 6 层精密堆叠。",
      parts: [
        {name: "超瓷晶防护屏", spec: "微晶玻璃 · 0.6mm", note: "高透防刮盖板与 120Hz LTPO 柔性 OLED 显示层"},
        {name: "钛金属一体化中框", spec: "航空级 5 级钛", note: "拉丝磨砂外框提供极致轻量化与抗弯刚度"},
        {name: "大底潜望三摄模组", spec: "1 英寸主摄 + OIS", note: "多片光学镜组与棱镜折返光路精密封装"},
        {name: "双层堆叠逻辑主板", spec: "3nm 旗舰芯片", note: "集成高密度 SoC、内存与射频屏蔽罩"},
        {name: "均热板液冷系统", spec: "超薄纯铜 VC", note: "大面积毛细导热层快速均衡高负载热量"},
        {name: "硅碳负极高密电池", spec: "5500mAh · 磁吸线圈", note: "底部集成无线充电铜线圈与线性振动马达"}
      ]
    },
    {
      id: "burger",
      label: "米其林芝士汉堡",
      style: "food-recipe",
      title: "米其林黑松露和牛芝士堡",
      subtitle: "ARTISAN WAGYU CHEESEBURGER",
      summary: "6 重灵魂风味垂直悬浮，解锁黄金焦化与爆汁层次。",
      parts: [
        {name: "布里欧修黄油面包顶", spec: "烘烤 35g · 白芝麻", note: "表皮微酥金黄，刷满焦化黄油与烘烤芝麻香"},
        {name: "黑松露蛋黄酱", spec: "现调 18g", note: "丝滑酸甜中释放浓郁黑松露菌菇脂香"},
        {name: "焦糖洋葱与酸黄瓜", spec: "慢炒 25g", note: "琥珀色甜润焦糖洋葱搭配爽脆酸黄瓜解腻"},
        {name: "熟成车打融化芝士", spec: "双层 30g", note: "高温炙烤至拉丝半融，包裹肉饼锁住肉汁"},
        {name: "炭烤 M9 和牛肉饼", spec: "厚切 160g · 7 分熟", note: "美拉德焦脆外壳，咬下瞬间丰盈脂香迸发"},
        {name: "罗马生菜与番茄底", spec: "新鲜时蔬 40g", note: "爽脆多汁蔬菜垫底，隔绝肉汁保持底胚松软"}
      ]
    },
    {
      id: "coffee",
      label: "精品手冲咖啡",
      style: "food-recipe",
      title: "瑰夏手冲咖啡 · 萃取风味图鉴",
      subtitle: "POUR-OVER GEISHA COFFEE",
      summary: "从 92°C 螺旋注水到花果余韵的 6 重感官解剖。",
      parts: [
        {name: "细口鹅颈注水水流", spec: "92°C 软水 · 240ml", note: "稳定细流形成温和搅动，均匀唤醒咖啡粉层"},
        {name: "浅烘瑰夏咖啡粉床", spec: "15g · 中细研磨", note: "闷蒸膨胀出金黄泡沫，释放茉莉与佛手柑香气"},
        {name: "锥形无漂白滤纸", spec: "V60 01 号滤纸", note: "细腻纤维吸附多余油脂，带来茶感般澄澈口感"},
        {name: "螺旋肋骨玻璃滤杯", spec: "耐热高硼硅", note: "立体导流肋骨控制排气速率，防止过萃苦涩"},
        {name: "琥珀色手冲咖啡液", spec: "TDS 1.35% · 金杯", note: "透亮红茶色泽，前调白花清香、中调蜜桃酸甜"},
        {name: "双层品鉴分享壶", spec: "聚香郁金香口", note: "保温同时聚集挥发性芳香分子，放大嗅觉层次"}
      ]
    },
    {
      id: "watch",
      label: "机械镂空腕表",
      style: "patent-blueprint",
      title: "陀飞轮镂空机械腕表",
      subtitle: "TOURBILLON MECHANICAL WATCH",
      summary: "百余枚微米级齿轮与蓝宝石表镜的精密时间艺术。",
      parts: [
        {name: "弧面蓝宝石表镜", spec: "莫氏硬度 9 · 镀膜", note: "通透无反光穹顶玻璃，清晰展示镂空机械之美"},
        {name: "精钢抛光表圈与指针", spec: "316L 钢 · 烤蓝针", note: "手工倒角拉丝表圈与夜光剑形时分指针"},
        {name: "镂空雕花桥板", spec: "日内瓦条纹修饰", note: "手工倒角与鱼鳞纹夹板承载核心轮系"},
        {name: "飞行陀飞轮擒纵机构", spec: "28800 次/时振频", note: "每分钟自转抵消重力误差，展现机械脉动"},
        {name: "双发条盒动力轮系", spec: "72 小时动储", note: "稳定输出扭力驱动精密齿轮组无间断运转"},
        {name: "透底蓝宝石表壳底盖", spec: "50m 防水密封", note: "搭配鳄鱼纹手工皮表带与折叠蝴蝶扣"}
      ]
    },
    {
      id: "sneaker",
      label: "限量潮流球鞋",
      style: "xray",
      title: "限量机能碳板潮鞋 · X 光拆解",
      subtitle: "LIMITED TECH SNEAKER CUTAWAY",
      summary: "揭开飞织鞋面、全掌碳板与超临界发泡中底的推进秘密。",
      parts: [
        {name: "立体飞织透气鞋面", spec: "高强纱线 · 轻量化", note: "分区编织孔洞兼顾高速奔跑包裹感与透气性"},
        {name: "热熔 TPU 侧翼支撑", spec: "防侧翻锁定结构", note: "几何骨骼条与鞋带系统联动锁紧中足"},
        {name: "记忆海绵鞋舌与后跟", spec: "3D 环抱泡棉", note: "贴合跟腱曲线减少摩擦，提供云端脚踝锁定"},
        {name: "超临界氮气发泡中底", spec: "回弹率 85%", note: "极致轻盈微孔缓震泡棉，吸收落地冲击能量"},
        {name: "全掌铲形碳纤维板", spec: "3K 航空碳布", note: "强抗扭刚性与滚动杠杆效应提供澎湃前推力"},
        {name: "仿生纹路耐磨大底", spec: "湿滑止滑橡胶", note: "关键磨损区镂空减重并增强全地形抓地力"}
      ]
    },
    {
      id: "cat",
      label: "萌宠猫猫博物图鉴",
      style: "davinci",
      title: "居家橘猫 · 达芬奇博物奇趣图鉴",
      subtitle: "FELIS CATUS CODEX ILLUSTRATION",
      summary: "以复古博物手稿趣味解构猫咪雷达耳、呼噜引擎与肉垫减震器。",
      parts: [
        {name: "双频雷达三角形耳朵", spec: "32 块耳部肌肉", note: "可 180° 独立旋转，瞬间锁定开罐头与撕零食声"},
        {name: "夜视琥珀大眼与胡须", spec: "高精度测距仪", note: "胡须宽度与身体等宽，黑暗中精准探测缝隙"},
        {name: "低频呼噜治愈引擎", spec: "25–50Hz 共振声波", note: "喉部肌肉高频律动，自带安抚人类情绪魔力"},
        {name: "液态柔性脊椎结构", spec: "53 节超柔椎骨", note: "赋予「猫咪是液体」般的极限缩骨与空翻着陆能力"},
        {name: "粉色静音肉垫减震器", spec: "高弹硅胶手感", note: "潜行无声吸震缓冲，且隐藏可伸缩锋利小钩爪"},
        {name: "情绪平衡天线尾巴", spec: "直立问号 = 开心", note: "高速奔跑时充当舵手，微晃尾尖传递心情暗号"}
      ]
    }
  ];

  const explodeState = {
    // 专属待拆解实物照片
    photoUrl: "",
    photoName: "",
    photoAssetId: "",
    autoVision: true,
    protoPrompt: "",
    protoBusy: false,
    protoStartAt: 0,
    // 主体与部件
    subject: EXPLODE_STARTERS[0].label,
    title: EXPLODE_STARTERS[0].title,
    subtitle: EXPLODE_STARTERS[0].subtitle,
    summary: EXPLODE_STARTERS[0].summary,
    style: "industrial",
    customStylePrompt: "",
    stylePolishing: false,
    size: "1024x1360",
    useSourceImg: true,
    parts: EXPLODE_STARTERS[0].parts.map(p => ({...p})),
    resultUrl: "",
    progress: 100, // 0..100
    showHud: true,
    // runtime
    planning: false,
    busy: false,
    startAt: 0,
    recording: false,
    recordProgress: 0,
    animating: false,
    status: ""
  };

  let explodeCore = null;
  let explodeRenderToken = 0;
  let explodePlanVersion = 0;
  let explodeAnimRaf = 0;
  let explodeResultImg = null;
  let explodeResultImgUrl = "";
  let explodeSourceImg = null;
  let explodeSourceImgUrl = "";

  function getActiveExplodePhoto() {
    if (explodeState.photoUrl) {
      return {
        url: explodeState.photoUrl,
        name: explodeState.photoName || "待拆解实物照片",
        assetId: explodeState.photoAssetId || "",
        isDedicated: true
      };
    }
    if (explodeCore?.state?.sourceUrl) {
      return {
        url: explodeCore.state.sourceUrl,
        name: explodeCore.state.sourceName || "全局参考源图",
        assetId: explodeCore.state.sourceAssetId || "",
        isDedicated: false
      };
    }
    return {url: "", name: "", assetId: "", isDedicated: false};
  }

  function stopExplodePreviewAnim() {
    if (explodeAnimRaf) {
      cancelAnimationFrame(explodeAnimRaf);
      explodeAnimRaf = 0;
    }
    explodeState.animating = false;
  }

  function drawCoverImage(ctx, img, x, y, w, h, scaleExtra = 1, yShift = 0) {
    if (!img) return;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const baseScale = Math.max(w / iw, h / ih) * scaleExtra;
    const dw = iw * baseScale;
    const dh = ih * baseScale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2 + yShift;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawExplodeMorphFrame(canvas, srcImg, resImg, progress01, opts = {}) {
    if (!canvas || !resImg) return;
    const isSquare = explodeState.size === "1024x1024";
    const W = opts.width || (isSquare ? 720 : 600);
    const H = opts.height || (isSquare ? 720 : 796);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext("2d");
    const t = Math.max(0, Math.min(1, progress01));
    const scanY = Math.round(H * t);

    ctx.fillStyle = "#060b0e";
    ctx.fillRect(0, 0, W, H);

    // 1. 底层：原图（完整实物）
    if (srcImg) {
      ctx.save();
      drawCoverImage(ctx, srcImg, 0, 0, W, H, 1 + t * 0.035, 0);
      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.85);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(4,9,12,0.34)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = "rgba(108, 232, 198, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 36) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 36) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
      ctx.restore();
    }

    // 2. 已扫描区域：爆炸拆解图鉴（带微弱纵向张开视差）
    if (t > 0.002) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, scanY);
      ctx.clip();
      const expandScale = 1 + (1 - t) * 0.04;
      const expandOffset = -(1 - t) * 10;
      drawCoverImage(ctx, resImg, 0, 0, W, H, expandScale, expandOffset);
      ctx.restore();
    }

    // 3. 扫光边界的激光束 + 科技网纹尾迹 + 微火花（在 1%~99% 间最耀眼）
    if (t > 0.008 && t < 0.992) {
      const bandH = Math.min(110, scanY);
      const trail = ctx.createLinearGradient(0, scanY - bandH, 0, scanY + 26);
      trail.addColorStop(0, "rgba(108, 232, 198, 0)");
      trail.addColorStop(0.75, "rgba(108, 232, 198, 0.16)");
      trail.addColorStop(0.92, "rgba(216, 242, 162, 0.42)");
      trail.addColorStop(1, "rgba(108, 232, 198, 0)");
      ctx.fillStyle = trail;
      ctx.fillRect(0, scanY - bandH, W, bandH + 26);

      ctx.save();
      const beam = ctx.createLinearGradient(0, scanY, W, scanY);
      beam.addColorStop(0, "rgba(108, 232, 198, 0.2)");
      beam.addColorStop(0.25, "#6ce8c6");
      beam.addColorStop(0.5, "#f4ffd6");
      beam.addColorStop(0.75, "#d8f2a2");
      beam.addColorStop(1, "rgba(108, 232, 198, 0.2)");
      ctx.shadowColor = "#6ce8c6";
      ctx.shadowBlur = 16;
      ctx.fillStyle = beam;
      ctx.fillRect(0, scanY - 1.5, W, 3);

      for (let i = 0; i < 14; i++) {
        const px = ((Math.sin(i * 19.7 + t * 24) * 0.5 + 0.5) * 0.92 + 0.04) * W;
        const py = scanY + Math.cos(i * 11.3 + t * 30) * 8;
        const r = 1.2 + (i % 3) * 0.7;
        ctx.fillStyle = i % 2 === 0 ? "rgba(216, 242, 162, 0.9)" : "rgba(108, 232, 198, 0.9)";
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. 精致技术 HUD 读数叠加
    if (opts.showHud !== false && explodeState.showHud) {
      const pct = Math.round(t * 100);
      const styleObj = EXPLODE_STYLES.find(s => s.id === explodeState.style) || EXPLODE_STYLES[1];
      ctx.save();
      const hudText = `X-SCAN // ${pct}% · ${styleObj.short}`;
      ctx.font = '700 13px "JetBrains Mono", "Consolas", "Microsoft YaHei", monospace';
      const tw = ctx.measureText(hudText).width;
      ctx.fillStyle = "rgba(7, 13, 17, 0.76)";
      explodeCore.roundRectPath(ctx, 14, 14, tw + 24, 30, 15);
      ctx.fill();
      ctx.strokeStyle = "rgba(108, 232, 198, 0.48)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#d8f2a2";
      ctx.textBaseline = "middle";
      ctx.fillText(hudText, 26, 29);

      const barY = H - 18;
      ctx.fillStyle = "rgba(7, 13, 17, 0.65)";
      explodeCore.roundRectPath(ctx, 16, barY - 3, W - 32, 6, 3);
      ctx.fill();
      const fillGrad = ctx.createLinearGradient(16, 0, W - 16, 0);
      fillGrad.addColorStop(0, "#6ce8c6");
      fillGrad.addColorStop(1, "#d8f2a2");
      ctx.fillStyle = fillGrad;
      explodeCore.roundRectPath(ctx, 16, barY - 3, Math.max(6, (W - 32) * t), 6, 3);
      ctx.fill();

      if (opts.caption) {
        ctx.font = '600 17px "Microsoft YaHei", "PingFang SC", sans-serif';
        const cw = ctx.measureText(opts.caption).width;
        const pw = Math.min(W - 40, cw + 36);
        const px = (W - pw) / 2;
        const py = H - 68;
        ctx.fillStyle = "rgba(7, 13, 17, 0.80)";
        explodeCore.roundRectPath(ctx, px, py, pw, 38, 19);
        ctx.fill();
        ctx.strokeStyle = "rgba(216, 242, 162, 0.48)";
        ctx.stroke();
        ctx.fillStyle = "#eaf6f0";
        ctx.textAlign = "center";
        ctx.fillText(opts.caption, W / 2, py + 19);
      }
      ctx.restore();
    }
  }

  function buildExplodePrompt() {
    const styleObj = EXPLODE_STYLES.find(s => s.id === explodeState.style) || EXPLODE_STYLES[1];
    const partsLines = explodeState.parts
      .filter(p => p && String(p.name || "").trim())
      .map((p, i) => `${i + 1}. 「${p.name.trim()}」${p.spec ? `（${p.spec.trim()}）` : ""}${p.note ? `：${p.note.trim()}` : ""}`)
      .join("\n");

    const photo = getActiveExplodePhoto();
    const anchorClause = (explodeState.useSourceImg && photo.url)
      ? "【参考原图严格锚定】必须以参考图中的真实物体/主角/外观配色与材质为原型进行物理爆炸拆解，保持外观特征高度一致！"
      : "";

    const customStyleLine = String(explodeState.customStylePrompt || "").trim()
      ? `自定义风格与材质补充：${String(explodeState.customStylePrompt).trim()}`
      : "";

    return [
      `创作一张博物馆典藏级的「万物悬浮爆炸拆解 / 解剖图鉴海报」，拆解主体为：${explodeState.subject || "旗舰精密物体"}。`,
      `海报主标题：「${explodeState.title || explodeState.subject}」${explodeState.subtitle ? ` / ${explodeState.subtitle}` : ""}。`,
      anchorClause,
      `视觉风格设定：${styleObj.prompt}`,
      customStyleLine,
      "【悬浮分层与引线标注清单（按从外到内 / 从上到下立体分层悬浮排列）】",
      partsLines || "拆解出 6 个核心物理结构层级并配以精致引线标注。",
      "要求：整体构图均衡、每一层组件之间有清晰悬浮空间感与真实投影，引线细直工整不交叉，中文标题与核心零件名称清晰可读、拒绝乱码，8K 超清细节呈现。"
    ].filter(Boolean).join("\n");
  }

  async function handleExplodePlan(opts = {}) {
    if ((explodeState.planning && !opts.preferVisionOnly) || explodeState.busy || explodeState.protoBusy) return;
    const planVersion = ++explodePlanVersion;
    const preferVisionOnly = !!opts.preferVisionOnly;
    const styleObj = EXPLODE_STYLES.find(s => s.id === explodeState.style) || EXPLODE_STYLES[1];
    const photo = getActiveExplodePhoto();

    explodeState.planning = true;
    explodeState.status = (explodeState.useSourceImg && photo.url)
      ? "🤖 正在调用 VLM 多模态视觉引擎识别实物照片，并自动拆解填充 6 层核心部件清单…"
      : `🤖 正在调用 AI 工业解剖策划师，为「${explodeState.subject || "当前主题"}」规划 6 层拆解清单…`;
    explodeCore.renderStage();

    try {
      let uploadedAssetId = "";
      if (explodeState.useSourceImg && photo.url) {
        uploadedAssetId = await explodeCore.ensureImageUploadedToAsset(
          photo.url,
          photo.name || "explode-photo",
          photo.assetId
        );
        if (planVersion !== explodePlanVersion || getActiveExplodePhoto().url !== photo.url) return;
        if (uploadedAssetId) {
          if (photo.isDedicated) {
            explodeState.photoAssetId = uploadedAssetId;
            if (explodeState.photoUrl.startsWith("blob:")) {
              try { URL.revokeObjectURL(explodeState.photoUrl); } catch {}
              explodeState.photoUrl = `/api/assets/${uploadedAssetId}`;
            }
          } else if (explodeCore?.state) {
            explodeCore.state.sourceAssetId = uploadedAssetId;
          }
        }
      }

      const subjectHint = preferVisionOnly
        ? "请直接观察上传的实物参考照片，精准识别图中的真实物体/主体是什么，并拆解出 6 个最真实、最具看点的物理层级或核心组成部件。"
        : (explodeState.subject.trim() || photo.name || "旗舰精密产品");

      const requestPhoto = getActiveExplodePhoto().url;
      const res = await explodeCore.fetchJson("labs/plan", "POST", {
        mode: "explode",
        message: subjectHint,
        style: styleObj.name,
        imageId: uploadedAssetId || undefined
      });
      if (planVersion !== explodePlanVersion || getActiveExplodePhoto().url !== requestPhoto) return;
      const plan = res?.plan || res?.result || res;
      if (!plan || !Array.isArray(plan.parts) || !plan.parts.length) {
        throw new Error("未返回有效的拆解部件列表");
      }

      const detectedSubject = String(plan.subjectName || "").trim();
      if (detectedSubject) {
        explodeState.subject = detectedSubject;
      }
      explodeState.title = plan.title || (detectedSubject ? `${detectedSubject} · 爆炸拆解图鉴` : explodeState.title);
      explodeState.subtitle = plan.subtitle || explodeState.subtitle;
      explodeState.summary = plan.summary || explodeState.summary;
      explodeState.parts = plan.parts.slice(0, 8).map(p => ({
        name: String(p.name || "").trim(),
        spec: String(p.spec || "").trim(),
        note: String(p.note || "").trim()
      }));
      explodeState.status = uploadedAssetId
        ? `✨ AI 识图已精准识别「${explodeState.subject}」并自动填充 ${explodeState.parts.length} 层核心部件清单，可直接微调后生成爆炸图鉴！`
        : `✨ AI 已拆解出 ${explodeState.parts.length} 层核心部件清单，可直接微调参数后一键生图！`;
      explodeCore.persistLabsState();
    } catch (err) {
      if (planVersion !== explodePlanVersion) return;
      explodeState.status = "AI 识图拆解提示：" + (err?.message || "请先登录并确保已配置视觉/文本模型");
    } finally {
      if (planVersion === explodePlanVersion) explodeState.planning = false;
      if (explodeCore.state.activeLab === "explode-view") {
        explodeCore.renderStage();
      }
    }
  }

  async function handleExplodeGeneratePrototype() {
    if (explodeState.protoBusy || explodeState.busy || explodeState.planning) return;
    const desc = String(explodeState.protoPrompt || "").trim();
    if (!desc) {
      explodeState.status = "请先在「AI 现场生成待拆解原型」输入框中描述想生成的实物（例如：复古机械胶片相机、抹茶千层蛋糕…）。";
      explodeCore.renderStage();
      return;
    }

    const previousPhoto = getActiveExplodePhoto().url;
    let protoSucceeded = false;
    explodeState.protoBusy = true;
    explodeState.protoStartAt = performance.now();
    explodeState.status = `✨ 正在 AI 现场棚拍生成「${desc}」待拆解原型实物图…`;
    explodeCore.renderStage();

    try {
      const prompt = [
        `顶级商业棚拍实物单品摄影：${desc}。`,
        "主体完整居中，干净高级暗调或中性影棚纯色背景，清晰展现外壳结构、材质纹理与工艺细节，适合后续做工业级爆炸拆解图鉴原型。",
        "无多余文字水印、无杂乱背景、8K 超清锐利商业产品大片。"
      ].join("\n");

      const jobs = await explodeCore.submitAiImageJobs([{
        label: `待拆解原型-${desc.slice(0, 20)}`,
        prompt,
        size: "1024x1024",
        imageIds: []
      }]);
      const jobId = jobs[0]?.id;
      if (!jobId) throw new Error("原型生成任务未返回有效编号");

      const out = await explodeCore.pollJobUntilDone(jobId);
      if (!out.ok || !out.url) throw new Error(out.error || "原型生成未完成");

      if (getActiveExplodePhoto().url !== previousPhoto) {
        explodeState.status = "原型已生成并保存在素材库。";
        return;
      }
      const sec = ((performance.now() - explodeState.protoStartAt) / 1000).toFixed(1);
      const match = String(out.url).match(/\/api\/assets\/([a-f0-9]{32})/);
      explodeState.photoUrl = out.url;
      explodeState.photoName = `${desc.slice(0, 18)}（AI 原型）`;
      explodeState.photoAssetId = match ? match[1] : "";
      explodeState.useSourceImg = true;
      explodeState.subject = desc.slice(0, 24);
      explodeState.title = `${explodeState.subject} · 爆炸拆解图鉴`;
      explodeSourceImg = null;
      explodeSourceImgUrl = "";
      protoSucceeded = true;
      explodeState.status = `✨ 待拆解原型已生成（耗时 ${sec}s）！${explodeState.autoVision ? "正在自动启动 AI 识图填充部件清单…" : "可点击 AI 识图填充部件或直接生成爆炸图！"}`;
      explodeCore.persistLabsState();
    } catch (err) {
      explodeState.status = "原型生成提示：" + (err?.message || "请先登录并确保积分充足");
    } finally {
      explodeState.protoBusy = false;
      if (explodeCore.state.activeLab === "explode-view") {
        explodeCore.renderStage();
      }
    }

    // 生成完原型图后自动触发 VLM 识图拆解
    if (protoSucceeded && explodeState.autoVision && explodeState.photoUrl && explodeCore.state.activeLab === "explode-view") {
      await handleExplodePlan({preferVisionOnly: true});
    }
  }

  async function handleExplodeGenerate() {
    stopExplodePreviewAnim();
    const snapSubject = explodeState.subject || "万物爆炸拆解";
    const snapPrompt = buildExplodePrompt();
    const snapSize = explodeState.size;
    const snapUseSource = explodeState.useSourceImg;
    const snapPhoto = getActiveExplodePhoto();

    const task = explodeCore.asyncTasks.start({
      labId: "explode-view",
      label: `爆炸拆解·${snapSubject.slice(0, 14)}`
    });
    explodeState.status = `⚡ 已将「${snapSubject}」加入后台异步队列（可继续改风格或换主体并行生成下一张）…`;
    explodeCore.renderStage();

    try {
      const imageIds = [];
      if (snapUseSource && snapPhoto.url) {
        const refId = await explodeCore.ensureImageUploadedToAsset(
          snapPhoto.url,
          snapPhoto.name || snapSubject || "explode-src",
          snapPhoto.assetId
        );
        if (refId) {
          if (snapPhoto.isDedicated && explodeState.photoUrl === snapPhoto.url) explodeState.photoAssetId = refId;
          else if (!snapPhoto.isDedicated && explodeCore?.state) explodeCore.state.sourceAssetId = refId;
          imageIds.push(refId);
        }
      }

      const jobs = await explodeCore.submitAiImageJobs([{
        label: `爆炸拆解-${snapSubject || "图鉴"}`,
        prompt: snapPrompt,
        size: snapSize,
        imageIds
      }]);
      const jobId = jobs[0]?.id;
      if (!jobId) throw new Error("任务提交未返回有效编号");

      const out = await explodeCore.pollJobUntilDone(jobId);
      if (!out.ok || !out.url) throw new Error(out.error || "生成未完成");

      task.finish(out.url);
      explodeState.resultUrl = out.url;
      explodeState.progress = 100;
      explodeResultImg = null;
      explodeResultImgUrl = "";
      explodeState.status = `✨ 「${snapSubject}」万物爆炸拆解图鉴已完成（耗时 ${task.item.elapsedSec}s）！`;
      explodeCore.persistLabsState();
    } catch (err) {
      const msg = err?.message || "请先登录并确保积分充足";
      task.fail(msg);
      explodeState.status = "生成提示：" + msg;
    } finally {
      if (explodeCore.state.activeLab === "explode-view") {
        explodeCore.renderStage();
      }
    }
  }

  async function exportExplodeVideo(host) {
    if (!explodeState.resultUrl || explodeState.recording) return;
    stopExplodePreviewAnim();
    explodeState.recording = true;
    explodeState.recordProgress = 0;
    explodeState.status = "🎬 正在录制 6 秒激光扫光爆炸拆解变身视频…";
    explodeCore.renderStage();

    try {
      const photo = getActiveExplodePhoto();
      const [resImg, srcImg] = await Promise.all([
        explodeCore.loadImg(explodeState.resultUrl),
        photo.url ? explodeCore.loadImg(photo.url).catch(() => null) : Promise.resolve(null)
      ]);
      const isSquare = explodeState.size === "1024x1024";
      const W = isSquare ? 720 : 600;
      const H = isSquare ? 720 : 796;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;

      const easeInOut = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

      const res = await explodeCore.recordCanvasAnimation({
        canvas,
        durationMs: 6000,
        fps: 30,
        drawFrame: (p) => {
          let t = 0;
          let caption = "";
          if (p < 0.14) {
            t = 0;
            caption = `原始实物 · ${explodeState.subject || "待拆解对象"}`;
          } else if (p < 0.64) {
            t = easeInOut((p - 0.14) / 0.50);
            caption = `激光 X 光拆解扫描中 · ${Math.round(t * 100)}%`;
          } else if (p < 0.88) {
            t = 1;
            caption = explodeState.title || `${explodeState.subject} · 爆炸拆解图鉴`;
          } else {
            t = 1 - easeInOut((p - 0.88) / 0.12) * 0.08;
            caption = "风沙生图工作台 · 万物爆炸拆解";
          }
          drawExplodeMorphFrame(canvas, srcImg, resImg, t, {width: W, height: H, showHud: true, caption});
        },
        onProgress: (prog) => {
          explodeState.recordProgress = Math.round(prog * 100);
          const btn = host?.querySelector("[data-explode-export-video]");
          if (btn) btn.textContent = `🎬 录制中 ${explodeState.recordProgress}%…`;
        }
      });

      const fname = `万物爆炸拆解-${explodeCore.sanitizeName(explodeState.subject, "explode")}.${res.ext}`;
      explodeCore.triggerBlobDownload(res.blob, fname);
      setTimeout(() => { try { URL.revokeObjectURL(res.url); } catch {} }, 4000);
      explodeState.status = `✨ 6 秒激光扫光拆解变身视频已导出（${fname}）！`;
    } catch (err) {
      explodeState.status = "视频导出提示：" + (err?.message || "请使用新版 Chrome / Edge 浏览器重试");
    } finally {
      explodeState.recording = false;
      explodeState.recordProgress = 0;
      explodeCore.renderStage();
    }
  }

  function renderExplodeModule(host, core) {
    ensureVisualModuleStyles();
    stopExplodePreviewAnim();
    explodeCore = core;
    explodeRenderToken++;
    const myToken = explodeRenderToken;
    const esc = core.escapeHtml;
    const model = core.getSelectedModel();
    const costHint = model?.price ? `（约 ${core.formatPoints(model.price)} 积分）` : "";
    const curStyle = EXPLODE_STYLES.find(s => s.id === explodeState.style) || EXPLODE_STYLES[1];
    const activePhoto = getActiveExplodePhoto();
    const userAssets = (core.getAssets?.() || []).slice(0, 6);

    // 左侧舞台
    let stageHtml = "";
    if (explodeState.busy) {
      stageHtml = core.renderGeneratingOverlay(explodeState.startAt || performance.now(), "AI 正在精密拆解悬浮结构与引线图鉴");
    } else if (explodeState.protoBusy) {
      stageHtml = core.renderGeneratingOverlay(explodeState.protoStartAt || performance.now(), "AI 正在现场棚拍生成待拆解原型实物图");
    } else if (explodeState.resultUrl) {
      stageHtml = `
        <div class="labs-explode-stage-box">
          <div class="labs-explode-canvas-wrap" data-explode-canvas-wrap title="可直接在画布上下拖拽控制激光扫光线">
            <canvas class="labs-explode-canvas" data-explode-canvas></canvas>
          </div>
          <div class="labs-explode-slider-card">
            <div class="row-between">
              <strong style="font-size:13px">⚡ 拆解进度控制滑块（0% 完整实物 ⇄ 100% 爆炸拆解）</strong>
              <span class="labs-badge" data-explode-progress-val>${explodeState.progress}%</span>
            </div>
            <input type="range" min="0" max="100" step="1" value="${explodeState.progress}" data-explode-progress>
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <label class="labs-check" style="font-size:12px">
                <input type="checkbox" ${explodeState.showHud ? "checked" : ""} data-explode-hud>
                <span>显示激光扫光 HUD 读数</span>
              </label>
              <div class="row" style="flex-wrap:wrap;gap:6px">
                <button type="button" class="btn btn-secondary labs-mini-btn" data-explode-play-anim>▶ 预览扫光拆解动画</button>
                <button type="button" class="btn btn-primary labs-mini-btn" data-explode-export-video ${explodeState.recording ? "disabled" : ""}>
                  ${explodeState.recording ? `🎬 录制中 ${explodeState.recordProgress}%…` : "🎬 导出 6 秒拆解变身视频 (MP4)"}
                </button>
              </div>
            </div>
            <div class="row" style="flex-wrap:wrap;gap:8px;padding-top:4px;border-top:1px solid var(--border)">
              <button type="button" class="btn btn-ghost labs-mini-btn" data-zoom-url="${esc(explodeState.resultUrl)}" data-zoom-name="${esc(explodeState.title || "万物爆炸拆解图鉴")}">🔍 放大高清图鉴</button>
              <a class="btn btn-ghost labs-mini-btn" href="${esc(explodeState.resultUrl)}" download="${esc("爆炸拆解-" + core.sanitizeName(explodeState.subject, "view") + ".png")}">⬇ 下载爆炸图鉴 (PNG)</a>
              <button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="explode-view">🗑 清空成图</button>
            </div>
          </div>
        </div>
      `;
    } else {
      stageHtml = `
        <div class="labs-explode-drop-preview" data-explode-dropzone>
          ${activePhoto.url
            ? `<img src="${esc(activePhoto.url)}" alt="${esc(activePhoto.name)}" class="labs-zoomable" data-zoom-url="${esc(activePhoto.url)}" data-zoom-name="${esc(activePhoto.name)}">`
            : ""}
          <div class="stack" style="gap:6px;justify-items:center">
            <span class="labs-badge">${activePhoto.url ? "拖拽替换实物照片 · 上传自动 VLM 识图" : "支持直接拖入本地实物照片"}</span>
            <strong style="font-size:15px">当前待拆解实物：${esc(activePhoto.name || "未上传实物照片")}</strong>
            <p class="meta" style="max-width:420px">把美食、潮玩手办、球鞋、穿搭 OOTD、数码或萌宠照片直接拖到这里（或上方专属上传区），AI 将自动识图并填好 6 层结构部件清单！</p>
          </div>
        </div>
      `;
    }

    host.innerHTML = `
      <section class="card labs-workspace stack" style="gap:16px">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2>万物爆炸拆解 / X 光图鉴工坊</h2>
            <p class="meta">上传实物照片即自动 VLM 识图拆解 6 层核心构造，8 大殿堂级拆解美学风格，支持 0%→100% 激光扫光对比与 6 秒变身短视频导出。</p>
          </div>
          ${core.renderModelSelectHtml()}
        </div>

        <!-- 专属顶部图片上传 & AI 原型生成卡片 -->
        <div class="labs-explode-photo-card" data-explode-photo-card>
          <div class="labs-explode-photo-thumb${activePhoto.url ? " has-img" : ""}">
            ${activePhoto.url
              ? `<img src="${esc(activePhoto.url)}" alt="${esc(activePhoto.name)}" class="labs-zoomable" data-zoom-url="${esc(activePhoto.url)}" data-zoom-name="${esc(activePhoto.name)}">`
              : `<span>📷 拖入待拆解<br>实物照片到这里</span>`}
          </div>

          <div class="stack" style="gap:9px;min-width:0">
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <strong style="font-size:14px">1. 上传 / 拖入待拆解实物照片</strong>
              <span class="labs-badge">${activePhoto.url ? esc(activePhoto.name) : "未选择照片"}</span>
            </div>

            <div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">
              <label class="btn btn-secondary labs-mini-btn labs-upload-btn">
                📷 上传待拆解图片
                <input type="file" accept="image/*" hidden data-explode-upload>
              </label>
              <button type="button" class="btn btn-primary labs-mini-btn" data-explode-vision-plan ${explodeState.planning || explodeState.busy || explodeState.protoBusy ? "disabled" : ""}>
                ${explodeState.planning ? "⏳ AI 识图拆解中…" : "🤖 AI 识图自动识别并填充部件清单"}
              </button>
              <label class="labs-check" style="font-size:12px">
                <input type="checkbox" ${explodeState.autoVision ? "checked" : ""} data-explode-auto-vision>
                <span>上传图片后自动 AI 识图填充部件</span>
              </label>
            </div>

            ${(userAssets.length || core.state.sourceUrl) ? `
              <div class="labs-asset-strip">
                <span class="meta" style="font-size:11.5px">快速切换照片：</span>
                ${core.state.sourceUrl ? `
                  <button type="button" class="labs-asset-chip${activePhoto.url === core.state.sourceUrl ? " is-active" : ""}" data-explode-pick-url="${esc(core.state.sourceUrl)}" data-explode-pick-name="${esc(core.state.sourceName || "顶部源图")}" data-explode-pick-id="${esc(core.state.sourceAssetId || "")}">
                    <img src="${esc(core.state.sourceUrl)}" alt="">
                    <span>顶部源图</span>
                  </button>` : ""}
                ${userAssets.map(a => `
                  <button type="button" class="labs-asset-chip${activePhoto.url === a.url ? " is-active" : ""}" data-explode-pick-url="${esc(a.url)}" data-explode-pick-name="${esc(a.name)}" data-explode-pick-id="${esc(a.id)}" title="${esc(a.name)}">
                    <img src="${esc(a.url)}" alt="">
                    <span>${esc(a.name)}</span>
                  </button>
                `).join("")}
              </div>
            ` : ""}

            <div class="labs-explode-proto-bar">
              <span style="font-size:12px;color:var(--accent);font-weight:600;white-space:nowrap">✨ 没照片？AI 现场生成待拆解原型：</span>
              <input class="input" type="text" value="${esc(explodeState.protoPrompt)}" placeholder="输入想拆解的实物，如：复古徕卡胶片相机、法式草莓千层酥、赛博机甲潮玩…" data-explode-proto-prompt>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-explode-gen-proto ${explodeState.protoBusy || explodeState.busy || explodeState.planning ? "disabled" : ""}>
                ${explodeState.protoBusy ? `生成原型中 <span data-live-timer="${explodeState.protoStartAt || performance.now()}">0.0s</span>` : "✨ 生成原型图"}
              </button>
            </div>
          </div>
        </div>

        ${explodeState.status ? `<p class="meta labs-banner-note">${esc(explodeState.status)}</p>` : ""}

        <div class="labs-split-layout">
          <div class="labs-canvas-stage">${stageHtml}</div>

          <aside class="stack labs-side-panel">
            <div class="stack" style="gap:6px">
              <span style="font-size:13px;color:var(--muted)">6 大一键灵感模板</span>
              <div class="labs-pill-row">
                ${EXPLODE_STARTERS.map(st => `<button type="button" class="btn btn-secondary labs-mini-btn" data-explode-starter="${st.id}" aria-pressed="${explodeState.subject === st.label}">${esc(st.label)}</button>`).join("")}
              </div>
            </div>

            <label class="field">
              <span>拆解主体名称 / 描述（AI 识图后自动填充）</span>
              <input class="input" type="text" value="${esc(explodeState.subject)}" placeholder="例如：复古胶片相机、黑松露芝士汉堡、泡泡玛特盲盒、秋季 OOTD…" data-explode-subject>
            </label>

            <label class="labs-check">
              <input type="checkbox" ${explodeState.useSourceImg ? "checked" : ""} data-explode-use-src>
              <span>结合上方实物照片作为拆解原型（强烈推荐）</span>
            </label>

            <div class="stack" style="gap:6px">
              <div class="labs-qr-prompt-head">
                <span style="font-size:13px;color:var(--muted)">8 大殿堂级拆解美学风格 & 自由定制</span>
                <button type="button" class="labs-qr-polish-btn" data-explode-style-polish ${explodeState.stylePolishing || explodeState.busy ? "disabled" : ""}>
                  ${explodeState.stylePolishing ? "⏳ AI 优化中…" : "✨ AI 优化风格"}
                </button>
              </div>
              <div class="labs-pill-row">
                ${EXPLODE_STYLES.map(st => `<button type="button" class="btn btn-secondary labs-mini-btn" data-explode-style="${st.id}" aria-pressed="${explodeState.style === st.id}">${esc(st.name)}</button>`).join("")}
              </div>
              <span class="meta" style="font-size:12px">${esc(curStyle.desc)}</span>
              <input class="input" type="text" value="${esc(explodeState.customStylePrompt)}" placeholder="可选：输入自定义拆解风格/光影/材质（如：赛博全息透明外壳+荧光青引线 / 浮世绘木刻解剖）" data-explode-custom-style>
            </div>

            <div class="stack" style="gap:8px">
              <div class="row-between">
                <strong style="font-size:13px">分层拆解部件清单（${explodeState.parts.length} 层 · 支持实时增删改排序）</strong>
                <div class="labs-pill-row">
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-explode-size="1024x1360" aria-pressed="${explodeState.size === "1024x1360"}">竖版海报</button>
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-explode-size="1024x1024" aria-pressed="${explodeState.size === "1024x1024"}">方形图鉴</button>
                </div>
              </div>

              <div class="labs-explode-parts-list">
                ${explodeState.parts.length ? explodeState.parts.map((p, idx) => `
                  <div class="labs-explode-part-row">
                    <div class="labs-explode-part-head">
                      <span class="labs-explode-part-idx">#${idx + 1}</span>
                      <input class="input labs-explode-part-name" type="text" value="${esc(p.name)}" placeholder="部件 / 层级名称" data-part-field="name" data-part-idx="${idx}">
                      <div class="labs-explode-part-actions">
                        <button type="button" class="labs-explode-part-act" data-part-up="${idx}" title="上移一层" ${idx === 0 ? "disabled" : ""}>↑</button>
                        <button type="button" class="labs-explode-part-act" data-part-down="${idx}" title="下移一层" ${idx === explodeState.parts.length - 1 ? "disabled" : ""}>↓</button>
                        <button type="button" class="labs-explode-part-act is-del" data-part-del="${idx}" title="删除此部件">×</button>
                      </div>
                    </div>
                    <div class="labs-explode-part-sub">
                      <input class="input labs-explode-part-spec" type="text" value="${esc(p.spec)}" placeholder="材质 / 规格" data-part-field="spec" data-part-idx="${idx}">
                      <input class="input labs-explode-part-note" type="text" value="${esc(p.note)}" placeholder="结构与细节说明（外观材质、功能或风味层次）" data-part-field="note" data-part-idx="${idx}">
                    </div>
                  </div>
                `).join("") : `
                  <div class="labs-explode-parts-empty">当前部件清单为空，可点击下方「🤖 重新 AI 识图填充」或「+ 手动添加部件」。</div>
                `}
              </div>

              <div class="row" style="flex-wrap:wrap;gap:8px">
                <button type="button" class="btn btn-secondary labs-mini-btn" data-part-add>+ 手动添加部件</button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-explode-plan ${explodeState.planning || explodeState.busy || explodeState.protoBusy ? "disabled" : ""}>
                  ${explodeState.planning ? "⏳ 识图填充中…" : "🤖 重新 AI 识图填充"}
                </button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-part-clear ${explodeState.parts.length ? "" : "disabled"}>🗑 清空清单</button>
              </div>
            </div>

            <div class="stack labs-export-group">
              ${core.asyncTasks.renderBar("explode-view")}
              <button type="button" class="btn btn-primary" data-explode-generate>
                ${(() => {
                  const cnt = core.asyncTasks.countRunning("explode-view");
                  return `✨ 生成万物爆炸拆解图鉴${costHint}${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
                })()}
              </button>
            </div>
          </aside>
        </div>
      </section>
    `;

    core.bindModelSelect(host);
    core.bindZoomTriggers(host);
    core.asyncTasks.bindBar(host, "explode-view", item => {
      explodeState.resultUrl = item.url;
      explodeResultImg = null;
      explodeResultImgUrl = "";
      explodeState.progress = 100;
      core.renderStage();
    });

    // 通用：导入本地待拆解实物文件，上传并可选自动 VLM 识图
    const applyExplodePhotoFile = async (file) => {
      if (!file || !String(file.type || "").startsWith("image/")) return;
      if (explodeState.photoUrl && explodeState.photoUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(explodeState.photoUrl); } catch {}
      }
      const blobUrl = URL.createObjectURL(file);
      const cleanName = file.name || "待拆解实物.png";
      explodeState.photoUrl = blobUrl;
      explodeState.photoName = cleanName;
      explodeState.photoAssetId = "";
      explodeState.useSourceImg = true;
      explodeSourceImg = null;
      explodeSourceImgUrl = "";
      explodeState.status = explodeState.autoVision
        ? `📷 已载入「${cleanName}」，正在自动调用 AI 识图分析主体并填充部件清单…`
        : `📷 已载入「${cleanName}」，可点击「🤖 AI 识图自动识别并填充部件清单」或手动填写部件。`;
      core.renderStage();

      if (explodeState.autoVision) {
        await handleExplodePlan({preferVisionOnly: true});
      } else {
        try {
          const uploadedId = await core.ensureImageUploadedToAsset(blobUrl, cleanName, "");
          if (uploadedId && explodeState.photoUrl === blobUrl) {
            explodeState.photoAssetId = uploadedId;
            explodeState.photoUrl = `/api/assets/${uploadedId}`;
            try { URL.revokeObjectURL(blobUrl); } catch {}
            core.persistLabsState();
          }
        } catch {}
      }
    };

    const applyExplodePickedPhoto = async (url, name, assetId = "") => {
      if (!url) return;
      if (explodeState.photoUrl && explodeState.photoUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(explodeState.photoUrl); } catch {}
      }
      explodeState.photoUrl = url;
      explodeState.photoName = name || "已选实物照片";
      explodeState.photoAssetId = assetId || "";
      explodeState.useSourceImg = true;
      explodeSourceImg = null;
      explodeSourceImgUrl = "";
      explodeState.status = explodeState.autoVision
        ? `📷 已切换待拆解照片为「${explodeState.photoName}」，正在自动 AI 识图填充部件…`
        : `📷 已切换待拆解照片为「${explodeState.photoName}」。`;
      core.persistLabsState();
      core.renderStage();
      if (explodeState.autoVision) {
        await handleExplodePlan({preferVisionOnly: true});
      }
    };

    const bindExplodeDropTarget = (el) => {
      if (!el) return;
      el.addEventListener("dragover", e => { e.preventDefault(); el.classList.add("is-drop-hover"); });
      el.addEventListener("dragleave", e => {
        if (!el.contains(e.relatedTarget)) el.classList.remove("is-drop-hover");
      });
      el.addEventListener("drop", async e => {
        e.preventDefault();
        el.classList.remove("is-drop-hover");
        const f = e.dataTransfer?.files?.[0];
        if (f && String(f.type || "").startsWith("image/")) {
          await applyExplodePhotoFile(f);
          return;
        }
        const draggedUrl = e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "";
        if (draggedUrl && (draggedUrl.startsWith("/api/assets/") || draggedUrl.startsWith("/frontend/") || draggedUrl.startsWith("data:image/"))) {
          const m = draggedUrl.match(/\/api\/assets\/([a-f0-9]{32})/);
          await applyExplodePickedPhoto(draggedUrl, "拖入实物照片", m ? m[1] : "");
        }
      });
    };

    bindExplodeDropTarget(host.querySelector("[data-explode-photo-card]"));
    bindExplodeDropTarget(host.querySelector("[data-explode-dropzone]"));

    host.querySelector("[data-explode-upload]")?.addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (f) applyExplodePhotoFile(f);
    });

    host.querySelectorAll("[data-explode-pick-url]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyExplodePickedPhoto(
          btn.dataset.explodePickUrl || "",
          btn.dataset.explodePickName || "已选实物照片",
          btn.dataset.explodePickId || ""
        );
      });
    });

    host.querySelector("[data-explode-auto-vision]")?.addEventListener("change", e => {
      explodeState.autoVision = !!e.target.checked;
      core.persistLabsState();
    });

    host.querySelector("[data-explode-proto-prompt]")?.addEventListener("input", e => {
      explodeState.protoPrompt = e.target.value;
    });
    host.querySelector("[data-explode-proto-prompt]")?.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleExplodeGeneratePrototype();
      }
    });
    host.querySelector("[data-explode-gen-proto]")?.addEventListener("click", handleExplodeGeneratePrototype);

    host.querySelector("[data-explode-vision-plan]")?.addEventListener("click", () => {
      handleExplodePlan({preferVisionOnly: !!activePhoto.url});
    });

    // 渲染实时扫光拆解 Canvas
    const morphCanvas = host.querySelector("[data-explode-canvas]");
    const paintExplodeCanvas = (pct = explodeState.progress) => {
      if (!morphCanvas || !explodeResultImg || myToken !== explodeRenderToken) return;
      drawExplodeMorphFrame(morphCanvas, explodeSourceImg, explodeResultImg, pct / 100, {showHud: explodeState.showHud});
    };

    if (morphCanvas && explodeState.resultUrl) {
      const loaders = [];
      if (!explodeResultImg || explodeResultImgUrl !== explodeState.resultUrl) {
        loaders.push(core.loadImg(explodeState.resultUrl).then(img => {
          explodeResultImg = img;
          explodeResultImgUrl = explodeState.resultUrl;
        }).catch(() => {}));
      }
      if (activePhoto.url && (!explodeSourceImg || explodeSourceImgUrl !== activePhoto.url)) {
        loaders.push(core.loadImg(activePhoto.url).then(img => {
          explodeSourceImg = img;
          explodeSourceImgUrl = activePhoto.url;
        }).catch(() => { explodeSourceImg = null; }));
      }
      Promise.all(loaders).then(() => {
        if (myToken !== explodeRenderToken) return;
        paintExplodeCanvas(explodeState.progress);
      });

      const wrap = host.querySelector("[data-explode-canvas-wrap]");
      if (wrap) {
        let dragging = false;
        const updateFromPointer = (clientY) => {
          const rect = wrap.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
          explodeState.progress = Math.round(ratio * 100);
          const slider = host.querySelector("[data-explode-progress]");
          const badge = host.querySelector("[data-explode-progress-val]");
          if (slider) slider.value = String(explodeState.progress);
          if (badge) badge.textContent = `${explodeState.progress}%`;
          paintExplodeCanvas(explodeState.progress);
        };
        wrap.addEventListener("pointerdown", e => {
          stopExplodePreviewAnim();
          dragging = true;
          wrap.setPointerCapture?.(e.pointerId);
          updateFromPointer(e.clientY);
        });
        wrap.addEventListener("pointermove", e => {
          if (!dragging) return;
          updateFromPointer(e.clientY);
        });
        const endDrag = () => {
          if (dragging) {
            dragging = false;
            core.persistLabsState();
          }
        };
        wrap.addEventListener("pointerup", endDrag);
        wrap.addEventListener("pointercancel", endDrag);
      }
    }

    // 滑块与预览扫光动画
    host.querySelector("[data-explode-progress]")?.addEventListener("input", e => {
      stopExplodePreviewAnim();
      explodeState.progress = Number(e.target.value || 0);
      const valEl = host.querySelector("[data-explode-progress-val]");
      if (valEl) valEl.textContent = `${explodeState.progress}%`;
      paintExplodeCanvas(explodeState.progress);
    });
    host.querySelector("[data-explode-progress]")?.addEventListener("change", () => core.persistLabsState());

    host.querySelector("[data-explode-hud]")?.addEventListener("change", e => {
      explodeState.showHud = !!e.target.checked;
      paintExplodeCanvas(explodeState.progress);
    });

    host.querySelector("[data-explode-play-anim]")?.addEventListener("click", () => {
      if (!explodeResultImg) return;
      if (explodeState.animating) {
        stopExplodePreviewAnim();
        const btn = host.querySelector("[data-explode-play-anim]");
        if (btn) btn.textContent = "▶ 预览扫光拆解动画";
        return;
      }
      explodeState.animating = true;
      const btn = host.querySelector("[data-explode-play-anim]");
      if (btn) btn.textContent = "⏹ 停止预览";
      const t0 = performance.now();
      const dur = 2800;
      const tick = (now) => {
        if (!explodeState.animating || myToken !== explodeRenderToken) return;
        const p = Math.min(1, (now - t0) / dur);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        explodeState.progress = Math.round(eased * 100);
        const slider = host.querySelector("[data-explode-progress]");
        const valEl = host.querySelector("[data-explode-progress-val]");
        if (slider) slider.value = String(explodeState.progress);
        if (valEl) valEl.textContent = `${explodeState.progress}%`;
        paintExplodeCanvas(explodeState.progress);
        if (p < 1) {
          explodeAnimRaf = requestAnimationFrame(tick);
        } else {
          explodeState.animating = false;
          explodeAnimRaf = 0;
          if (btn) btn.textContent = "▶ 预览扫光拆解动画";
        }
      };
      explodeAnimRaf = requestAnimationFrame(tick);
    });

    host.querySelector("[data-explode-export-video]")?.addEventListener("click", () => exportExplodeVideo(host));

    // 右侧控制面板事件
    host.querySelectorAll("[data-explode-starter]").forEach(btn => {
      btn.addEventListener("click", () => {
        const st = EXPLODE_STARTERS.find(x => x.id === btn.dataset.explodeStarter);
        if (!st) return;
        explodeState.subject = st.label;
        explodeState.style = st.style;
        explodeState.title = st.title;
        explodeState.subtitle = st.subtitle;
        explodeState.summary = st.summary;
        explodeState.parts = st.parts.map(p => ({...p}));
        explodeState.status = `已加载「${st.label}」6 层精选拆解模板，可直接生图或上传实物照片让 AI 识图重填。`;
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelector("[data-explode-subject]")?.addEventListener("input", e => {
      explodeState.subject = e.target.value;
      explodeState.title = explodeState.subject ? `${explodeState.subject} · 爆炸拆解图鉴` : "万物爆炸拆解图鉴";
    });
    host.querySelector("[data-explode-subject]")?.addEventListener("change", () => core.persistLabsState());

    host.querySelector("[data-explode-use-src]")?.addEventListener("change", e => {
      explodeState.useSourceImg = !!e.target.checked;
      core.persistLabsState();
    });

    host.querySelectorAll("[data-explode-style]").forEach(btn => {
      btn.addEventListener("click", () => {
        explodeState.style = btn.dataset.explodeStyle || "industrial";
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelector("[data-explode-custom-style]")?.addEventListener("input", e => {
      explodeState.customStylePrompt = e.target.value;
    });
    host.querySelector("[data-explode-custom-style]")?.addEventListener("change", () => core.persistLabsState());
    host.querySelector("[data-explode-style-polish]")?.addEventListener("click", async () => {
      if (explodeState.stylePolishing || explodeState.busy) return;
      explodeState.stylePolishing = true;
      explodeState.status = "✨ 正在调用 AI 视觉导演优化专属爆炸拆解美学风格…";
      core.renderStage();
      try {
        const curSt = EXPLODE_STYLES.find(s => s.id === explodeState.style) || EXPLODE_STYLES[1];
        const draft = String(explodeState.customStylePrompt || "").trim();
        const seed = draft
          ? `拆解主体：${explodeState.subject || "精密产品"}；期望风格灵感：${draft}`
          : `拆解主体：${explodeState.subject || "精密产品"}；参考基调「${curSt.name}」，请设计一套更具视觉冲击力的全新高定悬浮拆解材质、布光与排版美学风格`;
        const res = await core.polishPrompt({prompt: seed, scene: "万物悬浮爆炸拆解图鉴的材质、光影、背景与视觉美学风格"});
        if (res?.prompt) {
          explodeState.customStylePrompt = res.prompt;
          explodeState.status = `✨ 拆解美学风格已优化！${res.tips || "生成时将融合你的专属高定风格。"}`;
          core.persistLabsState();
        }
      } catch (err) {
        explodeState.status = "AI 风格优化提示：" + (err?.message || "请先登录并确保已配置文本模型");
      } finally {
        explodeState.stylePolishing = false;
        if (core.state.activeLab === "explode-view") core.renderStage();
      }
    });

    host.querySelectorAll("[data-explode-size]").forEach(btn => {
      btn.addEventListener("click", () => {
        explodeState.size = btn.dataset.explodeSize || "1024x1360";
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-part-field]").forEach(inp => {
      inp.addEventListener("input", e => {
        const idx = Number(inp.dataset.partIdx);
        const field = inp.dataset.partField;
        if (explodeState.parts[idx] && field) {
          explodeState.parts[idx][field] = e.target.value;
        }
      });
      inp.addEventListener("change", () => core.persistLabsState());
    });

    host.querySelectorAll("[data-part-up]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.partUp);
        if (idx <= 0 || idx >= explodeState.parts.length) return;
        const tmp = explodeState.parts[idx - 1];
        explodeState.parts[idx - 1] = explodeState.parts[idx];
        explodeState.parts[idx] = tmp;
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-part-down]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.partDown);
        if (idx < 0 || idx >= explodeState.parts.length - 1) return;
        const tmp = explodeState.parts[idx + 1];
        explodeState.parts[idx + 1] = explodeState.parts[idx];
        explodeState.parts[idx] = tmp;
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-part-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.partDel);
        if (idx < 0 || idx >= explodeState.parts.length) return;
        explodeState.parts.splice(idx, 1);
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelector("[data-part-add]")?.addEventListener("click", () => {
      if (explodeState.parts.length >= 12) return;
      explodeState.parts.push({name: "新增结构层", spec: "自定义材质", note: "补充该部件的功能或层次细节"});
      core.persistLabsState();
      core.renderStage();
    });

    host.querySelector("[data-part-clear]")?.addEventListener("click", () => {
      explodeState.parts = [];
      explodeState.status = "已清空部件清单，可点击「+ 手动添加部件」或「🤖 重新 AI 识图填充」。";
      core.persistLabsState();
      core.renderStage();
    });

    host.querySelector("[data-explode-plan]")?.addEventListener("click", () => {
      handleExplodePlan({preferVisionOnly: false});
    });
    host.querySelector("[data-explode-generate]")?.addEventListener("click", handleExplodeGenerate);
  }

  /* ========================================================================
     4. 向 CreativeLabs 4.0 注册两大视觉魔术模块
     ======================================================================== */
  if (typeof window !== "undefined" && window.CreativeLabs?.registerModule) {
    window.CreativeLabs.registerModule({
      id: "qr-illusion",
      priority: "top",
      category: "magic",
      badge: "视错觉魔法",
      title: "隐形艺术二维码 & 眯眼视错觉",
      desc: "双图融合满画幅可扫艺术二维码（16 款风格 + AI 提示词优化 + 实时扫码实测），或创作眯眼藏字与 180° 倒置奇画",
      init(core) {
        qrCore = core;
      },
      render(host, core) {
        renderQRModule(host, core);
      },
      collectImages() {
        const items = [];
        if (qrState.qrResultUrl) {
          items.push({url: qrState.qrResultUrl, name: `隐形艺术二维码-${qrCore?.sanitizeName?.(qrState.qrTheme, "art") || "art"}`});
        }
        if (qrState.squintResultUrl) {
          items.push({url: qrState.squintResultUrl, name: `眯眼藏字奇画-${qrCore?.sanitizeName?.(qrState.squintText, "hidden") || "hidden"}`});
        }
        if (qrState.flipResultUrl) {
          items.push({url: qrState.flipResultUrl, name: `倒置双面视错觉-${qrCore?.sanitizeName?.(qrState.flipPreset, "anagram") || "anagram"}`});
        }
        return items;
      },
      clearOutputs() {
        qrState.qrResultUrl = "";
        qrState.squintResultUrl = "";
        qrState.flipResultUrl = "";
        qrState.qrVerifyState = null;
        qrState.status = "";
        qrResultImg = null;
        qrResultImgUrl = "";
      },
      async onPasteImage(file) {
        if (!file || qrState.subMode !== "qr") return false;
        if (qrState.qrInputMode === "upload") {
          const blobUrl = URL.createObjectURL(file);
          qrState.qrUploadUrl = blobUrl;
          qrState.qrUploadName = file.name || "剪贴板二维码.png";
          qrState.qrUploadAssetId = "";
          qrState.status = "✅ 已从剪贴板粘贴二维码底图！";
          qrUploadedImg = null;
          const image = await qrCore.loadImg(blobUrl).catch(() => null);
          if (qrState.qrUploadUrl !== blobUrl) return true;
          qrUploadedImg = image;
          qrCore?.renderStage?.();
          try {
            const uploadedId = await qrCore.ensureImageUploadedToAsset(blobUrl, qrState.qrUploadName, "");
            if (uploadedId && qrState.qrUploadUrl === blobUrl) {
              qrState.qrUploadAssetId = uploadedId;
              qrState.qrUploadUrl = `/api/assets/${uploadedId}`;
              try { URL.revokeObjectURL(blobUrl); } catch {}
              qrCore.persistLabsState();
            }
          } catch {}
          return true;
        }
        return false;
      },
      getPersistData() {
        return {
          subMode: qrState.subMode,
          qrInputMode: qrState.qrInputMode,
          qrText: qrState.qrText,
          qrUploadUrl: qrState.qrUploadUrl && !qrState.qrUploadUrl.startsWith("blob:") ? qrState.qrUploadUrl : "",
          qrUploadName: qrState.qrUploadName,
          qrUploadAssetId: qrState.qrUploadAssetId,
          qrStyleImgUrl: qrState.qrStyleImgUrl && !qrState.qrStyleImgUrl.startsWith("blob:") ? qrState.qrStyleImgUrl : "",
          qrStyleImgName: qrState.qrStyleImgName,
          qrStyleImgAssetId: qrState.qrStyleImgAssetId,
          qrTheme: qrState.qrTheme,
          qrStrength: qrState.qrStrength,
          qrCustomPrompt: qrState.qrCustomPrompt,
          qrReinforce: qrState.qrReinforce,
          qrResultUrl: qrState.qrResultUrl,
          squintText: qrState.squintText,
          squintLayout: qrState.squintLayout,
          squintScene: qrState.squintScene,
          squintCustomPrompt: qrState.squintCustomPrompt,
          squintResultUrl: qrState.squintResultUrl,
          flipPreset: qrState.flipPreset,
          flipStyle: qrState.flipStyle,
          flipCustomStyle: qrState.flipCustomStyle,
          flipUpPrompt: qrState.flipUpPrompt,
          flipDownPrompt: qrState.flipDownPrompt,
          flipResultUrl: qrState.flipResultUrl
        };
      },
      hydratePersistData(data) {
        if (!data || typeof data !== "object") return;
        if (["qr", "squint", "flip"].includes(data.subMode)) qrState.subMode = data.subMode;
        if (["text", "upload"].includes(data.qrInputMode)) qrState.qrInputMode = data.qrInputMode;
        if (typeof data.qrText === "string") qrState.qrText = data.qrText;
        if (typeof data.qrUploadUrl === "string" && !data.qrUploadUrl.startsWith("blob:")) {
          qrState.qrUploadUrl = data.qrUploadUrl;
        }
        if (typeof data.qrUploadName === "string") qrState.qrUploadName = data.qrUploadName;
        if (typeof data.qrUploadAssetId === "string") qrState.qrUploadAssetId = data.qrUploadAssetId;
        if (typeof data.qrStyleImgUrl === "string" && !data.qrStyleImgUrl.startsWith("blob:")) {
          qrState.qrStyleImgUrl = data.qrStyleImgUrl;
        }
        if (typeof data.qrStyleImgName === "string") qrState.qrStyleImgName = data.qrStyleImgName;
        if (typeof data.qrStyleImgAssetId === "string") qrState.qrStyleImgAssetId = data.qrStyleImgAssetId;
        if (QR_THEMES.some(t => t.id === data.qrTheme)) qrState.qrTheme = data.qrTheme;
        if (QR_STRENGTHS.some(s => s.id === data.qrStrength)) qrState.qrStrength = data.qrStrength;
        if (typeof data.qrCustomPrompt === "string") qrState.qrCustomPrompt = data.qrCustomPrompt;
        else if (typeof data.qrExtraPrompt === "string") qrState.qrCustomPrompt = data.qrExtraPrompt;
        if (Number.isFinite(Number(data.qrReinforce))) {
          qrState.qrReinforce = Math.max(0, Math.min(45, Math.round(Number(data.qrReinforce))));
        }
        if (typeof data.qrResultUrl === "string") qrState.qrResultUrl = data.qrResultUrl;
        if (typeof data.squintText === "string" && data.squintText.trim()) qrState.squintText = data.squintText.slice(0, 8);
        if (SQUINT_LAYOUTS.some(l => l.id === data.squintLayout)) qrState.squintLayout = data.squintLayout;
        if (SQUINT_SCENES.some(s => s.id === data.squintScene)) qrState.squintScene = data.squintScene;
        if (typeof data.squintCustomPrompt === "string") qrState.squintCustomPrompt = data.squintCustomPrompt;
        if (typeof data.squintResultUrl === "string") qrState.squintResultUrl = data.squintResultUrl;
        if (FLIP_PRESETS.some(p => p.id === data.flipPreset)) qrState.flipPreset = data.flipPreset;
        if (FLIP_STYLES.some(s => s.id === data.flipStyle)) qrState.flipStyle = data.flipStyle;
        if (typeof data.flipCustomStyle === "string") qrState.flipCustomStyle = data.flipCustomStyle;
        if (typeof data.flipUpPrompt === "string") qrState.flipUpPrompt = data.flipUpPrompt;
        if (typeof data.flipDownPrompt === "string") qrState.flipDownPrompt = data.flipDownPrompt;
        if (typeof data.flipResultUrl === "string") qrState.flipResultUrl = data.flipResultUrl;
        qrEncodedCache = null;
      },
      unmount() {
        qrRenderToken++;
      }
    });

    window.CreativeLabs.registerModule({
      id: "explode-view",
      category: "magic",
      badge: "爆炸拆解",
      title: "万物爆炸拆解 / X 光图鉴",
      desc: "上传或 AI 生成实物照片，自动 VLM 识图拆解 6 层结构部件，8 大美学风格 + 激光扫光对比与 6 秒变身视频",
      init(core) {
        explodeCore = core;
      },
      render(host, core) {
        renderExplodeModule(host, core);
      },
      collectImages() {
        if (!explodeState.resultUrl) return [];
        return [{
          url: explodeState.resultUrl,
          name: `万物爆炸拆解-${explodeCore?.sanitizeName?.(explodeState.subject, "explode") || "explode"}`
        }];
      },
      clearOutputs() {
        stopExplodePreviewAnim();
        explodeState.resultUrl = "";
        explodeState.status = "";
        explodeResultImg = null;
        explodeResultImgUrl = "";
      },
      getPersistData() {
        return {
          photoUrl: explodeState.photoUrl && !explodeState.photoUrl.startsWith("blob:") ? explodeState.photoUrl : "",
          photoName: explodeState.photoName,
          photoAssetId: explodeState.photoAssetId,
          autoVision: explodeState.autoVision,
          protoPrompt: explodeState.protoPrompt,
          subject: explodeState.subject,
          title: explodeState.title,
          subtitle: explodeState.subtitle,
          summary: explodeState.summary,
          style: explodeState.style,
          customStylePrompt: explodeState.customStylePrompt,
          size: explodeState.size,
          useSourceImg: explodeState.useSourceImg,
          parts: explodeState.parts,
          resultUrl: explodeState.resultUrl,
          progress: explodeState.progress,
          showHud: explodeState.showHud
        };
      },
      hydratePersistData(data) {
        if (!data || typeof data !== "object") return;
        if (typeof data.photoUrl === "string" && !data.photoUrl.startsWith("blob:")) explodeState.photoUrl = data.photoUrl;
        if (typeof data.photoName === "string") explodeState.photoName = data.photoName;
        if (typeof data.photoAssetId === "string") explodeState.photoAssetId = data.photoAssetId;
        if (typeof data.autoVision === "boolean") explodeState.autoVision = data.autoVision;
        if (typeof data.protoPrompt === "string") explodeState.protoPrompt = data.protoPrompt;
        if (typeof data.subject === "string") explodeState.subject = data.subject;
        if (typeof data.title === "string") explodeState.title = data.title;
        if (typeof data.subtitle === "string") explodeState.subtitle = data.subtitle;
        if (typeof data.summary === "string") explodeState.summary = data.summary;
        if (EXPLODE_STYLES.some(s => s.id === data.style)) explodeState.style = data.style;
        if (data.size === "1024x1360" || data.size === "1024x1024") explodeState.size = data.size;
        if (typeof data.useSourceImg === "boolean") explodeState.useSourceImg = data.useSourceImg;
        if (Array.isArray(data.parts)) {
          explodeState.parts = data.parts.slice(0, 12).map(p => ({
            name: String(p?.name || "").trim(),
            spec: String(p?.spec || "").trim(),
            note: String(p?.note || "").trim()
          }));
        }
        if (typeof data.resultUrl === "string") explodeState.resultUrl = data.resultUrl;
        if (Number.isFinite(Number(data.progress))) {
          explodeState.progress = Math.max(0, Math.min(100, Math.round(Number(data.progress))));
        }
        if (typeof data.showHud === "boolean") explodeState.showHud = data.showHud;
      },
      unmount() {
        explodeRenderToken++;
        stopExplodePreviewAnim();
      }
    });
  }
})();
