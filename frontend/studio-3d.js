/* ==========================================================================
   风沙生图工作台 · 3D Interactive Visual Engine & Studio Shell Controller
   - 3D Luminous Wind-Sand Particle Field (Canvas 2D + 3D perspective)
   - Collapsible Sidebar Rail (localStorage persistence)
   - Global 3D Card Tilt & Mouse Border Spotlight + Hero Glare / Mode Flip
   - Topbar Real-time Active Tasks Capsule + Command Palette (Ctrl+K)
   - 3D Artwork Mockup Viewer (Frame / Standee / Laptop / Gift Box)
   - Fullscreen PPT Presentation Player
   ========================================================================== */

(() => {
  const prefersReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SIDEBAR_KEY = "fengsha.sidebarCollapsed";
  const TILT_SELECTOR = ".scene, .tool-card, .template-tile, .home-tool, .studio-example, .ppt-template-card";

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  /* ------------------------------------------------------------------------
     1. Collapsible Sidebar Rail (Persisted)
     ------------------------------------------------------------------------ */
  function applySidebarCollapsed(collapsed) {
    document.body.classList.toggle("sidebar-collapsed", Boolean(collapsed));
    const btn = document.getElementById("sidebar-collapse-btn");
    if (btn) btn.setAttribute("aria-expanded", String(!collapsed));
  }

  function initSidebar() {
    try {
      applySidebarCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      applySidebarCollapsed(false);
    }
  }

  function toggleSidebar() {
    const next = !document.body.classList.contains("sidebar-collapsed");
    applySidebarCollapsed(next);
    try { localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0"); } catch {}
  }

  /* ------------------------------------------------------------------------
     2. 3D Luminous Wind-Sand Particle Canvas (Brand Signature)
     ------------------------------------------------------------------------ */
  function initWindSandCanvas() {
    const canvas = document.getElementById("wind-sand-canvas");
    if (!canvas || prefersReduced()) return;
    const ctx = canvas.getContext("2d", {alpha: true});
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const COUNT = 88;
    const palette = [
      [216, 242, 162], // signature sage-lime
      [108, 232, 198], // aurora emerald
      [241, 204, 126], // warm wind-sand gold
      [182, 224, 214]  // misty highlight
    ];

    const particles = Array.from({length: COUNT}, () => ({
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 1.8,
      z: 0.25 + Math.random() * 1.45,
      vx: 0.00055 + Math.random() * 0.0011,
      vy: (Math.random() - 0.5) * 0.00035,
      phase: Math.random() * Math.PI * 2,
      size: 0.9 + Math.random() * 1.9,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function step(now) {
      if (document.hidden || prefersReduced()) {
        raf = 0;
        return;
      }
      smoothX += (mouseX - smoothX) * 0.04;
      smoothY += (mouseY - smoothY) * 0.04;
      ctx.clearRect(0, 0, width, height);

      const t = now * 0.00045;
      const focal = Math.min(width, height) * 0.85;
      const cx = width * 0.5;
      const cy = height * 0.5;

      for (const p of particles) {
        p.x += p.vx * (1.25 - p.z * 0.35);
        p.y += p.vy + Math.sin(t + p.phase + p.x * 2.2) * 0.00045;
        p.z -= 0.00055;
        if (p.x > 1.25 || p.z < 0.16) {
          p.x = -1.25 - Math.random() * 0.2;
          p.y = (Math.random() - 0.5) * 1.8;
          p.z = 1.15 + Math.random() * 0.6;
        }
        const scale = focal / (p.z * 780);
        const px = cx + (p.x + smoothX * (0.14 / p.z)) * width * 0.52 * (1 / p.z);
        const py = cy + (p.y + smoothY * (0.10 / p.z)) * height * 0.52 * (1 / p.z);
        if (px < -30 || px > width + 30 || py < -30 || py > height + 30) continue;

        const alpha = Math.max(0.05, Math.min(0.62, (1.55 - p.z) * 0.42));
        const radius = Math.max(0.7, p.size * scale * 0.9);
        const [r, g, b] = p.color;

        // Flowing wind-sand streak tail
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${r},${g},${b},${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, radius * 0.75);
        ctx.moveTo(px - radius * 7.5, py + radius * 1.2);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Luminous grain core
        ctx.beginPath();
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(step);
    }

    function start() {
      if (!raf && !document.hidden && !prefersReduced()) raf = requestAnimationFrame(step);
    }

    resize();
    window.addEventListener("resize", resize, {passive: true});
    window.addEventListener("pointermove", event => {
      if (!width || !height) return;
      mouseX = (event.clientX / width - 0.5) * 2;
      mouseY = (event.clientY / height - 0.5) * 2;
    }, {passive: true});
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
      } else {
        start();
      }
    });
    start();
  }

  /* ------------------------------------------------------------------------
     3. Global 3D Card Tilt + Mouse Border Spotlight + Hero Glare
     ------------------------------------------------------------------------ */
  let activeTiltCard = null;
  let tiltRaf = 0;
  let tiltPoint = {x: 0, y: 0};
  let lastHomeMode = "";

  function tagTiltCards() {
    document.querySelectorAll(TILT_SELECTOR).forEach(card => card.classList.add("is-tilt-card"));
    const exhibit = document.querySelector(".home-exhibit.is-holo-stage");
    if (exhibit) {
      const mode = exhibit.dataset.exhibitMode || "";
      if (lastHomeMode && lastHomeMode !== mode && !prefersReduced()) {
        exhibit.classList.add("is-flipping");
        setTimeout(() => exhibit.classList.remove("is-flipping"), 540);
      }
      lastHomeMode = mode;
    }
  }

  function initTiltEngine() {
    document.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || !finePointer() || prefersReduced()) return;

      // Update Home Hero glare coordinates
      const exhibit = event.target.closest?.(".home-exhibit.is-holo-stage");
      if (exhibit) {
        const rect = exhibit.getBoundingClientRect();
        if (rect.width && rect.height) {
          const gx = ((event.clientX - rect.left) / rect.width) * 100;
          const gy = ((event.clientY - rect.top) / rect.height) * 100;
          exhibit.style.setProperty("--glare-x", gx.toFixed(1) + "%");
          exhibit.style.setProperty("--glare-y", gy.toFixed(1) + "%");
        }
      }

      const card = event.target.closest?.(TILT_SELECTOR);
      if (card !== activeTiltCard) {
        if (activeTiltCard) {
          activeTiltCard.classList.remove("is-tilting");
          activeTiltCard.style.removeProperty("--tilt-x");
          activeTiltCard.style.removeProperty("--tilt-y");
        }
        activeTiltCard = card || null;
      }
      if (!activeTiltCard) return;
      activeTiltCard.classList.add("is-tilt-card", "is-tilting");
      tiltPoint = {x: event.clientX, y: event.clientY};
      if (tiltRaf) return;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = 0;
        if (!activeTiltCard) return;
        const rect = activeTiltCard.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const rx = (tiltPoint.x - rect.left) / rect.width;
        const ry = (tiltPoint.y - rect.top) / rect.height;
        const tiltY = ((rx - 0.5) * 9).toFixed(2);
        const tiltX = ((0.5 - ry) * 7).toFixed(2);
        activeTiltCard.style.setProperty("--tilt-x", `${tiltX}deg`);
        activeTiltCard.style.setProperty("--tilt-y", `${tiltY}deg`);
        activeTiltCard.style.setProperty("--spot-x", `${(rx * 100).toFixed(1)}%`);
        activeTiltCard.style.setProperty("--spot-y", `${(ry * 100).toFixed(1)}%`);
      });
    }, {passive: true});

    document.addEventListener("pointerleave", () => {
      if (!activeTiltCard) return;
      activeTiltCard.classList.remove("is-tilting");
      activeTiltCard.style.removeProperty("--tilt-x");
      activeTiltCard.style.removeProperty("--tilt-y");
      activeTiltCard = null;
    });
  }

  /* ------------------------------------------------------------------------
     4. Topbar Real-time Active Background Tasks Pill & Popover
     ------------------------------------------------------------------------ */
  let cachedJobs = [];

  function scopeRoute(scope) {
    return {ppt: "#ppt", poster: "#poster", image: "#image"}[scope] || "#jobs";
  }

  function updateTasksPill(jobs) {
    cachedJobs = Array.isArray(jobs) ? jobs : [];
    const pill = document.getElementById("global-tasks-pill");
    const label = document.getElementById("global-tasks-label");
    const bar = document.getElementById("global-tasks-bar");
    const popover = document.getElementById("global-tasks-popover");
    if (!pill || !label || !bar || !popover) return;

    const active = cachedJobs.filter(job => job && (job.status === "running" || job.status === "queued"));
    if (!active.length) {
      pill.hidden = true;
      popover.hidden = true;
      pill.setAttribute("aria-expanded", "false");
      return;
    }

    const runningCount = active.filter(job => job.status === "running").length;
    const queuedCount = active.length - runningCount;
    const avgProgress = Math.round(active.reduce((sum, job) => {
      const p = Number(job.progress);
      return sum + (Number.isFinite(p) && p > 0 ? p : (job.status === "running" ? 55 : 15));
    }, 0) / active.length);

    pill.hidden = false;
    label.textContent = runningCount
      ? `进行中 ${active.length} 项${queuedCount ? `（排队 ${queuedCount}）` : ""}`
      : `排队中 ${queuedCount} 项`;
    bar.style.width = `${Math.max(15, Math.min(95, avgProgress))}%`;

    popover.innerHTML = `
      <div class="row-between"><strong>活跃后台任务（${active.length}）</strong><a class="btn btn-ghost" href="/#jobs">全部任务 →</a></div>
      <div class="stack">${active.slice(0, 6).map(job => `
        <a class="tasks-live-item" href="/${scopeRoute(job.scope)}">
          <span class="tasks-live-item-head"><strong>${escapeHtml(job.label || "生成任务")}</strong><span class="meta">${job.status === "running" ? "生成中…" : "排队中"}</span></span>
          <span class="meta">${escapeHtml(job.modelName || "")}</span>
        </a>`).join("")}
      </div>`;
  }

  function initTasksPopover() {
    const pill = document.getElementById("global-tasks-pill");
    const popover = document.getElementById("global-tasks-popover");
    if (!pill || !popover) return;
    pill.addEventListener("click", event => {
      event.stopPropagation();
      const willOpen = popover.hidden;
      popover.hidden = !willOpen;
      pill.setAttribute("aria-expanded", String(willOpen));
    });
    popover.addEventListener("click", event => {
      if (event.target.closest("a")) {
        popover.hidden = true;
        pill.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", event => {
      if (!popover.hidden && !popover.contains(event.target) && event.target !== pill) {
        popover.hidden = true;
        pill.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Quick Command Palette (Ctrl+K / ⌘K)
     ------------------------------------------------------------------------ */
  const COMMANDS = [
    {label: "工作台首页", hint: "沉浸式入口与全息展台", hash: "#home"},
    {label: "AI 生图工作台", hint: "文生图 / 参考图 / GIF / SVG", hash: "#image"},
    {label: "图片编辑工作台", hint: "圈选精修 / 换背景 / 抠图 / 扩图 / 超分", hash: "#image-edit"},
    {label: "海报工作台", hint: "商业海报排版与多尺寸延展", hash: "#poster"},
    {label: "PPT 工作台", hint: "AI 大纲 / 风格锚点 / 3D 影院 / 可编辑导出", hash: "#ppt"},
    {label: "创意玩法中心", hint: "18 款 AI IP 物料 / 3D 人偶控姿 / 表情包切图 / 3D 空间搭景 / 3D 样机影棚", hash: "#labs"},
    {label: "AI 对话", hint: "图片 Agent 与创意灵感沟通", hash: "#chat"},
    {label: "全部工具", hint: "浏览所有生成与处理工具", hash: "#tools"},
    {label: "模板与案例", hint: "精选场景与商业模板库", hash: "#scenes"},
    {label: "PPT 项目管理", hint: "查看历史项目与草稿", hash: "#projects"},
    {label: "生成任务队列", hint: "监控所有后台任务状态", hash: "#jobs"},
    {label: "我的素材库", hint: "管理上传与生成的视觉素材", hash: "#assets"},
    {label: "积分与明细", hint: "查看积分余额与消耗记录", hash: "#credits"}
  ];

  function openCommandPalette() {
    const dialog = document.getElementById("command-palette-dialog");
    if (!dialog) return;
    if (dialog.open) {
      dialog.close();
      return;
    }
    if (!dialog.dataset.cmdBackdropBound) {
      dialog.dataset.cmdBackdropBound = "1";
      dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
      });
    }
    let selected = 0;
    dialog.innerHTML = `
      <h2 id="cmd-title" class="sr-only">快捷命令面板</h2>
      <div class="cmd-head"><input id="cmd-input" type="search" placeholder="输入工作台或功能名称快速跳转…" autocomplete="off" aria-label="快捷命令搜索"></div>
      <div class="cmd-list" id="cmd-list" role="listbox" aria-label="命令列表"></div>`;
    const input = dialog.querySelector("#cmd-input");
    const list = dialog.querySelector("#cmd-list");

    const filtered = () => {
      const q = input.value.trim().toLowerCase();
      return q ? COMMANDS.filter(item => (item.label + " " + item.hint).toLowerCase().includes(q)) : COMMANDS;
    };

    const draw = () => {
      const items = filtered();
      selected = Math.max(0, Math.min(selected, items.length - 1));
      list.innerHTML = items.length ? items.map((item, idx) => `
        <button type="button" class="cmd-item${idx === selected ? " is-selected" : ""}" data-cmd-hash="${item.hash}">
          <span><strong>${escapeHtml(item.label)}</strong></span><small>${escapeHtml(item.hint)}</small>
        </button>`).join("") : '<p class="meta" style="padding:12px">没有匹配的入口。</p>';
    };

    const go = hash => {
      dialog.close();
      if (hash) location.hash = hash;
    };

    input.addEventListener("input", () => { selected = 0; draw(); });
    input.addEventListener("keydown", event => {
      const items = filtered();
      if (event.key === "ArrowDown") { event.preventDefault(); selected = (selected + 1) % Math.max(1, items.length); draw(); }
      else if (event.key === "ArrowUp") { event.preventDefault(); selected = (selected - 1 + Math.max(1, items.length)) % Math.max(1, items.length); draw(); }
      else if (event.key === "Enter" && items[selected]) { event.preventDefault(); go(items[selected].hash); }
    });
    list.addEventListener("click", event => {
      const btn = event.target.closest("[data-cmd-hash]");
      if (btn) go(btn.dataset.cmdHash);
    });

    draw();
    dialog.showModal();
    input.focus();
  }

  /* ------------------------------------------------------------------------
     6. Artwork 3D Mockup Viewer (Frame / Standee / Laptop / Gift Box)
     ------------------------------------------------------------------------ */
  function buildMockupModelHtml(model, url, title) {
    const safeUrl = escapeHtml(url);
    const safeAlt = escapeHtml(title || "作品 3D 样机");
    if (model === "standee") {
      return `<div class="m3d-standee">
        <div class="m3d-standee-front"><img src="${safeUrl}" alt="${safeAlt}" draggable="false"></div>
        <div class="m3d-standee-back"></div>
        <div class="m3d-standee-right"></div>
        <div class="m3d-standee-left"></div>
        <div class="m3d-standee-base"></div>
      </div>`;
    }
    if (model === "laptop") {
      return `<div class="m3d-laptop">
        <div class="m3d-laptop-lid"><img src="${safeUrl}" alt="${safeAlt}" draggable="false"></div>
        <div class="m3d-laptop-back"></div>
        <div class="m3d-laptop-deck"></div>
      </div>`;
    }
    if (model === "box") {
      return `<div class="m3d-box">
        <div class="m3d-box-face m3d-box-front"><img src="${safeUrl}" alt="${safeAlt}" draggable="false"></div>
        <div class="m3d-box-face m3d-box-back"><img src="${safeUrl}" alt="" draggable="false"></div>
        <div class="m3d-box-face m3d-box-right"><img src="${safeUrl}" alt="" draggable="false"></div>
        <div class="m3d-box-face m3d-box-left"><img src="${safeUrl}" alt="" draggable="false"></div>
        <div class="m3d-box-face m3d-box-top"></div>
        <div class="m3d-box-face m3d-box-bottom"></div>
      </div>`;
    }
    return `<div class="m3d-frame">
      <div class="m3d-frame-front"><img src="${safeUrl}" alt="${safeAlt}" draggable="false"></div>
      <div class="m3d-frame-back"></div>
      <div class="m3d-frame-side m3d-frame-right"></div>
      <div class="m3d-frame-side m3d-frame-left"></div>
      <div class="m3d-frame-side m3d-frame-top"></div>
      <div class="m3d-frame-side m3d-frame-bottom"></div>
    </div>`;
  }

  function sanitizeDownloadName(name, fallback = "mockup-3d") {
    const cleaned = String(name || "")
      .replace(/\.[^.\/\\]+$/, "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    return cleaned || fallback;
  }

  function pickRecorderFormat() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return null;
    }
    // 明确使用 H.264 (avc1.42E01E) 导出标准 MP4；避免裸 "video/mp4" 在 Edge 下回退到无帧的 vp9-in-mp4
    const candidates = [
      {mimeType: "video/mp4;codecs=avc1.42E01E", ext: "mp4"},
      {mimeType: "", ext: "webm"}
    ];
    for (const item of candidates) {
      if (!item.mimeType || MediaRecorder.isTypeSupported(item.mimeType)) return item;
    }
    return {mimeType: "", ext: "webm"};
  }

  function formatRecTime(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const sec = String(totalSec % 60).padStart(2, "0");
    return `${min}:${sec}`;
  }

  function triggerBlobDownload(blob, filename) {
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
  }

  function openMockup(options = {}) {
    const dialog = document.getElementById("mockup-3d-dialog");
    if (!dialog) return;
    let objectUrl = "";
    const url = options.url || (options.blob ? (objectUrl = URL.createObjectURL(options.blob)) : "");
    if (!url) return;

    const title = options.title || "作品 3D 样机预览";
    const fileStem = sanitizeDownloadName(title, "3d-mockup");
    let model = ["frame", "standee", "laptop", "box", "phone", "billboard"].includes(options.preset) ? options.preset : "frame";
    let light = "starlight";
    let rx = model === "laptop" ? -14 : -10;
    let ry = model === "box" ? -32 : -24;
    let zoom = 1;
    let imgScale = 1;
    let imgOffsetX = 0;
    let imgOffsetY = 0;
    let bgBusy = false;
    let bgTickTimer = 0;
    let spinning = false;
    let spinRaf = 0;

    let engine = null;
    let resizeObserver = null;
    let recorder = null;
    let recStream = null;
    let recChunks = [];
    let recStartAt = 0;
    let recTimer = 0;
    let recMode = ""; // "free" | "orbit360"
    let recDiscard = false;
    let recFormat = pickRecorderFormat();
    let orbitRaf = 0;
    let recRenderRaf = 0;

    dialog.innerHTML = `<div class="mockup-shell">
      <div class="mockup-viewport" data-light="${light}">
        <canvas class="mockup-canvas" id="mockup-canvas" aria-label="3D 样机画布"></canvas>
        <div class="mockup-floor-shadow" aria-hidden="true" hidden></div>
        <div class="mockup-rig" id="mockup-rig" hidden></div>
        <div class="mockup-rec-badge" id="mockup-rec-badge" hidden aria-live="polite">
          <span class="mockup-rec-dot" aria-hidden="true"></span>
          <span data-rec-badge-text>REC 00:00</span>
        </div>
        <span class="mockup-hint">左键拖动 360° 自由旋转 · 滚轮缩放</span>
      </div>
      <aside class="mockup-sidebar">
        <div class="row-between"><h2 id="mockup-3d-title" style="font-size:18px">3D 样机实时预览</h2><button type="button" class="btn btn-ghost" data-mockup-close aria-label="关闭">×</button></div>
        <p class="meta" style="overflow-wrap:anywhere">${escapeHtml(title)}</p>
        <div class="stack">
          <strong style="font-size:13px">立体展示载体</strong>
          <div class="mockup-option-grid" data-mockup-models>
            <button type="button" class="btn btn-secondary" data-model="frame" aria-pressed="${model === "frame"}">悬浮画框</button>
            <button type="button" class="btn btn-secondary" data-model="standee" aria-pressed="${model === "standee"}">商业展板</button>
            <button type="button" class="btn btn-secondary" data-model="laptop" aria-pressed="${model === "laptop"}">电脑屏幕</button>
            <button type="button" class="btn btn-secondary" data-model="box" aria-pressed="${model === "box"}">精装礼盒</button>
            <button type="button" class="btn btn-secondary" data-model="phone" aria-pressed="${model === "phone"}">全面屏手机</button>
            <button type="button" class="btn btn-secondary" data-model="billboard" aria-pressed="${model === "billboard"}">户外大屏</button>
          </div>
        </div>
        <div class="stack">
          <strong style="font-size:13px">展厅光影氛围（8 款）</strong>
          <div class="mockup-option-grid" data-mockup-lights>
            <button type="button" class="btn btn-secondary" data-light-pick="starlight" aria-pressed="true">星夜冷光</button>
            <button type="button" class="btn btn-secondary" data-light-pick="warmgold" aria-pressed="false">暖金展厅</button>
            <button type="button" class="btn btn-secondary" data-light-pick="cyber" aria-pressed="false">霓虹赛博</button>
            <button type="button" class="btn btn-secondary" data-light-pick="soft" aria-pressed="false">纯净柔光</button>
            <button type="button" class="btn btn-secondary" data-light-pick="crimson" aria-pressed="false">熔岩赤金</button>
            <button type="button" class="btn btn-secondary" data-light-pick="aurora" aria-pressed="false">极光冰蓝</button>
            <button type="button" class="btn btn-secondary" data-light-pick="gallery" aria-pressed="false">暗夜画廊</button>
            <button type="button" class="btn btn-secondary" data-light-pick="holo" aria-pressed="false">赛博全息</button>
          </div>
        </div>
        <details class="mockup-fold" open>
          <summary>画面构图微调（缩放 / 居中位置）</summary>
          <div class="stack" style="margin-top:8px;gap:8px">
            <label class="field">图片大小<input type="range" min="0.5" max="2.2" step="0.05" value="1" data-mockup-img-scale></label>
            <label class="field">左右位置<input type="range" min="-0.46" max="0.46" step="0.02" value="0" data-mockup-img-x></label>
            <label class="field">上下位置<input type="range" min="-0.46" max="0.46" step="0.02" value="0" data-mockup-img-y></label>
            <button type="button" class="btn btn-ghost" style="min-height:28px;font-size:12px" data-mockup-img-reset>恢复默认居中</button>
          </div>
        </details>
        <details class="mockup-fold">
          <summary>✨ AI 生成 3D 展厅实景背景</summary>
          <div class="stack" style="margin-top:8px;gap:8px">
            <div class="mockup-option-grid" data-mockup-ai-bgs>
              <button type="button" class="btn btn-secondary" data-ai-bg="极简暗曜石当代美术馆展厅，高级聚光灯与微光大理石地面，浅景深虚化背景，无人物无文字">现代美术馆</button>
              <button type="button" class="btn btn-secondary" data-ai-bg="赛博朋克雨夜繁华都市霓虹背景，青色与品红柔焦光斑，深邃电影级散景，无人物无文字">赛博雨夜</button>
              <button type="button" class="btn btn-secondary" data-ai-bg="高奢清水混凝土极简建筑空间，温暖午后几何光影斜射，高级静物摄影背景，无人物无文字">极简建筑</button>
              <button type="button" class="btn btn-secondary" data-ai-bg="壮丽雪山金色日出云海远景，温暖晨光雾气与柔焦散景，史诗电影大片背景，无人物无文字">雪山日出</button>
            </div>
            <div class="row">
              <button type="button" class="btn btn-ghost" style="min-height:28px;font-size:12px" data-mockup-clear-bg>清除实景恢复纯光影</button>
            </div>
            <p class="meta" data-mockup-bg-status style="margin:0;font-size:12px">点击即用 AI 生成专属 3D 展厅背景，支持一起录进视频。</p>
          </div>
        </details>
        <label class="field">镜头缩放<input type="range" min="0.65" max="1.45" step="0.05" value="1" data-mockup-zoom></label>
        <div class="row">
          <button type="button" class="btn btn-secondary" data-mockup-spin aria-pressed="false">自动旋转</button>
          <button type="button" class="btn btn-ghost" data-mockup-reset>重置视角</button>
        </div>
        <div class="mockup-export-box stack">
          <strong style="font-size:13px">录屏与导出</strong>
          <div class="mockup-export-actions">
            <button type="button" class="btn btn-primary mockup-rec-btn" data-mockup-record>
              <span class="mockup-rec-icon" aria-hidden="true"></span>
              <span data-rec-btn-label>开始录屏</span>
            </button>
            <button type="button" class="btn btn-secondary" data-mockup-record-360>一键录 360°</button>
          </div>
          <button type="button" class="btn btn-ghost mockup-shot-btn" data-mockup-snapshot>导出当前视角 PNG</button>
          <div class="mockup-rec-result" data-mockup-rec-result hidden>
            <video class="mockup-rec-preview" data-mockup-rec-video controls loop muted playsinline></video>
            <div class="row-between">
              <span class="meta" data-mockup-rec-meta></span>
              <a class="btn btn-primary mockup-rec-dl-btn" data-mockup-rec-dl download>下载视频</a>
            </div>
          </div>
          <p class="meta mockup-export-status" data-mockup-status>录制仅包含纯净 3D 展厅画面，完成后可预览并一键下载。</p>
        </div>
      </aside>
    </div>`;

    const viewport = dialog.querySelector(".mockup-viewport");
    const canvas = dialog.querySelector("#mockup-canvas");
    const floorShadow = dialog.querySelector(".mockup-floor-shadow");
    const rig = dialog.querySelector("#mockup-rig");
    const zoomInput = dialog.querySelector("[data-mockup-zoom]");
    const spinBtn = dialog.querySelector("[data-mockup-spin]");
    const recBtn = dialog.querySelector("[data-mockup-record]");
    const recBtnLabel = dialog.querySelector("[data-rec-btn-label]");
    const rec360Btn = dialog.querySelector("[data-mockup-record-360]");
    const snapshotBtn = dialog.querySelector("[data-mockup-snapshot]");
    const recBadge = dialog.querySelector("#mockup-rec-badge");
    const recBadgeText = dialog.querySelector("[data-rec-badge-text]");
    const statusEl = dialog.querySelector("[data-mockup-status]");
    const recResultBox = dialog.querySelector("[data-mockup-rec-result]");
    const recVideoEl = dialog.querySelector("[data-mockup-rec-video]");
    const recMetaEl = dialog.querySelector("[data-mockup-rec-meta]");
    const recDlLink = dialog.querySelector("[data-mockup-rec-dl]");
    let lastRecUrl = "";

    const setStatus = text => {
      if (statusEl) statusEl.textContent = text;
    };

    const clearLastRec = () => {
      if (lastRecUrl) {
        URL.revokeObjectURL(lastRecUrl);
        lastRecUrl = "";
      }
      if (recVideoEl) recVideoEl.removeAttribute("src");
      if (recResultBox) recResultBox.hidden = true;
    };

    // 优先初始化原生 WebGL 3D 渲染引擎，不支持时自动降级回 CSS 3D
    if (window.Mockup3DEngine && canvas) {
      try {
        engine = new window.Mockup3DEngine(canvas);
        engine.setState({model, light, rx, ry, zoom});
        engine.loadImage(url).catch(() => {
          setStatus("作品纹理加载失败，请重试。");
        });
      } catch {
        engine = null;
      }
    }

    if (!engine) {
      if (canvas) canvas.hidden = true;
      if (floorShadow) floorShadow.hidden = false;
      if (rig) rig.hidden = false;
      if (recBtn) recBtn.disabled = true;
      if (rec360Btn) rec360Btn.disabled = true;
      if (snapshotBtn) snapshotBtn.disabled = true;
      setStatus("当前浏览器不支持 WebGL，已降级为 CSS 3D 预览（暂不支持录屏导出）。");
    } else if (!recFormat || typeof canvas.captureStream !== "function") {
      if (recBtn) recBtn.disabled = true;
      if (rec360Btn) rec360Btn.disabled = true;
      setStatus("当前浏览器不支持 MediaRecorder 录屏，仍可导出高清 PNG。");
    }

    const syncRig = (smooth = false) => {
      if (engine) {
        engine.setState({model, light, rx, ry, zoom, imgScale, imgOffsetX, imgOffsetY});
        return;
      }
      rig.classList.toggle("is-smooth", smooth);
      rig.style.setProperty("--m-rx", `${rx.toFixed(1)}deg`);
      rig.style.setProperty("--m-ry", `${ry.toFixed(1)}deg`);
      rig.style.setProperty("--m-zoom", String(zoom));
    };

    const renderModel = () => {
      if (engine) {
        engine.setState({model, light, rx, ry, zoom, imgScale, imgOffsetX, imgOffsetY});
        return;
      }
      rig.innerHTML = buildMockupModelHtml(model, url, title);
      syncRig(true);
    };

    const stopSpin = () => {
      spinning = false;
      if (spinRaf) { cancelAnimationFrame(spinRaf); spinRaf = 0; }
      spinBtn.setAttribute("aria-pressed", "false");
    };

    const stopOrbit360 = () => {
      if (orbitRaf) { cancelAnimationFrame(orbitRaf); orbitRaf = 0; }
    };

    const tickSpin = () => {
      if (!spinning || !dialog.open) return stopSpin();
      ry += 0.48;
      syncRig(false);
      spinRaf = requestAnimationFrame(tickSpin);
    };

    const updateRecUi = active => {
      recBtn.classList.toggle("is-recording", active);
      recBtn.setAttribute("aria-pressed", String(active));
      recBtnLabel.textContent = active ? "停止并下载" : "开始录屏";
      rec360Btn.disabled = active || !engine || !recFormat;
      recBadge.hidden = !active;
    };

    const cleanupStream = () => {
      if (recTimer) { clearInterval(recTimer); recTimer = 0; }
      if (recRenderRaf) { cancelAnimationFrame(recRenderRaf); recRenderRaf = 0; }
      if (recStream) {
        recStream.getTracks().forEach(t => t.stop());
        recStream = null;
      }
      recorder = null;
      recMode = "";
      stopOrbit360();
      updateRecUi(false);
    };

    const stopRecording = (discard = false) => {
      recDiscard = discard;
      stopOrbit360();
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          cleanupStream();
        }
      } else {
        cleanupStream();
      }
    };

    const startRecording = (mode = "free") => {
      if (!engine || !canvas || !recFormat || typeof canvas.captureStream !== "function") {
        setStatus("当前环境暂不支持画布录屏。");
        return false;
      }
      if (recorder && recorder.state !== "inactive") return false;

      recChunks = [];
      recDiscard = false;
      recMode = mode;

      try {
        recStream = canvas.captureStream(30);
        const recOptions = recFormat.mimeType ? {mimeType: recFormat.mimeType} : {};
        recorder = new MediaRecorder(recStream, recOptions);
      } catch (err) {
        cleanupStream();
        setStatus("启动录屏失败：" + (err?.message || "浏览器不支持当前编码"));
        return false;
      }

      recorder.ondataavailable = event => {
        if (event.data && event.data.size > 0) recChunks.push(event.data);
      };

      recorder.onerror = () => {
        cleanupStream();
        setStatus("录制过程发生异常，请重试或换用导出 PNG。");
      };

      recorder.onstop = () => {
        const chunks = recChunks;
        const shouldSave = !recDiscard && chunks.length > 0;
        const ext = recFormat?.ext || "webm";
        const mime = recFormat?.mimeType || "video/webm";
        const savedMode = recMode;
        cleanupStream();
        if (shouldSave) {
          const blob = new Blob(chunks, {type: mime});
          if (!blob.size) {
            setStatus("录制的视频为空，请重新尝试录制。");
            return;
          }
          const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
          const suffix = savedMode === "orbit360" ? "360环绕" : "3D录屏";
          const filename = `${fileStem}-${suffix}-${stamp}.${ext}`;

          clearLastRec();
          lastRecUrl = URL.createObjectURL(blob);
          if (recVideoEl) {
            recVideoEl.src = lastRecUrl;
            recVideoEl.play?.().catch(() => {});
          }
          if (recDlLink) {
            recDlLink.href = lastRecUrl;
            recDlLink.download = filename;
          }
          if (recMetaEl) {
            const kb = blob.size / 1024;
            const sizeText = kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`;
            recMetaEl.textContent = `${ext.toUpperCase()} · ${sizeText}`;
          }
          if (recResultBox) {
            recResultBox.hidden = false;
            recResultBox.scrollIntoView({behavior: "smooth", block: "nearest"});
          }

          // 尝试自动触发一次下载，同时保留显式下载按钮防浏览器拦截
          const autoA = document.createElement("a");
          autoA.href = lastRecUrl;
          autoA.download = filename;
          document.body.appendChild(autoA);
          autoA.click();
          autoA.remove();
          setStatus(`录制完成！如未自动保存，请点击上方「下载视频」。`);
        } else if (!recDiscard) {
          setStatus("未捕获到有效视频帧，请重试（录制时可拖动画面或保持窗口在前台）。");
        }
      };

      recorder.start(200);
      // 录制期间持续以 rAF 驱动 WebGL 渲染心跳，确保静止/旋转均可稳定输出帧流
      const pumpRecFrame = () => {
        if (!dialog.open || !engine || !recorder || recorder.state !== "recording") {
          recRenderRaf = 0;
          return;
        }
        engine.render();
        recRenderRaf = requestAnimationFrame(pumpRecFrame);
      };
      recRenderRaf = requestAnimationFrame(pumpRecFrame);
      recStartAt = performance.now();
      updateRecUi(true);
      recBadgeText.textContent = mode === "orbit360" ? "360° 运镜录制 00:00" : "REC 00:00";
      recTimer = setInterval(() => {
        const elapsed = performance.now() - recStartAt;
        recBadgeText.textContent = mode === "orbit360"
          ? `360° 运镜录制 ${formatRecTime(elapsed)} / 00:06`
          : `REC ${formatRecTime(elapsed)}`;
      }, 200);
      setStatus(mode === "orbit360"
        ? "正在录制 6 秒 360° 环绕运镜，完成后自动下载…"
        : "正在录制中，自由拖动旋转或切换光影都会录进去…");
      return true;
    };

    const startOrbit360Recording = () => {
      stopSpin();
      if (!startRecording("orbit360")) return;
      const durationMs = 6000;
      const startRy = ry;
      const baseRx = rx;
      const startTime = performance.now();

      const stepOrbit = now => {
        if (!dialog.open || !recorder || recorder.state !== "recording") return;
        const t = Math.min(1, (now - startTime) / durationMs);
        // 平滑缓入缓出 360° 旋转 + 轻微电影俯仰呼吸
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        ry = startRy + eased * 360;
        rx = Math.max(-75, Math.min(75, baseRx + Math.sin(t * Math.PI * 2) * 5.5));
        syncRig(false);
        if (t < 1) {
          orbitRaf = requestAnimationFrame(stepOrbit);
        } else {
          stopRecording(false);
        }
      };
      orbitRaf = requestAnimationFrame(stepOrbit);
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    viewport.addEventListener("pointerdown", event => {
      if (recMode === "orbit360") return;
      dragging = true;
      stopSpin();
      lastX = event.clientX;
      lastY = event.clientY;
      viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener("pointermove", event => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      ry += dx * 0.55;
      rx = Math.max(-75, Math.min(75, rx - dy * 0.45));
      syncRig(false);
    });
    const endDrag = () => { dragging = false; };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("wheel", event => {
      event.preventDefault();
      zoom = Math.max(0.65, Math.min(1.45, zoom - Math.sign(event.deltaY) * 0.08));
      zoomInput.value = String(zoom.toFixed(2));
      syncRig(false);
    }, {passive: false});

    dialog.querySelector("[data-mockup-models]").addEventListener("click", event => {
      const btn = event.target.closest("[data-model]");
      if (!btn) return;
      model = btn.dataset.model;
      dialog.querySelectorAll("[data-model]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
      rx = model === "laptop" ? -14 : -10;
      ry = model === "box" ? -32 : -22;
      renderModel();
    });

    dialog.querySelector("[data-mockup-lights]").addEventListener("click", event => {
      const btn = event.target.closest("[data-light-pick]");
      if (!btn) return;
      light = btn.dataset.lightPick;
      viewport.dataset.light = light;
      dialog.querySelectorAll("[data-light-pick]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
      syncRig(false);
    });

    zoomInput.addEventListener("input", () => {
      zoom = Number(zoomInput.value) || 1;
      syncRig(false);
    });

    // 画面构图微调（缩放与居中偏移）
    const imgScaleEl = dialog.querySelector("[data-mockup-img-scale]");
    const imgXEl = dialog.querySelector("[data-mockup-img-x]");
    const imgYEl = dialog.querySelector("[data-mockup-img-y]");
    imgScaleEl?.addEventListener("input", () => { imgScale = Number(imgScaleEl.value) || 1; syncRig(false); });
    imgXEl?.addEventListener("input", () => { imgOffsetX = Number(imgXEl.value) || 0; syncRig(false); });
    imgYEl?.addEventListener("input", () => { imgOffsetY = Number(imgYEl.value) || 0; syncRig(false); });
    dialog.querySelector("[data-mockup-img-reset]")?.addEventListener("click", () => {
      imgScale = 1; imgOffsetX = 0; imgOffsetY = 0;
      if (imgScaleEl) imgScaleEl.value = "1";
      if (imgXEl) imgXEl.value = "0";
      if (imgYEl) imgYEl.value = "0";
      syncRig(false);
    });

    // AI 一键生成 3D 展厅实景背景（带动态读秒）
    const bgStatusEl = dialog.querySelector("[data-mockup-bg-status]");
    dialog.querySelector("[data-mockup-clear-bg]")?.addEventListener("click", () => {
      engine?.loadBackgroundImage?.("");
      if (bgStatusEl) bgStatusEl.textContent = "已恢复纯净光影展厅。";
    });
    dialog.querySelector("[data-mockup-ai-bgs]")?.addEventListener("click", async event => {
      const btn = event.target.closest("[data-ai-bg]");
      if (!btn || bgBusy || !engine) return;
      bgBusy = true;
      const startMs = performance.now();
      const setBgStatus = txt => { if (bgStatusEl) bgStatusEl.textContent = txt; };
      bgTickTimer = setInterval(() => {
        setBgStatus(`⏳ AI 正在生成 3D 展厅实景背景… ${((performance.now() - startMs) / 1000).toFixed(1)}s`);
      }, 120);
      try {
        const catResp = await fetch("/api/catalog");
        const cat = await catResp.json();
        const models = Array.isArray(cat.imageModels) ? cat.imageModels : (Array.isArray(cat.models) ? cat.models : []);
        const modelObj = models.find(m => m && m.enabled !== false) || models[0];
        if (!modelObj) throw new Error("请先登录账号后再使用 AI 背景生成");
        const submitResp = await fetch("/api/jobs", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({
            requests: [{
              requestId: `mockup-bg-${Date.now()}`,
              scope: "image",
              label: "3D展厅实景背景",
              prompt: btn.dataset.aiBg,
              size: "1344x768",
              imageIds: [],
              modelId: modelObj.id,
              unitPrice: Number(modelObj.price) || 0,
              context: {documentId: "mockup-3d-bg", operation: "generate", tool: "text"}
            }]
          })
        });
        const submitData = await submitResp.json();
        if (!submitResp.ok) throw new Error(submitData?.error || "提交失败");
        const jobId = submitData.jobs?.[0]?.id;
        if (!jobId) throw new Error("未返回任务编号");
        let assetUrl = "";
        const deadline = Date.now() + 180_000;
        while (Date.now() < deadline && dialog.open) {
          await new Promise(r => setTimeout(r, 1800));
          const poll = await (await fetch(`/api/jobs/${jobId}`)).json();
          const job = poll?.job || poll;
          if (job?.status === "succeeded") {
            const aid = job.assetId || job.outputAssetId || job.result?.assetId || "";
            if (aid) assetUrl = `/api/assets/${aid}`;
            break;
          }
          if (job?.status === "failed" || job?.status === "canceled") {
            throw new Error(job.error || "背景生成失败");
          }
        }
        if (!assetUrl) throw new Error("背景生成超时");
        await engine.loadBackgroundImage(assetUrl);
        setBgStatus(`✨ 实景展厅已应用（耗时 ${((performance.now() - startMs) / 1000).toFixed(1)}s），现在可直接录屏！`);
      } catch (err) {
        setBgStatus("生成提示：" + (err?.message || "请确认已登录且积分充足"));
      } finally {
        if (bgTickTimer) { clearInterval(bgTickTimer); bgTickTimer = 0; }
        bgBusy = false;
      }
    });

    spinBtn.addEventListener("click", () => {
      if (recMode === "orbit360") return;
      if (spinning) { stopSpin(); return; }
      spinning = true;
      spinBtn.setAttribute("aria-pressed", "true");
      spinRaf = requestAnimationFrame(tickSpin);
    });

    dialog.querySelector("[data-mockup-reset]").addEventListener("click", () => {
      if (recMode === "orbit360") return;
      stopSpin();
      rx = model === "laptop" ? -14 : -10;
      ry = model === "box" ? -32 : -24;
      zoom = 1;
      zoomInput.value = "1";
      syncRig(true);
    });

    recBtn.addEventListener("click", () => {
      if (recorder && recorder.state === "recording") {
        stopRecording(false);
      } else {
        startRecording("free");
      }
    });

    rec360Btn.addEventListener("click", () => {
      if (recorder && recorder.state === "recording") return;
      startOrbit360Recording();
    });

    snapshotBtn.addEventListener("click", () => {
      if (!engine || !canvas) return;
      engine.render();
      canvas.toBlob(blob => {
        if (!blob) return;
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const filename = `${fileStem}-3D样机-${stamp}.png`;
        triggerBlobDownload(blob, filename);
        setStatus(`高清截图已保存：${filename}`);
      }, "image/png");
    });

    if (engine && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (!dialog.open || !engine) return;
        engine.resize();
        engine.render();
      });
      resizeObserver.observe(viewport);
    }

    if (!dialog.dataset.mockupBackdropBound) {
      dialog.dataset.mockupBackdropBound = "1";
      let pressedBackdrop = false;
      dialog.addEventListener("pointerdown", event => { pressedBackdrop = event.target === dialog; });
      dialog.addEventListener("click", event => {
        if (pressedBackdrop && event.target === dialog) dialog.close();
        pressedBackdrop = false;
      });
    }
    dialog.querySelector("[data-mockup-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      stopSpin();
      stopRecording(true);
      clearLastRec();
      if (bgTickTimer) { clearInterval(bgTickTimer); bgTickTimer = 0; }
      if (resizeObserver) { resizeObserver.disconnect(); resizeObserver = null; }
      if (engine) { engine.destroy(); engine = null; }
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }, {once: true});

    renderModel();
    dialog.showModal();
    if (engine) {
      requestAnimationFrame(() => {
        if (engine) {
          engine.resize();
          engine.render();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. PPT Fullscreen Presentation Player
     ------------------------------------------------------------------------ */
  function openPresentation(slides, startIndex = 0) {
    const dialog = document.getElementById("ppt-present-dialog");
    if (!dialog || !Array.isArray(slides) || !slides.length) return;
    let index = Math.max(0, Math.min(startIndex, slides.length - 1));

    const draw = () => {
      const item = slides[index];
      dialog.innerHTML = `<div class="ppt-present-shell">
        <div class="ppt-present-stage">
          <div class="ppt-present-slide">${item.url
            ? `<img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.title)}" draggable="false">`
            : `<div class="ppt-cinema-placeholder"><span class="num">${String(index + 1).padStart(2, "0")}</span><h2>${escapeHtml(item.title)}</h2><p class="meta">${escapeHtml(item.detail || "")}</p></div>`}</div>
        </div>
        <footer class="ppt-present-bar">
          <div class="row"><strong class="num">${index + 1} / ${slides.length}</strong><span class="meta">${escapeHtml(item.title)}</span></div>
          <div class="row">
            <button type="button" class="btn btn-secondary" data-present-step="-1" ${index === 0 ? "disabled" : ""}>← 上一页</button>
            <button type="button" class="btn btn-secondary" data-present-step="1" ${index >= slides.length - 1 ? "disabled" : ""}>下一页 →</button>
            <button type="button" class="btn btn-ghost" data-present-close>退出放映 (Esc)</button>
          </div>
        </footer>
      </div>`;
    };

    const onKey = event => {
      if (!dialog.open) return;
      if (event.key === "ArrowRight" || event.key === " " || event.key === "PageDown") {
        event.preventDefault();
        if (index < slides.length - 1) { index++; draw(); }
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        if (index > 0) { index--; draw(); }
      }
    };

    const onClick = event => {
      const step = event.target.closest("[data-present-step]");
      if (step) {
        const next = index + Number(step.dataset.presentStep);
        if (next >= 0 && next < slides.length) { index = next; draw(); }
        return;
      }
      if (event.target.closest("[data-present-close]")) dialog.close();
    };

    dialog.addEventListener("click", onClick);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", () => {
      dialog.removeEventListener("click", onClick);
      dialog.removeEventListener("keydown", onKey);
      if (document.fullscreenElement === dialog) document.exitFullscreen?.().catch(() => {});
    }, {once: true});

    draw();
    dialog.showModal();
    dialog.requestFullscreen?.().catch(() => {});
  }

  /* ------------------------------------------------------------------------
     Global Keyboard Shortcut (Ctrl+K / Cmd+K) & Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openCommandPalette();
    }
  });

  initSidebar();
  initWindSandCanvas();
  initTiltEngine();
  initTasksPopover();

  window.Studio3D = {
    onRender: () => tagTiltCards(),
    toggleSidebar,
    updateTasksPill,
    openCommandPalette,
    openMockup,
    openPresentation
  };
})();
