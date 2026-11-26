const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("frontend/app.js", "utf8");
function section(start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, start);
  return source.slice(from, to);
}

const ui = {file: {}, homeMode: "image", homePrompt: "图一的主体，图二的背景"};
const state = {uploads: {}, image: {}, ppt: {}, poster: {}};
const generation = {prompt: ""};
const notices = [];
let opened = 0;
let modal;
let uploadCount = 0;
const ctx = vm.createContext({
  ui, state, account: null, identity: 1,
  imageGeneration: () => generation, normalizeFile: file => file,
  storeFile: async file => {
    uploadCount++;
    return ctx.account ? {name: file.name, id: String(uploadCount), url: "/asset/" + uploadCount} :
      {name: file.name, localFile: file, url: "blob:" + file.name};
  },
  posterReferenceTargets: [], pptSlots: [], content: {}, document: {}, save: () => {},
  notify: text => notices.push(text), render: () => {}, saveNow: async () => {},
  saveHomeComposer: () => {}, rememberWorkbench: () => {}, openTool: () => { opened++; },
  openModal: (title, description, note, label, apply) => { modal = {title, apply}; }
});
vm.runInContext(section("const generationReferenceSlots", "const studioAssetDragType"), ctx);
vm.runInContext(section("function assignFile(", "function setEditSource("), ctx);
vm.runInContext(section("function writeReferenceOrder(", "function openModal("), ctx);
vm.runInContext(section("async function acceptFiles(", "async function sendToEditor("), ctx);
vm.runInContext(section("async function restoreGuestDraft(", "function importGuestDraft("), ctx);
vm.runInContext("var homeCreate = " + section('"home-create": () => {', '  "import-guest-draft":').replace(/^"home-create": /, "").trim().replace(/,$/, ""), ctx);
vm.runInContext("var detach = " + section('"detach-file": value => {', '  "image-ratio":').replace(/^"detach-file": /, "").trim().replace(/,$/, ""), ctx);

function slotNames(group) {
  return Array.from(vm.runInContext(group + ".map(slot => ui.file[slot]?.name).filter(Boolean)", ctx));
}

(async () => {
  const files = Array.from({length: 10}, (_, index) => ({name: "image-" + (index + 1)}));
  await ctx.acceptFiles(files, "home");
  assert.deepEqual(slotNames("homeReferenceSlots"), files.slice(0, 9).map(file => file.name));
  assert.match(notices.at(-1), /已跳过 1 个文件/);
  assert.equal(uploadCount, 9);
  ctx.detach("home2");
  await ctx.acceptFiles([files[9]], "home");
  const expected = files.filter((_, index) => index !== 1).map(file => file.name);
  assert.deepEqual(slotNames("homeReferenceSlots"), expected);

  ctx.assignFile("generation-reference", {url: "blob:previous", name: "previous"});
  ctx.homeCreate();
  assert.match(modal.title, /首页图号/);
  assert.deepEqual(slotNames("generationReferenceSlots"), ["previous"]);
  modal.apply();
  assert.deepEqual(slotNames("generationReferenceSlots"), [...expected, "previous"]);
  assert.equal(generation.prompt, ui.homePrompt);
  ctx.homeCreate();
  assert.equal(opened, 2);
  assert.deepEqual(slotNames("generationReferenceSlots"), [...expected, "previous"]);

  const guest = {homeMode: ui.homeMode, homePrompt: ui.homePrompt, generation, edit: {}, ppt: {}, poster: {},
    files: Object.entries(ui.file).filter(([, item]) => item.localFile)};
  ui.file = {};
  ctx.account = {id: 1};
  const countBeforeLogin = uploadCount;
  assert.equal(await ctx.restoreGuestDraft(guest), true);
  assert.equal(uploadCount - countBeforeLogin, 9);
  assert.deepEqual(slotNames("homeReferenceSlots"), expected);
  assert.deepEqual(slotNames("generationReferenceSlots"), expected);
  assert.equal(state.uploads.home, state.uploads["generation-reference"]);
  assert.equal(state.uploads.home9, state.uploads["generation-reference9"]);
  ctx.detach("home");
  assert.equal(state.uploads.home, state.uploads["generation-reference2"]);
  assert.equal(state.uploads.home9, undefined);
  ctx.detach("generation-reference2");
  assert.deepEqual(slotNames("generationReferenceSlots"), expected.filter((_, index) => index !== 1));
  assert.equal(state.uploads["generation-reference9"], undefined);
  console.log("PASS: nine ordered references, overflow feedback, removal, merge, repeat entry and guest login");
})().catch(error => {console.error(error); process.exitCode = 1;});
