// Optional browser regression. Set WORKBENCH_QA_PLAYWRIGHT to a Playwright installation.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const {chromium} = require(process.env.WORKBENCH_QA_PLAYWRIGHT || 'playwright');

const root = path.resolve(process.env.WORKBENCH_QA_ROOT || path.join(__dirname, '..'));
const setup = `
import os, tempfile, threading
from http.server import ThreadingHTTPServer
with tempfile.TemporaryDirectory() as temp:
    os.environ['FENGSHA_WORKSPACE_DATA'] = temp
    import workspace_server as w
    with ThreadingHTTPServer(('127.0.0.1', 0), w.WorkspaceHandler) as server:
        server.assets = w.setup()
        threading.Thread(target=server.serve_forever, daemon=True).start()
        print(server.server_port, flush=True)
        input()
        server.shutdown()
`;

async function run() {
  const python = process.env.WORKBENCH_QA_PYTHON || path.join(root, '.venv/Scripts/python.exe');
  const server = spawn(python, ['-B', '-u', '-c', setup], {cwd: root, windowsHide: true});
  server.stderr.resume();
  const exit = once(server, 'exit');
  let browser;
  try {
    const port = Number((await Promise.race([once(server.stdout, 'data'), exit]))[0]);
    assert.ok(port > 0, 'fixture server started');
    const url = 'http://127.0.0.1:' + port;
    browser = await chromium.launch({headless: true, executablePath: process.env.WORKBENCH_QA_CHROME});
    const context = await browser.newContext({viewport: {width: 1400, height: 900}});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const scripts = new Set();
    page.on('request', req => {
      if (req.url().includes('/creative-labs') && req.resourceType() === 'script') scripts.add(req.url());
    });
    // Use a deterministic offline weather fixture throughout the browser test.
    await page.route('**/api/labs/weather?**', r => r.fulfill({json: {live: false, source: '离线参考'}}));
    await page.goto(url);
    await page.locator('.home-exhibit').waitFor();
    assert.equal(scripts.size, 0);
    await page.route('**/creative-labs-time.js', r => r.fulfill({contentType: 'text/javascript', body: ''}), {times: 1});
    await page.goto(url + '/#labs');
    await page.locator('[data-action="retry-labs"]').click();
    await page.locator('#labs-stage-host > *').first().waitFor();
    assert.equal(scripts.size, 4);
    const select = page.locator('[data-lab-compact-select]');
    const ids = await select.locator('option').evaluateAll(items => items.map(i => i.value));
    assert.equal(new Set(ids).size, 11);
    for (const id of ids) {
      await select.selectOption(id);
      await page.locator('#labs-stage-host > *').first().waitFor();
      assert.equal(await select.inputValue(), id);
    }
    await select.selectOption('ip-kit');
    await page.locator('[data-ip-brand]').fill('访客草稿');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-ip-brand]')?.value === '访客草稿');
    const auth = {email: 'labs@example.invalid', password: 'test-only-fixture', name: '创意验收'};
    const bootstrap = await page.request.post(url + '/api/auth/bootstrap', {data: auth});
    assert.equal(bootstrap.status(), 200);
    await page.reload();
    for (const route of ['tools', 'scenes', 'image', 'image-edit', 'poster', 'ppt', 'chat', 'jobs', 'projects', 'assets', 'credits', 'skills', 'admin']) {
      await page.goto(route === 'admin' ? url + '/admin' : url + '/#' + route);
      await page.waitForFunction(r => document.body.dataset.route === r &&
        !document.querySelector('#content').hasAttribute('aria-busy') && document.querySelector('#content').innerText.trim().length > 0, route)
        .catch(error => { throw new Error(`Route ${route}: ${error.message}`); });
    }
    await page.goto(url + '/#labs');
    await page.reload();
    await page.locator('[data-ip-brand]').waitFor();
    assert.notEqual(await page.locator('[data-ip-brand]').inputValue(), '访客草稿');
    await page.locator('[data-ip-brand]').fill('账号专属草稿');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-ip-brand]')?.value === '账号专属草稿');

    const other = await page.context().newPage();
    await other.goto(url + '/#labs');
    await other.locator('[data-ip-brand]').waitFor();
    await page.locator('[data-ip-brand]').fill('甲页品牌');
    await page.evaluate(() => CreativeLabs.core.persistLabsState(true));
    await other.locator('[data-lab-compact-select]').selectOption('pose-director');
    await other.locator('[data-pose-extra]').fill('乙页造型');
    await other.evaluate(() => CreativeLabs.core.persistLabsState(true));
    await other.locator('[data-lab-compact-select]').selectOption('ip-kit');
    await other.locator('[data-ip-brand]').fill('乙页品牌');
    await other.locator('[data-labs-conflict]').waitFor();
    await other.reload();
    await other.waitForFunction(() => document.querySelector('[data-ip-brand]')?.value === '乙页品牌');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-ip-brand]')?.value === '甲页品牌');
    assert.equal(await page.evaluate(() => CreativeLabs.core.state.poseExtraPrompt), '乙页造型');
    await other.close();

    const publicImage = await page.request.get(url + '/frontend/samples/product.webp');
    await page.locator('[data-lab-upload]').first().setInputFiles({
      name: '产品样例.webp', mimeType: 'image/webp', buffer: await publicImage.body()
    });
    await page.waitForFunction(() => Boolean(window.CreativeLabs?.core.state.sourceAssetId));
    const source = await page.locator('[data-lab-source-thumb-mini]').getAttribute('src');
    assert.match(source, /^\/api\/assets\/[a-f0-9]{32}$/);
    assert.equal((await page.request.get(url + source)).status(), 200);

    const plans = [];
    await page.route('**/api/labs/plan', route => {
      plans.push(route.request().postDataJSON());
      const body = plans.length === 1
        ? '{"type":"delta","text":"部分回复"}'
        : '{"type":"done","result":{"plan":{"prompt":"完整方案"}}}';
      return route.fulfill({contentType: 'application/x-ndjson', body});
    });
    const prompt = {mode: 'prompt-polish', message: '离线验收'};
    const error = await page.evaluate(async p => {
      try { await CreativeLabs.core.fetchStreamPlan(p); } catch (e) { return e.message; }
    }, prompt);
    assert.match(error, /提前关闭|中断/);
    assert.equal((await page.evaluate(p => CreativeLabs.core.fetchStreamPlan(p), prompt)).plan.prompt, '完整方案');
    assert.equal(plans[0].requestId, plans[1].requestId);
    assert.ok(plans[0].ownerId);

    const jobs = [];
    await page.route('**/api/jobs', route => {
      if (route.request().method() !== 'POST') return route.continue();
      jobs.push(route.request().postDataJSON());
      return jobs.length === 1 ? route.abort('failed') : route.fulfill({json: {jobs: [{id: 'fixture'}]}});
    });
    await page.evaluate(() => {
      live.models = [{id: 'fixture', name: '离线模型', kind: 'image', capabilities: ['generate'], price: 7}];
    });
    const input = [{label: '重试测试', prompt: '测试', size: '1024x1024'}];
    const send = args => page.evaluate(items => CreativeLabs.core.submitAiImageJobs(items), args);
    await assert.rejects(send(input), /回执/);
    await send(input);
    assert.equal(jobs[0].requests[0].requestId, jobs[1].requests[0].requestId);
    assert.equal(jobs[0].ownerId, plans[0].ownerId);
    assert.equal(await page.evaluate(() => CreativeLabs.core.formatPoints(7)), '0.000007');

    await page.request.post(url + '/api/auth/logout', {data: {}});
    await page.reload();
    await page.waitForFunction(() => document.querySelector('[data-ip-brand]')?.value === '访客草稿');
    assert.notEqual(await page.locator('[data-lab-source-thumb-mini]').getAttribute('src'), source);
    const overflowing = [];
    for (const width of [390, 320]) {
      await page.setViewportSize({width, height: 844});
      await page.waitForFunction(() => Math.abs(document.querySelector('#content').getBoundingClientRect().left) < 1);
      for (const id of ids) {
        await select.selectOption(id);
        const overflow = await page.evaluate(() => {
          if (document.documentElement.scrollWidth <= innerWidth + 1) return null;
          const visible = [...document.querySelectorAll('body *')].map(el => [el, el.getBoundingClientRect()])
            .filter(([, rect]) => rect.width && rect.right > innerWidth + 1).sort((a, b) => b[1].right - a[1].right);
          return [document.documentElement.scrollWidth, ...visible.slice(0, 4).map(([el]) => el.className || el.tagName)];
        });
        if (overflow) overflowing.push([width, id, overflow]);
      }
    }
    assert.deepEqual(overflowing, [], 'mobile page overflow');
    await select.selectOption('pose-director');
    await page.locator('#labs-pose-canvas').waitFor();
    assert.ok(await page.locator('#labs-pose-canvas').evaluate(c => c.width > 0 && c.height > 0));
    assert.deepEqual(errors, []);
    console.log('PASS lazy entry and retry, 11 studios, isolated accounts, multi-tab draft merge and recovery, image upload, interrupted stream, image retry, fractional prices and mobile canvas');
  } finally {
    try { if (browser) await browser.close(); }
    finally { if (server.exitCode === null) server.stdin.end('\n'); await exit; }
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
