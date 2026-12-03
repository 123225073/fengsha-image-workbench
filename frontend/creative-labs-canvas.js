/* ==========================================================================
   风沙生图工作台 · 创意玩法中心 4.0 扩展模块（画布拆层 & 顶级视觉信息图）
   通过 window.CreativeLabs.registerModule 注册两大前沿互动模块：
   1. magic-stage        —— 单图拆层魔术画板 & 裸眼 3D
   2. visual-infographic —— 一图看懂万物 · 顶级视觉信息图
   ========================================================================== */

(() => {
  if (!window.CreativeLabs || typeof window.CreativeLabs.registerModule !== "function") {
    return;
  }

  /* -------------------- 共享工具与样式注入 -------------------- */
  let stylesInjected = false;

  function ensureModuleStyles() {
    if (stylesInjected || document.getElementById("creative-labs-canvas-style")) {
      stylesInjected = true;
      return;
    }
    stylesInjected = true;
    const style = document.createElement("style");
    style.id = "creative-labs-canvas-style";
    style.textContent = `
      /* ===== Module 1: magic-stage (.labs-magic-*) ===== */
      .labs-magic-source-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px 14px;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        padding: 10px 14px;
        border-radius: 13px;
        border: 1px solid rgba(216, 242, 162, 0.24);
        background: linear-gradient(135deg, rgba(14, 25, 30, 0.92), rgba(9, 15, 19, 0.88));
        overflow: hidden;
      }
      .labs-magic-source-lead {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .labs-magic-source-thumb {
        width: 38px;
        height: 38px;
        border-radius: 9px;
        object-fit: cover;
        border: 1px solid rgba(216, 242, 162, 0.4);
        background: #060b0e;
        flex-shrink: 0;
      }
      .labs-magic-upload-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 13px;
        border-radius: 999px;
        border: 1px solid rgba(216, 242, 162, 0.55);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.22), rgba(108, 232, 198, 0.16));
        color: #f3fde0;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: transform 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
      }
      .labs-magic-upload-btn:hover {
        transform: translateY(-1px);
        border-color: var(--accent);
        box-shadow: 0 6px 18px rgba(216, 242, 162, 0.18);
      }
      .labs-magic-upload-btn input {
        display: none;
      }
      .labs-magic-asset-strip {
        display: flex;
        align-items: center;
        gap: 7px;
        flex: 1 1 280px;
        min-width: 0;
        overflow-x: auto;
        padding: 2px 0;
        scrollbar-width: thin;
      }
      .labs-magic-asset-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px 4px 4px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.04);
        color: var(--fg);
        font-size: 12px;
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 140ms ease, background-color 140ms ease, transform 140ms ease;
      }
      .labs-magic-asset-chip:hover {
        border-color: var(--border-bright);
        transform: translateY(-1px);
      }
      .labs-magic-asset-chip.is-active {
        border-color: var(--accent);
        background: rgba(216, 242, 162, 0.16);
        color: var(--accent);
      }
      .labs-magic-asset-chip img {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        object-fit: cover;
        flex-shrink: 0;
        background: #060b0e;
      }
      .labs-magic-asset-chip span {
        max-width: 96px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .labs-magic-steps {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 8px;
        padding: 9px 13px;
        border-radius: 12px;
        border: 1px solid rgba(108, 232, 198, 0.24);
        background: linear-gradient(90deg, rgba(12, 24, 28, 0.88), rgba(9, 16, 20, 0.82));
      }
      .labs-magic-step {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.03);
        color: var(--muted);
        font-size: 12px;
        line-height: 1.3;
        white-space: nowrap;
      }
      .labs-magic-step.is-done {
        border-color: rgba(108, 232, 198, 0.36);
        background: rgba(108, 232, 198, 0.11);
        color: #bdf7e7;
      }
      .labs-magic-step.is-active {
        border-color: rgba(216, 242, 162, 0.62);
        background: rgba(216, 242, 162, 0.16);
        color: var(--accent);
        box-shadow: 0 0 14px rgba(216, 242, 162, 0.15);
        font-weight: 600;
      }
      .labs-magic-step-arrow {
        color: rgba(108, 232, 198, 0.55);
        font-size: 12px;
        user-select: none;
      }
      .labs-magic-playbooks {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 900px) {
        .labs-magic-playbooks {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      .labs-magic-playbook {
        display: grid;
        gap: 4px;
        padding: 11px 13px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: rgba(12, 22, 26, 0.78);
        color: var(--fg);
        text-align: left;
        cursor: pointer;
        transition: border-color 160ms ease, background-color 160ms ease, transform 160ms ease, box-shadow 160ms ease;
      }
      .labs-magic-playbook:hover {
        border-color: rgba(216, 242, 162, 0.45);
        background: rgba(216, 242, 162, 0.08);
        transform: translateY(-1px);
      }
      .labs-magic-playbook.is-active {
        border-color: var(--accent);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.16), rgba(108, 232, 198, 0.10));
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(216, 242, 162, 0.25);
      }
      .labs-magic-playbook strong {
        font-size: 13.5px;
        color: var(--fg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .labs-magic-playbook.is-active strong {
        color: var(--accent);
      }
      .labs-magic-playbook span {
        font-size: 11.5px;
        line-height: 1.45;
        color: var(--muted);
      }
      .labs-magic-chip-ideas {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .labs-magic-chip-ideas button {
        padding: 3px 9px;
        border-radius: 999px;
        border: 1px solid rgba(108, 232, 198, 0.3);
        background: rgba(108, 232, 198, 0.08);
        color: #c5f7ea;
        font-size: 11.5px;
        cursor: pointer;
        transition: all 140ms ease;
      }
      .labs-magic-chip-ideas button:hover {
        border-color: var(--accent);
        background: rgba(216, 242, 162, 0.16);
        color: var(--accent);
      }
      .labs-magic-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: rgba(9, 15, 19, 0.86);
      }
      .labs-magic-toolbar [aria-pressed="true"],
      .labs-magic-panel-card [aria-pressed="true"] {
        border-color: var(--accent);
        background: rgba(216, 242, 162, 0.16);
        color: var(--accent);
      }
      .labs-magic-instant-btn {
        border-color: rgba(108, 232, 198, 0.5) !important;
        background: linear-gradient(135deg, rgba(108, 232, 198, 0.2), rgba(216, 242, 162, 0.16)) !important;
        color: #e6fff7 !important;
        font-weight: 600;
      }
      .labs-magic-instant-btn:hover {
        border-color: var(--accent-2) !important;
        box-shadow: 0 6px 18px rgba(108, 232, 198, 0.2);
      }
      .labs-magic-stage {
        position: relative;
        min-height: 360px;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        padding: 12px;
        touch-action: none;
        user-select: none;
        border-radius: 14px;
        transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
      }
      .labs-magic-stage.is-drop-hover {
        border-color: var(--accent) !important;
        box-shadow: 0 0 0 2px rgba(216, 242, 162, 0.35), inset 0 0 40px rgba(216, 242, 162, 0.12);
      }
      .labs-magic-drop-overlay {
        position: absolute;
        inset: 10px;
        z-index: 8;
        display: none;
        place-items: center;
        border-radius: 12px;
        border: 2px dashed var(--accent);
        background: rgba(7, 15, 18, 0.78);
        backdrop-filter: blur(6px);
        color: var(--accent);
        font-size: 15px;
        font-weight: 600;
        pointer-events: none;
      }
      .labs-magic-stage.is-drop-hover .labs-magic-drop-overlay {
        display: grid;
      }
      .labs-magic-canvas {
        display: block;
        width: 100%;
        max-width: 100%;
        max-height: min(62vh, 540px);
        height: auto;
        aspect-ratio: 960 / 680;
        object-fit: contain;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.65);
        background: #060b0e;
      }
      .labs-magic-canvas.is-mode-select { cursor: grab; }
      .labs-magic-canvas.is-mode-select.is-dragging { cursor: grabbing; }
      .labs-magic-canvas.is-mode-cutout { cursor: crosshair; }
      .labs-magic-canvas.is-mode-doodle { cursor: crosshair; }
      .labs-magic-canvas.is-mode-3d { cursor: move; }
      .labs-magic-hud {
        position: absolute;
        left: 22px;
        top: 22px;
        z-index: 4;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        max-width: calc(100% - 44px);
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(108, 232, 198, 0.34);
        background: rgba(7, 13, 16, 0.84);
        backdrop-filter: blur(8px);
        color: #dffaf1;
        font-size: 12px;
        pointer-events: none;
      }
      .labs-magic-drop-hint {
        position: absolute;
        right: 22px;
        bottom: 22px;
        z-index: 4;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(7, 13, 16, 0.82);
        color: var(--muted);
        font-size: 11px;
        pointer-events: none;
      }
      .labs-magic-doodle-bar {
        display: grid;
        gap: 11px;
        padding: 13px 14px;
        border-radius: 13px;
        border: 1px solid rgba(216, 242, 162, 0.25);
        background: rgba(11, 20, 23, 0.82);
      }
      .labs-magic-swatches {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .labs-magic-swatch {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.04);
        color: var(--fg);
        font-size: 12px;
        line-height: 1.2;
        white-space: nowrap;
        flex-shrink: 0;
        cursor: pointer;
        transition: border-color 140ms, transform 140ms, background-color 140ms;
      }
      .labs-magic-swatch:hover {
        transform: translateY(-1px);
        border-color: var(--border-bright);
      }
      .labs-magic-swatch.is-active {
        border-color: var(--accent);
        background: rgba(216, 242, 162, 0.15);
        color: var(--accent);
      }
      .labs-magic-swatch-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        flex-shrink: 0;
        box-shadow: 0 0 8px currentColor;
      }
      .labs-magic-doodle-prompt-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 8px;
        align-items: center;
      }
      .labs-magic-panel-card {
        display: grid;
        gap: 11px;
        padding: 13px 14px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: rgba(10, 17, 21, 0.8);
      }
      .labs-magic-layer-list {
        display: grid;
        gap: 8px;
        max-height: 250px;
        overflow-y: auto;
        padding-right: 4px;
        scrollbar-width: thin;
      }
      .labs-magic-layer-item {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: 9px;
        padding: 9px 10px;
        border-radius: 11px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.03);
        cursor: pointer;
        transition: border-color 140ms, background-color 140ms;
      }
      .labs-magic-layer-item.is-selected {
        border-color: var(--accent);
        background: rgba(216, 242, 162, 0.12);
      }
      .labs-magic-layer-item.is-hidden {
        opacity: 0.52;
      }
      .labs-magic-layer-name {
        width: 100%;
        min-width: 0;
        min-height: 30px !important;
        padding: 4px 8px !important;
        font-size: 12px !important;
      }
      .labs-magic-layer-meta {
        font-size: 11px;
        color: var(--muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .labs-magic-layer-actions {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }
      .labs-magic-slider-grid {
        display: grid;
        gap: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--border);
      }
      .labs-magic-slider-row {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr) 52px;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--muted);
      }
      .labs-magic-slider-row span {
        white-space: nowrap;
      }
      .labs-magic-slider-row input[type="range"] {
        width: 100%;
        min-width: 0;
        margin: 0;
        accent-color: var(--accent);
      }
      .labs-magic-slider-row output {
        text-align: right;
        font: 600 11px/1.2 monospace;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        color: var(--accent);
      }
      .labs-magic-output-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      .labs-magic-media-box {
        position: relative;
        min-height: 260px;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid var(--border);
        background: #070c0f;
        display: grid;
        place-items: center;
      }
      .labs-magic-media-box img,
      .labs-magic-media-box video {
        width: 100%;
        max-height: 400px;
        object-fit: contain;
        display: block;
      }
      .labs-magic-progress {
        height: 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }
      .labs-magic-progress-bar {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, var(--accent-2), var(--accent));
        transition: width 100ms linear;
      }

      /* ===== Module 2: visual-infographic (.labs-info-*) ===== */
      .labs-info-top-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.18fr) minmax(300px, 0.82fr);
        gap: 16px;
        align-items: start;
      }
      .labs-info-box {
        display: grid;
        gap: 12px;
        padding: 15px 16px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: rgba(10, 17, 21, 0.78);
      }
      .labs-info-ref-box {
        display: grid;
        gap: 10px;
        padding: 11px 12px;
        border-radius: 12px;
        border: 1px dashed rgba(255, 255, 255, 0.16);
        background: rgba(7, 13, 17, 0.74);
        transition: border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
      }
      .labs-info-ref-box.is-enabled {
        border-style: solid;
        border-color: rgba(108, 232, 198, 0.34);
        background: rgba(10, 21, 24, 0.82);
      }
      .labs-info-ref-box.is-drop-hover {
        border-style: dashed;
        border-color: var(--accent);
        box-shadow: 0 0 0 2px rgba(216, 242, 162, 0.25);
        background: rgba(17, 30, 26, 0.9);
      }
      .labs-info-ref-preview {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .labs-info-ref-meta {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .labs-info-ref-thumb {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: #060b0e;
        flex-shrink: 0;
      }
      .labs-info-ref-name {
        font-size: 12px;
        font-weight: 600;
        color: var(--fg);
        max-width: 190px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .labs-info-motif-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }
      .labs-info-motif-card {
        display: grid;
        gap: 6px;
        align-content: start;
        padding: 12px 11px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: rgba(13, 21, 26, 0.84);
        color: var(--fg);
        text-align: left;
        cursor: pointer;
        transition: transform 150ms ease, border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
      }
      .labs-info-motif-card:hover {
        transform: translateY(-2px);
        border-color: var(--border-bright);
      }
      .labs-info-motif-card.is-active {
        border-color: var(--accent);
        background: linear-gradient(145deg, rgba(216, 242, 162, 0.16), rgba(14, 24, 28, 0.94));
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.38);
      }
      .labs-info-motif-swatch {
        display: flex;
        gap: 4px;
      }
      .labs-info-motif-swatch i {
        width: 16px;
        height: 6px;
        border-radius: 999px;
        display: inline-block;
      }
      .labs-info-motif-card strong {
        font-size: 13px;
        line-height: 1.35;
      }
      .labs-info-motif-card span {
        font-size: 11px;
        line-height: 1.45;
        color: var(--muted);
      }
      .labs-info-blueprint-meta {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .labs-info-sections-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
        gap: 14px;
      }
      .labs-info-section-card {
        display: grid;
        gap: 10px;
        align-content: start;
        padding: 14px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: rgba(8, 14, 17, 0.88);
        transition: border-color 140ms ease;
      }
      .labs-info-section-card:focus-within {
        border-color: rgba(216, 242, 162, 0.45);
      }
      .labs-info-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .labs-info-sec-actions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .labs-info-sec-icon-btn {
        min-width: 28px;
        height: 28px;
        padding: 0 7px !important;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px !important;
        line-height: 1;
      }
      .labs-info-sec-field {
        display: grid;
        gap: 4px;
      }
      .labs-info-sec-field-label {
        font-size: 11px;
        color: var(--muted);
        line-height: 1.2;
      }
      .labs-info-section-card .input,
      .labs-info-section-card .textarea {
        width: 100%;
        min-width: 0;
        font-size: 12px;
      }
      .labs-info-section-card .textarea {
        min-height: 76px;
        line-height: 1.5;
        resize: vertical;
      }
      .labs-info-single-stage {
        display: grid;
        place-items: center;
        min-height: 360px;
        padding: 16px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: #070c0f;
      }
      .labs-info-single-stage img {
        max-width: 100%;
        max-height: 760px;
        border-radius: 10px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
        display: block;
      }
      .labs-info-carousel-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }
      .labs-info-card-slot {
        display: grid;
        gap: 9px;
        padding: 10px;
        border-radius: 13px;
        border: 1px solid var(--border);
        background: rgba(10, 17, 21, 0.85);
      }
      .labs-info-card-preview {
        aspect-ratio: 1024 / 1360;
        border-radius: 10px;
        overflow: hidden;
        background: #070c0f;
        display: grid;
        place-items: center;
      }
      .labs-info-card-preview img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      @media (max-width: 1040px) {
        .labs-info-motif-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .labs-info-carousel-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 900px) {
        .labs-magic-output-grid,
        .labs-info-top-grid,
        .labs-info-blueprint-meta { grid-template-columns: 1fr; }
      }
      @media (max-width: 640px) {
        .labs-magic-doodle-prompt-row { grid-template-columns: 1fr; }
        .labs-info-carousel-grid { grid-template-columns: 1fr; }
      }
      @media (max-width: 520px) {
        .labs-info-motif-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.prepend(style);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function nextUid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  /* ==========================================================================
     MODULE 1: 单图拆层魔术画板 & 裸眼 3D (magic-stage)
     ========================================================================== */
  const MAGIC_W = 960;
  const MAGIC_H = 680;

  const DOODLE_COLORS = [
    {id: "gold", name: "金光", hex: "#ffd24c"},
    {id: "cyan", name: "青霓虹", hex: "#3df5d6"},
    {id: "crimson", name: "绯红", hex: "#ff4d79"},
    {id: "white", name: "纯白", hex: "#ffffff"},
    {id: "emerald", name: "翠绿", hex: "#62eb7d"},
    {id: "sky", name: "天蓝", hex: "#52b2ff"}
  ];

  const CAMERA_MOVES = [
    {id: "dolly", name: "电影推轨推进", desc: "镜头丝滑推进，前景掠过增强纵深"},
    {id: "orbit", name: "微幅环绕摇移", desc: "优雅椭圆轨道环绕，立体视差显著"},
    {id: "float", name: "呼吸悬浮", desc: "电影感失重悬浮呼吸与轻柔摇曳"},
    {id: "vertigo", name: "希区柯克变焦", desc: "前景后景反向伸缩的经典滑动变焦"}
  ];

  const magicState = {
    sourceUrl: "",
    sourceImgRef: null,
    origCanvas: null,
    patchedCanvas: null,
    fallbackFgCanvas: null,
    photoRect: {x: 0, y: 0, w: MAGIC_W, h: MAGIC_H},

    mode: "select", // select | cutout | doodle
    layers: [], // {id, name, kind, canvas, x, y, origX, origY, w, h, scale, rot, z, visible}
    selectedLayerId: "",
    layerSeq: 1,

    doodles: [], // {color, colorName, size, points:[{x,y}]}
    doodleColor: DOODLE_COLORS[0].hex,
    doodleSize: 16,
    doodlePrompt: "",
    polishBusy: false,
    polishStartAt: 0,

    cutoutBusy: false,
    cutoutStartAt: 0,
    aiCutoutUrl: "",

    fuseBusy: false,
    fuseStartAt: 0,
    fuseResultUrl: "",

    preview3D: false,
    parallaxControl: "auto", // mouse | auto
    cameraMove: "dolly",
    parallaxIntensity: 1.0,
    autoDepthFallback: true,

    recording: false,
    recordProgress: 0,
    videoUrl: "",
    videoBlob: null,
    videoExt: "mp4",

    status: ""
  };

  let magicCore = null;
  let magicMountToken = 0;
  let magicRafId = 0;
  let magicLiveCanvas = null;
  let magicMouseTarget = {x: 0, y: 0};
  let magicMouseSmooth = {x: 0, y: 0};
  let magicDrag = null; // {type: 'layer'|'marquee'|'doodle', ...}
  let magicPreviewStart = 0;

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function buildMagicBaseCanvases(img) {
    const orig = makeCanvas(MAGIC_W, MAGIC_H);
    const ctx = orig.getContext("2d");

    ctx.fillStyle = "#080e12";
    ctx.fillRect(0, 0, MAGIC_W, MAGIC_H);

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      // 柔和的同源环境虚化铺底，避免非 960:680 原图出现生硬黑边
      const coverScale = Math.max(MAGIC_W / img.naturalWidth, MAGIC_H / img.naturalHeight) * 1.08;
      const cw = img.naturalWidth * coverScale;
      const ch = img.naturalHeight * coverScale;
      ctx.save();
      ctx.filter = "blur(24px) brightness(0.55) saturate(1.15)";
      ctx.drawImage(img, (MAGIC_W - cw) / 2, (MAGIC_H - ch) / 2, cw, ch);
      ctx.restore();

      // 完整呈现原图（contain 适应画布，确保画面内容不被裁切）
      const fitScale = Math.min(MAGIC_W / img.naturalWidth, MAGIC_H / img.naturalHeight);
      const dw = Math.round(img.naturalWidth * fitScale);
      const dh = Math.round(img.naturalHeight * fitScale);
      const dx = Math.round((MAGIC_W - dw) / 2);
      const dy = Math.round((MAGIC_H - dh) / 2);
      ctx.drawImage(img, dx, dy, dw, dh);
      magicState.photoRect = {x: dx, y: dy, w: dw, h: dh};
    } else {
      const grad = ctx.createRadialGradient(MAGIC_W / 2, MAGIC_H * 0.4, 40, MAGIC_W / 2, MAGIC_H / 2, MAGIC_W * 0.7);
      grad.addColorStop(0, "#152a30");
      grad.addColorStop(1, "#060b0e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, MAGIC_W, MAGIC_H);
      magicState.photoRect = {x: 0, y: 0, w: MAGIC_W, h: MAGIC_H};
    }

    const patched = makeCanvas(MAGIC_W, MAGIC_H);
    patched.getContext("2d").drawImage(orig, 0, 0);

    // 预生成「自动中心主体微景深演示」前景羽化层（无拆层时也能立刻展现 3D 视差）
    const fg = makeCanvas(MAGIC_W, MAGIC_H);
    const fctx = fg.getContext("2d");
    fctx.drawImage(orig, 0, 0);
    fctx.globalCompositeOperation = "destination-in";
    const pr = magicState.photoRect;
    const cx = pr.x + pr.w * 0.5;
    const cy = pr.y + pr.h * 0.48;
    const rx = Math.max(120, pr.w * 0.40);
    const ry = Math.max(120, pr.h * 0.44);
    fctx.save();
    fctx.translate(cx, cy);
    fctx.scale(1, ry / rx);
    const rg = fctx.createRadialGradient(0, 0, rx * 0.34, 0, 0, rx);
    rg.addColorStop(0, "rgba(0,0,0,1)");
    rg.addColorStop(0.62, "rgba(0,0,0,0.94)");
    rg.addColorStop(0.86, "rgba(0,0,0,0.35)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = rg;
    fctx.beginPath();
    fctx.arc(0, 0, rx, 0, Math.PI * 2);
    fctx.fill();
    fctx.restore();
    fctx.globalCompositeOperation = "source-over";

    magicState.origCanvas = orig;
    magicState.patchedCanvas = patched;
    magicState.fallbackFgCanvas = fg;
  }

  function syncMagicSourceIfNeeded(core) {
    const url = core.state.sourceUrl || "";
    const img = core.state.img || null;
    const isNewImageObj = Boolean(img && magicState.sourceImgRef && magicState.sourceImgRef !== img);
    const needsBuild = !magicState.origCanvas || (img && magicState.sourceImgRef !== img);
    if (isNewImageObj) {
      // 仅当真正切换到新照片对象时清空旧拆层与涂鸦（避免上传后 blob -> /api/assets URL 升级误清）
      magicState.layers = [];
      magicState.selectedLayerId = "";
      magicState.doodles = [];
      magicState.layerSeq = 1;
    }
    magicState.sourceUrl = url;
    if (needsBuild) {
      magicState.sourceImgRef = img;
      buildMagicBaseCanvases(img);
    }
  }

  function createSoftCutoutAndPatch(rx, ry, rw, rh) {
    if (!magicState.patchedCanvas) return null;
    const x = clamp(Math.round(rx), 0, MAGIC_W - 24);
    const y = clamp(Math.round(ry), 0, MAGIC_H - 24);
    const w = clamp(Math.round(rw), 24, MAGIC_W - x);
    const h = clamp(Math.round(rh), 24, MAGIC_H - y);

    // 1. 从底图截取羽化独立前景图层
    const cut = makeCanvas(w, h);
    const cctx = cut.getContext("2d");
    cctx.drawImage(magicState.patchedCanvas, x, y, w, h, 0, 0, w, h);

    // 生成柔焦圆角遮罩
    const mask = makeCanvas(w, h);
    const mctx = mask.getContext("2d");
    const feather = Math.max(4, Math.min(16, Math.round(Math.min(w, h) * 0.10)));
    const rad = Math.min(26, Math.round(Math.min(w, h) * 0.16));
    mctx.save();
    mctx.filter = `blur(${Math.max(3, Math.round(feather * 0.65))}px)`;
    mctx.fillStyle = "#ffffff";
    magicCore.roundRectPath(mctx, feather, feather, Math.max(4, w - feather * 2), Math.max(4, h - feather * 2), rad);
    mctx.fill();
    mctx.restore();

    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(mask, 0, 0);
    cctx.globalCompositeOperation = "source-over";

    // 2. 平滑环境边缘采样修补底图空缺处
    const pctx = magicState.patchedCanvas.getContext("2d");
    const pad = 10;
    const sx = Math.max(0, x - pad);
    const sy = Math.max(0, y - pad);
    const sw = Math.min(MAGIC_W - sx, w + pad * 2);
    const sh = Math.min(MAGIC_H - sy, h + pad * 2);
    const srcImg = pctx.getImageData(sx, sy, sw, sh);
    const sd = srcImg.data;
    const getPx = (px, py) => {
      const cx = clamp(px, 0, sw - 1);
      const cy = clamp(py, 0, sh - 1);
      const idx = (cy * sw + cx) * 4;
      return [sd[idx], sd[idx + 1], sd[idx + 2]];
    };

    const patchCanvas = makeCanvas(w, h);
    const patchCtx = patchCanvas.getContext("2d");
    const outImg = patchCtx.createImageData(w, h);
    const od = outImg.data;
    const offX = x - sx;
    const offY = y - sy;
    const topY = Math.max(0, offY - 3);
    const botY = Math.min(sh - 1, offY + h + 2);
    const leftX = Math.max(0, offX - 3);
    const rightX = Math.min(sw - 1, offX + w + 2);

    for (let j = 0; j < h; j++) {
      const ty = (j + 0.5) / h;
      const ly = clamp(offY + j, 0, sh - 1);
      const pL = getPx(leftX, ly);
      const pR = getPx(rightX, ly);
      for (let i = 0; i < w; i++) {
        const tx = (i + 0.5) / w;
        const lx = clamp(offX + i, 0, sw - 1);
        const pT = getPx(lx, topY);
        const pB = getPx(lx, botY);

        const wL = 1 / (tx + 0.08);
        const wR = 1 / (1 - tx + 0.08);
        const wT = 1 / (ty + 0.08);
        const wB = 1 / (1 - ty + 0.08);
        const wSum = wL + wR + wT + wB;

        const idx = (j * w + i) * 4;
        od[idx] = Math.round((pL[0] * wL + pR[0] * wR + pT[0] * wT + pB[0] * wB) / wSum);
        od[idx + 1] = Math.round((pL[1] * wL + pR[1] * wR + pT[1] * wT + pB[1] * wB) / wSum);
        od[idx + 2] = Math.round((pL[2] * wL + pR[2] * wR + pT[2] * wT + pB[2] * wB) / wSum);
        od[idx + 3] = 255;
      }
    }
    patchCtx.putImageData(outImg, 0, 0);

    // 柔和模糊修补区域并自然贴回底图（使用偏移绘制规避边界负坐标裁剪异常）
    const blurPad = 14;
    const blurred = makeCanvas(w + blurPad * 2, h + blurPad * 2);
    const bctx = blurred.getContext("2d");
    bctx.fillStyle = "#080e12";
    bctx.fillRect(0, 0, blurred.width, blurred.height);
    bctx.drawImage(magicState.patchedCanvas, -x + blurPad, -y + blurPad);
    bctx.drawImage(patchCanvas, blurPad, blurPad);

    const smooth = makeCanvas(w, h);
    const sctx = smooth.getContext("2d");
    sctx.filter = "blur(10px)";
    sctx.drawImage(blurred, -blurPad, -blurPad);
    sctx.filter = "none";

    // 对修补块应用轻微边缘羽化，避免与原背景产生方框硬边
    sctx.globalCompositeOperation = "destination-in";
    const pMask = makeCanvas(w, h);
    const pmctx = pMask.getContext("2d");
    pmctx.filter = "blur(4px)";
    pmctx.fillStyle = "#ffffff";
    magicCore.roundRectPath(pmctx, 2, 2, Math.max(4, w - 4), Math.max(4, h - 4), 10);
    pmctx.fill();
    sctx.drawImage(pMask, 0, 0);
    sctx.globalCompositeOperation = "source-over";

    pctx.drawImage(smooth, x, y);

    const layer = {
      id: nextUid("layer"),
      name: `拆层 ${magicState.layerSeq++}`,
      kind: "cutout",
      canvas: cut,
      x: x + w / 2,
      y: y + h / 2,
      origX: x + w / 2,
      origY: y + h / 2,
      w,
      h,
      scale: 1,
      rot: 0,
      z: clamp(0.45 + (magicState.layers.length % 4) * 0.12, -1, 1),
      visible: true
    };
    magicState.layers.push(layer);
    magicState.selectedLayerId = layer.id;
    return layer;
  }

  // 一键智能拆出中心主体前景层（柔和椭圆羽化 + 背景柔焦环境修补 + 立刻 Z +0.72 立体浮起）
  function extractAutoCenterForegroundLayer() {
    if (!magicState.patchedCanvas || !magicState.origCanvas) return null;
    const existing = magicState.layers.find(l => l.kind === "auto-center");
    if (existing) {
      existing.visible = true;
      magicState.selectedLayerId = existing.id;
      return {layer: existing, reused: true};
    }

    const pr = magicState.photoRect || {x: 0, y: 0, w: MAGIC_W, h: MAGIC_H};
    const w = clamp(Math.round(pr.w * 0.60), 140, MAGIC_W - 24);
    const h = clamp(Math.round(pr.h * 0.72), 140, MAGIC_H - 24);
    const x = clamp(Math.round(pr.x + (pr.w - w) / 2), 12, MAGIC_W - w - 12);
    const y = clamp(Math.round(pr.y + (pr.h - h) * 0.46), 12, MAGIC_H - h - 12);

    // 1. 提取中心椭圆柔和羽化前景层
    const cut = makeCanvas(w, h);
    const cctx = cut.getContext("2d");
    cctx.drawImage(magicState.patchedCanvas, x, y, w, h, 0, 0, w, h);

    const mask = makeCanvas(w, h);
    const mctx = mask.getContext("2d");
    const rx = w * 0.5;
    const ry = h * 0.5;
    mctx.save();
    mctx.translate(rx, ry);
    mctx.scale(1, ry / Math.max(1, rx));
    const grad = mctx.createRadialGradient(0, 0, rx * 0.36, 0, 0, rx);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.62, "rgba(0,0,0,0.95)");
    grad.addColorStop(0.84, "rgba(0,0,0,0.42)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    mctx.fillStyle = grad;
    mctx.beginPath();
    mctx.arc(0, 0, rx, 0, Math.PI * 2);
    mctx.fill();
    mctx.restore();

    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(mask, 0, 0);
    cctx.globalCompositeOperation = "source-over";

    // 2. 柔化修补底图中心椭圆区域，减少 3D 视差移动时的双影
    const pctx = magicState.patchedCanvas.getContext("2d");
    const blurPad = 24;
    const blurred = makeCanvas(w + blurPad * 2, h + blurPad * 2);
    const bctx = blurred.getContext("2d");
    bctx.fillStyle = "#080e12";
    bctx.fillRect(0, 0, blurred.width, blurred.height);
    bctx.drawImage(magicState.patchedCanvas, -x + blurPad, -y + blurPad);

    const softBg = makeCanvas(w, h);
    const sctx = softBg.getContext("2d");
    sctx.filter = "blur(18px) brightness(0.95)";
    sctx.drawImage(blurred, -blurPad, -blurPad);
    sctx.filter = "none";
    sctx.globalCompositeOperation = "destination-in";
    sctx.drawImage(mask, 0, 0);
    sctx.globalCompositeOperation = "source-over";
    pctx.drawImage(softBg, x, y);

    const layer = {
      id: nextUid("auto-fg"),
      name: "中心主体层",
      kind: "auto-center",
      canvas: cut,
      x: x + w / 2,
      y: y + h / 2,
      origX: x + w / 2,
      origY: y + h / 2,
      w,
      h,
      scale: 1,
      rot: 0,
      z: 0.72,
      visible: true
    };
    magicState.layers.push(layer);
    magicState.selectedLayerId = layer.id;
    return {layer, reused: false};
  }

  // BFS 边缘漫水透明化（清除 AI 抠图返回的纯白/纯色棚拍背景，保留主体内部高光）
  function extractForegroundCanvasFromAiImage(img) {
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(32, Math.round((img.naturalWidth || 512) * scale));
    const h = Math.max(32, Math.round((img.naturalHeight || 512) * scale));
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // 检测是否已经具备原生透明背景
    let transparentEdge = 0;
    const edgeSamples = [0, w - 1, (h - 1) * w, h * w - 1, Math.floor(w / 2), (h - 1) * w + Math.floor(w / 2)];
    for (const p of edgeSamples) {
      if (data[p * 4 + 3] < 24) transparentEdge++;
    }

    if (transparentEdge < 3) {
      // 取四角中位数/均值作为背景参考色
      const corners = [0, w - 1, (h - 1) * w, h * w - 1];
      let bgR = 0, bgG = 0, bgB = 0;
      for (const idx of corners) {
        bgR += data[idx * 4];
        bgG += data[idx * 4 + 1];
        bgB += data[idx * 4 + 2];
      }
      bgR /= 4;
      bgG /= 4;
      bgB /= 4;

      const total = w * h;
      const visited = new Uint8Array(total);
      const isBg = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const distToBg = pos => {
        const i = pos * 4;
        const dr = data[i] - bgR;
        const dg = data[i + 1] - bgG;
        const db = data[i + 2] - bgB;
        return Math.sqrt(dr * dr + dg * dg + db * db);
      };

      const pushIfBg = pos => {
        if (visited[pos]) return;
        const d = distToBg(pos);
        if (d <= 44) {
          visited[pos] = 1;
          isBg[pos] = 1;
          queue[tail++] = pos;
        }
      };

      for (let x = 0; x < w; x++) {
        pushIfBg(x);
        pushIfBg((h - 1) * w + x);
      }
      for (let y = 1; y < h - 1; y++) {
        pushIfBg(y * w);
        pushIfBg(y * w + w - 1);
      }

      while (head < tail) {
        const pos = queue[head++];
        const x = pos % w;
        const y = (pos - x) / w;
        if (x > 0) pushIfBg(pos - 1);
        if (x < w - 1) pushIfBg(pos + 1);
        if (y > 0) pushIfBg(pos - w);
        if (y < h - 1) pushIfBg(pos + w);
      }

      // 将漫水背景置透明，并对邻接边缘 1px 做抗锯齿柔化
      for (let pos = 0; pos < total; pos++) {
        if (isBg[pos]) {
          data[pos * 4 + 3] = 0;
        } else {
          const x = pos % w;
          const y = (pos - x) / w;
          const touchesBg =
            (x > 0 && isBg[pos - 1]) ||
            (x < w - 1 && isBg[pos + 1]) ||
            (y > 0 && isBg[pos - w]) ||
            (y < h - 1 && isBg[pos + w]);
          if (touchesBg) {
            const d = distToBg(pos);
            if (d < 78) {
              const factor = clamp((d - 36) / 42, 0.15, 0.92);
              data[pos * 4 + 3] = Math.round(data[pos * 4 + 3] * factor);
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    // 紧致裁切透明外边距
    let minX = w, minY = h, maxX = 0, maxY = 0;
    let found = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          found = true;
        }
      }
    }
    if (!found) {
      minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    }

    const pad = 6;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

    // 适配画布合适尺寸（最高占画布高度 66%）
    const fit = Math.min(1, (MAGIC_W * 0.62) / cw, (MAGIC_H * 0.68) / ch);
    const fw = Math.max(32, Math.round(cw * fit));
    const fh = Math.max(32, Math.round(ch * fit));
    const out = makeCanvas(fw, fh);
    out.getContext("2d").drawImage(c, cx, cy, cw, ch, 0, 0, fw, fh);
    return out;
  }

  function getSortedVisibleLayers() {
    return magicState.layers
      .filter(l => l.visible)
      .sort((a, b) => a.z - b.z);
  }

  function drawDoodlesOnContext(ctx) {
    if (!magicState.doodles.length) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of magicState.doodles) {
      if (!stroke.points || !stroke.points.length) continue;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.shadowColor = stroke.color;
      ctx.shadowBlur = Math.max(8, stroke.size * 0.85);
      if (stroke.points.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          const prev = stroke.points[i - 1];
          const cur = stroke.points[i];
          const mx = (prev.x + cur.x) / 2;
          const my = (prev.y + cur.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
        }
        const last = stroke.points[stroke.points.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawMagicEditorCanvas(canvas, forExport = false) {
    if (!canvas) return;
    if (canvas.width !== MAGIC_W || canvas.height !== MAGIC_H) {
      canvas.width = MAGIC_W;
      canvas.height = MAGIC_H;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, MAGIC_W, MAGIC_H);

    // 1. 底图
    if (magicState.patchedCanvas) {
      ctx.drawImage(magicState.patchedCanvas, 0, 0);
    }

    // 2. 按 Z 轴从远到近绘制所有独立图层
    const layers = getSortedVisibleLayers();
    for (const layer of layers) {
      ctx.save();
      ctx.translate(layer.x, layer.y);
      ctx.rotate((layer.rot * Math.PI) / 180);
      ctx.scale(layer.scale, layer.scale);
      // 给前景图层添加细腻投影增强立体层次
      if (layer.z > 0.05) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
        ctx.shadowBlur = 14 + layer.z * 14;
        ctx.shadowOffsetY = 6 + layer.z * 8;
      }
      ctx.drawImage(layer.canvas, -layer.w / 2, -layer.h / 2, layer.w, layer.h);
      ctx.restore();
    }

    // 3. 魔术涂鸦层
    drawDoodlesOnContext(ctx);

    if (forExport) return;

    // 4. 编辑态选中框与 Z 景深标签
    if (magicState.mode === "select" && magicState.selectedLayerId) {
      const sel = magicState.layers.find(l => l.id === magicState.selectedLayerId && l.visible);
      if (sel) {
        ctx.save();
        ctx.translate(sel.x, sel.y);
        ctx.rotate((sel.rot * Math.PI) / 180);
        const bw = sel.w * sel.scale;
        const bh = sel.h * sel.scale;
        ctx.strokeStyle = "#d8f2a2";
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
        ctx.setLineDash([]);

        // 四角锚点
        const corners = [[-bw / 2, -bh / 2], [bw / 2, -bh / 2], [bw / 2, bh / 2], [-bw / 2, bh / 2]];
        ctx.fillStyle = "#6ce8c6";
        for (const [cx, cy] of corners) {
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // 顶部标签
        const badgeText = `${sel.name} · Z ${sel.z >= 0 ? "+" : ""}${sel.z.toFixed(2)}`;
        ctx.font = "600 12px system-ui, sans-serif";
        const tw = ctx.measureText(badgeText).width + 18;
        ctx.fillStyle = "rgba(7, 13, 16, 0.88)";
        magicCore.roundRectPath(ctx, -tw / 2, -bh / 2 - 28, tw, 22, 11);
        ctx.fill();
        ctx.strokeStyle = "rgba(216, 242, 162, 0.55)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#d8f2a2";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText, 0, -bh / 2 - 17);
        ctx.restore();
      }
    }

    // 5. 框选拆层选区预览
    if (magicDrag && magicDrag.type === "marquee") {
      const rx = Math.min(magicDrag.startX, magicDrag.curX);
      const ry = Math.min(magicDrag.startY, magicDrag.curY);
      const rw = Math.abs(magicDrag.curX - magicDrag.startX);
      const rh = Math.abs(magicDrag.curY - magicDrag.startY);
      ctx.save();
      ctx.fillStyle = "rgba(108, 232, 198, 0.14)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "#6ce8c6";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.setLineDash([]);
      if (rw > 30 && rh > 20) {
        const dim = `${Math.round(rw)} × ${Math.round(rh)} px`;
        ctx.font = "600 12px monospace";
        const tw = ctx.measureText(dim).width + 14;
        ctx.fillStyle = "rgba(7, 13, 16, 0.88)";
        magicCore.roundRectPath(ctx, rx, Math.max(6, ry - 26), tw, 20, 6);
        ctx.fill();
        ctx.fillStyle = "#6ce8c6";
        ctx.textBaseline = "middle";
        ctx.fillText(dim, rx + 7, Math.max(16, ry - 16));
      }
      ctx.restore();
    }
  }

  function computeCameraPose(progress, moveId, intensity) {
    const t = progress * Math.PI * 2;
    const ease = 0.5 - 0.5 * Math.cos(t); // 0 -> 1 -> 0 无缝循环
    const k = clamp(intensity, 0.2, 2.0);
    if (moveId === "dolly") {
      return {
        camX: Math.sin(t) * 0.42 * k,
        camY: Math.sin(t * 0.5) * 0.16 * k,
        zoom: 1 + ease * 0.11 * k,
        vertigo: 0,
        tilt: Math.sin(t) * 0.8 * k
      };
    }
    if (moveId === "orbit") {
      return {
        camX: Math.sin(t) * 0.85 * k,
        camY: Math.sin(t * 2) * 0.34 * k,
        zoom: 1.04 + Math.cos(t) * 0.03 * k,
        vertigo: 0,
        tilt: Math.cos(t) * 1.1 * k
      };
    }
    if (moveId === "float") {
      return {
        camX: Math.sin(t) * 0.46 * k + Math.cos(t * 2) * 0.14 * k,
        camY: Math.cos(t) * 0.52 * k,
        zoom: 1.03 + Math.sin(t * 2) * 0.025 * k,
        vertigo: 0,
        tilt: Math.sin(t) * 1.4 * k
      };
    }
    // vertigo 希区柯克变焦
    return {
      camX: Math.sin(t) * 0.32 * k,
      camY: Math.sin(t) * 0.12 * k,
      zoom: 1.02,
      vertigo: (ease * 2 - 1) * 0.14 * k,
      tilt: Math.sin(t) * 0.6 * k
    };
  }

  function drawParallaxFrame(canvas, pose, progress = 0) {
    if (!canvas) return;
    if (canvas.width !== MAGIC_W || canvas.height !== MAGIC_H) {
      canvas.width = MAGIC_W;
      canvas.height = MAGIC_H;
    }
    const ctx = canvas.getContext("2d");
    const k = clamp(magicState.parallaxIntensity, 0.2, 2.0);
    const camX = pose.camX || 0;
    const camY = pose.camY || 0;
    const baseZoom = pose.zoom || 1.0;
    const vertigo = pose.vertigo || 0;
    const tiltDeg = pose.tilt || 0;

    ctx.fillStyle = "#05090c";
    ctx.fillRect(0, 0, MAGIC_W, MAGIC_H);

    const visibleLayers = getSortedVisibleLayers();
    const useFallback = visibleLayers.length === 0 && magicState.autoDepthFallback;

    // 1. 远景背景层（带安全出血放大 1.14 防止运镜露黑边）
    if (magicState.patchedCanvas) {
      const bgDepth = -0.58;
      const bgScale = (1.13 + 0.05 * k) * baseZoom * (1 - vertigo * 1.05);
      const bgDx = -camX * 42 * bgDepth;
      const bgDy = -camY * 28 * bgDepth;
      ctx.save();
      ctx.translate(MAGIC_W / 2 + bgDx, MAGIC_H / 2 + bgDy);
      ctx.rotate((tiltDeg * 0.45 * Math.PI) / 180);
      ctx.scale(bgScale, bgScale);
      if (useFallback) {
        ctx.filter = "blur(1.8px) brightness(0.92)";
      }
      ctx.drawImage(magicState.patchedCanvas, -MAGIC_W / 2, -MAGIC_H / 2);
      ctx.restore();
    }

    // 2. 自动中心主体微景深演示（未拆层时立刻呈现震撼裸眼 3D）
    if (useFallback && magicState.fallbackFgCanvas) {
      const fgDepth = 0.72;
      const fgScale = 1.04 * baseZoom * (1 + vertigo * 1.15);
      const fgDx = -camX * 46 * fgDepth;
      const fgDy = -camY * 32 * fgDepth;
      ctx.save();
      ctx.translate(MAGIC_W / 2 + fgDx, MAGIC_H / 2 + fgDy);
      ctx.rotate((tiltDeg * 0.9 * Math.PI) / 180);
      ctx.scale(fgScale, fgScale);
      ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
      ctx.shadowBlur = 28;
      ctx.shadowOffsetX = camX * 14;
      ctx.shadowOffsetY = 10 + camY * 10;
      ctx.drawImage(magicState.fallbackFgCanvas, -MAGIC_W / 2, -MAGIC_H / 2);
      ctx.restore();
    }

    // 3. 用户拆出的所有景深图层（按 Z 轴由远及近 + 动态深度位移与透视缩放）
    for (const layer of visibleLayers) {
      const depth = layer.z; // -1.0 .. +1.0
      const parallaxX = -camX * 58 * depth;
      const parallaxY = -camY * 38 * depth;
      const depthZoom = baseZoom * (1 + vertigo * (depth * 1.35 + 0.15)) * (1 + Math.max(0, depth) * 0.04 * k);
      const px = MAGIC_W / 2 + (layer.x - MAGIC_W / 2) * depthZoom + parallaxX;
      const py = MAGIC_H / 2 + (layer.y - MAGIC_H / 2) * depthZoom + parallaxY;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(((layer.rot + tiltDeg * (0.5 + depth * 0.5)) * Math.PI) / 180);
      ctx.scale(layer.scale * depthZoom, layer.scale * depthZoom);
      if (depth > 0.02) {
        ctx.shadowColor = `rgba(0, 0, 0, ${clamp(0.28 + depth * 0.28, 0.2, 0.58).toFixed(2)})`;
        ctx.shadowBlur = 16 + depth * 22;
        ctx.shadowOffsetX = camX * 16 * depth;
        ctx.shadowOffsetY = 8 + camY * 12 * depth;
      }
      ctx.drawImage(layer.canvas, -layer.w / 2, -layer.h / 2, layer.w, layer.h);
      ctx.restore();
    }

    // 4. 魔术涂鸦跟随前景景深浮动
    if (magicState.doodles.length) {
      ctx.save();
      ctx.translate(MAGIC_W / 2 - camX * 36, MAGIC_H / 2 - camY * 24);
      ctx.scale(baseZoom * (1 + vertigo * 0.5), baseZoom * (1 + vertigo * 0.5));
      ctx.translate(-MAGIC_W / 2, -MAGIC_H / 2);
      drawDoodlesOnContext(ctx);
      ctx.restore();
    }

    // 5. 微妙的电影级前景漂浮光尘与光晕压暗，强化裸眼 3D 空气透视
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const seed = i * 97.31;
      const zMote = 0.55 + (i % 4) * 0.28;
      const mx = ((Math.sin(seed) * 0.5 + 0.5) * MAGIC_W - camX * 75 * zMote + Math.sin(progress * Math.PI * 2 + seed) * 18 + MAGIC_W) % MAGIC_W;
      const my = ((Math.cos(seed * 1.3) * 0.5 + 0.5) * MAGIC_H - camY * 52 * zMote + Math.cos(progress * Math.PI * 2 + seed) * 14 + MAGIC_H) % MAGIC_H;
      const r = 1.6 + (i % 3) * 1.4;
      const gr = ctx.createRadialGradient(mx, my, 0, mx, my, r * 3.2);
      gr.addColorStop(0, i % 2 === 0 ? "rgba(216, 242, 162, 0.34)" : "rgba(108, 232, 198, 0.30)");
      gr.addColorStop(1, "rgba(216, 242, 162, 0)");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(mx, my, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    const vig = ctx.createRadialGradient(MAGIC_W / 2, MAGIC_H / 2, MAGIC_W * 0.34, MAGIC_W / 2, MAGIC_H / 2, MAGIC_W * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.34)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, MAGIC_W, MAGIC_H);
    ctx.restore();
  }

  function stopMagicPreviewLoop() {
    if (magicRafId) {
      cancelAnimationFrame(magicRafId);
      magicRafId = 0;
    }
  }

  function startMagicPreviewLoop() {
    stopMagicPreviewLoop();
    if (!magicState.preview3D || !magicLiveCanvas) return;
    magicPreviewStart = performance.now();
    const token = magicMountToken;
    const tick = now => {
      if (token !== magicMountToken || !magicState.preview3D || !magicLiveCanvas) {
        magicRafId = 0;
        return;
      }
      if (!magicState.recording) {
        const progress = ((now - magicPreviewStart) % 6000) / 6000;
        if (magicState.parallaxControl === "mouse") {
          magicMouseSmooth.x += (magicMouseTarget.x - magicMouseSmooth.x) * 0.12;
          magicMouseSmooth.y += (magicMouseTarget.y - magicMouseSmooth.y) * 0.12;
          const k = clamp(magicState.parallaxIntensity, 0.2, 2.0);
          drawParallaxFrame(magicLiveCanvas, {
            camX: magicMouseSmooth.x * 0.95 * k,
            camY: magicMouseSmooth.y * 0.75 * k,
            zoom: 1.04,
            vertigo: 0,
            tilt: magicMouseSmooth.x * 1.4 * k
          }, progress);
        } else {
          const pose = computeCameraPose(progress, magicState.cameraMove, magicState.parallaxIntensity);
          drawParallaxFrame(magicLiveCanvas, pose, progress);
        }
      }
      magicRafId = requestAnimationFrame(tick);
    };
    magicRafId = requestAnimationFrame(tick);
  }

  function redrawMagicStage() {
    if (!magicLiveCanvas) return;
    if (magicState.preview3D) {
      if (!magicRafId) startMagicPreviewLoop();
    } else {
      stopMagicPreviewLoop();
      drawMagicEditorCanvas(magicLiveCanvas, false);
    }
  }

  function canvasPointFromEvent(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * MAGIC_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * MAGIC_H
    };
  }

  function hitTestMagicLayer(px, py) {
    // 从最前景 (最高 Z) 向下检测
    const list = magicState.layers
      .filter(l => l.visible)
      .sort((a, b) => b.z - a.z);
    for (const layer of list) {
      const dx = px - layer.x;
      const dy = py - layer.y;
      const rad = (-layer.rot * Math.PI) / 180;
      const lx = (dx * Math.cos(rad) - dy * Math.sin(rad)) / Math.max(0.05, layer.scale);
      const ly = (dx * Math.sin(rad) + dy * Math.cos(rad)) / Math.max(0.05, layer.scale);
      if (Math.abs(lx) <= layer.w / 2 && Math.abs(ly) <= layer.h / 2) {
        return layer;
      }
    }
    return null;
  }

  function buildMagicSpatialPrompt() {
    const visible = getSortedVisibleLayers();
    const layerLines = visible.map(l => {
      const ox = Math.round((l.origX / MAGIC_W) * 100);
      const oy = Math.round((l.origY / MAGIC_H) * 100);
      const nx = Math.round((l.x / MAGIC_W) * 100);
      const ny = Math.round((l.y / MAGIC_H) * 100);
      const depthDesc = l.z > 0.25 ? "近景前景（清晰锐利）" : l.z < -0.25 ? "远景后景（轻微景深虚化）" : "中景主平面";
      const rotDesc = Math.round(l.rot) !== 0 ? `、顺时针旋转 ${Math.round(l.rot)}°` : "";
      const moved = Math.abs(nx - ox) > 2 || Math.abs(ny - oy) > 2;
      return `图层「${l.name}」${moved ? `从原始位置(${ox}%, ${oy}%)移动到了新位置(${nx}%, ${ny}%)` : `位于(${nx}%, ${ny}%)`}，缩放 ${l.scale.toFixed(2)} 倍${rotDesc}，景深层次为${depthDesc}`;
    });

    const usedColors = [...new Set(magicState.doodles.map(d => d.colorName).filter(Boolean))];
    const doodleIntent = (magicState.doodlePrompt || "").trim();
    let doodleText = "";
    if (usedColors.length || doodleIntent) {
      doodleText = `参考图 2 中手绘的彩色魔术涂鸦标记（包含${usedColors.length ? usedColors.join("、") + "笔触" : "涂鸦区域"}）代表创作者的新增画面/光影意图：${doodleIntent || "请将彩色涂鸦转化为真实自然的光影特效、氛围元素或物体并与环境融为一体"}。`;
    }

    const parts = [
      "顶级商业摄影与电影级无痕合成重绘任务：",
      "请以参考图 1 作为原始照片的材质、人物/主体外观与真实光色基准，严格遵循参考图 2（多图层重新摆位与涂鸦构图引导图）的最新空间构图！",
      layerLines.length
        ? `核心图层摆位要求：${layerLines.join("；")}。请确保物体原位置被自然无缝地补全背景，新位置的物体与周围环境产生物理正确的接触阴影、反射倒影与统一色温光影。`
        : "保持原始照片主体自然清晰，并围绕参考图 2 的引导进行电影级光影升级。",
      doodleText,
      "严格要求：彻底消除一切拆层边缘痕迹、修补模糊痕迹与彩色手绘涂鸦线条，最终输出一张宛如专业全画幅相机真实一次拍出的 8K 超清摄影大片，光影统一、景深自然、细节逼真。"
    ];
    return parts.filter(Boolean).join(" ");
  }

  function renderMagicStage(host, core) {
    magicCore = core;
    magicMountToken++;
    const myToken = magicMountToken;
    ensureModuleStyles();
    syncMagicSourceIfNeeded(core);

    const esc = core.escapeHtml;
    const selectedLayer = magicState.layers.find(l => l.id === magicState.selectedLayerId) || null;
    const sortedPanelLayers = [...magicState.layers].sort((a, b) => b.z - a.z);
    const activeDoodleColorObj = DOODLE_COLORS.find(c => c.hex === magicState.doodleColor) || DOODLE_COLORS[0];
    const userAssets = (typeof core.getAssets === "function" ? core.getAssets() : []).slice(0, 12);

    const hasSource = Boolean(core.state.sourceUrl);
    const hasLayers = magicState.layers.length > 0;
    const hasOutput = Boolean(magicState.fuseResultUrl || magicState.videoUrl);
    const step1Class = hasSource ? "is-done" : "is-active";
    const step2Class = !hasSource ? "" : (hasLayers ? "is-done" : "is-active");
    const step3Class = !hasLayers ? "" : (hasOutput ? "is-done" : "is-active");
    const step4Class = hasOutput ? "is-done" : (hasLayers ? "is-active" : "");

    const modeHint = magicState.preview3D
      ? (magicState.parallaxControl === "mouse" ? "3D 视差预览 · 移动鼠标体验裸眼立体景深" : `3D 运镜预览 · ${(CAMERA_MOVES.find(m => m.id === magicState.cameraMove) || CAMERA_MOVES[0]).name}`)
      : magicState.mode === "cutout"
        ? "框选秒拆层 · 在照片任意物体上拖拽矩形框即可拆出独立图层"
        : magicState.mode === "doodle"
          ? `魔术涂鸦笔 · 当前画笔「${activeDoodleColorObj.name}」${magicState.doodleSize}px`
          : "选择拖拽 · 点击拆层自由摆位，滚轮缩放，右侧调节 Z 轴景深";

    host.innerHTML = `
      <section class="card labs-workspace stack">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2>单图拆层魔术画板 & 裸眼 3D</h2>
            <p class="meta">上传任意照片，一键拆出前景景深层，自由拖拽重构构图、手绘魔术涂鸦让 AI 无痕融合，或直出裸眼 3D 视差运镜视频。</p>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            ${core.renderModelSelectHtml()}
            ${(magicState.fuseResultUrl || magicState.videoUrl) ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="magic-stage">清空成品</button>` : ""}
          </div>
        </div>

        <!-- 顶部醒目底图上传与素材库快切栏 -->
        <div class="labs-magic-source-bar">
          <div class="labs-magic-source-lead">
            ${core.state.sourceUrl ? `<img class="labs-magic-source-thumb" src="${esc(core.state.sourceUrl)}" alt="">` : ""}
            <label class="labs-magic-upload-btn" title="选择本地照片替换当前底图">
              <span>📁 上传本地照片</span>
              <input type="file" accept="image/*" data-magic-upload>
            </label>
            <span class="meta" style="font-size:12px;white-space:nowrap">当前底图：<b style="color:var(--fg)">${esc(core.state.sourceName || "示例底图")}</b></span>
          </div>
          <div class="labs-magic-asset-strip" aria-label="个人素材库快速切换">
            ${userAssets.length
              ? userAssets.map(a => {
                  const isActive = core.state.sourceAssetId === a.id || core.state.sourceUrl === a.url;
                  return `
                    <button type="button" class="labs-magic-asset-chip ${isActive ? "is-active" : ""}" data-magic-pick-asset-url="${esc(a.url)}" data-magic-pick-asset-name="${esc(a.name)}" data-magic-pick-asset-id="${esc(a.id)}" title="切换底图：${esc(a.name)}">
                      <img src="${esc(a.url)}" alt="">
                      <span>${esc(a.name)}</span>
                    </button>`;
                }).join("")
              : `<span class="meta" style="font-size:12px">也可直接将电脑照片拖进下方画板替换底图</span>`}
          </div>
        </div>

        <!-- 3 大秒懂快捷玩法模式卡（点选即自动配好工具与引导） -->
        <div class="labs-magic-playbooks" role="group" aria-label="快捷玩法场景">
          <button type="button" class="labs-magic-playbook ${magicState.preview3D ? "is-active" : ""}" data-magic-playbook="3d">
            <strong><span>🕶 玩法 1：照片秒变裸眼 3D</span><span class="labs-badge">一键出片</span></strong>
            <span>点一下自动抠出前景主体并开启立体晃动，直接导出 6 秒裸眼 3D 运镜 MP4！</span>
          </button>
          <button type="button" class="labs-magic-playbook ${!magicState.preview3D && (magicState.mode === "cutout" || magicState.mode === "select") ? "is-active" : ""}" data-magic-playbook="move">
            <strong><span>✂️ 玩法 2：抠物体自由挪位</span><span class="labs-badge">框选即拆</span></strong>
            <span>在想挪动的物体上按住拉框拆出独立图层，随便拖位置/缩放/旋转，再点 AI 无痕融合！</span>
          </button>
          <button type="button" class="labs-magic-playbook ${!magicState.preview3D && magicState.mode === "doodle" ? "is-active" : ""}" data-magic-playbook="doodle">
            <strong><span>🖌 玩法 3：魔术涂鸦加光影/元素</span><span class="labs-badge">所画即所得</span></strong>
            <span>用彩色画笔在照片上随手涂几笔，写上想加的光束/花瓣/特效，AI 帮你无痕融进实景！</span>
          </button>
        </div>

        <!-- 4 步极简上手视觉引导条 -->
        <div class="labs-magic-steps" role="note" aria-label="4步操作引导">
          <span class="labs-magic-step ${step1Class}">① 选底图</span>
          <span class="labs-magic-step-arrow" aria-hidden="true">→</span>
          <span class="labs-magic-step ${step2Class}">② 框选秒拆层 / 一键拆前景</span>
          <span class="labs-magic-step-arrow" aria-hidden="true">→</span>
          <span class="labs-magic-step ${step3Class}">③ 拖拽挪位调景深 / 魔术涂鸦</span>
          <span class="labs-magic-step-arrow" aria-hidden="true">→</span>
          <span class="labs-magic-step ${step4Class}">④ AI 无痕融合 或 导出 3D 运镜 MP4</span>
        </div>

        ${magicState.status ? `<p class="labs-banner-note">${esc(magicState.status)}</p>` : ""}

        <div class="labs-split-layout">
          <!-- 左侧：交互画板与主工具栏 -->
          <div class="stack" style="gap:12px;min-width:0">
            <div class="labs-magic-toolbar">
              <div class="labs-pill-row">
                <button type="button" class="btn btn-secondary" data-magic-mode="select" aria-pressed="${!magicState.preview3D && magicState.mode === "select"}">🖐 选择拖拽</button>
                <button type="button" class="btn btn-secondary" data-magic-mode="cutout" aria-pressed="${!magicState.preview3D && magicState.mode === "cutout"}">✂️ 框选秒拆层</button>
                <button type="button" class="btn btn-secondary" data-magic-mode="doodle" aria-pressed="${!magicState.preview3D && magicState.mode === "doodle"}">🖌 魔术涂鸦笔</button>
              </div>
              <div class="row" style="gap:7px;flex-wrap:wrap">
                <button type="button" class="btn btn-secondary labs-mini-btn labs-magic-instant-btn" data-magic-auto-center title="免拉框免等待，一键羽化提取中心主体并立刻开启裸眼 3D 预览">
                  ⚡ 一键自动拆出中心主体层
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-magic-ai-cutout ${magicState.cutoutBusy ? "disabled" : ""}>
                  ${magicState.cutoutBusy ? `⏳ AI 抠取中… <span data-live-timer="${magicState.cutoutStartAt}">${((performance.now() - magicState.cutoutStartAt) / 1000).toFixed(1)}s</span>` : "✂️ AI 精准抠前景"}
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-magic-swap-bg title="保留已抠出的前景主体，一键更换全新风景/实景背景图，再点 AI 无痕融合！">
                  🖼 换张新背景图
                </button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-clean-bg title="用边缘纯净背景色清空底图上的模糊残影（保留抠出的前景层）">
                  🧹 清除残影
                </button>
                <button type="button" class="btn ${magicState.preview3D ? "btn-primary" : "btn-secondary"} labs-mini-btn" data-magic-toggle-3d>
                  ${magicState.preview3D ? "⏸ 返回平面编辑" : "🕶 裸眼 3D 实时预览"}
                </button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-reset-bg title="恢复未修补的原始底图">↺ 恢复底图</button>
              </div>
            </div>

            <div class="labs-canvas-stage labs-magic-stage" data-magic-dropzone>
              <div class="labs-magic-hud" data-magic-hud>${esc(modeHint)}</div>
              <div class="labs-magic-drop-overlay">📁 松开鼠标即可替换为当前底图</div>
              <canvas class="labs-magic-canvas ${magicState.preview3D ? "is-mode-3d" : `is-mode-${magicState.mode}`}" width="${MAGIC_W}" height="${MAGIC_H}" data-magic-canvas></canvas>
              <span class="labs-magic-drop-hint">支持直接拖入本地照片替换底图 · ${MAGIC_W}×${MAGIC_H}</span>
            </div>

            <!-- 画布正下方醒目「一键导出与分享栏」（不用去右侧栏深处找！） -->
            <div class="labs-magic-toolbar" style="border-color:rgba(216,242,162,0.34);background:linear-gradient(135deg, rgba(14,26,30,0.92), rgba(9,16,20,0.92))">
              <strong style="font-size:12.5px;color:var(--accent)">📦 一键保存与分享成品：</strong>
              <div class="row" style="gap:7px;flex-wrap:wrap">
                <button type="button" class="btn btn-primary labs-mini-btn" data-magic-quick-mp4 ${magicState.recording ? "disabled" : ""} title="将当前裸眼 3D 视差运镜录制为 6 秒高清视频，直接发抖音/小红书/朋友圈">
                  ${magicState.recording ? `🎬 录制中 ${Math.round(magicState.recordProgress * 100)}%…` : "🎬 导出 6s 裸眼 3D 视频 (MP4)"}
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-magic-export-html title="打包成离线单文件 HTML，发给任何人双击打开都能晃动鼠标/手机看裸眼 3D！">
                  🌐 导出可分享 3D 互动页 (.html)
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-magic-export-png title="直接保存当前拆层摆位后的高清合成图片">
                  🖼 保存当前构图 (PNG)
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-magic-quick-fuse title="把当前拆层摆位与涂鸦交给 AI 重算真实光影">
                  ✨ AI 无痕融合大片
                </button>
              </div>
            </div>

            <!-- 魔术涂鸦控制条（涂鸦模式或已有涂鸦时醒目展示） -->
            <div class="labs-magic-doodle-bar">
              <div class="row-between" style="flex-wrap:wrap;gap:10px">
                <div class="labs-magic-swatches">
                  ${DOODLE_COLORS.map(c => `
                    <button type="button" class="labs-magic-swatch ${magicState.doodleColor === c.hex ? "is-active" : ""}" data-magic-color="${c.hex}">
                      <span class="labs-magic-swatch-dot" style="background:${c.hex};color:${c.hex}"></span>
                      <span>${esc(c.name)}</span>
                    </button>`).join("")}
                </div>
                <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
                  <label class="meta" style="display:inline-flex;align-items:center;gap:7px;font-size:12px;white-space:nowrap">
                    <span>笔刷</span>
                    <input type="range" min="4" max="42" step="1" value="${magicState.doodleSize}" data-magic-brush-size style="width:82px;accent-color:var(--accent)">
                    <span data-magic-brush-val style="min-width:30px;text-align:right">${magicState.doodleSize}px</span>
                  </label>
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-doodle-undo ${magicState.doodles.length ? "" : "disabled"}>撤销涂鸦</button>
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-doodle-clear ${magicState.doodles.length ? "" : "disabled"}>清空涂鸦</button>
                </div>
              </div>
              <div class="stack" style="gap:6px">
                <span class="meta" style="font-size:12px">涂鸦 / 重绘融合语义描述（点下方灵感快填，或自由输入想让涂鸦变成什么）</span>
                <div class="labs-magic-chip-ideas">
                  ${[
                    {label: "🌅 落日丁达尔光束", text: "涂鸦处化作一束温暖穿透云层的落日丁达尔斜光，洒下柔和金色光斑"},
                    {label: "🌸 飘落樱花花瓣", text: "涂鸦处化作随风轻盈飘舞的粉白樱花花瓣，带自然浅景深虚化"},
                    {label: "⚡ 赛博霓虹倒影", text: "涂鸦处融入青蓝与洋红赛博霓虹光晕与地面湿润流光倒影"},
                    {label: "☁️ 仙气云雾缭绕", text: "涂鸦处化作轻盈通透的层叠白雾与电影级空气透视仙气"},
                    {label: "🎆 璀璨星光烟花", text: "涂鸦处绽放绚丽金色星光粒子与柔和夜空烟花光效"}
                  ].map(idea => `<button type="button" data-magic-doodle-idea="${esc(idea.text)}">${esc(idea.label)}</button>`).join("")}
                </div>
                <div class="labs-magic-doodle-prompt-row">
                  <input type="text" class="input" data-magic-doodle-prompt value="${esc(magicState.doodlePrompt)}" placeholder="例如：金色处是一束落日丁达尔斜光，青色处添加柔光霓虹倒影">
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-magic-polish-prompt ${magicState.polishBusy ? "disabled" : ""} style="white-space:nowrap">
                    ${magicState.polishBusy
                      ? `⏳ AI 优化中… <span data-live-timer="${magicState.polishStartAt}">${((performance.now() - magicState.polishStartAt) / 1000).toFixed(1)}s</span>`
                      : "✨ AI 优化重绘融合描述"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧：图层景深栈 + 3D 运镜导演台 + AI 融合出片 -->
          <div class="stack labs-side-panel">
            <!-- 1. 图层景深堆栈 -->
            <div class="labs-magic-panel-card">
              <div class="row-between">
                <strong>图层景深堆栈（${magicState.layers.length}）</strong>
                <span class="labs-badge">Z 轴 -1 ~ +1</span>
              </div>
              ${sortedPanelLayers.length ? `
                <div class="labs-magic-layer-list">
                  ${sortedPanelLayers.map(l => `
                    <div class="labs-magic-layer-item ${l.id === magicState.selectedLayerId ? "is-selected" : ""} ${l.visible ? "" : "is-hidden"}" data-magic-pick-layer="${esc(l.id)}">
                      <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-layer-vis="${esc(l.id)}" title="${l.visible ? "隐藏图层" : "显示图层"}">${l.visible ? "👁" : "🚫"}</button>
                      <div class="stack" style="gap:4px;min-width:0">
                        <input type="text" class="input labs-magic-layer-name" data-magic-layer-rename="${esc(l.id)}" value="${esc(l.name)}" aria-label="图层名称">
                        <span class="labs-magic-layer-meta">Z ${l.z >= 0 ? "+" : ""}${l.z.toFixed(2)} · 缩放 ${l.scale.toFixed(2)}x · 旋转 ${Math.round(l.rot)}°</span>
                      </div>
                      <div class="labs-magic-layer-actions">
                        <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-layer-dup="${esc(l.id)}" title="复制图层">❐</button>
                        <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-layer-del="${esc(l.id)}" title="删除图层">✕</button>
                      </div>
                    </div>`).join("")}
                </div>` : `
                <div class="stack" style="gap:8px">
                  <p class="meta" style="margin:0;font-size:12px;line-height:1.6">
                    暂无独立拆层。新手推荐直接点击下方一键拆层秒看裸眼 3D，或用「✂️ 框选秒拆层」在任意物体上拉框！
                  </p>
                  <button type="button" class="btn btn-secondary labs-mini-btn labs-magic-instant-btn" data-magic-auto-center>
                    ⚡ 一键自动拆出中心主体层
                  </button>
                </div>`}

              ${selectedLayer ? `
                <div class="labs-magic-slider-grid">
                  <div class="row-between" style="gap:8px">
                    <span class="meta" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">当前选中：<b style="color:var(--fg)">${esc(selectedLayer.name)}</b></span>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-layer-reset style="flex-shrink:0">复位参数</button>
                  </div>
                  <label class="labs-magic-slider-row">
                    <span>X 坐标</span>
                    <input type="range" min="0" max="${MAGIC_W}" step="1" value="${Math.round(selectedLayer.x)}" data-magic-prop="x">
                    <output data-magic-out="x">${Math.round(selectedLayer.x)}</output>
                  </label>
                  <label class="labs-magic-slider-row">
                    <span>Y 坐标</span>
                    <input type="range" min="0" max="${MAGIC_H}" step="1" value="${Math.round(selectedLayer.y)}" data-magic-prop="y">
                    <output data-magic-out="y">${Math.round(selectedLayer.y)}</output>
                  </label>
                  <label class="labs-magic-slider-row">
                    <span>缩放比例</span>
                    <input type="range" min="0.2" max="2.6" step="0.02" value="${selectedLayer.scale.toFixed(2)}" data-magic-prop="scale">
                    <output data-magic-out="scale">${selectedLayer.scale.toFixed(2)}x</output>
                  </label>
                  <label class="labs-magic-slider-row">
                    <span>旋转角度</span>
                    <input type="range" min="-180" max="180" step="1" value="${Math.round(selectedLayer.rot)}" data-magic-prop="rot">
                    <output data-magic-out="rot">${Math.round(selectedLayer.rot)}°</output>
                  </label>
                  <label class="labs-magic-slider-row">
                    <span>Z 轴景深</span>
                    <input type="range" min="-1" max="1" step="0.05" value="${selectedLayer.z.toFixed(2)}" data-magic-prop="z">
                    <output data-magic-out="z">${selectedLayer.z >= 0 ? "+" : ""}${selectedLayer.z.toFixed(2)}</output>
                  </label>
                </div>` : ""}
            </div>

            <!-- 2. 裸眼 3D 视差运镜导演台 -->
            <div class="labs-magic-panel-card">
              <div class="row-between">
                <strong>裸眼 3D 视差运镜</strong>
                <span class="labs-badge">6s MP4</span>
              </div>
              <div class="labs-pill-row">
                <button type="button" class="btn btn-secondary" data-magic-parallax-ctrl="mouse" aria-pressed="${magicState.parallaxControl === "mouse"}">🖱 鼠标跟随视差</button>
                <button type="button" class="btn btn-secondary" data-magic-parallax-ctrl="auto" aria-pressed="${magicState.parallaxControl === "auto"}">🎥 自动电影运镜</button>
              </div>
              <div class="labs-pill-row">
                ${CAMERA_MOVES.map(m => `
                  <button type="button" class="btn btn-secondary" data-magic-cam-move="${m.id}" aria-pressed="${magicState.cameraMove === m.id}" title="${esc(m.desc)}">${esc(m.name)}</button>`).join("")}
              </div>
              <label class="labs-magic-slider-row">
                <span>视差强度</span>
                <input type="range" min="0.2" max="2.0" step="0.05" value="${magicState.parallaxIntensity.toFixed(2)}" data-magic-intensity>
                <output data-magic-intensity-out>${magicState.parallaxIntensity.toFixed(2)}x</output>
              </label>
              <label class="labs-check" style="font-size:12px">
                <input type="checkbox" data-magic-fallback-depth ${magicState.autoDepthFallback ? "checked" : ""}>
                <span>自动中心主体微景深演示（未拆层时自动景深分离）</span>
              </label>
              ${magicState.recording ? `
                <div class="stack" style="gap:6px">
                  <span class="meta" style="font-size:12px" data-magic-rec-label>正在实时编码 6 秒裸眼 3D 运镜视频… ${Math.round(magicState.recordProgress * 100)}%</span>
                  <div class="labs-magic-progress"><div class="labs-magic-progress-bar" data-magic-rec-bar style="width:${Math.round(magicState.recordProgress * 100)}%"></div></div>
                </div>` : ""}
              <button type="button" class="btn btn-secondary" data-magic-record-mp4 ${magicState.recording ? "disabled" : ""}>
                ${magicState.recording ? "🎬 正在录制 3D 运镜…" : "🎬 导出 6 秒裸眼 3D 运镜视频 (MP4)"}
              </button>
            </div>

            <!-- 3. AI 无痕重绘融合大片 -->
            <div class="labs-magic-panel-card">
              <strong>AI 空间融合摄影重绘</strong>
              <p class="meta" style="margin:0;font-size:12px;line-height:1.5">将当前拆层新摆位、景深关系与魔术涂鸦意图同步提交给 AI，支持连续微调并发出片。</p>
              ${core.asyncTasks.renderBar("magic-stage")}
              <button type="button" class="btn btn-primary" data-magic-fuse-ai>
                ${(() => {
                  const cnt = core.asyncTasks.countRunning("magic-stage");
                  return `✨ AI 无痕重绘融合大片${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
                })()}
              </button>
            </div>
          </div>
        </div>

        <!-- 成品双联展示区（AI 融合大片 + 裸眼 3D 运镜成片） -->
        ${(magicState.fuseBusy || magicState.fuseResultUrl || magicState.cutoutBusy || magicState.videoUrl) ? `
          <div class="labs-magic-output-grid">
            <div class="card labs-result-panel stack" style="gap:10px">
              <div class="row-between">
                <strong>✨ AI 无痕重绘融合大片</strong>
                ${magicState.fuseResultUrl ? `
                  <div class="row" style="gap:6px;flex-wrap:wrap">
                    <button type="button" class="btn btn-primary labs-mini-btn" data-magic-use-fuse-as-bg title="把这张融合好的大片直接变成画板底图，一键做裸眼 3D">↙ 设为底图做 3D</button>
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-zoom-url="${esc(magicState.fuseResultUrl)}" data-zoom-name="拆层魔术AI融合大片">放大查看</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-magic-dl-fuse>下载原图</button>
                  </div>` : ""}
              </div>
              <div class="labs-magic-media-box">
                ${magicState.fuseBusy
                  ? core.renderGeneratingOverlay(magicState.fuseStartAt, "AI 正在重算光影与投影无痕融合")
                  : magicState.cutoutBusy
                    ? core.renderGeneratingOverlay(magicState.cutoutStartAt, "AI 正在精准抠取主体前景层")
                    : magicState.fuseResultUrl
                      ? `<img src="${esc(magicState.fuseResultUrl)}" alt="AI 无痕融合大片" class="labs-zoomable" data-zoom-url="${esc(magicState.fuseResultUrl)}" data-zoom-name="拆层魔术AI融合大片">`
                      : `<span class="meta">点击「✨ AI 无痕重绘融合大片」即可在此查看成片</span>`}
              </div>
            </div>

            <div class="card labs-result-panel stack" style="gap:10px">
              <div class="row-between">
                <strong>🎬 裸眼 3D 视差运镜视频</strong>
                ${magicState.videoUrl ? `<button type="button" class="btn btn-secondary labs-mini-btn" data-magic-dl-video>下载视频 (.${esc(magicState.videoExt)})</button>` : ""}
              </div>
              <div class="labs-magic-media-box">
                ${magicState.videoUrl
                  ? `<video src="${esc(magicState.videoUrl)}" controls autoplay loop muted playsinline></video>`
                  : `<span class="meta">点击「🎬 导出 6 秒裸眼 3D 运镜视频 (MP4)」后可在此即时回放与下载</span>`}
              </div>
            </div>
          </div>` : ""}
      </section>`;

    core.bindModelSelect(host);
    core.bindZoomTriggers(host);

    const canvas = host.querySelector("[data-magic-canvas]");
    magicLiveCanvas = canvas;
    redrawMagicStage();

    // 顶部底图上传与素材库快速切换
    host.querySelector("[data-magic-upload]")?.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !String(file.type || "").startsWith("image/")) return;
      magicState.status = `正在导入本地照片「${file.name || "本地照片"}」并初始化魔术画板…`;
      core.renderStage();
      try {
        await core.importLocalImageFile(file);
        magicState.status = `📁 已切换底图「${file.name || "本地照片"}」，现在可点击「⚡ 一键自动拆出中心主体层」秒看 3D！`;
        if (core.state.activeLab === "magic-stage") core.renderStage();
      } catch (err) {
        magicState.status = "照片导入提示：" + (err?.message || "无法读取所选图片文件");
        if (core.state.activeLab === "magic-stage") core.renderStage();
      }
    });

    host.querySelectorAll("[data-magic-pick-asset-url]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const url = btn.dataset.magicPickAssetUrl || "";
        const name = btn.dataset.magicPickAssetName || "我的素材";
        const id = btn.dataset.magicPickAssetId || "";
        if (!url) return;
        magicState.status = `正在切换到素材「${name}」…`;
        await core.applyNewSource(url, name, id);
        core.persistLabsState();
        magicState.status = `已切换底图「${name}」，可点击「⚡ 一键自动拆出中心主体层」或框选任意区域拆层！`;
        if (core.state.activeLab === "magic-stage") core.renderStage();
      });
    });

    // 画布拖拽替换底图（无闪烁高亮 + 支持本地文件或页面素材链接）
    const dropzone = host.querySelector("[data-magic-dropzone]");
    if (dropzone) {
      let dragDepth = 0;
      dropzone.addEventListener("dragenter", e => {
        e.preventDefault();
        dragDepth++;
        dropzone.classList.add("is-drop-hover");
      });
      dropzone.addEventListener("dragover", e => {
        e.preventDefault();
        dropzone.classList.add("is-drop-hover");
      });
      dropzone.addEventListener("dragleave", e => {
        e.preventDefault();
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) dropzone.classList.remove("is-drop-hover");
      });
      dropzone.addEventListener("drop", async e => {
        e.preventDefault();
        dragDepth = 0;
        dropzone.classList.remove("is-drop-hover");
        const file = e.dataTransfer?.files?.[0];
        if (file && String(file.type || "").startsWith("image/")) {
          magicState.status = `正在导入拖入的本地照片「${file.name || "本地照片"}」…`;
          core.renderStage();
          await core.importLocalImageFile(file);
          magicState.status = `📁 已替换底图为「${file.name || "本地照片"}」，可点击「⚡ 一键自动拆出中心主体层」立刻体验裸眼 3D！`;
          if (core.state.activeLab === "magic-stage") core.renderStage();
          return;
        }
        const draggedUrl = e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "";
        if (draggedUrl && (draggedUrl.startsWith("/api/assets/") || draggedUrl.startsWith("/frontend/") || draggedUrl.startsWith("data:image/"))) {
          const match = draggedUrl.match(/\/api\/assets\/([a-f0-9]{32})/);
          await core.applyNewSource(draggedUrl, "拖入图片", match ? match[1] : "");
          core.persistLabsState();
        }
      });
    }

    // 3 大快捷玩法场景卡点击
    host.querySelectorAll("[data-magic-playbook]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pb = btn.dataset.magicPlaybook;
        if (pb === "3d") {
          if (!magicState.layers.length) {
            extractAutoCenterForegroundLayer();
          }
          magicState.mode = "select";
          magicState.preview3D = true;
          magicState.parallaxControl = "mouse";
          magicState.status = "🕶 已开启「照片秒变裸眼 3D」！在画布上移动鼠标即可感受立体景深，或直接点右侧「🎬 导出 6 秒裸眼 3D 运镜视频」！";
          core.renderStage();
        } else if (pb === "move") {
          magicState.preview3D = false;
          stopMagicPreviewLoop();
          magicState.mode = magicState.layers.length ? "select" : "cutout";
          magicState.status = magicState.layers.length
            ? "🖐 当前已有独立拆层！直接在画布上拖拽物体挪位、滚轮缩放，或切到「✂️ 框选秒拆层」继续拆出更多物体。"
            : "✂️ 已切到「框选秒拆层」！请直接在照片中你想移动的物体上按住鼠标画一个框，松手即拆出独立图层！";
          core.renderStage();
        } else if (pb === "doodle") {
          magicState.preview3D = false;
          stopMagicPreviewLoop();
          magicState.mode = "doodle";
          magicState.status = "🖌 已切到「魔术涂鸦笔」！在照片任意位置画几笔，点下方灵感标签或输入想法，再点右侧「✨ AI 无痕重绘融合大片」！";
          core.renderStage();
        }
      });
    });

    // 快捷涂鸦灵感一键填入
    host.querySelectorAll("[data-magic-doodle-idea]").forEach(btn => {
      btn.addEventListener("click", () => {
        magicState.doodlePrompt = btn.dataset.magicDoodleIdea || "";
        magicState.preview3D = false;
        stopMagicPreviewLoop();
        magicState.mode = "doodle";
        const inp = host.querySelector("[data-magic-doodle-prompt]");
        if (inp) inp.value = magicState.doodlePrompt;
        magicState.status = "✨ 已填入魔术涂鸦灵感！直接在照片对应位置涂画几笔，再点右侧「✨ AI 无痕重绘融合大片」即可生效！";
        core.persistLabsState();
        core.renderStage();
      });
    });

    // 工具模式切换
    host.querySelectorAll("[data-magic-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        magicState.mode = btn.dataset.magicMode || "select";
        magicState.preview3D = false;
        stopMagicPreviewLoop();
        core.renderStage();
      });
    });

    // ⚡ 一键自动拆出中心主体层并立刻开启裸眼 3D 预览
    host.querySelectorAll("[data-magic-auto-center]").forEach(btn => {
      btn.addEventListener("click", () => {
        const res = extractAutoCenterForegroundLayer();
        if (!res) {
          magicState.status = "当前画板尚未就绪，请先上传或选择一张底图。";
          core.renderStage();
          return;
        }
        magicState.mode = "select";
        magicState.preview3D = true;
        if (magicState.parallaxControl !== "mouse" && magicState.parallaxControl !== "auto") {
          magicState.parallaxControl = "auto";
        }
        magicState.status = res.reused
          ? "⚡ 已聚焦「中心主体层」（Z +0.72）并开启裸眼 3D 实时预览！可随时切回「⏸ 返回平面编辑」拖拽摆位。"
          : "⚡ 已一键拆出柔焦羽化「中心主体层」（Z +0.72）并自动开启裸眼 3D 预览！点击「⏸ 返回平面编辑」可自由拖拽或继续拆层。";
        core.renderStage();
      });
    });

    // 切换 3D 实时预览
    host.querySelector("[data-magic-toggle-3d]")?.addEventListener("click", () => {
      magicState.preview3D = !magicState.preview3D;
      if (!magicState.preview3D) stopMagicPreviewLoop();
      core.renderStage();
    });

    // 🖼 换张新背景图（保留已抠出的前景主体，把主体无缝放进新背景再做 AI 融合或裸眼 3D）
    host.querySelector("[data-magic-swap-bg]")?.addEventListener("click", () => {
      core.openAssetPickerModal({
        title: "选择新背景图（保留已抠出的前景主体）",
        onPick: async item => {
          if (!item?.url) return;
          const original = magicState.origCanvas;
          try {
            const bgImg = await core.loadImg(item.url);
            if (original !== magicState.origCanvas) return;
            const nextBg = makeCanvas(MAGIC_W, MAGIC_H);
            const bctx = nextBg.getContext("2d");
            const iw = bgImg.naturalWidth || MAGIC_W;
            const ih = bgImg.naturalHeight || MAGIC_H;
            const scale = Math.max(MAGIC_W / iw, MAGIC_H / ih);
            const dw = iw * scale;
            const dh = ih * scale;
            bctx.drawImage(bgImg, (MAGIC_W - dw) / 2, (MAGIC_H - dh) / 2, dw, dh);
            magicState.patchedCanvas = nextBg;
            magicState.mode = "select";
            magicState.preview3D = false;
            stopMagicPreviewLoop();
            magicState.status = `🖼 已更换新背景「${item.name || "背景图"}」！现在拖动前景主体摆好位置和大小，再点「✨ AI 无痕融合大片」即可完美融进实景！`;
            if (core.state.activeLab === "magic-stage") core.renderStage();
          } catch {
            magicState.status = "更换背景图失败，请尝试选择其他图片。";
            if (core.state.activeLab === "magic-stage") core.renderStage();
          }
        }
      });
    });

    // 🧹 用边缘背景色一键清除底图模糊残影（白底/纯底图特别好用）
    host.querySelector("[data-magic-clean-bg]")?.addEventListener("click", () => {
      if (!magicState.origCanvas || !magicState.patchedCanvas) return;
      const octx = magicState.origCanvas.getContext("2d", {willReadFrequently: true});
      const samplePts = [[8, 8], [MAGIC_W - 9, 8], [8, MAGIC_H - 9], [MAGIC_W - 9, MAGIC_H - 9]];
      let r = 0, g = 0, b = 0;
      samplePts.forEach(([px, py]) => {
        const d = octx.getImageData(px, py, 1, 1).data;
        r += d[0]; g += d[1]; b += d[2];
      });
      r = Math.round(r / 4); g = Math.round(g / 4); b = Math.round(b / 4);
      const pctx = magicState.patchedCanvas.getContext("2d");
      pctx.fillStyle = `rgb(${r},${g},${b})`;
      pctx.fillRect(0, 0, MAGIC_W, MAGIC_H);
      magicState.status = "🧹 已清除底图上的模糊残影！你还可以点「🖼 换张新背景图」把主体放进任意新场景！";
      core.renderStage();
    });

    // 恢复原始底图
    host.querySelector("[data-magic-reset-bg]")?.addEventListener("click", () => {
      if (magicState.origCanvas && magicState.patchedCanvas) {
        magicState.patchedCanvas.getContext("2d").drawImage(magicState.origCanvas, 0, 0);
        magicState.status = "已恢复原始未修补底图（独立拆层仍保留）。";
        core.renderStage();
      }
    });

    // 画布指针交互（拖拽图层 / 框选拆层 / 涂鸦 / 鼠标 3D 视差）
    if (canvas) {
      canvas.addEventListener("pointerdown", e => {
        if (magicState.preview3D) return;
        const pt = canvasPointFromEvent(canvas, e);
        canvas.setPointerCapture?.(e.pointerId);

        if (magicState.mode === "select") {
          const hit = hitTestMagicLayer(pt.x, pt.y);
          if (hit) {
            const changed = magicState.selectedLayerId !== hit.id;
            magicState.selectedLayerId = hit.id;
            magicDrag = {
              type: "layer",
              layerId: hit.id,
              offsetX: pt.x - hit.x,
              offsetY: pt.y - hit.y
            };
            canvas.classList.add("is-dragging");
            drawMagicEditorCanvas(canvas, false);
            if (changed) {
              // 仅在切换选中图层时同步右侧参数面板，松开时不丢拖拽
              magicDrag.needsSyncOnUp = true;
            }
          } else if (magicState.selectedLayerId) {
            magicState.selectedLayerId = "";
            core.renderStage();
          } else if (!magicState.layers.length) {
            // 防呆引导：画布尚未拆层时点击画布，自动切到「框选秒拆层」并开始拉框，彻底消除点了没反应的困惑
            magicState.mode = "cutout";
            magicDrag = {
              type: "marquee",
              startX: pt.x,
              startY: pt.y,
              curX: pt.x,
              curY: pt.y
            };
            magicState.status = "✂️ 已自动为您切到「框选秒拆层」：拖动框住任意物体后松手，即可拆出独立可拖拽图层！";
            drawMagicEditorCanvas(canvas, false);
          }
          return;
        }

        if (magicState.mode === "cutout") {
          magicDrag = {
            type: "marquee",
            startX: pt.x,
            startY: pt.y,
            curX: pt.x,
            curY: pt.y
          };
          drawMagicEditorCanvas(canvas, false);
          return;
        }

        if (magicState.mode === "doodle") {
          const colorObj = DOODLE_COLORS.find(c => c.hex === magicState.doodleColor) || DOODLE_COLORS[0];
          const stroke = {
            color: colorObj.hex,
            colorName: colorObj.name,
            size: magicState.doodleSize,
            points: [{x: pt.x, y: pt.y}]
          };
          magicState.doodles.push(stroke);
          magicDrag = {type: "doodle", stroke};
          drawMagicEditorCanvas(canvas, false);
        }
      });

      canvas.addEventListener("pointermove", e => {
        const pt = canvasPointFromEvent(canvas, e);
        if (magicState.preview3D && magicState.parallaxControl === "mouse") {
          magicMouseTarget.x = clamp((pt.x / MAGIC_W) * 2 - 1, -1, 1);
          magicMouseTarget.y = clamp((pt.y / MAGIC_H) * 2 - 1, -1, 1);
          return;
        }
        if (!magicDrag) return;

        if (magicDrag.type === "layer") {
          const layer = magicState.layers.find(l => l.id === magicDrag.layerId);
          if (!layer) return;
          layer.x = clamp(pt.x - magicDrag.offsetX, -layer.w * 0.4, MAGIC_W + layer.w * 0.4);
          layer.y = clamp(pt.y - magicDrag.offsetY, -layer.h * 0.4, MAGIC_H + layer.h * 0.4);
          drawMagicEditorCanvas(canvas, false);
          // 实时同步右侧 X/Y 滑杆，不触发整页重绘
          const xInput = host.querySelector('[data-magic-prop="x"]');
          const yInput = host.querySelector('[data-magic-prop="y"]');
          const xOut = host.querySelector('[data-magic-out="x"]');
          const yOut = host.querySelector('[data-magic-out="y"]');
          if (xInput) xInput.value = String(Math.round(layer.x));
          if (yInput) yInput.value = String(Math.round(layer.y));
          if (xOut) xOut.textContent = String(Math.round(layer.x));
          if (yOut) yOut.textContent = String(Math.round(layer.y));
          return;
        }

        if (magicDrag.type === "marquee") {
          magicDrag.curX = clamp(pt.x, 0, MAGIC_W);
          magicDrag.curY = clamp(pt.y, 0, MAGIC_H);
          drawMagicEditorCanvas(canvas, false);
          return;
        }

        if (magicDrag.type === "doodle" && magicDrag.stroke) {
          const pts = magicDrag.stroke.points;
          const prev = pts[pts.length - 1];
          if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 2.5) {
            pts.push({x: pt.x, y: pt.y});
            drawMagicEditorCanvas(canvas, false);
          }
        }
      });

      const finishPointer = () => {
        if (!magicDrag) return;
        const drag = magicDrag;
        magicDrag = null;
        canvas.classList.remove("is-dragging");

        if (drag.type === "marquee") {
          const rx = Math.min(drag.startX, drag.curX);
          const ry = Math.min(drag.startY, drag.curY);
          const rw = Math.abs(drag.curX - drag.startX);
          const rh = Math.abs(drag.curY - drag.startY);
          if (rw >= 24 && rh >= 24) {
            const created = createSoftCutoutAndPatch(rx, ry, rw, rh);
            if (created) {
              magicState.mode = "select";
              magicState.status = `✂️ 已将选区拆出为独立景深图层「${created.name}」并自动柔化修补底图，现可自由拖拽摆位或调节 Z 轴景深！`;
              core.renderStage();
              return;
            }
          }
          drawMagicEditorCanvas(canvas, false);
          return;
        }

        if (drag.type === "doodle") {
          // 更新撤销/清空按钮可用状态
          const undoBtn = host.querySelector("[data-magic-doodle-undo]");
          const clearBtn = host.querySelector("[data-magic-doodle-clear]");
          if (undoBtn) undoBtn.disabled = magicState.doodles.length === 0;
          if (clearBtn) clearBtn.disabled = magicState.doodles.length === 0;
          return;
        }

        if (drag.type === "layer" && drag.needsSyncOnUp) {
          core.renderStage();
        }
      };

      canvas.addEventListener("pointerup", finishPointer);
      canvas.addEventListener("pointercancel", finishPointer);
      canvas.addEventListener("pointerleave", () => {
        if (magicState.preview3D && magicState.parallaxControl === "mouse") {
          magicMouseTarget = {x: 0, y: 0};
        }
      });

      // 滚轮缩放选中图层
      canvas.addEventListener("wheel", e => {
        if (magicState.preview3D || magicState.mode !== "select" || !magicState.selectedLayerId) return;
        const layer = magicState.layers.find(l => l.id === magicState.selectedLayerId && l.visible);
        if (!layer) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.06 : 0.94;
        layer.scale = clamp(layer.scale * factor, 0.2, 2.6);
        drawMagicEditorCanvas(canvas, false);
        const sInput = host.querySelector('[data-magic-prop="scale"]');
        const sOut = host.querySelector('[data-magic-out="scale"]');
        if (sInput) sInput.value = layer.scale.toFixed(2);
        if (sOut) sOut.textContent = `${layer.scale.toFixed(2)}x`;
      }, {passive: false});
    }

    // 涂鸦色盘、笔刷大小与语义输入
    host.querySelectorAll("[data-magic-color]").forEach(btn => {
      btn.addEventListener("click", () => {
        magicState.doodleColor = btn.dataset.magicColor || DOODLE_COLORS[0].hex;
        magicState.mode = "doodle";
        magicState.preview3D = false;
        stopMagicPreviewLoop();
        core.renderStage();
      });
    });

    host.querySelector("[data-magic-brush-size]")?.addEventListener("input", e => {
      magicState.doodleSize = clamp(Number(e.target.value) || 16, 4, 42);
      const valEl = host.querySelector("[data-magic-brush-val]");
      if (valEl) valEl.textContent = `${magicState.doodleSize}px`;
    });

    host.querySelector("[data-magic-doodle-prompt]")?.addEventListener("input", e => {
      magicState.doodlePrompt = e.target.value;
      core.persistLabsState();
    });

    // ✨ AI 优化重绘融合描述
    host.querySelector("[data-magic-polish-prompt]")?.addEventListener("click", async () => {
      if (magicState.polishBusy) return;
      const usedColors = [...new Set(magicState.doodles.map(d => d.colorName).filter(Boolean))];
      const raw = (magicState.doodlePrompt || "").trim();
      const seedMessage = raw
        ? (usedColors.length ? `${raw}（画面中还包含${usedColors.join("、")}手绘魔术涂鸦区域需要自然光影融合）` : raw)
        : (usedColors.length
            ? `请将画面中${usedColors.join("、")}涂鸦位置转化为电影级自然体积光影、氛围粒子与环境反射，并让拆层移动后的前景主体与背景产生真实接触阴影与统一色温融合`
            : "让拆层重新摆位后的前景主体与背景产生真实自然的接触阴影、柔和环境反光、统一电影级暖冷光影与浅景深空气透视，彻底消除合成拼接感");

      magicState.polishBusy = true;
      magicState.polishStartAt = performance.now();
      magicState.status = "✨ AI 正在润色重绘融合光影描述…";
      core.renderStage();
      try {
        const res = await core.polishPrompt({
          scene: "单图拆层与涂鸦无痕重绘融合",
          prompt: seedMessage
        });
        const polished = String(res?.prompt || "").trim();
        if (!polished) throw new Error("未返回有效的优化描述");
        magicState.doodlePrompt = polished;
        const tips = String(res?.tips || "").trim();
        magicState.status = `✨ 已完成 AI 融合描述优化${tips ? `（${tips}）` : ""}，现可点击「✨ AI 无痕融合大片」！`;
        core.persistLabsState();
      } catch (err) {
        magicState.status = "描述优化提示：" + (err?.message || "请确认已登录并配置文本模型");
      } finally {
        magicState.polishBusy = false;
        if (core.state.activeLab === "magic-stage") core.renderStage();
      }
    });

    host.querySelector("[data-magic-doodle-undo]")?.addEventListener("click", () => {
      if (!magicState.doodles.length) return;
      magicState.doodles.pop();
      redrawMagicStage();
      core.renderStage();
    });

    host.querySelector("[data-magic-doodle-clear]")?.addEventListener("click", () => {
      if (!magicState.doodles.length) return;
      magicState.doodles = [];
      redrawMagicStage();
      core.renderStage();
    });

    // 图层堆栈交互
    host.querySelectorAll("[data-magic-pick-layer]").forEach(row => {
      row.addEventListener("click", e => {
        if (e.target.closest("button") || e.target.closest("input")) return;
        magicState.selectedLayerId = row.dataset.magicPickLayer || "";
        magicState.mode = "select";
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-magic-layer-vis]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const l = magicState.layers.find(x => x.id === btn.dataset.magicLayerVis);
        if (!l) return;
        l.visible = !l.visible;
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-magic-layer-rename]").forEach(inp => {
      inp.addEventListener("input", () => {
        const l = magicState.layers.find(x => x.id === inp.dataset.magicLayerRename);
        if (l) {
          l.name = inp.value;
          redrawMagicStage();
        }
      });
    });

    host.querySelectorAll("[data-magic-layer-dup]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const src = magicState.layers.find(x => x.id === btn.dataset.magicLayerDup);
        if (!src) return;
        const copyCanvas = makeCanvas(src.w, src.h);
        copyCanvas.getContext("2d").drawImage(src.canvas, 0, 0);
        const dup = {
          ...src,
          id: nextUid("layer"),
          name: `${src.name} 副本`,
          canvas: copyCanvas,
          x: clamp(src.x + 34, 40, MAGIC_W - 40),
          y: clamp(src.y + 24, 40, MAGIC_H - 40),
          z: clamp(src.z + 0.08, -1, 1)
        };
        magicState.layers.push(dup);
        magicState.selectedLayerId = dup.id;
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-magic-layer-del]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.dataset.magicLayerDel;
        magicState.layers = magicState.layers.filter(x => x.id !== id);
        if (magicState.selectedLayerId === id) {
          magicState.selectedLayerId = magicState.layers[magicState.layers.length - 1]?.id || "";
        }
        core.renderStage();
      });
    });

    host.querySelector("[data-magic-layer-reset]")?.addEventListener("click", () => {
      const l = magicState.layers.find(x => x.id === magicState.selectedLayerId);
      if (!l) return;
      l.x = l.origX;
      l.y = l.origY;
      l.scale = 1;
      l.rot = 0;
      l.z = l.kind === "ai-cutout" ? 0.75 : l.kind === "auto-center" ? 0.72 : 0.45;
      core.renderStage();
    });

    // 图层属性滑杆（60fps 实时响应不重建 DOM）
    host.querySelectorAll("[data-magic-prop]").forEach(slider => {
      slider.addEventListener("input", () => {
        const l = magicState.layers.find(x => x.id === magicState.selectedLayerId);
        if (!l) return;
        const prop = slider.dataset.magicProp;
        const val = Number(slider.value);
        if (!Number.isFinite(val)) return;
        l[prop] = val;
        const out = host.querySelector(`[data-magic-out="${prop}"]`);
        if (out) {
          if (prop === "scale") out.textContent = `${val.toFixed(2)}x`;
          else if (prop === "rot") out.textContent = `${Math.round(val)}°`;
          else if (prop === "z") out.textContent = `${val >= 0 ? "+" : ""}${val.toFixed(2)}`;
          else out.textContent = String(Math.round(val));
        }
        redrawMagicStage();
      });
    });

    // 3D 运镜控制
    host.querySelectorAll("[data-magic-parallax-ctrl]").forEach(btn => {
      btn.addEventListener("click", () => {
        magicState.parallaxControl = btn.dataset.magicParallaxCtrl || "auto";
        magicState.preview3D = true;
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-magic-cam-move]").forEach(btn => {
      btn.addEventListener("click", () => {
        magicState.cameraMove = btn.dataset.magicCamMove || "dolly";
        magicState.parallaxControl = "auto";
        magicState.preview3D = true;
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelector("[data-magic-intensity]")?.addEventListener("input", e => {
      magicState.parallaxIntensity = clamp(Number(e.target.value) || 1, 0.2, 2.0);
      const out = host.querySelector("[data-magic-intensity-out]");
      if (out) out.textContent = `${magicState.parallaxIntensity.toFixed(2)}x`;
      core.persistLabsState();
    });

    host.querySelector("[data-magic-fallback-depth]")?.addEventListener("change", e => {
      magicState.autoDepthFallback = Boolean(e.target.checked);
      core.persistLabsState();
      redrawMagicStage();
    });

    // AI 智能抠取主体前景层
    host.querySelector("[data-magic-ai-cutout]")?.addEventListener("click", async () => {
      if (magicState.cutoutBusy) return;
      const sourceUrl = core.state.sourceUrl;
      magicState.cutoutBusy = true;
      magicState.cutoutStartAt = performance.now();
      magicState.status = "正在召唤 AI 精准分离照片主体前景，请稍候…";
      core.renderStage();
      try {
        const srcId = await core.ensureImageUploadedToAsset(core.state.sourceUrl, core.state.sourceName, core.state.sourceAssetId);
        const prompt = "专业精准抠图（Remove Background）：完整提取参考图中的最核心前景主体（人物/商品/动物/建筑主角），100% 严格保留主体原有的造型、服饰、颜色、光影细节与质感，将主体之外的所有背景彻底替换为纯净无瑕的纯白色 #FFFFFF 均匀背景，严禁添加任何地面阴影、反光、文字或装饰元素，边缘轮廓清晰干净。";
        const jobs = await core.submitAiImageJobs([{
          label: "AI智能抠取主体前景层",
          prompt,
          size: "1024x1024",
          imageIds: [srcId]
        }]);
        if (!jobs.length) throw new Error("未创建抠图任务，请确认登录与模型配置。");
        const out = await core.pollJobUntilDone(jobs[0].id);
        if (!out.ok || !out.url) throw new Error(out.error || "AI 主体抠取失败");

        const fgImg = await core.loadImg(out.url);
        magicState.aiCutoutUrl = out.url;
        if (sourceUrl !== core.state.sourceUrl) {
          magicState.status = "原照片的抠图已保存在素材库。";
          core.persistLabsState();
          return;
        }
        const fgCanvas = extractForegroundCanvasFromAiImage(fgImg);

        const layer = {
          id: nextUid("ai-fg"),
          name: "AI 主体前景",
          kind: "ai-cutout",
          canvas: fgCanvas,
          x: MAGIC_W / 2,
          y: MAGIC_H / 2,
          origX: MAGIC_W / 2,
          origY: MAGIC_H / 2,
          w: fgCanvas.width,
          h: fgCanvas.height,
          scale: 1,
          rot: 0,
          z: 0.75,
          visible: true
        };
        magicState.layers.push(layer);
        magicState.selectedLayerId = layer.id;
        magicState.mode = "select";
        magicState.status = `✂️ AI 主体前景抠取完成（耗时 ${((performance.now() - magicState.cutoutStartAt) / 1000).toFixed(1)}s），已自动添加为悬浮前景层（Z +0.75）！`;
        core.persistLabsState();
      } catch (err) {
        magicState.status = "AI 抠取提示：" + (err?.message || "请先登录并确保积分充足");
      } finally {
        magicState.cutoutBusy = false;
        if (core.state.activeLab === "magic-stage") core.renderStage();
      }
    });

    // AI 无痕重绘融合大片（全异步并发，不阻塞继续拖拽或涂鸦）
    core.asyncTasks.bindBar(host, "magic-stage", item => {
      magicState.fuseResultUrl = item.url;
      core.renderStage();
    });

    host.querySelector("[data-magic-fuse-ai]")?.addEventListener("click", async () => {
      const snapSourceUrl = core.state.sourceUrl;
      const snapSourceName = core.state.sourceName;
      const snapSourceId = core.state.sourceAssetId;
      const guideCanvas = makeCanvas(MAGIC_W, MAGIC_H);
      drawMagicEditorCanvas(guideCanvas, true);
      const snapPrompt = buildMagicSpatialPrompt();

      const task = core.asyncTasks.start({
        labId: "magic-stage",
        label: `魔术融合·${(snapSourceName || "画板").slice(0, 12)}`
      });
      magicState.status = "⚡ 已将当前拆层与涂鸦方案加入后台异步队列（可继续拖拽或涂鸦发起下一版）…";
      core.renderStage();
      try {
        const srcId = await core.ensureImageUploadedToAsset(snapSourceUrl, snapSourceName, snapSourceId);
        const guideId = await core.uploadCanvasToAsset(guideCanvas, `${core.sanitizeName(snapSourceName, "magic")}-guide.png`);

        const jobs = await core.submitAiImageJobs([{
          label: "单图拆层AI无痕融合大片",
          prompt: snapPrompt,
          size: "1344x768",
          imageIds: [srcId, guideId]
        }]);
        if (!jobs.length) throw new Error("未能创建 AI 融合任务。");
        const out = await core.pollJobUntilDone(jobs[0].id);
        if (!out.ok || !out.url) throw new Error(out.error || "AI 无痕融合渲染失败");

        task.finish(out.url);
        magicState.fuseResultUrl = out.url;
        magicState.status = `✨ AI 无痕重绘融合完成（耗时 ${task.item.elapsedSec}s），点击成品或队列缩略图可放大查看！`;
        core.persistLabsState();
      } catch (err) {
        const msg = err?.message || "请先登录并确保积分充足";
        task.fail(msg);
        magicState.status = "AI 融合提示：" + msg;
      } finally {
        if (core.state.activeLab === "magic-stage") core.renderStage();
      }
    });

    // 导出 6 秒裸眼 3D 运镜视频 (MP4)
    host.querySelector("[data-magic-record-mp4]")?.addEventListener("click", async () => {
      if (magicState.recording) return;
      magicState.recording = true;
      magicState.recordProgress = 0;
      magicState.status = "正在离线渲染并编码 6 秒裸眼 3D 视差运镜视频，请保持当前页面打开…";
      core.renderStage();
      const recToken = magicMountToken;

      try {
        const recCanvas = makeCanvas(MAGIC_W, MAGIC_H);
        const moveId = magicState.cameraMove || "dolly";
        const intensity = magicState.parallaxIntensity;
        const result = await core.recordCanvasAnimation({
          canvas: recCanvas,
          durationMs: 6000,
          fps: 30,
          drawFrame: progress => {
            const pose = computeCameraPose(progress, moveId, intensity);
            drawParallaxFrame(recCanvas, pose, progress);
            // 同步映照到主舞台画布，用户可实时观看录屏进度
            if (magicLiveCanvas && recToken === magicMountToken) {
              magicLiveCanvas.getContext("2d").drawImage(recCanvas, 0, 0);
            }
          },
          onProgress: progress => {
            magicState.recordProgress = progress;
            if (recToken === magicMountToken && host.isConnected) {
              const bar = host.querySelector("[data-magic-rec-bar]");
              const lbl = host.querySelector("[data-magic-rec-label]");
              if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
              if (lbl) lbl.textContent = `正在实时编码 6 秒裸眼 3D 运镜视频… ${Math.round(progress * 100)}%`;
            }
          }
        });

        if (magicState.videoUrl) {
          try { URL.revokeObjectURL(magicState.videoUrl); } catch {}
        }
        magicState.videoUrl = result.url;
        magicState.videoBlob = result.blob;
        magicState.videoExt = result.ext || "mp4";
        const fname = `${core.sanitizeName(core.state.sourceName, "magic-3d")}-3D运镜.${magicState.videoExt}`;
        core.triggerBlobDownload(result.blob, fname);
        magicState.status = `🎬 6 秒裸眼 3D 运镜视频已导出（.${magicState.videoExt}），可在下方循环回放或再次下载！`;
      } catch (err) {
        magicState.status = "录屏提示：" + (err?.message || "视频录制失败，建议使用新版 Chrome / Edge");
      } finally {
        magicState.recording = false;
        magicState.recordProgress = 0;
        if (core.state.activeLab === "magic-stage") core.renderStage();
      }
    });

    // 画布正下方快捷导出与分享按钮绑定
    host.querySelector("[data-magic-quick-mp4]")?.addEventListener("click", () => {
      if (!magicState.layers.length) {
        extractAutoCenterForegroundLayer();
      }
      host.querySelector("[data-magic-record-mp4]")?.click();
    });

    host.querySelector("[data-magic-quick-fuse]")?.addEventListener("click", () => {
      host.querySelector("[data-magic-fuse-ai]")?.click();
    });

    host.querySelector("[data-magic-export-png]")?.addEventListener("click", () => {
      const out = makeCanvas(MAGIC_W, MAGIC_H);
      drawMagicEditorCanvas(out, true);
      const fname = `${core.sanitizeName(core.state.sourceName, "magic")}-拆层构图.png`;
      core.downloadDataUrl(out.toDataURL("image/png"), fname);
      magicState.status = `🖼 已保存当前拆层构图高清图（${fname}）！`;
      core.renderStage();
    });

    host.querySelector("[data-magic-export-html]")?.addEventListener("click", () => {
      if (!magicState.patchedCanvas && !magicState.origCanvas) {
        magicState.status = "画布尚未就绪，请先选择或上传一张照片。";
        core.renderStage();
        return;
      }
      if (!magicState.layers.length) {
        extractAutoCenterForegroundLayer();
      }
      try {
        const bgCanvas = magicState.patchedCanvas || magicState.origCanvas;
        const bgData = bgCanvas.toDataURL("image/jpeg", 0.90);
        const layerSpecs = getSortedVisibleLayers().map(l => ({
          x: l.x / MAGIC_W,
          y: l.y / MAGIC_H,
          w: (l.w * l.scale) / MAGIC_W,
          h: (l.h * l.scale) / MAGIC_H,
          rot: l.rot || 0,
          z: l.z || 0.6,
          src: l.canvas.toDataURL("image/png")
        }));
        const title = core.sanitizeName(core.state.sourceName, "裸眼3D互动作品");
        const htmlDoc = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${core.escapeHtml(title)} · 裸眼 3D 互动卡片</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#102027,#05090c);color:#e9f7f2;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden;padding:16px}
.wrap{display:grid;gap:12px;justify-items:center;max-width:960px;width:100%}
.stage{position:relative;width:min(94vw,860px);aspect-ratio:960/680;border-radius:16px;overflow:hidden;border:1px solid rgba(216,242,162,.35);box-shadow:0 28px 80px rgba(0,0,0,.75);background:#060b0e;touch-action:none;cursor:move}
.bg,.layer{position:absolute;inset:0;width:100%;height:100%;will-change:transform;pointer-events:none}
.bg{object-fit:cover;transform:scale(1.08)}
.layer{width:auto;height:auto;transform-origin:center center;filter:drop-shadow(0 16px 26px rgba(0,0,0,.45))}
.tip{font-size:13px;color:#9cc9bc;text-align:center}
</style>
</head>
<body>
<div class="wrap">
  <div class="stage" id="stage">
    <img class="bg" id="bg" src="${bgData}" alt="背景">
  </div>
  <p class="tip">🕶 移动鼠标 / 手指滑动屏幕即可体验裸眼 3D 立体景深 · 由风沙生图工作台导出</p>
</div>
<script>
const layers = ${JSON.stringify(layerSpecs).replace(/</g, "\\u003c")};
const stage = document.getElementById("stage");
const bg = document.getElementById("bg");
const els = layers.map(l => {
  const img = document.createElement("img");
  img.className = "layer";
  img.src = l.src;
  img.style.left = (l.x * 100) + "%";
  img.style.top = (l.y * 100) + "%";
  img.style.width = (l.w * 100) + "%";
  img.style.height = (l.h * 100) + "%";
  stage.appendChild(img);
  return {el: img, l};
});
let tx = 0, ty = 0, cx = 0, cy = 0, autoT = 0, hovering = false;
stage.addEventListener("pointermove", e => {
  hovering = true;
  const r = stage.getBoundingClientRect();
  tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
  ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
});
stage.addEventListener("pointerleave", () => { hovering = false; });
function tick() {
  if (!hovering) {
    autoT += 0.022;
    tx = Math.sin(autoT) * 0.72;
    ty = Math.cos(autoT * 0.7) * 0.42;
  }
  cx += (tx - cx) * 0.1;
  cy += (ty - cy) * 0.1;
  bg.style.transform = \`translate3d(\${(-cx*16).toFixed(2)}px,\${(-cy*12).toFixed(2)}px,0) scale(1.09)\`;
  els.forEach(({el, l}) => {
    const k = 28 * (0.5 + Math.max(0.2, l.z));
    el.style.transform = \`translate(-50%,-50%) translate3d(\${(cx*k).toFixed(2)}px,\${(cy*k*0.75).toFixed(2)}px,0) rotate(\${l.rot}deg)\`;
  });
  requestAnimationFrame(tick);
}
tick();
</script>
</body>
</html>`;
        const blob = new Blob([htmlDoc], {type: "text/html;charset=utf-8"});
        const fname = `${title}-裸眼3D互动卡片.html`;
        core.triggerBlobDownload(blob, fname);
        magicState.status = `🌐 已导出独立可分享裸眼 3D 互动页（${fname}），发给微信好友或客户双击即可用鼠标/手机看 3D！`;
        core.renderStage();
      } catch (err) {
        magicState.status = "导出 3D 互动页提示：" + (err?.message || "请先等待底图加载完成");
        core.renderStage();
      }
    });

    // 下载成品
    host.querySelector("[data-magic-use-fuse-as-bg]")?.addEventListener("click", async () => {
      if (!magicState.fuseResultUrl) return;
      const m = String(magicState.fuseResultUrl).match(/\/api\/assets\/([a-f0-9]{32})/);
      await core.applyNewSource(magicState.fuseResultUrl, "AI融合大片", m ? m[1] : "");
      magicState.status = "✅ 已将 AI 融合大片设为新底图！现在点「⚡ 一键自动拆出中心主体层」即可立刻制作裸眼 3D 视频！";
      core.persistLabsState();
      core.renderStage();
    });

    host.querySelector("[data-magic-dl-fuse]")?.addEventListener("click", () => {
      if (magicState.fuseResultUrl) {
        core.downloadDataUrl(magicState.fuseResultUrl, `${core.sanitizeName(core.state.sourceName, "magic")}-AI无痕融合大片.png`);
      }
    });

    host.querySelector("[data-magic-dl-video]")?.addEventListener("click", () => {
      if (magicState.videoBlob) {
        core.triggerBlobDownload(magicState.videoBlob, `${core.sanitizeName(core.state.sourceName, "magic-3d")}-3D运镜.${magicState.videoExt}`);
      }
    });
  }

  window.CreativeLabs.registerModule({
    id: "magic-stage",
    category: "studio3d",
    badge: "拆层魔术",
    title: "单图拆层魔术画板 & 裸眼 3D",
    desc: "把真实照片里的物体拆成独立景深图层随便拖拽摆位，叠加手绘魔术涂鸦让 AI 无痕融合，或直出裸眼 3D 视差运镜视频",
    init(core) {
      magicCore = core;
      ensureModuleStyles();
    },
    render: renderMagicStage,
    unmount() {
      magicMountToken++;
      stopMagicPreviewLoop();
      magicDrag = null;
      magicLiveCanvas = null;
    },
    collectImages() {
      const list = [];
      if (magicState.fuseResultUrl) {
        list.push({url: magicState.fuseResultUrl, name: "拆层魔术-AI无痕融合大片"});
      }
      if (magicState.aiCutoutUrl) {
        list.push({url: magicState.aiCutoutUrl, name: "拆层魔术-AI主体前景抠图"});
      }
      return list;
    },
    clearOutputs() {
      magicState.fuseResultUrl = "";
      magicState.aiCutoutUrl = "";
      if (magicState.videoUrl) {
        try { URL.revokeObjectURL(magicState.videoUrl); } catch {}
      }
      magicState.videoUrl = "";
      magicState.videoBlob = null;
      magicState.status = "";
    },
    getPersistData() {
      return {
        doodlePrompt: magicState.doodlePrompt,
        cameraMove: magicState.cameraMove,
        parallaxIntensity: magicState.parallaxIntensity,
        autoDepthFallback: magicState.autoDepthFallback,
        fuseResultUrl: magicState.fuseResultUrl && !magicState.fuseResultUrl.startsWith("blob:") ? magicState.fuseResultUrl : "",
        aiCutoutUrl: magicState.aiCutoutUrl && !magicState.aiCutoutUrl.startsWith("blob:") ? magicState.aiCutoutUrl : ""
      };
    },
    hydratePersistData(data) {
      if (!data || typeof data !== "object") return;
      if (typeof data.doodlePrompt === "string") magicState.doodlePrompt = data.doodlePrompt;
      if (data.cameraMove && CAMERA_MOVES.some(m => m.id === data.cameraMove)) magicState.cameraMove = data.cameraMove;
      if (Number.isFinite(Number(data.parallaxIntensity))) magicState.parallaxIntensity = clamp(Number(data.parallaxIntensity), 0.2, 2.0);
      if (typeof data.autoDepthFallback === "boolean") magicState.autoDepthFallback = data.autoDepthFallback;
      if (typeof data.fuseResultUrl === "string") magicState.fuseResultUrl = data.fuseResultUrl;
      if (typeof data.aiCutoutUrl === "string") magicState.aiCutoutUrl = data.aiCutoutUrl;
    }
  });

  /* ==========================================================================
     MODULE 2: 一图看懂万物 · 顶级视觉信息图 (visual-infographic)
     ========================================================================== */
  const INFO_MOTIFS = [
    {
      id: "travel-zine",
      name: "手绘旅行手账地图",
      shortDesc: "温润水彩路线、地标插画与贴纸注记",
      swatches: ["#f5ebd8", "#d96b52", "#4b7f78", "#e8b44c"],
      artDirection: "顶级编辑级博物插画与日系水彩旅行手账地图风格：温润米白特种水彩纸底纹、精细手绘路线虚线与方向箭头、地标建筑迷你水彩插画、复古邮票/胶带贴纸装饰、清晰分区编号与精致手写感中文标题排版。"
    },
    {
      id: "blueprint",
      name: "建筑剖面结构蓝图",
      shortDesc: "普鲁士蓝底精密白线与工程标尺",
      swatches: ["#0e2a47", "#ffffff", "#6be6ff", "#f3c969"],
      artDirection: "博物馆级工业工程建筑剖面蓝图风格：深邃普鲁士蓝工程图纸底色配精密坐标网格、高对比纯白与青色等距轴测（Isometric）结构拆解线稿、精确引线标尺、科技数据框与极简无衬线中文工程排版。"
    },
    {
      id: "newspaper",
      name: "复古头版报纸",
      shortDesc: "经典衬线大标题、多栏网格与铜版插画",
      swatches: ["#ebe1cc", "#1d1a16", "#8c3329", "#b8965a"],
      artDirection: "百年典藏复古大报头版与独立杂志设计风格：微泛黄细腻新闻纸纤维肌理、庄重醒目的中式/经典衬线大标题报头、精致细线多栏编辑网格、复古铜版雕刻风插画与数据专栏框、朱红/墨黑双色点缀。"
    },
    {
      id: "luxury-report",
      name: "高奢黑金数据年报",
      shortDesc: "暗曜石底、香槟金图表与极简高定",
      swatches: ["#0c1014", "#e6c785", "#6ce8c6", "#f4f6f7"],
      artDirection: "国际高端商业财经周刊 × 高定黑金年度战略报告风格：深邃哑光黑曜石背景、拉丝香槟金细线边框与大字号核心数字、极简现代环形图/折线图数据可视化、微距精致图标与克制高定留白排版。"
    },
    {
      id: "comic-guide",
      name: "漫画一页流教程",
      shortDesc: "明快日系分格、萌趣角色与气泡步骤",
      swatches: ["#fff9ea", "#ff6b6b", "#4ecdc4", "#ffd166"],
      artDirection: "爆款科普漫画一页流教程风格：明快奶油白底色与清晰漫画分格框架、可爱生动的小向导 Q 版插画角色演示每一步、高可读性步骤数字徽章、清脆对话框气泡要点与高饱和活力点缀色。"
    },
    {
      id: "natgeo-cutaway",
      name: "博物百科科普剖面",
      shortDesc: "全景生态剖视图、精密数据引线与实景插画",
      swatches: ["#f7f3e8", "#f7c815", "#1c4e4f", "#c95b3c"],
      artDirection: "典藏级自然科学百科全景剖面图风格：标志性明黄细边框与象牙白百科版面、超高精度全景自然生态或机械立体剖视图（Cutaway Illustration）、纤细精准的数据引线标注、海拔/比例尺图表与严谨权威的中文字体层级。"
    },
    {
      id: "keynote-bento",
      name: "极简科技大字报 Bento",
      shortDesc: "暗黑磨砂卡片网格、超大渐变数字指标",
      swatches: ["#090b10", "#1c222e", "#5ac8fa", "#bf5af2"],
      artDirection: "国际极简科技发布会经典 Bento Grid 总结大字报风格：深邃纯黑与微光磨砂玻璃圆角卡片矩阵、极具视觉冲击力的超大霓虹渐变核心数字与参数指标、极简精密工业风 3D 图标与极致克制的无衬线现代中文排版。"
    },
    {
      id: "ink-scroll",
      name: "东方水墨卷轴图鉴",
      shortDesc: "宣纸留白、朱红印章、竖排题跋与工笔配图",
      swatches: ["#efe7d6", "#232528", "#b5332a", "#5f7a6d"],
      artDirection: "东方古典博物院典藏水墨卷轴图鉴风格：温润做旧宣纸纤维与优雅留白意境、细腻青绿山水与工笔白描博物配图、典雅朱红篆刻印章与细线卷轴边框、结合竖排典雅题跋与现代清晰宋体中文知识解说。"
    }
  ];

  const INFO_STARTERS = [
    {
      id: "kyoto",
      label: "京都 3 日手绘旅行攻略",
      motif: "travel-zine",
      topic: "京都 3 日深度人文美食攻略：Day1 伏见稻荷大社千本鸟居 + 清水寺二年坂三年坂 + 祇园花见小路怀石料理；Day2 岚山渡月桥 + 嵯峨野竹林小径 + 天龙寺庭院 + 金阁寺；Day3 锦市场早茶小吃 + 鸭川骑行发呆 + 宇治抹茶甜品伴手礼。附交通 ICOCA 卡、避开人流时间表与人均预算建议。"
    },
    {
      id: "coffee",
      label: "手冲咖啡豆风味地图",
      motif: "newspaper",
      topic: "一图看懂精品手冲咖啡豆风味地图：对比埃塞俄比亚耶加雪菲（柑橘茉莉花香）、肯尼亚 AA（黑醋栗明亮果酸）、哥伦比亚惠兰（焦糖坚果平衡）、巴拿马瑰夏（水蜜桃佛手柑）与曼特宁（黑巧草本醇厚）；拆解浅中深烘焙曲线、水粉比 1:15、水温 90-93°C 与三段式注水黄金法则。"
    },
    {
      id: "durian",
      label: "如何挑出报恩榴莲指南",
      motif: "comic-guide",
      topic: "如何挑出皮薄肉厚「报恩榴莲」保姆级指南：1. 看果型：选母榴莲圆润鼓包多、不要瘦长尖头；2. 捏果刺：相邻两根大刺轻轻一捏能靠拢说明成熟度高；3. 闻果香：靠近底端有浓郁奶香甜味，无酒精发酵味；4. 摇果壳与看果柄：轻摇微有晃动感、果柄青绿新鲜不发黑；5. 辨品种：金枕甜糯、猫山王浓郁苦甜、黑刺丝滑。"
    },
    {
      id: "annual-2026",
      label: "2026 年度复盘与核心指标",
      motif: "luxury-report",
      topic: "2026 年度个人与团队高成长复盘报告：全年核心指标达成率 128%，重点项目交付 16 个，AI 工作流提效 3.4 倍，深度阅读 36 本，规律运动 180 天；拆解四大板块：核心里程碑、效率跃迁模型、关键踩坑与反思、2027 三大北极星目标。"
    },
    {
      id: "feynman",
      label: "费曼高效学习法一页流",
      motif: "blueprint",
      topic: "费曼高效学习法（Feynman Technique）系统结构拆解：为什么被动听课留存率只有 5%，而主动教授他人可达 90%？完整 4 步闭环：Step1 确立核心概念并写下空白页；Step2 用 12 岁孩子听得懂的大白话讲出来；Step3 定位卡壳盲区并回溯原典补漏；Step4 类比重构、精炼卡片与输出复用。"
    },
    {
      id: "ocean-zones",
      label: "深海万米垂直生态剖面",
      motif: "natgeo-cutaway",
      topic: "一图看懂深海 0-11000 米垂直生态剖面图鉴：透光带（0-200m 珊瑚礁与座头鲸）、弱光带（200-1000m 抹香鲸与发光水母）、午夜带（1000-4000m 巨型乌贼与灯笼鱼）、深渊带（4000-6000m 极端高压盲虾）与海沟超深渊带（10984m 马里亚纳海沟热泉口与狮子鱼）。"
    },
    {
      id: "ai-workstation",
      label: "旗舰 AI 芯片 Bento 大字报",
      motif: "keynote-bento",
      topic: "新一代桌面级 AI 创作引擎旗舰亮点 Bento 大字报：3nm 架构 128 核神经引擎、算力提升 4.2 倍、统一内存高达 192GB、8K 视频导出提速 360%、超静音双散热风道仅 22dB、端侧大模型秒级生图与全天 22 小时续航。"
    },
    {
      id: "song-tea",
      label: "宋代点茶器物风雅图鉴",
      motif: "ink-scroll",
      topic: "宋代点茶七汤法与经典茶器风雅图鉴：拆解建窑兔毫黑釉茶盏（衬托雪沫乳花）、竹丝茶筅（击拂起沫关键）、鎏金茶碾与茶罗（研茶如轻尘）、汤瓶候汤（蟹眼鱼眼水沸度）以及「咬盏不散」的文人点茶美学。"
    }
  ];

  function createDefaultBlueprint() {
    return {
      title: "京都 3 日人文漫游手账地图",
      subtitle: "避开人潮的古都经典路线 × 在地美食与交通全攻略",
      keyMetric: "3 天 · 9 大地标 · 人均 ¥3800",
      palette: "温润米白羊皮纸、朱砂红、抹茶绿与暖金",
      sections: [
        {
          heading: "Day 1 东山古韵线",
          metric: "07:00 错峰出发",
          bullets: ["伏见稻荷千本鸟居清晨拍无人大片", "清水寺漫步二年坂三年坂至祇园花见小路"],
          visualCue: "朱红千本鸟居与石板坡道五重塔手绘小插画"
        },
        {
          heading: "Day 2 岚山森系线",
          metric: "竹林 + 庭院",
          bullets: ["乘岚山小火车穿行嵯峨野竹林与渡月桥", "顺游天龙寺曹源池庭院与金阁寺倒影"],
          visualCue: "翠绿竹林小径、渡月桥与金色楼阁水彩插画"
        },
        {
          heading: "Day 3 烟火慢生活",
          metric: "鸭川 + 锦市场",
          bullets: ["锦市场品尝玉子烧与海鲜小串早餐", "下午鸭川河畔骑行喝宇治手打抹茶甜品"],
          visualCue: "鸭川跳乌龟石、自行车与抹茶圣代贴纸图标"
        },
        {
          heading: "交通卡与必吃清单",
          metric: "ICOCA 一卡通行",
          bullets: ["手机直接绑西瓜/ICOCA卡，地铁巴士无缝换乘", "必尝怀石豆腐料理、抹茶芭菲与拉面小路"],
          visualCue: "复古电车票、拉面碗与交通卡路线图徽章"
        },
        {
          heading: "避坑与摄影机位",
          metric: "黄金蓝调时刻",
          bullets: ["八坂塔机位建议日落前 30 分钟抵达", "热门抹茶老铺提前线上取号免排长队"],
          visualCue: "胶片相机、小太阳时钟与手绘打卡图钉"
        }
      ]
    };
  }

  const infoState = {
    topicText: INFO_STARTERS[0].topic,
    motifId: "travel-zine",
    format: "single", // single | carousel
    useSourceImage: false,
    refSourceMode: "global", // global | custom
    customRefUrl: "",
    customRefName: "",
    customRefAssetId: "",

    blueprint: createDefaultBlueprint(),
    polishing: false,
    polishStartAt: 0,
    planning: false,
    planStartAt: 0,

    generating: false,
    genStartAt: 0,
    singleResultUrl: "",

    // 4 张小红书知识组图状态
    carouselCards: [
      {index: 0, role: "封面总览图", status: "idle", startAt: 0, url: "", error: ""},
      {index: 1, role: "深度卡 02", status: "idle", startAt: 0, url: "", error: ""},
      {index: 2, role: "深度卡 03", status: "idle", startAt: 0, url: "", error: ""},
      {index: 3, role: "深度卡 04", status: "idle", startAt: 0, url: "", error: ""}
    ],
    zipBusy: false,
    webSearch: true,
    verifiedSources: [],
    status: ""
  };

  let infoMountToken = 0;

  function getActiveInfoRef(core) {
    if (infoState.refSourceMode === "custom") {
      return {
        mode: "custom",
        url: infoState.customRefUrl,
        name: infoState.customRefName || "专属上传参考图",
        assetId: infoState.customRefAssetId || ""
      };
    }
    return {
      mode: "global",
      url: core.state.sourceUrl || "",
      name: core.state.sourceName || "全局当前源图",
      assetId: core.state.sourceAssetId || ""
    };
  }

  async function resolveInfoRefImageIds(core) {
    if (!infoState.useSourceImage) return [];
    const ref = getActiveInfoRef(core);
    if (!ref.url) throw new Error("请重新选择参考图，或关闭参考图后生成。");
    const srcId = await core.ensureImageUploadedToAsset(ref.url, ref.name, ref.assetId);
    if (srcId) {
      if (ref.mode === "custom" && infoState.customRefUrl === ref.url) {
        infoState.customRefAssetId = srcId;
        infoState.customRefUrl = `/api/assets/${srcId}`;
      }
      return [srcId];
    }
    return [];
  }

  let infoRefVersion = 0;
  async function importInfoCustomRefFile(file, core) {
    if (!file || !String(file.type || "").startsWith("image/")) return;
    const version = ++infoRefVersion;
    const objUrl = URL.createObjectURL(file);
    try {
      const img = await core.loadImg(objUrl);
      if (version !== infoRefVersion) return;
      const maxEdge = 1280;
      const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const c = makeCanvas(
        Math.max(64, Math.round((img.naturalWidth || 512) * scale)),
        Math.max(64, Math.round((img.naturalHeight || 512) * scale))
      );
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL("image/jpeg", 0.88);
      infoState.customRefUrl = dataUrl;
      infoState.customRefName = file.name || "信息图专属参考图.jpg";
      infoState.customRefAssetId = "";
      infoState.refSourceMode = "custom";
      infoState.useSourceImage = true;
      infoState.status = `🖼 已载入信息图专属参考图「${infoState.customRefName}」，生图时将自然融入核心视觉主插画！`;
      core.persistLabsState();
      if (core.state.activeLab === "visual-infographic") core.renderStage();

      // 后台尝试同步为云端素材，便于跨刷新持久化
      const capturedUrl = dataUrl;
      const capturedName = infoState.customRefName;
      try {
        const savedId = await core.ensureImageUploadedToAsset(capturedUrl, capturedName, "");
        if (savedId && infoState.customRefUrl === capturedUrl) {
          infoState.customRefAssetId = savedId;
          infoState.customRefUrl = `/api/assets/${savedId}`;
          core.persistLabsState();
        }
      } catch {}
    } finally {
      try { URL.revokeObjectURL(objUrl); } catch {}
    }
  }

  function getInfoMotif(id) {
    return INFO_MOTIFS.find(m => m.id === id) || INFO_MOTIFS[0];
  }

  function normalizeSections(list) {
    if (!Array.isArray(list) || !list.length) return createDefaultBlueprint().sections;
    return list.slice(0, 6).map((s, idx) => ({
      heading: String(s?.heading || `核心板块 ${idx + 1}`).trim(),
      metric: String(s?.metric || "").trim(),
      bullets: Array.isArray(s?.bullets)
        ? s.bullets.map(b => String(b || "").trim()).filter(Boolean)
        : String(s?.bullets || "").split(/\r?\n/).map(b => b.trim()).filter(Boolean),
      visualCue: String(s?.visualCue || "").trim()
    }));
  }

  function buildSingleInfographicPrompt() {
    const motif = getInfoMotif(infoState.motifId);
    const bp = infoState.blueprint;
    const sectionsText = (bp.sections || []).slice(0, 6).map((s, i) => {
      const bStr = (s.bullets || []).slice(0, 4).join("；");
      return `板块 ${i + 1}「${s.heading}」${s.metric ? `（${s.metric}）` : ""}：${bStr || "精炼要点"}；配图：${s.visualCue || "精致主题小插画"}`;
    }).join("\n");

    const sourceNote = infoState.useSourceImage
      ? "请将参考图的主体画面优雅融合作为整张信息图的核心视觉主插画，与整体画风和配色无缝统一。"
      : "";

    return [
      "创作一张典藏编辑级竖版中文视觉信息图海报（清晰易读、图文并茂的现代平面信息设计）。",
      `视觉风格：${motif.artDirection}`,
      `色彩方案：${bp.palette || "高级和谐主题配色"}。`,
      `顶部报头：清晰排版主标题「${bp.title || "一图看懂万物"}」，副标题「${bp.subtitle || ""}」${bp.keyMetric ? `，徽章指标「${bp.keyMetric}」` : ""}。`,
      sourceNote,
      `分板块图文结构（清晰分格与序号引导）：\n${sectionsText}`,
      "排版要求：中文标题与核心短句清晰工整、层次分明、插画细腻优雅、留白得体。"
    ].filter(Boolean).join("\n");

  }

  function buildCarouselCardSpecs() {
    const motif = getInfoMotif(infoState.motifId);
    const bp = infoState.blueprint;
    const secs = bp.sections && bp.sections.length ? bp.sections : createDefaultBlueprint().sections;

    // 将 sections 合理分配到第 2、3、4 张深度卡片中
    const buckets = [[], [], []];
    secs.forEach((sec, idx) => {
      const target = Math.min(2, Math.floor((idx * 3) / Math.max(1, secs.length)));
      buckets[target].push({...sec, seq: idx + 1});
    });

    const unifiedHeader = `全套 4 张小红书知识信息图组图必须严格保持统一视觉体系——美术母题：${motif.artDirection} 统一配色：${bp.palette || "高级主题配色"}。字体体系、边框细节与插画笔触 100% 一致，文字清晰准确无乱码。`;
    const sourceNote = infoState.useSourceImage
      ? "请将参考图主体作为视觉核心元素自然融入本卡片主插画中。"
      : "";

    const indexPreview = secs.map((s, i) => `0${i + 1} ${s.heading}`).join(" · ");

    const card1Prompt = [
      unifiedHeader,
      `【第 1/4 张 · 爆款封面总览卡】`,
      `居中上方以极高视觉冲击力排版大标题「${bp.title}」，副标题「${bp.subtitle}」${bp.keyMetric ? `，高光徽章标注「${bp.keyMetric}」` : ""}。`,
      sourceNote || `中央绘制一张高度吸睛的主题全景主插画（围绕「${bp.title}」核心意象）。`,
      `底部以精致目录胶囊条预告后续板块：${indexPreview}，角落标注「01 / 04 · 左滑看干货」。高点击率小红书知识博主杂志封面质感。`
    ].join("\n");

    const deepPrompts = buckets.map((group, gIdx) => {
      const cardNo = gIdx + 2;
      const roleTitle = group.length ? group.map(x => x.heading).join(" & ") : `深度解析 0${cardNo}`;
      const detailLines = group.map(s => {
        const bStr = (s.bullets || []).join("；");
        return `模块 0${s.seq}「${s.heading}」${s.metric ? `（亮点指标：${s.metric}）` : ""}：要点为「${bStr}」，搭配具象插画「${s.visualCue || s.heading}」`;
      }).join("；\n");
      return {
        role: `0${cardNo}/04 ${roleTitle.slice(0, 12)}`,
        prompt: [
          unifiedHeader,
          `【第 ${cardNo}/4 张 · 分板块深度信息图卡】`,
          `顶部小眉标显示系列主题「${bp.title}」与页码徽章「0${cardNo} / 04」。`,
          `本页核心深度拆解内容：\n${detailLines || `围绕「${bp.title}」展开第 ${cardNo} 部分可视化干货与实用步骤图解。`}`,
          `采用清晰的信息层级、大号关键数字、醒目编号标签与精致插画图文混排，底部留白平衡，极高收藏转发欲。`
        ].join("\n")
      };
    });

    return [
      {index: 0, role: "01/04 封面总览图", prompt: card1Prompt},
      {index: 1, role: deepPrompts[0].role, prompt: deepPrompts[0].prompt},
      {index: 2, role: deepPrompts[1].role, prompt: deepPrompts[1].prompt},
      {index: 3, role: deepPrompts[2].role, prompt: deepPrompts[2].prompt}
    ];
  }

  function renderVisualInfographic(host, core) {
    infoMountToken++;
    const myToken = infoMountToken;
    ensureModuleStyles();
    const esc = core.escapeHtml;
    const motif = getInfoMotif(infoState.motifId);
    const bp = infoState.blueprint;
    const sections = bp.sections || [];
    const activeRef = getActiveInfoRef(core);
    const hasCustomRef = Boolean(infoState.customRefUrl);
    const readyCarouselCount = infoState.carouselCards.filter(c => c.url).length;
    const anyCarouselBusy = infoState.carouselCards.some(c => c.status === "running");

    host.innerHTML = `
      <section class="card labs-workspace stack">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2>一图看懂万物 · 顶级视觉信息图</h2>
            <p class="meta">输入主题、旅行攻略或长文笔记，AI 自动扩写润色并提炼结构化蓝图，8 大杂志/博物馆母题直出巨幅信息长图或 4 张小红书知识组图。</p>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            ${core.renderModelSelectHtml()}
            ${(infoState.singleResultUrl || readyCarouselCount > 0) ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="visual-infographic">清空成图</button>` : ""}
          </div>
        </div>

        ${infoState.status ? `<p class="labs-banner-note">${esc(infoState.status)}</p>` : ""}

        <!-- 1. 主题输入 + 灵感模板 + 参考图融合 + 输出形态 -->
        <div class="labs-info-top-grid">
          <div class="labs-info-box">
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <strong>① 输入主题、攻略或长文笔记</strong>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-info-polish-topic ${infoState.polishing ? "disabled" : ""} title="让 AI 将你的简短关键词扩写为结构清晰、数据丰富的干货素材">
                ${infoState.polishing
                  ? `⏳ AI 扩写中… <span data-live-timer="${infoState.polishStartAt}">${((performance.now() - infoState.polishStartAt) / 1000).toFixed(1)}s</span>`
                  : "✨ AI 扩写素材"}
              </button>
            </div>
            <div class="labs-pill-row">
              ${INFO_STARTERS.map(st => `
                <button type="button" class="btn btn-secondary" data-info-starter="${st.id}" aria-pressed="${infoState.topicText === st.topic}">${esc(st.label)}</button>`).join("")}
            </div>
            <textarea class="textarea" rows="4" data-info-topic placeholder="输入你想可视化讲解的主题、旅游行程、产品卖点、年度数据或任意一段长文笔记…">${esc(infoState.topicText)}</textarea>

            <!-- 专属可选参考图融合区（支持全局源图或单独上传/拖拽） -->
            <div class="labs-info-ref-box ${infoState.useSourceImage ? "is-enabled" : ""}" data-info-ref-dropzone>
              <div class="row-between" style="flex-wrap:wrap;gap:8px">
                <label class="labs-check" style="font-size:12px">
                  <input type="checkbox" data-info-use-src ${infoState.useSourceImage ? "checked" : ""}>
                  <span><strong>融合参考图作为核心主插画</strong>（可选）</span>
                </label>
                <div class="row" style="gap:6px;flex-wrap:wrap">
                  <label class="labs-magic-upload-btn" style="padding:5px 11px;font-size:11px" title="为本张信息图单独上传或拖入参考图">
                    <span>📁 上传专属参考图</span>
                    <input type="file" accept="image/*" data-info-ref-upload>
                  </label>
                  ${hasCustomRef ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-info-ref-clear title="移除专属参考图并切回全局源图">清除专属图</button>` : ""}
                </div>
              </div>
              <div class="labs-info-ref-preview">
                <div class="labs-info-ref-meta">
                  ${activeRef.url ? `<img class="labs-info-ref-thumb" src="${esc(activeRef.url)}" alt="">` : ""}
                  <div class="stack" style="gap:2px;min-width:0">
                    <span class="labs-info-ref-name">${esc(activeRef.name)}</span>
                    <span class="meta" style="font-size:11px">
                      ${infoState.useSourceImage
                        ? (activeRef.mode === "custom" ? "已启用：本信息图专属参考图（支持直接拖拽新图片到此框替换）" : "已启用：当前工作台全局源图（也可上传专属图独立使用）")
                        : "未勾选时为纯文生图；可直接拖入本地图片到此区域自动启用参考融合"}
                    </span>
                  </div>
                </div>
                ${hasCustomRef ? `
                  <div class="labs-pill-row" style="gap:5px">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-info-ref-mode="global" aria-pressed="${infoState.refSourceMode === "global"}">用全局源图</button>
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-info-ref-mode="custom" aria-pressed="${infoState.refSourceMode === "custom"}">用专属参考图</button>
                  </div>` : ""}
              </div>
            </div>
          </div>

          <div class="labs-info-box">
            <strong>② 选择出版形态 & AI 提炼蓝图</strong>
            <div class="labs-pill-row">
              <button type="button" class="btn btn-secondary" data-info-format="single" aria-pressed="${infoState.format === "single"}">📜 单张巨幅竖版长图 (1024×1536)</button>
              <button type="button" class="btn btn-secondary" data-info-format="carousel" aria-pressed="${infoState.format === "carousel"}">📱 小红书 4 张知识组图 (4×1024×1360)</button>
            </div>
            <p class="meta" style="margin:0;font-size:12px;line-height:1.6">
              ${infoState.format === "single"
                ? "单张巨幅长图将浓缩全部核心板块于一页，兼具《国家地理》信息密度与印刷级视觉层次。"
                : "小红书 4 张连贯知识组图包含 1 张吸睛封面总览 + 3 张分板块深度图文卡，风格 100% 统一且支持一键 ZIP 打包。"}
            </p>
            <label class="labs-check" style="font-size:12px">
              <input type="checkbox" data-info-web-search ${infoState.webSearch ? "checked" : ""}>
              <span>🌐 <strong>AI 联网搜索核实核心事实与数据</strong>（拒绝杜撰、更实用准确）</span>
            </label>
            <button type="button" class="btn btn-secondary" data-info-plan ${infoState.planning ? "disabled" : ""}>
              ${infoState.planning
                ? `🤖 ${infoState.webSearch ? "联网核实并提炼蓝图中…" : "AI 架构师提炼中…"} <span data-live-timer="${infoState.planStartAt}">${((performance.now() - infoState.planStartAt) / 1000).toFixed(1)}s</span>`
                : (infoState.webSearch ? "🌐 联网核实并提炼视觉蓝图" : "🤖 AI 架构师提炼视觉蓝图")}
            </button>
            ${infoState.verifiedSources?.length ? `
              <div class="meta" style="font-size:11.5px;line-height:1.5;color:#9cf2d8">
                ✅ 已联网核对 ${infoState.verifiedSources.length} 条真实信源：${infoState.verifiedSources.slice(0, 3).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline;margin-right:8px">${esc((s.title || "参考来源").slice(0, 18))}</a>`).join("")}
              </div>` : ""}
            <button type="button" class="btn btn-primary" data-info-generate>
              ${(() => {
                const cnt = core.asyncTasks.countRunning("visual-infographic");
                const base = infoState.format === "single" ? "✨ 生成巨幅视觉信息长图" : "✨ 批量生成 4 张连贯知识组图";
                return `${base}${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
              })()}
            </button>
            ${core.asyncTasks.renderBar("visual-infographic")}
          </div>
        </div>

        <!-- 2. 8 大杂志/博物馆级视觉母题 -->
        <div class="stack" style="gap:9px">
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <strong>③ 8 大杂志 / 博物馆级视觉母题</strong>
            <span class="meta" style="font-size:12px">当前母题：<b style="color:var(--accent)">${esc(motif.name)}</b></span>
          </div>
          <div class="labs-info-motif-grid">
            ${INFO_MOTIFS.map(m => `
              <button type="button" class="labs-info-motif-card ${infoState.motifId === m.id ? "is-active" : ""}" data-info-motif="${m.id}" aria-pressed="${infoState.motifId === m.id}">
                <div class="labs-info-motif-swatch">${m.swatches.map(hex => `<i style="background:${hex}"></i>`).join("")}</div>
                <strong>${esc(m.name)}</strong>
                <span>${esc(m.shortDesc)}</span>
              </button>`).join("")}
          </div>
        </div>

        <!-- 3. 可编辑视觉蓝图面板 -->
        <div class="labs-info-box">
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
              <strong>④ 可编辑信息图视觉蓝图（${sections.length} / 6 个板块）</strong>
              <span class="labs-badge">生图前可自由增删排序</span>
            </div>
            <button type="button" class="btn btn-secondary labs-mini-btn" data-info-add-sec ${sections.length >= 6 ? "disabled" : ""}>+ 新增板块</button>
          </div>

          <div class="labs-info-blueprint-meta">
            <label class="stack" style="gap:5px">
              <span class="meta" style="font-size:12px">主标题</span>
              <input type="text" class="input" data-info-bp="title" value="${esc(bp.title)}" placeholder="输入吸睛主标题">
            </label>
            <label class="stack" style="gap:5px">
              <span class="meta" style="font-size:12px">副标题</span>
              <input type="text" class="input" data-info-bp="subtitle" value="${esc(bp.subtitle)}" placeholder="输入精炼副标题">
            </label>
            <label class="stack" style="gap:5px">
              <span class="meta" style="font-size:12px">核心数字 / 结论徽章</span>
              <input type="text" class="input" data-info-bp="keyMetric" value="${esc(bp.keyMetric)}" placeholder="例如：3天 · 9大地标 · 人均¥3800">
            </label>
            <label class="stack" style="gap:5px">
              <span class="meta" style="font-size:12px">建议配色方案</span>
              <input type="text" class="input" data-info-bp="palette" value="${esc(bp.palette)}" placeholder="例如：羊皮纸米白、朱红与靛青">
            </label>
          </div>

          <div class="labs-info-sections-grid">
            ${sections.map((sec, idx) => `
              <div class="labs-info-section-card">
                <div class="labs-info-sec-head">
                  <span class="labs-badge">板块 0${idx + 1}</span>
                  <div class="labs-info-sec-actions">
                    <button type="button" class="btn btn-ghost labs-mini-btn labs-info-sec-icon-btn" data-info-move-sec="${idx}" data-move-dir="-1" ${idx === 0 ? "disabled" : ""} title="上移板块">↑</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn labs-info-sec-icon-btn" data-info-move-sec="${idx}" data-move-dir="1" ${idx === sections.length - 1 ? "disabled" : ""} title="下移板块">↓</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn labs-info-sec-icon-btn" data-info-del-sec="${idx}" ${sections.length <= 1 ? "disabled" : ""} title="删除该板块">×</button>
                  </div>
                </div>
                <label class="labs-info-sec-field">
                  <span class="labs-info-sec-field-label">板块标题</span>
                  <input type="text" class="input" data-info-sec-field="heading" data-sec-idx="${idx}" value="${esc(sec.heading)}" placeholder="模块标题（4-10字）">
                </label>
                <label class="labs-info-sec-field">
                  <span class="labs-info-sec-field-label">亮点数字 / 标签</span>
                  <input type="text" class="input" data-info-sec-field="metric" data-sec-idx="${idx}" value="${esc(sec.metric)}" placeholder="关键数字或亮点标签">
                </label>
                <label class="labs-info-sec-field">
                  <span class="labs-info-sec-field-label">核心要点（每行一条）</span>
                  <textarea class="textarea" rows="3" data-info-sec-field="bullets" data-sec-idx="${idx}" placeholder="每行一条核心要点…">${esc((sec.bullets || []).join("\n"))}</textarea>
                </label>
                <label class="labs-info-sec-field">
                  <span class="labs-info-sec-field-label">配图 / 插画指引</span>
                  <input type="text" class="input" data-info-sec-field="visualCue" data-sec-idx="${idx}" value="${esc(sec.visualCue)}" placeholder="该板块具象小插画/图标描述">
                </label>
              </div>`).join("")}
          </div>
        </div>

        <!-- 4. 成品展示区 -->
        ${infoState.format === "single" ? `
          <div class="card labs-result-panel stack" style="gap:12px">
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <strong>📜 巨幅竖版信息长图成品（1024×1536）</strong>
              ${infoState.singleResultUrl ? `
                <div class="row" style="gap:6px">
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-zoom-url="${esc(infoState.singleResultUrl)}" data-zoom-name="${esc(bp.title || "顶级视觉信息图")}">放大查看细节</button>
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-info-dl-single>下载原图</button>
                </div>` : ""}
            </div>
            <div class="labs-info-single-stage">
              ${(() => {
                const runningInfo = core.asyncTasks.list("visual-infographic").find(t => t.status === "running");
                const failedInfo = core.asyncTasks.list("visual-infographic")[0];
                if (!infoState.singleResultUrl && runningInfo) {
                  return core.renderGeneratingOverlay(runningInfo.startAt, `正在后台精绘「${runningInfo.label}」（可继续修改母题并行发起）`);
                }
                if (infoState.singleResultUrl) {
                  return `<img src="${esc(infoState.singleResultUrl)}" alt="视觉信息图成品" class="labs-zoomable" data-zoom-url="${esc(infoState.singleResultUrl)}" data-zoom-name="${esc(bp.title || "顶级视觉信息图")}">`;
                }
                if (failedInfo && failedInfo.status === "error") {
                  return `<div class="labs-empty-stage">
                    <strong style="color:#ffb8be">⚠️ 上次生成未完成</strong>
                    <p class="meta" style="color:#ffd0d4">${esc(failedInfo.error)}</p>
                    <p class="meta">已内置版权词自动净化与安全重试策略，请直接点击上方「✨ 生成巨幅视觉信息长图」重新生成。</p>
                  </div>`;
                }
                return `<div class="labs-empty-stage">
                  <strong>准备就绪</strong>
                  <p class="meta">可先点击「🤖 AI 架构师提炼视觉蓝图」自动拆解内容，再点击「✨ 生成巨幅视觉信息长图」直出杂志级成品。</p>
                </div>`;
              })()}
            </div>
          </div>` : `
          <div class="card labs-result-panel stack" style="gap:12px">
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <strong>📱 小红书 4 张连贯知识组图（4 × 1024×1360）</strong>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-info-zip-carousel ${readyCarouselCount === 0 || infoState.zipBusy ? "disabled" : ""}>
                ${infoState.zipBusy ? "📦 正在打包 ZIP…" : `📦 一键打包下载组图 (ZIP · ${readyCarouselCount}/4)`}
              </button>
            </div>
            <div class="labs-info-carousel-grid">
              ${infoState.carouselCards.map((card, i) => `
                <div class="labs-info-card-slot">
                  <div class="row-between">
                    <strong style="font-size:13px">${esc(card.role || `卡片 0${i + 1}`)}</strong>
                    <span class="labs-cat-tag">0${i + 1}/04</span>
                  </div>
                  <div class="labs-info-card-preview">
                    ${card.status === "running"
                      ? core.renderGeneratingOverlay(card.startAt, `渲染第 ${i + 1} 张`)
                      : card.url
                        ? `<img src="${esc(card.url)}" alt="${esc(card.role)}" class="labs-zoomable" data-zoom-url="${esc(card.url)}" data-zoom-name="${esc(`${bp.title}-${card.role}`)}">`
                        : `<div class="labs-ip-placeholder">
                            <span>${card.status === "error" ? esc(card.error || "生成失败，请单张重出") : "待生成 · 点击上方批量生图"}</span>
                          </div>`}
                  </div>
                  <div class="row-between" style="gap:6px">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-info-regen-card="${i}" ${card.status === "running" ? "disabled" : ""}>🔄 单张重出</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-info-dl-card="${i}" ${card.url ? "" : "disabled"}>下载</button>
                  </div>
                </div>`).join("")}
            </div>
          </div>`}
      </section>`;

    core.bindModelSelect(host);
    core.bindZoomTriggers(host);

    // 灵感模板填充
    host.querySelectorAll("[data-info-starter]").forEach(btn => {
      btn.addEventListener("click", () => {
        const st = INFO_STARTERS.find(x => x.id === btn.dataset.infoStarter);
        if (!st) return;
        infoState.topicText = st.topic;
        infoState.motifId = st.motif;
        infoState.status = `已填入「${st.label}」主题素材并匹配推荐视觉母题，可点击「🤖 AI 架构师提炼视觉蓝图」自动生成专属分镜！`;
        core.persistLabsState();
        core.renderStage();
      });
    });

    // 主题文本框
    host.querySelector("[data-info-topic]")?.addEventListener("input", e => {
      infoState.topicText = e.target.value;
      core.persistLabsState();
    });

    // ✨ AI 扩写润色主题素材
    host.querySelector("[data-info-polish-topic]")?.addEventListener("click", async () => {
      if (infoState.polishing) return;
      const msg = (infoState.topicText || "").trim();
      if (!msg) {
        infoState.status = "请先输入几个关键词或简短主题，再点击「✨ AI 扩写素材」自动扩写干货要点！";
        core.renderStage();
        return;
      }
      infoState.polishing = true;
      infoState.polishStartAt = performance.now();
      infoState.status = `✨ AI 正在结合「${getInfoMotif(infoState.motifId).name}」母题扩写干货素材与核心指标…`;
      core.renderStage();
      try {
        const res = await core.fetchJson("labs/plan", "POST", {
          mode: "prompt-polish",
          scene: `视觉信息图主题素材与核心干货扩写（母题：${getInfoMotif(infoState.motifId).name}）`,
          message: msg
        });
        const plan = res?.plan || res;
        const expanded = String(plan?.prompt || "").trim();
        if (!expanded) throw new Error("未收到有效的扩写内容");
        if (infoState.topicText.trim() !== msg) {
          infoState.status = "主题已修改，保留当前输入。";
          return;
        }
        infoState.topicText = expanded;
        const tips = String(plan?.tips || "").trim();
        infoState.status = `✨ 已完成 AI 素材扩写${tips ? `（${tips}）` : ""}，现可点击「🤖 AI 架构师提炼视觉蓝图」自动拆解板块！`;
        core.persistLabsState();
      } catch (err) {
        infoState.status = "素材扩写提示：" + (err?.message || "请确认已登录并配置平台文本模型");
      } finally {
        infoState.polishing = false;
        if (core.state.activeLab === "visual-infographic") core.renderStage();
      }
    });

    // 融合参考图开关、专属本地上传与拖拽
    host.querySelector("[data-info-use-src]")?.addEventListener("change", e => {
      infoState.useSourceImage = Boolean(e.target.checked);
      core.persistLabsState();
      core.renderStage();
    });

    host.querySelector("[data-info-ref-upload]")?.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      try {
        await importInfoCustomRefFile(file, core);
      } catch (err) {
        infoState.status = "参考图上传提示：" + (err?.message || "图片读取失败");
        if (core.state.activeLab === "visual-infographic") core.renderStage();
      }
    });

    host.querySelector("[data-info-ref-clear]")?.addEventListener("click", () => {
      ++infoRefVersion;
      infoState.customRefUrl = "";
      infoState.customRefName = "";
      infoState.customRefAssetId = "";
      infoState.refSourceMode = "global";
      infoState.status = "已清除专属参考图并切回全局源图。";
      core.persistLabsState();
      core.renderStage();
    });

    host.querySelectorAll("[data-info-ref-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        ++infoRefVersion;
        infoState.refSourceMode = btn.dataset.infoRefMode === "custom" ? "custom" : "global";
        infoState.useSourceImage = true;
        core.persistLabsState();
        core.renderStage();
      });
    });

    const refDrop = host.querySelector("[data-info-ref-dropzone]");
    if (refDrop) {
      let refDragDepth = 0;
      refDrop.addEventListener("dragenter", e => {
        e.preventDefault();
        refDragDepth++;
        refDrop.classList.add("is-drop-hover");
      });
      refDrop.addEventListener("dragover", e => {
        e.preventDefault();
        refDrop.classList.add("is-drop-hover");
      });
      refDrop.addEventListener("dragleave", e => {
        e.preventDefault();
        refDragDepth = Math.max(0, refDragDepth - 1);
        if (refDragDepth === 0) refDrop.classList.remove("is-drop-hover");
      });
      refDrop.addEventListener("drop", async e => {
        e.preventDefault();
        refDragDepth = 0;
        refDrop.classList.remove("is-drop-hover");
        const file = e.dataTransfer?.files?.[0];
        if (file && String(file.type || "").startsWith("image/")) {
          try {
            await importInfoCustomRefFile(file, core);
          } catch (err) {
            infoState.status = "参考图拖入提示：" + (err?.message || "无法读取图片");
            if (core.state.activeLab === "visual-infographic") core.renderStage();
          }
        }
      });
    }

    // 切换输出格式
    host.querySelectorAll("[data-info-format]").forEach(btn => {
      btn.addEventListener("click", () => {
        infoState.format = btn.dataset.infoFormat === "carousel" ? "carousel" : "single";
        core.persistLabsState();
        core.renderStage();
      });
    });

    // 切换视觉母题
    host.querySelectorAll("[data-info-motif]").forEach(btn => {
      btn.addEventListener("click", () => {
        infoState.motifId = btn.dataset.infoMotif || "travel-zine";
        core.persistLabsState();
        core.renderStage();
      });
    });

    // 蓝图元信息编辑（不触发重绘保持光标焦点）
    host.querySelectorAll("[data-info-bp]").forEach(inp => {
      inp.addEventListener("input", () => {
        const key = inp.dataset.infoBp;
        if (key) {
          infoState.blueprint[key] = inp.value;
          core.persistLabsState();
        }
      });
    });

    // 板块内容编辑
    host.querySelectorAll("[data-info-sec-field]").forEach(el => {
      el.addEventListener("input", () => {
        const idx = Number(el.dataset.secIdx);
        const field = el.dataset.infoSecField;
        const sec = infoState.blueprint.sections?.[idx];
        if (!sec || !field) return;
        if (field === "bullets") {
          sec.bullets = el.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        } else {
          sec[field] = el.value;
        }
        core.persistLabsState();
      });
    });

    // 新增 / 排序 / 移除板块
    host.querySelector("[data-info-add-sec]")?.addEventListener("click", () => {
      if ((infoState.blueprint.sections || []).length >= 6) return;
      infoState.blueprint.sections.push({
        heading: `新增板块 ${infoState.blueprint.sections.length + 1}`,
        metric: "关键亮点",
        bullets: ["核心要点一：简洁清晰表达重点", "核心要点二：补充实操建议或数据"],
        visualCue: "精致主题小图标与装饰插画"
      });
      core.persistLabsState();
      core.renderStage();
    });

    host.querySelectorAll("[data-info-move-sec]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.infoMoveSec);
        const dir = Number(btn.dataset.moveDir);
        const list = infoState.blueprint.sections || [];
        const target = idx + dir;
        if (!Number.isInteger(idx) || target < 0 || target >= list.length) return;
        const tmp = list[idx];
        list[idx] = list[target];
        list[target] = tmp;
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelectorAll("[data-info-del-sec]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.infoDelSec);
        if ((infoState.blueprint.sections || []).length <= 1) return;
        infoState.blueprint.sections.splice(idx, 1);
        core.persistLabsState();
        core.renderStage();
      });
    });

    host.querySelector("[data-info-web-search]")?.addEventListener("change", e => {
      infoState.webSearch = !!e.target.checked;
      core.renderStage();
    });

    // AI 架构师提炼视觉蓝图（支持联网核实真实事实）
    host.querySelector("[data-info-plan]")?.addEventListener("click", async () => {
      if (infoState.planning) return;
      const msg = (infoState.topicText || "").trim();
      if (!msg) {
        infoState.status = "请先输入你想制作信息图的主题、攻略或笔记内容，或点击上方灵感模板一键填充。";
        core.renderStage();
        return;
      }
      infoState.planning = true;
      infoState.planStartAt = performance.now();
      infoState.status = infoState.webSearch
        ? `🌐 正在联网检索核实「${msg.slice(0, 20)}」真实事实，并按「${getInfoMotif(infoState.motifId).name}」母题提炼蓝图…`
        : `🤖 AI 信息架构师正在按「${getInfoMotif(infoState.motifId).name}」母题提炼高密度视觉蓝图…`;
      core.renderStage();
      try {
        const res = await core.fetchStreamPlan({
          mode: "infographic",
          message: msg,
          theme: getInfoMotif(infoState.motifId).name,
          cardCount: infoState.format === "carousel" ? 4 : 1,
          webSearch: infoState.webSearch
        }, {
          title: infoState.webSearch ? "🌐 联网核实并流式提炼信息图蓝图" : "🤖 AI 正在流式提炼信息图蓝图"
        });
        const plan = res?.plan || res;
        if (!plan || !Array.isArray(plan.sections) || !plan.sections.length) {
          throw new Error("未收到有效的视觉蓝图数据");
        }
        if (infoState.topicText.trim() !== msg) {
          infoState.status = "主题已修改，可按新主题重新提炼蓝图。";
          return;
        }
        infoState.verifiedSources = (Array.isArray(plan.sources) ? plan.sources : []).filter(source => /^https?:\/\//i.test(source?.url));
        infoState.blueprint = {
          title: String(plan.title || infoState.blueprint.title || "一图看懂万物").trim(),
          subtitle: String(plan.subtitle || "").trim(),
          keyMetric: String(plan.keyMetric || "").trim(),
          palette: String(plan.palette || "").trim(),
          sections: normalizeSections(plan.sections)
        };
        infoState.status = `✨ AI 架构师已提炼完成（${infoState.blueprint.sections.length} 个结构板块），可在下方微调文字后一键生图！`;
        core.persistLabsState();
      } catch (err) {
        infoState.status = "蓝图提炼提示：" + (err?.message || "请确认已登录并配置平台文本模型");
      } finally {
        infoState.planning = false;
        if (core.state.activeLab === "visual-infographic") core.renderStage();
      }
    });

    // 单张或批量生图
    const runGenerateCarouselCards = async indices => {
      const specs = buildCarouselCardSpecs();
      const targetSpecs = specs.filter(sp => indices.includes(sp.index) && infoState.carouselCards[sp.index]?.status !== "running");
      if (!targetSpecs.length) return;

      const now = performance.now();
      targetSpecs.forEach(sp => {
        infoState.carouselCards[sp.index] = {
          ...infoState.carouselCards[sp.index],
          index: sp.index,
          role: sp.role,
          status: "running",
          startAt: now,
          error: ""
        };
      });
      infoState.status = targetSpecs.length === 1
        ? `正在重新生成第 ${targetSpecs[0].index + 1} 张知识卡片…`
        : `正在并发批量生成 ${targetSpecs.length} 张小红书连贯知识组图（1024×1360）…`;
      core.renderStage();

      try {
        const imageIds = await resolveInfoRefImageIds(core);

        const jobs = await core.submitAiImageJobs(targetSpecs.map(sp => ({
          label: `${(infoState.blueprint.title || "知识组图").slice(0, 26)}-${sp.role}`,
          prompt: sp.prompt,
          size: "1024x1360",
          imageIds
        })));

        if (jobs.length !== targetSpecs.length) {
          throw new Error("部分组图任务未能创建，请检查积分余额或登录状态。");
        }

        await Promise.all(jobs.map(async (job, jIdx) => {
          const sp = targetSpecs[jIdx];
          try {
            const out = await core.pollJobUntilDone(job.id);
            if (!out.ok || !out.url) throw new Error(out.error || "渲染失败");
            infoState.carouselCards[sp.index] = {
              index: sp.index,
              role: sp.role,
              status: "succeeded",
              startAt: 0,
              url: out.url,
              error: ""
            };
          } catch (err) {
            infoState.carouselCards[sp.index] = {
              ...infoState.carouselCards[sp.index],
              status: "error",
              startAt: 0,
              error: err?.message || "生成失败"
            };
          } finally {
            core.persistLabsState();
            if (core.state.activeLab === "visual-infographic") core.renderStage();
          }
        }));

        const okCount = infoState.carouselCards.filter(c => c.url).length;
        infoState.status = `✨ 知识组图渲染流程完成（已就绪 ${okCount}/4 张），支持点击放大、单张重出或一键 ZIP 打包下载！`;
        core.persistLabsState();
      } catch (err) {
        targetSpecs.forEach(sp => {
          infoState.carouselCards[sp.index] = {
            ...infoState.carouselCards[sp.index],
            status: "error",
            startAt: 0,
            error: err?.message || "提交失败"
          };
        });
        infoState.status = "组图生成提示：" + (err?.message || "请先登录并确保积分充足");
      } finally {
        if (core.state.activeLab === "visual-infographic") core.renderStage();
      }
    };

    core.asyncTasks.bindBar(host, "visual-infographic", item => {
      infoState.singleResultUrl = item.url;
      core.renderStage();
    });

    host.querySelector("[data-info-generate]")?.addEventListener("click", async () => {
      if (infoState.format === "carousel") {
        await runGenerateCarouselCards([0, 1, 2, 3]);
        return;
      }

      const snapTitle = (infoState.blueprint.title || "一图看懂万物").slice(0, 22);
      const snapPrompt = buildSingleInfographicPrompt();
      const task = core.asyncTasks.start({
        labId: "visual-infographic",
        label: `信息长图·${snapTitle}`
      });
      infoState.status = `⚡ 已将「${snapTitle}」加入后台异步队列（可继续切换母题或改内容并行生成下一张）…`;
      core.renderStage();
      try {
        const imageIds = await resolveInfoRefImageIds(core);
        const jobs = await core.submitAiImageJobs([{
          label: `信息长图-${snapTitle}`,
          prompt: snapPrompt,
          size: "1024x1536",
          imageIds
        }]);
        if (!jobs[0]?.id) throw new Error("未能创建信息图渲染任务。");
        const out = await core.pollJobUntilDone(jobs[0].id);
        if (!out.ok || !out.url) throw new Error(out.error || "信息长图生成失败");

        task.finish(out.url);
        infoState.singleResultUrl = out.url;
        infoState.status = `✨ 巨幅视觉信息长图「${snapTitle}」生成完成（耗时 ${task.item.elapsedSec}s）！`;
        core.persistLabsState();
      } catch (err) {
        const msg = err?.message || "请先登录并确保积分充足";
        task.fail(msg);
        infoState.status = "生图提示：" + msg;
      } finally {
        if (core.state.activeLab === "visual-infographic") core.renderStage();
      }
    });

    // 单张重出 & 单张下载
    host.querySelectorAll("[data-info-regen-card]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.infoRegenCard);
        if (!Number.isInteger(idx) || idx < 0 || idx > 3) return;
        if (infoState.carouselCards[idx]?.status === "running") return;
        runGenerateCarouselCards([idx]);
      });
    });

    host.querySelectorAll("[data-info-dl-card]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.infoDlCard);
        const card = infoState.carouselCards[idx];
        if (card?.url) {
          core.downloadDataUrl(card.url, `${core.sanitizeName(infoState.blueprint.title, "info-card")}-0${idx + 1}.png`);
        }
      });
    });

    host.querySelector("[data-info-dl-single]")?.addEventListener("click", () => {
      if (infoState.singleResultUrl) {
        core.downloadDataUrl(infoState.singleResultUrl, `${core.sanitizeName(infoState.blueprint.title, "infographic")}-长图.png`);
      }
    });

    // 一键 ZIP 打包下载 4 张组图
    host.querySelector("[data-info-zip-carousel]")?.addEventListener("click", async () => {
      if (infoState.zipBusy) return;
      const entries = infoState.carouselCards
        .filter(c => c.url)
        .map((c, idx) => ({
          url: c.url,
          name: `${String(c.index + 1).padStart(2, "0")}-${core.sanitizeName(c.role || `卡片${idx + 1}`, "card")}`
        }));
      if (!entries.length) return;
      infoState.zipBusy = true;
      core.renderStage();
      const zipToken = infoMountToken;
      try {
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const cnt = await core.downloadUrlsAsZip(
          entries,
          `${core.sanitizeName(infoState.blueprint.title, "小红书知识组图")}-${stamp}.zip`,
          msg => {
            if (zipToken === infoMountToken && host.isConnected) {
              const btn = host.querySelector("[data-info-zip-carousel]");
              if (btn) btn.textContent = msg;
            }
          }
        );
        infoState.status = `📦 已成功打包下载 ${cnt} 张连贯知识组图 (ZIP)！`;
      } catch (err) {
        infoState.status = "打包下载提示：" + (err?.message || "打包失败，请稍后重试");
      } finally {
        infoState.zipBusy = false;
        if (core.state.activeLab === "visual-infographic") core.renderStage();
      }
    });
  }

  window.CreativeLabs.registerModule({
    id: "visual-infographic",
    category: "commercial",
    badge: "信息图引擎",
    title: "一图看懂万物 · 顶级视觉信息图",
    desc: "输入主题、攻略或长文笔记，AI 架构师自动提炼数据与插画分镜，8 大博物馆/杂志级母题直出巨幅信息图或 4 张小红书知识组图",
    init() {
      ensureModuleStyles();
    },
    render: renderVisualInfographic,
    unmount() {
      infoMountToken++;
    },
    collectImages() {
      const list = [];
      const base = infoState.blueprint?.title || "视觉信息图";
      if (infoState.singleResultUrl) {
        list.push({url: infoState.singleResultUrl, name: `信息图/${base}-巨幅长图`});
      }
      infoState.carouselCards.forEach((c, idx) => {
        if (c.url) {
          list.push({url: c.url, name: `信息图组图/0${idx + 1}-${c.role || `卡片${idx + 1}`}`});
        }
      });
      return list;
    },
    clearOutputs() {
      infoState.singleResultUrl = "";
      infoState.carouselCards = infoState.carouselCards.map((c, idx) => ({
        index: idx,
        role: idx === 0 ? "封面总览图" : `深度卡 0${idx + 1}`,
        status: "idle",
        startAt: 0,
        url: "",
        error: ""
      }));
      infoState.status = "";
    },
    getPersistData() {
      return {
        topicText: infoState.topicText,
        motifId: infoState.motifId,
        format: infoState.format,
        webSearch: infoState.webSearch,
        useSourceImage: infoState.useSourceImage,
        refSourceMode: infoState.refSourceMode,
        customRefUrl: infoState.customRefUrl && infoState.customRefUrl.startsWith("/api/assets/") ? infoState.customRefUrl : "",
        customRefName: infoState.customRefName,
        customRefAssetId: infoState.customRefAssetId,
        blueprint: infoState.blueprint,
        singleResultUrl: infoState.singleResultUrl && !infoState.singleResultUrl.startsWith("blob:") ? infoState.singleResultUrl : "",
        carouselCards: infoState.carouselCards.map(c => ({
          index: c.index,
          role: c.role,
          status: c.url && !c.url.startsWith("blob:") ? "succeeded" : "idle",
          url: c.url && !c.url.startsWith("blob:") ? c.url : ""
        }))
      };
    },
    hydratePersistData(data) {
      if (!data || typeof data !== "object") return;
      if (typeof data.topicText === "string") infoState.topicText = data.topicText;
      if (data.motifId && INFO_MOTIFS.some(m => m.id === data.motifId)) infoState.motifId = data.motifId;
      if (data.format === "single" || data.format === "carousel") infoState.format = data.format;
      if (typeof data.webSearch === "boolean") infoState.webSearch = data.webSearch;
      if (typeof data.useSourceImage === "boolean") infoState.useSourceImage = data.useSourceImage;
      if (data.refSourceMode === "custom" || data.refSourceMode === "global") infoState.refSourceMode = data.refSourceMode;
      if (typeof data.customRefUrl === "string" && data.customRefUrl) infoState.customRefUrl = data.customRefUrl;
      if (typeof data.customRefName === "string") infoState.customRefName = data.customRefName;
      if (typeof data.customRefAssetId === "string") infoState.customRefAssetId = data.customRefAssetId;

      if (data.blueprint && typeof data.blueprint === "object") {
        infoState.blueprint = {
          title: String(data.blueprint.title || "一图看懂万物"),
          subtitle: String(data.blueprint.subtitle || ""),
          keyMetric: String(data.blueprint.keyMetric || ""),
          palette: String(data.blueprint.palette || ""),
          sections: normalizeSections(data.blueprint.sections)
        };
      }
      if (typeof data.singleResultUrl === "string") infoState.singleResultUrl = data.singleResultUrl;
      if (Array.isArray(data.carouselCards) && data.carouselCards.length === 4) {
        infoState.carouselCards = data.carouselCards.map((c, idx) => ({
          index: idx,
          role: String(c?.role || (idx === 0 ? "封面总览图" : `深度卡 0${idx + 1}`)),
          status: c?.url ? "succeeded" : "idle",
          startAt: 0,
          url: typeof c?.url === "string" ? c.url : "",
          error: ""
        }));
      }
    }
  });
})();
