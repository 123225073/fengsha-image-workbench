"use strict";

const live = {
  models: [], defaults: {}, jobs: [], allJobs: [], hiddenJobs: new Set(), trash: null, operations: null, poll: null,
  jobStream: null, jobWatchRequested: false, jobUpdates: Promise.resolve(), jobVersion: 0, clock: null, pptReply: null,
  imageSubmissions: new Map(),
  catalog: async () => {
    const result = await api("catalog");
    live.models = result.models;
    live.defaults = result.defaults;
  }
};
const jobLabels = {queued: "等待执行", running: "正在生成", succeeded: "已交付", failed: "失败", unknown: "待核对", cancelled: "已取消"};
const jobFilters = [
  ["all", "全部", () => true], ["active", "进行中", activeJob],
  ["unknown", "待核对", job => job.status === "unknown"],
  ["delivered", "已交付", job => job.status === "succeeded"],
  ["ended", "失败 / 取消", job => ["failed", "cancelled"].includes(job.status)]
];
const jobPage = {filter: "all", query: "", selected: undefined, detail: null, request: null, checking: new Set(), error: ""};

function modelFor(kind, capability, value) {
  const required = capability ? [capability].flat() : [];
  const options = live.models.filter(model => model.kind === kind && required.every(item => model.capabilities.includes(item)));
  const selected = options.find(model => model.id === value) || options.find(model => model.id === live.defaults[kind]) || options[0];
  return {options, selected};
}

function tokenRateText(model) {
  const rates = model?.tokenRates;
  return rates ? `输入 ${points(rates.input)} / 输出 ${points(rates.output)} 积分每百万 Token` : "待设置 Token 单价";
}

function contextWindowText(model) {
  const size = Number(model?.contextWindowTokens || 65536).toLocaleString();
  return model?.contextWindowSource === "configured" ? `上下文 ${size} Token` : `上下文容量未确认，暂按 ${size} Token 保守估算`;
}

function tokenBillingText(billing) {
  if (billing?.status === "unknown") return "上游用量待核对，预留积分暂未结算。";
  if (billing?.usage) return `输入 ${billing.usage.input} / 输出 ${billing.usage.output} Token · 实扣 ${points(billing.charged)} 积分`;
  return "";
}

function modelSelect(field, kind, capability, value, name = "生成模型") {
  const {options, selected} = modelFor(kind, capability, value);
  return `<label class="field">${name}<select class="input" data-field="${field}" ${options.length ? "" : "disabled"}>
    ${options.map(model => `<option value="${esc(model.id)}" ${selected?.id === model.id ? "selected" : ""}>${esc(model.name)} · ${kind === "image" ? points(model.price) + " 积分/张" : tokenRateText(model)}</option>`).join("") || "<option>暂无支持此操作的已上架模型</option>"}</select>${kind === "chat" && selected ? `<small>${contextWindowText(selected)}。长对话自动整理摘要，摘要用量计入本轮。</small>` : ""}</label>`;
}

function requireAccount(continuation = null) {
  if (account) return true;
  openAuth("login", "", continuation);
  return false;
}

function scopeInProgress(scope) {
  return pending.has(scope) || (["ppt", "poster"].includes(scope) && Boolean(state[scope].documentId) && live.allJobs.some(job => activeJob(job)
    && job.scope === scope && job.context?.documentId === state[scope].documentId
    && (scope !== "ppt" || job.context.generationId === state.ppt.generationId)));
}

function imageCapability(tool, count) {
  if (tool === "mask") return count > 1 ? ["mask", "multiReference"] : "mask";
  if (count > 1) return "multiReference";
  if (count || !["text", "batch"].includes(tool)) return "reference";
  return "generate";
}

function referenceUsesSource(tool) {
  return !isGenerationTool(tool);
}

function imageReferenceLimit(tool = imageDraft().tool) {
  const draft = isGenerationTool(tool) ? imageGeneration() : state.image;
  const gif = isGenerationTool(tool) && ui.route === "image" && studioFormat() === "gif";
  const count = imageInputs(tool).length;
  const capability = gif ? nativeStudioCapability("gif", Math.max(1, count)) : imageCapability(tool, count);
  const {selected} = modelFor("image", capability, gif ? nativeStudioDraft("gif").model : draft.model);
  if (!selected) return 9 - Number(referenceUsesSource(tool));
  if (!selected.capabilities.includes("reference")) return 0;
  const maximum = selected.capabilities.includes("multiReference") ? selected.maxReferences : 1;
  return maximum - Number(referenceUsesSource(tool));
}

function availableReferenceSlots(tool = imageDraft().tool) {
  const slots = isGenerationTool(tool) ? generationReferenceSlots : referenceSlots;
  const free = slots.filter(slot => !ui.file[slot]);
  return free.slice(0, Math.max(0, imageReferenceLimit(tool) - (slots.length - free.length)));
}

function imageInputs(tool = imageDraft().tool) {
  if (tool === "text") return [];
  const source = referenceUsesSource(tool) ? ui.file.image : null;
  const slots = isGenerationTool(tool) ? generationReferenceSlots : referenceSlots;
  const refs = ["expand", "cutout", "upscale"].includes(tool) ? [] : slots.map(key => ui.file[key]).filter(Boolean);
  return [...new Set([source?.id, ...refs.map(item => item.id)].filter(Boolean))];
}

function imageAttemptContext(operation = ui.route === "image-edit" ? "edit" : "generate") {
  return {owner: identity, draft: state.image, operation, format: operation === "generate" ? studioFormat() : "still"};
}

function setImageFeedback(context, title, reason = "", jobs = []) {
  if (identity !== context.owner || state.image !== context.draft) return;
  live.imageFeedback = {...context, title, reason, ids: jobs.map(job => job.id)};
  const activity = content.querySelector("[data-generation-activity]");
  if (activity) activity.innerHTML = generationActivity(studioFormat());
  const summary = content.querySelector('[data-job-summary="image"]');
  if (summary) {
    summary.innerHTML = scopeStatusMarkup("image", summary.dataset.jobOperation);
    summary.hidden = !summary.innerHTML;
  }
}

function imageNotSubmitted(message) {
  setImageFeedback(imageAttemptContext(), "本次未提交", message);
  return notify(message);
}

function imageFeedbackMarkup(operation, format = "still") {
  const latest = live.imageFeedback;
  if (!latest || latest.owner !== identity || latest.draft !== state.image ||
      latest.operation !== operation || latest.format !== format) return "";
  let {title, reason} = latest;
  let failed;
  if (latest.ids.length) {
    const jobs = live.allJobs.filter(job => latest.ids.includes(job.id));
    failed = jobs.find(hasJobError);
    const states = Object.entries(jobLabels).map(([status, label]) => {
      const count = jobs.filter(job => job.status === status).length;
      return count ? label + " " + count + " 张" : "";
    }).filter(Boolean);
    title = "本次提交 · " + (states.join("，") || "已入队");
    reason = [latest.reason, failed?.error].filter(Boolean).join(" ");
  }
  return `<div class="notice workbench-job-note" role="status"><div><strong>${esc(title)}</strong>${reason ? `<p>${esc(reason)}</p>` : ""}</div>${failed ? jobErrorLink(failed) : ""}</div>`;
}

function requestImage() {
  if (ui.uploading) return imageNotSubmitted("正在添加素材，请稍等。");
  if (!requireAccount(requestImage)) return;
  const image = imageDraft();
  const generation = isGenerationTool(image.tool);
  if (image.tool === "extract") return readImageText();
  if (image.tool === "upscale") {
    if (!ui.file.image?.id) return imageNotSubmitted("请上传原图，或在素材库选用一张原图。");
    return confirmImageTool("upscale_image", {sourceId: ui.file.image.id, method: image.upscaleMethod || "local",
      target: image.upscaleTarget || "2"}, null, {operation: "edit"});
  }
  const size = outputSize(image);
  if (!size) return imageNotSubmitted(outputSummary(image));
  if (image.tool === "crop") return cropImage(size);
  const sourceId = generation ? null : ui.file.image?.id;
  if (!generation && !sourceId) return imageNotSubmitted("请上传原图，或在素材库选用一张原图。");
  const regions = image.tool === "mask" ? workspaceRegions.payload().filter(region => region.note || region.referenceId) : null;
  if (regions && !regions.length) {
    ui.selecting = true;
    ui.imageView = "原图";
    render();
    return imageNotSubmitted("请在原图上圈选，并填写修改要求或添加参考图。");
  }
  const imageIds = imageInputs(image.tool);
  if (image.tool === "image" && !imageIds.length) return imageNotSubmitted("请至少添加一张参考图。");
  const prompt = generation ? image.prompt.trim() : editorRequestPrompt(image);
  if (!prompt && (generation || ["edit", "background"].includes(image.tool))) {
    if (!generation && image.tool === "background") return imageNotSubmitted("请填写想换上的背景场景。");
    return imageNotSubmitted(generation ? "请先填写画面描述。" : "请先填写整图修改要求。");
  }
  const quantity = generation && [1, 2, 3, 4].includes(image.count) ? image.count : 1;
  const capability = imageCapability(image.tool, imageIds.length);
  const model = modelFor("image", capability, image.model).selected;
  if (model && imageIds.length > model.maxReferences) return imageNotSubmitted(`当前模型最多接收 ${model.maxReferences} 张图，请减少参考图或切换模型。`);
  const name = generation ? (imageIds.length ? "generate_from_reference" : "generate_image") :
    {edit: "edit_image", mask: "edit_image_regions", background: "replace_background", expand: "extend_image", cutout: "remove_background"}[image.tool];
  const args = {size: `${size.width}x${size.height}`};
  if (prompt) args.prompt = prompt;
  if (generation) args.quantity = quantity;
  if (sourceId) args.sourceId = sourceId;
  if (regions) args.regions = regions;
  if (imageIds.length > Number(Boolean(sourceId))) args.referenceIds = sourceId ? imageIds.slice(1) : imageIds;
  return confirmImageTool(name, args, model, {operation: generation ? "generate" : "edit"});
}

async function readImageText() {
  const asset = ui.file.image;
  if (!asset?.id) return notify("请先上传要识别的图片。");
  const owner = identity;
  const draft = state.image;
  const result = await executeLocalImageTool("extract_image_text", {sourceId: asset.id});
  if (owner !== identity || draft !== state.image || asset.id !== ui.file.image?.id) return;
  draft.text = result.text || "未识别到文字";
  if (ui.route === "image-edit" && draft.tool === "extract") {
    ui.editTab = "annotations";
    ui.imageView = "原图";
  }
  save();
  render();
}

const unconfirmedImageRequests = new Map();

async function imageReceiptKey(userId, documentId, modelId, parameters) {
  const data = new TextEncoder().encode(JSON.stringify([documentId, modelId, parameters]));
  const hash = await crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(hash), value => value.toString(16).padStart(2, "0")).join("");
  return `fengsha-image-receipt:${userId}:${hex}`;
}

function readImageReceipt(key) {
  try { return JSON.parse(localStorage.getItem(key)) || unconfirmedImageRequests.get(key); }
  catch { return unconfirmedImageRequests.get(key); }
}

function rememberImageReceipt(key, receipt) {
  if (receipt) unconfirmedImageRequests.set(key, receipt);
  else unconfirmedImageRequests.delete(key);
  try {
    if (receipt) localStorage.setItem(key, JSON.stringify(receipt));
    else localStorage.removeItem(key);
  } catch { /* The open tab can still reconcile the request if browser storage is unavailable. */ }
}

async function submitImageWithReceipt(key, receipt, send, legacyKey) {
  const recovering = Boolean(readImageReceipt(key) || (legacyKey && readImageReceipt(legacyKey)));
  rememberImageReceipt(key, receipt);
  if (legacyKey) rememberImageReceipt(legacyKey, null);
  try {
    const result = await send();
    if (!Array.isArray(result?.jobs) || !result.jobs.length || result.jobs.some(job => !job?.id)) {
      throw new Error("任务回执不完整。");
    }
    rememberImageReceipt(key, null);
    return result;
  } catch (error) {
    if (error.status >= 400 && error.status < 500 && error.status !== 408) {
      const differentOwner = error.status === 409 && error.message.includes("切换账号");
      if (recovering && ([401, 403, 429].includes(error.status) || differentOwner)) {
        throw Object.assign(new Error("原提交仍待核对。" + error.message), {receiptUncertain: true});
      }
      rememberImageReceipt(key, null);
      throw error;
    }
    throw Object.assign(new Error("提交回执尚未确认。请保持相同参数，再次查看费用并核对原提交。"), {receiptUncertain: true});
  }
}

async function confirmImages(scope, model, inputs, onSubmitted = null, tool = null, details = "", submitNote = "") {
  if (!requireAccount()) return;
  const reject = scope === "image" ? imageNotSubmitted : notify;
  if (!model) return reject("当前操作需要先在后台设置上架适用的图片模型。");
  if (pending.has(scope)) return notify("正在提交上一批，请稍后再试。");
  const owner = identity;
  const ownerId = account.id;
  const documentId = state[scope].documentId || (state[scope].documentId = crypto.randomUUID());
  // The standalone image draft can have a new ID after a conflicting save and reload.
  const [receiptKey, legacyKey] = scope === "image" ? await Promise.all([
    imageReceiptKey(ownerId, "", model.id, tool || inputs), imageReceiptKey(ownerId, documentId, model.id, tool || inputs)
  ]) : [];
  if (identity !== owner || state[scope].documentId !== documentId || pending.has(scope)) return;
  const previous = receiptKey && (readImageReceipt(receiptKey) || readImageReceipt(legacyKey));
  const receipt = previous || {unitPrice: model.price, documentId, ids: Array.from({length: tool ? 1 : inputs.length}, () => crypto.randomUUID())};
  const amount = inputs.length * receipt.unitPrice;
  if (!previous && amount > available()) return reject("积分余额不足。");
  const feedback = scope === "image" ? imageAttemptContext(tool?.operation || "generate") : null;
  const generationId = scope === "ppt" ? state.ppt.generationId || (state.ppt.generationId = crypto.randomUUID()) : undefined;
  const projectId = scope === "ppt" ? state.activeProjectId || undefined : undefined;
  const note = previous ? "将核对原请求号。已入队的任务会返回原记录，尚未入队的任务会按原报价提交。" : "";
  openModal(previous ? "核对上次提交" : "确认提交", [details, model.name, `${inputs.length} 张`, `预计 ${points(amount)} 积分`].filter(Boolean).join(" · "),
    [note, submitNote].filter(Boolean).join(" ") || "提交后可以在「生成任务」查看进度，已交付的图片会自动保存。", previous ? "核对原提交" : "确认生成", async () => {
      if (identity !== owner || pending.has(scope)) return;
      pending.set(scope, 0);
      live.imageSubmissions.set(scope, Math.floor(Date.now() / 1000));
      if (ui.route === scope || (scope === "image" && ui.route === "image-edit")) render();
      let submitted = false;
      let accepted = false;
      let draftConflict = false;
      try {
        try { await saveNow(); }
        catch (error) {
          if (scope !== "image" || error.workspaceEditConflict !== true) throw error;
          draftConflict = true;
        }
        if (identity !== owner || state[scope].documentId !== documentId ||
            (scope === "ppt" && state.ppt.generationId !== generationId)) return;
        const stored = receiptKey && (readImageReceipt(receiptKey) || readImageReceipt(legacyKey));
        const attempt = {documentId, ...(stored || receipt)};
        if (attempt.unitPrice !== receipt.unitPrice) return reject("原提交的报价已变化，请重新查看。");
        const send = () => {
          if (tool) return api(`image-tools/${tool.name}/execute`, "POST", {ownerId, arguments: tool.arguments,
            expectedPrice: amount, requestId: attempt.ids[0], context: {documentId: attempt.documentId, operation: tool.operation}});
          const requests = inputs.map((input, index) => ({...input, context: {...input.context, documentId: attempt.documentId, generationId, projectId},
            scope, modelId: model.id, unitPrice: attempt.unitPrice, requestId: attempt.ids[index]}));
          return api("jobs", "POST", {ownerId, requests});
        };
        submitted = true;
        const result = receiptKey ? await submitImageWithReceipt(receiptKey, attempt, send, legacyKey) : await send();
        if (identity !== owner) return;
        accepted = true;
        updateWallet(result);
        for (const job of result.jobs) {
          if (!live.jobs.some(item => item.id === job.id)) live.jobs.unshift(job);
          if (!live.allJobs.some(item => item.id === job.id)) live.allJobs.unshift(job);
        }
        if (feedback) setImageFeedback(feedback, "本次已提交",
          draftConflict ? "草稿版本冲突，已按本页确认的参数提交。请保留本页未保存的内容。" : "", result.jobs);
        if (attempt.documentId !== documentId) return;
        if (state[scope].documentId !== documentId || (scope === "ppt" && state.ppt.generationId !== generationId)) return;
        const tracked = new Map((state[scope].tracked || []).map(job => [job.id, job]));
        for (const job of result.jobs) {
          if (!tracked.has(job.id)) tracked.set(job.id, {id: job.id, ...job.context});
        }
        state[scope].tracked = [...tracked.values()];
        if (!state.projects.includes(scope)) state.projects.push(scope);
        onSubmitted?.();
        if (!draftConflict) save();
      } catch (error) {
        if (feedback && !accepted) {
          setImageFeedback(feedback, error.receiptUncertain ? "本次提交待核对" : "本次未提交",
            !submitted ? "保存草稿时未能继续。" + error.message : error.message);
        }
        throw error;
      } finally {
        if (identity === owner) {
          live.imageSubmissions.delete(scope);
          pending.delete(scope);
          if (submitted) scheduleJobs();
          if (ui.route === scope || (scope === "image" && ui.route === "image-edit")) render();
        }
      }
    });
}

async function saveNow() {
  save();
  await flushSave(true);
}

function stopJobUpdates() {
  clearTimeout(live.poll);
  clearTimeout(live.clock);
  live.clock = null;
  live.imageSubmissions.clear();
  live.imageFeedback = null;
  live.jobStream?.abort();
  live.jobStream = null;
  live.jobWatchRequested = false;
  live.jobUpdates = Promise.resolve();
  live.hiddenJobs.clear();
  live.pptReply = null;
  Object.assign(jobPage, {filter: "all", query: "", selected: undefined, detail: null, request: null, error: ""});
  jobPage.checking.clear();
}

function scheduleJobs(delay = 0) {
  clearTimeout(live.poll);
  if (!account) return;
  if (live.jobStream) live.jobWatchRequested = true;
  else live.poll = setTimeout(watchJobs, delay);
}

function nextJobWatch() {
  if (live.allJobs.some(activeJob)) scheduleJobs();
  else if (live.allJobs.some(job => job.status === "unknown")) scheduleJobs(10000);
}

async function watchJobs() {
  if (!account || live.jobStream) return;
  const owner = identity;
  const controller = new AbortController();
  live.jobStream = controller;
  let retry = false;
  try {
    const response = await fetch("/api/jobs/events?track=1", {signal: controller.signal, headers: {Accept: "application/x-ndjson"}});
    await workspaceCommercial.readStream(response, async event => {
      if (identity !== owner || event.type !== "jobs") return;
      live.jobVersion++;
      await queueJobUpdate({jobs: event.jobs}, owner);
    });
  } catch (error) {
    if (identity !== owner || error.name === "AbortError") return;
    retry = true;
    // Older local services can still report the final state through the JSON endpoint.
    await refreshJobs().catch(problem => notify(problem.message));
  } finally {
    if (live.jobStream === controller) {
      live.jobStream = null;
      const requested = live.jobWatchRequested;
      live.jobWatchRequested = false;
      if (retry && live.allJobs.some(activeJob)) scheduleJobs(1700);
      else if (requested) scheduleJobs();
      else nextJobWatch();
    }
  }
}

async function refreshJobs() {
  const owner = identity;
  if (!account) return;
  const version = live.jobVersion;
  const result = await api("jobs?track=1");
  if (owner === identity && version === live.jobVersion) await queueJobUpdate(result, owner);
  if (owner === identity && !live.jobStream) nextJobWatch();
}

function queueJobUpdate(result, owner) {
  const queued = live.jobUpdates.then(() => owner === identity && applyJobs(result, owner));
  live.jobUpdates = queued.catch(() => {});
  return queued;
}

async function applyJobs(result, owner) {
  const previousJobs = live.allJobs;
  const previous = JSON.stringify(live.jobs);
  const wasPptBusy = scopeInProgress("ppt");
  const wasPosterActive = [...activePosterFormats()].sort().join(",");
  const loaded = ui.imageRecordsLoaded;
  const jobs = result.jobs.map(job => {
    if (job.hidden) live.hiddenJobs.add(job.id);
    return live.hiddenJobs.has(job.id) && !job.hidden ? {...job, hidden: true} : job;
  });
  const records = new Map(jobs.map(job => [job.id, job]));
  const positions = new Map(jobs.map((job, index) => [job.id, index]));
  const ended = ["succeeded", "failed", "cancelled"];
  for (const scope of ["image", "poster", "ppt"]) {
    const doc = state[scope];
    const visible = jobs.filter(job => job.scope === scope && job.context?.documentId === doc.documentId && doc.documentId
      && (scope !== "ppt" || job.context.generationId === doc.generationId)).reverse();
    const existing = new Map((doc.tracked || []).map(item => [item.id, item]));
    doc.tracked = visible.map(job => existing.get(job.id) || {id: job.id, ...job.context});
  }
  const newlyFinished = ["image", "poster", "ppt"].flatMap(scope => (state[scope].tracked || [])
    .filter(item => !item.handled && ended.includes(records.get(item.id)?.status)).map(item => ({scope, item, job: records.get(item.id)})));
  const previouslyDelivered = new Set(previousJobs.filter(job => job.status === "succeeded").map(job => job.id));
  const knownAssets = new Set(ui.files.map(file => file.id));
  const newOutput = jobs.filter(job => job.status === "succeeded" && job.assetId && !previouslyDelivered.has(job.id)
    && !knownAssets.has(job.assetId));
  const newImage = newOutput.some(job => job.scope === "image");
  const settledJob = previousJobs.some(job => !ended.includes(job.status) && ended.includes(records.get(job.id)?.status));
  if (newlyFinished.length || newOutput.length || settledJob) {
    const [files, session] = await Promise.all([api("assets"), api("session")]);
    if (identity !== owner) return;
    ui.files = files.items;
    if (session.user) updateWallet({points: session.user.points, ledger: session.ledger, spent: session.spent});
    for (const {scope, item, job} of newlyFinished) {
      if (job.context?.documentId !== state[scope].documentId || (scope === "ppt" && job.context.generationId !== state.ppt.generationId)) continue;
      item.handled = true;
      const asset = ui.files.find(file => file.id === job.assetId);
      if (!asset) continue;
      if (scope !== "image" && jobs.some(newer => newer.id !== job.id && newer.status === "succeeded" &&
          newer.scope === scope && newer.context?.documentId === job.context.documentId &&
          newer.context?.generationId === job.context.generationId &&
          (scope === "poster" ? newer.context?.formatId === job.context.formatId :
            newer.context?.index === job.context.index && (newer.context?.phase === "board") === (job.context.phase === "board")) &&
          positions.get(newer.id) < positions.get(job.id))) continue;
      if (scope === "image" && !job.context?.outputFormat) {
        const key = "local:" + asset.id;
        assignFile(key, uploadDescriptor(asset));
        if (!state.image.candidates.includes(key)) state.image.candidates.push(key);
        state.image.outputs[key] = {width: job.width, height: job.height};
        if (ui.route === "image-edit" && imageJobOperation(job) === "edit" && asset.parentId === ui.file.image?.id) {
          ui.picked = key;
          ui.imageView = "结果";
          ui.selecting = false;
        }
      } else if (scope === "poster") {
        if (item.formatId) (state.poster.visuals ||= {})[item.formatId] = asset.id;
        else state.poster.visual = asset.id;
        if (!state.poster.focusedKey || item.sourceAssetId) {
          state.poster.focusedKey = `${item.formatId || "main"}:${asset.id}`;
        }
      } else if (scope === "ppt") {
        const ppt = state.ppt;
        const final = item.phase !== "board";
        if (ppt.manualJobSkips?.includes(job.id)) {
          const history = final ? ppt.history : ppt.boardHistory;
          history[item.index] = [...new Set([...(history[item.index] || []), asset.id])];
        } else {
          ppt.stage = Math.max(final ? 3 : 2, ppt.stage);
          setPptPageImage(ppt, item.index, final, asset.id);
        }
      }
    }
    const planned = pptPlan(state.ppt).length;
    if (planned && state.ppt.boards.some(Boolean)) state.ppt.maxStage = Math.max(state.ppt.maxStage, 2);
    save();
    balance.textContent = points(available());
  }
  live.allJobs = jobs;
  live.jobs = jobs.filter(job => !job.hidden);
  window.Studio3D?.updateTasksPill?.(live.allJobs);
  if (typeof syncPosterBatchQueue === "function") syncPosterBatchQueue(live.allJobs);
  const detail = document.querySelector("#job-detail-dialog");
  if (detail.open && detail.dataset.jobId) {
    const fresh = records.get(detail.dataset.jobId);
    if (fresh && detail.dataset.updated !== `${fresh.status}:${fresh.updated}`) {
      openJobDetail(fresh.id).catch(error => notify(error.message));
    }
  }
  ui.imageRecordsLoaded = true;
  const changed = previous !== JSON.stringify(live.jobs);
  if (ui.route === "image" && (changed || !loaded)) updateGenerationGallery();
  if (changed) {
    for (const summary of content.querySelectorAll("[data-job-summary]")) {
      const markup = scopeStatusMarkup(summary.dataset.jobSummary, summary.dataset.jobOperation);
      const wasOpen = summary.querySelector(".poster-task-history")?.open;
      summary.innerHTML = markup;
      if (wasOpen && summary.firstElementChild?.matches(".poster-task-history")) summary.firstElementChild.open = true;
      summary.hidden = !markup;
    }
    for (const slot of content.querySelectorAll("[data-ppt-job], [data-poster-job]")) {
      const job = slot.hasAttribute("data-ppt-job")
        ? pptSlideJob(Number(slot.dataset.pptJob), slot.dataset.asset)
        : records.get(slot.dataset.jobId) || posterFormatJob(slot.dataset.posterJob, slot.dataset.asset);
      slot.innerHTML = slot.hasAttribute("data-ppt-job") ? pptImageJobStatus(job, slot.dataset.asset) : outputJobStatus(job, slot.dataset.asset);
    }
    for (const slot of content.querySelectorAll("[data-poster-job-error], [data-poster-stage-status]")) {
      if (slot.hasAttribute("data-poster-job-error")) {
        slot.innerHTML = jobErrorLink(records.get(slot.dataset.jobId) || posterFormatJob(slot.dataset.posterJobError, slot.dataset.asset));
      } else {
        const markup = posterStageJobStatus(posterFormatJob(slot.dataset.posterStageStatus));
        slot.innerHTML = markup;
        slot.hidden = !markup;
      }
    }
    for (const note of content.querySelectorAll("[data-ppt-page-status]")) {
      const markup = pptPageJobMessage(Number(note.dataset.pptPageStatus), note.dataset.asset);
      note.innerHTML = markup;
      note.hidden = !markup;
    }
  }
  if (ui.route === "jobs" && (changed || !loaded)) {
    updateJobList();
    const job = records.get(jobPage.selected);
    if (jobPage.selected === undefined) openLatestTask();
    else if (job?.hidden) closeTaskPanel(Boolean(content.querySelector(".jobs-panel")?.contains(document.activeElement)));
    else if (job && jobPage.detail && !jobPage.request && !jobPage.checking.has(job.id) &&
             (job.status !== jobPage.detail.status || job.updated !== jobPage.detail.updated ||
              job.previewVersion !== jobPage.detail.previewVersion)) {
      loadTaskPanel(job.id);
    }
    balance.textContent = points(available());
  }
  if ((ui.route === "ppt" && (!loaded || wasPptBusy !== scopeInProgress("ppt"))) ||
      (ui.route === "poster" && (!loaded || wasPosterActive !== [...activePosterFormats()].sort().join(","))) ||
      newlyFinished.some(entry => entry.scope === ui.route && ui.route !== "image") ||
      (ui.route === "image-edit" && (newImage || newlyFinished.some(entry => entry.scope === "image" && imageJobOperation(entry.job) === "edit")))) render();
  await workspaceCommercial.receiveImageJobs(live.allJobs);
}

function activeJob(job) {
  return job.status === "queued" || job.status === "running";
}

function jobSeconds(start, end = Math.floor(Date.now() / 1000)) {
  return Math.max(0, end - start);
}

function jobClockText(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const digits = value => String(value).padStart(2, "0");
  return (hours ? `${digits(hours)}:` : "") + `${digits(minutes)}:${digits(seconds % 60)}`;
}

function tickJobClocks() {
  live.clock = null;
  const clocks = document.querySelectorAll("time[data-job-since]");
  const now = Math.floor(Date.now() / 1000);
  for (const clock of clocks) {
    const elapsed = jobSeconds(Number(clock.dataset.jobSince), now);
    const duration = `PT${elapsed}S`;
    if (clock.dateTime !== duration) {
      clock.dateTime = duration;
      clock.textContent = jobClockText(elapsed);
      clock.setAttribute("aria-label", `已用 ${elapsed} 秒`);
    }
  }
  if (typeof posterProgressInfo === "function") {
    for (const fill of document.querySelectorAll("[data-poster-progress-fill][data-job-since]")) {
      const since = Number(fill.dataset.jobSince);
      if (!Number.isFinite(since)) continue;
      const info = posterProgressInfo(jobSeconds(since, now), fill.dataset.jobStatus || "running");
      fill.style.width = `${info.pct}%`;
    }
    for (const copy of document.querySelectorAll("[data-poster-stage-copy][data-job-since]")) {
      const since = Number(copy.dataset.jobSince);
      if (!Number.isFinite(since)) continue;
      copy.textContent = posterProgressInfo(jobSeconds(since, now), copy.dataset.jobStatus || "running").stage;
    }
    for (const pctNode of document.querySelectorAll("[data-poster-progress-pct][data-job-since]")) {
      const since = Number(pctNode.dataset.jobSince);
      if (!Number.isFinite(since)) continue;
      pctNode.textContent = `${posterProgressInfo(jobSeconds(since, now), pctNode.dataset.jobStatus || "running").pct}%`;
    }
  }
  if (clocks.length) scheduleJobClocks();
}

function scheduleJobClocks() {
  if (live.clock === null) live.clock = setTimeout(tickJobClocks, 1000 - Date.now() % 1000 + 5);
}

function runningElapsed(start) {
  if (!Number.isFinite(start)) return "";
  scheduleJobClocks();
  const elapsed = jobSeconds(start);
  return `<time class="job-elapsed job-clock" role="timer" aria-live="off" aria-label="已用 ${elapsed} 秒" datetime="PT${elapsed}S" data-job-since="${start}">${jobClockText(elapsed)}</time>`;
}

function jobElapsed(job) {
  if (!Number.isFinite(job.created)) return "";
  if (activeJob(job)) return runningElapsed(job.created);
  return Number.isFinite(job.updated) ? `<span class="job-elapsed">耗时 ${jobSeconds(job.created, job.updated)} 秒</span>` : "";
}

function activeJobProgress(label, since) {
  return `<span class="job-progress is-live"><span class="job-pulse" aria-hidden="true"></span><strong>${esc(label)}</strong>${runningElapsed(since)}</span>`;
}

function jobProgress(job) {
  const label = jobLabels[job.status] || job.status;
  if (activeJob(job)) return activeJobProgress(label, job.created);
  return `<span class="job-progress"><strong>${esc(label)}</strong>${jobElapsed(job)}</span>`;
}

function generationActivity(format) {
  const submitting = live.imageSubmissions.get("image");
  if (submitting !== undefined) return activeJobProgress("正在提交", submitting);
  const latest = imageFeedbackMarkup("generate", format);
  if (latest) return latest;
  const jobs = live.jobs.filter(job => job.scope === "image" && activeJob(job) && imageJobOperation(job) === "generate" &&
    (job.context?.outputFormat || "still") === format);
  if (!jobs.length) return "";
  const running = jobs.filter(job => job.status === "running").length;
  const label = [running ? `生成中 ${running} 张` : "", jobs.length > running ? `排队 ${jobs.length - running} 张` : ""].filter(Boolean).join(" · ");
  const startedAt = jobs.reduce((first, job) => Number.isFinite(job.created) ? Math.min(first, job.created) : first, Infinity);
  return activeJobProgress(label, startedAt);
}

function hasJobError(job) {
  return job?.status === "failed" || job?.status === "unknown";
}

function jobErrorLink(job) {
  return hasJobError(job) ? button("查看错误", "job-detail", job.id, "ghost", 'data-job-error') : "";
}

function assetGenerationJob(id) {
  return id ? live.jobs.find(job => job.assetId === id) : undefined;
}

function pptSlideJob(index, assetId) {
  const ppt = state.ppt;
  const current = ppt.documentId && live.jobs.find(job => job.scope === "ppt" && job.context?.documentId === ppt.documentId &&
    job.context.generationId === ppt.generationId && job.context.index === index &&
    (job.context.phase === "board") === (ppt.stage !== 3));
  return current || assetGenerationJob(assetId);
}

function posterFormatJob(format, assetId) {
  if (assetId) return posterResultJob(assetId);
  const current = state.poster.documentId && live.jobs.find(job => job.scope === "poster" &&
    job.context?.documentId === state.poster.documentId && (job.context?.formatId || "main") === format);
  return current || assetGenerationJob(assetId);
}

function outputJobStatus(job, assetId) {
  if (job) return jobProgress(job);
  return assetId ? "" : '<span class="meta">等待生成</span>';
}

function pptImageJobStatus(job, assetId) {
  if (!job && !assetId) return '<span class="meta">尚未提交</span>';
  return outputJobStatus(assetId && job && !activeJob(job) ? assetGenerationJob(assetId) : job, assetId);
}

function pptPageJobMessage(index, assetId) {
  const job = pptSlideJob(index, assetId);
  if (!job || !["unknown", "failed", "cancelled"].includes(job.status)) return "";
  const current = assetId ? "本页继续使用所选图片。" : "可在下方选择或上传页图。";
  return `<strong>本页生成${esc(jobLabels[job.status])}</strong><span>${esc(job.error || "此任务未交付新图片。")} ${current}</span>
    ${jobErrorLink(job) || button("查看任务详情", "job-detail", job.id, "ghost")}`;
}

function jobPreview(job) {
  if (!job?.previewVersion || job.status !== "running") return "";
  return `<img class="job-preview-image" src="/api/jobs/${encodeURIComponent(job.id)}/preview?v=${encodeURIComponent(job.previewVersion)}" alt="模型中间预览">`;
}

function scopeStatus(scope, operation) {
  const markup = scopeStatusMarkup(scope, operation);
  return `<div data-job-summary="${scope}" data-job-operation="${operation || ""}"${markup ? "" : " hidden"}>${markup}</div>`;
}

function scopeStatusMarkup(scope, operation) {
  const submitting = live.imageSubmissions.get(scope);
  const submission = submitting === undefined ? "" : activeJobProgress("正在提交", submitting);
  if (scope === "image" && operation === "edit") {
    const latest = submission || imageFeedbackMarkup("edit");
    if (latest) return latest;
  }
  const tracked = (state[scope].tracked || []).filter(item => !live.hiddenJobs.has(item.id));
  if (!tracked.length) return submission;
  const selectedPptPage = scope === "ppt" && state.ppt.stage >= 2;
  const jobs = tracked.map(item => live.jobs.find(job => job.id === item.id)).filter(job => {
    if (!job || (operation && imageJobOperation(job) !== operation)) return false;
    if (!selectedPptPage) return true;
    return job.context?.index === state.ppt.active && (job.context.phase === "board") === (state.ppt.stage === 2);
  });
  if (selectedPptPage && !jobs.length) return submission;
  if (operation && !jobs.length && tracked.every(item => (item.operation && item.operation !== operation) || live.jobs.some(job => job.id === item.id))) return submission;
  const activeEdits = operation === "edit" ? jobs.filter(activeJob) : [];
  const latest = activeEdits.length ? activeEdits : jobs.slice(selectedPptPage || operation === "edit" ? -1 : -12);
  const summary = latest.length ? latest.map(job => `<span class="workbench-job-entry">${esc(job.label)} · ${jobProgress(job)}${job.status === "succeeded" && latest.length === 1 ? sizeDetail(job) : ""}${jobErrorLink(job)}</span>`).join("") : "已提交，正在同步进度";
  const recentEditError = operation === "edit" && jobs.findLast(hasJobError);
  const preview = jobs.findLast(job => job.previewVersion && job.status === "running");
  const markup = `${submission}<div class="notice workbench-job-note"><div>${summary}${recentEditError && !latest.includes(recentEditError) ? `<span class="workbench-job-entry">上次错误 · ${esc(recentEditError.label)} ${jobErrorLink(recentEditError)}</span>` : ""}</div>${button("查看任务", "open-jobs", "", "ghost")}</div>${jobPreview(preview)}`;
  if (scope === "poster" && jobs.length && jobs.length === tracked.length &&
      jobs.every(job => ["succeeded", "failed", "cancelled"].includes(job.status))) {
    const complete = jobs.filter(job => job.status === "succeeded").length;
    return `<details class="poster-task-history"><summary>任务已结束 · ${complete}/${jobs.length} 张已交付</summary>${markup}</details>`;
  }
  return markup;
}

function sizeDetail(job) {
  if (!job.requestedSize || !job.width || !job.height) return "";
  const delivered = `${job.width}x${job.height}`;
  if (delivered === job.requestedSize && (job.upscaleMethod || job.submittedSize === job.requestedSize)) return "";
  return ` · 请求 ${esc(job.requestedSize.replace("x", " × "))}，成品 ${job.width} × ${job.height} px`;
}

function jobsView() {
  if (!account) return page("生成任务", '<p class="empty"><a href="#account">登录后查看生成记录</a></p>', "jobs");
  return page("生成任务", `<div class="jobs-workspace">
    <section class="jobs-list" aria-label="任务列表">
      <div class="jobs-toolbar">
        <nav class="jobs-filters" aria-label="按状态筛选">${jobFilters.map(([key, label]) =>
          button(label, "jobs-filter", key, "ghost", 'aria-pressed="false"')).join("")}</nav>
        <input class="input jobs-search" type="search" data-field="job-search" aria-label="搜索任务名或编号" placeholder="搜索任务名或编号" value="${esc(jobPage.query)}">
      </div>
      <table class="jobs-table" aria-label="生成任务记录">
        <thead><tr><th scope="col">任务 / 模型</th><th scope="col">状态</th><th scope="col">提交时间</th><th scope="col">积分</th><th scope="col">操作</th></tr></thead>
        <tbody></tbody>
      </table>
      <div class="jobs-empty" hidden><p role="status"></p>${button("清除筛选", "jobs-clear", "", "ghost")}</div>
      <p class="jobs-count meta" role="status"></p>
    </section>
    <aside class="jobs-panel" id="jobs-panel" aria-labelledby="jobs-panel-title" hidden>
      <header><h2 id="jobs-panel-title">任务详情</h2>${button("×", "jobs-close", "", "ghost", 'aria-label="关闭任务详情"')}</header>
      <div class="jobs-panel-body"></div>
    </aside>
  </div>`, "jobs", "查看近期记录、进行中的任务和待核对结果。");
}

function jobKind(job) {
  if (job.scope === "image") return imageJobOperation(job) === "edit" ? "图片编辑" : "AI 生图";
  return {poster: "海报", ppt: "PPT", chat: "AI 对话"}[job.scope] || "生成任务";
}

function jobCharge(job) {
  if (job.upscaleMethod === "aliyun") return ["外部结算", "百炼账号"];
  if (!job.price) return ["0 积分", ""];
  if (["failed", "cancelled"].includes(job.status)) return ["0 积分", "预留已释放"];
  return [points(job.price) + " 积分", job.status === "succeeded" ? "已结算" : "已预留"];
}

function jobBadge(job) {
  const glyph = {queued: "◷", running: "↻", succeeded: "✓", failed: "!", unknown: "?", cancelled: "×"};
  const label = {queued: "排队中", running: "生成中"}[job.status] || jobLabels[job.status] || job.status;
  return `<span class="jobs-badge" data-status="${esc(job.status)}"><span aria-hidden="true">${glyph[job.status] || "·"}</span>${esc(label)}</span>`;
}

function taskElapsed(job) {
  if (job.status === "unknown") return "上游结果待确认";
  if (!activeJob(job)) return jobElapsed(job);
  const elapsed = runningElapsed(job.created);
  return elapsed ? (job.status === "queued" ? "已排队 " : "已等待 ") + elapsed : "";
}

function jobAssetUrl(id) {
  return "/api/assets/" + encodeURIComponent(id);
}

function updateJobList() {
  const list = content.querySelector(".jobs-list");
  if (!list) return;
  const term = jobPage.query.trim().toLowerCase();
  const matches = live.jobs.filter(job => `${job.label} ${job.id}`.toLowerCase().includes(term));
  const jobs = matches.filter(jobFilters.find(([key]) => key === jobPage.filter)[2]);
  for (const [key, label, test] of jobFilters) {
    const control = list.querySelector(`[data-action="jobs-filter"][data-value="${key}"]`);
    control.setAttribute("aria-pressed", String(key === jobPage.filter));
    const markup = `${label} <span>${matches.filter(test).length}</span>`;
    if (control.innerHTML !== markup) control.innerHTML = markup;
  }

  const assets = new Map(ui.files.map(asset => [asset.id, asset]));
  const tbody = list.querySelector("tbody");
  const focused = tbody.contains(document.activeElement) ? document.activeElement : null;
  const focusedRow = focused?.closest("tr")?.dataset.jobId;
  const focusedAction = focused?.matches(".jobs-title") ? ".jobs-title" : ".jobs-row-action";
  tbody.innerHTML = jobs.map(job => {
    const missing = jobPage.detail?.id === job.id && jobPage.detail.assetAvailable === false;
    const asset = job.status === "succeeded" && !missing && assets.get(job.assetId);
    const path = asset ? jobAssetUrl(asset.id) : "";
    const title = esc(job.label);
    const selected = jobPage.selected === job.id;
    const [charge, settlement] = jobCharge(job);
    const action = {queued: "查看任务", running: "查看进度", failed: "查看原因", unknown: "查看核对"}[job.status] || "查看详情";
    const controls = `aria-controls="jobs-panel" aria-expanded="${selected}"`;
    return `<tr data-job-id="${esc(job.id)}"${selected ? ' class="is-selected"' : ""}>
      <td><div class="jobs-task">${asset?.mime?.startsWith("image/") ? `<img class="jobs-thumb" src="${path}" alt="" loading="lazy">` : '<span class="jobs-thumb" aria-hidden="true">▧</span>'}
        <div><button type="button" class="jobs-title" data-action="jobs-detail" data-value="${esc(job.id)}" ${controls}>${title}</button>
          <span class="jobs-sub">${esc(jobKind(job))}${job.modelName ? " · " + esc(job.modelName) : ""}</span></div></div></td>
      <td>${jobBadge(job)}<span class="jobs-sub">${taskElapsed(job)}</span></td>
      <td class="num">${job.created ? esc(localDate(job.created)) : "—"}</td>
      <td><span class="num">${charge}</span>${settlement ? `<span class="jobs-sub">${settlement}</span>` : ""}</td>
      <td>${asset ? `<a class="btn btn-ghost jobs-row-action" href="${path}/download" aria-label="下载 ${title}">下载</a>` :
        button(action, "jobs-detail", job.id, "ghost", `data-jobs-action ${controls} aria-label="${action} ${title}"`)}</td></tr>`;
  }).join("");
  const empty = list.querySelector(".jobs-empty");
  list.querySelector("table").hidden = !jobs.length;
  empty.hidden = Boolean(jobs.length);
  const loaded = ui.imageRecordsLoaded;
  const message = !loaded ? "正在读取生成任务…" : !live.jobs.length ? "暂无生成任务。" : "未找到匹配的任务。";
  const emptyText = empty.querySelector("p");
  if (emptyText.textContent !== message) emptyText.textContent = message;
  empty.querySelector("button").hidden = !loaded || (!term && jobPage.filter === "all");
  const count = list.querySelector(".jobs-count");
  const summary = loaded ? `显示 ${jobs.length} / ${live.jobs.length} 条任务` : "";
  if (count.textContent !== summary) count.textContent = summary;
  count.hidden = !loaded;
  if (focusedRow) {
    const row = Array.from(tbody.rows).find(item => item.dataset.jobId === focusedRow);
    (row?.querySelector(focusedAction) || row?.querySelector("[data-jobs-action]") ||
      list.querySelector('[data-action="jobs-filter"][aria-pressed="true"]'))?.focus({preventScroll: true});
  }
}

function filterTaskList(key, query = jobPage.query) {
  jobPage.filter = key;
  jobPage.query = query;
  if (jobPage.selected === undefined) jobPage.selected = null;
  const job = live.jobs.find(item => item.id === jobPage.selected);
  const matches = jobFilters.find(([value]) => value === key)[2];
  if (job && (!matches(job) || !`${job.label} ${job.id}`.toLowerCase().includes(query.trim().toLowerCase()))) closeTaskPanel(false);
  else updateJobList();
}

function openLatestTask() {
  if (jobPage.selected !== undefined || !ui.imageRecordsLoaded) return;
  const latest = live.jobs.find(job => job.status === "succeeded");
  if (latest) loadTaskPanel(latest.id);
}

function closeTaskPanel(restoreFocus = true) {
  const id = jobPage.selected;
  Object.assign(jobPage, {selected: null, detail: null, request: null, error: ""});
  updateJobList();
  renderTaskPanel();
  if (restoreFocus) {
    (content.querySelector(`.jobs-title[data-value="${CSS.escape(id || "")}"]`) ||
      content.querySelector(".jobs-search"))?.focus({preventScroll: true});
  }
}

async function loadTaskPanel(id, focus = false) {
  const owner = identity;
  const request = Symbol();
  const same = jobPage.selected === id;
  const snapshot = live.jobs.find(job => job.id === id);
  if (!same) jobPage.detail = null;
  Object.assign(jobPage, {selected: id, request, error: ""});
  if (!same || focus) {
    updateJobList();
    renderTaskPanel(focus);
  }
  try {
    const {job} = await api(`jobs/${encodeURIComponent(id)}`);
    if (owner !== identity || jobPage.request !== request) return;
    jobPage.detail = job;
    const latest = live.jobs.find(item => item.id === id);
    if (latest && latest !== snapshot && (latest.status !== job.status || latest.updated > job.updated)) {
      return loadTaskPanel(id);
    }
  } catch (error) {
    if (owner !== identity || jobPage.request !== request) return;
    jobPage.error = error.message;
  } finally {
    if (owner === identity && jobPage.request === request) {
      jobPage.request = null;
      if (ui.route === "jobs") {
        updateJobList();
        renderTaskPanel();
      }
    }
  }
}

function jobErrorMarkup(job, inPanel = true) {
  const message = job.error || (job.status === "unknown" ? "暂时无法确认上游结果。" : "没有返回具体错误信息。");
  const rejected = !job.upscaleMethod && ["模型服务拒绝了请求参数。", "模型服务拒绝了输入内容或格式。"].includes(job.error);
  const format = job.context?.outputMethod === "native" && job.context.outputFormat;
  const alternative = job.status === "failed" && message.includes("输出格式") && {gif: "分镜合成", svg: "矢量描摹"}[format];
  return `<section class="job-error-detail"><h3>${inPanel && job.status === "unknown" ? "上游结果待确认" : "错误原因"}</h3><p>${esc(message)}</p>
    ${rejected ? '<p class="meta">旧记录只保留了通用错误，无法判断是输入参数、服务线路还是内容审核导致。</p>' : ""}
    ${!inPanel && job.requestedSize && !job.upscaleMethod ? `<p class="meta">请求尺寸 ${esc(studioSizeText(job.requestedSize))} px · ${(job.inputs || []).length} 张输入图</p>` : ""}
    ${alternative ? `<p class="meta">当前线路的原生格式未交付。可以在 AI 生图里选择「${alternative}」单独提交新任务。</p>` : ""}
    ${job.status === "unknown" && (!inPanel || !job.canCheckResult) ? '<p class="meta">可提供任务编号给管理员核对。平台会保留原任务记录，避免自动重复出图。</p>' : ""}</section>`;
}

function renderTaskPanel(moveFocus = false) {
  const panel = content.querySelector(".jobs-panel");
  if (!panel) return;
  const body = panel.querySelector(".jobs-panel-body");
  const id = jobPage.selected;
  panel.hidden = !id;
  if (!id) {
    body.replaceChildren();
    return;
  }
  const focused = body.contains(document.activeElement) ? document.activeElement : null;
  const open = new Set(Array.from(body.querySelectorAll("details[open]"), item => item.dataset.section));
  const job = jobPage.detail;
  if (!job) {
    body.innerHTML = `<p class="meta" role="status">${esc(jobPage.error || "正在读取任务详情…")}</p>
      ${jobPage.error ? button("重试读取", "jobs-detail", id) : ""}`;
  } else {
    const status = job.status === "running" ? "正在处理，完成后自动保存成品。可以离开此页。" :
      job.status === "queued" ? "任务进入队列，轮到后自动开始。" :
      job.status === "succeeded" && !job.assetAvailable ? "成品文件已不可用。" : "";
    const [charge, settlement] = jobCharge(job);
    const path = job.assetAvailable ? jobAssetUrl(job.assetId) : "";
    const dimensions = job.width && job.height ? `${job.width} × ${job.height} px` : "";
    const checkAvailable = job.canCheckResult && job.status === "unknown";
    body.innerHTML = `<h3 class="jobs-panel-name" tabindex="-1">${esc(job.label)}</h3>
      <p class="jobs-panel-status">${jobBadge(job)} <span class="meta">${taskElapsed(job)}</span></p>
      ${path ? `<figure class="jobs-output"><a href="${path}" target="_blank" rel="noopener noreferrer"><img src="${path}" alt="查看任务成品大图"></a>
        <figcaption>已保存至我的素材 <span>${dimensions}</span></figcaption></figure>
        <a class="btn btn-primary jobs-download" href="${path}/download">下载成品</a>` : ""}
      ${status ? `<p class="jobs-inline-note">${status}</p>` : ""}
      ${jobPreview(job)}
      ${hasJobError(job) ? jobErrorMarkup(job) : job.error ? `<p class="meta">${esc(job.error)}</p>` : ""}
      ${job.review ? `<p class="meta">${esc(job.review)}</p>` : ""}
      ${jobPage.error ? `<p class="meta" role="status">${esc(jobPage.error)}</p>` : ""}
      ${checkAvailable ? `<div class="stack">
        ${button(jobPage.checking.has(id) ? "正在核对…" : "继续核对百炼结果", "check-upscale-result", id, "primary", jobPage.checking.has(id) ? "disabled" : "")}
        <p class="meta">查询原任务，百炼结果保留 24 小时。</p></div>` : ""}
      <dl class="jobs-facts">
        <div><dt>类型 / 模型</dt><dd>${esc(jobKind(job))}${job.modelName ? " · " + esc(job.modelName) : ""}</dd></div>
        <div><dt>提交时间</dt><dd>${job.created ? esc(localDate(job.created)) : "—"}</dd></div>
        ${job.requestedSize ? `<div><dt>目标尺寸</dt><dd>${esc(studioSizeText(job.requestedSize))} px</dd></div>` : ""}
        ${job.storyboardSize ? `<div><dt>实际分镜</dt><dd>${esc(studioSizeText(job.storyboardSize))} px</dd></div>` : ""}
        <div><dt>费用</dt><dd>${charge}${settlement ? " · " + settlement : ""}</dd></div>
        <div><dt>任务编号</dt><dd class="jobs-id"><code>${esc(job.id)}</code>${button("复制", "jobs-copy", job.id, "ghost", 'aria-label="复制任务编号"')}</dd></div>
        ${job.upstreamId ? `<div><dt>上游编号</dt><dd><code>${esc(job.upstreamId)}</code></dd></div>` : ""}
      </dl>
      ${job.inputs?.length ? `<details data-section="inputs"><summary>查看原图与参考图</summary><div class="stack">${jobInputs(job, "jobs-detail")}</div></details>` : ""}
      ${job.prompt ? `<details data-section="prompt"><summary>查看提示词</summary><p class="job-detail-prompt">${esc(job.prompt)}</p></details>` : ""}
      ${job.status === "queued" ? button("取消任务", "jobs-cancel", job.id, "secondary") : ""}
      <details data-section="actions"><summary>更多操作</summary><div class="row">${button("删除记录", "delete-live-job", job.id, "ghost")}</div></details>`;
    for (const details of body.querySelectorAll("details")) details.open = open.has(details.dataset.section);
  }
  if (moveFocus || focused) {
    const action = focused?.dataset.action;
    let replacement = action && body.querySelector(`[data-action="${CSS.escape(action)}"]:not(:disabled)`);
    if (focused?.matches("summary")) {
      replacement = body.querySelector(`details[data-section="${focused.parentElement.dataset.section}"] > summary`);
    }
    (replacement || body.querySelector(".jobs-panel-name") || panel.querySelector("header button"))
      ?.focus({preventScroll: true});
  }
  if (moveFocus && getComputedStyle(panel).position !== "sticky") panel.scrollIntoView({block: "start"});
}

function jobImage(id, label, download = false) {
  const path = jobAssetUrl(id);
  return `<a href="${path}" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="${path}" alt="${esc(label)}"></a>
    <div class="row"><a class="btn btn-ghost" href="${path}" target="_blank" rel="noopener noreferrer">查看大图</a>
    ${download ? `<a class="btn btn-ghost" href="${path}/download">下载成品</a>` : ""}</div>`;
}

async function openJobDetail(id) {
  const dialog = document.querySelector("#job-detail-dialog");
  const owner = identity;
  const request = crypto.randomUUID();
  dialog.dataset.request = request;
  const {job} = await api(`jobs/${encodeURIComponent(id)}`);
  if (owner !== identity || dialog.dataset.request !== request) return;
  const sameJob = dialog.open && dialog.dataset.jobId === id;
  renderJobDetail(dialog, job);
  if (!dialog.open) dialog.showModal();
  if (!sameJob) dialog.scrollTop = 0;
}

document.querySelector("#job-detail-dialog").addEventListener("close", event => {
  const dialog = event.currentTarget;
  if (!dialog.open) {
    delete dialog.dataset.request;
    delete dialog.dataset.jobId;
  }
});

function jobInputs(job, sourceAction = "job-detail") {
  return (job.inputs || []).map((item, index) => `<div class="job-detail-image stack">
    <strong>${esc(item.name)}</strong>
    ${item.available ? jobImage(item.id, index === 0 ? "输入原图" : "参考图") :
      `<p class="meta">${item.trashed ? "素材在回收站，可在「我的素材」恢复。" : "素材文件已不可用。"}</p>`}
    ${item.jobId ? button("查看来源任务", sourceAction, item.jobId, "ghost") : ""}</div>`).join("");
}

function renderJobDetail(dialog, job) {
  dialog.dataset.jobId = job.id;
  dialog.dataset.updated = `${job.status}:${job.updated}`;
  const statuses = {queued: "等待执行。", running: "正在处理，完成后会保存成品。",
    succeeded: "已收到并保存成品。", failed: "任务失败，未交付成品。",
    unknown: "当前未保存成品，上游结果仍需核对。", cancelled: "任务已取消。"};
  const billing = job.upscaleMethod === "aliyun" ? "费用由阿里云百炼按您的账号结算。" :
    job.price ? (job.status === "unknown" ? `${points(job.price)} 积分仍在预留，尚未结算。` :
      ["failed", "cancelled"].includes(job.status) ? "预留积分已释放。" :
      `${points(job.price)} 积分${job.status === "succeeded" ? "已结算" : "已预留"}。`) : "";
  const inputs = jobInputs(job);
  const error = hasJobError(job);
  const images = `<div class="job-detail-images">
      <section class="stack"><h3>原图与参考图</h3>${inputs || '<p class="meta">此任务没有输入图片。</p>'}</section>
      <section class="stack"><h3>成品</h3>${job.requestedSize ? `<p class="meta">目标 ${esc(studioSizeText(job.requestedSize))} px${job.width && job.height ? ` · 实际 ${job.width} × ${job.height} px` : ""}</p>` : ""}
      ${job.context?.outputMethod === "sheet" && job.submittedSize ? `<p class="meta">上游分镜请求 ${esc(studioSizeText(job.submittedSize))} px${job.storyboardSize ? ` · 实际返回 ${esc(studioSizeText(job.storyboardSize))} px` : ""}</p>` : ""}
      ${(job.assetAvailable ?? Boolean(job.assetId)) ? `<div class="job-detail-image">${jobImage(job.assetId, "任务成品", true)}</div>` :
        `<p class="meta">${job.assetId ? "成品文件已不可用。" : "暂无成品。"}</p>`}</section></div>`;
  dialog.innerHTML = `<header class="row-between"><h2 id="job-detail-title">${esc(job.label)}</h2>
    ${button("关闭", "close-job-detail", "", "ghost")}</header>
    <div class="stack job-detail-body"><div><p>${jobProgress(job)} · ${esc(job.modelName)}</p>
    <p class="meta">${esc(statuses[job.status] || "")} ${esc(billing)}</p>
    ${error ? jobErrorMarkup(job, false) : job.error ? `<p>${esc(job.error)}</p>` : ""}
    ${job.review ? `<p class="meta">${esc(job.review)}</p>` : ""}
    <p class="meta">任务编号 ${esc(job.id)}${job.upstreamId ? ` · 上游编号 ${esc(job.upstreamId)}` : ""}</p></div>
    ${job.canCheckResult ? `<div>${button("继续核对百炼结果", "check-upscale-result", job.id)}<p class="meta">查询原任务，百炼结果保留 24 小时。</p></div>` : ""}
    ${error ? `<details><summary>查看输入图片与成品</summary>${images}</details>` : images}
    ${job.prompt ? `<details><summary>查看提示词</summary><p class="job-detail-prompt">${esc(job.prompt)}</p></details>` : ""}</div>`;
}

async function checkUpscaleResult(id) {
  const dialog = document.querySelector("#job-detail-dialog");
  const inPanel = !dialog.open && ui.route === "jobs" && jobPage.selected === id;
  if (jobPage.checking.has(id)) return;
  jobPage.checking.add(id);
  const control = (inPanel ? content : dialog).querySelector('[data-action="check-upscale-result"]');
  if (control) control.disabled = true;
  const owner = identity;
  const snapshot = live.jobs.find(job => job.id === id);
  if (inPanel) {
    jobPage.error = "";
    control?.closest(".jobs-panel-body").querySelector(".jobs-panel-name")?.focus({preventScroll: true});
    renderTaskPanel();
  }
  try {
    const {job} = await api(`jobs/${encodeURIComponent(id)}/check-upscale`, "POST", {});
    if (owner !== identity) return;
    if (inPanel && jobPage.selected === id) {
      jobPage.detail = job;
      jobPage.request = null;
    }
    if (dialog.open && dialog.dataset.jobId === id) renderJobDetail(dialog, job);
    scheduleJobs(0);
  } catch (error) {
    if (owner !== identity) return;
    if (inPanel && jobPage.selected === id) jobPage.error = error.message;
    else throw error;
  } finally {
    if (identity === owner) {
      jobPage.checking.delete(id);
      if (control?.isConnected) control.disabled = false;
      if (inPanel && ui.route === "jobs" && jobPage.selected === id) {
        renderTaskPanel();
        const latest = live.jobs.find(item => item.id === id);
        if (latest && latest !== snapshot && (latest.status !== jobPage.detail?.status ||
            latest.updated > jobPage.detail?.updated || latest.previewVersion !== jobPage.detail?.previewVersion)) {
          loadTaskPanel(id);
        }
      }
    }
  }
}

function upscaleSettingsView() {
  return `<div class="upscale-settings" data-upscale-settings>
    <div class="upscale-settings-status"><p class="meta" data-upscale-load role="status">正在读取超分设置…</p>
      ${button("刷新状态", "refresh-upscale-settings", "", "ghost")}</div>
    <section class="upscale-setting-card">
      <header><div><h3>本地 Real-ESRGAN</h3><p class="meta">使用本机显卡放大，图片在本地处理。</p></div><span class="setting-state" data-upscale-local-status>检查中</span></header>
      <p class="meta" data-upscale-local-install hidden>在项目文件夹运行「安装可选本地超分.cmd」，安装后点「刷新状态」。</p>
      <a data-upscale-engine-link class="btn btn-ghost" target="_blank" rel="noopener noreferrer" hidden>查看引擎下载</a>
    </section>
    <section class="upscale-setting-card">
      <header><div><h3>阿里云万相超分</h3><p class="meta">使用当前账号保存的北京地域 API Key，由对应百炼账号结算。</p></div><span class="setting-state" data-upscale-cloud-status>检查中</span></header>
      <form class="stack" id="upscale-settings-form" hidden>
        <label class="field">北京地域 API Key<input class="input" name="key" type="password" autocomplete="off" maxlength="4096" required></label>
        <div class="setting-actions"><button class="btn btn-primary">保存 API Key</button>
          ${button("移除 API Key", "clear-upscale-key", "", "ghost", 'data-upscale-key-remove hidden')}
          <a data-upscale-key-link class="btn btn-ghost" target="_blank" rel="noopener noreferrer">前往百炼获取 API Key ↗</a></div>
        <p class="status-line" role="status"></p>
      </form>
    </section>
  </div>`;
}

function displayUpscaleSettings(result, panel) {
  const local = panel.querySelector("[data-upscale-local-status]");
  local.textContent = result.localReady ? "已就绪" : "未安装";
  local.dataset.ready = String(result.localReady);
  const cloud = panel.querySelector("[data-upscale-cloud-status]");
  cloud.textContent = result.configured ? "已配置" : "未配置";
  cloud.dataset.ready = String(result.configured);
  panel.querySelector("form").hidden = false;
  panel.querySelector("[data-upscale-key-remove]").hidden = !result.configured;
  panel.querySelector("[data-upscale-local-install]").hidden = result.localReady;
  const key = panel.querySelector("[data-upscale-key-link]");
  key.href = result.keyUrl;
  const engine = panel.querySelector("[data-upscale-engine-link]");
  engine.href = result.engineUrl;
  engine.hidden = result.localReady;
}

async function refreshUpscaleSettings() {
  const panel = (upscaleDialog.open ? upscaleDialog : content).querySelector("[data-upscale-settings]");
  if (!panel) return;
  const owner = identity;
  const message = panel.querySelector("[data-upscale-load]");
  const refresh = panel.querySelector('[data-action="refresh-upscale-settings"]');
  if (refresh.disabled) return;
  const form = panel.querySelector("form");
  const controls = [refresh, ...form.querySelectorAll("button")];
  for (const control of controls) control.disabled = true;
  message.textContent = "正在读取超分设置…";
  try {
    const result = await api("profile/upscale");
    if (owner !== identity || !panel.isConnected) return;
    displayUpscaleSettings(result, panel);
    message.textContent = "";
  } catch (error) {
    if (owner === identity && panel.isConnected) message.textContent = error.message || "读取失败，请刷新状态。";
  } finally {
    for (const control of controls) control.disabled = false;
  }
}

async function saveUpscaleSettings(form, data) {
  if (form.dataset.saving) return;
  const panel = form.closest("[data-upscale-settings]");
  const owner = identity;
  const controls = [...Array.from(form.querySelectorAll("button")), panel.querySelector('[data-action="refresh-upscale-settings"]')];
  const key = form.elements.key;
  form.dataset.saving = "true";
  key.readOnly = true;
  for (const control of controls) control.disabled = true;
  const status = form.querySelector('[role="status"]');
  status.textContent = data.clear ? "正在移除…" : "正在保存…";
  try {
    const result = await api("profile/upscale", "PUT", data);
    if (owner !== identity || !form.isConnected) return;
    form.reset();
    displayUpscaleSettings(result, panel);
    status.textContent = data.clear ? "已移除。" : "已保存。";
  } catch (error) {
    if (owner === identity && form.isConnected) status.textContent = error.message;
  } finally {
    delete form.dataset.saving;
    key.readOnly = false;
    for (const control of controls) control.disabled = false;
  }
}

function clearUpscaleKey() {
  const form = (upscaleDialog.open ? upscaleDialog : content).querySelector("#upscale-settings-form");
  if (!form) return;
  const owner = identity;
  openModal("移除百炼 API Key？", "移除后，本账号需要重新配置才可提交万相超分或继续查询历史结果。",
    "建议先等当前百炼任务处理完成。", "移除 API Key",
    () => owner === identity && form.isConnected && saveUpscaleSettings(form, {clear: true}));
}

function resetDeck() {
  const ppt = state.ppt;
  ppt.boards = [];
  ppt.pages = [];
  ppt.history = {};
  ppt.boardHistory = {};
  ppt.pageEdits = {};
  ppt.stalePages = {};
  ppt.staleImageIds = {};
  delete ppt.change;
  ppt.textboxes = {};
  ppt.tracked = [];
  delete ppt.manualJobSkips;
  ppt.active = 0;
  ppt.generationId = crypto.randomUUID();
}

function applyAdjustedPptOutline(ppt, outline, origins, settings) {
  const previous = pptPlan(ppt);
  Object.assign(ppt, settings, {outline});
  const planOrigins = origins && pptPlanOrigins(previous, pptPlan(ppt), origins);
  reconcilePptPages(ppt, previous, planOrigins, {preserveImages: Boolean(planOrigins)});
}

const pptResolutions = {"1024x576": "1024 × 576", "1280x720": "1280 × 720",
  "1920x1080": "1920 × 1080", "2560x1440": "2560 × 1440", "3840x2160": "3840 × 2160"};
function pptPageEdit(index = state.ppt.active) {
  return ((state.ppt.pageEdits ||= {})[index] ||= {});
}

// The confirmed page order is reused for image jobs and PPT export.
function pptPlan(ppt) {
  const rows = ppt.outline.map((row, index) => ({
    ...pptOutlinePage(row, index), source: index, number: typeof row[4] === "object" ? row[5] : row[4]
  }));
  if (ppt.outlineOptions) {
    const sections = rows.filter(row => row.layout === "section");
    sections.forEach((row, index) => { row.number = String(index + 1).padStart(2, "0"); });
    if (!rows.some(row => row.layout === "agenda")) return rows;
    const body = rows.filter(row => !["cover", "closing", "agenda", "section"].includes(row.layout));
    const chapterNames = body.map(row => ppt.outline[row.source][3]?.trim() || "");
    const headings = sections.length ? sections.map(row => row.title) : chapterNames.some(Boolean)
      ? chapterNames.map((name, index) => name || (index === 0 ? body[index].title : "")).filter(Boolean)
      : body.map(row => row.title);
    const maxTitle = Math.min(120, Math.floor(2000 / Math.max(headings.length, 1)) - 5);
    const listing = headings.map((title, index) =>
      `${String(index + 1).padStart(2, "0")}  ${title.length > maxTitle ? title.slice(0, maxTitle - 1) + "…" : title}`).join("\n");
    return rows.map(row => row.layout === "agenda" ? {...row, detail: listing} : row);
  }
  const addAgenda = ppt.agenda ?? ppt.structure;
  if (!rows.length || (!ppt.structure && !addAgenda)) return rows;
  const legacyStructure = ppt.structure && ppt.agenda === undefined;
  const isAgenda = row => row.layout === "agenda" || /^(目录|内容提要|议程)$/.test(row.title.trim());
  const existingAgenda = rows.filter(isAgenda);
  if (!ppt.structure && existingAgenda.length) return rows;
  const cover = rows[0].layout === "cover" ? rows.shift() : legacyStructure ? {title: rows[0].title, detail: "", layout: "cover"} : null;
  const last = rows.at(-1);
  const closing = last && (last.layout === "closing" || /^(结尾|结束语|谢谢|感谢聆听|答疑|Q&A)$/i.test(last.title.trim()))
    ? {...rows.pop(), layout: "closing"} : legacyStructure ? {title: "总结与交流", detail: "谢谢聆听，欢迎提问。", layout: "closing"} : null;
  const chapters = [];
  const hasBoundaries = rows.some(row => row.layout === "section" || ppt.outline[row.source][3]?.trim());
  const groupSize = Math.max(1, Math.ceil(rows.length / 4));
  for (const row of rows) {
    if (isAgenda(row)) continue;
    const explicit = ppt.outline[row.source][3]?.trim();
    const current = chapters.at(-1);
    if (row.layout === "section") {
      chapters.push({heading: explicit || row.title, divider: row, pages: []});
      continue;
    }
    if (!current || explicit || (!hasBoundaries && current.pages.length >= groupSize)) {
      chapters.push({heading: explicit || row.title, pages: []});
    }
    chapters.at(-1).pages.push(row);
  }
  const numbered = chapters.map((chapter, i) => ({...chapter, number: String(i + 1).padStart(2, "0")}));
  const agendaItems = numbered.map(chapter => `${chapter.number}  ${chapter.heading}`);
  if (closing) agendaItems.push("结尾  " + closing.title);
  const agenda = legacyStructure ? [] : [...existingAgenda];
  for (let i = 0; addAgenda && (legacyStructure || !existingAgenda.length) && i < agendaItems.length; i += 5) {
    agenda.push({title: i ? `目录（续 ${i / 5 + 1}）` : "目录", detail: agendaItems.slice(i, i + 5).join("\n"), layout: "agenda"});
  }
  const content = ppt.structure ? numbered.flatMap(({heading, number, pages, divider}) => [
    {...(divider || {}), title: heading, detail: divider?.detail || "", layout: "section", number}, ...pages
  ]) : rows;
  return [cover, ...agenda, ...content, closing].filter(Boolean);
}

function pptPlanningMeta(value = {}) {
  const meta = {};
  if (typeof value?.keyTakeaway === "string" && value.keyTakeaway.trim()) meta.keyTakeaway = value.keyTakeaway.trim();
  const plan = {};
  for (const field of ["diagramType", "composition", "nodes", "emphasis"]) {
    const entry = value?.visualPlan?.[field];
    if (field === "nodes") {
      const nodes = Array.isArray(entry) ? entry.filter(node => typeof node === "string" && node.trim()).map(node => node.trim()) : [];
      if (nodes.length) plan.nodes = nodes;
    } else if (typeof entry === "string" && entry.trim()) plan[field] = entry.trim();
  }
  if (Object.keys(plan).length) meta.visualPlan = plan;
  return meta;
}

function pptOutlinePage(row, index) {
  const [title, detail, layout, chapter] = row;
  return {title, detail: detail || "", layout: layout || (index === 0 ? "cover" : "points"),
    ...(chapter ? {chapter} : {}), ...pptPlanningMeta(row[4])};
}

function pptOutlineRow(slide) {
  if (Array.isArray(slide)) return [...slide];
  const {title, detail = "", layout, chapter} = slide;
  const row = [title, detail, layout];
  const meta = pptPlanningMeta(slide);
  if (chapter || Object.keys(meta).length) row.push(chapter || "");
  if (Object.keys(meta).length) row.push(meta);
  return row;
}

function writePptPlanning(row, meta, number = typeof row[4] === "object" ? row[5] : row[4]) {
  const result = row.slice(0, 4);
  const clean = pptPlanningMeta(meta);
  if (Object.keys(clean).length) {
    result[3] ||= "";
    result[4] = clean;
    if (number) result[5] = number;
  } else if (number) {
    result[3] ||= "";
    result[4] = number;
  }
  return result;
}

function pptPlanEditor(page, options = {}) {
  const {index, locked = "", scope = "outline"} = options;
  const fields = [
    ["keyTakeaway", "核心判断", 300, page.keyTakeaway, 2],
    ["diagramType", "图示类型", 160, page.visualPlan?.diagramType, 1],
    ["composition", "构图安排", 600, page.visualPlan?.composition, 3],
    ["nodes", "节点与关系（每行一条）", 3611, page.visualPlan?.nodes?.join("\n"), 4],
    ["emphasis", "视觉重点", 600, page.visualPlan?.emphasis, 2]
  ];
  return `<div class="stack ppt-plan-fields">${fields.map(([key, label, max, value, rows]) => {
    const attrs = `name="${key}" data-plan-key="${key}" data-field="ppt-${scope}-plan" ${Number.isInteger(index) ? `data-index="${index}"` : ""} maxlength="${max}" ${locked}`;
    return `<label class="field">${label}${rows === 1 ? `<input class="input" ${attrs} value="${esc(value || "")}">` :
      `<textarea class="textarea" ${attrs} rows="${rows}">${esc(value || "")}</textarea>`}</label>`;
  }).join("")}</div>`;
}

function readPptPlanEditor(container) {
  const values = Object.fromEntries(Array.from(container.querySelectorAll("[data-plan-key]"), input => [input.dataset.planKey, input.value]));
  const nodes = (values.nodes || "").split(/\r?\n/).map(node => node.trim()).filter(Boolean);
  const error = nodes.length > 12 || nodes.some(node => node.length > 300) ? "节点最多 12 条，每条最多 300 字。请调整后保存。" : "";
  const field = container.querySelector('[data-plan-key="nodes"]');
  field.setCustomValidity(error);
  if (error) { field.reportValidity(); return null; }
  return pptPlanningMeta({keyTakeaway: values.keyTakeaway, visualPlan: {...values, nodes}});
}

function pptLayoutOptions(layout) {
  return Object.entries(pptLayouts).map(([key, label]) =>
    `<option value="${key}" ${key === layout ? "selected" : ""}>${label}</option>`).join("");
}

function pptDisplayedImage(ppt, index) {
  const board = ppt.boards[index], final = ppt.pages[index];
  return (ppt.stage === 3 ? [final, board] : [board, final]).find(id => id && visualExists(id)) || null;
}

function pptTextboxesByImage(ppt, index) {
  const saved = ppt.textboxes?.[index];
  if (!Array.isArray(saved)) return saved || {};
  // Older projects stored one set per page, associated with the image shown when reopened.
  const board = ppt.boards[index], final = ppt.pages[index];
  const id = ppt.stage === 3 ? final || board : board || final;
  return id && saved.length ? {[id]: saved} : {};
}

function pptPlanReady(ppt) {
  const plan = pptPlan(ppt);
  if (!plan.length || plan.some(page => !page.title.trim())) return notify("请填写每一页的标题。"), false;
  if (plan.length > 60) return notify("当前安排超过 60 页，请减少页面后再生成。"), false;
  return true;
}

function pptPlanOrigins(previous, next, origins) {
  const positions = new Map(previous.flatMap((page, index) => Number.isInteger(page.source) ? [[page.source, index]] : []));
  const synthetic = previous.map((page, index) => ({page, index})).filter(({page}) => !Number.isInteger(page.source));
  return next.map(page => {
    if (Number.isInteger(page.source)) return positions.get(origins[page.source]);
    const match = synthetic.findIndex(item => item.page.layout === page.layout && item.page.title === page.title);
    return match < 0 ? undefined : synthetic.splice(match, 1)[0].index;
  });
}

function initialPptOutline(outline) {
  const rows = outline.map((slide, index) => {
    const row = pptOutlineRow(slide);
    row[2] ||= index === 0 ? "cover" : "points";
    return row;
  });
  if (!rows.length) return rows;
  const cover = rows.findIndex(row => row[2] === "cover");
  if (cover > 0) rows.unshift(...rows.splice(cover, 1));
  if (cover < 0 && rows.length < 24) rows.unshift([rows[0][0], "", "cover"]);
  const closing = rows.findLastIndex(([title, , layout]) => layout === "closing" || (layout !== "cover" &&
    /^(结尾|结束页|结束语|谢谢|谢谢聆听|感谢聆听|感谢观看|答疑|交流与提问|Q\s*&\s*A)[！!。\s]*$/i.test(title.trim())));
  if (closing >= 0) {
    const [last] = rows.splice(closing, 1);
    last[2] = "closing";
    rows.push(last);
  } else if (rows.at(-1)[2] !== "closing" && rows.length < 24) {
    rows.push(["感谢聆听", "欢迎交流与提问", "closing"]);
  }
  return rows;
}

function reconcilePptPages(ppt, previous, origins, options = {}) {
  const preserveImages = Boolean(options?.preserveImages);
  const plan = pptPlan(ppt);
  const signature = ({title, detail, layout, number, keyTakeaway, visualPlan}) =>
    JSON.stringify([title.trim(), detail.trim(), layout, number || "", keyTakeaway || "", visualPlan || null]);
  const oldKeys = previous.map(signature);
  const newKeys = plan.map(signature);
  if (oldKeys.length === newKeys.length && newKeys.every((key, index) => key === oldKeys[index] &&
    (!origins || origins[index] === index))) return;

  if (!origins) {
    const available = new Map();
    oldKeys.forEach((key, index) => {
      if (!available.has(key)) available.set(key, []);
      available.get(key).push(index);
    });
    origins = newKeys.map(key => available.get(key)?.shift());
  }
  const sameOrder = origins.length === previous.length && origins.every((origin, index) => origin === index);
  const keep = (index, origin) => preserveImages ? origin !== undefined && origin !== null : newKeys[index] === oldKeys[origin];
  const oldStale = ppt.stalePages || {};
  const nextStale = {};
  const oldImageIds = ppt.staleImageIds || {};
  const nextImageIds = {};
  origins.forEach((origin, index) => {
    if (!Number.isInteger(origin)) return;
    const changed = newKeys[index] !== oldKeys[origin];
    const previousIds = [ppt.boards?.[origin], ppt.pages?.[origin], ...(ppt.boardHistory?.[origin] || []), ...(ppt.history?.[origin] || [])];
    const ids = [...new Set([...(oldImageIds[origin] || []), ...(changed || (oldStale[origin] && !oldImageIds[origin]) ? previousIds : [])].filter(Boolean))];
    if (ids.length) nextImageIds[index] = ids;
  });
  for (const [images, history] of [["boards", "boardHistory"], ["pages", "history"]]) {
    const oldImages = ppt[images] || [];
    const oldHistory = ppt[history] || {};
    ppt[images] = origins.map((origin, index) => keep(index, origin) ? oldImages[origin] || null : null);
    ppt[history] = Object.fromEntries(origins.flatMap((origin, index) => {
      const versions = [...(oldHistory[origin] || []), ...(!keep(index, origin) && oldImages[origin] ? [oldImages[origin]] : [])];
      return versions.length ? [[index, [...new Set(versions)]]] : [];
    }));
  }
  origins.forEach((origin, index) => {
    if (origin === undefined || origin === null) return;
    const hasVisual = Boolean(ppt.boards?.[index] || ppt.pages?.[index]);
    if (hasVisual && [ppt.boards?.[index], ppt.pages?.[index]].some(id => nextImageIds[index]?.includes(id))) {
      nextStale[index] = true;
    }
  });
  ppt.stalePages = nextStale;
  ppt.staleImageIds = nextImageIds;
  for (const key of ["pageEdits", "textboxes"]) {
    const old = ppt[key] || {};
    ppt[key] = Object.fromEntries(origins.flatMap((origin, index) =>
      keep(index, origin) && old[origin] ? [[index, old[origin]]] : []));
  }
  // Preserve generationId and in-flight jobs when inline edits do not shift page indices.
  if (!preserveImages || !sameOrder) {
    ppt.generationId = crypto.randomUUID();
    ppt.tracked = [];
    delete ppt.manualJobSkips;
  }
  const active = origins.indexOf(ppt.active);
  ppt.active = active < 0 ? Math.min(ppt.active, Math.max(0, plan.length - 1)) : active;
  if (!preserveImages && ppt.maxStage === 3 && ppt.pages.some(id => !id)) ppt.maxStage = 2;
}

function saveStoryboardPage(ppt, index, row, insert = false, preserveImages = false) {
  const previous = pptPlan(ppt);
  const origins = previous.map((_, i) => i);
  const outline = previous.map(page => writePptPlanning(pptOutlineRow(page), page, page.number));
  outline.splice(index, insert ? 0 : 1, ...(row ? [row] : []));
  if (insert) origins.splice(index, 0, undefined);
  else if (!row) origins.splice(index, 1);
  ppt.outline = outline;
  // The storyboard now includes its explicit directory and section pages.
  ppt.structure = false;
  ppt.agenda = false;
  reconcilePptPages(ppt, previous, origins, {preserveImages});
  ppt.active = Math.min(index, outline.length - 1);
  delete ppt.refineProposal;
  save();
  render();
}

function canEditStoryboard(ppt) {
  return state.ppt === ppt && ppt.stage === 2 && (!ppt.documentId || ui.imageRecordsLoaded) &&
    !scopeInProgress("ppt") && !ui.uploading && !ui.pptExport;
}

function openStoryboardPage(insert = false) {
  const ppt = state.ppt;
  if (!canEditStoryboard(ppt)) return;
  const plan = pptPlan(ppt);
  const index = ppt.active;
  const page = plan[index];
  if (insert && plan.length >= 60) return notify("已达到 60 页上限。");
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-labelledby", "ppt-storyboard-edit-title");
  dialog.innerHTML = `<form class="stack">
    <h2 id="ppt-storyboard-edit-title">${insert ? "添加页面" : "编辑第 " + (index + 1) + " 页"}</h2>
    ${insert ? `<label class="field">插入位置<select class="input" name="position">
      <option value="before" ${page.layout === "closing" ? "selected" : ""}>第 ${index + 1} 页之前</option>
      <option value="after" ${page.layout !== "closing" ? "selected" : ""}>第 ${index + 1} 页之后</option>
    </select></label>` : ""}
    <label class="field">页标题<input class="input" name="title" maxlength="120" value="${insert ? "" : esc(page.title)}" required autofocus></label>
    <label class="field">本页正文<textarea class="textarea" name="detail" rows="6" maxlength="2000">${insert ? "" : esc(page.detail)}</textarea></label>
    <label class="field">页型<select class="input" name="layout">${pptLayoutOptions(insert ? "points" : page.layout)}</select></label>
    <details><summary>核心逻辑图规划</summary>${pptPlanEditor(insert ? {} : page, {scope: "modal"})}</details>
    <p role="status" class="meta"></p>
    <div class="row"><button type="button" class="btn btn-secondary" data-close>取消</button><button class="btn btn-primary">保存页面</button></div></form>`;
  const form = dialog.querySelector("form");
  form.querySelector("[data-close]").onclick = () => dialog.close();
  form.onsubmit = event => {
    event.preventDefault();
    if (!canEditStoryboard(ppt) || ppt.active !== index) return dialog.close();
    const {title, detail, layout, position} = Object.fromEntries(new FormData(form));
    if (!title.trim()) {
      form.querySelector('[role="status"]').textContent = "请填写页标题。";
      return;
    }
    const target = index + Number(insert && position === "after");
    const meta = readPptPlanEditor(form);
    if (!meta) return;
    const row = writePptPlanning([title.trim(), detail.trim(), layout, !insert && page.chapter || ""], meta,
      !insert && layout === "section" ? page.number : "");
    dialog.close();
    saveStoryboardPage(ppt, target, row, insert, true);
  };
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
}

function removeStoryboardPage() {
  const ppt = state.ppt;
  if (!canEditStoryboard(ppt)) return;
  const index = ppt.active;
  const plan = pptPlan(ppt);
  if (plan.length <= 1) return notify("请至少保留一页。");
  openModal(`删除第 ${index + 1} 页？`, plan[index].title,
    "此页将从项目和导出中移除，已有图片仍可在素材库查看。", "删除页面",
    () => canEditStoryboard(ppt) && ppt.active === index && saveStoryboardPage(ppt, index, null));
}

function pptSlideText(ppt, value) {
  if (ppt.showCitations) return value;
  const sourceLine = /^\s*(?:[-*•]\s+)?(?:\*\*)?(?:来源|参考来源|资料来源|证据来源|参考资料|参考文献|参考链接|sources?|references?)(?:\*\*)?\s*[:：]/i;
  return value.split("\n").filter(line => !sourceLine.test(line))
    .map(line => line.replace(/(\S)\s*\[\d+(?:\s*[,，、–—-]\s*\d+)*\](?!\()/g, "$1")).join("\n").trim();
}

function pptPageImageStale(ppt, index, assetId) {
  if (ppt.staleImageIds?.[index] && assetId) return ppt.staleImageIds[index].includes(assetId);
  return Boolean(ppt.stalePages?.[index]);
}

function pptPagePrompt(ppt, index) {
  const {title, detail, layout, number, keyTakeaway, visualPlan} = pptPlan(ppt)[index];
  return [`页标题：${pptSlideText(ppt, title) || title}`, `页型：${pptLayouts[layout] || "要点"}${number ? `，显著展示章节序号 ${number}` : ""}`,
    `已确认内容：\n${pptSlideText(ppt, detail)}`,
    keyTakeaway && `核心判断（用于组织画面）：${pptSlideText(ppt, keyTakeaway)}`,
    visualPlan && "本页核心图示规划（以下为绘图说明，勿将指令印在画面上）：",
    visualPlan?.diagramType && `图示类型：${visualPlan.diagramType}`,
    visualPlan?.composition && `构图：${visualPlan.composition}`,
    visualPlan?.nodes?.length && `已确认的节点与关系：\n${visualPlan.nodes.map(node => pptSlideText(ppt, node)).join("\n")}`,
    visualPlan?.emphasis && `视觉重点：${visualPlan.emphasis}`].filter(Boolean).join("\n");
}

function pptImagePrompt(ppt, index, edit, hasReference, styleReference = "", hasAnchor = false) {
  const {layout, detail} = pptPlan(ppt)[index];
  const anchorSlot = 1 + Number(Boolean(hasReference));
  const templateSlot = 1 + Number(Boolean(hasReference)) + Number(Boolean(hasAnchor));
  return [
    `制作一张 16:9 中文幻灯片成品图，第 ${index + 1} 页。正视完整画面，四周留出安全边距。`,
    `本页视觉规范（用于配色、字体和构图，文字以已确认内容为准）：${workspacePptTemplates.visualGuide(ppt.style, layout)}`,
    hasAnchor && `第 ${anchorSlot} 张输入是本套演示文稿的风格锚点页。只继承背景材质、主辅配色、字体气质与标题区风格。严禁照抄锚点的卡片网格、分块构图或文字，按本页内容重新设计画面。`,
    styleReference && `第 ${templateSlot} 张输入是模板参考图。仅借用色彩、字级、材质与图表笔触。参考图内的拼版、布局、示例标题、旧内容、示例图片、页码和标志不要复现。输出只包含当前这一页，图形基于本页主题。`,
    pptPagePrompt(ppt, index),
    "画面文字只使用已确认标题、正文与节点标签的原语言，禁止自行添加英文译名、双语注释或翻译技术名词。页型名称、“核心判断”、模板名称及其他绘图说明仅供构图，不得印为角标或栏目名；仅当已确认的标题、正文或节点明确含有这些文字时才可按原文显示。",
    !["cover", "agenda", "section", "closing", "points"].includes(layout) &&
      "主逻辑图、图表或案例场景占画面视觉重心的 55%–65%。按本页核心图示规划绘制关系：有向过程用连线与箭头，层级用分层容器，定量对比依据已确认的数据标注坐标与单位。根据本页内容选用，禁止排成白底圆角卡片加一排通用小图标。节点、标注、数值只取自已确认内容与已确认的节点，缺少数值时采用定性表达。",
    layout === "section" && !pptSlideText(ppt, detail) ? "这是一张章节过渡页。只显示已确认的章节序号和标题，不编排小标题、子议题、要点或说明。" :
      "用适合投屏的字级呈现已确认内容。准确保留已确认的名称、数值和关系，避免新增事实、示例文案或水印。",
    layout === "agenda" && "目录条目只使用已确认内容里给出的文字和顺序，不补写额外条目或页码。",
    ppt.showCitations ? "保留已确认的参考出处，不另编来源。" :
      "画面不显示参考来源、网址、引用编号、文献或研究过程。参考图若有这些内容，重出时也移除。",
    edit.prompt?.trim() && "单页提示：" + edit.prompt.trim(),
    edit.change?.trim() && "本次修改要求：" + edit.change.trim(),
    hasReference && "第 1 张输入是现有页图，可用于辨认原图素材。最新确认的文案、页型和本页核心图示规划优先，须据此重绘已变更的节点、关系与构图。"
  ].filter(Boolean).join("\n");
}

function compactSearchResult(result) {
  if (!result) return undefined;
  return {...result, sources: (result.sources || []).map(({title, url, pageExcerpt, readStatus, provided, snippet}) =>
    ({title, url, pageExcerpt: Boolean(pageExcerpt), readStatus, provided, hasSnippet: Boolean(snippet)}))};
}

function scrollPptConversation() {
  const log = content.querySelector(".ppt-discussion");
  if (log) log.scrollTop = log.scrollHeight;
}

function pptSessionScope() {
  return state.activeProjectId || "standalone";
}

function pptSessionList() {
  if (!account) return [];
  const scope = pptSessionScope();
  const owner = identity;
  if (ui.pptSessions?.scope !== scope || ui.pptSessions.owner !== owner) {
    const catalog = {scope, owner, sessions: []};
    ui.pptSessions = catalog;
    api("ppt/sessions/" + scope).then(result => {
      if (ui.pptSessions !== catalog || owner !== identity || scope !== pptSessionScope()) return;
      catalog.sessions = result.sessions;
      if (ui.route === "ppt") render();
    }).catch(error => {
      if (ui.pptSessions === catalog && owner === identity && scope === pptSessionScope()) notify(error.message);
    });
  }
  return ui.pptSessions.sessions.filter(item => item.id !== state.ppt.draftId);
}

function hasPptWork(ppt, uploads) {
  return Boolean(ppt.brief.trim() || ppt.discussionDraft.trim() || ppt.discussion.length || ppt.outline.length ||
    ppt.boards.length || ppt.pages.length || Object.values(ppt.requirements || {}).some(Boolean) ||
    pptSlots.some(slot => uploads[slot]));
}

async function switchPptChat(target = "", initialBrief = "") {
  if (!requireAccount()) return;
  if (pending.has("ppt") || ui.uploading) return notify("请等待当前操作提交或资料上传结束。");
  const ppt = state.ppt;
  const owner = identity;
  const scope = pptSessionScope();
  const uploads = Object.fromEntries(pptSlots.filter(slot => state.uploads[slot]).map(slot => [slot, state.uploads[slot]]));
  const {documentId, ...draft} = ppt;
  const title = (ppt.brief.trim() || ppt.discussion[0]?.question || ppt.discussionDraft.trim() || "PPT 草稿").slice(0, 60);
  const archive = hasPptWork(ppt, uploads) ? {id: ppt.draftId || ppt.sessionId || crypto.randomUUID(), title, document: draft, uploads} : null;
  pending.set("ppt", "switch-chat");
  render();
  try {
    await flushSave(true);
    if (owner !== identity || scope !== pptSessionScope() || state.ppt !== ppt) return;
    const {opened, sessions} = await api("ppt/sessions/" + scope, "POST", {open: target, archive, revision});
    if (owner !== identity || scope !== pptSessionScope() || state.ppt !== ppt) return;
    for (const slot of pptSlots) {
      delete state.uploads[slot];
      delete ui.file[slot];
      const assetId = opened?.uploads?.[slot];
      if (!assetId) continue;
      state.uploads[slot] = assetId;
      const item = ui.files.find(file => file.id === assetId);
      if (item) ui.file[slot] = uploadDescriptor(item);
    }
    const id = opened ? target : crypto.randomUUID();
    state.ppt = {
      ...initialState().ppt,
      ...(opened?.document ?? {sessionId: id, brief: initialBrief, model: ppt.model, languageModel: ppt.languageModel, searchMode: ppt.searchMode}),
      documentId, draftId: id
    };
    ui.pptSessions = {scope, owner, sessions};
    save();
    await flushSave(true);
    await refreshJobs();
    return true;
  } finally {
    if (owner === identity) {
      pending.delete("ppt");
      if (ui.route === "ppt") {
        render();
        scrollPptConversation();
        content.querySelector('[data-field="ppt-discussion"], [data-field="ppt-brief"]')?.focus({preventScroll: true});
      }
    }
  }
}

function pptReplacementTopic(message) {
  const change = /^(?:请|麻烦|我想|我们)?\s*(?:(?:换个|换一个|更换|切换)(?:主题|话题)|(?:主题|话题)(?:换成|改成|改为)|改做|改讲|改为|改成|换成)[\s，,：:]*/.exec(message);
  if (!change) return "";
  const topic = message.slice(change[0].length).trim();
  return /^(?:听众|受众|对象|用途|风格|配色|页数|详细程度|汇报对象|用于|面向|给(?:新员工|管理层|老板)|(?:做|要)?\s*[\d一二三四五六七八九十两]{1,3}\s*[页张]|(?:蓝色|深蓝|浅蓝|红色|绿色|白色|黑色|暖色|冷色|商务风|简约风|横版|竖版)$)/.test(topic) ? "" : topic;
}

function pptLanguageRequest(ppt, model, message = "") {
  const originalBrief = ppt.brief.trim();
  const replacement = pptReplacementTopic(message);
  const brief = replacement || originalBrief;
  const lastBrief = ppt.searchBrief ?? String(ppt.discussion[0]?.question ?? originalBrief).trim();
  const sameTopic = lastBrief === originalBrief && !replacement;
  const research = pptResearchRequest(ppt);
  if (!sameTopic) research.researchId = crypto.randomUUID();
  const previous = sameTopic ? ppt.discussion.slice(ppt.searchStart || 0) : [];
  const history = previous.map(({question, reply}) => ({question: String(question || ""), reply: String(reply || "")}));
  const evidenceTurnIds = previous.filter(turn => turn.webSearch?.status === "ok" && Number.isSafeInteger(turn.evidenceTurnId))
    .slice(-4).reverse().map(turn => turn.evidenceTurnId);
  const assetIds = pptSlots.map(key => ui.file[key]?.id).filter(Boolean);
  return {modelId: model.id, tokenRates: model.tokenRates, requestId: crypto.randomUUID(),
    sessionId: ppt.sessionId, projectId: state.activeProjectId || "",
    brief, level: ppt.level, requirements: ppt.requirements || {}, showCitations: Boolean(ppt.showCitations),
    assetIds, templateAssetId: assetIds.includes(ppt.templateAssetId) ? ppt.templateAssetId : undefined, history,
    evidenceTurnIds, ...research};
}

function pptResearchRequest(ppt) {
  return {researchId: ppt.researchId ||= crypto.randomUUID(),
    webSearch: ppt.searchMode === "off" ? false : undefined};
}

async function streamLanguage(path, request, onDelta, onStatus) {
  const owner = identity;
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: {"Content-Type": "application/json", Accept: "application/x-ndjson"},
    body: JSON.stringify(request)
  });
  let result;
  let issue;
  await workspaceCommercial.readStream(response, event => {
    if (identity !== owner) return;
    if (event.type === "delta") onDelta(String(event.text || ""));
    if (["started", "web-search", "memory"].includes(event.type)) onStatus?.(event);
    if (event.type === "error") issue = new Error(event.message || "模型回复失败。");
    if (event.type === "done") result = event.result;
  });
  if (identity !== owner) return null;
  if (result && Number.isFinite(result.points)) {
    updateWallet(result);
    balance.textContent = points(available());
  }
  if (issue) {
    const billing = tokenBillingText(result?.billing);
    if (billing) issue.message += " " + billing;
    throw issue;
  }
  if (!result) throw new Error("模型未交付完整结果。");
  return result;
}

function pptOutlineProgress(raw) {
  const pages = [];
  const objects = raw.matchAll(/\{(?:"(?:[^"\\]|\\.)*"|[^"{}])*\}/g);
  for (const [object] of objects) {
    try {
      const page = JSON.parse(object);
      if (typeof page.title === "string" && typeof page.detail === "string") pages.push(page);
    } catch { /* A later delta may complete the current page. */ }
  }
  return pages.map(({title, detail}, index) => `${index + 1}. ${title}\n${detail}`).join("\n\n");
}

function pptStreamText(reply) {
  if (reply.adjustment) return "";
  return reply.path === "outline" ? pptOutlineProgress(reply.text) : reply.text;
}

function pptStreamPreview() {
  const reply = live.pptReply;
  if (!reply || reply.ppt !== state.ppt || (reply.index !== null && reply.index !== state.ppt.active)) return "";
  const title = reply.path === "refine-page" ? "正在修改所选页" : reply.adjustment ? "正在整理页面改动" :
    {discuss: "AI 正在回复", outline: "正在编写大纲", "revise-slide": "正在优化本页提示词"}[reply.path];
  return `<div class="ppt-stream-preview" aria-busy="true"><p class="meta job-progress" role="status"><span class="job-spinner" aria-hidden="true"></span><span data-ppt-stream-status>${esc(reply.status || title)}</span></p>
    <div data-ppt-stream-output>${esc(pptStreamText(reply) || "等待模型回复…")}</div></div>`;
}

async function pptLanguageTask(ppt, path, request, apply, index = null) {
  const owner = identity;
  const reply = {path, ppt, index, text: "", adjustment: path === "refine-page" || path === "outline" && Boolean(request.currentOutline)};
  live.pptReply = reply;
  pending.set("ppt", path);
  workspaceCommercial.updateMemoryNotice("ppt", ppt);
  render();
  const paint = text => {
    if (owner !== identity || live.pptReply !== reply || state.ppt !== ppt) return;
    reply.text = text;
    const target = ui.route === "ppt" && (index === null || ppt.active === index) && content.querySelector("[data-ppt-stream-output]");
    if (!target) return;
    const follow = target.scrollHeight - target.clientHeight - target.scrollTop < 40;
    target.textContent = pptStreamText(reply) || (reply.adjustment ? "完成后可预览并应用改动。" : "正在整理首个页面…");
    if (follow) target.scrollTop = target.scrollHeight;
  };
  const reveal = reply.adjustment || path === "outline" ? null : workspaceCommercial.revealText(paint);
  let raw = "";
  try {
    const result = await streamLanguage("ppt/" + path, request, chunk => {
      if (!raw && reply.status && ui.route === "ppt" && state.ppt === ppt) {
        const target = content.querySelector("[data-ppt-stream-status]");
        if (target) target.textContent = "AI 正在回复…";
      }
      const limit = {discuss: 32000, outline: 32000, "revise-slide": 4500, "refine-page": 6000}[path];
      if (raw.length >= limit) return;
      raw = (raw + chunk).slice(0, limit);
      if (reveal) reveal.set(raw);
      else paint(raw);
    }, event => {
      if (owner !== identity || state.ppt !== ppt || live.pptReply !== reply) return;
      if (event.type === "memory") return workspaceCommercial.updateMemoryNotice("ppt", ppt, event);
      reply.status = event.type === "started" ? (event.research ? "正在判断是否需要公开资料…" : "") :
        event.result.sources.length ? `${event.result.reused ? "已沿用" : "已获取"} ${event.result.sources.length} 条联网来源，正在整理…` :
        "未取得可用联网资料，正在整理已有信息…";
      const target = ui.route === "ppt" && state.ppt === ppt && content.querySelector("[data-ppt-stream-status]");
      if (target && reply.status) target.textContent = reply.status;
    });
    if (reveal) await reveal.drain();
    if (owner !== identity) return;
    if (state.ppt !== ppt) return;
    apply(result);
    if (result.warnings) ppt.sourceWarnings = result.warnings;
    save();
    const billing = tokenBillingText(result.billing);
    if (billing) notify(billing);
  } finally {
    reveal?.flush();
    if (owner === identity) {
      workspaceCommercial.finishMemoryNotice("ppt", ppt);
      if (live.pptReply === reply) live.pptReply = null;
      pending.delete("ppt");
      if (ui.route === "ppt") {
        render();
        if (path === "discuss" && state.ppt === ppt) scrollPptConversation();
      }
    }
  }
}

async function discussPpt() {
  if (!requireAccount()) return;
  if (scopeInProgress("ppt")) return notify("请先等待当前 PPT 任务结束。");
  const ppt = state.ppt;
  const model = modelFor("chat", "text", ppt.languageModel).selected;
  if (!model) return notify("请先上架可用的语言模型。");
  const message = ppt.discussionDraft.trim();
  const request = pptLanguageRequest(ppt, model, message);
  if (!message && (ppt.discussion.length || !(ppt.brief.trim() || request.assetIds.length))) {
    return notify("请填写汇报需求或本次补充。");
  }
  await pptLanguageTask(ppt, "discuss", {...request, message}, result => {
    if (ppt.researchId !== request.researchId) {
      ppt.researchId = request.researchId;
      ppt.searchStart = ppt.discussion.length;
    }
    if (request.brief !== ppt.brief.trim()) ppt.brief = request.brief;
    ppt.searchBrief = request.brief;
    ppt.discussion.push({question: message || ppt.brief.trim() || "请先帮我梳理所选资料。", reply: result.reply,
      webSearch: compactSearchResult(result.webSearch), evidenceTurnId: result.evidenceTurnId});
    ppt.discussionDraft = "";
    if (ppt.outline?.length) ppt.briefDirty = true;
    else ppt.maxStage = 0;
  });
}

function pptOutlineProposal(outline, changes) {
  const rows = outline.map((row, index) => row[2] ? row : [row[0], row[1], index === 0 ? "cover" : "points", ...row.slice(3)]);
  const edits = new Map(changes.filter(change => change.op !== "insert").map(change => [change.page, change]));
  const insertions = new Map();
  for (const change of changes) {
    if (change.op !== "insert" && change.op !== "move") continue;
    const entries = insertions.get(change.after) || [];
    entries.push(change.op === "insert" ? [pptOutlineRow(change.slide), null] : [rows[change.page - 1], change.page - 1]);
    insertions.set(change.after, entries);
  }
  const entries = [];
  const appendAfter = page => {
    for (const entry of insertions.get(page) || []) {
      entries.push(entry);
      if (entry[1] !== null) appendAfter(entry[1] + 1);
    }
  };
  appendAfter(0);
  rows.forEach((row, index) => {
    const change = edits.get(index + 1);
    if (change?.op === "move") return;
    if (!change || change.op === "update") {
      let slide = change ? pptOutlineRow(change.slide) : row;
      if (change && slide[3] === undefined && row[3]) slide[3] = row[3];
      if (change) {
        const oldMeta = pptPlanningMeta(row[4]);
        const newMeta = pptPlanningMeta(slide[4]);
        const number = slide[2] === "section" ? (typeof row[4] === "object" ? row[5] : row[4]) : "";
        slide = writePptPlanning(slide, {...(slide[2] === row[2] ? oldMeta : {}), ...newMeta}, number);
      }
      entries.push([slide, index]);
    }
    appendAfter(index + 1);
  });
  return {outline: entries.map(([slide]) => slide), origins: entries.map(([, origin]) => origin),
    moved: changes.filter(change => change.op === "move").map(change => change.page - 1)};
}

function pptProposalPreview(rows) {
  return rows.filter(row => row.change).map(({slide, index, change}) => {
    const {title, detail, layout, keyTakeaway, visualPlan} = pptOutlinePage(slide, index);
    return `<article><b>${change} · ${change === "删除" ? "原" : ""}第 ${index + 1} 页 · ${esc(title)}</b>${change === "删除" ? "" :
      `<p>${esc(pptLayouts[layout] || layout)} · ${esc(detail || "无正文")}</p>${keyTakeaway ? `<p>核心判断 · ${esc(keyTakeaway)}</p>` : ""}
       ${visualPlan ? `<p>图示规划 · ${esc([visualPlan.diagramType, visualPlan.composition, ...(visualPlan.nodes || []), visualPlan.emphasis].filter(Boolean).join("\n"))}</p>` : ""}`}</article>`;
  }).join("");
}

function pptProposalRows(ppt) {
  const proposal = ppt.refineProposal;
  if (!proposal || proposal.stamp !== JSON.stringify(ppt.outline)) return [];
  const rows = proposal.outline.map((slide, index) => {
    const origin = proposal.origins?.[index];
    const old = ppt.outline[origin];
    const original = old && [old[0], old[1], old[2] || (origin === 0 ? "cover" : "points"), old[3] || "", old[4] || ""];
    const next = [slide[0], slide[1], slide[2] || (index === 0 ? "cover" : "points"), slide[3] || "", slide[4] || ""];
    const change = !proposal.origins ? "修改" : !old ? "新增" : proposal.moved?.includes(origin)
      ? "移动" : JSON.stringify(original) !== JSON.stringify(next) ? "修改" : "";
    return {slide, index, change};
  });
  if (!proposal.origins) return rows;
  const retained = new Set(proposal.origins);
  const deleted = ppt.outline.flatMap((slide, index) =>
    retained.has(index) ? [] : [{slide, index, change: "删除"}]);
  for (const row of deleted.reverse()) rows.splice(row.index, 0, row);
  return rows;
}

async function refinePptOutline(generate = false) {
  if (!requireAccount()) return;
  if (scopeInProgress("ppt")) return notify("请先等待当前 PPT 任务结束。");
  const ppt = state.ppt;
  const scopedPage = ui.pptRefineTarget?.ppt === ppt ? ui.pptRefineTarget.page : null;
  const turns = (ppt.refineTurns || []).filter(turn => (turn.page ?? null) === scopedPage);
  const draft = (scopedPage ? ui.pptRefineTarget.draft || "" : ppt.refineDraft || "").trim();
  const stamp = JSON.stringify(ppt.outline);
  if (generate && !draft && ppt.refineProposal?.stamp === stamp) {
    return focusPptRefinement("[data-ppt-refine-result]");
  }
  const model = modelFor("chat", "text", ppt.languageModel).selected;
  if (!model) return notify("请先选择可用的语言模型。");
  const message = draft || (generate ? turns.at(-1)?.question : "");
  if (!message) return notify("请先写下希望修改的地方。");
  const request = pptLanguageRequest(ppt, model);
  const currentOutline = ppt.outline.map(pptOutlinePage);
  let payload;
  if (scopedPage) {
    const page = currentOutline[scopedPage - 1];
    if (!page) return notify("所选大纲页已变化，请重新选择。");
    const {modelId, tokenRates, requestId, projectId, sessionId, brief, webSearch, researchId, evidenceTurnIds} = request;
    const nearby = [currentOutline[scopedPage - 2], currentOutline[scopedPage]]
      .filter(Boolean).map(row => row.title).join(" / ");
    const history = turns.slice(-2).map(({question, reply, slide}) => ({
      question, reply: slide ? `${reply}\n上次拟稿：${JSON.stringify(pptOutlinePage(pptOutlineRow(slide), scopedPage - 1))}` : reply
    }));
    const explicitSearch = /联网|查证|检索|搜索|核实|最新/.test(message);
    payload = {modelId, tokenRates, requestId, projectId, sessionId, brief: (brief || "").slice(0, 360), showCitations: Boolean(ppt.showCitations),
      researchId, evidenceTurnIds, webSearch: webSearch !== false && explicitSearch,
      message, history, currentOutline, focusedOutline: {page: scopedPage, slide: page, nearby}};
  } else {
    const history = [...request.history, ...turns.map(({question, reply}) => ({question, reply}))];
    payload = {...request, history, currentOutline, message};
  }
  const status = message => { ui.pptRefineStatus = {ppt, message}; };
  const send = async () => {
    if (state.ppt !== ppt || scopeInProgress("ppt") || JSON.stringify(ppt.outline) !== stamp) {
      return notify("大纲已变化，请根据当前页面重新提交。");
    }
    status("");
    try {
      await pptLanguageTask(ppt, scopedPage ? "refine-page" : generate ? "outline" : "discuss", payload, result => {
        if (JSON.stringify(ppt.outline) !== stamp) throw new Error("大纲已变化，请按最新内容重新提交。");
        const refinement = scopedPage ? result.refinement : null;
        // Single-page replies and their previews use the same returned slide.
        if (scopedPage && (!refinement || !Array.isArray(refinement.changes))) {
          throw new Error("未收到单页改稿，请确认工作台已重启并运行新版。");
        }
        if (!refinement && !generate) {
          (ppt.refineTurns ||= []).push({question: message, reply: result.reply, page: scopedPage, webSearch: compactSearchResult(result.webSearch)});
          ppt.refineTurns = ppt.refineTurns.slice(-12);
          if (scopedPage) ui.pptRefineTarget.draft = "";
          else ppt.refineDraft = "";
          status("AI 已回复。点击「生成调整稿」预览页面改动。");
          return;
        }
        let changes = refinement ? refinement.changes : result.changes;
        if (!Array.isArray(changes)) {
          // Older running services return a rewritten deck. Recover only an explicitly identified page.
          const pageNumbers = [...message.matchAll(/第\s*(\d+)\s*页/g)].map(match => Number(match[1]));
          const page = scopedPage || (new Set(pageNumbers).size === 1 ? pageNumbers[0] : 0);
          const old = currentOutline[page - 1];
          const row = result.outline?.[page - 1];
          const structural = /新增|插入|删除|移除|挪动|移动|换序|重排|调换|增加[一两\d]+页/.test(message);
          const otherTitlesMatch = result.outline?.every((item, index) =>
            index === page - 1 || pptOutlineRow(item)[0] === currentOutline[index]?.title);
          if (structural || !old || !row || result.outline.length !== currentOutline.length || !otherTitlesMatch) {
            throw new Error("当前服务返回了整份大纲。请重启工作台加载新版，再生成调整稿。");
          }
          changes = [{op: "update", page, slide: row}];
        }
        if (scopedPage && (changes.length > 1 || changes.some(change => change.op !== "update" || change.page !== scopedPage))) {
          throw new Error("AI 提议修改所选页以外的内容。跨页或增删请切换到「整稿沟通」。");
        }
        if (refinement) {
          (ppt.refineTurns ||= []).push({question: message, reply: refinement.reply, slide: changes[0]?.slide && pptOutlineRow(changes[0].slide),
            page: scopedPage, webSearch: compactSearchResult(result.webSearch)});
          ppt.refineTurns = ppt.refineTurns.slice(-12);
          ui.pptRefineTarget.draft = "";
        }
        const proposal = {...pptOutlineProposal(ppt.outline, changes), stamp, webSearch: compactSearchResult(result.webSearch)};
        if (!pptProposalRows({...ppt, refineProposal: proposal}).some(row => row.change)) {
          delete ppt.refineProposal;
          status(refinement ? refinement.reply : "AI 没有给出可应用的页面改动。请补充页码或明确希望替换的内容。");
          return;
        }
        ppt.refineProposal = proposal;
      });
    } catch (error) {
      if (state.ppt !== ppt) return;
      status(error.message);
    }
    if (state.ppt !== ppt || ui.route !== "ppt") return;
    render();
    focusPptRefinement(ui.pptRefineStatus?.message ? "[data-ppt-refine-status]" : "[data-ppt-refine-result]");
  };
  if (generate) return openModal(scopedPage ? `生成第 ${scopedPage} 页调整稿` : "生成大纲调整稿", `${model.name} · ${tokenRateText(model)}`,
    "保留当前大纲，先查看调整稿再决定是否应用。按实际 Token 用量结算。", "生成调整稿",
    send);
  await send();
}

function focusPptRefinement(selector) {
  const target = content.querySelector(selector);
  target?.scrollIntoView({block: "nearest"});
  target?.focus({preventScroll: true});
}

async function applyPptProposal() {
  const ppt = state.ppt;
  const proposal = ppt.refineProposal;
  if (!proposal || scopeInProgress("ppt")) return;
  if (proposal.stamp !== JSON.stringify(ppt.outline)) return notify("大纲已手动修改，请根据最新内容重新生成调整稿。");
  const changedRows = pptProposalRows(ppt).filter(row => row.change);
  const firstChanged = changedRows[0];
  const owner = identity;
  const pageOrderChanged = !proposal.origins || proposal.origins.length !== ppt.outline.length ||
    proposal.origins.some((origin, index) => origin !== index);
  applyAdjustedPptOutline(ppt, proposal.outline, proposal.origins);
  if (pageOrderChanged) {
    const positions = new Map((proposal.origins || []).map((origin, index) => [origin, index + 1]));
    for (const turn of ppt.refineTurns || []) {
      if (turn.page) turn.page = positions.get(turn.page - 1) || 0;
    }
  }
  if (proposal.webSearch) ppt.outlineWebSearch = proposal.webSearch;
  delete ppt.refineProposal;
  ppt.refineDraft = "";
  if (pageOrderChanged) delete ui.pptRefineTarget;
  else if (ui.pptRefineTarget?.ppt === ppt) ui.pptRefineTarget.draft = "";
  ui.pptRefineStatus = {ppt, message: "左侧大纲已更新，正在保存…"};
  ppt.stage = 1;
  pending.set("ppt", "apply-outline");
  render();
  let message;
  let saveFailed = false;
  try {
    await saveNow();
    message = !pageOrderChanged && changedRows.length === 1 ? `已保存第 ${firstChanged.index + 1} 页的改动。` : "调整稿已应用并保存。";
  } catch (error) {
    saveFailed = true;
    message = "左侧大纲已更新，保存未完成。请用页面上的「重试保存」。" + error.message;
  } finally {
    if (identity === owner) {
      pending.delete("ppt");
      if (state.ppt === ppt) {
        ui.pptRefineStatus = {ppt, message, saveFailed};
        if (ui.route === "ppt") {
          render();
          const index = Math.min(firstChanged?.index ?? 0, ppt.outline.length - 1);
          focusPptRefinement(`[data-field="ppt-title"][data-index="${index}"]`);
        }
      }
    }
  }
}

async function revisePptPrompt() {
  if (!requireAccount()) return;
  if (pending.has("ppt")) return notify("请先等待当前操作提交或 AI 回复结束。");
  const ppt = state.ppt;
  const model = modelFor("chat", "text", ppt.languageModel).selected;
  if (!model) return notify("请先上架可用的语言模型。");
  const index = ppt.active;
  const edit = pptPageEdit(index);
  const change = (edit.change || "").trim();
  if (!change) return notify("先写下这一页想怎么改。");
  const {title, detail} = pptPlan(ppt)[index];
  const request = pptLanguageRequest(ppt, model);
  const {modelId, tokenRates, requestId, brief, history, webSearch, researchId, evidenceTurnIds, sessionId, projectId} = request;
  await pptLanguageTask(ppt, "revise-slide", {modelId, tokenRates, requestId, brief, history, webSearch,
    researchId, evidenceTurnIds, sessionId, projectId,
    title, detail, change, style: workspacePptTemplates.visualGuide(ppt.style, pptPlan(ppt)[index].layout),
    prompt: [pptPagePrompt(ppt, index), edit.prompt?.trim() && "用户补充：" + edit.prompt.trim()].filter(Boolean).join("\n")},
  result => { edit.suggestion = result.prompt; edit.webSearch = compactSearchResult(result.webSearch); }, index);
}

async function makeOutline() {
  if (!requireAccount()) return;
  if (scopeInProgress("ppt")) return notify("请先等待当前 PPT 任务结束。");
  const ppt = state.ppt;
  const model = modelFor("chat", "text", ppt.languageModel).selected;
  if (!model) return notify("请先上架可用的语言模型。");
  const request = pptLanguageRequest(ppt, model);
  if (!ppt.discussion.length && !ppt.brief.trim() && !request.assetIds.length) {
    return notify("请先填写汇报需求或添加参考资料。");
  }
  const owner = identity;
  const agenda = ppt.outlineOptions?.agenda ?? (ppt.agenda ?? ppt.structure);
  const sections = ppt.outlineOptions?.sections ?? ppt.structure;
  openModal("生成 PPT 大纲", `${model.name} · ${tokenRateText(model)}`,
    "先选页面结构。所选目录和章节计入总页数，按实际 Token 用量结算。", "生成大纲", async () => {
      if (owner !== identity || state.ppt !== ppt || scopeInProgress("ppt")) return;
      const agendaField = modal.querySelector('[name="agenda"]');
      const outlineOptions = {
        agenda: agendaField.type === "checkbox" ? agendaField.checked : {include: true, omit: false}[agendaField.value] ?? null,
        sections: modal.querySelector('[name="sections"]').checked
      };
      const showCitations = modal.querySelector('[name="showCitations"]').checked;
      await pptLanguageTask(ppt, "outline", {...request, outlineOptions, showCitations}, result => {
        const outline = initialPptOutline(result.outline);
        const selectedOptions = {...outlineOptions, agenda: outline.some(row => row[2] === "agenda")};
        applyAdjustedPptOutline(ppt, outline, undefined,
          {outlineOptions: selectedOptions, showCitations, structure: false, agenda: false});
        delete ppt.refineProposal;
        delete ppt.briefDirty;
        ppt.stalePages = {};
        ppt.refineTurns = [];
        ppt.refineDraft = "";
        ppt.outlineWebSearch = compactSearchResult(result.webSearch);
        ppt.stage = ppt.maxStage = 1;
      });
    }, `<fieldset class="stack ppt-outline-options"><legend>页面结构与来源</legend>
      ${request.templateAssetId ? `<label class="field">目录页<select class="input" name="agenda">
        <option value="template">跟随参考模板</option>
        <option value="include" ${agenda === true ? "selected" : ""}>添加目录页</option>
        <option value="omit" ${agenda === false ? "selected" : ""}>不添加目录页</option>
      </select></label>` : `<label class="row"><input type="checkbox" name="agenda" ${agenda ? "checked" : ""}> 添加目录页</label>`}
      <label class="row"><input type="checkbox" name="sections" ${sections ? "checked" : ""}> 添加编号章节页</label>
      <label class="row"><input type="checkbox" name="showCitations" ${ppt.showCitations ? "checked" : ""}> 在投影片显示参考来源</label>
    </fieldset>`);
}

function adoptPptBoards() {
  const ppt = state.ppt;
  if (ppt.stage !== 2) return;
  if (scopeInProgress("ppt")) return notify("请先等待当前 PPT 任务结束。");
  const plan = pptPlan(ppt);
  if (!pptPlanReady(ppt)) return;
  if (!plan.every((_, index) => visualExists(ppt.boards[index]))) return notify("请先补齐全部分镜图。");
  ppt.pages = plan.map((_, index) => visualExists(ppt.pages[index]) ? ppt.pages[index] : ppt.boards[index]);
  ppt.stage = ppt.maxStage = 3;
  save();
  render();
  window.scrollTo(0, 0);
}

function buildPptPages(phase, options = {}) {
  const ppt = state.ppt;
  if (ppt.stage === 1 && ppt.refineProposal?.stamp === JSON.stringify(ppt.outline)) {
    return notify("请先应用或放弃当前调整稿。");
  }
  if (!pptPlanReady(ppt)) return;
  const plan = pptPlan(ppt);
  const pilot = phase === "board-pilot";
  const board = phase === "board" || phase === "board-redo" || pilot;
  const single = phase === "redo" || phase === "board-redo";
  const onlyIndices = Array.isArray(options?.onlyIndices)
    ? [...new Set(options.onlyIndices.filter(index => Number.isInteger(index) && index >= 0 && index < plan.length))]
    : null;
  if ((!board && ppt.stage !== 3) || (board && (ppt.stage < 1 || ppt.stage > 2))) return;
  const batch = board ? ppt.boards : ppt.pages;
  let wanted;
  if (single) {
    wanted = [ppt.active];
  } else if (onlyIndices) {
    wanted = onlyIndices.filter(index => !visualExists(batch[index]));
    if (!wanted.length) return notify("所选失败页面已有页图，无需重试。");
  } else if (pilot) {
    const firstBody = plan.findIndex((page, index) => index > 0 && !["cover", "agenda", "section", "closing"].includes(page.layout));
    const sampleIndices = [...new Set([0, firstBody > 0 ? firstBody : (plan.length > 1 ? 1 : 0)])];
    wanted = sampleIndices.filter(index => !visualExists(batch[index]));
    if (!wanted.length) {
      ppt.stage = 2;
      ppt.maxStage = Math.max(ppt.maxStage, 2);
      save();
      render();
      return notify("封面和样板内页已生成，可在画布预览定调或一键生成剩余页。");
    }
  } else {
    wanted = plan.map((_, index) => index).filter(index => !visualExists(batch[index]));
  }
  const running = new Set(live.allJobs.filter(job => activeJob(job) && job.scope === "ppt" &&
    job.context?.documentId === ppt.documentId && job.context.generationId === ppt.generationId &&
    (job.context.phase === "board") === board).map(job => job.context.index));
  const indexes = wanted.filter(index => !running.has(index));
  if (wanted.length && !indexes.length) return notify("所选页面已提交，可在「生成任务」查看。");
  const size = Object.hasOwn(pptResolutions, ppt.resolution) ? ppt.resolution : "1920x1080";
  if (!indexes.length) {
    ppt.stage = board ? 2 : 3;
    ppt.maxStage = Math.max(ppt.maxStage, ppt.stage);
    save();
    render();
    return;
  }
  const model = modelFor("image", "generate", ppt.model).selected;
  const supportsReference = model?.capabilities.includes("reference") && model.maxReferences >= 1;
  const supportsBoth = supportsReference && model.capabilities.includes("multiReference") && model.maxReferences >= 2;
  const supportsThree = supportsBoth && model.maxReferences >= 3;
  const template = workspacePptTemplates.referenceKey(ppt.style);
  const explicitAnchor = ppt.styleAnchorId && visualExists(ppt.styleAnchorId) ? ppt.styleAnchorId : "";
  const coverAnchor = visualExists(batch[0]) ? batch[0] : (visualExists(ppt.boards[0]) ? ppt.boards[0] : "");
  const deckAnchor = ppt.useStyleAnchor === false ? "" : (explicitAnchor || coverAnchor);
  const requests = indexes.map(index => {
    const edit = ppt.pageEdits?.[index] || {};
    const history = (board ? ppt.boardHistory : ppt.history)?.[index] || [];
    const existing = [batch[index], !board ? ppt.boards[index] : null, ...[...history].reverse()].find(visualExists);
    const source = supportsReference ? existing : null;
    const useAnchor = Boolean(supportsReference && deckAnchor && index > 0 && deckAnchor !== source && (!source || supportsBoth));
    const anchor = useAnchor ? deckAnchor : "";
    const imageIds = [source, anchor].filter(Boolean);
    const styleReference = supportsReference && (
      (!source && !anchor) ||
      (imageIds.length === 1 && supportsBoth) ||
      (imageIds.length >= 2 && supportsThree)
    ) ? template : "";
    const prompt = pptImagePrompt(ppt, index, edit, source, styleReference, Boolean(anchor));
    return {label: `PPT ${board ? "分镜" : "成稿"} · 第 ${index + 1} 页`, prompt,
      size, imageIds,
      context: {index, phase: board ? "board" : phase, regenerate: single,
        ...(anchor ? {pptStyleAnchor: anchor} : {}),
        ...(styleReference ? {pptStyleReference: styleReference} : {})}};
  });
  const oversized = requests.find(request => [...request.prompt].length > 12000);
  if (oversized) return notify(`第 ${oversized.context.index + 1} 页的生图说明超出上限 ${[...oversized.prompt].length - 12000} 字，请精简图示规划或本页补充提示后再提交。`);
  return confirmImages("ppt", model, requests, () => {
    ppt.stage = board ? 2 : 3;
    ppt.maxStage = Math.max(ppt.maxStage, ppt.stage);
    if (board && !single && ui.route === "ppt") window.scrollTo(0, 0);
  }, null, [
    pilot && "试出定调（封面 + 首内页）",
    `目标 ${pptResolutions[size]} px`,
    requests.some(item => item.context.pptStyleAnchor) && "绑定风格锚点页保持整套统一",
    requests.some(item => item.imageIds.length && !item.context.pptStyleAnchor) && "参考已有页",
    requests.some(item => item.context.pptStyleReference) ? "随分镜发送模板参考图" : template && "按模板文字规则出图"
  ].filter(Boolean).join(" · "), "确认后全部加入生成队列。超过并发上限的页面按提交顺序等待，无需再次提交。");
}

async function confirmImageTool(name, args, model, options = {}) {
  if (!requireAccount()) return;
  if (!model && name !== "upscale_image") return imageNotSubmitted("当前操作需要先在后台设置上架适用的图片模型。");
  const owner = identity;
  const document = state.image;
  const parameters = model ? {...args, modelId: model.id} : args;
  const feedback = imageAttemptContext(options.operation);
  let quote;
  try {
    quote = await api(`image-tools/${name}/quote`, "POST", {arguments: parameters});
  } catch (error) {
    const reason = error instanceof TypeError ? "连接本地服务失败，请确认工作台仍在运行后再试。"
      : error instanceof SyntaxError ? "本地服务返回了无法读取的报价，请重新打开工作台后再试。" : error.message;
    setImageFeedback(feedback, "本次未提交", "未能取得报价。" + reason);
    throw new Error(reason);
  }
  if (owner !== identity || document !== state.image) return;
  const pricedModel = {...model, name: quote.modelName, price: quote.unitPrice};
  return confirmImages("image", pricedModel, Array.from({length: quote.quantity}, () => ({})), null,
    {name, arguments: quote.arguments, operation: options.operation}, `${quote.title} ${(quote.size || quote.arguments.size).replace("x", " × ")} px`,
    args.method === "aliyun" ? "原图将发送到阿里云百炼，费用由你填写的百炼账号结算。" : "");
}

function executeLocalImageTool(name, args) {
  return api(`image-tools/${name}/execute`, "POST", {arguments: args, expectedPrice: 0, requestId: crypto.randomUUID()});
}

function actualSlide(index, focusable, thumbnail = false) {
  const ppt = state.ppt;
  const identifier = pptDisplayedImage(ppt, index);
  const asset = ui.files.find(file => file.id === identifier);
  const job = pptSlideJob(index, asset?.id);
  return `<div class="slide-raster output-job-frame">
    ${asset ? thumbnail ? `<img class="ppt-rail-image" src="${esc(uploadDescriptor(asset).url)}" alt="" loading="lazy" draggable="false">`
      : uploadArtwork(uploadDescriptor(asset), "slide:" + index, focusable) : ""}
    <div class="output-job-slot${asset ? "" : " is-placeholder"}" data-ppt-job="${index}" data-asset="${esc(asset?.id || "")}">${pptImageJobStatus(job, asset?.id)}</div>
  </div>`;
}

function setPptPageImage(ppt, index, final, id) {
  const slides = final ? ppt.pages : ppt.boards;
  const history = final ? ppt.history : ppt.boardHistory;
  const previous = slides[index];
  if (previous === id) return;
  if (Array.isArray(ppt.textboxes?.[index])) ppt.textboxes[index] = pptTextboxesByImage(ppt, index);
  history[index] = [...new Set([...(history[index] || []).filter(value => value !== id), previous].filter(Boolean))];
  slides[index] = id;
  if (!final && previous && ppt.pages[index] === previous) setPptPageImage(ppt, index, true, id);
  if (ppt.stalePages) {
    const outdated = ppt.staleImageIds?.[index] || [];
    if ([ppt.boards[index], ppt.pages[index]].some(asset => outdated.includes(asset))) ppt.stalePages[index] = true;
    else delete ppt.stalePages[index];
  }
}

async function selectPptPageImage(ppt, index, final, id) {
  const generationId = ppt.generationId;
  if (!ui.imageRecordsLoaded && ppt.documentId) await refreshJobs();
  if (state.ppt !== ppt || ppt.generationId !== generationId || !visualExists(id)) return;
  const followsBoard = !final && ppt.boards[index] && ppt.pages[index] === ppt.boards[index];
  const pendingJobs = live.allJobs.filter(job => job.scope === "ppt" && job.context?.documentId === ppt.documentId &&
    job.context.generationId === ppt.generationId && job.context.index === index &&
    ((job.context.phase !== "board") === final || followsBoard) && (activeJob(job) || job.status === "unknown"));
  if (pendingJobs.length) ppt.manualJobSkips = [...new Set([...(ppt.manualJobSkips || []), ...pendingJobs.map(job => job.id)])];
  setPptPageImage(ppt, index, final, id);
  await saveNow();
  if (ui.route === "ppt" && state.ppt === ppt) render();
}

function choosePptAsset() {
  const choices = studioAssetList();
  if (!choices.length) return notify("素材库中暂无可用图片。");
  const ppt = state.ppt;
  const index = ppt.active;
  const final = ppt.stage === 3;
  const dialog = document.createElement("dialog");
  dialog.innerHTML = `<form class="stack"><h2>用素材替换第 ${index + 1} 页</h2>
    <label class="field">选择图片<select class="input" name="assetId">${choices.map(file => `<option value="${esc(file.id)}">${esc(file.name)}</option>`).join("")}</select></label>
    <div class="row"><button class="btn btn-secondary" type="button">取消</button><button class="btn btn-primary">采用这张图</button></div></form>`;
  const form = dialog.querySelector("form");
  form.querySelector('[type="button"]').onclick = () => dialog.close();
  form.onsubmit = async event => {
    event.preventDefault();
    const submit = form.querySelector(".btn-primary");
    submit.disabled = true;
    try {
      await selectPptPageImage(ppt, index, final, form.elements.assetId.value);
      dialog.close();
    } catch (error) {
      notify(error.message);
    } finally {
      submit.disabled = false;
    }
  };
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
}

function uploadPptPageImage() {
  if (!requireAccount()) return;
  if (ui.uploading) return notify("正在上传图片，请稍等。");
  const ppt = state.ppt;
  const {active: index, generationId} = ppt;
  const final = ppt.stage === 3;
  const owner = identity;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/webp,image/gif";
  input.addEventListener("change", async () => {
    const file = input.files[0];
    if (!file || owner !== identity || ui.uploading) return;
    ui.uploading = true;
    try {
      const asset = await storeFile(normalizeFile(file, "ppt-page", false), owner);
      if (!asset || state.ppt !== ppt || ppt.generationId !== generationId) return;
      await selectPptPageImage(ppt, index, final, asset.id);
      notify(`已替换第 ${index + 1} 页`);
    } catch (error) {
      notify(error.message);
    } finally {
      if (owner === identity) {
        ui.uploading = false;
        if (ui.route === "ppt" && state.ppt === ppt) render();
      }
    }
  }, {once: true});
  input.click();
}

function markPptText() {
  const ppt = state.ppt;
  const index = ppt.active;
  const currentAssetId = () => pptDisplayedImage(ppt, index);
  const assetId = currentAssetId();
  if (!visualExists(assetId)) return;
  const boxes = [...(pptTextboxesByImage(ppt, index)[assetId] || [])];
  const visualModel = modelFor("chat", "vision").selected;
  const owner = identity;
  const dialog = document.createElement("dialog");
  dialog.className = "ppt-text-mark";
  dialog.innerHTML = `<form class="stack"><h2>第 ${index + 1} 页 · 补充可编辑文字</h2>
    <p class="meta">在原图上紧贴文字拖出选区，避开图标和线条。可输入正确内容，也可先识别再校对。</p>
    <label class="field">已有选区<select class="input" name="saved"></select></label>
    <div class="ppt-text-mark-image"><img src="/api/assets/${esc(assetId)}" alt="本页原图，拖动圈选文字" draggable="false"><span hidden></span></div>
    <label class="field">文字内容<textarea class="textarea" rows="2" name="text" maxlength="1000"></textarea></label>
    <div class="row"><button class="btn btn-secondary" type="button" data-recognize>识别选区文字</button>
      ${visualModel ? '<button class="btn btn-secondary" type="button" data-verify>OCR 与视觉复核</button>' : ""}
      <button class="btn btn-ghost" type="button" data-remove>移除此文字层</button></div>
    ${visualModel ? `<p class="meta">视觉复核仅发送选区给 ${esc(visualModel.name)}。${esc(tokenRateText(visualModel))}。</p>` : ""}
    <div data-verify-results hidden></div>
    <p class="meta" role="status"></p>
    <div class="row"><button class="btn btn-secondary" type="button" data-close>取消</button><button class="btn btn-primary">保存并关闭</button></div></form>`;
  const form = dialog.querySelector("form");
  const image = dialog.querySelector("img");
  const marker = image.nextElementSibling;
  const select = form.elements.saved;
  const input = form.elements.text;
  const status = dialog.querySelector("[role=status]");
  const recognize = dialog.querySelector("[data-recognize]");
  const verify = dialog.querySelector("[data-verify]");
  const comparison = dialog.querySelector("[data-verify-results]");
  const remove = dialog.querySelector("[data-remove]");
  let region = null, start = null, selected = -1;
  const show = box => {
    marker.hidden = !box;
    if (box) Object.assign(marker.style, {left: box.x * 100 + "%", top: box.y * 100 + "%",
      width: box.w * 100 + "%", height: box.h * 100 + "%"});
  };
  const choose = next => {
    selected = next;
    select.innerHTML = `<option value="-1">新增选区</option>${boxes.map((box, i) =>
      `<option value="${i}">${esc(box.text.slice(0, 36))}</option>`).join("")}`;
    select.value = String(next);
    region = boxes[next] || null;
    comparison.hidden = true;
    input.value = region?.text || "";
    remove.disabled = next < 0;
    show(region);
  };
  choose(-1);
  select.onchange = () => choose(Number(select.value));
  remove.onclick = () => { boxes.splice(selected, 1); choose(-1); status.textContent = "保存后移除此文字层。"; };
  const point = event => {
    const rect = image.getBoundingClientRect();
    return ["clientX", "clientY"].map((key, i) =>
      Math.min(1, Math.max(0, (event[key] - [rect.left, rect.top][i]) / [rect.width, rect.height][i])));
  };
  const selection = ([x, y]) => ({x: Math.min(x, start[0]), y: Math.min(y, start[1]),
    w: Math.abs(x - start[0]), h: Math.abs(y - start[1])});
  image.onpointerdown = event => {
    if (event.button !== 0 || !image.naturalWidth) return;
    start = point(event);
    image.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  image.onpointermove = event => { if (start) show(selection(point(event))); };
  image.onpointercancel = () => { start = null; show(region); };
  image.onpointerup = event => {
    if (!start) return;
    const box = selection(point(event));
    start = null;
    if (box.w * image.naturalWidth >= 3 && box.h * image.naturalHeight >= 3) {
      region = box;
      comparison.hidden = true;
    }
    show(region);
  };
  recognize.onclick = async () => {
    if (!region) { status.textContent = "请先拖动圈选文字。"; return; }
    const requested = region;
    recognize.disabled = true;
    status.textContent = "正在识别选区…";
    try {
      const result = await api(`assets/${assetId}/ocr`, "POST", {region: requested});
      if (region !== requested) return;
      if (result.text) input.value = result.text.slice(0, 1000);
      status.textContent = result.text ? "请核对识别结果后保存。" : "未识别到文字，可以手动输入。";
    } catch (error) { status.textContent = error.message; }
    finally { recognize.disabled = false; }
  };
  if (verify) verify.onclick = async () => {
    if (!region) { status.textContent = "请先拖动圈选文字。"; return; }
    const requested = region;
    comparison.hidden = true;
    verify.disabled = true;
    status.textContent = "本机 OCR 与视觉模型正在分别读取选区…";
    try {
      const result = await api("ppt/verify-text", "POST", {assetId, region: requested,
        modelId: visualModel.id, tokenRates: visualModel.tokenRates, requestId: crypto.randomUUID()});
      if (owner !== identity) return;
      if (Number.isFinite(result.points)) {
        updateWallet(result);
        balance.textContent = points(available());
      }
      if (region !== requested || !dialog.open) return;
      comparison.replaceChildren();
      for (const [label, value] of [["本机 OCR", result.ocr], ["视觉模型", result.candidate]]) {
        const item = document.createElement("div");
        item.className = "field";
        const text = document.createElement("p");
        text.className = "meta";
        text.style.whiteSpace = "pre-wrap";
        text.textContent = label + " · " + (value || "未识别到明确文字");
        item.append(text);
        if (value) {
          const use = document.createElement("button");
          use.type = "button";
          use.className = "btn btn-secondary";
          use.textContent = "采用" + label;
          use.onclick = () => { input.value = value; };
          item.append(use);
        }
        comparison.append(item);
      }
      comparison.hidden = false;
      status.textContent = result.ocr && result.ocr === result.candidate
        ? "两份结果一致，请对照原图后采用。" : "两份结果不一致，请对照原图后选择或手动填写。";
    } catch (error) { status.textContent = error.message; }
    finally { verify.disabled = false; }
  };
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  form.onsubmit = async event => {
    event.preventDefault();
    if (state.ppt !== ppt || currentAssetId() !== assetId) return dialog.close();
    const value = input.value.trim();
    if (region || value) {
      if (!region || !value) { status.textContent = "请圈选区域并填写文字。"; return; }
      if (selected < 0 && boxes.length >= 30) { status.textContent = "单页最多保存 30 个文字选区。"; return; }
      const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
      if (boxes.some((box, i) => i !== selected && overlaps(box, region))) {
        status.textContent = "文字选区不能重叠，请缩小或移动选区。"; return;
      }
      boxes[selected < 0 ? boxes.length : selected] = {...region, text: value};
    }
    const byImage = {...pptTextboxesByImage(ppt, index)};
    if (boxes.length) byImage[assetId] = boxes;
    else delete byImage[assetId];
    if (Object.keys(byImage).length) ppt.textboxes[index] = byImage;
    else delete ppt.textboxes[index];
    dialog.close();
    save();
    render();
  };
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
}

function pptExportChoices(count, total, locked) {
  const buttonsLocked = ui.pptExport ? "disabled" : locked;
  const outline = button("按大纲重新排版 PPTX", "ppt-export-native", "", "ghost", buttonsLocked);
  if (!count) return `<div class="ppt-export-options stack">${outline}<small class="meta">使用全部 ${total} 页的标题和正文生成基础排版。</small></div>`;
  const scope = count < total ? ` · 已出图 ${count}/${total} 页` : ` · ${count} 页`;
  return `<section class="ppt-export-options stack" aria-label="导出 PPTX">
    <strong>导出当前页图${scope}</strong>
    ${button("保留画面，导出文字可编辑 PPTX", "ppt-export", "editable", "primary", buttonsLocked)}
    <small class="meta">保留版式、配色和插图，将识别或手动圈选的文字转为 PowerPoint 文本框。</small>
    ${ui.ocrAvailable === false ? '<small class="meta">本机 OCR 暂不可用。可以手动圈选文字，或直接导出原图。</small>' : ""}
    ${button("导出整页原图 PPTX", "ppt-export", "image", "secondary", buttonsLocked)}
    <details><summary>仅使用大纲重新排版</summary><p class="meta">用全部 ${total} 页的标题和正文制作基础版式，生成页图的视觉设计不会带入。</p>${outline}</details>
  </section>`;
}

function pptExportStatus(ppt) {
  const task = ui.pptExport;
  if (task?.ppt === ppt) {
    const message = task.mode === "native" ? "正在将大纲重新排版" : task.mode === "editable" ? "正在保留页图并提取可编辑文字" : "正在打包整页原图";
    return `<div class="ppt-export-status" data-ppt-export-active>
      <div class="ppt-export-status-line"><span class="job-spinner" aria-hidden="true"></span>
        <strong role="status">${message}</strong>${runningElapsed(task.started)}</div>
      <div class="ppt-export-track" aria-hidden="true"></div>
    </div>`;
  }
  const result = ui.pptExportResult;
  if (result?.ppt !== ppt) return "";
  if (result.error) {
    return `<div class="ppt-export-status is-error" role="status"><p>${esc(result.error)}</p>
      ${result.textFailure ? `<div class="row">${button("圈选或校对本页文字", "ppt-export-review", result.reviewIndex, "secondary")}
        ${result.allowMixed ? button("允许未识别页保留原图，导出混合版", "ppt-export-fallback", "", "secondary") : ""}
        ${button("导出整页原图 PPTX", "ppt-export", "image", "ghost")}</div>` : ""}</div>`;
  }
  return `<div class="ppt-export-status" role="status"><strong>${esc(result.label)}已开始下载 · 耗时 ${result.seconds} 秒</strong>
    ${result.slides ? `<p class="meta">共 ${result.slides} 页${result.partial ? `（已完成页面部分导出）` : ""}${result.continued ? `，长内容自动增加 ${result.continued} 页，正文已完整保留` : ""}。</p>` : ""}
    ${result.editablePages != null ? `<p class="meta">${result.editablePages} 页含 PowerPoint 可编辑文本框。</p>` : ""}
    ${result.imagePages ? `<p class="meta">大纲第 ${esc(result.imagePages)} 页仅保留原图。</p>` : ""}
    ${result.reviewPages ? `<p class="meta">大纲第 ${esc(result.reviewPages)} 页仍有部分文字留在底图，可圈选补充。</p>` : ""}</div>`;
}

const pptLayouts = {cover: "封面", agenda: "目录", section: "章节", architecture: "架构分层", mechanism: "原理机制",
  comparison: "对比分析", timeline: "演进时间轴", data_chart: "数据图表", matrix: "矩阵象限", case_split: "案例拆解",
  process: "流程路径", points: "核心观点", closing: "结尾"};

function parsePptOutline(value, maxPages = 24, previous = []) {
  const pages = [];
  for (const line of value.replaceAll("\r", "").split("\n")) {
    const heading = /^#{1,3}\s+(.+?)\s*$/.exec(line);
    if (heading) {
      if (!heading[1].trim()) throw new Error("页标题不能为空，请在 # 后填写标题。");
      pages.push([heading[1].trim(), ""]);
    }
    else if (pages.length) pages[pages.length - 1][1] += line + "\n";
    else if (line.trim()) throw new Error("请用 # 页标题 开始每一页，再填写正文。");
  }
  if (!pages.length || pages.length > maxPages) throw new Error(`请提供 1 至 ${maxPages} 页大纲，用 # 页标题 分隔。`);
  pages.forEach(([title, detail], index) => {
    if (title.length > 120 || detail.trim().length > 2000) throw new Error(`第 ${index + 1} 页过长：标题最多 120 字，正文最多 2000 字，请拆页。`);
    if (!detail.trim() && !previous.some(row => row[0] === title && !row[1]?.trim()) &&
        !(previous.length === pages.length && !previous[index][1]?.trim())) throw new Error(`请补充第 ${index + 1} 页正文。`);
    pages[index][1] = detail.trim();
  });
  return pages;
}

function openManualPptOutline() {
  if (!requireAccount(openManualPptOutline)) return;
  if (pending.has("ppt") || scopeInProgress("ppt") || ui.pptExport) return notify("请等待当前 PPT 任务结束。");
  const ppt = state.ppt, owner = identity;
  const maxPages = ppt.outline.length > 24 ? 60 : 24;
  const dialog = document.createElement("dialog");
  dialog.className = "ppt-manual-outline";
  dialog.setAttribute("aria-labelledby", "ppt-manual-title");
  dialog.innerHTML = `<form class="stack"><h2 id="ppt-manual-title">整理已有大纲</h2>
    <p class="meta">每页以「# 页标题」开始，下一行填写正文。支持 1 至 ${maxPages} 页。</p>
    <label class="field">逐页内容<textarea class="textarea" name="outline" rows="15" maxlength="52000" placeholder="# 项目阶段汇报&#10;面向部门负责人，确认本阶段结果与下一步安排。&#10;&#10;# 当前进展&#10;填写已确认的结果和依据。" required>${esc(ppt.outline.map(([title, detail]) => `# ${title}\n${detail}`).join("\n\n"))}</textarea></label>
    ${ppt.outline.length ? '<p class="meta">已有页面会保留页型与图示规划。正文有改动的页图会标记为待重出。</p>' : ""}
    <p class="status-line" role="status"></p><div class="row"><button type="button" class="btn btn-secondary" data-close>取消</button><button class="btn btn-primary">应用大纲</button></div></form>`;
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.querySelector("form").onsubmit = event => {
    event.preventDefault();
    if (owner !== identity || state.ppt !== ppt) return dialog.close();
    try {
      const rows = parsePptOutline(dialog.querySelector("textarea").value, maxPages, ppt.outline);
      if (ppt.outline.length) {
        const {outline, origins} = mergeManualPptOutline(ppt.outline, rows);
        applyAdjustedPptOutline(ppt, outline, origins);
      } else {
        applyAdjustedPptOutline(ppt, initialPptOutline(rows));
      }
      delete ppt.refineProposal;
      ppt.refineTurns = [];
      ppt.refineDraft = "";
      ppt.stage = ppt.maxStage = 1;
      save();
      dialog.close();
      render();
    } catch (error) { dialog.querySelector('[role="status"]').textContent = error.message; }
  };
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
}

function mergeManualPptOutline(previous, rows) {
  const available = new Set(previous.map((_, index) => index));
  const origins = Array(rows.length).fill(undefined);
  for (const matches of [
    (old, next) => old[0] === next[0] && old[1] === next[1],
    (old, next) => old[0] === next[0],
    (old, next) => next[1] && old[1] === next[1]
  ]) {
    rows.forEach((row, index) => {
      if (origins[index] !== undefined) return;
      const candidates = [...available].filter(old => matches(previous[old], row));
      if (candidates.length !== 1) return;
      origins[index] = candidates[0];
      available.delete(candidates[0]);
    });
  }
  if (rows.length === previous.length && origins.every((old, index) => old === undefined || old === index)) {
    origins.forEach((old, index) => { if (old === undefined) origins[index] = index; });
  }
  const outline = rows.map(([title, detail], index) => {
    const old = previous[origins[index]];
    return old ? [title, detail, old[2] || (origins[index] === 0 ? "cover" : "points"), ...old.slice(3)] : [title, detail, "points"];
  });
  return {outline, origins};
}

async function savePpt(mode, options = {}) {
  if (!["editable", "image", "native"].includes(mode)) return;
  if (!requireAccount()) return;
  const ppt = state.ppt;
  if (ui.pptExport || ppt.stage < 1 || !pptPlanReady(ppt)) return;
  const native = mode === "native", editable = mode === "editable";
  const plan = pptPlan(ppt);
  const completedSlides = plan.flatMap(({title}, index) => {
    const assetId = pptDisplayedImage(ppt, index);
    if (!assetId) return [];
    return [{index, title, assetId, textboxes: editable ? pptTextboxesByImage(ppt, index)[assetId] || [] : [],
      preserveImage: editable && ppt.pageEdits?.[index]?.preserveImage === true}];
  });
  const isPartial = !native && completedSlides.length < plan.length;
  const slides = native ? plan.map(({title, detail, layout, number}) => ({
    title: pptSlideText(ppt, title) || title, detail: pptSlideText(ppt, detail), layout, number
  })) : completedSlides.map(({title, assetId, textboxes, preserveImage}) => ({title, assetId, textboxes, preserveImage}));
  if (!slides.length) return notify(native ? "请先确认大纲。" : "暂无已完成出图的页面，请先生成至少一页后再导出。");
  if (editable && slides.every(slide => slide.preserveImage)) return notify("所有页面均设为保留原图。取消至少一页的设置，或直接导出原图。");
  const owner = identity;
  const title = (plan[0]?.title || slides[0].title || "演示文稿");
  const fallbackToImage = editable && options.fallbackToImage === true;
  const task = {ppt, mode, started: Math.floor(Date.now() / 1000)};
  ui.pptExport = task;
  ui.pptExportResult = null;
  render();
  try {
    const result = await fetch("/api/ppt/export", {method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify(native ? {format: mode, slides, template: workspacePptTemplates.nativeTemplate(ppt.style)}
        : {format: mode, slides, editable, auto: editable, fallbackToImage})});
    if (!result.ok) {
      const failure = await result.json().catch(() => ({}));
      let message = failure.error || "导出失败，请重试。";
      const failedPosition = Number(/第\s*(\d+)\s*页/.exec(message)?.[1]) - 1;
      const failedSlide = completedSlides[failedPosition];
      if (!native && failedSlide) message = message.replace(/第\s*\d+\s*页/, `大纲第 ${failedSlide.index + 1} 页`);
      const textFailure = editable && /识别|OCR|未找到可自动转换|可编辑文字|文字选区/i.test(message);
      throw Object.assign(new Error(message), {textFailure, reviewIndex: failedSlide?.index});
    }
    if (owner !== identity || ui.pptExport !== task) return;
    const positions = key => [...new Set((result.headers.get(key) || "").split(",").map(Number)
      .filter(number => Number.isInteger(number) && number > 0 && number <= completedSlides.length))];
    const imageOnly = editable ? positions("X-PPT-Image-Only-Pages") : [];
    const review = editable ? positions("X-PPT-Review-Pages") : [];
    const numbered = positions => positions.map(position => completedSlides[position - 1].index + 1).join("、");
    let editablePages;
    if (editable) {
      if (result.headers.get("X-PPT-Image-Only-Pages") == null || Number(result.headers.get("X-PPT-Slide-Count")) !== slides.length) {
        throw new Error("未收到完整的文字层导出结果。请重新打开工作台后再导出。");
      }
      editablePages = slides.length - imageOnly.length;
      const unexpected = imageOnly.filter(position => !slides[position - 1].preserveImage);
      if (!editablePages || (unexpected.length && !fallbackToImage)) {
        const pages = unexpected.length ? unexpected : imageOnly;
        await result.body?.cancel();
        const message = !editablePages ? "所有已出图页均未生成可编辑文字，本次未下载。" :
          `大纲第 ${numbered(pages)} 页未提取出可编辑文字，本次未下载。可校对文字，或允许这些页保留原图。`;
        throw Object.assign(new Error(message), {textFailure: true, noEditablePages: !editablePages,
          reviewIndex: completedSlides[pages[0] - 1].index});
      }
    }
    const blob = await result.blob();
    if (owner !== identity || ui.pptExport !== task) return;
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    const label = native ? "大纲重排版" : !editable ? "整页原图版" : imageOnly.length ? "文字与原图混合版" : "保留画面文字可编辑版";
    link.download = title.replace(/[\\/:*?"<>|]/g, "_") + "-" + label + (isPartial ? `-已完成${slides.length}页` : "") + ".pptx";
    link.click();
    ui.pptExportResult = {ppt, label, editablePages, seconds: jobSeconds(task.started), partial: isPartial,
      slides: Number(result.headers.get("X-PPT-Slide-Count")) || slides.length,
      continued: Number(result.headers.get("X-PPT-Continued-Slides")) || 0,
      imagePages: numbered(imageOnly), reviewPages: numbered(review)};
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  } catch (error) {
    if (owner === identity && ui.pptExport === task) ui.pptExportResult = {ppt, error: error.message,
      textFailure: error.textFailure, allowMixed: error.textFailure && !fallbackToImage && !error.noEditablePages,
      reviewIndex: error.reviewIndex ?? completedSlides.find(slide => !slide.preserveImage)?.index};
  } finally {
    if (owner === identity && ui.pptExport === task) {
      ui.pptExport = "";
      if (ui.route === "ppt") render();
    }
  }
}

function pptOutlineMutate(op, index, targetIndex = null) {
  const ppt = state.ppt;
  if (ppt.stage !== 1 || scopeInProgress("ppt") || pptProposalRows(ppt).length) return;
  if (!Number.isInteger(index) || index < 0 || index >= ppt.outline.length) return;
  const previous = pptPlan(ppt);
  const origins = ppt.outline.map((_, i) => i);
  const next = ppt.outline.map(row => [...row]);
  if (op === "add-after") {
    if (next.length >= 60) return notify("已达到 60 页上限。");
    next.splice(index + 1, 0, ["新增页面", "", "points"]);
    origins.splice(index + 1, 0, undefined);
  } else if (op === "duplicate") {
    if (next.length >= 60) return notify("已达到 60 页上限。");
    const copy = writePptPlanning(next[index], next[index][4]);
    copy[0] = (copy[0] + "（副本）").slice(0, 120);
    if (copy[2] === "cover" || copy[2] === "closing") copy[2] = "points";
    next.splice(index + 1, 0, copy);
    origins.splice(index + 1, 0, undefined);
  } else if (op === "delete") {
    if (next.length <= 1) return notify("请至少保留一页。");
    next.splice(index, 1);
    origins.splice(index, 1);
  } else if (op === "move-up" && index > 0) {
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    [origins[index - 1], origins[index]] = [origins[index], origins[index - 1]];
  } else if (op === "move-down" && index < next.length - 1) {
    [next[index], next[index + 1]] = [next[index + 1], next[index]];
    [origins[index], origins[index + 1]] = [origins[index + 1], origins[index]];
  } else if (op === "reorder" && Number.isInteger(targetIndex) && targetIndex >= 0 && targetIndex < next.length && targetIndex !== index) {
    const [movedRow] = next.splice(index, 1);
    const [movedOrigin] = origins.splice(index, 1);
    next.splice(targetIndex, 0, movedRow);
    origins.splice(targetIndex, 0, movedOrigin);
  } else {
    return;
  }
  ppt.outline = next;
  const nextPlan = pptPlan(ppt);
  const planOrigins = pptPlanOrigins(previous, nextPlan, origins);
  if (typeof ui.pptOutlineCollapsed?.has === "function") {
    const remapped = new Set();
    origins.forEach((oldIdx, newIdx) => {
      if (oldIdx !== undefined && ui.pptOutlineCollapsed.has(oldIdx)) remapped.add(newIdx);
    });
    ui.pptOutlineCollapsed = remapped;
  }
  reconcilePptPages(ppt, previous, planOrigins, {preserveImages: true});
  delete ppt.refineProposal;
  save();
  render();
}

function syncPptSlideToOutline(title, detail, layout, meta) {
  const ppt = state.ppt;
  if (ppt.stage < 2 || scopeInProgress("ppt")) return;
  const plan = pptPlan(ppt);
  const current = plan[ppt.active];
  if (!current) return;
  const cleanTitle = String(title || "").trim().slice(0, 120);
  const cleanDetail = String(detail || "").trim().slice(0, 2000);
  if (!cleanTitle) return notify("页标题不能为空。");
  const original = ppt.outline[current.source] || pptOutlineRow(current);
  const row = writePptPlanning([cleanTitle, cleanDetail, layout || current.layout, original[3] || ""],
    meta ?? current, (layout || current.layout) === "section" ? current.number : "");
  if (!Number.isInteger(current.source)) {
    saveStoryboardPage(ppt, ppt.active, row, false, true);
  } else {
    ppt.outline[current.source] = row;
    const origins = pptPlanOrigins(plan, pptPlan(ppt), ppt.outline.map((_, index) => index));
    reconcilePptPages(ppt, plan, origins, {preserveImages: true});
    delete ppt.refineProposal;
    save();
    render();
  }
  notify(`第 ${ppt.active + 1} 页已同步到大纲，可按最新规划重出本页。`);
}

function assetDetails(file) {
  if (file.mime.startsWith("image/")) return showAssetPrompt(file);
  const dialog = document.createElement("dialog");
  dialog.innerHTML = `<form class="stack"><h2>素材详情</h2>
    <label class="field">名称<input class="input" name="name" maxlength="120" value="${esc(file.name)}" required></label>
    <label class="field">标签<input class="input" name="tags" maxlength="200" value="${esc(file.tags)}"></label>
    <label class="field">备注<textarea class="textarea" name="notes" maxlength="2000">${esc(file.notes)}</textarea></label>
    <p class="meta" role="status"></p><div class="row"><button class="btn btn-secondary" type="button" data-close>取消</button><button class="btn btn-primary">保存详情</button></div></form>`;
  const form = dialog.querySelector("form");
  const status = form.querySelector('[role="status"]');
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  form.onsubmit = async event => {
    event.preventDefault();
    try {
      await api(`assets/${file.id}/metadata`, "PUT", Object.fromEntries(new FormData(form)));
      await refreshFiles();
      dialog.close();
      render();
    } catch (error) { status.textContent = error.message; }
  };
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
}

async function showAssetPrompt(file) {
  const owner = identity;
  const dialog = document.createElement("dialog");
  dialog.className = "prompt-review asset-prompt-dialog";
  dialog.setAttribute("aria-labelledby", "asset-prompt-title");
  dialog.innerHTML = `<div class="stack">
    <h2 id="asset-prompt-title">生成提示词</h2>
    <pre data-prompt tabindex="0">${file.jobId ? "正在读取…" : "这张图片没有生成提示词。"}</pre>
    <p class="meta" role="status"></p>
    <div class="row"><button type="button" class="btn btn-ghost" data-close>关闭</button>
      <button type="button" class="btn btn-secondary" data-copy disabled>复制</button>
      <button type="button" class="btn btn-primary" data-reuse disabled>带到 AI 生图</button></div></div>`;
  const status = dialog.querySelector('[role="status"]');
  const output = dialog.querySelector("[data-prompt]");
  const copy = dialog.querySelector("[data-copy]");
  const reuse = dialog.querySelector("[data-reuse]");
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.addEventListener("close", () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
  if (!file.jobId) return;
  try {
    const record = await api(`assets/${file.id}/prompt`);
    if (!dialog.open || owner !== identity) return;
    const prompt = record.prompt;
    output.textContent = prompt || "这张图片没有生成提示词。";
    if (!prompt) return;
    copy.disabled = reuse.disabled = false;
    copy.onclick = () => navigator.clipboard.writeText(prompt).then(() => {
      status.textContent = "已复制。";
    }).catch(() => {
      status.textContent = "无法自动复制，请选择文本后手动复制。";
    });
    reuse.onclick = () => {
      if (owner !== identity) return;
      imageGeneration().prompt = prompt.slice(0, 3000);
      dialog.close();
      openTool("text");
    };
  } catch (error) {
    if (dialog.open) output.textContent = error.message;
  }
}

function opsView(section) {
  const current = live.operations || {jobs: [], audit: []};
  if (section === "queue") {
    const settings = ui.generationSettings;
    return `<section class="card commercial-admin" aria-label="任务设置"><h2>任务设置</h2>
      ${settings ? `<form class="commercial-form stack" id="generation-settings-form">
        <label class="field">全站同时生成上限（张）<input class="input" name="concurrency" type="number" min="1" max="${settings.maximum}" step="1" required value="${settings.concurrency}"></label>
        <p class="meta">默认 10 张。超过上限的任务按提交顺序等待。降低上限后，正在处理的任务继续完成。</p>
        <p class="status-line" role="status"></p><button class="btn btn-primary">保存任务设置</button></form>` : '<p class="meta">正在读取任务设置…</p>'}</section>`;
  }
  if (section === "access") {
    return `<section class="card commercial-admin" aria-label="邀请码与积分"><h2>邀请码与积分</h2><div class="grid-2">
      <form class="commercial-form stack" data-issue-code="invites"><h3>生成邀请码</h3><label class="field">有效天数<input class="input" type="number" min="1" max="90" value="7" name="days" required></label><button class="btn btn-primary">生成邀请码</button><output role="status"></output></form>
      <form class="commercial-form stack" data-issue-code="credit-codes"><h3>生成兑换码</h3><label class="field">积分<input class="input" name="amount" type="number" min="${POINT_STEP}" max="10000" step="${POINT_STEP}" required></label><label class="field">有效天数<input class="input" type="number" min="1" max="90" value="7" name="days" required></label><button class="btn btn-primary">生成兑换码</button><output role="status"></output></form>
    </div></section>`;
  }
  if (section === "tasks") {
    const jobs = current.jobs.map(job => `<tr><td>${esc(job.label)}<br><small class="meta">${esc(job.id)}${job.upstreamId ? " / " + esc(job.upstreamId) : ""}</small></td><td>${esc(job.owner)}</td><td>${jobLabels[job.status]}</td><td>${points(job.price)}</td><td>${esc(job.error)}
      ${job.status === "unknown" ? button(job.scope === "chat" ? "释放预留积分" : "核对失败", "reconcile-job", job.id) + (job.scope !== "chat" ? button("补录结果图片", "recover-job", job.id) : "") : ""}
      ${job.tokenBilling ? `<form class="token-settlement row" data-token-settlement="${esc(job.id)}">
        <input class="input" type="number" name="input" min="0" step="1" max="100000000" aria-label="实际输入 Token" placeholder="输入 Token" value="${job.tokenUsage?.input ?? ""}" required>
        <input class="input" type="number" name="output" min="0" step="1" max="100000000" aria-label="实际输出 Token" placeholder="输出 Token" value="${job.tokenUsage?.output ?? ""}" required>
        <button class="btn btn-secondary">按用量结算</button><span class="meta" role="status"></span></form>` : ""}</td></tr>`).join("");
    return `<section class="card commercial-admin" aria-label="任务记录"><header><h2>任务记录</h2><p class="meta">查看生成任务、积分消耗和待核对结果。</p></header>
      ${jobs ? `<div class="table-wrap"><table class="ds-table commercial-table"><thead><tr><th>任务</th><th>用户</th><th>状态</th><th>积分</th><th>详情</th></tr></thead><tbody>${jobs}</tbody></table></div>` : '<p class="empty">暂无生成任务。</p>'}</section>`;
  }
  const audit = current.audit.map(entry => `<tr><td>${localDate(entry.created)}</td><td>${esc(entry.actor)}</td><td>${esc(entry.action)}</td><td>${esc(entry.target)}</td></tr>`).join("");
  return `<section class="card commercial-admin" aria-label="操作记录"><header><h2>操作记录</h2><p class="meta">查看管理员的运营变更。</p></header>
    ${audit ? `<div class="table-wrap"><table class="ds-table commercial-table"><thead><tr><th>时间</th><th>管理员</th><th>操作</th><th>对象</th></tr></thead><tbody>${audit}</tbody></table></div>` : '<p class="empty">暂无操作记录。</p>'}</section>`;
}
