const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const workbench = fs.readFileSync('frontend/workbench.js', 'utf8');
function section(start, end) {
  const begin = workbench.indexOf(start);
  const finish = workbench.indexOf(end, begin);
  assert.ok(begin >= 0 && finish > begin);
  return workbench.slice(begin, finish);
}
const plain = value => JSON.parse(JSON.stringify(value));
const context = vm.createContext({
  state: {}, ui: {}, live: {}, identity: 1, crypto: {randomUUID: () => 'new-generation'}, pending: new Map(),
  save() {}, render() {}, notify() {}, requireAccount: () => true, scopeInProgress: () => false,
  tokenRateText: () => '', modelFor: () => ({selected: {name: 'fixture'}}), pptLanguageRequest: () => ({history: []}),
  compactSearchResult: () => undefined, content: {querySelector: () => null}
});
vm.runInContext(fs.readFileSync('frontend/ppt-templates.js', 'utf8') + '\n' +
  section('function pptPlan(', 'function compactSearchResult(') +
  section('function pptOutlineProposal(', 'async function revisePptPrompt(') +
  section('function setPptPageImage(', 'async function selectPptPageImage(') +
  section('const pptLayouts =', 'function openManualPptOutline(') +
  section('function mergeManualPptOutline(', 'async function savePpt(') +
  section('function pptOutlineMutate(', 'function assetDetails('), context);

const meta = {keyTakeaway: '反馈改变下一轮输入', visualPlan: {
  diagramType: '反馈环', composition: '左侧输入，右侧闭环', nodes: ['输入 → 推理', '结果 → 反馈'], emphasis: '高亮反馈支路'
}};
const slide = {title: '规则依靠反馈调整', detail: '经过测试后修正规则。', chapter: '规则系统', layout: 'mechanism', ...meta};
const deck = {
  stage: 2, active: 1, generationId: 'round-a', style: '信号·技术分享', outlineOptions: {sections: false},
  outline: context.initialPptOutline([['封面', '', 'cover'], slide, ['原章节', '', 'section', '', '08'], ['结尾', '', 'closing']]),
  boards: [null, 'board-a'], pages: [null, 'final-a'], history: {1:['final-old']}, boardHistory: {1:['board-old']},
  pageEdits: {}, textboxes: {}, refineTurns: []
};
context.state.ppt = deck;
assert.deepEqual(plain(deck.outline[1]), [slide.title, slide.detail, slide.layout, slide.chapter, meta]);
assert.deepEqual(plain(context.pptOutlinePage(deck.outline[1], 1)), slide);
const oldChapter = {outline: [deck.outline[2]]};
assert.equal(context.pptPlan(oldChapter)[0].number, '08');
const chapterWithPlan = context.writePptPlanning(oldChapter.outline[0], meta);
assert.equal(chapterWithPlan[5], '08');
assert.equal(context.pptPlan({outline:[chapterWithPlan]})[0].number, '08');
assert.deepEqual(plain(context.writePptPlanning(chapterWithPlan, {})), plain(oldChapter.outline[0]));

const redraw = context.pptImagePrompt(deck, 1, {}, true, 'signal', true);
for (const term of [meta.keyTakeaway, ...Object.values(meta.visualPlan).flat(), '55%–65%', '第 2 张输入是本套',
  '第 3 张输入是模板', '严禁照抄', '禁止自行添加英文译名', '模板名称', '节点、标注、数值只取自已确认内容']) {
  assert.ok(redraw.includes(term), term);
}
assert.doesNotMatch(context.pptImagePrompt(deck, 0, {}, false), /55%–65%/);
assert.equal(deck.outline[1][1], slide.detail);
const updated = {...meta, visualPlan: {...meta.visualPlan, nodes: ['审核 → 反馈']}};
context.syncPptSlideToOutline(slide.title, slide.detail, 'architecture', updated);
assert.equal(context.pptPageImageStale(deck, 1, 'board-a'), true);
assert.equal(context.pptPageImageStale(deck, 1, 'final-old'), true);
context.setPptPageImage(deck, 1, false, 'board-b');
assert.equal(context.pptPageImageStale(deck, 1, 'board-b'), false);
assert.equal(context.pptPageImageStale(deck, 1, 'final-a'), true);
context.setPptPageImage(deck, 1, true, 'final-b');
assert.equal(Boolean(deck.stalePages[1]), false);
context.setPptPageImage(deck, 1, false, 'board-a');
assert.equal(context.pptPageImageStale(deck, 1, 'board-a'), true);
deck.stage = 1;
context.pptOutlineMutate('duplicate', 1);
deck.outline[2][4].visualPlan.nodes.push('仅副本');
assert.deepEqual(plain(deck.outline[1][4].visualPlan.nodes), ['审核 → 反馈']);
context.pptOutlineMutate('move-down', 1);
assert.equal(deck.boards[2], 'board-a');
assert.equal(context.pptPageImageStale(deck, 2, 'final-old'), true);
assert.equal(deck.boards[1], null);

const bulk = context.mergeManualPptOutline(deck.outline, [[slide.title, '手动编辑正文'], ['插入的新页', '全新内容'], ['封面', '']]);
assert.deepEqual(plain(bulk.origins), [2, null, 0]);
assert.deepEqual(plain(bulk.outline[0][4]), updated);
assert.equal(bulk.outline[1][4], undefined);
assert.deepEqual(plain(context.parsePptOutline('# 封面\n\n# 正文\n有内容', 24, deck.outline)), [['封面', ''], ['正文', '有内容']]);

(async () => {
  for (const focused of [true, false]) {
    let sent;
    const page = 3;
    context.ui.pptRefineTarget = focused ? {ppt: deck, page, draft: '优化这一页的节点'} : null;
    deck.refineDraft = '优化第 3 页节点';
    context.openModal = (_title, _model, _body, _name, confirm) => confirm();
    context.pptLanguageTask = async (_ppt, path, payload, apply) => {
      sent = {path, payload};
      const changes = [{op: 'update', page, slide: {...slide, layout: 'comparison',
        keyTakeaway: '先比较规则再评估', visualPlan: {diagramType: '双栏对照', nodes:['规则','反馈']}}}];
      apply(focused ? {refinement:{reply:'调整完毕', changes}} : {changes});
    };
    await context.refinePptOutline(!focused);
    assert.equal(sent.path, focused ? 'refine-page' : 'outline');
    assert.deepEqual(plain(sent.payload.currentOutline[page - 1].visualPlan), updated.visualPlan);
    if (focused) assert.equal(sent.payload.focusedOutline.slide.keyTakeaway, updated.keyTakeaway);
    assert.equal(deck.refineProposal.outline[page - 1][4].visualPlan.diagramType, '双栏对照');
    assert.deepEqual(plain(context.pptProposalRows(deck).filter(row => row.change).map(row => row.index)), [page - 1]);
    delete deck.refineProposal;
  }
  console.log('PASS: planning schema, old chapters, manual/AI edits, independent duplicates, ordered history and per-image redraw prompts');
})().catch(error => { console.error(error); process.exitCode = 1; });
