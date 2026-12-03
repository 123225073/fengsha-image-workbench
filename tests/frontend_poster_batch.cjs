const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const posterCode = fs.readFileSync('frontend/poster.js', 'utf8');
const htmlCode = fs.readFileSync('frontend/index.html', 'utf8');
const mediaCode = fs.readFileSync('frontend/media.js', 'utf8');

const dispatchedRequests = [];
let planCalls = 0;

const box = {
  crypto: require('node:crypto').webcrypto,
  setInterval,
  clearInterval,
  pending: new Map(),
  identity: 'user-1',
  account: { id: 'acc-1' },
  ui: {
    route: 'poster',
    uploading: false,
    file: {},
    files: [
      { id: 'img-1', name: 'home.png', mime: 'image/png', url: '/api/assets/img-1' },
      { id: 'img-2', name: 'match.png', mime: 'image/png', url: '/api/assets/img-2' },
      { id: 'gen-1', name: 'poster-gen.png', mime: 'image/png', url: '/api/assets/gen-1' },
    ],
  },
  state: {
    uploads: {},
    projects: ['poster'],
    poster: { documentId: 'doc-1', mode: 'advisor', tracked: [], approvedKeys: [] },
  },
  live: { jobs: [], allJobs: [], imageSubmissions: new Map() },
  mediaItems: new Map(),
  workspaceProjects: { posterSwitching: () => false, posterHistory: () => '' },
  workspaceCommercial: { memoryNotice: () => '', searchSources: () => '' },
  requireAccount: () => true,
  available: () => 100,
  points: n => Number(n).toFixed(2),
  modelFor: () => ({ selected: { id: 'img-model', name: 'TestModel', price: 0.08, maxReferences: 6, tokenRates: {} } }),
  uploadDescriptor: f => ({ ...f }),
  assignFile: (slot, file) => { box.ui.file[slot] = file; box.state.uploads[slot] = file.id; },
  activeJob: job => job && ['queued', 'running', 'unknown'].includes(job.status),
  openModal: (_t, _s, _b, _ok, onConfirm) => onConfirm(),
  notify: () => {},
  save: () => {},
  render: () => {},
  poll: () => {},
  updateWallet: () => {},
  esc: String,
  button: (text, action, value) => `<button data-action="${action}" data-value="${value}">${text}</button>`,
  uploadArtwork: () => '<img />',
  rasterImage: () => '<img />',
  api: async (path, _method, body) => {
    if (path === 'poster/plan-batch') {
      planCalls++;
      const cards = Array.from({ length: body.count }, (_, i) => ({
        angle: `角度-${planCalls}-${i + 1}`,
        title: `标题-${planCalls}-${i + 1}`,
        subtitle: `卖点-${i + 1}`,
        badge: '微信搜一搜',
        styleKey: 'detail',
        formatId: body.defaultFormat || 'feed',
        imageIndexes: [1],
        prompt: `画面描述 ${planCalls}-${i + 1}`,
      }));
      return { plan: { summary: '自动识图完成', cards } };
    }
    if (path === 'jobs') {
      dispatchedRequests.push(...body.requests);
      return {
        jobs: body.requests.map((req, idx) => ({
          id: `job-${dispatchedRequests.length}-${idx}`,
          scope: 'poster',
          status: 'running',
          context: req.context,
        })),
      };
    }
    throw new Error('Unexpected API path: ' + path);
  },
};

vm.createContext(box);
vm.runInContext(posterCode, box);

(async () => {
  // 1. Default batch count is 6
  const batch = box.posterBatchState();
  assert.equal(batch.count, 6);
  assert.equal(batch.strategy, 'explore');

  // 2. Dragging right-side generated image into left ref pool & setting primary slot
  assert.equal(box.addPosterRefAsset('img-1'), true);
  assert.equal(box.addPosterRefAsset('gen-1'), true);
  assert.equal(box.posterRefEntries().length, 2);
  box.setPosterPrimarySlot('poster-reference');
  assert.equal(box.ui.file['poster-product'].id, 'gen-1');
  assert.equal(box.ui.file['poster-reference'].id, 'img-1');

  // 3. Planning 16 cards chunks into 8 + 8 with zero cap
  batch.brief = '草根的篮球推广海报';
  batch.count = 16;
  await box.posterBatchPlan('plan');
  assert.equal(planCalls, 2);
  assert.equal(batch.cards.length, 16);

  // 4. In-place refine of 16 cards keeps all 16 cards and preserves their IDs
  const originalIds = batch.cards.map(c => c.id);
  batch.followUp = '全部改成2D纯色块插画风';
  const beforeRefineCalls = planCalls;
  await box.posterBatchPlan('refine');
  assert.equal(planCalls - beforeRefineCalls, 3); // 6 + 6 + 4
  assert.equal(batch.cards.length, 16);
  assert.deepEqual(batch.cards.map(c => c.id), originalIds);

  // 5. Submitting 16 cards sends chunks of 12 + 4 directly to backend concurrency queue
  box.posterBatchStartQueue();
  await new Promise(r => setTimeout(r, 30));
  assert.equal(dispatchedRequests.length, 16);
  assert.equal(vm.runInContext('posterBatchRuntime.queuedIds.length', box), 0);

  // 6. Syncing completed jobs updates cards in place
  box.live.allJobs[0].status = 'succeeded';
  box.live.allJobs[0].assetId = 'gen-1';
  box.syncPosterBatchQueue(box.live.allJobs);
  assert.ok(batch.cards.some(c => c.assetId === 'gen-1'));

  // 6. Incremental streaming JSON parser extracts summary and completed cards mid-stream
  const partialJson = '{"summary":"识别到6张篮球小程序截图","cards":[{"angle":"场景大片","title":"来佛山组一局","subtitle":"一键约球","prompt":"夜景球场"},{"angle":"多屏展示","title":"缺人找球友';
  const parsedStream = box.extractStreamingBatchProgress(partialJson);
  assert.equal(parsedStream.summary, '识别到6张篮球小程序截图');
  assert.equal(parsedStream.cards.length, 1);
  assert.equal(parsedStream.cards[0].angle, '场景大片');

  // 7. Right-click copy image exists in both HTML menu and media.js
  assert.ok(htmlCode.includes('data-media-menu="copy"'));
  assert.ok(htmlCode.includes('data-media-action="copy"'));
  assert.ok(mediaCode.includes('async function copyImage'));

  console.log('PASS: all poster batch, streaming parser, queue, multi-ref drag, and copy-image checks passed!');
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
