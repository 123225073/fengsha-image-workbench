const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function setup(script, lab, controls = []) {
  const modules = new Map();
  const window = {CreativeLabs: {registerModule: mod => modules.set(mod.id, mod)}};
  const document = {getElementById: () => ({})};
  const filename = path.join(__dirname, "../frontend", `creative-labs-${script}.js`);
  vm.runInNewContext(fs.readFileSync(filename, "utf8"), {window, document, TextEncoder, performance}, {filename});
  const elements = new Map(controls.map(key => [key, {
    addEventListener(type, fn) { this[type] = fn; }
  }]));
  const host = {
    isConnected: true, innerHTML: "",
    querySelector: selector => elements.get(selector) || null,
    querySelectorAll: () => []
  };
  const requests = [];
  const task = {item: {elapsedSec: 1}, finish() {}, fail() {}};
  const core = {
    state: {activeLab: lab}, getAssets: () => [], getSelectedModel: () => null,
    escapeHtml: String, sanitizeName: String, formatPoints: String, bindModelSelect() {},
    bindZoomTriggers() {}, persistLabsState() {}, renderModelSelectHtml: () => "",
    renderGeneratingOverlay: () => "", asyncTasks: {
      start: () => task, renderBar: () => "", list: () => [], countRunning: () => 0, bindBar() {}
    },
    async submitAiImageJobs(items) { requests.push(...items); return items.map(() => ({id: "sample"})); },
    async pollJobUntilDone() { return {ok: true, url: "/sample.png"}; },
    async fetchJson() { return {live: false, temperature: 15, observedAt: "sample time"}; }
  };
  const mod = modules.get(lab);
  mod.init?.(core);
  core.renderStage = () => mod.render(host, core);
  return {core, mod, host, requests, element: key => elements.get(key)};
}

test("QR input must encode the whole value before generation", async () => {
  const {core, mod, host, requests, element} = setup("visual", "qr-illusion", ["[data-qr-text]", "[data-qr-generate]"]);
  for (const value of ["", "图".repeat(45)]) {
    mod.hydratePersistData({qrText: value});
    core.renderStage();
    assert.match(host.innerHTML, /data-qr-generate disabled/);
    await element("[data-qr-generate]").click();
    assert.equal(requests.length, 0);
  }
  element("[data-qr-text]").input({target: {value: "图".repeat(44)}});
  assert.equal(element("[data-qr-generate]").disabled, false);
  assert.equal(mod.getPersistData().qrText, "图".repeat(44));
});

test("city generation preserves the original form and reuses the landmark lookup", async () => {
  const {core, host, mod, requests, element} = setup("time", "city-diorama",
    ["[data-diorama-generate]", "[data-diorama-global-input]", "[data-diorama-research]"]);
  let resolveResearch;
  let researchCalls = 0;
  core.fetchStreamPlan = () => {
    researchCalls++;
    return new Promise(resolve => { resolveResearch = resolve; });
  };
  mod.hydratePersistData({regionMode: "global", globalQuery: "东京", landmarks: "东京塔"});
  core.renderStage();
  await new Promise(setImmediate);
  assert.match(host.innerHTML, /离线参考气候/);
  assert.doesNotMatch(host.innerHTML, /sample time/);
  const research = element("[data-diorama-research]").click();
  const generation = element("[data-diorama-generate]").click();
  element("[data-diorama-global-input]").input({target: {value: "巴黎"}});
  core.state.activeLab = "era-morph";
  mod.unmount();
  host.innerHTML = "new page";
  resolveResearch({plan: {verifiedLandmarks: "东京塔红白相间", sources: []}});
  await Promise.all([generation, research]);
  assert.equal(researchCalls, 1);
  assert.equal(host.innerHTML, "new page");
  assert.equal(requests.length, 1);
  assert.match(requests[0].prompt, /东京塔红白相间/);
  assert.match(requests[0].prompt, /创作参考气候/);
  assert.doesNotMatch(requests[0].prompt, /巴黎/);
  assert.equal(mod.getPersistData().globalQuery, "巴黎");
  assert.notEqual(mod.getPersistData().landmarks, "东京塔红白相间");
});

test("infographic uses the displayed size and exact title, and makes one submission", async () => {
  const {core, mod, requests, element} = setup("canvas", "visual-infographic", ["[data-info-generate]"]);
  const saved = mod.getPersistData();
  saved.blueprint.title = "故宫博物院";
  mod.hydratePersistData(saved);
  core.pollJobUntilDone = async () => ({ok: false, error: "审核未通过"});
  core.renderStage();
  await element("[data-info-generate]").click();
  assert.equal(requests.length, 1);
  assert.equal(requests[0].size, "1024x1536");
  assert.match(requests[0].prompt, /故宫博物院/);
  assert.equal(mod.getPersistData().singleResultUrl, "");
});

test("timelapse asks for the selected number and restores each planned frame on reload", async () => {
  for (const count of [2, 4, 10]) {
    const {core, mod, element} = setup("time", "city-diorama", ["[data-tl-ai-plan]"]);
    const frames = Array.from({length: count}, (_, i) => ({
      id: `frame-${i}`, badge: String(i), title: "场景", visual: "原构图"
    }));
    mod.hydratePersistData({tab: "timelapse", tlFrames: frames});
    let request;
    core.fetchStreamPlan = async body => {
      request = body;
      return {plan: {eras: frames.map((_, i) => ({
        year: `T${i}`, label: `天色${i}`, visualDetails: `细节${i}`, filmStyle: "冷色光"
      }))}};
    };
    core.renderStage();
    await element("[data-tl-ai-plan]").click();
    assert.equal(request.timelineKind, "timelapse");
    assert.equal(request.count, count);
    const saved = mod.getPersistData();
    const reopened = setup("time", "city-diorama");
    reopened.mod.hydratePersistData(saved);
    const restored = reopened.mod.getPersistData().tlFrames;
    assert.equal(restored.length, count);
    assert.equal(restored[count - 1].badge, `T${count - 1}`);
    assert.equal(restored[count - 1].title, `天色${count - 1}`);
    assert.equal(restored[count - 1].visual, `细节${count - 1}，冷色光`);
    assert.equal(restored[count - 1].id, saved.tlFrames[count - 1].id);
  }
});

test("infographic reference goes to image generation and planning remains text-only", async () => {
  const {core, mod, requests, element} = setup("canvas", "visual-infographic", ["[data-info-plan]", "[data-info-generate]"]);
  const saved = mod.getPersistData();
  const asset = "a".repeat(32);
  mod.hydratePersistData({...saved, useSourceImage: true, refSourceMode: "custom",
    customRefUrl: "/api/assets/" + asset, customRefAssetId: asset});
  let planRequest;
  core.fetchStreamPlan = async body => { planRequest = body; return {plan: saved.blueprint}; };
  core.ensureImageUploadedToAsset = async (url, name, id) => id;
  core.renderStage();
  await element("[data-info-plan]").click();
  await element("[data-info-generate]").click();
  assert.equal(planRequest.mode, "infographic");
  assert.equal(planRequest.imageIds, undefined);
  assert.equal(planRequest.imageId, undefined);
  assert.deepEqual(Array.from(requests[0].imageIds), [asset]);
});
