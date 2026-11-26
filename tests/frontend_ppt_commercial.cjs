const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function extract(file, start, end) {
  const text = fs.readFileSync(file, 'utf8');
  const from = text.indexOf(start);
  const to = end ? text.indexOf(end, from + start.length) : text.length;
  assert.ok(from >= 0 && to > from, `Failed to extract ${start} -> ${end}`);
  return text.slice(from, to);
}

(async () => {
  // 1. Stage 1 inline editing preserves images & generationId and marks stalePages
  const ppt = {
    stage: 1,
    maxStage: 3,
    active: 1,
    generationId: 'keep-this-generation',
    tracked: ['job-1'],
    outline: [
      ['年度封面', '管理层汇报', 'cover'],
      ['核心进展', '完成三大试点', 'points'],
      ['感谢聆听', '欢迎交流', 'closing'],
    ],
    boards: ['img-cover', 'img-p2', 'img-close'],
    pages: ['img-cover', 'img-p2', 'img-close'],
    boardHistory: {},
    history: {},
    pageEdits: {1: {prompt: '保持清爽蓝绿配色'}},
    textboxes: {1: [{x: 0.1, y: 0.1, w: 0.3, h: 0.1, text: '核心进展'}]},
    stalePages: {},
  };

  let saved = 0;
  let rendered = 0;
  let notifications = [];
  let capturedConfirm = null;
  let fetchPayload = null;

  const box = {
    state: {ppt},
    identity: 1,
    ui: {route: 'ppt', ocrAvailable: false, pptExport: '', pptExportResult: null, files: []},
    live: {allJobs: []},
    pending: new Map(),
    pptLayouts: {cover: '封面', agenda: '目录', section: '章节', points: '要点', comparison: '对照', process: '流程', closing: '结尾'},
    pptResolutions: {'1920x1080': '1920 × 1080'},
    crypto: {randomUUID: () => 'shifted-gen-id'},
    requireAccount: () => true,
    scopeInProgress: () => false,
    visualExists: id => Boolean(id && !String(id).startsWith('missing')),
    notify: msg => notifications.push(msg),
    save: () => { saved++; },
    render: () => { rendered++; },
    jobSeconds: () => 1,
    URL: {createObjectURL: () => 'blob:mock', revokeObjectURL: () => {}},
    setTimeout: () => {},
    document: {createElement: () => ({click: () => {}})},
    window: {scrollTo: () => {}},
    modelFor: () => ({selected: {id: 'img-model', capabilities: ['generate', 'reference', 'multiReference'], maxReferences: 3}}),
    confirmImages: (_scope, _model, requests, _cb, _tool, summary) => { capturedConfirm = {requests, summary}; },
    fetch: async (_url, opts) => {
      fetchPayload = JSON.parse(opts.body);
      return {
        ok: true,
        blob: async () => new Blob(['pptx']),
        headers: {get: key => ({'X-PPT-Slide-Count': String(fetchPayload.slides.length)}[key] || '')},
      };
    },
  };

  vm.createContext(box);
  vm.runInContext(
    fs.readFileSync('frontend/ppt-templates.js', 'utf8') + '\n' +
    extract('frontend/workbench.js', 'function pptPlan(', 'function compactSearchResult(') + '\n' +
    extract('frontend/workbench.js', 'function pptProposalRows(', 'async function refinePptOutline(') + '\n' +
    extract('frontend/workbench.js', 'function buildPptPages(', 'async function confirmImageTool(') + '\n' +
    extract('frontend/workbench.js', 'function setPptPageImage(', 'async function selectPptPageImage(') + '\n' +
    extract('frontend/workbench.js', 'async function savePpt(', 'function assetDetails('),
    box
  );

  // Simulate Stage 1 inline edit on slide 1 (index 1)
  const prevPlan = box.pptPlan(ppt);
  ppt.outline[1][1] = '完成三大试点，效率提升 42%';
  box.reconcilePptPages(ppt, prevPlan, [0, 1, 2], {preserveImages: true});

  assert.equal(ppt.boards[1], 'img-p2', 'Stage 1 inline edit must preserve existing board image');
  assert.equal(ppt.pages[1], 'img-p2', 'Stage 1 inline edit must preserve existing page image');
  assert.equal(ppt.generationId, 'keep-this-generation', 'Inline edit without order change must keep generationId');
  assert.deepEqual(Array.from(ppt.tracked), ['job-1'], 'In-flight tracked jobs must remain intact');
  assert.equal(ppt.stalePages[1], true, 'Edited slide with existing image must be tagged stale');
  assert.equal(Boolean(ppt.stalePages[0]), false, 'Untouched slide must not be tagged stale');
  assert.equal(ppt.maxStage, 3, 'Inline edit must not downgrade maxStage');

  // Regenerating slide 1 clears stale badge
  box.setPptPageImage(ppt, 1, false, 'img-p2-v2');
  assert.equal(Boolean(ppt.stalePages[1]), false, 'New slide image must clear stale flag');
  console.log('PASS: Stage 1 inline edit preserves images, generationId, and tracks stale badges');

  // 2. Stage 1 outline card mutations (duplicate, reorder, move, delete) preserve shifted images
  box.pptOutlineMutate('duplicate', 1);
  assert.equal(ppt.outline.length, 4);
  assert.equal(ppt.boards[0], 'img-cover');
  assert.equal(ppt.boards[1], 'img-p2-v2');
  assert.equal(ppt.boards[2], null, 'Duplicated slide starts without stale image');
  assert.equal(ppt.boards[3], 'img-close', 'Closing slide image shifts cleanly to index 3');

  box.pptOutlineMutate('reorder', 3, 2);
  assert.equal(ppt.outline[2][0], '感谢聆听');
  assert.equal(ppt.boards[2], 'img-close', 'Drag-and-drop reorder preserves moved slide image');

  box.pptOutlineMutate('delete', 3);
  assert.equal(ppt.outline.length, 3);
  console.log('PASS: Stage 1 outline card duplicate, reorder, and delete preserve shifted slide images');

  // 3. Pilot generation (cover + first body slide) and Style Anchor consistency
  ppt.stage = 1;
  ppt.outline = [
    ['技术架构升级', '年度汇报', 'cover'],
    ['目录', '01 背景\n02 方案', 'agenda'],
    ['现有痛点', '延迟偏高', 'points'],
    ['架构方案', '异步队列化', 'process'],
    ['感谢聆听', '欢迎交流', 'closing'],
  ];
  ppt.boards = [null, null, null, null, null];
  ppt.pages = [null, null, null, null, null];
  ppt.useStyleAnchor = true;
  ppt.style = '信号·技术分享';

  box.buildPptPages('board-pilot');
  assert.deepEqual(
    Array.from(capturedConfirm.requests, r => r.context.index),
    [0, 2],
    'Pilot mode generates cover (0) + first body slide (2), skipping agenda (1)'
  );

  // Now suppose cover (0) finished; generating remaining pages attaches cover as Style Anchor!
  ppt.boards[0] = 'cover-anchor-asset';
  box.buildPptPages('board');
  assert.equal(capturedConfirm.requests.length, 4);
  for (const req of capturedConfirm.requests) {
    assert.equal(req.context.pptStyleAnchor, 'cover-anchor-asset', 'Remaining slides bind cover as style anchor');
    assert.ok(req.imageIds.includes('cover-anchor-asset'), 'Anchor imageId is sent to image model');
    assert.match(req.prompt, /风格锚点页/, 'Prompt explicitly instructs style continuity with anchor');
  }

  // Disabling style anchor stops attaching it
  ppt.useStyleAnchor = false;
  box.buildPptPages('board');
  for (const req of capturedConfirm.requests) {
    assert.equal(req.context.pptStyleAnchor, undefined);
  }
  console.log('PASS: Pilot cover+body generation and visual Style Anchor binding work as designed');

  // 4. Inline slide copy sync back to outline (without wiping existing slide image)
  ppt.stage = 2;
  ppt.active = 2;
  ppt.boards[2] = 'body-2-img';
  box.syncPptSlideToOutline('核心瓶颈分析', '数据库写入成为主要瓶颈');
  assert.equal(ppt.outline[2][0], '核心瓶颈分析');
  assert.equal(ppt.outline[2][1], '数据库写入成为主要瓶颈');
  assert.equal(ppt.boards[2], 'body-2-img', 'Syncing copy from preview preserves existing slide image');
  assert.equal(ppt.stalePages[2], true, 'Synced slide is marked stale for optional regeneration');
  console.log('PASS: Single-slide copy sync updates outline without destroying slide visuals');

  // 5. The storyboard exports available images without silently opting into image-only fallbacks.
  await box.savePpt('editable');
  assert.equal(fetchPayload.slides.length, 2, 'Partial export includes the 2 completed slides instead of failing');
  assert.equal(fetchPayload.fallbackToImage, false, 'an unavailable OCR engine never opts the user into a fallback');
  assert.equal(fetchPayload.format, 'editable');
  assert.equal(box.ui.pptExportResult.partial, true);
  console.log('PASS: Stage 2 partial export keeps OCR failures visible');

  // 6. Stage 1 add-after with outlineOptions.agenda preserves existing agenda image & remaps collapsed state
  ppt.stage = 1;
  ppt.outlineOptions = {agenda: true, sections: false};
  ppt.outline = [
    ['封面', '', 'cover'],
    ['目录', '', 'agenda'],
    ['现状分析', '已有要点', 'points'],
    ['感谢聆听', '', 'closing'],
  ];
  ppt.boards = ['img-c', 'img-agenda', 'img-body', 'img-end'];
  ppt.pages = ['img-c', 'img-agenda', 'img-body', 'img-end'];
  ppt.stalePages = {};
  box.ui.pptOutlineCollapsed = new Set([2]);
  box.pptOutlineMutate('add-after', 1);
  assert.equal(ppt.outline.length, 5);
  assert.equal(ppt.boards[1], 'img-agenda', 'Agenda slide must preserve its image when adding a new slide');
  assert.equal(ppt.stalePages[1], true, 'Agenda slide whose auto-list changed must be flagged stale');
  assert.equal(ppt.boards[2], null, 'Newly inserted slide starts empty');
  assert.equal(ppt.boards[3], 'img-body', 'Existing body slide shifts cleanly');
  assert.equal(box.ui.pptOutlineCollapsed.has(3), true, 'Collapsed index remaps from 2 to 3 on insert');
  assert.equal(box.ui.pptOutlineCollapsed.has(2), false);
  console.log('PASS: Stage 1 mutation preserves auto-agenda image and remaps collapsed indices');

  // 7. Failed-only retry strictly queues failed indices instead of all blank slides
  ppt.stage = 2;
  ppt.boards = ['img-c', null, null, null, null];
  capturedConfirm = null;
  box.buildPptPages('board', {onlyIndices: [2]});
  assert.deepEqual(
    Array.from(capturedConfirm.requests, r => r.context.index),
    [2],
    'Retry failed must ONLY submit failed slide index [2], never untouched blank slides'
  );
  console.log('PASS: Failed-only retry strictly submits failed pages');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
