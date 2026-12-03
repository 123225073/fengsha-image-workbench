/* ==========================================================================
   风沙生图工作台 · Creative Labs 4.0 时光引擎模块
   注册 2 大高定前沿时光视觉交互玩法：
   1. era-morph    : 年代变迁 · 跨越世纪融合视频（140×140 基准图工作台 + AI 优化/现场生图 + 4大时间线预设 + AI策划 + 批量生图 + 电影级缓慢变迁融合 MP4）
   2. city-diorama : 城市微缩气候球 & 24h 时光机（全国34省/市/区三级联动 + 国际模式 + 实时气象遥测 + 12款高定微缩工艺 + 4大延时模式 MP4）
   ========================================================================== */

(() => {
  if (!window.CreativeLabs || typeof window.CreativeLabs.registerModule !== "function") {
    return;
  }

  /* ========================================================================
     模块专属样式注入（唯一样式真相来源，彻底消除错位与拥挤）
     ======================================================================== */
  function ensureModuleStyles() {
    if (document.getElementById("labs-time-module-styles")) return;
    const style = document.createElement("style");
    style.id = "labs-time-module-styles";
    style.textContent = `
      .labs-era-layout,
      .labs-diorama-layout {
        display: grid;
        gap: 20px;
      }

      /* ---------- Era Morph 顶部杂志级双栏工作台 ---------- */
      .labs-era-top-grid {
        display: grid;
        grid-template-columns: minmax(360px, 420px) minmax(0, 1fr);
        gap: 18px;
        align-items: start;
      }

      .labs-era-left-col {
        display: grid;
        gap: 14px;
        min-width: 0;
      }

      .labs-era-card,
      .labs-diorama-card {
        display: grid;
        gap: 14px;
        padding: 18px;
        border-radius: 16px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
        background: rgba(9, 15, 19, 0.80);
        min-width: 0;
      }

      .labs-era-dropzone,
      .labs-diorama-dropzone {
        position: relative;
        display: grid;
        gap: 14px;
        padding: 16px;
        border-radius: 16px;
        border: 1.5px dashed rgba(216, 242, 162, 0.30);
        background:
          radial-gradient(ellipse 75% 60% at 85% 10%, rgba(108, 232, 198, 0.09), transparent 62%),
          rgba(7, 13, 16, 0.86);
        transition: border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease;
        min-width: 0;
      }

      .labs-era-dropzone.is-drop-hover,
      .labs-diorama-dropzone.is-drop-hover {
        border-color: var(--accent, #d8f2a2);
        background: rgba(216, 242, 162, 0.09);
        box-shadow: 0 0 0 2px rgba(216, 242, 162, 0.24);
      }

      .labs-era-base-preview,
      .labs-diorama-base-preview {
        display: grid;
        grid-template-columns: 140px minmax(0, 1fr);
        gap: 14px;
        align-items: center;
        min-width: 0;
      }

      .labs-era-base-thumb,
      .labs-diorama-base-thumb {
        position: relative;
        width: 140px;
        height: 140px;
        border-radius: 14px;
        overflow: hidden;
        flex-shrink: 0;
        border: 1px solid var(--border-bright, rgba(255, 255, 255, 0.20));
        background: #060b0e;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
      }

      .labs-era-base-thumb img,
      .labs-diorama-base-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .labs-era-base-meta {
        display: grid;
        gap: 8px;
        min-width: 0;
        align-content: center;
      }

      .labs-era-base-title {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--fg, #f0f5f7);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .labs-era-base-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }

      .labs-era-aspect-seg {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }

      .labs-era-aspect-seg .btn {
        min-height: 30px;
        padding: 4px 6px;
        font-size: 12px;
        white-space: nowrap;
        justify-content: center;
      }

      .labs-era-aspect-seg .btn[aria-pressed="true"] {
        border-color: var(--accent, #d8f2a2);
        background: var(--accent-soft, rgba(216, 242, 162, 0.16));
        color: var(--accent, #d8f2a2);
      }

      /* 44px 固定高度防重叠横向素材条 */
      .labs-era-asset-strip {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 44px;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 2px 2px 4px;
        scrollbar-width: thin;
        min-width: 0;
      }

      .labs-era-asset-strip .labs-pick-chip {
        flex: 0 0 auto;
        height: 36px;
        padding: 3px 10px 3px 4px;
        white-space: nowrap;
        cursor: pointer;
      }

      .labs-era-asset-strip .labs-pick-chip img {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        object-fit: cover;
        flex-shrink: 0;
      }

      /* 独立视觉框：AI 现场生成基准图 */
      .labs-era-ai-card {
        display: grid;
        gap: 11px;
        padding: 16px;
        border-radius: 16px;
        border: 1px solid rgba(108, 232, 198, 0.24);
        background:
          radial-gradient(ellipse 80% 70% at 10% 0%, rgba(216, 242, 162, 0.08), transparent 60%),
          rgba(10, 17, 21, 0.86);
        min-width: 0;
      }

      .labs-era-ai-actions {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 8px;
        align-items: center;
      }

      .labs-era-inline-row {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
        min-width: 0;
      }

      .labs-era-inline-row .input {
        flex: 1 1 200px;
        min-width: 0;
      }

      /* ---------- 右侧时代时间线编排 ---------- */
      .labs-era-timeline-editor {
        display: grid;
        gap: 12px;
        max-height: 560px;
        overflow-y: auto;
        padding-right: 4px;
        scrollbar-width: thin;
      }

      .labs-era-item-row {
        display: grid;
        gap: 10px;
        padding: 13px 14px;
        border-radius: 13px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
        background: rgba(13, 21, 26, 0.78);
        transition: border-color 160ms ease, opacity 160ms ease, background-color 160ms ease;
      }

      .labs-era-item-row.is-disabled {
        opacity: 0.50;
      }

      .labs-era-item-row:focus-within {
        border-color: rgba(216, 242, 162, 0.48);
        background: rgba(16, 25, 30, 0.88);
      }

      .labs-era-item-head {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: nowrap;
        min-width: 0;
      }

      .labs-era-seq-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 34px;
        height: 24px;
        padding: 0 7px;
        border-radius: 999px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        font-weight: 700;
        color: var(--accent, #d8f2a2);
        background: rgba(216, 242, 162, 0.14);
        border: 1px solid rgba(216, 242, 162, 0.30);
        flex-shrink: 0;
      }

      .labs-era-year-input {
        width: 90px !important;
        flex: 0 0 90px;
        min-height: 34px;
        padding: 5px 9px;
        font-size: 12.5px;
        font-weight: 650;
      }

      .labs-era-label-input {
        flex: 1 1 120px;
        min-width: 0;
        min-height: 34px;
        padding: 5px 10px;
        font-size: 12.5px;
      }

      .labs-era-row-ops {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }

      .labs-era-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: 8px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
        background: rgba(255, 255, 255, 0.04);
        color: var(--muted, #9fb1b6);
        font-size: 12px;
        cursor: pointer;
        transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
      }

      .labs-era-icon-btn:hover:not(:disabled) {
        border-color: rgba(216, 242, 162, 0.45);
        color: var(--accent, #d8f2a2);
        background: rgba(216, 242, 162, 0.10);
      }

      .labs-era-icon-btn:disabled {
        opacity: 0.32;
        cursor: not-allowed;
      }

      .labs-era-item-fields {
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
        gap: 10px;
      }

      .labs-era-field-group {
        display: grid;
        gap: 4px;
        min-width: 0;
      }

      .labs-era-field-label {
        font-size: 11px;
        font-weight: 600;
        color: var(--muted, #9fb1b6);
        letter-spacing: 0.02em;
      }

      .labs-era-textarea {
        width: 100%;
        min-height: 54px;
        padding: 7px 10px;
        font-size: 12px;
        line-height: 1.48;
        resize: vertical;
      }

      /* ---------- 画廊与放映厅 ---------- */
      .labs-era-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }

      .labs-era-shot-card {
        display: grid;
        gap: 10px;
        padding: 13px;
        border-radius: 14px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.10));
        background: rgba(11, 18, 22, 0.86);
        transition: border-color 180ms ease, transform 180ms ease;
      }

      .labs-era-shot-card:hover {
        border-color: rgba(216, 242, 162, 0.36);
      }

      .labs-era-shot-media {
        position: relative;
        aspect-ratio: 1 / 1;
        border-radius: 10px;
        overflow: hidden;
        background:
          radial-gradient(ellipse 60% 55% at 50% 35%, rgba(108, 232, 198, 0.10), transparent 65%),
          #070c0f;
        border: 1px solid rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }

      .labs-era-shot-media.is-wide {
        aspect-ratio: 16 / 9;
      }

      .labs-era-shot-media.is-tall {
        aspect-ratio: 9 / 16;
      }

      .labs-era-shot-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .labs-era-shot-placeholder {
        display: grid;
        gap: 6px;
        padding: 16px;
        text-align: center;
        color: var(--muted, #9fb1b6);
        font-size: 12px;
        line-height: 1.5;
      }

      .labs-era-year-tag {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.03em;
        background: rgba(216, 242, 162, 0.15);
        color: var(--accent, #d8f2a2);
        border: 1px solid rgba(216, 242, 162, 0.34);
        flex-shrink: 0;
      }

      .labs-era-cinema,
      .labs-diorama-cinema {
        display: grid;
        grid-template-columns: minmax(0, 1.3fr) 340px;
        gap: 18px;
        padding: 18px;
        border-radius: 16px;
        border: 1px solid rgba(108, 232, 198, 0.26);
        background:
          radial-gradient(ellipse 65% 50% at 15% 15%, rgba(216, 242, 162, 0.08), transparent 60%),
          radial-gradient(ellipse 55% 60% at 88% 85%, rgba(108, 232, 198, 0.10), transparent 62%),
          rgba(8, 14, 17, 0.90);
        align-items: start;
      }

      .labs-era-cinema-stage,
      .labs-diorama-cinema-stage {
        position: relative;
        display: grid;
        place-items: center;
        min-height: 360px;
        padding: 16px;
        border-radius: 14px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.10));
        background: #05090b;
        overflow: hidden;
      }

      .labs-era-cinema-canvas,
      .labs-diorama-cinema-canvas {
        max-width: 100%;
        max-height: 480px;
        width: auto;
        height: auto;
        border-radius: 10px;
        box-shadow: 0 22px 58px rgba(0, 0, 0, 0.72);
      }

      .labs-era-cinema-controls,
      .labs-diorama-cinema-controls {
        display: grid;
        gap: 12px;
      }

      .labs-era-scrubber,
      .labs-diorama-scrubber {
        width: 100%;
        accent-color: var(--accent, #d8f2a2);
        cursor: pointer;
      }

      .labs-era-progress-bar {
        height: 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }

      .labs-era-progress-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--accent, #d8f2a2), var(--accent-2, #6ce8c6));
        transition: width 120ms linear;
      }

      /* ---------- City Diorama 专属高定样式 ---------- */
      .labs-diorama-split {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(390px, 460px);
        gap: 20px;
        align-items: start;
      }

      .labs-diorama-tabs {
        display: inline-flex;
        gap: 6px;
        padding: 4px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
        background: rgba(8, 14, 18, 0.80);
      }

      .labs-diorama-tab-btn {
        min-height: 36px;
        padding: 6px 14px;
        border-radius: 9px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--muted, #9fb1b6);
        font-size: 13px;
        font-weight: 650;
        cursor: pointer;
        transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
      }

      .labs-diorama-tab-btn[aria-pressed="true"] {
        border-color: rgba(216, 242, 162, 0.44);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.18), rgba(108, 232, 198, 0.14));
        color: var(--accent, #d8f2a2);
      }

      .labs-diorama-region-switch {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        padding: 4px;
        border-radius: 11px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
        background: rgba(6, 11, 14, 0.78);
      }

      .labs-diorama-region-btn {
        min-height: 34px;
        padding: 5px 10px;
        border-radius: 8px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--muted, #9fb1b6);
        font-size: 12.5px;
        font-weight: 650;
        cursor: pointer;
        transition: all 150ms ease;
      }

      .labs-diorama-region-btn[aria-pressed="true"] {
        border-color: rgba(216, 242, 162, 0.42);
        background: rgba(216, 242, 162, 0.15);
        color: var(--accent, #d8f2a2);
      }

      .labs-diorama-cascade {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      .labs-diorama-select-wrap {
        display: grid;
        gap: 4px;
        min-width: 0;
      }

      .labs-diorama-select-wrap span {
        font-size: 11px;
        color: var(--muted, #9fb1b6);
        font-weight: 600;
      }

      .labs-diorama-select {
        width: 100%;
        min-width: 0;
        min-height: 36px;
        padding: 6px 8px;
        border-radius: 10px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.14));
        background: rgba(13, 21, 26, 0.94);
        color: var(--fg, #f0f5f7);
        font-size: 12.5px;
        cursor: pointer;
      }

      .labs-diorama-select:focus {
        outline: none;
        border-color: var(--accent, #d8f2a2);
      }

      /* 实时气象遥测卡 */
      .labs-diorama-telemetry {
        display: grid;
        gap: 10px;
        padding: 13px 14px;
        border-radius: 14px;
        border: 1px solid rgba(108, 232, 198, 0.30);
        background:
          radial-gradient(ellipse 80% 70% at 95% 0%, rgba(108, 232, 198, 0.14), transparent 62%),
          linear-gradient(135deg, rgba(16, 28, 34, 0.92), rgba(9, 16, 20, 0.92));
      }

      .labs-diorama-telemetry-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }

      .labs-diorama-temp-big {
        font-size: 28px;
        font-weight: 800;
        line-height: 1;
        color: var(--accent, #d8f2a2);
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
      }

      .labs-diorama-metrics {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      .labs-diorama-metric-box {
        display: grid;
        gap: 2px;
        padding: 7px 9px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(5, 10, 13, 0.56);
      }

      .labs-diorama-metric-box span {
        font-size: 10.5px;
        color: var(--muted, #9fb1b6);
      }

      .labs-diorama-metric-box strong {
        font-size: 13px;
        color: var(--fg, #f0f5f7);
        font-variant-numeric: tabular-nums;
      }

      .labs-diorama-telemetry-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding-top: 4px;
        border-top: 1px solid rgba(255, 255, 255, 0.07);
        font-size: 11px;
        color: var(--muted, #9fb1b6);
      }

      .labs-wx-source-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 650;
      }

      .labs-wx-source-pill.is-live {
        background: rgba(108, 232, 198, 0.16);
        color: #7bf0cf;
        border: 1px solid rgba(108, 232, 198, 0.42);
      }

      .labs-wx-source-pill.is-offline {
        background: rgba(246, 191, 88, 0.16);
        color: #f8cb74;
        border: 1px solid rgba(246, 191, 88, 0.42);
      }

      .labs-wx-source-pill.is-loading {
        background: rgba(216, 242, 162, 0.14);
        color: var(--accent, #d8f2a2);
        border: 1px solid rgba(216, 242, 162, 0.35);
      }

      /* 12 款高定微缩工艺卡片网格 */
      .labs-diorama-aes-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }

      .labs-diorama-aes-btn {
        display: grid;
        gap: 2px;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
        background: rgba(13, 21, 25, 0.78);
        color: var(--fg, #f0f5f7);
        text-align: left;
        cursor: pointer;
        transition: border-color 150ms ease, background-color 150ms ease, transform 150ms ease;
      }

      .labs-diorama-aes-btn:hover {
        border-color: rgba(216, 242, 162, 0.40);
        transform: translateY(-1px);
      }

      .labs-diorama-aes-btn[aria-pressed="true"] {
        border-color: var(--accent, #d8f2a2);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.16), rgba(108, 232, 198, 0.10));
        box-shadow: 0 0 0 1px rgba(216, 242, 162, 0.22);
      }

      .labs-diorama-aes-btn strong {
        font-size: 12px;
        font-weight: 700;
        color: var(--fg, #f0f5f7);
        line-height: 1.3;
      }

      .labs-diorama-aes-btn[aria-pressed="true"] strong {
        color: var(--accent, #d8f2a2);
      }

      .labs-diorama-aes-btn span {
        font-size: 10.5px;
        color: var(--muted, #9fb1b6);
        line-height: 1.35;
      }

      .labs-diorama-stage-img {
        max-width: 100%;
        max-height: 540px;
        width: auto;
        height: auto;
        border-radius: 14px;
        box-shadow: 0 26px 70px rgba(0, 0, 0, 0.68);
        display: block;
      }

      .labs-diorama-history-strip {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }

      .labs-diorama-hist-item {
        display: grid;
        gap: 6px;
        padding: 8px;
        border-radius: 11px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.10));
        background: rgba(12, 20, 24, 0.78);
        cursor: pointer;
        text-align: left;
        color: var(--fg, #f0f5f7);
        transition: border-color 150ms ease, transform 150ms ease;
      }

      .labs-diorama-hist-item:hover,
      .labs-diorama-hist-item.is-active {
        border-color: var(--accent, #d8f2a2);
        transform: translateY(-1px);
      }

      .labs-diorama-hist-item img {
        width: 100%;
        aspect-ratio: 1 / 1;
        object-fit: cover;
        border-radius: 8px;
        display: block;
      }

      /* Tab 2 4 大时光机模式卡 */
      .labs-tl-mode-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }

      .labs-tl-mode-btn {
        display: grid;
        gap: 3px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.11));
        background: rgba(12, 20, 24, 0.80);
        color: var(--fg, #f0f5f7);
        text-align: left;
        cursor: pointer;
        transition: all 150ms ease;
      }

      .labs-tl-mode-btn:hover {
        border-color: rgba(216, 242, 162, 0.40);
      }

      .labs-tl-mode-btn[aria-pressed="true"] {
        border-color: var(--accent, #d8f2a2);
        background: linear-gradient(135deg, rgba(216, 242, 162, 0.16), rgba(108, 232, 198, 0.11));
      }

      .labs-tl-mode-btn strong {
        font-size: 13px;
      }

      .labs-tl-mode-btn[aria-pressed="true"] strong {
        color: var(--accent, #d8f2a2);
      }

      .labs-tl-mode-btn span {
        font-size: 11px;
        color: var(--muted, #9fb1b6);
      }

      .labs-diorama-timelapse-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      @media (max-width: 1140px) {
        .labs-era-top-grid,
        .labs-era-cinema,
        .labs-diorama-cinema,
        .labs-diorama-split {
          grid-template-columns: 1fr;
        }
        .labs-era-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .labs-diorama-timelapse-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 720px) {
        .labs-era-grid,
        .labs-diorama-timelapse-grid,
        .labs-diorama-history-strip,
        .labs-era-item-fields,
        .labs-diorama-cascade,
        .labs-tl-mode-grid {
          grid-template-columns: 1fr;
        }
        .labs-era-base-preview,
        .labs-diorama-base-preview {
          grid-template-columns: 1fr;
        }
        .labs-era-item-head {
          flex-wrap: wrap;
        }
        .labs-era-ai-actions {
          grid-template-columns: 1fr;
        }
      }
    `;
    document.head.prepend(style);
  }

  /* ========================================================================
     通用数学、绘图、分批任务与视频辅助工具
     ======================================================================== */
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smootherstep(t) {
    const x = clamp(t, 0, 1);
    return x * x * x * (x * (x * 6 - 15) + 10);
  }

  function makeId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function isPersistableUrl(url) {
    return Boolean(url && typeof url === "string" && !url.startsWith("blob:") && url.length < 300_000);
  }

  async function submitJobsChunked(core, items, chunkSize = 12) {
    const allJobs = [];
    for (let i = 0; i < items.length; i += chunkSize) {
      const slice = items.slice(i, i + chunkSize);
      const jobs = await core.submitAiImageJobs(slice);
      if (Array.isArray(jobs)) allJobs.push(...jobs);
    }
    return allJobs;
  }

  function getSizeForAspect(aspect) {
    if (aspect === "16:9") return "1344x768";
    if (aspect === "9:16") return "768x1344";
    if (aspect === "3:4") return "1024x1360";
    if (aspect === "4:3") return "1360x1024";
    return "1024x1024";
  }

  function getCanvasDimsForAspect(aspect) {
    // 严格偶数尺寸以兼容 H.264 / MP4 YUV420 编码器
    if (aspect === "16:9") return {w: 1024, h: 576};
    if (aspect === "9:16") return {w: 576, h: 1024};
    if (aspect === "3:4") return {w: 720, h: 960};
    if (aspect === "4:3") return {w: 960, h: 720};
    return {w: 960, h: 960};
  }

  function drawCoverImage(ctx, img, W, H, scale = 1, offsetX = 0, offsetY = 0) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const baseScale = Math.max(W / iw, H / ih) * scale;
    const dw = iw * baseScale;
    const dh = ih * baseScale;
    const dx = (W - dw) / 2 + offsetX;
    const dy = (H - dh) / 2 + offsetY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  let cachedGrainCanvas = null;
  function getFilmGrainTile() {
    if (cachedGrainCanvas) return cachedGrainCanvas;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const imgData = g.createImageData(128, 128);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = Math.floor(Math.random() * 255);
      data[i] = n;
      data[i + 1] = n;
      data[i + 2] = n;
      data[i + 3] = 28;
    }
    g.putImageData(imgData, 0, 0);
    cachedGrainCanvas = c;
    return c;
  }

  function parseNumericYear(yearStr) {
    const raw = String(yearStr || "").trim();
    const m = raw.match(/(\d{3,4})(s?)/i);
    if (!m) return null;
    return {
      num: Number(m[1]),
      suffix: m[2] || "",
      prefix: raw.slice(0, m.index || 0),
      tail: raw.slice((m.index || 0) + m[0].length)
    };
  }

  function getEraTintColor(yearStr) {
    const parsed = parseNumericYear(yearStr);
    if (parsed) {
      if (parsed.num <= 1945) return [185, 134, 72];
      if (parsed.num <= 1975) return [150, 148, 138];
      if (parsed.num <= 1995) return [214, 154, 96];
      if (parsed.num <= 2015) return [116, 178, 198];
      if (parsed.num <= 2032) return [175, 215, 175];
      return [96, 224, 214];
    }
    const s = String(yearStr || "");
    if (/唐|宋|明|清|汉|秦|古/.test(s)) return [196, 152, 88];
    if (/未来|星际|赛博|云城/.test(s)) return [92, 220, 225];
    return [165, 200, 178];
  }

  function lerpRgb(c1, c2, t) {
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * t),
      Math.round(c1[1] + (c2[1] - c1[1]) * t),
      Math.round(c1[2] + (c2[2] - c1[2]) * t)
    ];
  }

  function updateBalanceFromRes(core, res) {
    if (typeof res?.balance === "number") {
      const balEl = document.getElementById("balance");
      if (balEl) balEl.textContent = core.formatPoints(res.balance);
    }
  }

  function triggerImageDownload(core, url, filename) {
    if (!url) return;
    if (url.startsWith("data:")) {
      core.downloadDataUrl(url, filename);
      return;
    }
    fetch(url)
      .then(r => r.blob())
      .then(blob => core.triggerBlobDownload(blob, filename))
      .catch(() => {
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
  }

  /* ========================================================================
     模块 1：年代变迁 · 跨越世纪融合视频 (era-morph)
     ======================================================================== */
  const ERA_PRESETS = [
    {
      id: "china-century",
      name: "中国百年城市变迁",
      theme: "中国百年城市变迁",
      eras: [
        {
          id: "cn-1920s", enabled: true, year: "1920s", label: "民国风华",
          visualDetails: "青砖洋楼与复古牌楼林立，黄包车与老式有轨电车驶过街道，身着旗袍长衫的行人、竖排繁体手绘老字号招牌",
          filmStyle: "早期复古暖棕银盐胶片质感，柔和日光与细腻暗角"
        },
        {
          id: "cn-1950s", enabled: true, year: "1950s", label: "建国初年",
          visualDetails: "朴素红砖建筑与时代标语横幅，二八大杠自行车队穿行，中山装与列宁装行人、国营供销社与怀旧木窗门面",
          filmStyle: "五十年代纪实胶片色调，温和低饱和自然光影与微粒"
        },
        {
          id: "cn-1980s", enabled: true, year: "1980s", label: "复古胶片",
          visualDetails: "改革开放初期烟火街景，红白涂装老式公交与复古轿车，喇叭裤墨镜青年、初亮霓虹灯招牌与百货商店",
          filmStyle: "柯达 80 年代复古彩色负片，青绿暗部与温暖琥珀高光"
        },
        {
          id: "cn-2000s", enabled: true, year: "2000s", label: "千禧世代",
          visualDetails: "世纪之交的现代商业步行街与过街天桥，千禧年霓虹与液晶广告牌、穿梭出租车、玻璃幕墙与银灰钢构",
          filmStyle: "千禧年代清新胶片数码过渡色彩，明快通透都市日光"
        },
        {
          id: "cn-2026", enabled: true, year: "2026", label: "当代都市",
          visualDetails: "流线型超现代地标建筑与立体绿植智慧街区，新能源汽车、精品咖啡落地窗与现代极简穿搭人群",
          filmStyle: "当代 8K 商业建筑电影摄影，高动态范围通透自然光"
        },
        {
          id: "cn-2050", enabled: true, year: "2050", label: "赛博未来",
          visualDetails: "垂直生态摩天塔与空中透明流光轨道，悬浮飞行器穿梭、未来机能服饰行人、轻盈全息浮空导视光幕",
          filmStyle: "未来科幻电影大片质感，青金与霓虹体积光束、极致清晰"
        }
      ]
    },
    {
      id: "portrait-century",
      name: "人像 / 家族百年肖像",
      theme: "人像家族百年肖像",
      eras: [
        {
          id: "pt-1930s", enabled: true, year: "1930s", label: "老上海影楼",
          visualDetails: "精致织锦旗袍或复古三件套礼服，手推波浪发式或复古背头，老上海照相馆古典绘景幕布与柔光台灯",
          filmStyle: "1930 年代典雅暖棕银盐人像摄影，柔焦光晕与古典影调"
        },
        {
          id: "pt-1960s", enabled: true, year: "1960s", label: "黑白银盐",
          visualDetails: "朴素挺括翻领工装衬衫或素雅针织开衫，干练时代发型，六十年代木质椅背与极简照相馆柔光背景",
          filmStyle: "经典中画幅高反差黑白银盐人像，细腻银盐颗粒与立体轮廓光"
        },
        {
          id: "pt-1980s", enabled: true, year: "1980s", label: "港风胶片",
          visualDetails: "廓形牛仔外套或复古真丝衬衫配金边耳饰，蓬松港风卷发，霓虹散景街角与怀旧胶片电影氛围",
          filmStyle: "1980 年代港风富士彩色胶片，迷人柔焦高光与青暖碰撞"
        },
        {
          id: "pt-1998", enabled: true, year: "1998", label: "千禧潮流",
          visualDetails: "千禧复古潮流夹克、宽肩皮衣与金属细链配饰，层次感时髦发型，城市天台与复古音像店青春背景",
          filmStyle: "千禧年日杂胶片抓拍质感，自然微粒与清透青春空气光"
        },
        {
          id: "pt-2026", enabled: true, year: "2026", label: "现代高定",
          visualDetails: "现代极简高定羊绒大衣或雕塑感高级成衣，清透高级淡妆，当代极简美术馆自然天窗柔光空间",
          filmStyle: "国际时尚杂志级 2026 高定人像摄影，通透肤质与精准布光"
        },
        {
          id: "pt-2077", enabled: true, year: "2077", label: "未来机能",
          visualDetails: "液态金属微发光未来高定机能服，纤细全息几何光环饰品，星际穹顶空间站全景流光背景",
          filmStyle: "科幻电影级赛博高定人像大片，冰蓝与香槟金轮廓光"
        }
      ]
    },
    {
      id: "architecture-millennium",
      name: "建筑文明千年史",
      theme: "建筑文明千年演进",
      eras: [
        {
          id: "ar-tang", enabled: true, year: "盛唐", label: "盛唐气象",
          visualDetails: "雄浑壮阔的朱柱青瓦斗拱飞檐与宽阔石板御道，鎏金灯笼高悬，身着盛唐襦裙胡服的行人与繁华坊市幡旗",
          filmStyle: "史诗盛唐电影美学，恢弘金晖晨雾与温润丹青光影"
        },
        {
          id: "ar-song", enabled: true, year: "宋韵", label: "宋韵清雅",
          visualDetails: "雅致歇山亭台、粉墙黛瓦与临水石桥，宋代褙子文人与素雅茶肆酒旗、垂柳轻舟与清雅留白",
          filmStyle: "宋画青绿意境电影质感，烟雨微光与温润水墨层次"
        },
        {
          id: "ar-mingqing", enabled: true, year: "明清", label: "明清古建",
          visualDetails: "雕梁画栋的皇家朱红宫墙与汉白玉须弥座，重檐琉璃金瓦、青石庭院、铜狮古松与庄严秩序",
          filmStyle: "宏大历史纪录片级电影摄影，暖金斜阳与厚重石木肌理"
        },
        {
          id: "ar-1935", enabled: true, year: "1935", label: "民国洋楼",
          visualDetails: "中西合璧的 Art Deco 石材洋楼与雕花铁艺阳台，复古铸铁路灯、老式轿车与斑驳梧桐树影",
          filmStyle: "怀旧民国胶片建筑摄影，温暖午后斜光与经典棕黄影调"
        },
        {
          id: "ar-2026", enabled: true, year: "2026", label: "现代地标",
          visualDetails: "流线型参数化玻璃幕墙超高层建筑与立体空中花园，镜面水景广场与极简现代艺术雕塑",
          filmStyle: "国际建筑杂志 8K 商业大片，锐利通透蓝调黄昏光影"
        },
        {
          id: "ar-2200", enabled: true, year: "2200", label: "星际云城",
          visualDetails: "悬浮在云海之上的半透明反重力水晶生态巨构，光桥互联、悬浮绿洲与宏伟星环天穹奇观",
          filmStyle: "顶级科幻概念艺术电影级渲染，恢弘丁达尔天光与星尘"
        }
      ]
    },
    {
      id: "fashion-century",
      name: "时尚穿搭百年回溯",
      theme: "时尚穿搭百年回溯",
      eras: [
        {
          id: "fa-1920s", enabled: true, year: "1920s", label: "爵士名伶",
          visualDetails: "流苏亮片盖茨比礼服或条纹复古三件套西装、钟形帽与珍珠长链，复古爵士沙龙装饰艺术背景",
          filmStyle: "1920 年代香槟金复古胶片摄影，柔焦暗角与微暖光韵"
        },
        {
          id: "fa-1950s", enabled: true, year: "1950s", label: "复古优雅",
          visualDetails: "经典束腰大摆优雅礼裙或挺括双排扣风衣、丝巾礼帽与小巧手提包，法式古典石阶街景",
          filmStyle: "1950 年代哈苏中画幅彩色时尚画报，柔和奶油胶片色调"
        },
        {
          id: "fa-1980s", enabled: true, year: "1980s", label: "摩登迪斯科",
          visualDetails: "挺括垫肩亮色西装、金属腰带、复古大框墨镜与闪耀几何耳饰，摩登复古电光街景",
          filmStyle: "1980 年代复古时尚闪光灯大片，浓郁胶片色与电光散景"
        },
        {
          id: "fa-2000s", enabled: true, year: "2000s", label: "Y2K 潮流",
          visualDetails: "银色金属感短夹克、低腰工装裤、彩色透明墨镜与千禧头戴耳机，都市天桥千禧潮流街景",
          filmStyle: "Y2K 千禧时尚杂志广角潮拍，冷调银蓝与鲜亮撞色高光"
        },
        {
          id: "fa-2026", enabled: true, year: "2026", label: "静奢风尚",
          visualDetails: "极致剪裁的燕麦色羊绒阔腿套装、极简真皮手袋与雕塑感金饰，现代极简画廊自然光影",
          filmStyle: "2026 静奢老钱风国际 Lookbook，高级低饱和柔光质感"
        },
        {
          id: "fa-2060", enabled: true, year: "2060", label: "液态未来",
          visualDetails: "可编程自适应液态银丝全息高定礼服，半透明悬浮光环材质，纯白极简未来穹顶秀场",
          filmStyle: "前卫未来主义高定大秀摄影，冷冽镜面反射与全息流光"
        }
      ]
    }
  ];

  const ERA_BASE_IDEAS = [
    {label: "老上海街角", prompt: "上海外滩转角经典历史建筑与宽阔街景，正面对称建筑构图，柔和自然日光，电影级8K写实摄影"},
    {label: "东方古镇巷口", prompt: "江南水乡青石板古巷与临河建筑，纵深透视构图，晨光微雾，高清建筑纪实摄影"},
    {label: "东方少女肖像", prompt: "一位面容清秀自然、神态从容的年轻东方女性半身正面肖像，柔和影棚自然光，构图居中清晰，8K人像摄影"},
    {label: "繁华都市广场", prompt: "国际大都市核心路口与标志性建筑群，经典广角平视机位，澄澈晴朗日光，8K写实摄影"}
  ];

  function clonePresetEras(presetId) {
    const p = ERA_PRESETS.find(x => x.id === presetId) || ERA_PRESETS[0];
    return p.eras.map(e => ({...e}));
  }

  let eraCore = null;
  let eraHost = null;
  let eraRafId = 0;
  let eraLastFrameTs = 0;
  let eraImageCache = new Map();

  let eraFeatherCanvas = null;

  const ERA_TRANSITIONS = [
    {id: "radial-feather", label: "✨ 柔光羽化溶解"},
    {id: "curtain-wipe", label: "🌊 时光光帘羽化"},
    {id: "dream-dissolve", label: "🎞 胶片微光叠化"},
    {id: "bloom-zoom", label: "🔮 呼吸柔焦融变"}
  ];

  const eraState = {
    baseUrl: "",
    baseName: "",
    baseAssetId: "",
    aiBasePrompt: "",
    aiBaseBusy: false,
    aiBaseStartAt: 0,
    aiPolishBusy: false,
    presetId: "china-century",
    themeTitle: "中国百年城市变迁",
    eras: clonePresetEras("china-century"),
    planInput: "",
    planBusy: false,
    results: {},
    batchBusy: false,
    status: "",
    aspect: "1:1",
    secPerEra: 3.5,
    transitionStyle: "radial-feather",
    includeBase: true,
    showCaptions: true,
    playing: false,
    progress: 0,
    exporting: false,
    exportProgress: 0,
    lastVideoUrl: "",
    lastVideoExt: "mp4"
  };

  function getEraBaseSource(core) {
    if (eraState.baseUrl) {
      return {
        url: eraState.baseUrl,
        name: eraState.baseName || "年代变迁基准图",
        assetId: eraState.baseAssetId || ""
      };
    }
    return {
      url: core.state.sourceUrl,
      name: core.state.sourceName || "当前主视觉源图",
      assetId: core.state.sourceAssetId || ""
    };
  }

  function getEraTimelineFrames(core) {
    const frames = [];
    const base = getEraBaseSource(core);
    if (eraState.includeBase && base.url) {
      frames.push({
        id: "__base__",
        year: "基准原图",
        label: base.name.slice(0, 14) || "时空起点",
        url: base.url,
        isBase: true
      });
    }
    for (const era of eraState.eras) {
      const res = eraState.results[era.id];
      if (era.enabled && res && res.status === "succeeded" && res.url) {
        frames.push({
          id: era.id,
          year: era.year || "年代",
          label: era.label || "",
          url: res.url,
          isBase: false
        });
      }
    }
    return frames;
  }

  function buildEraPrompt(era, themeTitle) {
    return [
      `以参考基准图为核心锚点，进行跨越时空的「${themeTitle || "年代变迁"}」电影级视觉演进，目标时代：【${era.year} · ${era.label}】。`,
      "严格一致性要求：如果参考图是人物，必须高度保持同一人物的面部五官特征、神态、头肩比例与镜头角度完全一致；如果参考图是建筑、街道或风景，必须严格锁定核心建筑轮廓、街道透视轴线、地平线与摄影机位一致，以便后续制作无缝年代变迁融合视频。",
      `目标年代特征改造：将服饰穿搭、发型配饰、交通工具、建筑立面材质、招牌道具、行人细节与环境陈设全面演化为「${era.year} ${era.label}」风貌——${era.visualDetails}。`,
      `影像与色彩风格：${era.filmStyle}。`,
      "构图精准对齐原图，无任何额外水印、文字边框或拼贴感，8K 电影级真实摄影大片。"
    ].join("\n");
  }

  async function preloadFrameImages(core, frames) {
    const tasks = frames.map(async f => {
      if (!f || !f.url) return;
      if (eraImageCache.has(f.url)) return;
      try {
        const img = await core.loadImg(f.url);
        eraImageCache.set(f.url, img);
      } catch {}
    });
    await Promise.all(tasks);
  }

  function drawEraCinemaFrame(ctx, W, H, frames, progress, opts = {}) {
    ctx.save();
    ctx.fillStyle = "#060a0d";
    ctx.fillRect(0, 0, W, H);

    const validFrames = frames.filter(f => eraImageCache.has(f.url));
    if (!validFrames.length) {
      ctx.fillStyle = "rgba(255,255,255,0.48)";
      ctx.font = `600 ${Math.round(Math.min(W, H) * 0.032)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("正在准备年代影像帧…", W / 2, H / 2);
      ctx.restore();
      return;
    }

    const total = validFrames.length;
    const p = clamp(progress, 0, 1);

    let idxA = 0;
    let idxB = 0;
    let segT = 0;
    let blend = 0;

    if (total > 1) {
      const segCount = total - 1;
      const scaled = p * segCount;
      idxA = Math.min(segCount - 1, Math.floor(scaled));
      idxB = Math.min(total - 1, idxA + 1);
      segT = scaled - idxA;
      // 丝滑长羽化窗口：前 14% 清晰凝视当前年代，中间 72% 五次曲线超柔羽化过渡，后 14% 安定落位
      blend = smootherstep((segT - 0.14) / 0.72);
    }

    const fA = validFrames[idxA];
    const fB = validFrames[idxB];
    const imgA = eraImageCache.get(fA.url);
    const imgB = eraImageCache.get(fB.url);
    const transStyle = opts.transitionStyle || eraState.transitionStyle || "radial-feather";

    // 全局连续镜头曲线（一阶导数全程连续，imgA 与 imgB 共享严格同步坐标，彻底消除切帧跳变与断点！）
    const breathPhase = p * Math.PI * Math.max(1, total - 1) * 0.5;
    const peak = Math.sin(blend * Math.PI); // 0 -> 1 -> 0 的过渡峰值曲线
    const bloomExtraScale = transStyle === "bloom-zoom" ? peak * 0.022 : peak * 0.006;
    const globalScale = 1.02 + 0.032 * (0.5 - 0.5 * Math.cos(p * Math.PI)) + bloomExtraScale;
    const globalOx = Math.sin(breathPhase) * (W * 0.0085);
    const globalOy = -Math.sin(p * Math.PI) * (H * 0.007);

    // 1. 绘制当前年代底帧（过渡峰值时施加极细腻柔焦，首尾 0px 完全锐利）
    ctx.save();
    ctx.globalAlpha = 1;
    const blurA = (transStyle === "radial-feather" || transStyle === "bloom-zoom" || transStyle === "dream-dissolve")
      ? (peak * (transStyle === "bloom-zoom" ? 2.2 : 1.1))
      : 0;
    if (blurA > 0.08 && "filter" in ctx) {
      ctx.filter = `blur(${blurA.toFixed(2)}px)`;
    }
    drawCoverImage(ctx, imgA, W, H, globalScale, globalOx, globalOy);
    ctx.restore();

    // 2. 使用离屏羽化遮罩合成下一年代帧，丝滑无硬边、无突兀拼接感
    if (idxB !== idxA && blend > 0.001 && imgB) {
      if (!eraFeatherCanvas) eraFeatherCanvas = document.createElement("canvas");
      if (eraFeatherCanvas.width !== W || eraFeatherCanvas.height !== H) {
        eraFeatherCanvas.width = W;
        eraFeatherCanvas.height = H;
      }
      const fctx = eraFeatherCanvas.getContext("2d");
      fctx.save();
      fctx.clearRect(0, 0, W, H);
      fctx.globalCompositeOperation = "source-over";
      fctx.globalAlpha = 1;

      const blurB = (transStyle === "radial-feather" || transStyle === "bloom-zoom" || transStyle === "dream-dissolve")
        ? ((1 - blend) * peak * (transStyle === "bloom-zoom" ? 2.4 : 1.2))
        : 0;
      if (blurB > 0.08 && "filter" in fctx) {
        fctx.filter = `blur(${blurB.toFixed(2)}px)`;
      }
      drawCoverImage(fctx, imgB, W, H, globalScale, globalOx, globalOy);
      fctx.filter = "none";

      if (transStyle === "radial-feather") {
        // 超宽径向柔光羽化遮罩：从中心向四周自然晕开，边缘羽化带占对角线 60%
        const maxR = Math.hypot(W, H) * 0.64;
        const featherBand = maxR * 0.62;
        const outerR = Math.max(1, blend * (maxR + featherBand));
        const innerR = Math.max(0, outerR - featherBand);
        const maskGrad = fctx.createRadialGradient(W * 0.5, H * 0.5, innerR, W * 0.5, H * 0.5, outerR);
        maskGrad.addColorStop(0, `rgba(255,255,255,${clamp(blend * 1.35, 0, 1).toFixed(4)})`);
        maskGrad.addColorStop(0.55, `rgba(255,255,255,${clamp(blend * 0.92, 0, 1).toFixed(4)})`);
        maskGrad.addColorStop(1, "rgba(255,255,255,0)");
        fctx.globalCompositeOperation = "destination-in";
        fctx.fillStyle = maskGrad;
        fctx.fillRect(0, 0, W, H);
      } else if (transStyle === "curtain-wipe") {
        // 斜向 18° 时光光帘超宽羽化扫过（羽化宽度高达 48% 画幅，柔和如丝绸）
        const diagW = W * 1.28;
        const band = W * 0.48;
        const edge = -band + blend * (diagW + band);
        const maskGrad = fctx.createLinearGradient(edge - band * 0.5, 0, edge + band * 0.5, H * 0.28);
        maskGrad.addColorStop(0, "rgba(255,255,255,1)");
        maskGrad.addColorStop(0.5, `rgba(255,255,255,${clamp(0.45 + blend * 0.55, 0, 1).toFixed(4)})`);
        maskGrad.addColorStop(1, "rgba(255,255,255,0)");
        fctx.globalCompositeOperation = "destination-in";
        fctx.fillStyle = maskGrad;
        fctx.fillRect(0, 0, W, H);
      } else {
        // 胶片微光叠化 / 呼吸柔焦融变：全画幅五次曲线丝滑叠化
        fctx.globalCompositeOperation = "destination-in";
        fctx.fillStyle = `rgba(255,255,255,${blend.toFixed(4)})`;
        fctx.fillRect(0, 0, W, H);
      }
      fctx.restore();

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.drawImage(eraFeatherCanvas, 0, 0);
      ctx.restore();

      // 3. 过渡峰值叠加电影级柔和呼吸光晕 / 光帘流光，让色彩与光影衔接充满高级美感
      if (peak > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        if (transStyle === "curtain-wipe") {
          const band = W * 0.34;
          const cx = -band * 0.5 + blend * (W * 1.18 + band * 0.5);
          const beam = ctx.createLinearGradient(cx - band * 0.5, 0, cx + band * 0.5, H * 0.24);
          beam.addColorStop(0, "rgba(255,244,214,0)");
          beam.addColorStop(0.5, `rgba(255,240,202,${(peak * 0.16).toFixed(4)})`);
          beam.addColorStop(1, "rgba(255,244,214,0)");
          ctx.fillStyle = beam;
          ctx.fillRect(0, 0, W, H);
        } else {
          const glowAlpha = transStyle === "dream-dissolve" ? peak * 0.16 : peak * 0.11;
          const glow = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.72);
          glow.addColorStop(0, `rgba(255,242,208,${glowAlpha.toFixed(4)})`);
          glow.addColorStop(0.6, `rgba(216,242,162,${(glowAlpha * 0.42).toFixed(4)})`);
          glow.addColorStop(1, "rgba(255,242,208,0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, W, H);
        }
        ctx.restore();
      }
    }

    const rgbA = getEraTintColor(fA.year);
    const rgbB = getEraTintColor(fB.year);
    const rgb = lerpRgb(rgbA, rgbB, blend);

    const tintGrad = ctx.createLinearGradient(0, 0, 0, H);
    tintGrad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.06)`);
    tintGrad.addColorStop(0.5, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.015)`);
    tintGrad.addColorStop(1, "rgba(4,8,12,0.52)");
    ctx.fillStyle = tintGrad;
    ctx.fillRect(0, 0, W, H);

    const vig = ctx.createRadialGradient(
      W / 2, H / 2, Math.min(W, H) * 0.32,
      W / 2, H / 2, Math.max(W, H) * 0.72
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(3,6,9,0.44)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    const tile = getFilmGrainTile();
    ctx.save();
    ctx.globalAlpha = 0.08;
    const gx = -Math.floor((p * 1730) % 64);
    const gy = -Math.floor((p * 1190) % 64);
    const pat = ctx.createPattern(tile, "repeat");
    if (pat) {
      ctx.translate(gx, gy);
      ctx.fillStyle = pat;
      ctx.fillRect(-gx, -gy, W + 64, H + 64);
    }
    ctx.restore();

    if (opts.showCaptions !== false) {
      const minEdge = Math.min(W, H);
      const padX = Math.round(W * 0.048);
      const barY = H - Math.round(minEdge * 0.046);
      const pillH = Math.round(minEdge * 0.112);
      const pillY = barY - pillH - Math.round(minEdge * 0.028);

      const numA = parseNumericYear(fA.year);
      const numB = parseNumericYear(fB.year);
      const useNumericRoll = Boolean(numA && numB && idxA !== idxB);
      let displayYear = fA.year;
      let yearCrossFade = false;

      if (useNumericRoll) {
        const curNum = Math.round(numA.num + (numB.num - numA.num) * blend);
        const suffix = blend < 0.5 ? numA.suffix : numB.suffix;
        displayYear = `${curNum}${suffix}`;
      } else if (idxA !== idxB && fA.year !== fB.year) {
        yearCrossFade = true;
      }

      const activeFrame = blend < 0.5 ? fA : fB;
      const yearFontPx = Math.round(minEdge * 0.052);
      const labelFontPx = Math.round(minEdge * 0.026);
      const subFontPx = Math.round(minEdge * 0.018);

      ctx.font = `800 ${yearFontPx}px "Segoe UI", "PingFang SC", sans-serif`;
      const measureYear = yearCrossFade
        ? Math.max(ctx.measureText(fA.year).width, ctx.measureText(fB.year).width)
        : ctx.measureText(displayYear).width;
      ctx.font = `650 ${labelFontPx}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      const measureLabel = Math.max(
        ctx.measureText(fA.label || "").width,
        ctx.measureText(fB.label || "").width,
        minEdge * 0.18
      );

      const pillW = Math.min(W - padX * 2, Math.max(minEdge * 0.42, measureYear + measureLabel + minEdge * 0.14));
      const pillX = padX;

      ctx.save();
      eraCore.roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH * 0.34);
      ctx.fillStyle = "rgba(8, 14, 18, 0.72)";
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(216, 242, 162, 0.36)";
      ctx.stroke();

      const dotR = Math.max(4, minEdge * 0.0075);
      const dotX = pillX + Math.round(minEdge * 0.032);
      const dotY = pillY + pillH / 2;
      ctx.beginPath();
      ctx.arc(dotX, dotY, dotR * 2.1, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(216, 242, 162, 0.18)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(dotX, dotY, dotR, 0, Math.PI * 2);
      ctx.fillStyle = "#d8f2a2";
      ctx.fill();

      const yearX = dotX + Math.round(minEdge * 0.028);
      const yearCenterY = pillY + pillH * 0.52;
      ctx.font = `800 ${yearFontPx}px "Segoe UI", "PingFang SC", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      if (yearCrossFade) {
        const shift = Math.round(minEdge * 0.018);
        ctx.save();
        ctx.globalAlpha = 1 - blend;
        ctx.fillStyle = "#f4fce2";
        ctx.fillText(fA.year, yearX, yearCenterY - shift * blend);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = blend;
        ctx.fillStyle = "#f4fce2";
        ctx.fillText(fB.year, yearX, yearCenterY + shift * (1 - blend));
        ctx.restore();
      } else {
        ctx.fillStyle = "#f4fce2";
        ctx.fillText(displayYear, yearX, yearCenterY);
      }

      const sepX = yearX + measureYear + Math.round(minEdge * 0.024);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sepX, pillY + pillH * 0.24);
      ctx.lineTo(sepX, pillY + pillH * 0.76);
      ctx.stroke();

      const textX = sepX + Math.round(minEdge * 0.024);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = `650 ${labelFontPx}px "PingFang SC", "Microsoft YaHei", sans-serif`;

      if (idxA !== idxB && fA.label !== fB.label) {
        ctx.save();
        ctx.globalAlpha = 1 - blend;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(fA.label || "", textX, pillY + pillH * 0.37);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = blend;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(fB.label || "", textX, pillY + pillH * 0.37);
        ctx.restore();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillText(activeFrame.label || "", textX, pillY + pillH * 0.37);
      }

      ctx.font = `500 ${subFontPx}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = "rgba(182, 224, 212, 0.85)";
      ctx.fillText(eraState.themeTitle || "年代变迁映画", textX, pillY + pillH * 0.72);
      ctx.restore();

      const trackW = W - padX * 2;
      const trackH = Math.max(3, Math.round(minEdge * 0.0045));
      ctx.save();
      eraCore.roundRectPath(ctx, padX, barY, trackW, trackH, trackH / 2);
      ctx.fillStyle = "rgba(255,255,255,0.20)";
      ctx.fill();

      const fillGrad = ctx.createLinearGradient(padX, 0, padX + trackW, 0);
      fillGrad.addColorStop(0, "#d8f2a2");
      fillGrad.addColorStop(1, "#6ce8c6");
      eraCore.roundRectPath(ctx, padX, barY, Math.max(trackH, trackW * p), trackH, trackH / 2);
      ctx.fillStyle = fillGrad;
      ctx.fill();

      if (total > 1) {
        const nodeR = Math.max(3.5, Math.round(minEdge * 0.0055));
        for (let i = 0; i < total; i++) {
          const frac = i / (total - 1);
          const nx = padX + trackW * frac;
          const passed = p >= frac - 0.005;
          ctx.beginPath();
          ctx.arc(nx, barY + trackH / 2, passed ? nodeR * 1.25 : nodeR * 0.9, 0, Math.PI * 2);
          ctx.fillStyle = passed ? "#d8f2a2" : "rgba(255,255,255,0.42)";
          ctx.fill();
        }
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function stopEraPlayback() {
    if (eraRafId) {
      cancelAnimationFrame(eraRafId);
      eraRafId = 0;
    }
    eraLastFrameTs = 0;
  }

  function redrawEraCanvasNow() {
    if (!eraHost || !eraCore) return;
    const canvas = eraHost.querySelector("[data-era-canvas]");
    if (!canvas) return;
    const frames = getEraTimelineFrames(eraCore);
    if (frames.length < 2) return;
    const dims = getCanvasDimsForAspect(eraState.aspect);
    if (canvas.width !== dims.w || canvas.height !== dims.h) {
      canvas.width = dims.w;
      canvas.height = dims.h;
    }
    const ctx = canvas.getContext("2d");
    drawEraCinemaFrame(ctx, canvas.width, canvas.height, frames, eraState.progress, {
      showCaptions: eraState.showCaptions,
      transitionStyle: eraState.transitionStyle
    });
    const slider = eraHost.querySelector("[data-era-scrubber]");
    if (slider) slider.value = String(Math.round(eraState.progress * 1000));
    const timeLabel = eraHost.querySelector("[data-era-time-readout]");
    if (timeLabel) {
      const totalSec = Math.max(1, (frames.length - 1) * eraState.secPerEra);
      timeLabel.textContent = `${(eraState.progress * totalSec).toFixed(1)}s / ${totalSec.toFixed(1)}s`;
    }
  }

  function startEraPlaybackLoop() {
    stopEraPlayback();
    if (!eraState.playing || !eraHost || !eraCore) return;
    const frames = getEraTimelineFrames(eraCore);
    if (frames.length < 2) {
      eraState.playing = false;
      return;
    }
    const totalMs = Math.max(1500, (frames.length - 1) * eraState.secPerEra * 1000);
    eraLastFrameTs = performance.now();

    const tick = now => {
      if (!eraState.playing || !eraHost || eraState.exporting) {
        eraRafId = 0;
        return;
      }
      const dt = Math.min(100, Math.max(0, now - eraLastFrameTs));
      eraLastFrameTs = now;
      eraState.progress = (eraState.progress + dt / totalMs) % 1;
      redrawEraCanvasNow();
      eraRafId = requestAnimationFrame(tick);
    };
    eraRafId = requestAnimationFrame(tick);
  }

  function renderEraModule(host, core) {
    if (!host.isConnected || core.state.activeLab !== "era-morph") return;
    eraCore = core;
    eraHost = host;
    ensureModuleStyles();
    stopEraPlayback();

    const esc = core.escapeHtml;
    const base = getEraBaseSource(core);
    const assets = (core.getAssets() || []).slice(0, 14);
    const enabledEras = eraState.eras.filter(e => e.enabled);
    const model = core.getSelectedModel();
    const estCost = Number(model?.price || 0) * enabledEras.length;
    const frames = getEraTimelineFrames(core);
    const readyCount = eraState.eras.filter(e => eraState.results[e.id]?.status === "succeeded" && eraState.results[e.id]?.url).length;
    const aspectClass = eraState.aspect === "16:9" ? " is-wide" : (eraState.aspect === "9:16" ? " is-tall" : "");
    const dims = getCanvasDimsForAspect(eraState.aspect);
    const totalDurationSec = frames.length >= 2 ? ((frames.length - 1) * eraState.secPerEra) : 0;

    host.innerHTML = `
      <section class="card labs-workspace labs-era-layout">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2>年代变迁 · 跨越世纪融合视频</h2>
            <p class="meta">上传、拖入或现场 AI 生成一张基准起点图，一键连出多年代高一致性大片，并直接合成缓慢叠化电影级融合 MP4 视频。</p>
          </div>
          <div class="row" style="flex-wrap:wrap;gap:8px">
            ${core.renderModelSelectHtml()}
            <button type="button" class="btn btn-primary" data-era-run-all ${eraState.batchBusy || !enabledEras.length ? "disabled" : ""}>
              ${eraState.batchBusy
                ? "AI 正在跨越时空批量渲染…"
                : `🚀 开始年代变迁（生成已选 ${enabledEras.length} 个年代${estCost ? ` · 约 ${core.formatPoints(estCost)} 积分` : ""}）`}
            </button>
          </div>
        </div>

        ${eraState.status ? `<p class="meta labs-banner-note">${esc(eraState.status)}</p>` : ""}

        <div class="labs-era-top-grid">
          <!-- 左栏（严格纵向堆叠）：1. 基准起点图 + 独立 AI 现场生图框 -->
          <div class="labs-era-left-col">
            <div class="labs-era-dropzone" data-era-dropzone>
              <div class="row-between" style="gap:8px;flex-wrap:wrap">
                <strong style="font-size:14px">1. 基准起点图</strong>
                <span class="labs-badge">${eraState.baseUrl ? "自定义基准" : "跟随主源图"}</span>
              </div>

              <div class="labs-era-base-preview">
                <div class="labs-era-base-thumb">
                  ${eraState.aiBaseBusy
                    ? core.renderGeneratingOverlay(eraState.aiBaseStartAt, "AI 生成基准图")
                    : base.url
                      ? `<img src="${esc(base.url)}" alt="${esc(base.name)}" class="labs-zoomable" data-zoom-url="${esc(base.url)}" data-zoom-name="${esc(base.name)}" title="点击放大查看基准图">`
                      : `<div class="labs-era-shot-placeholder"><span>拖入或上传照片</span></div>`}
                </div>

                <div class="labs-era-base-meta">
                  <div class="labs-era-base-title" title="${esc(base.name)}">${esc(base.name || "未选择基准图")}</div>
                  <p class="meta" style="margin:0;font-size:12px;line-height:1.45">拖入本地图片至此框，或从下方素材库点选；跨越年代将严格锁定面部或建筑透视。</p>

                  <div class="labs-era-base-actions">
                    <label class="btn btn-secondary labs-mini-btn labs-upload-btn">
                      上传基准图
                      <input type="file" accept="image/*" hidden data-era-upload>
                    </label>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-era-pick-modal>📂 素材库</button>
                    ${eraState.baseUrl
                      ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-era-reset-base>切回主源图</button>`
                      : ""}
                  </div>

                  <div class="labs-era-aspect-seg" role="group" aria-label="输出画幅比例">
                    ${["1:1", "16:9", "9:16"].map(ar => `
                      <button type="button" class="btn btn-secondary" data-era-aspect="${ar}" aria-pressed="${eraState.aspect === ar}">${ar}</button>
                    `).join("")}
                  </div>
                </div>
              </div>

              ${assets.length ? `
                <div class="stack" style="gap:4px;min-width:0">
                  <span class="meta" style="font-size:11px">素材库快速选用（横向滑动）</span>
                  <div class="labs-era-asset-strip">
                    ${assets.map(a => `
                      <button type="button" class="labs-pick-chip${base.url === a.url ? " is-active" : ""}" data-era-pick-asset="${esc(a.url)}" data-era-pick-name="${esc(a.name)}" data-era-pick-id="${esc(a.id)}">
                        <img src="${esc(a.url)}" alt=""><span>${esc((a.name || "素材").slice(0, 10))}</span>
                      </button>
                    `).join("")}
                  </div>
                </div>
              ` : ""}
            </div>

            <!-- 独立视觉框：AI 现场生成基准图 -->
            <div class="labs-era-ai-card">
              <div class="row-between" style="gap:8px">
                <strong style="font-size:14px">✨ AI 现场生成基准图</strong>
                <span class="meta" style="font-size:11px">无照片也能直接开拍</span>
              </div>
              <textarea class="textarea" rows="2" data-era-ai-base-input placeholder="输入想跨越时空的起点画面，例如：上海外滩历史街角、东方少女正面肖像、古城牌楼大道…">${esc(eraState.aiBasePrompt)}</textarea>
              <div class="labs-era-ai-actions">
                <button type="button" class="btn btn-secondary labs-mini-btn" data-era-polish-btn ${eraState.aiPolishBusy || eraState.aiBaseBusy ? "disabled" : ""}>
                  ${eraState.aiPolishBusy ? "润色中…" : "✨ AI 优化描述"}
                </button>
                <button type="button" class="btn btn-primary" data-era-ai-base-btn ${eraState.aiBaseBusy || eraState.aiPolishBusy ? "disabled" : ""}>
                  ${eraState.aiBaseBusy ? "正在生成基准图…" : "🎨 生成基准起点图"}
                </button>
              </div>
              <div class="labs-pill-row" aria-label="灵感起手式">
                ${ERA_BASE_IDEAS.map((idea, idx) => `
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-era-idea="${idx}">${esc(idea.label)}</button>
                `).join("")}
              </div>
            </div>
          </div>

          <!-- 右栏：2. 时代时间线编排 -->
          <div class="labs-era-card">
            <div class="row-between" style="flex-wrap:wrap;gap:10px">
              <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
                <strong style="font-size:14.5px">2. 时代时间线编排</strong>
                <span class="labs-badge">已选 ${enabledEras.length} / ${eraState.eras.length} 个年代</span>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-secondary labs-mini-btn" data-era-add-row>+ 新增年代</button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-era-clear-outputs>🗑 清空已生图</button>
              </div>
            </div>

            <div class="labs-pill-row" role="tablist" aria-label="年代线精选预设">
              ${ERA_PRESETS.map(p => `
                <button type="button" class="btn btn-secondary" data-era-preset="${p.id}" aria-pressed="${eraState.presetId === p.id}">${esc(p.name)}</button>
              `).join("")}
            </div>

            <div class="labs-era-inline-row">
              <input type="text" class="input" data-era-plan-input value="${esc(eraState.planInput)}" placeholder="输入自定义时空主题，如：长安十二时辰到星际西安 / 咖啡馆百年演变 / 汽车工业百年史…">
              <button type="button" class="btn btn-secondary" data-era-plan-btn ${eraState.planBusy ? "disabled" : ""}>
                ${eraState.planBusy ? "AI 策划中…" : "🤖 AI 自定义年代线"}
              </button>
            </div>

            <div class="labs-era-timeline-editor">
              ${eraState.eras.map((era, idx) => `
                <div class="labs-era-item-row${era.enabled ? "" : " is-disabled"}" data-era-row="${esc(era.id)}">
                  <div class="labs-era-item-head">
                    <label class="labs-check" title="勾选参与批量生成" style="flex-shrink:0">
                      <input type="checkbox" data-era-toggle="${esc(era.id)}" ${era.enabled ? "checked" : ""}>
                    </label>
                    <span class="labs-era-seq-badge">#${String(idx + 1).padStart(2, "0")}</span>
                    <input type="text" class="input labs-era-year-input" data-era-field="year" data-era-id="${esc(era.id)}" value="${esc(era.year)}" placeholder="年份/朝代">
                    <input type="text" class="input labs-era-label-input" data-era-field="label" data-era-id="${esc(era.id)}" value="${esc(era.label)}" placeholder="时代短称（如：民国风华）">
                    <div class="labs-era-row-ops">
                      <button type="button" class="labs-era-icon-btn" data-era-up="${esc(era.id)}" ${idx === 0 || eraState.batchBusy ? "disabled" : ""} title="上移年代">↑</button>
                      <button type="button" class="labs-era-icon-btn" data-era-down="${esc(era.id)}" ${idx === eraState.eras.length - 1 || eraState.batchBusy ? "disabled" : ""} title="下移年代">↓</button>
                      <button type="button" class="labs-era-icon-btn" data-era-del="${esc(era.id)}" ${eraState.eras.length <= 2 || eraState.batchBusy ? "disabled" : ""} title="删除此年代">×</button>
                    </div>
                  </div>
                  <div class="labs-era-item-fields">
                    <label class="labs-era-field-group">
                      <span class="labs-era-field-label">时代画面与服饰/建筑细节</span>
                      <textarea class="textarea labs-era-textarea" rows="2" data-era-field="visualDetails" data-era-id="${esc(era.id)}" placeholder="描述该年代标志性服饰、建筑立面、车辆、招牌与人群细节">${esc(era.visualDetails)}</textarea>
                    </label>
                    <label class="labs-era-field-group">
                      <span class="labs-era-field-label">摄影胶片与光影色调</span>
                      <textarea class="textarea labs-era-textarea" rows="2" data-era-field="filmStyle" data-era-id="${esc(era.id)}" placeholder="描述胶片质感、影调与光影氛围">${esc(era.filmStyle)}</textarea>
                    </label>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- 中段：3. 时空大片画廊 -->
        <div class="stack" style="gap:12px">
          <div class="row-between" style="flex-wrap:wrap;gap:10px">
            <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">
              <strong style="font-size:15px">3. 时空大片画廊</strong>
              <span class="labs-badge">已完成 ${readyCount} / ${eraState.eras.length} 个年代</span>
              <span class="meta">点击成图可放大细看，支持单年代重绘、单张下载与全套打包</span>
            </div>
            <div class="row" style="gap:8px;flex-wrap:wrap">
              <button type="button" class="btn btn-secondary labs-mini-btn" data-era-zip-all ${readyCount === 0 ? "disabled" : ""}>📦 打包下载全套年代图 (ZIP)</button>
            </div>
          </div>

          <div class="labs-era-grid">
            ${eraState.eras.map(era => {
              const res = eraState.results[era.id] || {status: "idle"};
              const isGen = res.status === "generating";
              const isDone = res.status === "succeeded" && res.url;
              return `
                <article class="labs-era-shot-card">
                  <div class="row-between" style="gap:8px">
                    <div class="row" style="gap:6px;min-width:0">
                      <span class="labs-era-year-tag">${esc(era.year || "年代")}</span>
                      <strong style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(era.label || "未命名时代")}</strong>
                    </div>
                    <span class="meta" style="font-size:11px;flex-shrink:0">${era.enabled ? (isDone ? "已成片" : (isGen ? "渲染中" : "待生成")) : "已停用"}</span>
                  </div>

                  <div class="labs-era-shot-media${aspectClass}">
                    ${isGen
                      ? core.renderGeneratingOverlay(res.startAt || performance.now(), `正在穿梭至 ${era.year}`)
                      : isDone
                        ? `<img src="${esc(res.url)}" alt="${esc(era.year + " " + era.label)}" class="labs-zoomable" data-zoom-url="${esc(res.url)}" data-zoom-name="${esc(era.year + "-" + era.label)}" title="点击放大查看">`
                        : `<div class="labs-era-shot-placeholder">
                            <strong>${esc(era.year)} · ${esc(era.label)}</strong>
                            <span>${esc((era.visualDetails || "").slice(0, 56))}${(era.visualDetails || "").length > 56 ? "…" : ""}</span>
                            ${res.status === "failed" ? `<span style="color:#ff8f99">失败：${esc(res.error || "请重试")}</span>` : ""}
                          </div>`}
                  </div>

                  <div class="row-between" style="gap:6px;flex-wrap:wrap">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-era-regen="${esc(era.id)}" ${isGen || eraState.batchBusy ? "disabled" : ""}>
                      ${isDone ? "↻ 重绘此年代" : "✨ 生成此年代"}
                    </button>
                    <div class="row" style="gap:6px">
                      ${isDone ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-era-dl="${esc(era.id)}">下载</button>` : ""}
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </div>

        <!-- 底部：4. 缓慢年代变迁融合放映厅（常驻可视化影院甲板） -->
        <div class="stack" style="gap:10px">
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <strong style="font-size:15px">4. 缓慢年代变迁融合放映厅</strong>
            <span class="labs-badge">${frames.length >= 2 ? `已激活 · ${frames.length} 帧可融合播放` : `当前 ${frames.length} / 2 帧就绪`}</span>
          </div>

          <div class="labs-era-cinema">
            <div class="labs-era-cinema-stage">
              ${frames.length >= 2
                ? `<canvas class="labs-era-cinema-canvas" width="${dims.w}" height="${dims.h}" data-era-canvas></canvas>`
                : `<div class="labs-empty-stage">
                    <span class="labs-badge" style="justify-self:center">CINEMATIC ERA MORPH</span>
                    <strong>🎬 缓慢年代变迁融合放映厅待命中</strong>
                    <p class="meta">只要凑齐至少 2 帧画面（勾选「包含基准原图开场」后，生成任意 1 个年代即可立刻激活！），此处将自动开启丝滑交叉叠化播放器、滚动年份里程表与一键高清 MP4 导出。</p>
                    <div class="labs-pill-row" style="justify-content:center;margin-top:4px">
                      ${eraState.eras.filter(e => e.enabled).slice(0, 6).map(e => `
                        <span class="labs-era-year-tag">${esc(e.year || "年代")}</span>
                      `).join("")}
                    </div>
                  </div>`}
            </div>

            <div class="labs-era-cinema-controls">
              <div class="row-between">
                <strong style="font-size:15px">🎬 融合影片控制台</strong>
                <span class="labs-badge">${frames.length} 帧</span>
              </div>
              <p class="meta" style="margin:0;line-height:1.5">电影级缓慢呼吸叠化 + 轻柔 Ken Burns 推进 + 年代胶片柔光微颗粒 + 滚动年份里程表。</p>

              <div class="stack" style="gap:6px">
                <div class="row-between">
                  <span class="meta" style="font-size:12px">时间轴进度</span>
                  <span class="meta" style="font-size:12px" data-era-time-readout>${(eraState.progress * totalDurationSec).toFixed(1)}s / ${totalDurationSec.toFixed(1)}s</span>
                </div>
                <input type="range" min="0" max="1000" value="${Math.round(eraState.progress * 1000)}" class="labs-era-scrubber" data-era-scrubber ${frames.length < 2 ? "disabled" : ""}>
                <div class="row" style="gap:8px">
                  <button type="button" class="btn btn-secondary" style="flex:1" data-era-play-toggle ${frames.length < 2 || eraState.exporting ? "disabled" : ""}>
                    ${eraState.playing ? "⏸ 暂停预览" : "▶ 播放变迁预览"}
                  </button>
                  <button type="button" class="btn btn-ghost labs-mini-btn" data-era-replay ${frames.length < 2 || eraState.exporting ? "disabled" : ""}>⏮ 重播</button>
                </div>
              </div>

              <div class="stack" style="gap:6px">
                <span class="meta" style="font-size:12px">电影级羽化转场风格（零断点丝滑融合）</span>
                <div class="labs-pill-row">
                  ${ERA_TRANSITIONS.map(tr => `
                    <button type="button" class="btn btn-secondary" data-era-transition="${tr.id}" aria-pressed="${eraState.transitionStyle === tr.id}">${esc(tr.label)}</button>
                  `).join("")}
                </div>
              </div>

              <div class="stack" style="gap:6px">
                <span class="meta" style="font-size:12px">变迁节奏（单段停留时长）</span>
                <div class="labs-pill-row">
                  ${[
                    {val: 3.5, text: "舒缓映画 3.5s"},
                    {val: 2.4, text: "标准变迁 2.4s"},
                    {val: 1.5, text: "轻快节奏 1.5s"}
                  ].map(sp => `
                    <button type="button" class="btn btn-secondary" data-era-speed="${sp.val}" aria-pressed="${eraState.secPerEra === sp.val}">${sp.text}</button>
                  `).join("")}
                </div>
              </div>

              <div class="stack" style="gap:7px">
                <label class="labs-check">
                  <input type="checkbox" data-era-opt-base ${eraState.includeBase ? "checked" : ""}>
                  <span>包含基准原图开场</span>
                </label>
                <label class="labs-check">
                  <input type="checkbox" data-era-opt-captions ${eraState.showCaptions ? "checked" : ""}>
                  <span>显示滚动年份与年代字幕</span>
                </label>
              </div>

              ${eraState.exporting ? `
                <div class="stack" style="gap:6px">
                  <div class="row-between"><span class="meta">正在编码合成高清视频…</span><strong style="font-size:12px" data-era-export-pct>${Math.round(eraState.exportProgress * 100)}%</strong></div>
                  <div class="labs-era-progress-bar"><div class="labs-era-progress-fill" data-era-export-fill style="width:${Math.round(eraState.exportProgress * 100)}%"></div></div>
                </div>
              ` : ""}

              <div class="labs-export-group stack">
                <button type="button" class="btn btn-primary" data-era-export-video ${frames.length < 2 || eraState.exporting ? "disabled" : ""}>
                  ${eraState.exporting ? "🎬 正在实时录制导出…" : "🎬 导出缓慢变迁融合视频 (MP4)"}
                </button>
                ${eraState.lastVideoUrl ? `
                  <a class="btn btn-secondary labs-mini-btn" href="${esc(eraState.lastVideoUrl)}" download="${esc(core.sanitizeName(eraState.themeTitle, "年代变迁融合视频"))}.${esc(eraState.lastVideoExt)}" style="text-align:center;text-decoration:none">
                    ⬇ 再次下载刚导出的视频 (.${esc(eraState.lastVideoExt)})
                  </a>
                ` : ""}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    core.bindModelSelect(host);
    core.bindZoomTriggers(host);
    bindEraEvents(host, core);

    if (frames.length >= 2) {
      preloadFrameImages(core, frames).then(() => {
        if (eraHost !== host) return;
        redrawEraCanvasNow();
        if (eraState.playing) startEraPlaybackLoop();
      });
    }
  }

  function bindEraEvents(host, core) {
    const dropzone = host.querySelector("[data-era-dropzone]");
    if (dropzone) {
      dropzone.addEventListener("dragover", e => {
        e.preventDefault();
        dropzone.classList.add("is-drop-hover");
      });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-drop-hover"));
      dropzone.addEventListener("drop", async e => {
        e.preventDefault();
        dropzone.classList.remove("is-drop-hover");
        const file = e.dataTransfer?.files?.[0];
        if (file && String(file.type || "").startsWith("image/")) {
          const imported = await core.importLocalImageFile(file);
          if (imported && imported.url) {
            eraState.baseUrl = imported.url;
            eraState.baseName = imported.name || file.name || "拖入基准图";
            eraState.baseAssetId = imported.assetId || "";
            eraState.status = `已导入「${eraState.baseName}」作为年代变迁基准图。`;
            core.persistLabsState();
            if (eraHost === host) renderEraModule(host, core);
          }
          return;
        }
        const draggedUrl = (e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "").trim();
        if (draggedUrl && (draggedUrl.startsWith("/api/assets/") || draggedUrl.startsWith("/frontend/") || draggedUrl.startsWith("data:image/"))) {
          const m = draggedUrl.match(/\/api\/assets\/([a-f0-9]{32})/);
          eraState.baseUrl = draggedUrl;
          eraState.baseName = "拖入基准图";
          eraState.baseAssetId = m ? m[1] : "";
          eraState.status = "已将拖入图片设为年代变迁基准图。";
          core.persistLabsState();
          if (eraHost === host) renderEraModule(host, core);
        }
      });
    }

    host.querySelector("[data-era-pick-modal]")?.addEventListener("click", () => {
      core.openAssetPickerModal?.({
        title: "选择年代变迁基准图",
        onPick: item => {
          eraState.baseUrl = item.url;
          eraState.baseName = item.name || "已选基准图";
          eraState.baseAssetId = item.assetId || "";
          eraState.status = `已选用「${eraState.baseName}」作为年代变迁基准图。`;
          core.persistLabsState();
          core.renderStage();
        }
      });
    });

    host.querySelector("[data-era-upload]")?.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const imported = await core.importLocalImageFile(file);
      if (imported && imported.url) {
        eraState.baseUrl = imported.url;
        eraState.baseName = imported.name || file.name || "本地基准图";
        eraState.baseAssetId = imported.assetId || "";
        eraState.status = `已上传「${eraState.baseName}」作为年代变迁基准图。`;
        core.persistLabsState();
        if (eraHost === host) renderEraModule(host, core);
      }
    });

    host.querySelector("[data-era-reset-base]")?.addEventListener("click", () => {
      eraState.baseUrl = "";
      eraState.baseName = "";
      eraState.baseAssetId = "";
      eraState.status = "已切回跟随顶部全局主源图。";
      core.persistLabsState();
      renderEraModule(host, core);
    });

    host.querySelectorAll("[data-era-pick-asset]").forEach(btn => {
      btn.addEventListener("click", () => {
        eraState.baseUrl = btn.dataset.eraPickAsset || "";
        eraState.baseName = btn.dataset.eraPickName || "素材库图片";
        eraState.baseAssetId = btn.dataset.eraPickId || "";
        eraState.status = `已选择「${eraState.baseName}」作为年代变迁基准图。`;
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelectorAll("[data-era-aspect]").forEach(btn => {
      btn.addEventListener("click", () => {
        eraState.aspect = btn.dataset.eraAspect || "1:1";
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    const aiBaseInput = host.querySelector("[data-era-ai-base-input]");
    aiBaseInput?.addEventListener("input", e => {
      eraState.aiBasePrompt = e.target.value;
    });

    host.querySelectorAll("[data-era-idea]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idea = ERA_BASE_IDEAS[Number(btn.dataset.eraIdea)];
        if (!idea) return;
        eraState.aiBasePrompt = idea.prompt;
        if (aiBaseInput) aiBaseInput.value = idea.prompt;
      });
    });

    // ✨ AI 优化描述（调用 labs/plan mode: "prompt-polish"）
    host.querySelector("[data-era-polish-btn]")?.addEventListener("click", async () => {
      if (eraState.aiPolishBusy || eraState.aiBaseBusy) return;
      const raw = (eraState.aiBasePrompt || "").trim() || ERA_BASE_IDEAS[0].prompt;
      eraState.aiBasePrompt = raw;
      eraState.aiPolishBusy = true;
      eraState.status = "✨ AI 提示词专家正在润色您的基准图画面描述…";
      renderEraModule(host, core);
      try {
        const res = await core.fetchJson("labs/plan", "POST", {
          mode: "prompt-polish",
          message: raw,
          scene: "年代变迁基准起点图写实摄影"
        });
        updateBalanceFromRes(core, res);
        const polished = String(res?.plan?.prompt || res?.prompt || "").trim();
        const tips = String(res?.plan?.tips || res?.tips || "").trim();
        if (polished) {
          eraState.aiBasePrompt = polished;
          eraState.status = `✨ 描述优化完成！${tips ? tips : "已补充光影与构图细节，可直接点击生成基准图。"}`;
        } else {
          eraState.status = "未能获取到优化后的描述，请稍后重试。";
        }
      } catch (err) {
        eraState.status = "AI 优化描述失败：" + (err?.message || "请确认已登录并配置文本模型");
      } finally {
        eraState.aiPolishBusy = false;
        if (eraHost === host) renderEraModule(host, core);
      }
    });

    // AI 现场生成基准图
    host.querySelector("[data-era-ai-base-btn]")?.addEventListener("click", async () => {
      if (eraState.aiBaseBusy) return;
      const prompt = (eraState.aiBasePrompt || "").trim() || ERA_BASE_IDEAS[0].prompt;
      eraState.aiBasePrompt = prompt;
      eraState.aiBaseBusy = true;
      eraState.aiBaseStartAt = performance.now();
      eraState.status = "🎨 正在现场 AI 生成年代变迁基准起点图…";
      const oldBaseUrl = eraState.baseUrl;
      renderEraModule(host, core);
      try {
        const jobs = await core.submitAiImageJobs([{
          label: "年代变迁-基准图",
          prompt: `${prompt}，构图端正清晰、主体明确、适合做多年代跨越演进的基准源图，8K 电影级写实摄影，无文字水印。`,
          size: getSizeForAspect(eraState.aspect),
          imageIds: []
        }]);
        if (!jobs.length || !jobs[0]?.id) throw new Error("未能创建生图任务，请确认已登录并配置模型。");
        const done = await core.pollJobUntilDone(jobs[0].id);
        if (!done.ok || !done.url) throw new Error(done.error || "基准图生成未完成");
        if (eraState.baseUrl !== oldBaseUrl) {
          eraState.status = "基准图生成完成，已保存在素材库。";
          return;
        }
        eraState.baseUrl = done.url;
        eraState.baseName = `AI基准-${prompt.slice(0, 12)}`;
        eraState.baseAssetId = done.assetId || "";
        eraState.status = "✨ 基准图已生成！现在可以一键开始跨越世纪年代变迁了。";
        core.persistLabsState();
      } catch (err) {
        eraState.status = "现场生成基准图失败：" + (err?.message || "请检查网络或登录状态");
      } finally {
        eraState.aiBaseBusy = false;
        if (eraHost === host) renderEraModule(host, core);
      }
    });

    // 4 大精选时间线预设
    host.querySelectorAll("[data-era-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (eraState.batchBusy) return;
        const pid = btn.dataset.eraPreset;
        const p = ERA_PRESETS.find(x => x.id === pid);
        if (!p) return;
        eraState.presetId = p.id;
        eraState.themeTitle = p.theme;
        eraState.eras = clonePresetEras(p.id);
        eraState.status = `已切换至「${p.name}」时间线（${eraState.eras.length} 个年代）。`;
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    // AI 自定义年代线
    const planInput = host.querySelector("[data-era-plan-input]");
    planInput?.addEventListener("input", e => {
      eraState.planInput = e.target.value;
    });

    host.querySelector("[data-era-plan-btn]")?.addEventListener("click", async () => {
      if (eraState.planBusy || eraState.batchBusy) return;
      const msg = (eraState.planInput || "").trim();
      if (!msg) {
        eraState.status = "请先输入您想定制的年代变迁主题（例如：长安盛唐到星际西安）。";
        renderEraModule(host, core);
        return;
      }
      eraState.planBusy = true;
      eraState.status = "🤖 AI 策划师正在为您编排专属跨越时空年代线…";
      renderEraModule(host, core);
      try {
        const res = await core.fetchJson("labs/plan", "POST", {
          mode: "era-morph",
          message: msg,
          count: 6
        });
        updateBalanceFromRes(core, res);
        const plan = res?.plan || res;
        if (Array.isArray(plan?.eras) && plan.eras.length) {
          eraState.presetId = "custom";
          eraState.themeTitle = plan.theme || msg.slice(0, 24);
          eraState.eras = plan.eras.map((item, idx) => ({
            id: makeId(`era-${idx + 1}`),
            enabled: true,
            year: String(item.year || `时期 ${idx + 1}`).trim(),
            label: String(item.label || "时代风貌").trim(),
            visualDetails: String(item.visualDetails || "").trim(),
            filmStyle: String(item.filmStyle || "电影级写实摄影").trim()
          }));
          eraState.status = `✨ AI 已生成「${eraState.themeTitle}」共 ${eraState.eras.length} 个年代方案，可随时微调并一键出片！`;
          core.persistLabsState();
        } else {
          eraState.status = "AI 返回年代列表为空，请换一个更具体的主题再试。";
        }
      } catch (err) {
        eraState.status = "AI 策划年代线失败：" + (err?.message || "请确认已登录并配置文本模型");
      } finally {
        eraState.planBusy = false;
        if (eraHost === host) renderEraModule(host, core);
      }
    });

    // 内联勾选、编辑、上下排序与增删年代
    host.querySelectorAll("[data-era-toggle]").forEach(cb => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.eraToggle;
        const item = eraState.eras.find(e => e.id === id);
        if (!item) return;
        item.enabled = cb.checked;
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelectorAll("[data-era-field]").forEach(input => {
      input.addEventListener("input", () => {
        const id = input.dataset.eraId;
        const field = input.dataset.eraField;
        const item = eraState.eras.find(e => e.id === id);
        if (!item || !field) return;
        item[field] = input.value;
        core.persistLabsState();
      });
    });

    host.querySelectorAll("[data-era-up]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (eraState.batchBusy) return;
        const idx = eraState.eras.findIndex(e => e.id === btn.dataset.eraUp);
        if (idx <= 0) return;
        const tmp = eraState.eras[idx - 1];
        eraState.eras[idx - 1] = eraState.eras[idx];
        eraState.eras[idx] = tmp;
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelectorAll("[data-era-down]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (eraState.batchBusy) return;
        const idx = eraState.eras.findIndex(e => e.id === btn.dataset.eraDown);
        if (idx < 0 || idx >= eraState.eras.length - 1) return;
        const tmp = eraState.eras[idx + 1];
        eraState.eras[idx + 1] = eraState.eras[idx];
        eraState.eras[idx] = tmp;
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelector("[data-era-add-row]")?.addEventListener("click", () => {
      if (eraState.batchBusy) return;
      eraState.eras.push({
        id: makeId("era"),
        enabled: true,
        year: "2099",
        label: "自定义时代",
        visualDetails: "具有强烈时代辨识度的服饰、建筑与光影环境细节",
        filmStyle: "电影级 8K 写实摄影质感"
      });
      core.persistLabsState();
      renderEraModule(host, core);
    });

    host.querySelectorAll("[data-era-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (eraState.batchBusy || eraState.eras.length <= 2) return;
        const id = btn.dataset.eraDel;
        eraState.eras = eraState.eras.filter(e => e.id !== id);
        delete eraState.results[id];
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelector("[data-era-clear-outputs]")?.addEventListener("click", () => {
      if (eraState.batchBusy) return;
      eraModule.clearOutputs();
      core.persistLabsState();
      renderEraModule(host, core);
    });

    // 批量并发生成全部已启用年代
    async function generateEraList(targetEras) {
      if (!targetEras.length) return;
      const base = getEraBaseSource(core);
      if (!base.url) {
        eraState.status = "请先上传、拖入或 AI 生成一张基准起点图。";
        renderEraModule(host, core);
        return;
      }
      eraState.batchBusy = true;
      const now = performance.now();
      targetEras.forEach(era => {
        eraState.results[era.id] = {status: "generating", startAt: now, url: "", error: ""};
      });
      eraState.status = `🚀 正在上传基准图并并发渲染 ${targetEras.length} 个跨越年代大片…`;
      renderEraModule(host, core);

      try {
        const refId = await core.ensureImageUploadedToAsset(base.url, base.name, base.assetId);
        if (eraState.baseUrl === base.url) eraState.baseAssetId = refId;
        const size = getSizeForAspect(eraState.aspect);
        const items = targetEras.map(era => ({
          label: `年代变迁-${era.year}-${era.label}`,
          prompt: buildEraPrompt(era, eraState.themeTitle),
          size,
          imageIds: [refId]
        }));
        const jobs = await submitJobsChunked(core, items, 12);
        if (!jobs.length) throw new Error("任务提交未返回有效结果，请检查账号余额与模型配置。");

        let okCount = 0;
        await Promise.all(targetEras.map(async (era, idx) => {
          const job = jobs[idx];
          if (!job || !job.id) {
            eraState.results[era.id] = {status: "failed", error: "未分配到任务 ID"};
            return;
          }
          const done = await core.pollJobUntilDone(job.id);
          if (done.ok && done.url) {
            okCount++;
            eraState.results[era.id] = {status: "succeeded", url: done.url, assetId: done.assetId || ""};
          } else {
            eraState.results[era.id] = {status: "failed", error: done.error || "生成失败"};
          }
          core.persistLabsState();
          if (eraHost === host) renderEraModule(host, core);
        }));

        eraState.status = okCount > 0
          ? `✨ 年代变迁完成！已成功生成 ${okCount} / ${targetEras.length} 个年代大片，立即在下方放映厅预览并导出缓慢变迁融合视频。`
          : "本次批量生成未能成功出图，请查看卡片错误提示并重试。";
      } catch (err) {
        targetEras.forEach(era => {
          if (eraState.results[era.id]?.status === "generating") {
            eraState.results[era.id] = {status: "failed", error: err?.message || "请求异常"};
          }
        });
        eraState.status = "年代变迁批量生成提示：" + (err?.message || "请确认已登录并配置模型");
      } finally {
        eraState.batchBusy = false;
        core.persistLabsState();
        if (eraHost === host) renderEraModule(host, core);
      }
    }

    host.querySelector("[data-era-run-all]")?.addEventListener("click", () => {
      if (eraState.batchBusy) return;
      const list = eraState.eras.filter(e => e.enabled);
      generateEraList(list);
    });

    host.querySelectorAll("[data-era-regen]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (eraState.batchBusy) return;
        const era = eraState.eras.find(e => e.id === btn.dataset.eraRegen);
        if (era) generateEraList([era]);
      });
    });

    host.querySelectorAll("[data-era-dl]").forEach(btn => {
      btn.addEventListener("click", () => {
        const era = eraState.eras.find(e => e.id === btn.dataset.eraDl);
        const res = era ? eraState.results[era.id] : null;
        if (!era || !res?.url) return;
        const fname = `${core.sanitizeName(eraState.themeTitle, "年代变迁")}-${core.sanitizeName(era.year + "-" + era.label, era.id)}.png`;
        triggerImageDownload(core, res.url, fname);
      });
    });

    host.querySelector("[data-era-zip-all]")?.addEventListener("click", async ev => {
      const btn = ev.currentTarget;
      const entries = [];
      const base = getEraBaseSource(core);
      if (eraState.includeBase && base.url) {
        entries.push({url: base.url, name: `00-基准原图-${core.sanitizeName(base.name, "base")}`});
      }
      eraState.eras.forEach((era, idx) => {
        const res = eraState.results[era.id];
        if (res?.status === "succeeded" && res.url) {
          entries.push({
            url: res.url,
            name: `${String(idx + 1).padStart(2, "0")}-${core.sanitizeName(era.year, "era")}-${core.sanitizeName(era.label, "shot")}`
          });
        }
      });
      if (!entries.length) return;
      btn.disabled = true;
      const orig = btn.textContent;
      try {
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const cnt = await core.downloadUrlsAsZip(
          entries,
          `${core.sanitizeName(eraState.themeTitle, "年代变迁")}-${stamp}.zip`,
          msg => { btn.textContent = msg; }
        );
        btn.textContent = `已打包 ${cnt} 张 ✓`;
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2200);
      } catch {
        btn.textContent = orig;
        btn.disabled = false;
      }
    });

    // 视频播放器控制
    host.querySelector("[data-era-play-toggle]")?.addEventListener("click", async () => {
      if (eraState.exporting) return;
      const frames = getEraTimelineFrames(core);
      if (frames.length < 2) return;
      eraState.playing = !eraState.playing;
      const btn = host.querySelector("[data-era-play-toggle]");
      if (btn) btn.textContent = eraState.playing ? "⏸ 暂停预览" : "▶ 播放变迁预览";
      if (eraState.playing) {
        await preloadFrameImages(core, frames);
        if (eraHost === host && eraState.playing) startEraPlaybackLoop();
      } else {
        stopEraPlayback();
      }
    });

    host.querySelector("[data-era-replay]")?.addEventListener("click", async () => {
      if (eraState.exporting) return;
      const frames = getEraTimelineFrames(core);
      if (frames.length < 2) return;
      eraState.progress = 0;
      eraState.playing = true;
      const btn = host.querySelector("[data-era-play-toggle]");
      if (btn) btn.textContent = "⏸ 暂停预览";
      await preloadFrameImages(core, frames);
      if (eraHost === host) {
        redrawEraCanvasNow();
        startEraPlaybackLoop();
      }
    });

    host.querySelector("[data-era-scrubber]")?.addEventListener("input", e => {
      eraState.playing = false;
      stopEraPlayback();
      const btn = host.querySelector("[data-era-play-toggle]");
      if (btn) btn.textContent = "▶ 播放变迁预览";
      eraState.progress = clamp(Number(e.target.value || 0) / 1000, 0, 1);
      redrawEraCanvasNow();
    });

    host.querySelectorAll("[data-era-transition]").forEach(btn => {
      btn.addEventListener("click", () => {
        eraState.transitionStyle = btn.dataset.eraTransition || "radial-feather";
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelectorAll("[data-era-speed]").forEach(btn => {
      btn.addEventListener("click", () => {
        eraState.secPerEra = Number(btn.dataset.eraSpeed || 3.5);
        core.persistLabsState();
        renderEraModule(host, core);
      });
    });

    host.querySelector("[data-era-opt-base]")?.addEventListener("change", e => {
      eraState.includeBase = e.target.checked;
      eraState.progress = 0;
      core.persistLabsState();
      renderEraModule(host, core);
    });

    host.querySelector("[data-era-opt-captions]")?.addEventListener("change", e => {
      eraState.showCaptions = e.target.checked;
      core.persistLabsState();
      redrawEraCanvasNow();
    });

    host.querySelector("[data-era-export-video]")?.addEventListener("click", async () => {
      if (eraState.exporting) return;
      const frames = getEraTimelineFrames(core);
      if (frames.length < 2) return;
      eraState.playing = false;
      stopEraPlayback();
      eraState.exporting = true;
      eraState.exportProgress = 0;
      eraState.status = "🎬 正在实时录制缓慢变迁融合视频，请保持当前标签页可见…";
      renderEraModule(host, core);

      try {
        await preloadFrameImages(core, frames);
        const canvas = host.querySelector("[data-era-canvas]") || document.createElement("canvas");
        const dims = getCanvasDimsForAspect(eraState.aspect);
        canvas.width = dims.w;
        canvas.height = dims.h;
        const ctx = canvas.getContext("2d");
        const durationMs = Math.max(2500, Math.round((frames.length - 1) * eraState.secPerEra * 1000));

        const recorded = await core.recordCanvasAnimation({
          canvas,
          durationMs,
          fps: 30,
          drawFrame: p => {
            eraState.progress = p;
            drawEraCinemaFrame(ctx, canvas.width, canvas.height, frames, p, {
              showCaptions: eraState.showCaptions,
              transitionStyle: eraState.transitionStyle
            });
          },
          onProgress: p => {
            eraState.exportProgress = p;
            const pctEl = host.querySelector("[data-era-export-pct]");
            const fillEl = host.querySelector("[data-era-export-fill]");
            if (pctEl) pctEl.textContent = `${Math.round(p * 100)}%`;
            if (fillEl) fillEl.style.width = `${Math.round(p * 100)}%`;
          }
        });

        if (eraState.lastVideoUrl) {
          try { URL.revokeObjectURL(eraState.lastVideoUrl); } catch {}
        }
        eraState.lastVideoUrl = recorded.url;
        eraState.lastVideoExt = recorded.ext || "mp4";
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const fname = `${core.sanitizeName(eraState.themeTitle, "年代变迁融合视频")}-${stamp}.${eraState.lastVideoExt}`;
        core.triggerBlobDownload(recorded.blob, fname);
        eraState.status = `🎉 缓慢变迁融合视频导出成功（${(durationMs / 1000).toFixed(1)}s · .${eraState.lastVideoExt}），已自动开始下载！`;
      } catch (err) {
        eraState.status = "视频导出失败：" + (err?.message || "当前浏览器暂不支持录制，请使用新版 Chrome / Edge");
      } finally {
        eraState.exporting = false;
        eraState.exportProgress = 0;
        if (eraHost === host) renderEraModule(host, core);
      }
    });
  }

  const eraModule = {
    id: "era-morph",
    priority: "top",
    category: "magic",
    badge: "年代变迁",
    title: "年代变迁 · 跨越世纪融合视频",
    desc: "上传/拖入或现场 AI 生成一张基准图，一键连出多年代特色大片，并合成缓慢变迁电影级融合视频",
    init(core) {
      eraCore = core;
      ensureModuleStyles();
    },
    render(host, core) {
      renderEraModule(host, core);
    },
    unmount() {
      eraState.playing = false;
      stopEraPlayback();
      eraHost = null;
    },
    collectImages() {
      const list = [];
      eraState.eras.forEach((era, idx) => {
        const res = eraState.results[era.id];
        if (res?.status === "succeeded" && res.url) {
          list.push({
            url: res.url,
            name: `年代变迁/${String(idx + 1).padStart(2, "0")}-${eraCore ? eraCore.sanitizeName(era.year + "-" + era.label, era.id) : era.id}`
          });
        }
      });
      return list;
    },
    clearOutputs() {
      eraState.results = {};
      eraState.status = "";
      eraState.playing = false;
      eraState.progress = 0;
      stopEraPlayback();
    },
    getPersistData() {
      const savedResults = {};
      for (const [k, v] of Object.entries(eraState.results || {})) {
        if (v && v.status === "succeeded" && isPersistableUrl(v.url)) {
          savedResults[k] = {status: "succeeded", url: v.url, assetId: v.assetId || ""};
        }
      }
      return {
        baseUrl: isPersistableUrl(eraState.baseUrl) ? eraState.baseUrl : "",
        baseName: eraState.baseName,
        baseAssetId: eraState.baseAssetId,
        presetId: eraState.presetId,
        themeTitle: eraState.themeTitle,
        eras: eraState.eras,
        results: savedResults,
        aspect: eraState.aspect,
        secPerEra: eraState.secPerEra,
        includeBase: eraState.includeBase,
        showCaptions: eraState.showCaptions
      };
    },
    hydratePersistData(data) {
      if (!data || typeof data !== "object") return;
      if (isPersistableUrl(data.baseUrl)) {
        eraState.baseUrl = data.baseUrl;
        eraState.baseName = data.baseName || "已保存基准图";
        eraState.baseAssetId = data.baseAssetId || "";
      }
      if (data.presetId) eraState.presetId = data.presetId;
      if (data.themeTitle) eraState.themeTitle = data.themeTitle;
      if (Array.isArray(data.eras) && data.eras.length >= 2) {
        eraState.eras = data.eras.map((e, i) => ({
          id: e.id || makeId(`era-${i}`),
          enabled: e.enabled !== false,
          year: String(e.year || ""),
          label: String(e.label || ""),
          visualDetails: String(e.visualDetails || ""),
          filmStyle: String(e.filmStyle || "")
        }));
      }
      if (data.results && typeof data.results === "object") {
        eraState.results = data.results;
      }
      if (["1:1", "16:9", "9:16"].includes(data.aspect)) eraState.aspect = data.aspect;
      if (Number(data.secPerEra) > 0) eraState.secPerEra = Number(data.secPerEra);
      if (typeof data.includeBase === "boolean") eraState.includeBase = data.includeBase;
      if (typeof data.showCaptions === "boolean") eraState.showCaptions = data.showCaptions;
    }
  };

  window.CreativeLabs.registerModule(eraModule);

  /* ========================================================================
     模块 2：城市微缩气候球 & 24h 时光机 (city-diorama)
     全国 34 省级行政区 → 市/州 → 区/县/景区 三级联动 + 精选地道地标库
     ======================================================================== */
  const CHINA_REGIONS = [
    {
      name: "上海市",
      cities: [
        {
          name: "上海市",
          landmarks: "陆家嘴三件套东方明珠、外滩万国建筑群、黄浦江游船与豫园飞檐",
          districts: [
            {name: "浦东新区", landmarks: "东方明珠塔、上海中心大厦、金茂大厦与陆家嘴环形天桥"},
            {name: "黄浦区", landmarks: "外滩万国建筑群、南京路步行街、豫园九曲桥与外白渡桥"},
            {name: "静安区", landmarks: "静安寺金顶飞檐、张园石库门与南京西路摩登商圈"},
            {name: "徐汇区", landmarks: "武康大楼、徐家汇书院教堂与梧桐掩映法式老洋房"},
            {name: "青浦区", landmarks: "朱家角古镇放生桥、摇橹乌篷船与江南水乡粉墙黛瓦"},
            {name: "崇明区", landmarks: "东滩湿地芦苇栈道、生态风车与长江入海口田园风光"}
          ]
        }
      ]
    },
    {
      name: "北京市",
      cities: [
        {
          name: "北京市",
          landmarks: "故宫太和殿、天坛祈年殿、国贸 CBD 中国尊与古松红墙",
          districts: [
            {name: "东城区", landmarks: "故宫太和殿、天坛祈年殿、景山万春亭与红墙金瓦胡同"},
            {name: "西城区", landmarks: "什刹海银锭桥、鼓楼钟楼、北海白塔与京韵四合院"},
            {name: "朝阳区", landmarks: "国贸 CBD 中国尊、中央电视台总部大楼、鸟巢与水立方"},
            {name: "海淀区", landmarks: "颐和园佛香阁与十七孔桥、昆明湖画舫与香山红叶"},
            {name: "延庆区", landmarks: "八达岭长城烽火台、蜿蜒山脊与世园会中国馆"},
            {name: "怀柔区", landmarks: "慕田峪长城、雁栖湖日出东方酒店与燕山叠翠"}
          ]
        }
      ]
    },
    {
      name: "天津市",
      cities: [
        {
          name: "天津市",
          landmarks: "天津之眼摩天轮、五大道小洋楼、海河解放桥与古文化街",
          districts: [
            {name: "和平区", landmarks: "五大道欧式小洋楼、瓷房子、世纪钟广场与海河夜景"},
            {name: "南开区", landmarks: "古文化街牌楼、鼓楼青砖街区与水上公园湖亭"},
            {name: "河北区", landmarks: "天津之眼永乐桥摩天轮、意式风情区钟楼与海河游船"},
            {name: "滨海新区", landmarks: "滨海图书馆白色书山中庭、航母主题公园与现代海港"},
            {name: "蓟州区", landmarks: "盘山奇松古刹、独乐寺千年观音阁与黄崖关长城"}
          ]
        }
      ]
    },
    {
      name: "重庆市",
      cities: [
        {
          name: "重庆市",
          landmarks: "洪崖洞层叠吊脚楼、千厮门大桥、李子坝穿楼轻轨与来福士双江交汇",
          districts: [
            {name: "渝中区", landmarks: "洪崖洞层叠吊脚楼、来福士帆船大厦、解放碑与李子坝穿楼轻轨"},
            {name: "南岸区", landmarks: "南滨路江景、长江索道过江缆车、东水门大桥与龙门浩老街"},
            {name: "江北区", landmarks: "重庆大剧院晶体建筑、江北嘴 CBD 与千厮门大桥江面"},
            {name: "沙坪坝区", landmarks: "磁器口古镇青石梯巷、红灯笼茶馆与嘉陵江岸"},
            {name: "武隆区", landmarks: "天生三桥喀斯特巨型石拱桥、天福官驿古栈道与仙女山草原"}
          ]
        }
      ]
    },
    {
      name: "广东省",
      cities: [
        {
          name: "广州市",
          landmarks: "广州塔小蛮腰、珠江新城双子塔、陈家祠岭南灰塑与珠江画舫",
          districts: [
            {name: "天河区", landmarks: "珠江新城东西塔、花城广场、海心沙亚运公园与现代天际线"},
            {name: "海珠区", landmarks: "广州塔小蛮腰、猎德大桥、海珠有轨电车与琶洲展馆"},
            {name: "越秀区", landmarks: "镇海楼五羊雕塑、北京路骑楼街与圣心大教堂双尖塔"},
            {name: "荔湾区", landmarks: "永庆坊西关骑楼、满洲窗与陈家祠精雕岭南建筑"}
          ]
        },
        {
          name: "深圳市",
          landmarks: "平安金融中心、深圳湾春笋大厦、市民中心大鹏展翅与海上世界",
          districts: [
            {name: "南山区", landmarks: "深圳湾春笋大厦、人才公园海滨栈道与前海摩天轮"},
            {name: "福田区", landmarks: "平安金融中心云际大楼、市民中心与莲花山城市绿谷"},
            {name: "盐田区", landmarks: "大梅沙海滨栈道、盐田灯塔图书馆与蔚蓝山海港湾"}
          ]
        },
        {
          name: "珠海市",
          landmarks: "日月贝珠海大剧院、港珠澳大桥海天巨龙、情侣路渔女雕像",
          districts: [
            {name: "香洲区", landmarks: "日月贝海岛大剧院、珠海渔女与港珠澳大桥人工岛"},
            {name: "横琴粤澳深度合作区", landmarks: "长隆海洋王国巨鲸雕像与横琴金融岛天际线"}
          ]
        },
        {
          name: "潮州市",
          landmarks: "广济桥梭船古桥、牌坊街岭南骑楼与韩文公祠红墙",
          districts: [
            {name: "湘桥区", landmarks: "广济桥二十四楼台与十八梭船、广济门城楼与牌坊街"}
          ]
        }
      ]
    },
    {
      name: "浙江省",
      cities: [
        {
          name: "杭州市",
          landmarks: "西湖断桥残雪、雷峰塔、三潭印月石塔、苏堤春柳与湖面画舫",
          districts: [
            {name: "西湖区", landmarks: "西湖雷峰塔、断桥残雪、三潭印月与苏堤垂柳画舫"},
            {name: "上城区", landmarks: "钱江新城日月同辉大金球、河坊街南宋御街与城隍阁"},
            {name: "滨江区", landmarks: "杭州奥体中心大莲花体育场与钱塘江两岸流光大桥"},
            {name: "余杭区", landmarks: "良渚古城遗址水乡、径山禅寺竹林与未来科技城"}
          ]
        },
        {
          name: "宁波市",
          landmarks: "老外滩三江口、天一阁藏书楼、东钱湖山水与舟山跨海大桥",
          districts: [
            {name: "海曙区", landmarks: "天一阁古园林藏书楼、鼓楼城门与月湖烟柳"},
            {name: "鄞州区", landmarks: "宁波博物馆瓦爿墙、东钱湖小普陀堤岸与南部商务区"}
          ]
        },
        {
          name: "嘉兴市",
          landmarks: "乌镇西栅水乡白墙黛瓦、南湖红船与西塘烟雨长廊",
          districts: [
            {name: "桐乡市（乌镇）", landmarks: "乌镇西栅临水木阁楼、石拱桥倒影、乌篷船与水乡暖灯"},
            {name: "嘉善县（西塘）", landmarks: "西塘古镇烟雨长廊、红灯笼河埠头与江南石桥"}
          ]
        },
        {
          name: "舟山市",
          landmarks: "普陀山南海观音金像、东极岛红白灯塔与碧海渔船",
          districts: [
            {name: "普陀区", landmarks: "普陀山南海观音金像、普济禅寺与金色沙滩海浪"}
          ]
        }
      ]
    },
    {
      name: "江苏省",
      cities: [
        {
          name: "苏州市",
          landmarks: "东方之门金鸡湖、拙政园江南园林、虎丘斜塔与平江路小桥流水",
          districts: [
            {name: "姑苏区", landmarks: "拙政园飞檐水榭、平江路小桥流水、虎丘塔与寒山寺"},
            {name: "工业园区", landmarks: "东方之门大秋裤、金鸡湖摩天轮、苏州中心与现代水岸"},
            {name: "昆山市（周庄）", landmarks: "周庄古镇双桥、沈厅青瓦与摇橹船穿行水巷"}
          ]
        },
        {
          name: "南京市",
          landmarks: "夫子庙秦淮河画舫、中山陵博爱坊、明孝陵石象路与紫峰大厦",
          districts: [
            {name: "秦淮区", landmarks: "夫子庙大成殿、秦淮河灯影画舫、老门东青砖马头墙"},
            {name: "玄武区", landmarks: "紫金山中山陵、明孝陵梧桐大道、玄武湖与明城墙"},
            {name: "鼓楼区", landmarks: "紫峰大厦、阅江楼飞檐与长江大桥双桥头堡"}
          ]
        },
        {
          name: "扬州市",
          landmarks: "瘦西湖五亭桥、白塔垂柳、个园竹林与大运河古塔",
          districts: [
            {name: "邗江区", landmarks: "瘦西湖五亭桥与二十四桥、白塔绿柳与摇橹画舫"},
            {name: "广陵区", landmarks: "东关街古巷、个园叠石与大运河文峰塔"}
          ]
        },
        {
          name: "无锡市",
          landmarks: "太湖鼋头渚樱花、灵山大佛、拈花湾禅意古镇与蠡湖摩天轮",
          districts: [
            {name: "滨湖区", landmarks: "太湖鼋头渚长春桥樱花、灵山胜境与拈花湾唐风木塔"}
          ]
        }
      ]
    },
    {
      name: "四川省",
      cities: [
        {
          name: "成都市",
          landmarks: "太古里大慈寺、安顺廊桥、天府双塔、青瓦竹林茶馆与可爱大熊猫",
          districts: [
            {name: "锦江区", landmarks: "春熙路爬墙大熊猫、太古里古今交融青瓦屋顶与安顺廊桥"},
            {name: "武侯区", landmarks: "武侯祠红墙竹影、锦里古街红灯笼与望江楼公园"},
            {name: "成华区", landmarks: "大熊猫繁育研究基地竹林滚滚、东郊记忆工业红砖"},
            {name: "都江堰市", landmarks: "都江堰千年水利宝瓶口、南桥蓝眼泪夜色与青城山古观"}
          ]
        },
        {
          name: "阿坝藏族羌族自治州",
          landmarks: "九寨沟五花海钙华彩池、珍珠滩瀑布、藏寨经幡与雪山杉林",
          districts: [
            {name: "九寨沟县", landmarks: "九寨沟翠蓝五花海、诺日朗瀑布、木栈道与皑皑雪峰"},
            {name: "小金县（四姑娘山）", landmarks: "四姑娘山幺妹峰雪顶、双桥沟红杉林与高山草甸溪流"}
          ]
        },
        {
          name: "乐山市",
          landmarks: "乐山大佛三江合流绝壁巨像、峨眉山金顶十方普贤与云海日出",
          districts: [
            {name: "市中区（乐山大佛）", landmarks: "凌云山绝壁乐山大佛坐像、岷江青衣江游船与红砂岩栈道"},
            {name: "峨眉山市", landmarks: "峨眉山金顶鎏金铜殿、十方普贤金像与翻涌云海"}
          ]
        }
      ]
    },
    {
      name: "陕西省",
      cities: [
        {
          name: "西安市",
          landmarks: "大雁塔、西安钟楼鼓楼、明城墙永宁门、大唐不夜城盛唐华灯",
          districts: [
            {name: "雁塔区", landmarks: "大雁塔七层古塔、大唐不夜城盛唐华灯与大唐芙蓉园紫云楼"},
            {name: "碑林区", landmarks: "西安钟楼金顶飞檐、永宁门古城墙与书院门青石街"},
            {name: "临潼区", landmarks: "秦始皇兵马俑军阵微缩、华清宫唐风园林与骊山晚照"}
          ]
        },
        {
          name: "渭南市",
          landmarks: "西岳华山奇险花岗岩绝壁、长空栈道、南峰奇松与云海日出",
          districts: [
            {name: "华阴市（华山）", landmarks: "华山奇险绝壁险峰、盘山石阶索道、金锁关与苍松云海"}
          ]
        },
        {
          name: "延安市",
          landmarks: "宝塔山九级砖塔、延河大桥、黄土高原窑洞与壶口瀑布奔腾金涛",
          districts: [
            {name: "宝塔区", landmarks: "宝塔山古塔、延河石桥与层叠黄土高原窑洞群"}
          ]
        }
      ]
    },
    {
      name: "云南省",
      cities: [
        {
          name: "丽江市",
          landmarks: "丽江古城四方街青瓦流水、大水车与远景玉龙雪山蓝月谷",
          districts: [
            {name: "古城区", landmarks: "丽江古城层叠青瓦木楼、大水车、小桥流水与玉龙雪山主峰"},
            {name: "玉龙纳西族自治县", landmarks: "玉龙雪山冰川索道、翡翠色蓝月谷阶梯池与牦牛草甸"}
          ]
        },
        {
          name: "大理白族自治州",
          landmarks: "崇圣寺三塔、洱海生态廊道帆船、大理古城五华楼与苍山十九峰",
          districts: [
            {name: "大理市", landmarks: "崇圣寺三塔倒影、苍山雪顶、洱海 S 弯白族民居与双廊水阁"}
          ]
        },
        {
          name: "昆明市",
          landmarks: "滇池红嘴鸥海埂大坝、金马碧鸡坊牌楼、西山龙门与石林奇峰",
          districts: [
            {name: "西山区", landmarks: "滇池海埂大坝白色红嘴鸥群、西山睡美人与龙门悬阁"},
            {name: "石林彝族自治县", landmarks: "石林喀斯特剑状石峰林海与阿诗玛奇石"}
          ]
        },
        {
          name: "迪庆藏族自治州",
          landmarks: "香格里拉松赞林寺金顶、独克宗古城巨型转经筒与梅里雪山日照金山",
          districts: [
            {name: "香格里拉市", landmarks: "噶丹松赞林寺金顶藏殿、普达措高山湖泊与彩色经幡"}
          ]
        }
      ]
    },
    {
      name: "湖北省",
      cities: [
        {
          name: "武汉市",
          landmarks: "黄鹤楼重檐黄瓦、武汉长江大桥双层公铁桥、东湖樱园与江汉关钟楼",
          districts: [
            {name: "武昌区", landmarks: "黄鹤楼蛇山飞檐、武汉长江大桥与东湖樱花亭台"},
            {name: "江岸区", landmarks: "江汉关复古钟楼、汉口江滩灯塔与知音号复古江轮"},
            {name: "光谷东湖高新区", landmarks: "光谷马蹄莲大厦、空轨光子号倒挂列车与科技霓虹"}
          ]
        },
        {
          name: "宜昌市",
          landmarks: "三峡大坝宏伟泄洪闸、西陵峡绝壁江舟与三峡人家吊脚楼",
          districts: [
            {name: "夷陵区", landmarks: "三峡大坝宏伟坝体、五级船闸与长江三峡碧水青山"}
          ]
        },
        {
          name: "十堰市",
          landmarks: "武当山金顶紫金城、南岩悬崖龙头香与云海仙山道观",
          districts: [
            {name: "丹江口市（武当山）", landmarks: "武当山天柱峰鎏金铜殿、红墙绿瓦宫观与缭绕云雾"}
          ]
        }
      ]
    },
    {
      name: "湖南省",
      cities: [
        {
          name: "长沙市",
          landmarks: "橘子洲头雕塑、岳麓山爱晚亭、杜甫江阁、IFS 国金中心与湘江夜景",
          districts: [
            {name: "岳麓区", landmarks: "橘子洲头江心绿洲、岳麓书院与红枫环绕的爱晚亭"},
            {name: "天心区", landmarks: "杜甫江阁湘江暖灯、五一广场国金中心与坡子街烟火牌楼"}
          ]
        },
        {
          name: "张家界市",
          landmarks: "武陵源乾坤柱阿凡达石英砂岩峰林、天门洞通天大道与百龙天梯",
          districts: [
            {name: "武陵源区", landmarks: "张家界三千奇峰石英石柱、百龙天梯与云海悬崖奇松"},
            {name: "永定区（天门山）", landmarks: "天门山巨型穿山天门洞、九十九道弯盘山路与高空索道"}
          ]
        },
        {
          name: "湘西土家族苗族自治州",
          landmarks: "凤凰古城沱江吊脚楼、虹桥风雨楼、跳岩与芙蓉镇瀑布古寨",
          districts: [
            {name: "凤凰县", landmarks: "凤凰古城沱江两岸木质吊脚楼、虹桥古楼、乌篷船与倒影灯火"}
          ]
        }
      ]
    },
    {
      name: "福建省",
      cities: [
        {
          name: "厦门市",
          landmarks: "鼓浪屿八卦楼红顶洋房、日光岩、演武大桥双子塔与碧海白帆",
          districts: [
            {name: "思明区", landmarks: "鼓浪屿红瓦洋楼与八卦楼、世茂双子塔、环岛路椰林白沙滩"},
            {name: "集美区", landmarks: "集美学村嘉庚风格燕尾脊红楼与跨海海上地铁列车"}
          ]
        },
        {
          name: "福州市",
          landmarks: "三坊七巷马鞍墙古厝、烟台山老洋房、闽江海峡文化中心与鼓山",
          districts: [
            {name: "鼓楼区", landmarks: "三坊七巷白墙黛瓦马鞍墙、爱心古榕树与镇海楼"}
          ]
        },
        {
          name: "泉州市",
          landmarks: "开元寺东西石塔、洛阳桥、清净寺与刺桐红砖燕尾脊古厝",
          districts: [
            {name: "鲤城区", landmarks: "开元寺千年东西双石塔、西街钟楼与闽南红砖燕尾脊"}
          ]
        },
        {
          name: "漳州市",
          landmarks: "南靖田螺坑四菜一汤圆形福建土楼、梯田茶园与云水谣古榕",
          districts: [
            {name: "南靖县（福建土楼）", landmarks: "田螺坑四菜一汤环形客家土楼群、云水谣溪边大水车与青山"}
          ]
        }
      ]
    },
    {
      name: "山东省",
      cities: [
        {
          name: "青岛市",
          landmarks: "栈桥回澜阁、五四广场五月的风红雕、八大关红瓦绿树碧海蓝天",
          districts: [
            {name: "市南区", landmarks: "青岛栈桥回澜阁、五四广场红色风雕、圣弥厄尔教堂与奥帆中心"},
            {name: "崂山区", landmarks: "崂山海上第一名山花岗岩巨石、太清宫与山海盘山公路"}
          ]
        },
        {
          name: "济南市",
          landmarks: "趵突泉三股涌泉、大明湖超然楼亮灯、千佛山与曲水亭青石泉巷",
          districts: [
            {name: "历下区", landmarks: "大明湖超然楼璀璨金灯、趵突泉观澜亭与垂柳清泉"}
          ]
        },
        {
          name: "泰安市",
          landmarks: "五岳独尊泰山南天门、十八盘天梯、玉皇顶日出云海与岱庙红墙",
          districts: [
            {name: "泰山区（泰山）", landmarks: "泰山南天门巍峨城楼、陡峭十八盘石阶与云海旭日"}
          ]
        },
        {
          name: "烟台市",
          landmarks: "蓬莱阁海市蜃楼悬崖古建、长岛海鸥灯塔与养马岛果冻海",
          districts: [
            {name: "蓬莱区", landmarks: "丹崖山巅蓬莱阁飞檐古楼、黄渤海分界线与碧海帆影"}
          ]
        }
      ]
    },
    {
      name: "河南省",
      cities: [
        {
          name: "洛阳市",
          landmarks: "龙门石窟卢舍那大佛、应天门盛唐阙楼、老君山金顶雪殿与牡丹园",
          districts: [
            {name: "洛龙区", landmarks: "龙门石窟伊水两岸千佛崖龛与卢舍那大佛、应天门阙楼"},
            {name: "老城区", landmarks: "洛邑古城文峰塔、丽景门城楼与盛唐灯笼古街"},
            {name: "栾川县（老君山）", landmarks: "老君山十里画屏绝壁金顶道观群、瑞雪云海与金色灯光"}
          ]
        },
        {
          name: "郑州市",
          landmarks: "郑东新区大玉米千玺广场、二七纪念塔、嵩山少林寺塔林",
          districts: [
            {name: "金水区", landmarks: "郑东新区如意湖畔千玺广场大玉米塔与河南艺术中心金蛋"},
            {name: "登封市（少林寺）", landmarks: "嵩山少林寺红墙古刹、千年砖石塔林与峻极峰"}
          ]
        },
        {
          name: "开封市",
          landmarks: "清明上河园虹桥汴河画舫、铁塔琉璃古塔与大相国寺",
          districts: [
            {name: "龙亭区", landmarks: "清明上河园北宋虹桥、汴河彩船、龙亭大殿与千盏宫灯"}
          ]
        }
      ]
    },
    {
      name: "河北省",
      cities: [
        {
          name: "承德市",
          landmarks: "承德避暑山庄烟雨楼、外八庙小布达拉宫红台与金山岭长城",
          districts: [
            {name: "双桥区", landmarks: "承德避暑山庄湖岛亭台、普陀宗乘之庙红白藏式大殿与磬锤峰"}
          ]
        },
        {
          name: "秦皇岛市",
          landmarks: "山海关天下第一关城楼、老龙头入海长城与阿那亚白色海边礼堂",
          districts: [
            {name: "山海关区", landmarks: "天下第一关箭楼、老龙头巨龙入海长城与渤海波涛"},
            {name: "北戴河新区（阿那亚）", landmarks: "阿那亚金色沙滩白色孤独图书馆与极简尖顶海边礼堂"}
          ]
        },
        {
          name: "石家庄市",
          landmarks: "正定古城四塔凌空、隆兴寺古建、赵州桥单孔石拱与苍岩山悬桥楼",
          districts: [
            {name: "正定县", landmarks: "正定古城南城门、广惠寺华塔、开元寺须弥塔与古街夜色"}
          ]
        }
      ]
    },
    {
      name: "辽宁省",
      cities: [
        {
          name: "大连市",
          landmarks: "星海广场跨海大桥、东方水城威尼斯运河、渔人码头欧式红屋与有轨电车",
          districts: [
            {name: "沙河口区", landmarks: "星海湾跨海双层大桥、星海广场城堡酒店与海鸥碧海"},
            {name: "中山区", landmarks: "老式复古有轨电车、渔人码头欧式灯塔与海港游艇"}
          ]
        },
        {
          name: "沈阳市",
          landmarks: "沈阳故宫大政殿八角重檐、张学良旧居青砖洋楼与彩电塔浑河夜景",
          districts: [
            {name: "沈河区", landmarks: "沈阳故宫大政殿金顶红墙、中街牌楼与彩电塔"}
          ]
        },
        {
          name: "丹东市",
          landmarks: "鸭绿江断桥铁骨、虎山长城起点与秋季金黄百年银杏大道",
          districts: [
            {name: "振兴区", landmarks: "鸭绿江断桥钢架、江畔游船与金黄满城银杏树"}
          ]
        }
      ]
    },
    {
      name: "吉林省",
      cities: [
        {
          name: "延边朝鲜族自治州",
          landmarks: "长白山天池湛蓝火山口湖、长白瀑布、延吉双语霓虹弹幕墙",
          districts: [
            {name: "长白山保护开发区", landmarks: "长白山十六峰环抱湛蓝天池、飞泻长白瀑布与白桦雪林"},
            {name: "延吉市", landmarks: "延吉网红双语霓虹弹幕墙、朝鲜族青瓦民俗园与布尔哈通河"}
          ]
        },
        {
          name: "长春市",
          landmarks: "净月潭林海雪原、54 路复古木质有轨电车与伪满皇宫建筑群",
          districts: [
            {name: "南关区", landmarks: "54 路林荫轨道复古有轨电车、南湖公园与冰雪雕塑"}
          ]
        },
        {
          name: "吉林市",
          landmarks: "雾凇岛松花江晶莹玉树琼枝、北山古庙与临江天主教堂",
          districts: [
            {name: "船营区", landmarks: "松花江两岸晶莹雾凇垂柳、蒸汽江雾与哥特尖顶教堂"}
          ]
        }
      ]
    },
    {
      name: "黑龙江省",
      cities: [
        {
          name: "哈尔滨市",
          landmarks: "圣索菲亚大教堂绿色洋葱头穹顶、冰雪大世界水晶冰堡与中央大街面包石",
          districts: [
            {name: "道里区", landmarks: "圣索菲亚大教堂拜占庭绿穹顶、中央大街巴洛克建筑与防洪纪念塔"},
            {name: "松北区", landmarks: "哈尔滨冰雪大世界发光水晶冰城堡、摩天轮与哈尔滨大剧院流线白雪屋顶"}
          ]
        },
        {
          name: "牡丹江市",
          landmarks: "中国雪乡厚厚奶油雪蘑菇木屋、大红灯笼与镜泊湖冰瀑",
          districts: [
            {name: "海林市（雪乡）", landmarks: "雪乡童话厚雪蘑菇木刻楞屋顶、暖红灯笼与袅袅炊烟"}
          ]
        },
        {
          name: "大兴安岭地区",
          landmarks: "漠河北极村神州北极碑、白桦林驯鹿雪橇与璀璨极光夜空",
          districts: [
            {name: "漠河市", landmarks: "北极村冰雪木屋、龙江第一湾与绚烂极光星空"}
          ]
        }
      ]
    },
    {
      name: "安徽省",
      cities: [
        {
          name: "黄山市",
          landmarks: "黄山迎客松奇峰怪石云海、宏村月沼倒影与徽派粉墙黛瓦马头墙",
          districts: [
            {name: "黄山区（黄山风景区）", landmarks: "黄山迎客松、飞来石、光明顶奇峰云海与玉屏楼"},
            {name: "黟县（宏村/西递）", landmarks: "宏村月沼半月池塘、南湖画桥与层叠徽派白墙马头墙"}
          ]
        },
        {
          name: "合肥市",
          landmarks: "天鹅湖合肥大剧院与双子塔、逍遥津古亭、巢湖中庙姥山塔",
          districts: [
            {name: "蜀山区", landmarks: "天鹅湖波浪形合肥大剧院、政务区摩天双子塔与湖滨绿廊"}
          ]
        },
        {
          name: "池州市",
          landmarks: "九华山百岁宫云端古刹、肉身宝殿红墙金瓦与莲花佛国山峰",
          districts: [
            {name: "青阳县（九华山）", landmarks: "九华山云端天台寺、大愿铜像与层峦烟霞"}
          ]
        }
      ]
    },
    {
      name: "江西省",
      cities: [
        {
          name: "南昌市",
          landmarks: "滕王阁三层明暗七层飞檐、赣江秋水广场、南昌之星摩天轮",
          districts: [
            {name: "东湖区", landmarks: "江南名楼滕王阁飞檐碧瓦、赣江落霞孤鹜与八一大桥"},
            {name: "红谷滩区", landmarks: "红谷滩双子塔、南昌之星江畔摩天轮与璀璨江景"}
          ]
        },
        {
          name: "景德镇市",
          landmarks: "御窑博物馆红砖拱窑、陶溪川工业砖塔、青花瓷雕塑与龙珠阁",
          districts: [
            {name: "珠山区", landmarks: "景德镇御窑双曲面红砖拱窑、龙珠阁与温润青花瓷艺术装置"}
          ]
        },
        {
          name: "上饶市",
          landmarks: "婺源篁岭梯田油菜花晒秋徽派古村、望仙谷悬崖仙侠吊脚楼、三清山",
          districts: [
            {name: "婺源县（篁岭）", landmarks: "婺源篁岭晒秋五彩竹匾、粉墙黛瓦徽派山村与金色梯田"},
            {name: "广信区（望仙谷）", landmarks: "望仙谷绝壁悬崖木楼、飞瀑廊桥与仙侠暖灯夜景"}
          ]
        },
        {
          name: "九江市",
          landmarks: "庐山五老峰云海瀑布、牯岭镇红顶山城别墅与鄱阳湖鞋山",
          districts: [
            {name: "庐山市", landmarks: "庐山三叠泉飞瀑、牯岭云雾红顶欧式山居与含鄱口"}
          ]
        }
      ]
    },
    {
      name: "山西省",
      cities: [
        {
          name: "大同市",
          landmarks: "云冈石窟巨型露天大佛、恒山悬空寺绝壁木阁、应县木塔与大同古城墙",
          districts: [
            {name: "云冈区", landmarks: "云冈石窟第20窟露天坐佛、砂岩崖窟与北魏飞天浮雕"},
            {name: "浑源县（悬空寺）", landmarks: "恒山翠屏峰百米绝壁悬空寺、纤细立木支撑朱红阁楼"}
          ]
        },
        {
          name: "晋中市",
          landmarks: "平遥古城日昇昌票号、明清青砖城墙市楼与王家大院城堡群",
          districts: [
            {name: "平遥县", landmarks: "平遥古城巍峨明清城墙、金井市楼琉璃顶与青石晋商老街"}
          ]
        },
        {
          name: "太原市",
          landmarks: "晋祠鱼沼飞梁与圣母殿、双塔寺凌霄双塔与汾河长桥",
          districts: [
            {name: "晋源区", landmarks: "晋祠宋代鱼沼飞梁十字古桥、难老泉与古柏殿宇"}
          ]
        },
        {
          name: "忻州市",
          landmarks: "五台山大白塔、菩萨顶鎏金殿宇与高山草甸佛国云海",
          districts: [
            {name: "五台县（五台山）", landmarks: "塔院寺巍峨大白塔、红墙黛瓦古刹群与五峰青翠"}
          ]
        }
      ]
    },
    {
      name: "贵州省",
      cities: [
        {
          name: "黔东南苗族侗族自治州",
          landmarks: "西江千户苗寨万家吊脚楼星海、肇兴侗寨五座鼓楼与风雨花桥",
          districts: [
            {name: "雷山县（千户苗寨）", landmarks: "西江千户苗寨依山叠建木质吊脚楼、层叠梯田与万家暖灯"},
            {name: "黎平县（肇兴侗寨）", landmarks: "肇兴侗寨五座飞檐鼓楼、清溪风雨桥与青瓦木寨"}
          ]
        },
        {
          name: "贵阳市",
          landmarks: "甲秀楼浮玉桥南明河夜景、白宫花果园双子塔与青岩古镇石城",
          districts: [
            {name: "南明区", landmarks: "南明河巨石之上的甲秀楼三层飞檐、浮玉桥与倒影流光"}
          ]
        },
        {
          name: "安顺市",
          landmarks: "黄果树大瀑布白练飞泻、水帘洞、陡坡塘与喀斯特绿峰",
          districts: [
            {name: "镇宁布依族苗族自治县", landmarks: "黄果树磅礴白练大瀑布、翡翠犀牛潭与彩虹水雾"}
          ]
        },
        {
          name: "铜仁市",
          landmarks: "梵净山红云金顶双峰天桥、蘑菇石奇观与苍翠云海",
          districts: [
            {name: "江口县（梵净山）", landmarks: "梵净山孤峰绝壁红云金顶、横跨裂缝的石拱天桥与蘑菇石"}
          ]
        }
      ]
    },
    {
      name: "广西壮族自治区",
      cities: [
        {
          name: "桂林市",
          landmarks: "漓江九马画山喀斯特峰林、象鼻山、阳朔竹筏渔火与龙脊梯田",
          districts: [
            {name: "阳朔县", landmarks: "漓江兴坪二十元人民币山水峰林、竹筏渔翁灯火与遇龙河"},
            {name: "象山区", landmarks: "象鼻山江畔石象饮水、日月双塔金银倒影与漓江碧水"},
            {name: "龙胜各族自治县", landmarks: "龙脊梯田层层镜面曲线、壮寨木楼与晨雾山岚"}
          ]
        },
        {
          name: "南宁市",
          landmarks: "南宁国际会展中心朱槿花穹顶、青秀山龙象塔与邕江大桥",
          districts: [
            {name: "青秀区", landmarks: "朱槿花造型国际会展中心、青秀山龙象古塔与东盟商务区"}
          ]
        },
        {
          name: "北海市",
          landmarks: "涠洲岛鳄鱼山火山海蚀崖、天主教堂珊瑚石建筑与银滩白沙",
          districts: [
            {name: "海城区（涠洲岛）", landmarks: "涠洲岛火山岩灯塔海崖、碧海珊瑚礁与银滩椰林"}
          ]
        }
      ]
    },
    {
      name: "海南省",
      cities: [
        {
          name: "三亚市",
          landmarks: "凤凰岛五座帆船地标、亚龙湾热带椰林碧海、南山海上观音与天涯海角",
          districts: [
            {name: "天涯区", landmarks: "凤凰岛流线型帆船大厦、三亚湾椰梦长廊日落与南山海上观音"},
            {name: "海棠区", landmarks: "亚特兰蒂斯梦幻海滨高塔、蜈支洲岛玻璃海与白沙滩"}
          ]
        },
        {
          name: "海口市",
          landmarks: "骑楼老街南洋雕花廊柱、云洞图书馆白色曲面海湾与世纪大桥",
          districts: [
            {name: "龙华区", landmarks: "海口百年骑楼老街、云洞图书馆落日海湾与世纪斜拉桥"}
          ]
        },
        {
          name: "文昌市",
          landmarks: "文昌航天发射场宏伟火箭塔架、铜鼓岭椰林海岸与石头公园",
          districts: [
            {name: "龙楼镇", landmarks: "文昌滨海航天火箭发射塔架、白色运载火箭与椰林碧海"}
          ]
        }
      ]
    },
    {
      name: "甘肃省",
      cities: [
        {
          name: "酒泉市",
          landmarks: "敦煌鸣沙山月牙泉、莫高窟九层楼红岩飞檐、大漠金沙与驼队剪影",
          districts: [
            {name: "敦煌市", landmarks: "鸣沙山金色沙丘环抱碧绿月牙泉、莫高窟九层楼飞檐与丝路驼队"}
          ]
        },
        {
          name: "张掖市",
          landmarks: "七彩丹霞赤橙黄绿彩丘山脉、热气球点缀与马蹄寺石窟",
          districts: [
            {name: "临泽县（七彩丹霞）", landmarks: "张掖七彩丹霞彩绘波浪山峦、观景栈道与绚丽大漠晚霞"}
          ]
        },
        {
          name: "兰州市",
          landmarks: "中山桥百年黄河铁桥、白塔山古塔、黄河羊皮筏与水车博览园",
          districts: [
            {name: "城关区", landmarks: "黄河第一桥中山铁桥、白塔山阶梯古塔与黄河大水车"}
          ]
        },
        {
          name: "甘南藏族自治州",
          landmarks: "扎尕那石城云雾藏寨、拉卜楞寺金顶长廊与桑科草原",
          districts: [
            {name: "迭部县（扎尕那）", landmarks: "扎尕那巍峨石灰岩石峰、云雾梯田藏式踏板木屋与金色青稞"}
          ]
        }
      ]
    },
    {
      name: "青海省",
      cities: [
        {
          name: "海西蒙古族藏族自治州",
          landmarks: "茶卡盐湖天空之镜小火车、翡翠湖盐池与水上雅丹魔鬼城",
          districts: [
            {name: "乌兰县（茶卡盐湖）", landmarks: "茶卡盐湖纯净天空之镜倒影、铁轨复古小火车与雪山盐雕"},
            {name: "大柴旦（翡翠湖）", landmarks: "碧绿琥珀多色翡翠盐湖格子与皑皑柴达木雪峰"}
          ]
        },
        {
          name: "海南藏族自治州",
          landmarks: "青海湖蔚蓝高原圣湖、金黄万亩油菜花海、经幡与雪山牦牛",
          districts: [
            {name: "共和县（青海湖）", landmarks: "湛蓝无垠的青海湖水岸、金色油菜花田、彩色经幡与远景雪山"}
          ]
        },
        {
          name: "西宁市",
          landmarks: "塔尔寺八宝如意白塔与金顶大殿、东关清真大寺与湟水绿岸",
          districts: [
            {name: "湟中区（塔尔寺）", landmarks: "塔尔寺八座洁白如意塔、鎏金屋顶藏式佛殿与转经长廊"}
          ]
        }
      ]
    },
    {
      name: "新疆维吾尔自治区",
      cities: [
        {
          name: "伊犁哈萨克自治州",
          landmarks: "赛里木湖蓝冰雪山、那拉提空中草原毡房骏马与喀赞其蓝色童话街巷",
          districts: [
            {name: "新源县（那拉提）", landmarks: "那拉提立体空中草原、雪岭云杉、白色哈萨克毡房与雪峰"},
            {name: "伊宁市", landmarks: "喀赞其湛蓝雕花木门庭院、六星街彩色屋顶与花马车"}
          ]
        },
        {
          name: "阿勒泰地区",
          landmarks: "喀纳斯翡翠弯道湖泊、禾木村尖顶木屋晨雾白桦林与雪峰",
          districts: [
            {name: "布尔津县（喀纳斯/禾木）", landmarks: "禾木村金色白桦林木屋炊烟、喀纳斯月亮湾碧水与阿尔泰雪山"}
          ]
        },
        {
          name: "喀什地区",
          landmarks: "喀什古城土黄雕花高台民居、艾提尕尔清真寺与帕米尔慕士塔格雪峰",
          districts: [
            {name: "喀什市", landmarks: "喀什古城迷宫般土黄拱门茶馆、彩绘木窗与昆仑雪山远景"}
          ]
        },
        {
          name: "乌鲁木齐市",
          landmarks: "国际大巴扎高耸丝路观光塔、红山古塔与天山博格达雪峰",
          districts: [
            {name: "天山区", landmarks: "新疆国际大巴扎伊斯兰拱顶与丝路高塔、远眺天山雪峰"}
          ]
        }
      ]
    },
    {
      name: "西藏自治区",
      cities: [
        {
          name: "拉萨市",
          landmarks: "布达拉宫红白宫巍峨山巅、大昭寺金顶、八廓街转经道与雪域蓝天",
          districts: [
            {name: "城关区", landmarks: "玛布日山巅巍峨布达拉宫红白宫殿群、药王山倒影池与八廓街经幡"}
          ]
        },
        {
          name: "林芝市",
          landmarks: "南迦巴瓦雪峰羞女峰、雅鲁藏布大峡谷粉色野生桃花村与巴松措",
          districts: [
            {name: "巴宜区", landmarks: "南迦巴瓦峰日照金山、索松村漫山粉嫩高原桃花与尼洋河"}
          ]
        },
        {
          name: "日喀则市",
          landmarks: "珠穆朗玛峰世界之巅金字塔雪峰、扎什伦布寺红墙金顶与绒布寺",
          districts: [
            {name: "定日县（珠峰）", landmarks: "珠穆朗玛峰壮丽雪旗云与日照金山、经幡营地与盘山一百零八拐"}
          ]
        }
      ]
    },
    {
      name: "内蒙古自治区",
      cities: [
        {
          name: "呼伦贝尔市",
          landmarks: "莫日格勒河九曲回肠草原玉带、蒙古包群、骏马牛羊与大兴安岭白桦",
          districts: [
            {name: "陈巴尔虎旗", landmarks: "莫日格勒河天下第一曲水草原、洁白蒙古包、勒勒车与奔腾骏马"},
            {name: "满洲里市", landmarks: "满洲里巨型彩绘套娃城堡、哥特金色建筑与国门夜景"}
          ]
        },
        {
          name: "呼和浩特市",
          landmarks: "大召无量寺金顶、敕勒川草原阴山群峰与昭君博物院",
          districts: [
            {name: "玉泉区", landmarks: "大召寺鎏金藏汉屋顶、塞上老街青砖牌坊与远景阴山"}
          ]
        },
        {
          name: "阿拉善盟",
          landmarks: "额济纳旗千年金色胡杨林、巴丹吉林高大沙峰与沙漠海子",
          districts: [
            {name: "额济纳旗", landmarks: "额济纳旗倒影金黄胡杨林、大漠驼铃与弱水河畔"}
          ]
        }
      ]
    },
    {
      name: "宁夏回族自治区",
      cities: [
        {
          name: "中卫市",
          landmarks: "沙坡头黄河大转弯大漠孤烟、沙漠星星酒店与66号公路戈壁",
          districts: [
            {name: "沙坡头区", landmarks: "腾格里沙漠金黄沙丘与黄河S弯交汇、白色几何沙漠星星酒店与驼队"}
          ]
        },
        {
          name: "银川市",
          landmarks: "镇北堡西部影城大漠古堡、西夏王陵金字塔夯土台与贺兰山",
          districts: [
            {name: "西夏区", landmarks: "贺兰山下神秘西夏王陵夯土金字塔、怀远鼓楼与览山罗马剧场日落"}
          ]
        }
      ]
    },
    {
      name: "香港特别行政区",
      cities: [
        {
          name: "香港",
          landmarks: "维多利亚港摩天大楼群、中银大厦几何棱面、天星小轮与太平山顶缆车",
          districts: [
            {name: "中西区", landmarks: "中银大厦、国际金融中心、太平山顶凌霄阁、双层叮叮车与维港天星小轮"},
            {name: "油尖旺区", landmarks: "尖沙咀钟楼、星光大道维港对岸天际线与旺角错落霓虹灯牌"},
            {name: "离岛区（大屿山）", landmarks: "天坛大佛青铜坐像、昂坪360高空缆车与大澳水乡棚屋"}
          ]
        }
      ]
    },
    {
      name: "澳门特别行政区",
      cities: [
        {
          name: "澳门",
          landmarks: "大三巴牌坊巴洛克石雕立面、新葡京金色莲花塔、妈阁庙与葡式碎石巷",
          districts: [
            {name: "澳门半岛", landmarks: "大三巴牌坊雕花前壁、议事亭前地葡式彩墙、新葡京金莲花塔与东望洋灯塔"},
            {name: "路氹城", landmarks: "威尼斯人运河拱桥、巴黎人铁塔与璀璨流光度假地标"}
          ]
        }
      ]
    },
    {
      name: "台湾省",
      cities: [
        {
          name: "台北市",
          landmarks: "台北 101 竹节摩天大楼、中正纪念堂蓝瓦白墙、大稻埕红砖与淡水夕阳",
          districts: [
            {name: "信义区", landmarks: "台北 101 标志性竹节塔楼、象山步道全景与都市霓虹"},
            {name: "中正区", landmarks: "蓝琉璃瓦白墙牌楼广场、红砖洋楼与复古捷运高架"},
            {name: "瑞芳区（九份山城）", landmarks: "九份山城层叠木屋阶梯、阿妹茶楼红灯笼与基隆海湾云雾"}
          ]
        },
        {
          name: "南投县",
          landmarks: "日月潭翡翠湖光山色、慈恩塔、阿里山森林小火车与樱花云海",
          districts: [
            {name: "鱼池乡（日月潭）", landmarks: "日月潭碧绿湖心拉鲁岛、文武庙飞檐、湖畔木栈道与游船"}
          ]
        },
        {
          name: "花莲县",
          landmarks: "太鲁阁大理石峡谷飞瀑、清水断崖太平洋渐变蓝海与七星潭",
          districts: [
            {name: "秀林乡（清水断崖）", landmarks: "清水断崖险峻海岸公路、太平洋双色蔚蓝浪花与太鲁阁峡谷"}
          ]
        }
      ]
    }
  ];

  // 补全全国各省市全部主要地级市/自治州/盟（含广东全部 21 地级市与佛山等核心区县地标）
  const CHINA_EXTRA_CITIES_MAP = {
    "广东省": [
      {
        name: "佛山市",
        landmarks: "佛山祖庙岭南陶塑飞檐、岭南天地镬耳屋骑楼、千灯湖城市倒影与顺德清晖园",
        districts: [
          {name: "禅城区", landmarks: "佛山祖庙万福台古建筑群、岭南天地青砖镬耳屋与南风古灶龙窑"},
          {name: "南海区", landmarks: "千灯湖璀璨水岸高楼、西樵山南海观音与魁星阁飞檐"},
          {name: "顺德区", landmarks: "清晖园岭南四大名园、华侨城欢乐海岸摩天轮与逢简水乡古桥"},
          {name: "三水区", landmarks: "三水森林公园孔圣园、北江大堤日落与昆都山三江汇流"},
          {name: "高明区", landmarks: "皂幕山翠峰云海、盈香生态花海与西江滨江新城"}
        ]
      },
      {
        name: "东莞市",
        landmarks: "松山湖华为欧洲小镇红顶尖塔、虎门大桥跨海雄姿、可园岭南园林与国贸中心",
        districts: [
          {name: "松山湖", landmarks: "松山湖欧式溪流背坡村尖顶建筑、松湖烟雨环湖栈道与科技绿谷"},
          {name: "南城街道", landmarks: "东莞民盈国贸中心双子塔、中心广场与玉兰大剧院"},
          {name: "虎门镇", landmarks: "虎门大桥跨海悬索巨桥、威远炮台与海战博物馆"},
          {name: "莞城街道", landmarks: "东莞可园岭南名园亭台水榭与西城楼骑楼老街"}
        ]
      },
      {
        name: "中山市",
        landmarks: "孙中山故居翠亨村、岐江桥畔摩天轮、深中通道海上双塔与孙文西路骑楼",
        districts: [
          {name: "石岐街道", landmarks: "孙文西路南洋骑楼步行街、岐江夜景与兴中广场摩天轮"},
          {name: "南朗街道", landmarks: "孙中山故居纪念馆、崖口稻田海岸与深中通道东岸日出"},
          {name: "东区街道", landmarks: "紫马岭公园绿谷、利和广场双塔与中山文化艺术中心"}
        ]
      },
      {
        name: "惠州市",
        landmarks: "惠州西湖泗洲塔九曲桥、双月湾双海湾奇观、罗浮山道教名峰与合江楼",
        districts: [
          {name: "惠城区", landmarks: "惠州西湖泗洲塔、苏堤九曲桥、朝京门与东江合江楼"},
          {name: "惠东县", landmarks: "双月湾半岛双湾奇观、巽寮湾洁白沙滩与海龟湾栈道"},
          {name: "博罗县", landmarks: "罗浮山飞云顶云海、冲虚古观与东江田园山水"}
        ]
      },
      {
        name: "江门市",
        landmarks: "开平碉楼中西合璧古堡群、赤坎华侨古镇骑楼、小鸟天堂古榕与启明里",
        districts: [
          {name: "开平市", landmarks: "自力村开平碉楼群、金黄稻田与赤坎华侨古镇水岸骑楼"},
          {name: "蓬江区", landmarks: "启明里百年华侨古巷、长堤历史文化街区与圭峰山"},
          {name: "新会区", landmarks: "小鸟天堂独木成林古榕水岛与梁启超故居"}
        ]
      },
      {
        name: "汕头市",
        landmarks: "小公园百载商埠放射状骑楼群、南澳岛青澳湾灯塔与礐石大桥海湾",
        districts: [
          {name: "金平区", landmarks: "汕头小公园中山纪念亭与放射状民国骑楼建筑群"},
          {name: "南澳县", landmarks: "南澳岛长山尾红色灯塔、青澳湾北回归线自然之门与跨海大桥"}
        ]
      },
      {
        name: "湛江市",
        landmarks: "金沙湾椰林海湾、海湾大桥斜拉双塔、赤坎老街骑楼与湖光岩玛珥湖",
        districts: [
          {name: "赤坎区", landmarks: "赤坎老街法式南洋骑楼与金沙湾观海长廊"},
          {name: "霞山区", landmarks: "湛江海湾大桥、观海长廊椰林与法式维多尔天主教堂"}
        ]
      },
      {
        name: "肇庆市",
        landmarks: "七星岩喀斯特仙湖峰林、鼎湖山飞瀑幽谷、宋城墙披云楼与阅江楼",
        districts: [
          {name: "端州区", landmarks: "七星岩水上喀斯特石峰、牌坊广场与千年宋城墙"},
          {name: "鼎湖区", landmarks: "鼎湖山飞水潭瀑布、庆云寺与北回归线翡翠森林"}
        ]
      },
      "清远市", "韶关市", "梅州市", "揭阳市", "茂名市", "阳江市", "河源市", "汕尾市", "云浮市"
    ],
    "浙江省": ["温州市", "绍兴市", "金华市", "台州市", "湖州市", "丽水市", "衢州市"],
    "江苏省": ["常州市", "南通市", "徐州市", "镇江市", "泰州市", "盐城市", "连云港市", "淮安市", "宿迁市"],
    "四川省": ["绵阳市", "德阳市", "宜宾市", "泸州市", "南充市", "眉山市", "达州市", "雅安市", "自贡市", "攀枝花市", "甘孜藏族自治州", "凉山彝族自治州"],
    "陕西省": ["咸阳市", "宝鸡市", "汉中市", "榆林市", "安康市", "商洛市", "铜川市"],
    "云南省": ["西双版纳傣族自治州", "曲靖市", "玉溪市", "保山市", "普洱市", "红河哈尼族彝族自治州", "昭通市", "德宏傣族景颇族自治州"],
    "湖北省": ["襄阳市", "荆州市", "黄石市", "荆门市", "孝感市", "黄冈市", "咸宁市", "随州市", "恩施土家族苗族自治州"],
    "湖南省": ["株洲市", "湘潭市", "衡阳市", "岳阳市", "常德市", "郴州市", "邵阳市", "益阳市", "永州市", "怀化市", "娄底市"],
    "福建省": ["宁德市", "莆田市", "三明市", "南平市", "龙岩市"],
    "山东省": ["威海市", "潍坊市", "临沂市", "淄博市", "济宁市", "枣庄市", "东营市", "日照市", "德州市", "聊城市", "滨州市", "菏泽市"],
    "河南省": ["安阳市", "新乡市", "许昌市", "南阳市", "商丘市", "平顶山市", "焦作市", "信阳市", "周口市", "驻马店市", "三门峡市"],
    "河北省": ["唐山市", "保定市", "廊坊市", "邯郸市", "沧州市", "张家口市", "邢台市", "衡水市"],
    "辽宁省": ["鞍山市", "锦州市", "营口市", "盘锦市", "抚顺市", "本溪市", "辽阳市", "葫芦岛市", "朝阳市"],
    "吉林省": ["四平市", "通化市", "白山市", "松原市", "白城市", "辽源市"],
    "黑龙江省": ["齐齐哈尔市", "大庆市", "佳木斯市", "伊春市", "黑河市", "鸡西市", "绥化市"],
    "安徽省": ["芜湖市", "马鞍山市", "安庆市", "蚌埠市", "宣城市", "滁州市", "阜阳市", "六安市", "铜陵市", "亳州市"],
    "江西省": ["赣州市", "宜春市", "吉安市", "抚州市", "萍乡市", "新余市", "鹰潭市"],
    "山西省": ["运城市", "临汾市", "长治市", "阳泉市", "朔州市", "吕梁市", "晋城市"],
    "贵州省": ["遵义市", "六盘水市", "毕节市", "黔南布依族苗族自治州", "黔西南布依族苗族自治州"],
    "广西壮族自治区": ["柳州市", "玉林市", "崇左市", "防城港市", "梧州市", "钦州市", "百色市", "贺州市", "河池市"],
    "海南省": ["琼海市", "万宁市", "儋州市", "陵水黎族自治县", "保亭黎族苗族自治县"],
    "甘肃省": ["天水市", "嘉峪关市", "平凉市", "庆阳市", "武威市", "陇南市", "白银市"],
    "青海省": ["海东市", "海北藏族自治州", "玉树藏族自治州", "果洛藏族自治州"],
    "新疆维吾尔自治区": ["吐鲁番市", "哈密市", "昌吉回族自治州", "巴音郭楞蒙古自治州", "阿克苏地区", "克拉玛依市", "和田地区", "博尔塔拉蒙古自治州"],
    "西藏自治区": ["昌都市", "山南市", "那曲市", "阿里地区"],
    "内蒙古自治区": ["包头市", "鄂尔多斯市", "赤峰市", "通辽市", "乌海市", "锡林郭勒盟", "巴彦淖尔市", "乌兰察布市"],
    "宁夏回族自治区": ["吴忠市", "固原市", "石嘴山市"],
    "台湾省": ["新北市", "台中市", "高雄市", "台南市", "桃园市", "新竹市", "屏东县", "宜兰县"]
  };

  Object.entries(CHINA_EXTRA_CITIES_MAP).forEach(([provName, extraList]) => {
    const prov = CHINA_REGIONS.find(p => p.name === provName);
    if (!prov) return;
    extraList.forEach(item => {
      const cityName = typeof item === "string" ? item : item.name;
      if (prov.cities.some(c => c.name === cityName)) return;
      if (typeof item === "string") {
        const shortName = cityName.replace(/(市|地区|盟|自治州|林区)$/, "");
        prov.cities.push({
          name: cityName,
          landmarks: `${shortName}核心标志性建筑群、历史文化古街、滨水风光与城市天际线`,
          districts: [
            {name: "主城区", landmarks: `${shortName}主城区地标建筑、人文古迹与特色街景`},
            {name: "风景区", landmarks: `${shortName}代表性自然山水景区与城市公园风貌`}
          ]
        });
      } else {
        prov.cities.push(item);
      }
    });
  });

  const INTL_CITIES = [
    {name: "东京", query: "Tokyo", country: "日本", temp: 14, weather: "sakura", landmarks: "东京塔红白铁塔、浅草寺雷门红灯笼、涩谷十字路口与远景富士山雪顶"},
    {name: "京都", query: "Kyoto", country: "日本", temp: 13, weather: "sakura", landmarks: "伏见稻荷千本鸟居、清水寺悬空木舞台、法观寺五重塔与祇园町屋"},
    {name: "巴黎", query: "Paris", country: "法国", temp: 12, weather: "sunny", landmarks: "埃菲尔铁塔、凯旋门、卢浮宫玻璃金字塔、塞纳河石桥与法式奥斯曼街区"},
    {name: "伦敦", query: "London", country: "英国", temp: 10, weather: "fog", landmarks: "大本钟议会大厦、伦敦塔桥蓝色双塔、伦敦眼摩天轮、红色双层巴士与电话亭"},
    {name: "纽约", query: "New York", country: "美国", temp: 15, weather: "sunny", landmarks: "帝国大厦、自由女神像、布鲁克林悬索大桥、中央公园绿洲与黄色出租车"},
    {name: "冰岛雷克雅未克", query: "Reykjavik", country: "冰岛", temp: -2, weather: "aurora", landmarks: "哈尔格林姆管风琴大教堂、彩色北欧尖顶屋、黑沙滩玄武岩柱与翡翠极光"},
    {name: "瑞士采尔马特", query: "Zermatt", country: "瑞士", temp: -4, weather: "snow", landmarks: "马特洪峰金字塔雪顶、阿尔卑斯木屋村落、红色冰川快车高架石桥与雪松"},
    {name: "威尼斯", query: "Venice", country: "意大利", temp: 17, weather: "sunny", landmarks: "圣马可广场钟楼、里亚托石桥、大运河彩色水岸宫殿与精致贡多拉小船"},
    {name: "悉尼", query: "Sydney", country: "澳大利亚", temp: 23, weather: "sunny", landmarks: "悉尼歌剧院洁白贝壳风帆、海港钢铁大拱桥、蓝海帆船与邦迪冲浪海湾"},
    {name: "开罗", query: "Cairo", country: "埃及", temp: 27, weather: "sunny", landmarks: "吉萨三大金字塔、狮身人面像、尼罗河白帆三角船、椰枣绿洲与金色大漠"}
  ];

  const DIORAMA_WEATHERS = [
    {id: "sunny", label: "晴空万里", icon: "☀️", prompt: "澄澈晴空万里、漂浮立体蓬松棉花糖白云、通透温暖阳光与精致微缩投影"},
    {id: "rain", label: "倾盆暴雨", icon: "🌧️", prompt: "微缩乌云汇聚、晶莹透明立体雨丝倾泻而下、湿润反光街道、微小彩色雨伞与水洼涟漪"},
    {id: "snow", label: "鹅毛大雪", icon: "❄️", prompt: "漫天飘落细腻晶莹雪花、屋顶树冠覆盖蓬松厚实积雪、洁白冰晶点缀与温暖室内微光"},
    {id: "sakura", label: "樱花飞舞", icon: "🌸", prompt: "粉白浪漫樱花花瓣随微风在空中翩跹起舞、盛放微缩樱花树冠与唯美春日柔光"},
    {id: "aurora", label: "极光夜空", icon: "🌌", prompt: "梦幻流动的翡翠绿与紫罗兰立体极光丝带盘旋在微缩城市上空、星辰闪烁与冰晶微光"},
    {id: "fog", label: "轻雾朦胧", icon: "🌫️", prompt: "柔白轻盈云雾缭绕在微缩高楼与桥塔腰间、诗意丁达尔微光穿透雾气、仙境通透层次"},
    {id: "cyber-rain", label: "赛博霓虹雨", icon: "⚡", prompt: "细密晶莹雨丝反射青蓝与洋红赛博霓虹灯光、湿润如镜的微型街道与悬浮全息灯牌氛围"}
  ];

  const DIORAMA_TIMES = [
    {id: "dawn", label: "清晨晨曦", prompt: "清晨破晓的淡金色与玫瑰粉柔和晨曦斜射，空气清透微凉"},
    {id: "noon", label: "晴朗正午", prompt: "明媚通透的正午自然天光，色彩明快清晰，立体明暗层次干净"},
    {id: "sunset", label: "黄金落日", prompt: "温暖浪漫的黄金落日余晖与晚霞橘紫渐变光，建筑披上琥珀金边"},
    {id: "night", label: "霓虹深夜", prompt: "深邃静谧的蓝黑深夜天穹，微缩建筑万家灯火与霓虹温暖点亮"}
  ];

  const DIORAMA_AESTHETICS = [
    {
      id: "clay-3d",
      label: "精致 3D 盲盒微缩",
      sub: "Pop Mart 哑光手办与倾斜移轴微距",
      prompt: "顶级 Pop Mart / C4D Octane 3D 盲盒手办微缩质感，圆润高级哑光树脂与柔光清漆点缀，柔和影棚布光与移轴微距浅景深"
    },
    {
      id: "terrarium",
      label: "玻璃生态瓶微缩",
      sub: "通透手吹琉璃球内嵌微缩山河",
      prompt: "通透手吹高硼硅琉璃玻璃生态气候球包裹微缩山河城市，精细透明玻璃折射高光、微缩苔藓水景与博物微距摄影"
    },
    {
      id: "guochao-ink",
      label: "东方青绿山水沙盘",
      sub: "千里江山青绿设色与汉白玉底座",
      prompt: "东方《千里江山图》青绿山水设色与鎏金勾勒微缩沙盘，温润汉白玉雕刻须弥座底座，宣纸氤氲烟岚与故宫博物馆展陈灯光"
    },
    {
      id: "lego",
      label: "乐高积木微缩",
      sub: "真实塑料颗粒咬合与棚拍高光",
      prompt: "高精度微型颗粒积木（LEGO 风格）严丝合缝拼搭而成的立体城市魔方，真实 ABS 塑料凸点、微距倒角棚拍高光与迷你积木人仔"
    },
    {
      id: "cyber-holo",
      label: "赛博全息悬浮魔方",
      sub: "暗夜霓虹流光与全息数据底座",
      prompt: "未来赛博朋克全息悬浮微缩魔方，暗夜霓虹流光建筑、半透明全息数据环绕投影底座与青紫赛博体积光束"
    },
    {
      id: "ghibli",
      label: "吉卜力治愈手绘岛",
      sub: "宫崎骏水彩云海与温暖动画光影",
      prompt: "宫崎骏吉卜力工作室治愈手绘浮空微缩岛，温润透明水彩笔触、蓬松积云云海、翠绿草坡与温暖童话动画电影光影"
    },
    {
      id: "snowglobe",
      label: "瑞士水晶雪景球",
      sub: "玻璃穹顶、飘浮金粉与胡桃木底座",
      prompt: "瑞士古董级水晶玻璃雪景球微缩城市，穹顶玻璃细腻高光反射、球内悬浮微光雪花与细腻金粉、温润雕刻胡桃木黄铜底座"
    },
    {
      id: "felt",
      label: "羊毛毡治愈微缩",
      sub: "手工蓬松毛毡肌理与暖萌微距",
      prompt: "纯手工针戳羊毛毡治愈系微缩城市，真实蓬松柔软羊毛纤维绒毛肌理、手工缝线细节、暖萌童趣色彩与定格动画微距布光"
    },
    {
      id: "steampunk",
      label: "蒸汽朋克黄铜机械岛",
      sub: "精密黄铜齿轮、复古气压表与蒸汽云",
      prompt: "维多利亚蒸汽朋克黄铜机械微缩浮岛，精密咬合黄铜齿轮底座、复古指针气压表、铜管铆钉飞艇与袅袅白色蒸汽云"
    },
    {
      id: "porcelain",
      label: "景德镇青花瓷微缩",
      sub: "温润釉面青花纹样与浮雕建筑",
      prompt: "景德镇大师级官窑青花瓷微缩艺术品，温润如玉的白瓷开片釉面、细腻钴蓝青花缠枝纹样浮雕建筑与高定艺术品棚拍灯光"
    },
    {
      id: "gothic",
      label: "暗黑哥特奇幻微缩",
      sub: "月光古堡、彩绘玻璃与神秘雾霭",
      prompt: "暗黑哥特奇幻电影级微缩模型，高耸尖顶月光古堡质感、微光哥特玫瑰彩绘玻璃窗、银色满月轮廓光与神秘幽蓝低空雾霭"
    },
    {
      id: "architect",
      label: "建筑大师白模剖面",
      sub: "博物馆级桦木与亚克力精雕建筑模型",
      prompt: "国际建筑大师博物馆级极简白模与剖面微缩模型，激光精雕北欧白桦木层高地形、哑光石膏白模建筑与磨砂亚克力水体，极简展厅射灯"
    },
    {
      id: "custom",
      label: "✨ 自由定制新工艺",
      sub: "输入任意脑洞材质 + AI 一键优化风格",
      prompt: "按用户自定义微缩模型工艺与材质创意进行高定艺术渲染"
    }
  ];

  const TIMELAPSE_MODES = {
    daynight: {
      name: "24 小时昼夜轮转",
      icon: "🌗",
      sub: "06:00 清晨 → 12:00 正午 → 18:30 日落 → 23:00 深夜",
      hudUnit: "24h 光影延时",
      frames: [
        {
          id: "dn-dawn",
          badge: "06:00",
          title: "清晨微光",
          hour: 6.0,
          visual: "清晨 06:00 破晓时刻，天空呈现温柔的淡金与玫瑰粉晨曦，薄雾轻笼远景，低角度温暖柔和晨光拉出修长影子，一切刚刚苏醒"
        },
        {
          id: "dn-noon",
          badge: "12:00",
          title: "灿烂正午",
          hour: 12.0,
          visual: "正午 12:00 灿烂晴空，湛蓝通透天空与轻盈洁白云朵，明亮充沛的自然阳光照亮全部建筑与地貌细节，清澈明快"
        },
        {
          id: "dn-sunset",
          badge: "18:30",
          title: "蓝调日落",
          hour: 18.5,
          visual: "傍晚 18:30 黄金落日与蓝调暮色交融，天际燃烧着瑰丽橙红晚霞，建筑边缘镶满琥珀金光，街灯与窗口刚亮起温暖光点"
        },
        {
          id: "dn-night",
          badge: "23:00",
          title: "霓虹深夜",
          hour: 23.0,
          visual: "深夜 23:00 璀璨夜景，深邃蓝黑星夜天空，建筑室内灯光、路灯与城市霓虹华丽点亮，光晕与水面/路面倒影如电影大片"
        }
      ]
    },
    seasons: {
      name: "四季物候轮回",
      icon: "🍁",
      sub: "春樱初绽 → 盛夏晴空 → 金秋落叶 → 瑞雪隆冬",
      hudUnit: "四季物候轮回",
      frames: [
        {
          id: "se-spring",
          badge: "春",
          title: "春樱初绽",
          seasonIdx: 0,
          visual: "阳春三月百花初绽，枝头盛开粉白樱花与嫩绿新叶，空气中飘散零星花瓣，柔和明媚的春日暖阳洒满大地，生机盎然"
        },
        {
          id: "se-summer",
          badge: "夏",
          title: "盛夏晴空",
          seasonIdx: 1,
          visual: "炽热灿烂的盛夏时节，树木葱郁苍翠浓密，高饱和湛蓝晴空与洁白立体积云，通透炽热的夏日强光与清晰树荫光影"
        },
        {
          id: "se-autumn",
          badge: "秋",
          title: "金秋落叶",
          seasonIdx: 2,
          visual: "诗意浓郁的金秋时节，满树金黄银杏与火红枫叶层林尽染，路面点缀飘落秋叶，温暖低斜的琥珀色秋阳渲染浪漫氛围"
        },
        {
          id: "se-winter",
          badge: "冬",
          title: "瑞雪隆冬",
          seasonIdx: 3,
          visual: "静谧唯美的瑞雪隆冬，屋顶、枝头与地面覆盖厚实洁白积雪，空中轻飘晶莹雪花，清冽蓝白冬日空气与温暖室内灯光点缀"
        }
      ]
    },
    storm: {
      name: "晴雨风暴气象演变",
      icon: "⛈️",
      sub: "晴空万里 → 乌云压城 → 雷暴倾盆 → 雨后彩虹",
      hudUnit: "气象风暴延时",
      frames: [
        {
          id: "st-clear",
          badge: "晴朗",
          title: "晴空万里",
          visual: "澄澈湛蓝的晴朗好天气，洁白轻盈高积云飘浮，清透明媚阳光洒满建筑与路面，视野通透清晰"
        },
        {
          id: "st-gather",
          badge: "聚云",
          title: "乌云压城",
          visual: "风暴来临前戏剧性的厚重铅灰积雨云压境，狂风卷动树梢与云层，天际边缘透出冷冽暗青与一线金光，极具电影张力"
        },
        {
          id: "st-storm",
          badge: "雷暴",
          title: "倾盆暴雨",
          visual: "暴雨如注、天际划过震撼银白闪电，深蓝雨幕笼罩画面，湿滑路面与积水如镜般倒映着灯光与云影，风雨磅礴"
        },
        {
          id: "st-rainbow",
          badge: "放晴",
          title: "雨后彩虹",
          visual: "骤雨初歇后的魔幻时刻，云层破开温暖金色丁达尔耶稣光，天际架起清晰瑰丽的双彩虹，洗净的空气与湿润地面闪耀金光"
        }
      ]
    },
    century: {
      name: "百年光影时空穿梭",
      icon: "🏛️",
      sub: "1930s 复古胶片 → 1980s 怀旧暖色 → 2026 当代清透 → 2077 未来流光",
      hudUnit: "百年时空穿梭",
      frames: [
        {
          id: "ct-1930",
          badge: "1930s",
          title: "复古银盐",
          yearNum: 1930,
          visual: "1930 年代怀旧历史时空，保持主建筑轮廓不变，街景材质、灯具、车辆与行人化作复古年代风貌，温暖棕黄老胶片质感与柔和微粒"
        },
        {
          id: "ct-1985",
          badge: "1980s",
          title: "港风胶片",
          yearNum: 1985,
          visual: "1980 年代复古烟火时光，温暖琥珀高光与青绿暗部的柯达胶片色彩，怀旧招牌、老式交通与电影级黄金年代氛围"
        },
        {
          id: "ct-2026",
          badge: "2026",
          title: "当代清透",
          yearNum: 2026,
          visual: "2026 当代 8K 商业摄影质感，现代洁净幕墙玻璃反射、通透自然天光、精致城市绿植与超高动态范围锐利细节"
        },
        {
          id: "ct-2077",
          badge: "2077",
          title: "赛博未来",
          yearNum: 2077,
          visual: "2077 科幻未来时空演进，保留原始地标轮廓并融入轻盈全息光幕、垂直生态流光立面与悬浮飞车尾迹，青金霓虹电影大片"
        }
      ]
    },
    artstyle: {
      name: "画风次元穿越",
      icon: "🎨",
      sub: "水彩手绘 → 东方水墨 → 3D 盲盒 → 赛博霓虹",
      hudUnit: "次元画风穿梭",
      frames: [
        {id: "as-1", badge: "水彩", title: "吉卜力手绘", visual: "保持主体与构图 100% 一致，化作温暖清新的手绘水彩动画风格，柔和日光、蓬松云朵与细腻纸面水彩笔触"},
        {id: "as-2", badge: "国风", title: "东方水墨青绿", visual: "保持主体与构图 100% 一致，化作宋代青绿山水与工笔水墨国画质感，宣纸留白、淡墨晕染与朱砂点缀"},
        {id: "as-3", badge: "3D", title: "精致盲盒手办", visual: "保持主体与构图 100% 一致，化作高精度 C4D Octane 哑光树脂盲盒手办与微距影棚柔光质感"},
        {id: "as-4", badge: "赛博", title: "未来霓虹大片", visual: "保持主体与构图 100% 一致，化作高燃赛博朋克夜色霓虹光影、青紫体积光束与电影级金属反光细节"}
      ]
    },
    growth: {
      name: "人生岁月成长",
      icon: "🌱",
      sub: "童年纯真 → 青春校园 → 职场高光 → 温暖从容",
      hudUnit: "岁月成长轨迹",
      frames: [
        {id: "gr-1", badge: "童年", title: "金色童年", visual: "保留主角核心五官神韵与构图，呈现充满童趣的幼年时光，明媚春日公园、柔和暖光与纯真笑颜"},
        {id: "gr-2", badge: "青春", title: "盛夏校园", visual: "保留主角核心五官神韵与构图，呈现意气风发的少年校园时光，蓝天操场、清风树影与日系电影胶片感"},
        {id: "gr-3", badge: "高光", title: "都市追梦", visual: "保留主角核心五官神韵与构图，呈现自信从容的青年都市高光时刻，落日落地窗与现代城市天际线"},
        {id: "gr-4", badge: "从容", title: "岁月静好", visual: "保留主角核心五官神韵与构图，呈现优雅温润的成熟时光，暖灯书房、茶香余晖与电影级人物肖像质感"}
      ]
    },
    cosmos: {
      name: "宇宙星球漫游",
      icon: "🌌",
      sub: "地球晴空 → 月球表面 → 火星红沙 → 璀璨星云",
      hudUnit: "星际漫游延时",
      frames: [
        {id: "cs-1", badge: "地球", title: "蔚蓝母星", visual: "保留主体构图不变，背景为清澈湛蓝的地球晴空、壮丽云海与明媚日光，自然写实大片"},
        {id: "cs-2", badge: "月球", title: "静谧月面", visual: "保留主体构图不变，置身银灰月球环形山表面，漆黑深空背景中悬挂着蔚蓝地球，冷冽宇宙硬光"},
        {id: "cs-3", badge: "火星", title: "赤红沙丘", visual: "保留主体构图不变，置身壮阔的火星铁锈红沙漠与峡谷，琥珀色薄雾天际与双星微光，科幻史诗摄影"},
        {id: "cs-4", badge: "星云", title: "深空星海", visual: "保留主体构图不变，悬浮在璀璨流动的紫金宇宙星云与银河星轨之间，梦幻星尘光斑与科幻美学"}
      ]
    },
    dynasty: {
      name: "东方朝代华服",
      icon: "🏯",
      sub: "盛唐华彩 → 宋代雅韵 → 民国风华 → 未来国潮",
      hudUnit: "东方美学穿越",
      frames: [
        {id: "dy-1", badge: "盛唐", title: "长安灯火", visual: "保留主角核心特征与构图，融入盛唐华美服饰与朱红飞檐灯笼长街，鎏金暖光、大气雍容"},
        {id: "dy-2", badge: "大宋", title: "江南烟雨", visual: "保留主角核心特征与构图，融入清雅宋制装束与烟雨江南青瓦石桥，素雅青绿水墨诗意"},
        {id: "dy-3", badge: "民国", title: "摩登旧影", visual: "保留主角核心特征与构图，融入复古民国洋装/长衫与梧桐洋房街景，温暖复古胶片颗粒质感"},
        {id: "dy-4", badge: "国潮", title: "赛博新中式", visual: "保留主角核心特征与构图，融入新中式未来国潮机能服饰与青金全息东方楼阁夜景，视觉震撼"}
      ]
    },
    custom: {
      name: "自由定制时光流转",
      icon: "✨",
      sub: "自由输入创意 + 选张数 + AI 一键策划填充",
      hudUnit: "自由定制时光",
      frames: [
        {id: "cu-1", badge: "01", title: "序幕开篇", visual: "保留原图主体与核心构图，呈现清透柔和的开篇光影与精致细节"},
        {id: "cu-2", badge: "02", title: "场景流转", visual: "保留原图主体与核心构图，场景与光影渐进演变，色彩层次丰富"},
        {id: "cu-3", badge: "03", title: "高潮绽放", visual: "保留原图主体与核心构图，进入最具戏剧张力的绚丽光影与氛围高潮"},
        {id: "cu-4", badge: "04", title: "星夜终章", visual: "保留原图主体与核心构图，落幕于唯美静谧的霓虹或星夜光影之中"}
      ]
    }
  };

  function getProvinceObj(provName) {
    return CHINA_REGIONS.find(p => p.name === provName) || CHINA_REGIONS[0];
  }

  function getCityObj(provObj, cityName) {
    return (provObj?.cities || []).find(c => c.name === cityName) || provObj.cities[0];
  }

  function getDistrictObj(cityObj, distName) {
    return (cityObj?.districts || []).find(d => d.name === distName) || cityObj.districts[0];
  }

  function formatChinaDisplayName(prov, city, dist) {
    const parts = [];
    if (prov) parts.push(prov);
    if (city && city !== prov) parts.push(city);
    if (dist && dist !== city) parts.push(dist);
    return parts.join(" · ");
  }

  function getCuratedLandmarksForChina(provName, cityName, distName) {
    const p = getProvinceObj(provName);
    const c = getCityObj(p, cityName);
    const d = getDistrictObj(c, distName);
    return d?.landmarks || c?.landmarks || `${distName || cityName}经典地标建筑与人文风貌`;
  }

  let dioramaCore = null;
  let dioramaHost = null;
  let tlRafId = 0;
  let tlLastTs = 0;
  let tlImageCache = new Map();
  let weatherFetchToken = 0;
  let weatherAutoInitialized = false;
  const pendingLandmarkResearch = new Map();

  function landmarkResearchKey(form) {
    return JSON.stringify([getActivePlaceLabel(form), form.researchSubArea.trim(), form.landmarks.trim()]);
  }

  const dioramaState = {
    tab: "diorama", // "diorama" | "timelapse"
    regionMode: "china", // "china" | "global"
    province: "上海市",
    cnCity: "上海市",
    district: "浦东新区",
    globalQuery: "东京",
    city: "上海市 · 浦东新区",
    displayCityShort: "上海浦东",
    temperature: 18,
    feelsLike: 17,
    humidity: 58,
    windKmh: 9.5,
    conditionText: "多云微风",
    observedAt: "",
    weatherSource: "",
    weatherId: "fog",
    timeId: "sunset",
    aestheticId: "clay-3d",
    customAestheticPrompt: "",
    aestheticPolishing: false,
    aestheticPolishTip: "",
    cnSearchQuery: "",
    landmarks: "东方明珠塔、上海中心大厦、金茂大厦与陆家嘴环形天桥",
    researchSubArea: "",
    researchItems: [],
    researchError: "",
    researchSummary: "",
    researchSpatial: "",
    researchSources: [],
    researchKey: "",
    autoResearch: true,
    aspect: "1:1",
    weatherBusy: false,
    weatherLive: null,
    dioramaBusy: false,
    dioramaStartAt: 0,
    dioramaResultUrl: "",
    dioramaHistory: [],
    dioramaStatus: "",
    // Tab 2: 时光机
    tlBaseUrl: "",
    tlBaseName: "",
    tlBaseAssetId: "",
    tlMode: "daynight", // daynight | seasons | storm | century | artstyle | growth | cosmos | dynasty | custom
    tlAspect: "1:1",
    tlTargetCount: 4,
    tlCustomIdea: "",
    tlCustomStyle: "",
    tlPlanBusy: false,
    tlFrames: TIMELAPSE_MODES.daynight.frames.map(f => ({...f})),
    tlResults: {},
    tlBusy: false,
    tlStatus: "",
    tlPlaying: false,
    tlProgress: 0,
    tlDurationSec: 8,
    tlShowHud: true,
    tlExporting: false,
    tlExportProgress: 0,
    tlLastVideoUrl: "",
    tlLastVideoExt: "mp4"
  };

  function mapWeatherKeyToId(weatherKey, condition) {
    const cond = String(condition || "");
    if (/雪|冰/.test(cond) || weatherKey === "snow") return "snow";
    if (/雨|雷|阵/.test(cond) || weatherKey === "rain") return "rain";
    if (/雾|霾/.test(cond) || weatherKey === "fog") return "fog";
    if (weatherKey === "cloudy") return "fog";
    return "sunny";
  }

  function getActivePlaceLabel(form = dioramaState) {
    if (form.regionMode === "china") {
      return formatChinaDisplayName(form.province, form.cnCity, form.district);
    }
    return (form.globalQuery || form.city || "东京").trim();
  }

  function getPlaqueCityTitle(form = dioramaState) {
    if (form.regionMode === "china") {
      const cClean = String(form.cnCity || "").replace(/市$/, "");
      const dClean = String(form.district || "").replace(/（.*）/, "");
      if (dClean && dClean !== cClean) return `${cClean} · ${dClean}`;
      return cClean || form.province;
    }
    return (form.globalQuery || form.city || "东京").trim();
  }

  async function fetchLiveWeatherForCurrent(host, core, opts = {}) {
    const token = ++weatherFetchToken;
    dioramaState.weatherBusy = true;
    let qs = "";
    let queryLabel = "";
    let curatedLm = "";

    if (dioramaState.regionMode === "china") {
      const prov = dioramaState.province;
      const cty = dioramaState.cnCity;
      const dist = String(dioramaState.district || "").replace(/（.*）/, "");
      queryLabel = formatChinaDisplayName(prov, cty, dioramaState.district);
      curatedLm = getCuratedLandmarksForChina(prov, cty, dioramaState.district);
      qs = `province=${encodeURIComponent(prov)}&city=${encodeURIComponent(cty)}&district=${encodeURIComponent(dist)}`;
      dioramaState.city = queryLabel;
    } else {
      const q = (dioramaState.globalQuery || "").trim() || "东京";
      const intlHit = INTL_CITIES.find(x => x.name === q || x.query.toLowerCase() === q.toLowerCase());
      queryLabel = intlHit ? intlHit.name : q;
      curatedLm = intlHit ? intlHit.landmarks : "";
      qs = `city=${encodeURIComponent(intlHit ? intlHit.query : q)}&query=${encodeURIComponent(q)}`;
      dioramaState.city = queryLabel;
    }

    dioramaState.weatherLive = false;
    dioramaState.observedAt = "";
    if (!opts.silent) {
      dioramaState.dioramaStatus = `🌤 正在实时同步「${queryLabel}」当前气象遥测数据…`;
    }
    if (dioramaHost === host) renderDioramaModule(host, core);

    try {
      const wx = await core.fetchJson("labs/weather?" + qs);
      if (token !== weatherFetchToken) return;

      if (typeof wx.temperature === "number" && Number.isFinite(wx.temperature)) {
        dioramaState.temperature = clamp(Math.round(wx.temperature), -35, 48);
      }
      if (typeof wx.feelsLike === "number" && Number.isFinite(wx.feelsLike)) {
        dioramaState.feelsLike = Math.round(wx.feelsLike);
      } else {
        dioramaState.feelsLike = dioramaState.temperature;
      }
      if (typeof wx.humidity === "number" && Number.isFinite(wx.humidity)) {
        dioramaState.humidity = clamp(Math.round(wx.humidity), 0, 100);
      }
      if (typeof wx.windKmh === "number" && Number.isFinite(wx.windKmh)) {
        dioramaState.windKmh = Number(wx.windKmh.toFixed(1));
      }
      if (wx.condition) dioramaState.conditionText = wx.condition;
      if (typeof wx.observedAt === "string") dioramaState.observedAt = wx.observedAt;
      dioramaState.weatherSource = wx.live ? (wx.source || "实时气象") : "离线参考气候";
      if (!wx.live) dioramaState.observedAt = "";

      dioramaState.weatherId = mapWeatherKeyToId(wx.weatherKey, wx.condition);
      if (wx.timeOfDay === "night") dioramaState.timeId = "night";
      else if (wx.timeOfDay === "day" && dioramaState.timeId === "night") dioramaState.timeId = "noon";

      if (curatedLm && opts.updateLandmarks !== false) {
        dioramaState.landmarks = curatedLm;
      } else if (!dioramaState.landmarks && wx.landmarks) {
        dioramaState.landmarks = wx.landmarks;
      }

      dioramaState.weatherLive = Boolean(wx.live);
      if (!opts.silent) {
        dioramaState.dioramaStatus = wx.live
          ? `✅ 已同步「${queryLabel}」实时气象：${dioramaState.temperature}°C · ${dioramaState.conditionText}（体感 ${dioramaState.feelsLike}°C / 湿度 ${dioramaState.humidity}% / 来源：${dioramaState.weatherSource || "实时接口"}）。`
          : `⚠️ 「${queryLabel}」实时气象源暂不可达，已载入离线参考气候，您仍可自由调整温度与气候特效。`;
      }
      core.persistLabsState();
    } catch (err) {
      if (token !== weatherFetchToken) return;
      dioramaState.weatherLive = false;
      dioramaState.weatherSource = "创作参考值（天气未更新）";
      dioramaState.observedAt = "";
      if (!opts.silent) {
        dioramaState.dioramaStatus = "获取实时天气失败：" + (err?.message || "请检查网络连接或稍后重试");
      }
    } finally {
      if (token === weatherFetchToken) {
        dioramaState.weatherBusy = false;
        if (dioramaHost === host) renderDioramaModule(host, core);
      }
    }
  }

  function buildDioramaPrompt(form = dioramaState) {
    const wx = DIORAMA_WEATHERS.find(w => w.id === form.weatherId) || DIORAMA_WEATHERS[0];
    const tm = DIORAMA_TIMES.find(t => t.id === form.timeId) || DIORAMA_TIMES[0];
    const aes = DIORAMA_AESTHETICS.find(a => a.id === form.aestheticId) || DIORAMA_AESTHETICS[0];
    const customAes = String(form.customAestheticPrompt || "").trim();
    const aesClause = customAes
      ? (aes.id === "custom"
          ? `工艺与美学风格（自由高定）：${customAes}。`
          : `工艺与美学风格：以「${aes.label}（${aes.prompt}）」为基底，深度融合以下自定义工艺创意：${customAes}。`)
      : `工艺与美学风格：${aes.label}——${aes.prompt}。`;
    const tempStr = `${form.temperature}°C`;
    const placeTitle = getPlaqueCityTitle(form);
    const lm = (form.landmarks || "").trim() || `${placeTitle}核心标志性建筑群与经典地标`;
    const spatialClause = form.researchKey === landmarkResearchKey(form) && form.researchSpatial
      ? `【真实地理空间布局铁律】严格按照实地地理方位排布微缩地标：${form.researchSpatial}。严禁胡乱编造无关建筑或把山、湖、商业区张冠李戴！`
      : "【写实建筑还原铁律】严格还原所列地标的真实建筑形态、色彩材质与合理空间方位关系，禁止脱离实际随意虚构奇幻建筑，画面中不要给每栋楼贴杂乱浮空文字标签。";

    return [
      `创作一件令人惊叹的 45° 等距视角（45-degree isometric view）悬浮立体微缩城市气候魔方（Miniature City Weather Diorama），主题地点：「${placeTitle}」。`,
      `核心微缩地标：${lm}，坐落在一块悬浮在纯净深色摄影棚空间中央的立体切面基座上，截面细腻呈现地质岩层、水体与微型街道/河道细节。`,
      spatialClause,
      `${form.weatherLive === true ? "观测气象" : "创作参考气候"}：${wx.label}（${form.conditionText || wx.label}，温度 ${tempStr}，湿度 ${form.humidity}%）——${wx.prompt}。`,
      `光照与时段氛围：${tm.label}——${tm.prompt}。`,
      aesClause,
      `精致立体铭牌：仅在立体底座正面边缘优雅浮雕一块干净利落的 3D 金属/亚克力气候铭牌，清晰展示「${placeTitle}  ${tempStr}」与极简天气图标（不要在建筑上方乱贴多余错别字标签牌）。`,
      "画面居中留白得体，极致微距细节、电影级体积光与 8K 商业艺术渲染质感。"
    ].join("\n");
  }

  function getTimelapseBaseSource(core) {
    if (dioramaState.tlBaseUrl) {
      return {
        url: dioramaState.tlBaseUrl,
        name: dioramaState.tlBaseName || "时光机基准风景图",
        assetId: dioramaState.tlBaseAssetId || ""
      };
    }
    return {
      url: core.state.sourceUrl,
      name: core.state.sourceName || "当前主视觉源图",
      assetId: core.state.sourceAssetId || ""
    };
  }

  function getActiveTimelapseFrames() {
    if (Array.isArray(dioramaState.tlFrames) && dioramaState.tlFrames.length) {
      return dioramaState.tlFrames;
    }
    const modeObj = TIMELAPSE_MODES[dioramaState.tlMode] || TIMELAPSE_MODES.daynight;
    dioramaState.tlFrames = modeObj.frames.map(f => ({...f}));
    return dioramaState.tlFrames;
  }

  function getTimelapseReadyFrames() {
    return getActiveTimelapseFrames()
      .map(f => {
        const res = dioramaState.tlResults[f.id];
        if (res && res.status === "succeeded" && res.url) {
          return {...f, url: res.url};
        }
        return null;
      })
      .filter(Boolean);
  }

  function buildTimelapsePrompt(frame, modeKey) {
    const modeObj = TIMELAPSE_MODES[modeKey] || TIMELAPSE_MODES.daynight;
    const customStyle = String(dioramaState.tlCustomStyle || "").trim();
    return [
      `以参考图为唯一空间与主体锚点，制作「${modeObj.name}」连续流转关键帧——【${frame.title}（${frame.badge}）】。`,
      "绝对构图一致性要求：严格锁定参考图中的核心主体外貌/建筑结构、透视与镜头位置 100% 稳定连贯，确保多帧合成为无缝延时视频时画面丝滑吻合。",
      `目标时光与画面演进：${frame.visual}。`,
      customStyle ? `整体统一艺术风格与变迁基调：${customStyle}。` : "",
      "电影级物理光影反射与空气透视，8K 超高清，无任何文字水印。"
    ].filter(Boolean).join("\n");
  }

  async function preloadTimelapseImages(core, frames) {
    await Promise.all(frames.map(async f => {
      if (!f?.url || tlImageCache.has(f.url)) return;
      try {
        const img = await core.loadImg(f.url);
        tlImageCache.set(f.url, img);
      } catch {}
    }));
  }

  function formatClockFromHour(hourFloat) {
    const norm = ((hourFloat % 24) + 24) % 24;
    const h = Math.floor(norm);
    const m = Math.floor((norm - h) * 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function drawTimelapseFrame(ctx, W, H, frames, progress, opts = {}) {
    ctx.save();
    ctx.fillStyle = "#060b0e";
    ctx.fillRect(0, 0, W, H);

    const valid = frames.filter(f => tlImageCache.has(f.url));
    if (!valid.length) {
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = `600 ${Math.round(Math.min(W, H) * 0.032)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("正在载入时光帧…", W / 2, H / 2);
      ctx.restore();
      return;
    }

    const total = valid.length;
    const p = clamp(progress, 0, 1);
    const scaled = p * total;
    const idxA = Math.floor(scaled) % total;
    const idxB = (idxA + 1) % total;
    const segT = scaled - Math.floor(scaled);
    const blend = smootherstep((segT - 0.14) / 0.72);

    const fA = valid[idxA];
    const fB = valid[idxB];
    const imgA = tlImageCache.get(fA.url);
    const imgB = tlImageCache.get(fB.url);

    const zoom = 1.02 + 0.028 * Math.sin(p * Math.PI * 2);
    const driftX = Math.sin(p * Math.PI * 2) * (W * 0.008);
    const peak = Math.sin(blend * Math.PI);

    ctx.save();
    ctx.globalAlpha = 1;
    if (peak > 0.05 && "filter" in ctx) {
      ctx.filter = `blur(${(peak * 0.9).toFixed(2)}px)`;
    }
    drawCoverImage(ctx, imgA, W, H, zoom, driftX, 0);
    ctx.restore();

    if (idxB !== idxA && blend > 0.001 && imgB) {
      if (!eraFeatherCanvas) eraFeatherCanvas = document.createElement("canvas");
      if (eraFeatherCanvas.width !== W || eraFeatherCanvas.height !== H) {
        eraFeatherCanvas.width = W;
        eraFeatherCanvas.height = H;
      }
      const fctx = eraFeatherCanvas.getContext("2d");
      fctx.save();
      fctx.clearRect(0, 0, W, H);
      fctx.globalCompositeOperation = "source-over";
      fctx.globalAlpha = 1;
      if (peak > 0.05 && "filter" in fctx) {
        fctx.filter = `blur(${((1 - blend) * peak * 1.1).toFixed(2)}px)`;
      }
      drawCoverImage(fctx, imgB, W, H, zoom, driftX, 0);
      fctx.filter = "none";
      // 柔和天光自上而下+径向羽化叠化，模拟自然天色渐变
      const maxR = Math.hypot(W, H) * 0.65;
      const band = maxR * 0.62;
      const outerR = Math.max(1, blend * (maxR + band));
      const innerR = Math.max(0, outerR - band);
      const maskGrad = fctx.createRadialGradient(W * 0.5, H * 0.35, innerR, W * 0.5, H * 0.35, outerR);
      maskGrad.addColorStop(0, `rgba(255,255,255,${clamp(blend * 1.35, 0, 1).toFixed(4)})`);
      maskGrad.addColorStop(0.55, `rgba(255,255,255,${clamp(blend * 0.9, 0, 1).toFixed(4)})`);
      maskGrad.addColorStop(1, "rgba(255,255,255,0)");
      fctx.globalCompositeOperation = "destination-in";
      fctx.fillStyle = maskGrad;
      fctx.fillRect(0, 0, W, H);
      fctx.restore();

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.drawImage(eraFeatherCanvas, 0, 0);
      ctx.restore();
    }

    const grad = ctx.createLinearGradient(0, H * 0.65, 0, H);
    grad.addColorStop(0, "rgba(4,8,12,0)");
    grad.addColorStop(1, "rgba(4,8,12,0.56)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, H * 0.65, W, H * 0.35);

    if (opts.showHud !== false) {
      const modeObj = TIMELAPSE_MODES[dioramaState.tlMode] || TIMELAPSE_MODES.daynight;
      const minEdge = Math.min(W, H);
      const pad = Math.round(minEdge * 0.046);
      const hudH = Math.round(minEdge * 0.098);
      const hudW = Math.min(W - pad * 2, Math.round(minEdge * 0.50));
      const hudX = pad;
      const hudY = H - pad - hudH;

      dioramaCore.roundRectPath(ctx, hudX, hudY, hudW, hudH, hudH * 0.34);
      ctx.fillStyle = "rgba(8, 15, 20, 0.74)";
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(108, 232, 198, 0.38)";
      ctx.stroke();

      const dialR = hudH * 0.30;
      const dialX = hudX + hudH * 0.52;
      const dialY = hudY + hudH * 0.5;
      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = Math.max(2, minEdge * 0.004);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
      ctx.strokeStyle = "#6ce8c6";
      ctx.lineWidth = Math.max(2.5, minEdge * 0.0048);
      ctx.stroke();

      const ang = -Math.PI / 2 + Math.PI * 2 * p;
      ctx.beginPath();
      ctx.arc(dialX + Math.cos(ang) * dialR, dialY + Math.sin(ang) * dialR, Math.max(3, minEdge * 0.0055), 0, Math.PI * 2);
      ctx.fillStyle = "#d8f2a2";
      ctx.fill();

      const textX = dialX + dialR + Math.round(minEdge * 0.028);
      const primaryPx = Math.round(minEdge * 0.036);
      const subPx = Math.round(minEdge * 0.020);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      let bigText = fA.badge;
      if (dioramaState.tlMode === "daynight" && typeof fA.hour === "number" && typeof fB.hour === "number") {
        let hB = fB.hour;
        if (hB <= fA.hour) hB += 24;
        const interpHour = fA.hour + (hB - fA.hour) * blend;
        bigText = formatClockFromHour(interpHour);
      } else if (dioramaState.tlMode === "century" && typeof fA.yearNum === "number" && typeof fB.yearNum === "number") {
        const yr = Math.round(fA.yearNum + (fB.yearNum - fA.yearNum) * blend);
        bigText = `${yr}年`;
      } else {
        bigText = blend < 0.5 ? fA.title : fB.title;
      }

      ctx.font = `750 ${primaryPx}px "Segoe UI", "PingFang SC", sans-serif`;
      ctx.fillStyle = "#f2fce0";
      ctx.fillText(bigText, textX, hudY + hudH * 0.39);

      const curFrame = blend < 0.5 ? fA : fB;
      const subText = `${curFrame.title} · ${modeObj.hudUnit || modeObj.name}`;
      ctx.font = `500 ${subPx}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = "rgba(182, 232, 220, 0.88)";
      ctx.fillText(subText, textX, hudY + hudH * 0.72);
    }

    ctx.restore();
  }

  function stopTimelapsePlayback() {
    if (tlRafId) {
      cancelAnimationFrame(tlRafId);
      tlRafId = 0;
    }
    tlLastTs = 0;
  }

  function redrawTimelapseCanvasNow() {
    if (!dioramaHost || !dioramaCore) return;
    const canvas = dioramaHost.querySelector("[data-tl-canvas]");
    if (!canvas) return;
    const frames = getTimelapseReadyFrames();
    if (frames.length < 2) return;
    const dims = getCanvasDimsForAspect(dioramaState.tlAspect);
    if (canvas.width !== dims.w || canvas.height !== dims.h) {
      canvas.width = dims.w;
      canvas.height = dims.h;
    }
    const ctx = canvas.getContext("2d");
    drawTimelapseFrame(ctx, canvas.width, canvas.height, frames, dioramaState.tlProgress, {
      showHud: dioramaState.tlShowHud
    });
    const slider = dioramaHost.querySelector("[data-tl-scrubber]");
    if (slider) slider.value = String(Math.round(dioramaState.tlProgress * 1000));
  }

  function startTimelapsePlaybackLoop() {
    stopTimelapsePlayback();
    if (!dioramaState.tlPlaying || !dioramaHost || !dioramaCore) return;
    const frames = getTimelapseReadyFrames();
    if (frames.length < 2) {
      dioramaState.tlPlaying = false;
      return;
    }
    const totalMs = Math.max(2500, dioramaState.tlDurationSec * 1000);
    tlLastTs = performance.now();

    const tick = now => {
      if (!dioramaState.tlPlaying || !dioramaHost || dioramaState.tlExporting) {
        tlRafId = 0;
        return;
      }
      const dt = Math.min(100, Math.max(0, now - tlLastTs));
      tlLastTs = now;
      dioramaState.tlProgress = (dioramaState.tlProgress + dt / totalMs) % 1;
      redrawTimelapseCanvasNow();
      tlRafId = requestAnimationFrame(tick);
    };
    tlRafId = requestAnimationFrame(tick);
  }

  function renderDioramaModule(host, core) {
    if (!host.isConnected || core.state.activeLab !== "city-diorama") return;
    dioramaCore = core;
    dioramaHost = host;
    ensureModuleStyles();
    stopTimelapsePlayback();

    const esc = core.escapeHtml;
    const wxObj = DIORAMA_WEATHERS.find(w => w.id === dioramaState.weatherId) || DIORAMA_WEATHERS[0];
    const tmObj = DIORAMA_TIMES.find(t => t.id === dioramaState.timeId) || DIORAMA_TIMES[0];
    const aesObj = DIORAMA_AESTHETICS.find(a => a.id === dioramaState.aestheticId) || DIORAMA_AESTHETICS[0];
    const model = core.getSelectedModel();
    const unitPrice = Number(model?.price || 0);

    const curProv = getProvinceObj(dioramaState.province);
    const curCity = getCityObj(curProv, dioramaState.cnCity);
    const curDist = getDistrictObj(curCity, dioramaState.district);
    dioramaState.province = curProv.name;
    dioramaState.cnCity = curCity.name;
    dioramaState.district = curDist.name;

    const placeDisplay = getActivePlaceLabel();
    const currentResearchKey = landmarkResearchKey(dioramaState);
    const researchBusy = pendingLandmarkResearch.has(currentResearchKey);
    const showResearch = currentResearchKey === dioramaState.researchKey;
    const plaqueTitle = getPlaqueCityTitle();

    const tlModeObj = TIMELAPSE_MODES[dioramaState.tlMode] || TIMELAPSE_MODES.daynight;
    const tlBase = getTimelapseBaseSource(core);
    const tlAssets = (core.getAssets() || []).slice(0, 14);
    const tlReadyFrames = getTimelapseReadyFrames();
    const tlDims = getCanvasDimsForAspect(dioramaState.tlAspect);
    const tlAspectClass = dioramaState.tlAspect === "16:9" ? " is-wide" : (dioramaState.tlAspect === "9:16" ? " is-tall" : "");

    const sourcePillHtml = dioramaState.weatherBusy
      ? `<span class="labs-wx-source-pill is-loading">◌ 正在同步实时气象…</span>`
      : dioramaState.weatherLive === true
        ? `<span class="labs-wx-source-pill is-live">● ${esc(dioramaState.weatherSource || "Open-Meteo 实时气象")}</span>`
        : dioramaState.weatherLive === false
          ? `<span class="labs-wx-source-pill is-offline">▲ ${esc(dioramaState.weatherSource || "离线参考（实时气象暂不可达）")}</span>`
          : `<span class="labs-wx-source-pill is-loading">◌ 等待同步实时气象</span>`;

    host.innerHTML = `
      <section class="card labs-workspace labs-diorama-layout">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2>城市微缩气候球 & 24h 时光机</h2>
            <p class="meta">支持全国 34 省/市/区三级联动与全球实时气象遥测，提供 12 款高定微缩工艺模板；并内置 4 大单图延时时光机模式与 MP4 导出。</p>
          </div>
          <div class="row" style="flex-wrap:wrap;gap:10px">
            <div class="labs-diorama-tabs" role="tablist" aria-label="微缩气候与时光机模式切换">
              <button type="button" class="labs-diorama-tab-btn" data-diorama-tab="diorama" aria-pressed="${dioramaState.tab === "diorama"}">🧊 45° 微缩城市气候球</button>
              <button type="button" class="labs-diorama-tab-btn" data-diorama-tab="timelapse" aria-pressed="${dioramaState.tab === "timelapse"}">⏳ 24h / 四季时光机</button>
            </div>
            ${core.renderModelSelectHtml()}
          </div>
        </div>

        ${dioramaState.tab === "diorama" ? `
          ${core.asyncTasks.renderBar("city-diorama")}
          ${dioramaState.dioramaStatus ? `<p class="meta labs-banner-note">${esc(dioramaState.dioramaStatus)}</p>` : ""}

          <div class="labs-diorama-split">
            <!-- 左侧：微缩气候魔方主展示舞台 + 历史画廊 -->
            <div class="stack" style="gap:14px;min-width:0">
              <div class="labs-canvas-stage">
                ${(() => {
                  const runningDio = core.asyncTasks.list("city-diorama").find(t => t.status === "running");
                  if (!dioramaState.dioramaResultUrl && runningDio) {
                    return core.renderGeneratingOverlay(runningDio.startAt, `正在后台精雕「${runningDio.label}」（可继续切换城市发起下一张）`);
                  }
                  if (dioramaState.dioramaResultUrl) {
                    return `<img src="${esc(dioramaState.dioramaResultUrl)}" alt="${esc(plaqueTitle + "微缩气候魔方")}" class="labs-diorama-stage-img labs-zoomable" data-zoom-url="${esc(dioramaState.dioramaResultUrl)}" data-zoom-name="${esc(plaqueTitle + "-" + wxObj.label + "-" + dioramaState.temperature + "°C")}" title="点击放大滚轮细看微缩细节">`;
                  }
                  return `<div class="labs-empty-stage">
                    <span class="labs-badge" style="justify-self:center">45° ISOMETRIC DIORAMA</span>
                    <strong>${esc(placeDisplay)} · ${esc(wxObj.icon)} ${esc(dioramaState.conditionText || wxObj.label)} · ${dioramaState.temperature}°C</strong>
                    <p class="meta">当前工艺：${esc(aesObj.label)}（${esc(aesObj.sub)}）。切换右侧省/市/区或国际城市将自动同步当地实时气温与地标，支持全异步并行生成多座城市！</p>
                  </div>`;
                })()}
              </div>

              ${dioramaState.dioramaResultUrl ? `
                <div class="row-between" style="flex-wrap:wrap;gap:8px">
                  <span class="meta">点击上方微缩作品可放大细看微距材质与 3D 气候铭牌</span>
                  <div class="row" style="gap:8px">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-dl-cur>⬇ 下载高清大图</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-diorama-use-source>设为全站主源图</button>
                  </div>
                </div>
              ` : ""}

              ${dioramaState.dioramaHistory.length ? `
                <div class="labs-diorama-card">
                  <div class="row-between" style="flex-wrap:wrap;gap:8px">
                    <strong style="font-size:13.5px">微缩城市收藏柜（共 ${dioramaState.dioramaHistory.length} 座）</strong>
                    <div class="row" style="gap:6px">
                      <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-zip>📦 打包下载收藏 (ZIP)</button>
                      <button type="button" class="btn btn-ghost labs-mini-btn" data-diorama-clear>🗑 清空</button>
                    </div>
                  </div>
                  <div class="labs-diorama-history-strip">
                    ${dioramaState.dioramaHistory.map(h => `
                      <button type="button" class="labs-diorama-hist-item${dioramaState.dioramaResultUrl === h.url ? " is-active" : ""}" data-diorama-hist="${esc(h.id)}">
                        <img src="${esc(h.url)}" alt="${esc(h.city)}">
                        <strong style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(h.city)} · ${h.temp}°C</strong>
                        <span class="meta" style="font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(h.weatherLabel)} / ${esc(h.aesLabel || h.timeLabel)}</span>
                      </button>
                    `).join("")}
                  </div>
                </div>
              ` : ""}
            </div>

            <!-- 右侧：全国三级联动 + 实时气象遥测 + 12 款工艺模板 -->
            <aside class="labs-diorama-card labs-side-panel">
              <div class="stack" style="gap:10px">
                <div class="row-between" style="gap:8px">
                  <strong style="font-size:14px">1. 城市定位与实时气象</strong>
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-fetch-weather ${dioramaState.weatherBusy ? "disabled" : ""}>
                    ${dioramaState.weatherBusy ? "同步中…" : "🌤 刷新实时天气"}
                  </button>
                </div>

                <div class="labs-diorama-region-switch" role="tablist" aria-label="国内与国际城市模式切换">
                  <button type="button" class="labs-diorama-region-btn" data-diorama-region-mode="china" aria-pressed="${dioramaState.regionMode === "china"}">🇨🇳 国内省/市/区联动</button>
                  <button type="button" class="labs-diorama-region-btn" data-diorama-region-mode="global" aria-pressed="${dioramaState.regionMode === "global"}">🌍 国际/全球自由搜索</button>
                </div>

                ${dioramaState.regionMode === "china" ? `
                  <div class="labs-era-inline-row">
                    <input type="text" class="input" data-diorama-cn-search value="${esc(dioramaState.cnSearchQuery)}" placeholder="🔎 快搜全国任意市/区/县（如：佛山 / 顺德 / 东莞 / 威海）…">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-cn-search-go>定位</button>
                  </div>
                  <div class="labs-diorama-cascade">
                    <label class="labs-diorama-select-wrap">
                      <span>省 / 直辖市</span>
                      <select class="labs-diorama-select" data-diorama-prov>
                        ${CHINA_REGIONS.map(p => `<option value="${esc(p.name)}" ${p.name === curProv.name ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
                      </select>
                    </label>
                    <label class="labs-diorama-select-wrap">
                      <span>市 / 州</span>
                      <select class="labs-diorama-select" data-diorama-city-sel>
                        ${curProv.cities.map(c => `<option value="${esc(c.name)}" ${c.name === curCity.name ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
                      </select>
                    </label>
                    <label class="labs-diorama-select-wrap">
                      <span>区 / 县 / 景区</span>
                      <select class="labs-diorama-select" data-diorama-dist>
                        ${curCity.districts.map(d => `<option value="${esc(d.name)}" ${d.name === curDist.name ? "selected" : ""}>${esc(d.name)}</option>`).join("")}
                      </select>
                    </label>
                  </div>
                ` : `
                  <div class="labs-era-inline-row">
                    <input type="text" class="input" data-diorama-global-input value="${esc(dioramaState.globalQuery)}" placeholder="输入任意全球城市名（如 巴黎 / Tokyo / Zurich）…">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-fetch-weather ${dioramaState.weatherBusy ? "disabled" : ""}>查询</button>
                  </div>
                  <div class="labs-pill-row">
                    ${INTL_CITIES.map(c => `
                      <button type="button" class="btn btn-secondary" data-diorama-intl-city="${esc(c.name)}" aria-pressed="${dioramaState.globalQuery === c.name}">${esc(c.name)}</button>
                    `).join("")}
                  </div>
                `}
              </div>

              <!-- 实时气象遥测卡 -->
              <div class="labs-diorama-telemetry">
                <div class="labs-diorama-telemetry-top">
                  <div class="stack" style="gap:3px;min-width:0">
                    <strong style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(placeDisplay)}</strong>
                    <span class="meta" style="font-size:12px">${esc(wxObj.icon)} ${esc(dioramaState.conditionText || wxObj.label)} · ${esc(tmObj.label)}</span>
                  </div>
                  <span class="labs-diorama-temp-big" data-diorama-temp-readout>${dioramaState.temperature}°C</span>
                </div>

                <div class="labs-diorama-metrics">
                  <div class="labs-diorama-metric-box">
                    <span>体感温度</span>
                    <strong>${dioramaState.feelsLike}°C</strong>
                  </div>
                  <div class="labs-diorama-metric-box">
                    <span>相对湿度</span>
                    <strong>${dioramaState.humidity}%</strong>
                  </div>
                  <div class="labs-diorama-metric-box">
                    <span>风速</span>
                    <strong>${dioramaState.windKmh} km/h</strong>
                  </div>
                </div>

                <div class="labs-diorama-telemetry-foot">
                  <span>${dioramaState.weatherLive === true && dioramaState.observedAt ? `观测：${esc(dioramaState.observedAt)}` : "暂无实测时间"}</span>
                  ${sourcePillHtml}
                </div>
              </div>

              <label class="stack" style="gap:5px">
                <div class="row-between">
                  <span style="font-size:12px;color:var(--muted)">铭牌温度刻度微调</span>
                  <span style="font-size:12px;color:var(--accent);font-weight:700" data-diorama-temp-badge>${dioramaState.temperature}°C</span>
                </div>
                <input type="range" min="-35" max="48" value="${dioramaState.temperature}" class="labs-era-scrubber" data-diorama-temp-slider>
              </label>

              <div class="stack" style="gap:6px">
                <span style="font-size:12px;color:var(--muted)">气候与粒子特效</span>
                <div class="labs-pill-row">
                  ${DIORAMA_WEATHERS.map(w => `
                    <button type="button" class="btn btn-secondary" data-diorama-weather="${w.id}" aria-pressed="${dioramaState.weatherId === w.id}">${esc(w.icon)} ${esc(w.label)}</button>
                  `).join("")}
                </div>
              </div>

              <div class="stack" style="gap:6px">
                <span style="font-size:12px;color:var(--muted)">光照时段</span>
                <div class="labs-pill-row">
                  ${DIORAMA_TIMES.map(t => `
                    <button type="button" class="btn btn-secondary" data-diorama-time="${t.id}" aria-pressed="${dioramaState.timeId === t.id}">${esc(t.label)}</button>
                  `).join("")}
                </div>
              </div>

              <div class="stack" style="gap:7px">
                <div class="row-between">
                  <span style="font-size:12px;color:var(--muted)">2. 微缩模型高定工艺（12 款精选 + 自由定制）</span>
                  <span class="labs-badge">${esc(aesObj.label)}</span>
                </div>
                <div class="labs-diorama-aes-grid">
                  ${DIORAMA_AESTHETICS.map(a => `
                    <button type="button" class="labs-diorama-aes-btn" data-diorama-aes="${a.id}" aria-pressed="${dioramaState.aestheticId === a.id}">
                      <strong>${esc(a.label)}</strong>
                      <span>${esc(a.sub)}</span>
                    </button>
                  `).join("")}
                </div>
                <div class="stack" style="gap:6px;margin-top:4px">
                  <div class="row-between" style="gap:8px;flex-wrap:wrap">
                    <span style="font-size:12px;color:var(--muted)">自定义微缩材质 / 新风格脑洞（可融合预设或完全自创）</span>
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-aes-polish ${dioramaState.aestheticPolishing ? "disabled" : ""} style="border-color:rgba(216,242,162,0.5);color:var(--accent)">
                      ${dioramaState.aestheticPolishing ? "⏳ AI 优化中…" : "✨ AI 优化风格提示词"}
                    </button>
                  </div>
                  <textarea class="textarea" rows="2" data-diorama-custom-aes placeholder="例如：景泰蓝掐丝珐琅微缩岛、透明琥珀封存微缩城市、非遗糖画微缩、立体纸雕翻页书微缩…输入简短想法后点击右上角 AI 优化即可生成高定新风格！">${esc(dioramaState.customAestheticPrompt)}</textarea>
                  ${dioramaState.aestheticPolishTip ? `<span class="meta" style="font-size:11.5px;color:var(--accent-2)">💡 ${esc(dioramaState.aestheticPolishTip)}</span>` : ""}
                </div>
              </div>

              <div class="stack" style="gap:7px">
                <div class="row-between" style="gap:8px;flex-wrap:wrap">
                  <span style="font-size:12px;color:var(--muted)">3. 本地区核心标志性建筑（一键联网自动列出）</span>
                  <button type="button" class="btn btn-primary labs-mini-btn" data-diorama-research ${researchBusy ? "disabled" : ""}>
                    ${researchBusy ? "⏳ 正在联网搜索本地区地标…" : "🌐 自动列出本地区真实地标"}
                  </button>
                </div>
                <input type="text" class="input" data-diorama-sub-area value="${esc(dioramaState.researchSubArea)}" placeholder="选填细分镇/街道/片区（如：西樵镇 / 桂城 / 陆家嘴），不填则按上方所选地区自动搜索">
                ${dioramaState.researchError ? `<div style="padding:7px 10px;border-radius:9px;border:1px solid rgba(255,107,118,0.65);background:rgba(48,14,19,0.85);color:#ffc2c7;font-size:11.5px;line-height:1.45">⚠️ ${esc(dioramaState.researchError)}</div>` : ""}
                ${showResearch && dioramaState.researchItems?.length ? `
                  <div class="stack" style="gap:5px;padding:8px 10px;border-radius:10px;border:1px solid rgba(108,232,198,0.30);background:rgba(10,26,28,0.72)">
                    <span style="font-size:11.5px;color:#98f5db;font-weight:600">✅ 已为「${esc(placeDisplay)}${dioramaState.researchSubArea ? " · " + esc(dioramaState.researchSubArea) : ""}」自动识别 ${dioramaState.researchItems.length} 处真实地标（勾选即可加入画面）：</span>
                    <div class="labs-pill-row" style="gap:5px">
                      ${dioramaState.researchItems.map((it, idx) => `
                        <button type="button" class="btn btn-secondary labs-mini-btn" data-diorama-lm-toggle="${idx}" aria-pressed="${it.selected !== false}" title="${esc(it.appearance || it.name)}">
                          ${it.selected !== false ? "✓ " : ""}${esc(it.name)}
                        </button>
                      `).join("")}
                    </div>
                    ${dioramaState.researchSpatial ? `<div class="meta" style="font-size:11px">🧭 真实空间方位：${esc(dioramaState.researchSpatial)}</div>` : ""}
                    ${dioramaState.researchSources?.length ? `<div class="meta" style="font-size:11px">🔗 核实信源：${dioramaState.researchSources.slice(0, 3).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline;margin-right:8px">${esc((s.title || "来源").slice(0, 16))}</a>`).join("")}</div>` : ""}
                  </div>
                ` : (showResearch && dioramaState.researchSummary ? `
                  <div style="padding:8px 10px;border-radius:10px;border:1px solid rgba(108,232,198,0.28);background:rgba(12,30,30,0.65);font-size:11.5px;line-height:1.5;color:#c9f6e9">
                    <div>✅ ${esc(dioramaState.researchSummary)}</div>
                  </div>` : "")}
                <textarea class="textarea" rows="3" data-diorama-landmarks placeholder="点上方「🌐 自动列出本地区真实地标」即可自动填充，也可在此自由增删修改…">${esc(dioramaState.landmarks)}</textarea>
                <label class="labs-check" style="font-size:11.5px;color:var(--muted)">
                  <input type="checkbox" data-diorama-auto-research ${dioramaState.autoResearch ? "checked" : ""}>
                  <span>生图前自动联网核对真实地标外观与空间方位（推荐）</span>
                </label>
              </div>

              <div class="row-between" style="gap:8px;flex-wrap:wrap">
                <span style="font-size:12px;color:var(--muted)">成图画幅</span>
                <div class="labs-pill-row">
                  ${["1:1", "16:9", "9:16"].map(ar => `
                    <button type="button" class="btn btn-secondary" data-diorama-aspect="${ar}" aria-pressed="${dioramaState.aspect === ar}">${ar}</button>
                  `).join("")}
                </div>
              </div>

              <button type="button" class="btn btn-primary" data-diorama-generate>
                ${(() => {
                  const cnt = core.asyncTasks.countRunning("city-diorama");
                  return `🧊 生成 45° 微缩气候球${unitPrice ? `（约 ${core.formatPoints(unitPrice)} 积分）` : ""}${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
                })()}
              </button>
            </aside>
          </div>
        ` : `
          <!-- Tab 2: 24h / 四季 / 风暴 / 百年时光机 -->
          ${dioramaState.tlStatus ? `<p class="meta labs-banner-note">${esc(dioramaState.tlStatus)}</p>` : ""}

          <div class="labs-era-top-grid">
            <!-- 左侧：专属照片拖放区 + 上传 + 素材库条 -->
            <div class="labs-diorama-dropzone" data-tl-dropzone>
              <div class="row-between" style="gap:8px;flex-wrap:wrap">
                <strong style="font-size:14px">1. 时光机基准照片</strong>
                <span class="labs-badge">${dioramaState.tlBaseUrl ? "自定义照片" : "跟随主源图"}</span>
              </div>

              <div class="labs-diorama-base-preview">
                <div class="labs-diorama-base-thumb">
                  ${tlBase.url
                    ? `<img src="${esc(tlBase.url)}" alt="${esc(tlBase.name)}" class="labs-zoomable" data-zoom-url="${esc(tlBase.url)}" data-zoom-name="${esc(tlBase.name)}" title="点击放大查看原图">`
                    : `<div class="labs-era-shot-placeholder"><span>拖入风景或建筑照</span></div>`}
                </div>
                <div class="labs-era-base-meta">
                  <div class="labs-era-base-title" title="${esc(tlBase.name)}">${esc(tlBase.name || "未选择基准图")}</div>
                  <p class="meta" style="margin:0;font-size:12px;line-height:1.45">拖入任意建筑、街景或风光照片，AI 将锁定机位构图，仅让天光、气象、季节或时代随时间流转。</p>
                  <div class="labs-era-base-actions">
                    <label class="btn btn-secondary labs-mini-btn labs-upload-btn">
                      上传基准照片
                      <input type="file" accept="image/*" hidden data-tl-upload>
                    </label>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-tl-pick-modal>📂 素材库</button>
                    ${dioramaState.tlBaseUrl ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-tl-reset-base>切回主源图</button>` : ""}
                  </div>
                  <div class="labs-era-aspect-seg" role="group" aria-label="时光机输出画幅">
                    ${["1:1", "3:4", "4:3", "16:9", "9:16"].map(ar => `
                      <button type="button" class="btn btn-secondary" data-tl-aspect="${ar}" aria-pressed="${dioramaState.tlAspect === ar}">${ar}</button>
                    `).join("")}
                  </div>
                </div>
              </div>

              ${tlAssets.length ? `
                <div class="stack" style="gap:4px;min-width:0">
                  <span class="meta" style="font-size:11px">从素材库一键点选基准图</span>
                  <div class="labs-era-asset-strip">
                    ${tlAssets.map(a => `
                      <button type="button" class="labs-pick-chip${tlBase.url === a.url ? " is-active" : ""}" data-tl-pick-asset="${esc(a.url)}" data-tl-pick-name="${esc(a.name)}" data-tl-pick-id="${esc(a.id)}">
                        <img src="${esc(a.url)}" alt=""><span>${esc((a.name || "素材").slice(0, 10))}</span>
                      </button>
                    `).join("")}
                  </div>
                </div>
              ` : ""}
            </div>

            <!-- 右侧：9 大延时模板 + 自由定制张数/风格与 AI 策划填充 -->
            <div class="labs-diorama-card">
              <div class="row-between" style="flex-wrap:wrap;gap:8px">
                <strong style="font-size:14.5px">2. 选择时光机流逝模板（8 款精选 + 自由定制）</strong>
                <span class="labs-badge">${esc(tlModeObj.name)} · ${getActiveTimelapseFrames().length} 帧</span>
              </div>

              <div class="labs-tl-mode-grid" role="tablist" aria-label="时光机流逝模式" style="grid-template-columns:repeat(auto-fill,minmax(170px,1fr))">
                ${Object.entries(TIMELAPSE_MODES).map(([key, m]) => `
                  <button type="button" class="labs-tl-mode-btn" data-tl-mode="${key}" aria-pressed="${dioramaState.tlMode === key}">
                    <strong>${esc(m.icon)} ${esc(m.name)}</strong>
                    <span>${esc(m.sub)}</span>
                  </button>
                `).join("")}
              </div>

              <!-- 自由定制变迁创意、生成张数、统一风格 + AI 一键策划填充 -->
              <div class="stack" style="gap:7px;padding:10px 12px;border-radius:11px;border:1px solid rgba(216,242,162,0.22);background:rgba(10,20,24,0.68)">
                <div class="row-between" style="flex-wrap:wrap;gap:6px">
                  <strong style="font-size:12.5px;color:var(--accent)">✨ 自由定制变迁创意 & 张数（AI 一键优化填充）</strong>
                  <div class="labs-pill-row" style="gap:4px">
                    ${[3, 4, 6, 8].map(n => `
                      <button type="button" class="btn btn-secondary labs-mini-btn" data-tl-count="${n}" aria-pressed="${dioramaState.tlTargetCount === n}">${n} 张</button>
                    `).join("")}
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-tl-add-frame title="手动追加一个时光帧">+ 加 1 帧</button>
                  </div>
                </div>
                <div class="labs-era-inline-row">
                  <input type="text" class="input" data-tl-custom-idea value="${esc(dioramaState.tlCustomIdea)}" placeholder="输入你的变迁脑洞（如：依次穿越樱花校园、海边冲浪、雪地滑雪、未来太空站…）">
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-tl-ai-plan ${dioramaState.tlPlanBusy ? "disabled" : ""} style="white-space:nowrap;border-color:rgba(216,242,162,0.55);color:var(--accent)">
                    ${dioramaState.tlPlanBusy ? "⏳ AI 策划中…" : `✨ AI 策划 ${dioramaState.tlTargetCount} 帧`}
                  </button>
                </div>
                <input type="text" class="input" data-tl-custom-style value="${esc(dioramaState.tlCustomStyle)}" placeholder="选填整体统一画风/变迁方式（如：皮克斯 3D 电影光影 / 日系透明水彩 / 赛博胶片质感）">
              </div>

              <div class="row" style="flex-wrap:wrap;gap:8px;padding-top:2px">
                <button type="button" class="btn btn-primary" data-tl-run-all ${dioramaState.tlBusy ? "disabled" : ""}>
                  ${(() => {
                    const cnt = getActiveTimelapseFrames().length;
                    return `✨ 一键生成全套 ${cnt} 帧${esc(tlModeObj.name)}${unitPrice ? `（约 ${core.formatPoints(unitPrice * cnt)} 积分）` : ""}`;
                  })()}
                </button>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-tl-zip ${tlReadyFrames.length === 0 ? "disabled" : ""}>📦 打包下载时光图 (ZIP)</button>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-tl-clear>🗑 清空当前时光帧</button>
              </div>
            </div>
          </div>

          <div class="labs-diorama-timelapse-grid">
            ${getActiveTimelapseFrames().map((f, fIdx) => {
              const res = dioramaState.tlResults[f.id] || {status: "idle"};
              const isGen = res.status === "generating";
              const isDone = res.status === "succeeded" && res.url;
              return `
                <article class="labs-era-shot-card">
                  <div class="row-between" style="gap:6px">
                    <div class="row" style="gap:5px;min-width:0;flex:1">
                      <input type="text" class="input" data-tl-edit-badge="${fIdx}" value="${esc(f.badge)}" style="width:62px;min-height:26px;padding:2px 6px;font-size:11px;font-weight:700;color:var(--accent)" title="编辑角标">
                      <input type="text" class="input" data-tl-edit-title="${fIdx}" value="${esc(f.title)}" style="flex:1;min-width:0;min-height:26px;padding:2px 6px;font-size:12px;font-weight:600" title="编辑标题">
                    </div>
                    ${getActiveTimelapseFrames().length > 2 ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-tl-del-frame="${fIdx}" style="padding:2px 6px;min-height:24px" title="删除此帧">×</button>` : ""}
                  </div>
                  <input type="text" class="input" data-tl-edit-visual="${fIdx}" value="${esc(f.visual)}" placeholder="描述这一帧的画面与光影演变…" style="min-height:26px;padding:3px 7px;font-size:11px;color:var(--muted)">
                  <div class="labs-era-shot-media${tlAspectClass}">
                    ${isGen
                      ? core.renderGeneratingOverlay(res.startAt || performance.now(), `演算 ${f.title}`)
                      : isDone
                        ? `<img src="${esc(res.url)}" alt="${esc(f.title)}" class="labs-zoomable" data-zoom-url="${esc(res.url)}" data-zoom-name="${esc(f.badge + "-" + f.title)}">`
                        : `<div class="labs-era-shot-placeholder">
                            <strong>${esc(f.badge)} · ${esc(f.title)}</strong>
                            <span>${esc(f.visual.slice(0, 44))}…</span>
                            ${res.status === "failed" ? `<span style="color:#ff8f99">失败：${esc(res.error || "请重试")}</span>` : ""}
                          </div>`}
                  </div>
                  <div class="row-between" style="gap:6px">
                    <button type="button" class="btn btn-secondary labs-mini-btn" data-tl-regen="${esc(f.id)}" ${dioramaState.tlBusy ? "disabled" : ""}>
                      ${isDone ? "↻ 重绘" : "✨ 生成单帧"}
                    </button>
                    ${isDone ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-tl-dl="${esc(f.id)}">下载</button>` : ""}
                  </div>
                </article>
              `;
            }).join("")}
          </div>

          <!-- 时光流逝无缝循环视频播放器 & MP4 导出 -->
          <div class="labs-diorama-cinema">
            <div class="labs-diorama-cinema-stage">
              ${tlReadyFrames.length >= 2
                ? `<canvas class="labs-diorama-cinema-canvas" width="${tlDims.w}" height="${tlDims.h}" data-tl-canvas></canvas>`
                : `<div class="labs-empty-stage">
                    <strong>🎬 时光流逝延时视频放映台</strong>
                    <p class="meta">生成至少 2 帧时光关键图后，将自动解锁无缝首尾循环延时视频预览、动态时光表盘 HUD 与一键 MP4 导出。</p>
                  </div>`}
            </div>

            <div class="labs-diorama-cinema-controls">
              <div class="row-between">
                <strong style="font-size:15px">🎬 预览并导出时光流逝视频</strong>
                <span class="labs-badge">${tlReadyFrames.length} / ${getActiveTimelapseFrames().length} 帧</span>
              </div>
              <p class="meta" style="margin:0;line-height:1.45">无缝首尾闭环跨帧融合 + 轻柔呼吸微推镜头 + 动态环形时光/气象/世纪表盘 HUD。</p>

              <div class="stack" style="gap:6px">
                <input type="range" min="0" max="1000" value="${Math.round(dioramaState.tlProgress * 1000)}" class="labs-diorama-scrubber" data-tl-scrubber ${tlReadyFrames.length < 2 ? "disabled" : ""}>
                <div class="row" style="gap:8px">
                  <button type="button" class="btn btn-secondary" style="flex:1" data-tl-play-toggle ${tlReadyFrames.length < 2 || dioramaState.tlExporting ? "disabled" : ""}>
                    ${dioramaState.tlPlaying ? "⏸ 暂停延时预览" : "▶ 播放延时预览"}
                  </button>
                </div>
              </div>

              <div class="stack" style="gap:6px">
                <span class="meta" style="font-size:12px">一轮完整轮转时长</span>
                <div class="labs-pill-row">
                  ${[
                    {val: 10, text: "舒缓 10s"},
                    {val: 8, text: "标准 8s"},
                    {val: 5, text: "轻快 5s"}
                  ].map(sp => `
                    <button type="button" class="btn btn-secondary" data-tl-dur="${sp.val}" aria-pressed="${dioramaState.tlDurationSec === sp.val}">${sp.text}</button>
                  `).join("")}
                </div>
              </div>

              <label class="labs-check">
                <input type="checkbox" data-tl-hud-opt ${dioramaState.tlShowHud ? "checked" : ""}>
                <span>显示动态时光表盘 HUD</span>
              </label>

              ${dioramaState.tlExporting ? `
                <div class="stack" style="gap:6px">
                  <div class="row-between"><span class="meta">正在编码合成延时视频…</span><strong style="font-size:12px" data-tl-export-pct>${Math.round(dioramaState.tlExportProgress * 100)}%</strong></div>
                  <div class="labs-era-progress-bar"><div class="labs-era-progress-fill" data-tl-export-fill style="width:${Math.round(dioramaState.tlExportProgress * 100)}%"></div></div>
                </div>
              ` : ""}

              <div class="labs-export-group stack">
                <button type="button" class="btn btn-primary" data-tl-export-video ${tlReadyFrames.length < 2 || dioramaState.tlExporting ? "disabled" : ""}>
                  ${dioramaState.tlExporting ? "🎬 正在实时录制导出…" : "🎬 预览并导出时光流逝视频 (MP4)"}
                </button>
                ${dioramaState.tlLastVideoUrl ? `
                  <a class="btn btn-secondary labs-mini-btn" href="${esc(dioramaState.tlLastVideoUrl)}" download="${esc(core.sanitizeName(tlModeObj.name, "时光流逝延时"))}.${esc(dioramaState.tlLastVideoExt)}" style="text-align:center;text-decoration:none">
                    ⬇ 再次下载延时视频 (.${esc(dioramaState.tlLastVideoExt)})
                  </a>
                ` : ""}
              </div>
            </div>
          </div>
        `}
      </section>
    `;

    core.bindModelSelect(host);
    core.bindZoomTriggers(host);
    bindDioramaEvents(host, core);

    if (dioramaState.tab === "diorama" && !weatherAutoInitialized && dioramaState.weatherLive === null && !dioramaState.weatherBusy) {
      weatherAutoInitialized = true;
      fetchLiveWeatherForCurrent(host, core, {silent: true, updateLandmarks: false});
    }

    if (dioramaState.tab === "timelapse" && tlReadyFrames.length >= 2) {
      preloadTimelapseImages(core, tlReadyFrames).then(() => {
        if (dioramaHost !== host || dioramaState.tab !== "timelapse") return;
        redrawTimelapseCanvasNow();
        if (dioramaState.tlPlaying) startTimelapsePlaybackLoop();
      });
    }
  }

  function bindDioramaEvents(host, core) {
    host.querySelectorAll("[data-diorama-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const nextTab = btn.dataset.dioramaTab || "diorama";
        if (nextTab === dioramaState.tab) return;
        dioramaState.tab = nextTab;
        dioramaState.tlPlaying = false;
        stopTimelapsePlayback();
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    /* ---------- Tab 1：微缩气候球事件 ---------- */
    if (dioramaState.tab === "diorama") {
      // 国内 / 国际模式切换
      host.querySelectorAll("[data-diorama-region-mode]").forEach(btn => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.dioramaRegionMode === "global" ? "global" : "china";
          if (mode === dioramaState.regionMode) return;
          dioramaState.regionMode = mode;
          if (mode === "china") {
            dioramaState.landmarks = getCuratedLandmarksForChina(dioramaState.province, dioramaState.cnCity, dioramaState.district);
          } else {
            const hit = INTL_CITIES.find(x => x.name === dioramaState.globalQuery) || INTL_CITIES[0];
            dioramaState.globalQuery = hit.name;
            dioramaState.landmarks = hit.landmarks;
          }
          core.persistLabsState();
          fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
        });
      });

      // 全国省 / 市 / 区 三级联动（变更即自动拉取实时天气并更新地标）
      host.querySelector("[data-diorama-prov]")?.addEventListener("change", e => {
        const prov = getProvinceObj(e.target.value);
        const city = prov.cities[0];
        const dist = city.districts[0];
        dioramaState.province = prov.name;
        dioramaState.cnCity = city.name;
        dioramaState.district = dist.name;
        dioramaState.landmarks = getCuratedLandmarksForChina(prov.name, city.name, dist.name);
        core.persistLabsState();
        fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
      });

      // 国内全国城市/区县快捷定位（支持搜“佛山”、“顺德”、“东莞”或任意小县城）
      const runChinaQuickSearch = () => {
        const q = String(dioramaState.cnSearchQuery || "").trim();
        if (!q) return;
        let hitProv = null, hitCity = null, hitDist = null;
        for (const p of CHINA_REGIONS) {
          for (const c of p.cities) {
            for (const d of c.districts) {
              if (d.name.includes(q) || q.includes(d.name.replace(/（.*）/, ""))) {
                hitProv = p; hitCity = c; hitDist = d; break;
              }
            }
            if (hitCity) break;
            if (c.name.includes(q) || q.includes(c.name.replace(/(市|自治州|地区|盟)$/, ""))) {
              hitProv = p; hitCity = c; hitDist = c.districts[0]; break;
            }
          }
          if (hitCity) break;
          if (p.name.includes(q)) {
            hitProv = p; hitCity = p.cities[0]; hitDist = p.cities[0].districts[0]; break;
          }
        }
        if (hitProv && hitCity && hitDist) {
          dioramaState.province = hitProv.name;
          dioramaState.cnCity = hitCity.name;
          dioramaState.district = hitDist.name;
          dioramaState.landmarks = getCuratedLandmarksForChina(hitProv.name, hitCity.name, hitDist.name);
          dioramaState.dioramaStatus = `📍 已快速定位至「${formatChinaDisplayName(hitProv.name, hitCity.name, hitDist.name)}」，正在同步实时气象…`;
          core.persistLabsState();
          fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
        } else {
          // 列表未收录的县城/古镇，自动无缝切到自由搜索模式查实时天气！
          dioramaState.regionMode = "global";
          dioramaState.globalQuery = q;
          dioramaState.landmarks = `${q}标志性建筑、人文古迹与当地特色风貌`;
          dioramaState.dioramaStatus = `📍 已为您切换到自由搜索定位「${q}」，正在获取实时气象…`;
          core.persistLabsState();
          fetchLiveWeatherForCurrent(host, core, {updateLandmarks: false});
        }
      };

      const cnSearchEl = host.querySelector("[data-diorama-cn-search]");
      cnSearchEl?.addEventListener("input", e => {
        dioramaState.cnSearchQuery = e.target.value;
      });
      cnSearchEl?.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          runChinaQuickSearch();
        }
      });
      host.querySelector("[data-diorama-cn-search-go]")?.addEventListener("click", runChinaQuickSearch);

      host.querySelector("[data-diorama-city-sel]")?.addEventListener("change", e => {
        const prov = getProvinceObj(dioramaState.province);
        const city = getCityObj(prov, e.target.value);
        const dist = city.districts[0];
        dioramaState.cnCity = city.name;
        dioramaState.district = dist.name;
        dioramaState.landmarks = getCuratedLandmarksForChina(prov.name, city.name, dist.name);
        core.persistLabsState();
        fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
      });

      host.querySelector("[data-diorama-dist]")?.addEventListener("change", e => {
        const prov = getProvinceObj(dioramaState.province);
        const city = getCityObj(prov, dioramaState.cnCity);
        const dist = getDistrictObj(city, e.target.value);
        dioramaState.district = dist.name;
        dioramaState.landmarks = getCuratedLandmarksForChina(prov.name, city.name, dist.name);
        core.persistLabsState();
        fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
      });

      // 国际城市自由搜索输入与 10 个精选预设
      const globalInput = host.querySelector("[data-diorama-global-input]");
      globalInput?.addEventListener("input", e => {
        dioramaState.globalQuery = e.target.value;
      });
      globalInput?.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
        }
      });

      host.querySelectorAll("[data-diorama-intl-city]").forEach(btn => {
        btn.addEventListener("click", () => {
          const hit = INTL_CITIES.find(c => c.name === btn.dataset.dioramaIntlCity);
          if (!hit) return;
          dioramaState.globalQuery = hit.name;
          dioramaState.temperature = hit.temp;
          dioramaState.weatherId = hit.weather;
          dioramaState.landmarks = hit.landmarks;
          core.persistLabsState();
          fetchLiveWeatherForCurrent(host, core, {updateLandmarks: true});
        });
      });

      // 手动刷新实时天气按钮
      host.querySelectorAll("[data-diorama-fetch-weather]").forEach(btn => {
        btn.addEventListener("click", () => {
          fetchLiveWeatherForCurrent(host, core, {updateLandmarks: false});
        });
      });

      const markWeatherEdited = () => {
        ++weatherFetchToken;
        dioramaState.weatherBusy = false;
        dioramaState.weatherLive = false;
        dioramaState.weatherSource = "手动创作设置";
        dioramaState.observedAt = "";
        const foot = host.querySelector(".labs-diorama-telemetry-foot");
        if (foot) foot.innerHTML = '<span>暂无实测时间</span><span class="labs-wx-source-pill is-offline">手动创作设置</span>';
      };
      host.querySelector("[data-diorama-temp-slider]")?.addEventListener("input", e => {
        markWeatherEdited();
        dioramaState.temperature = clamp(Number(e.target.value || 18), -35, 48);
        const r1 = host.querySelector("[data-diorama-temp-readout]");
        const r2 = host.querySelector("[data-diorama-temp-badge]");
        if (r1) r1.textContent = `${dioramaState.temperature}°C`;
        if (r2) r2.textContent = `${dioramaState.temperature}°C`;
        core.persistLabsState();
      });

      host.querySelector("[data-diorama-temp-slider]")?.addEventListener("change", () => renderDioramaModule(host, core));

      host.querySelectorAll("[data-diorama-weather]").forEach(btn => {
        btn.addEventListener("click", () => {
          markWeatherEdited();
          dioramaState.weatherId = btn.dataset.dioramaWeather || "sunny";
          const wx = DIORAMA_WEATHERS.find(w => w.id === dioramaState.weatherId);
          if (wx) dioramaState.conditionText = wx.label;
          core.persistLabsState();
          renderDioramaModule(host, core);
        });
      });

      host.querySelectorAll("[data-diorama-time]").forEach(btn => {
        btn.addEventListener("click", () => {
          dioramaState.timeId = btn.dataset.dioramaTime || "sunset";
          core.persistLabsState();
          renderDioramaModule(host, core);
        });
      });

      host.querySelectorAll("[data-diorama-aes]").forEach(btn => {
        btn.addEventListener("click", () => {
          dioramaState.aestheticId = btn.dataset.dioramaAes || "clay-3d";
          core.persistLabsState();
          renderDioramaModule(host, core);
        });
      });

      host.querySelector("[data-diorama-custom-aes]")?.addEventListener("input", e => {
        dioramaState.customAestheticPrompt = e.target.value;
      });
      host.querySelector("[data-diorama-custom-aes]")?.addEventListener("change", () => core.persistLabsState());

      host.querySelector("[data-diorama-aes-polish]")?.addEventListener("click", async () => {
        if (dioramaState.aestheticPolishing || dioramaState.dioramaBusy) return;
        dioramaState.aestheticPolishing = true;
        dioramaState.aestheticPolishTip = "";
        const placeTitle = getPlaqueCityTitle();
        const curAes = DIORAMA_AESTHETICS.find(a => a.id === dioramaState.aestheticId) || DIORAMA_AESTHETICS[0];
        dioramaState.dioramaStatus = `✨ 正在为「${placeTitle}」调用 AI 视觉导演优化专属微缩工艺风格…`;
        renderDioramaModule(host, core);
        try {
          const draft = String(dioramaState.customAestheticPrompt || "").trim();
          const seed = draft
            ? `城市微缩气候球主题「${placeTitle}」，用户想要的微缩工艺与材质脑洞：${draft}`
            : `城市微缩气候球主题「${placeTitle}」，请突破常规「${curAes.label}」，原创设计一款令人耳目一新的博物馆收藏级微缩模型工艺材质、底座雕刻与微距布光风格`;
          const res = await core.polishPrompt({
            prompt: seed,
            scene: "45度等距视角城市微缩气候球的独特工艺材质、底座造型、微距光影与美学风格描述"
          });
          const polished = String(res?.prompt || "").trim();
          if (!polished) throw new Error("未返回有效的优化风格提示词");
          dioramaState.customAestheticPrompt = polished;
          if (draft) dioramaState.aestheticId = "custom";
          dioramaState.aestheticPolishTip = res?.tips || "已生成全新高定微缩工艺描述，点击下方生成即可出片！";
          dioramaState.dioramaStatus = `✨ 微缩新工艺风格优化完成！${dioramaState.aestheticPolishTip}`;
          core.persistLabsState();
        } catch (err) {
          dioramaState.dioramaStatus = "AI 风格优化提示：" + (err?.message || "请先登录并确保已配置文本模型");
        } finally {
          dioramaState.aestheticPolishing = false;
          if (dioramaHost === host) renderDioramaModule(host, core);
        }
      });

      host.querySelector("[data-diorama-landmarks]")?.addEventListener("input", e => {
        dioramaState.landmarks = e.target.value;
        dioramaState.researchKey = "";
        core.persistLabsState();
      });

      host.querySelector("[data-diorama-auto-research]")?.addEventListener("change", e => {
        dioramaState.autoResearch = !!e.target.checked;
        core.persistLabsState();
      });

      host.querySelector("[data-diorama-sub-area]")?.addEventListener("input", e => {
        dioramaState.researchSubArea = e.target.value;
        dioramaState.researchKey = "";
      });

      host.querySelectorAll("[data-diorama-lm-toggle]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.dioramaLmToggle);
          const it = dioramaState.researchItems?.[idx];
          if (!it) return;
          it.selected = it.selected === false;
          const picked = dioramaState.researchItems.filter(x => x.selected !== false);
          dioramaState.landmarks = picked.map(x => x.appearance ? `${x.name}（${x.appearance}）` : x.name).join("；");
          dioramaState.researchKey = landmarkResearchKey(dioramaState);
          core.persistLabsState();
          renderDioramaModule(host, core);
        });
      });

      const runDioramaWebResearch = (form) => {
        const key = landmarkResearchKey(form);
        if (pendingLandmarkResearch.has(key)) return pendingLandmarkResearch.get(key);
        const place = getActivePlaceLabel(form);
        const subArea = form.researchSubArea.trim();
        const landmarks = form.landmarks.trim();
        const request = core.fetchStreamPlan({
          mode: "diorama-research", place, subArea, landmarks,
          message: [place, subArea, landmarks].filter(Boolean).join(" ")
        }, {title: `🌐 正在核对「${place}」地标`}).then(res => {
          const plan = res?.plan || res?.result || res;
          const items = Array.isArray(plan?.items) ? plan.items : [];
          const description = plan?.verifiedLandmarks || items.map(item => item.appearance
            ? `${item.name}（${item.appearance}）` : item.name).join("；");
          if (!description) throw new Error("未收到有效的地标资料，请重新查询。");
          const result = {
            landmarks: description, researchItems: items, researchSpatial: plan.spatialLayout || "",
            researchSources: (Array.isArray(plan.sources) ? plan.sources : []).filter(source => /^https?:\/\//i.test(source?.url)), researchSummary: plan.summary || ""
          };
          result.researchKey = landmarkResearchKey({...form, ...result});
          if (landmarkResearchKey(dioramaState) === key) {
            Object.assign(dioramaState, result);
            dioramaState.researchError = "";
            dioramaState.dioramaStatus = result.researchSources.length
              ? `已整理「${place}」的地标与来源。` : `已整理「${place}」的地标参考，未取得网页来源。`;
            core.persistLabsState();
          }
          return result;
        }).finally(() => {
          pendingLandmarkResearch.delete(key);
          if (dioramaHost === host) renderDioramaModule(host, core);
        });
        pendingLandmarkResearch.set(key, request);
        return request;
      };

      host.querySelector("[data-diorama-research]")?.addEventListener("click", async () => {
        const form = {...dioramaState};
        const request = runDioramaWebResearch(form);
        renderDioramaModule(host, core);
        try {
          await request;
        } catch (error) {
          if (landmarkResearchKey(dioramaState) !== landmarkResearchKey(form)) return;
          dioramaState.researchError = error.message;
          renderDioramaModule(host, core);
        }
      });

      host.querySelectorAll("[data-diorama-aspect]").forEach(btn => {
        btn.addEventListener("click", () => {
          dioramaState.aspect = btn.dataset.dioramaAspect || "1:1";
          core.persistLabsState();
          renderDioramaModule(host, core);
        });
      });

      // 生成 45° 微缩气候球（全异步并发，不阻塞切换城市或继续生成下一座）
      core.asyncTasks.bindBar(host, "city-diorama", item => {
        dioramaState.dioramaResultUrl = item.url;
        renderDioramaModule(host, core);
      });

      host.querySelector("[data-diorama-generate]")?.addEventListener("click", async () => {
        const placeTitle = getPlaqueCityTitle();
        const wxObj = DIORAMA_WEATHERS.find(w => w.id === dioramaState.weatherId) || DIORAMA_WEATHERS[0];
        const tmObj = DIORAMA_TIMES.find(t => t.id === dioramaState.timeId) || DIORAMA_TIMES[0];
        const aesObj = DIORAMA_AESTHETICS.find(a => a.id === dioramaState.aestheticId) || DIORAMA_AESTHETICS[0];
        const snapTemp = dioramaState.temperature;
        const snapSize = getSizeForAspect(dioramaState.aspect);

        const task = core.asyncTasks.start({
          labId: "city-diorama",
          label: `${placeTitle}·${aesObj.label}`
        });
        const form = {...dioramaState};
        const curKey = landmarkResearchKey(form);
        const needAutoResearch = dioramaState.autoResearch && dioramaState.researchKey !== curKey && String(dioramaState.landmarks || "").trim().length >= 2;
        dioramaState.dioramaStatus = needAutoResearch
          ? `🌐 正在为「${placeTitle}」联网核对真实地标外观与方位，随后自动生图（可继续并行操作）…`
          : `⚡ 已将「${placeTitle} · ${aesObj.label} · ${snapTemp}°C」加入后台异步队列，可立即切换其他城市或工艺并行生成！`;
        renderDioramaModule(host, core);

        try {
          if (needAutoResearch) {
            Object.assign(form, await runDioramaWebResearch(form));
          }
          const snapPrompt = buildDioramaPrompt(form);
          const jobs = await core.submitAiImageJobs([{
            label: `微缩气候球-${placeTitle}-${aesObj.label}`,
            prompt: snapPrompt,
            size: snapSize,
            imageIds: []
          }]);
          if (!jobs.length || !jobs[0]?.id) throw new Error("任务创建失败，请确认已登录并配置模型。");
          const done = await core.pollJobUntilDone(jobs[0].id);
          if (!done.ok || !done.url) throw new Error(done.error || "生成未完成");

          task.finish(done.url);
          dioramaState.dioramaResultUrl = done.url;
          dioramaState.dioramaHistory.unshift({
            id: makeId("dio"),
            city: placeTitle,
            temp: snapTemp,
            weatherLabel: wxObj.label,
            timeLabel: tmObj.label,
            aesLabel: aesObj.label,
            url: done.url,
            assetId: done.assetId || ""
          });
          if (dioramaState.dioramaHistory.length > 12) {
            dioramaState.dioramaHistory = dioramaState.dioramaHistory.slice(0, 12);
          }
          dioramaState.dioramaStatus = `✨ 「${placeTitle} · ${aesObj.label}」已在后台精雕完工（${task.item.elapsedSec}s）！`;
          core.persistLabsState();
        } catch (err) {
          const msg = err?.message || "请重试";
          task.fail(msg);
          dioramaState.dioramaStatus = `「${placeTitle}」生成失败：${msg}`;
        } finally {
          if (dioramaHost === host) renderDioramaModule(host, core);
        }
      });

      host.querySelector("[data-diorama-dl-cur]")?.addEventListener("click", () => {
        if (!dioramaState.dioramaResultUrl) return;
        const fname = `微缩气候球-${core.sanitizeName(getPlaqueCityTitle(), "city")}-${dioramaState.temperature}C.png`;
        triggerImageDownload(core, dioramaState.dioramaResultUrl, fname);
      });

      host.querySelector("[data-diorama-use-source]")?.addEventListener("click", async () => {
        if (!dioramaState.dioramaResultUrl) return;
        const hit = dioramaState.dioramaHistory.find(h => h.url === dioramaState.dioramaResultUrl);
        await core.applyNewSource(
          dioramaState.dioramaResultUrl,
          `${getPlaqueCityTitle()}-微缩气候球`,
          hit?.assetId || ""
        );
        dioramaState.dioramaStatus = "已将当前微缩气候球设为全站主源图，可用于 3D 样机或时光机玩法！";
        core.persistLabsState();
        if (dioramaHost === host) renderDioramaModule(host, core);
      });

      host.querySelectorAll("[data-diorama-hist]").forEach(btn => {
        btn.addEventListener("click", () => {
          const hit = dioramaState.dioramaHistory.find(h => h.id === btn.dataset.dioramaHist);
          if (!hit) return;
          dioramaState.dioramaResultUrl = hit.url;
          renderDioramaModule(host, core);
        });
      });

      host.querySelector("[data-diorama-zip]")?.addEventListener("click", async ev => {
        const btn = ev.currentTarget;
        const entries = dioramaState.dioramaHistory
          .filter(h => h && h.url)
          .map((h, i) => ({
            url: h.url,
            name: `${String(i + 1).padStart(2, "0")}-${core.sanitizeName(h.city, "city")}-${h.temp}C-${core.sanitizeName(h.weatherLabel, "wx")}`
          }));
        if (!entries.length) return;
        btn.disabled = true;
        const orig = btn.textContent;
        try {
          const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
          const cnt = await core.downloadUrlsAsZip(entries, `城市微缩气候收藏-${stamp}.zip`, msg => { btn.textContent = msg; });
          btn.textContent = `已打包 ${cnt} 座 ✓`;
          setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2200);
        } catch {
          btn.textContent = orig;
          btn.disabled = false;
        }
      });

      host.querySelector("[data-diorama-clear]")?.addEventListener("click", () => {
        dioramaState.dioramaResultUrl = "";
        dioramaState.dioramaHistory = [];
        dioramaState.dioramaStatus = "";
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
      return;
    }

    /* ---------- Tab 2：24h / 四季 / 风暴 / 百年时光机事件 ---------- */
    const tlDrop = host.querySelector("[data-tl-dropzone]");
    if (tlDrop) {
      tlDrop.addEventListener("dragover", e => {
        e.preventDefault();
        tlDrop.classList.add("is-drop-hover");
      });
      tlDrop.addEventListener("dragleave", () => tlDrop.classList.remove("is-drop-hover"));
      tlDrop.addEventListener("drop", async e => {
        e.preventDefault();
        tlDrop.classList.remove("is-drop-hover");
        const file = e.dataTransfer?.files?.[0];
        if (file && String(file.type || "").startsWith("image/")) {
          const imported = await core.importLocalImageFile(file);
          if (imported?.url) {
            dioramaState.tlBaseUrl = imported.url;
            dioramaState.tlBaseName = imported.name || file.name || "拖入风景图";
            dioramaState.tlBaseAssetId = imported.assetId || "";
            dioramaState.tlStatus = `已载入「${dioramaState.tlBaseName}」作为时光机基准图。`;
            core.persistLabsState();
            if (dioramaHost === host) renderDioramaModule(host, core);
          }
          return;
        }
        const draggedUrl = (e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "").trim();
        if (draggedUrl && (draggedUrl.startsWith("/api/assets/") || draggedUrl.startsWith("/frontend/") || draggedUrl.startsWith("data:image/"))) {
          const m = draggedUrl.match(/\/api\/assets\/([a-f0-9]{32})/);
          dioramaState.tlBaseUrl = draggedUrl;
          dioramaState.tlBaseName = "拖入风景图";
          dioramaState.tlBaseAssetId = m ? m[1] : "";
          core.persistLabsState();
          if (dioramaHost === host) renderDioramaModule(host, core);
        }
      });
    }

    host.querySelector("[data-tl-pick-modal]")?.addEventListener("click", () => {
      core.openAssetPickerModal?.({
        title: "选择时光机基准照片",
        onPick: item => {
          dioramaState.tlBaseUrl = item.url;
          dioramaState.tlBaseName = item.name || "已选照片";
          dioramaState.tlBaseAssetId = item.assetId || "";
          dioramaState.tlStatus = `已选用「${dioramaState.tlBaseName}」作为时光机基准照片。`;
          core.persistLabsState();
          core.renderStage();
        }
      });
    });

    host.querySelector("[data-tl-upload]")?.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const imported = await core.importLocalImageFile(file);
      if (imported?.url) {
        dioramaState.tlBaseUrl = imported.url;
        dioramaState.tlBaseName = imported.name || file.name || "上传风景图";
        dioramaState.tlBaseAssetId = imported.assetId || "";
        dioramaState.tlStatus = `已上传「${dioramaState.tlBaseName}」作为时光机基准图。`;
        core.persistLabsState();
        if (dioramaHost === host) renderDioramaModule(host, core);
      }
    });

    host.querySelector("[data-tl-reset-base]")?.addEventListener("click", () => {
      dioramaState.tlBaseUrl = "";
      dioramaState.tlBaseName = "";
      dioramaState.tlBaseAssetId = "";
      core.persistLabsState();
      renderDioramaModule(host, core);
    });

    host.querySelectorAll("[data-tl-pick-asset]").forEach(btn => {
      btn.addEventListener("click", () => {
        dioramaState.tlBaseUrl = btn.dataset.tlPickAsset || "";
        dioramaState.tlBaseName = btn.dataset.tlPickName || "素材库照片";
        dioramaState.tlBaseAssetId = btn.dataset.tlPickId || "";
        dioramaState.tlStatus = `已选用「${dioramaState.tlBaseName}」作为时光机基准图。`;
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    host.querySelectorAll("[data-tl-aspect]").forEach(btn => {
      btn.addEventListener("click", () => {
        dioramaState.tlAspect = btn.dataset.tlAspect || "1:1";
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    host.querySelectorAll("[data-tl-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        const m = btn.dataset.tlMode;
        if (!TIMELAPSE_MODES[m]) return;
        dioramaState.tlMode = m;
        dioramaState.tlFrames = TIMELAPSE_MODES[m].frames.map(f => ({...f}));
        dioramaState.tlTargetCount = dioramaState.tlFrames.length;
        dioramaState.tlPlaying = false;
        dioramaState.tlProgress = 0;
        stopTimelapsePlayback();
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    host.querySelectorAll("[data-tl-count]").forEach(btn => {
      btn.addEventListener("click", () => {
        const n = clamp(Number(btn.dataset.tlCount || 4), 2, 10);
        dioramaState.tlTargetCount = n;
        const cur = getActiveTimelapseFrames();
        if (cur.length < n) {
          for (let i = cur.length; i < n; i++) {
            cur.push({
              id: makeId("tlf"),
              badge: `0${i + 1}`,
              title: `时光节点 ${i + 1}`,
              visual: "保留原图主体与核心构图，呈现全新光影、季节或时空氛围演进"
            });
          }
        } else if (cur.length > n) {
          dioramaState.tlFrames = cur.slice(0, n);
        }
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    host.querySelector("[data-tl-add-frame]")?.addEventListener("click", () => {
      const cur = getActiveTimelapseFrames();
      if (cur.length >= 10) return;
      const idx = cur.length + 1;
      cur.push({
        id: makeId("tlf"),
        badge: idx < 10 ? `0${idx}` : String(idx),
        title: `自定义帧 ${idx}`,
        visual: "保留原图主体与核心构图，呈现独特光影与场景氛围流转"
      });
      dioramaState.tlTargetCount = cur.length;
      core.persistLabsState();
      renderDioramaModule(host, core);
    });

    host.querySelectorAll("[data-tl-del-frame]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.tlDelFrame);
        const cur = getActiveTimelapseFrames();
        if (cur.length <= 2 || !Number.isInteger(idx)) return;
        cur.splice(idx, 1);
        dioramaState.tlTargetCount = cur.length;
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    host.querySelectorAll("[data-tl-edit-badge]").forEach(inp => {
      inp.addEventListener("input", e => {
        const cur = getActiveTimelapseFrames()[Number(inp.dataset.tlEditBadge)];
        if (cur) cur.badge = e.target.value;
      });
      inp.addEventListener("change", () => core.persistLabsState());
    });
    host.querySelectorAll("[data-tl-edit-title]").forEach(inp => {
      inp.addEventListener("input", e => {
        const cur = getActiveTimelapseFrames()[Number(inp.dataset.tlEditTitle)];
        if (cur) cur.title = e.target.value;
      });
      inp.addEventListener("change", () => core.persistLabsState());
    });
    host.querySelectorAll("[data-tl-edit-visual]").forEach(inp => {
      inp.addEventListener("input", e => {
        const cur = getActiveTimelapseFrames()[Number(inp.dataset.tlEditVisual)];
        if (cur) cur.visual = e.target.value;
      });
      inp.addEventListener("change", () => core.persistLabsState());
    });

    host.querySelector("[data-tl-custom-idea]")?.addEventListener("input", e => {
      dioramaState.tlCustomIdea = e.target.value;
      core.persistLabsState();
    });
    host.querySelector("[data-tl-custom-style]")?.addEventListener("input", e => {
      dioramaState.tlCustomStyle = e.target.value;
      core.persistLabsState();
    });

    host.querySelector("[data-tl-ai-plan]")?.addEventListener("click", async () => {
      if (dioramaState.tlPlanBusy) return;
      const idea = String(dioramaState.tlCustomIdea || "").trim() || TIMELAPSE_MODES[dioramaState.tlMode]?.name || "四季与时空流转";
      const count = clamp(Number(dioramaState.tlTargetCount || 4), 2, 10);
      dioramaState.tlPlanBusy = true;
      dioramaState.tlStatus = `✨ 正在调用 AI 时光导演，按「${idea}」策划 ${count} 帧连贯流转脚本…`;
      renderDioramaModule(host, core);
      try {
        const res = await core.fetchStreamPlan({
          mode: "era-morph",
          timelineKind: "timelapse",
          count,
          message: `请为时光机延时流转主题「${idea}」策划正好 ${count} 个连贯演进的关键帧节点${dioramaState.tlCustomStyle ? `，整体风格为：${dioramaState.tlCustomStyle}` : ""}。`
        }, {
          title: `✨ AI 正在流式策划 ${count} 帧时光脚本`
        });
        const plan = res?.plan || res || {};
        const eras = plan.eras;
        if (!Array.isArray(eras) || eras.length !== count) throw new Error(`未返回完整的 ${count} 帧方案。`);
        dioramaState.tlMode = "custom";
        dioramaState.tlFrames = eras.map((e, i) => ({
          id: makeId("tlf"),
          badge: String(e.year || `0${i + 1}`).slice(0, 10),
          title: String(e.label || `节点 ${i + 1}`).slice(0, 16),
          visual: [e.visualDetails, e.filmStyle].filter(Boolean).join("，")
        }));
        dioramaState.tlTargetCount = dioramaState.tlFrames.length;
        dioramaState.tlStatus = `✨ AI 已为您策划完成 ${dioramaState.tlFrames.length} 帧专属时光流转脚本，可直接微调或一键生成全套！`;
        core.persistLabsState();
      } catch (err) {
        dioramaState.tlStatus = "AI 策划提示：" + (err?.message || "请检查登录状态或文本模型配置");
      } finally {
        dioramaState.tlPlanBusy = false;
        if (dioramaHost === host) renderDioramaModule(host, core);
      }
    });

    async function runTimelapseBatch(targetFrames) {
      if (!targetFrames.length || dioramaState.tlBusy) return;
      const base = getTimelapseBaseSource(core);
      if (!base.url) {
        dioramaState.tlStatus = "请先上传、拖入或点选一张风景/建筑基准图。";
        renderDioramaModule(host, core);
        return;
      }
      dioramaState.tlBusy = true;
      const now = performance.now();
      targetFrames.forEach(f => {
        dioramaState.tlResults[f.id] = {status: "generating", startAt: now, url: "", error: ""};
      });
      dioramaState.tlStatus = `⏳ 正在锁定原图机位并并发演算 ${targetFrames.length} 帧时光大片…`;
      renderDioramaModule(host, core);

      try {
        const refId = await core.ensureImageUploadedToAsset(base.url, base.name, base.assetId);
        if (dioramaState.tlBaseUrl === base.url) dioramaState.tlBaseAssetId = refId;
        const size = getSizeForAspect(dioramaState.tlAspect);
        const items = targetFrames.map(f => ({
          label: `时光机-${f.badge}-${f.title}`,
          prompt: buildTimelapsePrompt(f, dioramaState.tlMode),
          size,
          imageIds: [refId]
        }));
        const jobs = await submitJobsChunked(core, items, 12);
        if (!jobs.length) throw new Error("未能创建生图任务，请确认登录状态与可用模型。");

        let ok = 0;
        await Promise.all(targetFrames.map(async (f, idx) => {
          const job = jobs[idx];
          if (!job?.id) {
            dioramaState.tlResults[f.id] = {status: "failed", error: "未获得任务 ID"};
            return;
          }
          const done = await core.pollJobUntilDone(job.id);
          if (done.ok && done.url) {
            ok++;
            dioramaState.tlResults[f.id] = {status: "succeeded", url: done.url, assetId: done.assetId || ""};
          } else {
            dioramaState.tlResults[f.id] = {status: "failed", error: done.error || "生成失败"};
          }
          core.persistLabsState();
          if (dioramaHost === host) renderDioramaModule(host, core);
        }));

        dioramaState.tlStatus = ok > 0
          ? `✨ 时光机演算完成（${ok} / ${targetFrames.length} 帧成功）！可在下方直接预览并导出循环延时 MP4 视频。`
          : "时光机生成未成功，请查看单帧提示后重试。";
      } catch (err) {
        targetFrames.forEach(f => {
          if (dioramaState.tlResults[f.id]?.status === "generating") {
            dioramaState.tlResults[f.id] = {status: "failed", error: err?.message || "请求失败"};
          }
        });
        dioramaState.tlStatus = "时光机生成失败：" + (err?.message || "请重试");
      } finally {
        dioramaState.tlBusy = false;
        core.persistLabsState();
        if (dioramaHost === host) renderDioramaModule(host, core);
      }
    }

    host.querySelector("[data-tl-run-all]")?.addEventListener("click", () => {
      runTimelapseBatch(getActiveTimelapseFrames());
    });

    host.querySelectorAll("[data-tl-regen]").forEach(btn => {
      btn.addEventListener("click", () => {
        const f = getActiveTimelapseFrames().find(x => x.id === btn.dataset.tlRegen);
        if (f) runTimelapseBatch([f]);
      });
    });

    host.querySelectorAll("[data-tl-dl]").forEach(btn => {
      btn.addEventListener("click", () => {
        const f = getActiveTimelapseFrames().find(x => x.id === btn.dataset.tlDl);
        const res = f ? dioramaState.tlResults[f.id] : null;
        if (!f || !res?.url) return;
        triggerImageDownload(core, res.url, `时光机-${core.sanitizeName(f.badge + "-" + f.title, f.id)}.png`);
      });
    });

    host.querySelector("[data-tl-zip]")?.addEventListener("click", async ev => {
      const btn = ev.currentTarget;
      const frames = getTimelapseReadyFrames();
      if (!frames.length) return;
      btn.disabled = true;
      const orig = btn.textContent;
      try {
        const modeObj = TIMELAPSE_MODES[dioramaState.tlMode] || TIMELAPSE_MODES.daynight;
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const entries = frames.map((f, i) => ({
          url: f.url,
          name: `${String(i + 1).padStart(2, "0")}-${core.sanitizeName(f.badge, "t")}-${core.sanitizeName(f.title, "frame")}`
        }));
        const cnt = await core.downloadUrlsAsZip(entries, `${core.sanitizeName(modeObj.name, "时光机")}-${stamp}.zip`, msg => { btn.textContent = msg; });
        btn.textContent = `已打包 ${cnt} 帧 ✓`;
        setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 2200);
      } catch {
        btn.textContent = orig;
        btn.disabled = false;
      }
    });

    host.querySelector("[data-tl-clear]")?.addEventListener("click", () => {
      if (dioramaState.tlBusy) return;
      getActiveTimelapseFrames().forEach(f => delete dioramaState.tlResults[f.id]);
      dioramaState.tlPlaying = false;
      dioramaState.tlProgress = 0;
      dioramaState.tlStatus = "";
      stopTimelapsePlayback();
      core.persistLabsState();
      renderDioramaModule(host, core);
    });

    host.querySelector("[data-tl-play-toggle]")?.addEventListener("click", async () => {
      if (dioramaState.tlExporting) return;
      const frames = getTimelapseReadyFrames();
      if (frames.length < 2) return;
      dioramaState.tlPlaying = !dioramaState.tlPlaying;
      const btn = host.querySelector("[data-tl-play-toggle]");
      if (btn) btn.textContent = dioramaState.tlPlaying ? "⏸ 暂停延时预览" : "▶ 播放延时预览";
      if (dioramaState.tlPlaying) {
        await preloadTimelapseImages(core, frames);
        if (dioramaHost === host && dioramaState.tlPlaying) startTimelapsePlaybackLoop();
      } else {
        stopTimelapsePlayback();
      }
    });

    host.querySelector("[data-tl-scrubber]")?.addEventListener("input", e => {
      dioramaState.tlPlaying = false;
      stopTimelapsePlayback();
      const btn = host.querySelector("[data-tl-play-toggle]");
      if (btn) btn.textContent = "▶ 播放延时预览";
      dioramaState.tlProgress = clamp(Number(e.target.value || 0) / 1000, 0, 1);
      redrawTimelapseCanvasNow();
    });

    host.querySelectorAll("[data-tl-dur]").forEach(btn => {
      btn.addEventListener("click", () => {
        dioramaState.tlDurationSec = Number(btn.dataset.tlDur || 8);
        core.persistLabsState();
        renderDioramaModule(host, core);
      });
    });

    host.querySelector("[data-tl-hud-opt]")?.addEventListener("change", e => {
      dioramaState.tlShowHud = e.target.checked;
      core.persistLabsState();
      redrawTimelapseCanvasNow();
    });

    host.querySelector("[data-tl-export-video]")?.addEventListener("click", async () => {
      if (dioramaState.tlExporting) return;
      const frames = getTimelapseReadyFrames();
      if (frames.length < 2) return;
      dioramaState.tlPlaying = false;
      stopTimelapsePlayback();
      dioramaState.tlExporting = true;
      dioramaState.tlExportProgress = 0;
      dioramaState.tlStatus = "🎬 正在实时录制时光流逝循环延时视频…";
      renderDioramaModule(host, core);

      try {
        await preloadTimelapseImages(core, frames);
        const canvas = host.querySelector("[data-tl-canvas]") || document.createElement("canvas");
        const dims = getCanvasDimsForAspect(dioramaState.tlAspect);
        canvas.width = dims.w;
        canvas.height = dims.h;
        const ctx = canvas.getContext("2d");
        const durationMs = Math.max(3000, Math.round(dioramaState.tlDurationSec * 1000));

        const recorded = await core.recordCanvasAnimation({
          canvas,
          durationMs,
          fps: 30,
          drawFrame: p => {
            dioramaState.tlProgress = p;
            drawTimelapseFrame(ctx, canvas.width, canvas.height, frames, p, {
              showHud: dioramaState.tlShowHud
            });
          },
          onProgress: p => {
            dioramaState.tlExportProgress = p;
            const pctEl = host.querySelector("[data-tl-export-pct]");
            const fillEl = host.querySelector("[data-tl-export-fill]");
            if (pctEl) pctEl.textContent = `${Math.round(p * 100)}%`;
            if (fillEl) fillEl.style.width = `${Math.round(p * 100)}%`;
          }
        });

        if (dioramaState.tlLastVideoUrl) {
          try { URL.revokeObjectURL(dioramaState.tlLastVideoUrl); } catch {}
        }
        dioramaState.tlLastVideoUrl = recorded.url;
        dioramaState.tlLastVideoExt = recorded.ext || "mp4";
        const modeObj = TIMELAPSE_MODES[dioramaState.tlMode] || TIMELAPSE_MODES.daynight;
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        core.triggerBlobDownload(
          recorded.blob,
          `${core.sanitizeName(modeObj.name, "时光流逝延时")}-${stamp}.${dioramaState.tlLastVideoExt}`
        );
        dioramaState.tlStatus = `🎉 时光流逝延时视频导出成功（${dioramaState.tlDurationSec}s · .${dioramaState.tlLastVideoExt}），已自动开始下载！`;
      } catch (err) {
        dioramaState.tlStatus = "延时视频导出失败：" + (err?.message || "请使用新版 Chrome / Edge 重试");
      } finally {
        dioramaState.tlExporting = false;
        dioramaState.tlExportProgress = 0;
        if (dioramaHost === host) renderDioramaModule(host, core);
      }
    });
  }

  const cityDioramaModule = {
    id: "city-diorama",
    category: "magic",
    badge: "微缩气候",
    title: "城市微缩气候球 & 24h 时光机",
    desc: "全国 34 省/市/区联动实时天气 + 12 款高定微缩工艺，或把任意风景照演进为 4 大延时流逝大片",
    init(core) {
      dioramaCore = core;
      ensureModuleStyles();
    },
    render(host, core) {
      renderDioramaModule(host, core);
    },
    unmount() {
      dioramaState.tlPlaying = false;
      stopTimelapsePlayback();
      dioramaHost = null;
    },
    collectImages() {
      const list = [];
      dioramaState.dioramaHistory.forEach((h, i) => {
        if (h?.url) {
          list.push({
            url: h.url,
            name: `微缩气候球/${String(i + 1).padStart(2, "0")}-${dioramaCore ? dioramaCore.sanitizeName(h.city + "-" + h.weatherLabel, h.id) : h.id}`
          });
        }
      });
      for (const [modeKey, modeObj] of Object.entries(TIMELAPSE_MODES)) {
        modeObj.frames.forEach((f, idx) => {
          const res = dioramaState.tlResults[f.id];
          if (res?.status === "succeeded" && res.url) {
            list.push({
              url: res.url,
              name: `时光机-${modeObj.name}/${String(idx + 1).padStart(2, "0")}-${dioramaCore ? dioramaCore.sanitizeName(f.badge + "-" + f.title, f.id) : f.id}`
            });
          }
        });
      }
      return list;
    },
    clearOutputs() {
      dioramaState.dioramaResultUrl = "";
      dioramaState.dioramaHistory = [];
      dioramaState.dioramaStatus = "";
      dioramaState.tlResults = {};
      dioramaState.tlStatus = "";
      dioramaState.tlPlaying = false;
      dioramaState.tlProgress = 0;
      stopTimelapsePlayback();
    },
    getPersistData() {
      const savedTl = {};
      for (const [k, v] of Object.entries(dioramaState.tlResults || {})) {
        if (v && v.status === "succeeded" && isPersistableUrl(v.url)) {
          savedTl[k] = {status: "succeeded", url: v.url, assetId: v.assetId || ""};
        }
      }
      const savedHist = (dioramaState.dioramaHistory || [])
        .filter(h => h && isPersistableUrl(h.url))
        .slice(0, 8);
      return {
        tab: dioramaState.tab,
        regionMode: dioramaState.regionMode,
        province: dioramaState.province,
        cnCity: dioramaState.cnCity,
        district: dioramaState.district,
        globalQuery: dioramaState.globalQuery,
        city: dioramaState.city,
        temperature: dioramaState.temperature,
        feelsLike: dioramaState.feelsLike,
        humidity: dioramaState.humidity,
        windKmh: dioramaState.windKmh,
        conditionText: dioramaState.conditionText,
        weatherId: dioramaState.weatherId,
        timeId: dioramaState.timeId,
        aestheticId: dioramaState.aestheticId,
        customAestheticPrompt: dioramaState.customAestheticPrompt,
        landmarks: dioramaState.landmarks,
        aspect: dioramaState.aspect,
        dioramaResultUrl: isPersistableUrl(dioramaState.dioramaResultUrl) ? dioramaState.dioramaResultUrl : "",
        dioramaHistory: savedHist,
        tlBaseUrl: isPersistableUrl(dioramaState.tlBaseUrl) ? dioramaState.tlBaseUrl : "",
        tlBaseName: dioramaState.tlBaseName,
        tlBaseAssetId: dioramaState.tlBaseAssetId,
        tlMode: dioramaState.tlMode,
        tlFrames: dioramaState.tlFrames,
        tlCustomIdea: dioramaState.tlCustomIdea,
        tlCustomStyle: dioramaState.tlCustomStyle,
        autoResearch: dioramaState.autoResearch,
        researchSubArea: dioramaState.researchSubArea,
        tlAspect: dioramaState.tlAspect,
        tlResults: savedTl,
        tlDurationSec: dioramaState.tlDurationSec,
        tlShowHud: dioramaState.tlShowHud
      };
    },
    hydratePersistData(data) {
      if (!data || typeof data !== "object") return;
      if (data.tab === "diorama" || data.tab === "timelapse") dioramaState.tab = data.tab;
      if (data.regionMode === "china" || data.regionMode === "global") dioramaState.regionMode = data.regionMode;
      if (data.province && CHINA_REGIONS.some(p => p.name === data.province)) {
        dioramaState.province = data.province;
        const pObj = getProvinceObj(data.province);
        const cObj = getCityObj(pObj, data.cnCity);
        const dObj = getDistrictObj(cObj, data.district);
        dioramaState.cnCity = cObj.name;
        dioramaState.district = dObj.name;
      }
      if (typeof data.globalQuery === "string" && data.globalQuery.trim()) {
        dioramaState.globalQuery = data.globalQuery.trim();
      }
      if (data.city) dioramaState.city = String(data.city);
      if (typeof data.temperature === "number" && Number.isFinite(data.temperature)) {
        dioramaState.temperature = clamp(Math.round(data.temperature), -35, 48);
      }
      if (typeof data.feelsLike === "number" && Number.isFinite(data.feelsLike)) {
        dioramaState.feelsLike = Math.round(data.feelsLike);
      }
      if (typeof data.humidity === "number" && Number.isFinite(data.humidity)) {
        dioramaState.humidity = clamp(Math.round(data.humidity), 0, 100);
      }
      if (typeof data.windKmh === "number" && Number.isFinite(data.windKmh)) {
        dioramaState.windKmh = Number(data.windKmh);
      }
      if (data.conditionText) dioramaState.conditionText = String(data.conditionText);
      if (data.weatherId) dioramaState.weatherId = String(data.weatherId);
      if (data.timeId) dioramaState.timeId = String(data.timeId);
      if (data.aestheticId) {
        const legacyMap = {blindbox: "clay-3d", guofeng: "guochao-ink"};
        const mapped = legacyMap[data.aestheticId] || String(data.aestheticId);
        if (DIORAMA_AESTHETICS.some(a => a.id === mapped)) {
          dioramaState.aestheticId = mapped;
        }
      }
      if (typeof data.customAestheticPrompt === "string") dioramaState.customAestheticPrompt = data.customAestheticPrompt;
      if (typeof data.landmarks === "string") dioramaState.landmarks = data.landmarks;
      if (["1:1", "16:9", "9:16"].includes(data.aspect)) dioramaState.aspect = data.aspect;
      if (isPersistableUrl(data.dioramaResultUrl)) dioramaState.dioramaResultUrl = data.dioramaResultUrl;
      if (Array.isArray(data.dioramaHistory)) {
        dioramaState.dioramaHistory = data.dioramaHistory.filter(h => h && isPersistableUrl(h.url)).slice(0, 8);
      }
      if (isPersistableUrl(data.tlBaseUrl)) {
        dioramaState.tlBaseUrl = data.tlBaseUrl;
        dioramaState.tlBaseName = data.tlBaseName || "已保存风景图";
        dioramaState.tlBaseAssetId = data.tlBaseAssetId || "";
      }
      if (typeof data.autoResearch === "boolean") dioramaState.autoResearch = data.autoResearch;
      if (typeof data.researchSubArea === "string") dioramaState.researchSubArea = data.researchSubArea;
      if (typeof data.tlCustomIdea === "string") dioramaState.tlCustomIdea = data.tlCustomIdea;
      if (typeof data.tlCustomStyle === "string") dioramaState.tlCustomStyle = data.tlCustomStyle;
      if (Object.hasOwn(TIMELAPSE_MODES, data.tlMode)) dioramaState.tlMode = data.tlMode;
      const savedFrames = Array.isArray(data.tlFrames) && data.tlFrames.length > 0 &&
        data.tlFrames.length <= 10 && data.tlFrames.every(f => f && ["id", "badge", "title", "visual"].every(k => typeof f[k] === "string"));
      dioramaState.tlFrames = (savedFrames ? data.tlFrames : TIMELAPSE_MODES[dioramaState.tlMode].frames).map(f => ({...f}));
      dioramaState.tlTargetCount = dioramaState.tlFrames.length;
      if (["1:1", "3:4", "4:3", "16:9", "9:16"].includes(data.tlAspect)) dioramaState.tlAspect = data.tlAspect;
      if (data.tlResults && typeof data.tlResults === "object") dioramaState.tlResults = data.tlResults;
      if (Number(data.tlDurationSec) > 0) dioramaState.tlDurationSec = Number(data.tlDurationSec);
      if (typeof data.tlShowHud === "boolean") dioramaState.tlShowHud = data.tlShowHud;
    }
  };

  window.CreativeLabs.registerModule(cityDioramaModule);
})();
