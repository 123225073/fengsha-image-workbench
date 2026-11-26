const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync('frontend/workbench.js', 'utf8');
const templateCode = fs.readFileSync('frontend/ppt-templates.js', 'utf8');
function source(start, end) {
  const from = code.indexOf('function ' + start + '(');
  const to = code.indexOf('function ' + end + '(', from);
  assert.ok(from >= 0 && to > from);
  return code.slice(from, to);
}

for (const {caps, limit, existing, expectedImages, styleKey} of [
  {caps: ['generate'], limit: 0, existing: false, expectedImages: [], styleKey: undefined},
  {caps: ['generate', 'reference'], limit: 1, existing: false, expectedImages: [], styleKey: 'signal'},
  {caps: ['generate', 'reference'], limit: 1, existing: true, expectedImages: ['selected'], styleKey: undefined},
  {caps: ['generate', 'reference', 'multiReference'], limit: 2, existing: true, expectedImages: ['selected'], styleKey: 'signal'},
]) {
  const ppt = {stage: existing ? 2 : 1, outline: [['独立测试标题', '只保留已确认的内容；结论一']],
    style: '信号·技术分享', active: 0, boards: existing ? ['selected'] : [], pages: [], pageEdits: {}};
  const before = JSON.stringify(ppt);
  let captured;
  const context = vm.createContext({
    state: {ppt},
    live: {allJobs: []},
    pptLayouts: {cover: '封面'},
    pptResolutions: {'1920x1080': '1920 × 1080'},
    notify: message => { assert.fail(message); },
    visualExists: id => id === 'selected',
    modelFor: () => ({selected: {id: 'model', capabilities: caps, maxReferences: limit}}),
    confirmImages: (_, _model, requests) => { captured = requests[0]; },
  });
  vm.runInContext(templateCode + '\n' + source('pptPlan', 'compactSearchResult') + '\n' +
    source('buildPptPages', 'confirmImageTool').replace(/\basync\s*$/, ''), context);
  context.buildPptPages(existing ? 'board-redo' : 'board');
  assert.equal(JSON.stringify(ppt), before, 'template submission does not mutate outline, stage or images before confirmation');
  assert.deepEqual(Array.from(captured.imageIds), expectedImages);
  assert.equal(captured.context.pptStyleReference, styleKey);
  assert.match(captured.prompt, /独立测试标题.*[\s\S]*只保留已确认的内容/);
  assert.match(captured.prompt, /#132337[\s\S]*#70d9c0/i, 'uses the visual palette selected for the technical template');
  assert.doesNotMatch(captured.prompt, /信号·技术分享/, 'does not expose the internal template name as slide copy');
  if (styleKey) {
    assert.match(captured.prompt, new RegExp('第 ' + (existing ? '2' : '1') + ' 张输入是模板参考图'));
    assert.match(captured.prompt, /示例标题.*不要复现/);
  } else {
    assert.doesNotMatch(captured.prompt, /张输入是模板参考图/);
  }
}

const deck = {stage: 2, outline: Array.from({length: 17}, (_, i) =>
  [`第 ${i + 1} 页`, "观点 [1]\n来源：example.org/paper", i === 2 ? "section" : "points"]),
  style: "信号·技术分享", active: 0, boards: [], pages: []};
let queued;
const context = vm.createContext({
  state: {ppt: deck}, live: {allJobs: []}, pptLayouts: {points: "要点",section: "章节"},
  pptResolutions: {"1920x1080": "1920 × 1080"}, visualExists: () => false,
  modelFor: () => ({selected: {capabilities: []}}), notify: assert.fail,
  confirmImages: (_, _model, requests) => {queued = requests;}
});
vm.runInContext(templateCode + '\n' + source('pptPlan', 'compactSearchResult') + '\n' +
  source('buildPptPages', 'confirmImageTool').replace(/\basync\s*$/, ''), context);
context.buildPptPages("board");
assert.deepEqual(Array.from(queued, item => item.context.index), Array.from({length:17}, (_, i) => i));
assert.doesNotMatch(queued[0].prompt, /example\.org|观点 \[1\]/);
deck.showCitations = true;
context.buildPptPages("board");
assert.match(queued[0].prompt, /example\.org/);
deck.outlineOptions = {agenda: true, sections: true};
deck.outline = [["RAG 技术分享", "", "cover"], ["目录", "模型杜撰条目", "agenda"],
  ["为什么需要 RAG", "", "section"], ["覆盖现有痛点与收益", "", "points"],
  ["评估与选型", "", "section"], ["验证试点效果", "", "points"], ["感谢聆听", "", "closing"]];
context.buildPptPages("board");
assert.match(queued[1].prompt, /01  为什么需要 RAG\n02  评估与选型/);
assert.doesNotMatch(queued[1].prompt, /模型杜撰条目/);
assert.match(queued[2].prompt, /只显示已确认的章节序号和标题/);
assert.match(queued[4].prompt, /章节序号 02/);

deck.outline = [["长图示", "文".repeat(2000), "mechanism", "", {keyTakeaway: "判".repeat(300),
  visualPlan: {diagramType: "图".repeat(160), composition: "边".repeat(600), nodes: Array(12).fill("线".repeat(300)), emphasis: "重".repeat(600)}}]];
deck.outlineOptions = undefined;
const edit = {change: "注".repeat(1000), prompt: "补"};
deck.pageEdits = {0: edit};
const overhead = Array.from(context.pptImagePrompt(deck, 0, edit, null)).length - 1;
edit.prompt = "😀".repeat(12000 - overhead);
queued = null;
context.buildPptPages("board");
assert.equal(Array.from(queued[0].prompt).length, 12000, "compares Unicode code points with the server limit");
queued = null;
let lengthHint = "";
context.notify = message => { lengthHint = message; };
edit.prompt += "字";
context.buildPptPages("board");
assert.equal(queued, null, "an oversized submission never reaches confirmation or quote");
assert.match(lengthHint, /第 1 页.*超出上限 1 字/);

console.log('PASS: reference attachment and selected-slide priority across four model configurations');
