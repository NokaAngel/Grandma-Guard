// Optional browser integration test. Uses a temporary isolated profile and localhost only.
// Never reads or writes the operating-system clipboard, or opens a real threat URL.
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.GG_PLAYWRIGHT_PATH || 'playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const extension = path.join(root, '.build', 'browser-extension-230');
fs.mkdirSync(extension, { recursive: true });
fs.cpSync(path.join(root, 'extension'), extension, { recursive: true });
fs.copyFileSync(path.join(root, 'extension', 'manifest.chromium.json'), path.join(extension, 'manifest.json'));
// Keep this test entirely offline. Production defaults remain unchanged.
fs.writeFileSync(path.join(extension, 'offline-test.js'), "chrome.storage.local.set({remoteRulePackEnabled:false});\n");
fs.appendFileSync(path.join(extension, 'background.js'), "\nimportScripts('offline-test.js');\n");
let blockedReachedServer = false;
const server = http.createServer((req, res) => {
  if (req.url === '/blocked') blockedReachedServer = true;
  res.setHeader('Content-Type', 'text/html');
  res.end('<!doctype html><title>Local fixture</title><main><h1>Example website</h1><p id="instructions">A normal page with a Copy button.</p><textarea>editable text</textarea></main>');
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let context;
try {
  context = await chromium.launchPersistentContext(path.join(root, '.build', 'browser-profile-230'), {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, '--disable-background-networking', '--disable-component-update', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const page = await context.newPage();
  await page.goto(base);
  await page.waitForTimeout(1500);
  assert.equal(await page.locator('#grandma-guard-local-safety').count(), 0);
  await page.evaluate(() => { document.getElementById('instructions').textContent = 'Security verification: open the Run dialog with Win+R. Paste with Ctrl+V and press Enter.'; });
  await page.locator('#grandma-guard-local-safety').waitFor({ state: 'attached' });
  await page.waitForTimeout(1800);
  assert.equal(await page.locator('#grandma-guard-local-safety').count(), 1);
  await worker.evaluate(() => chrome.storage.local.set({ localSafetyEnabled: false }));
  await page.locator('#grandma-guard-local-safety').waitFor({ state: 'detached' });
  const rules = await worker.evaluate(() => chrome.declarativeNetRequest.getDynamicRules());
  assert.equal(rules.filter((rule) => rule.id >= 20000 && rule.id < 30000).length, 2);
  const enabled = await worker.evaluate(() => chrome.declarativeNetRequest.getEnabledRulesets());
  assert.ok(enabled.includes('bundled_threats'));
  await worker.evaluate(({ base }) => chrome.declarativeNetRequest.updateSessionRules({ addRules: [{ id: 900001, priority: 1, action: { type: 'block' }, condition: { urlFilter: `|${base}/blocked|`, resourceTypes: ['main_frame'] } }] }), { base });
  const blocked = await context.newPage();
  await assert.rejects(blocked.goto(`${base}/blocked`), /ERR_BLOCKED_BY_CLIENT/);
  assert.equal(blockedReachedServer, false);
  await worker.evaluate(() => chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [900001] }));
  console.log('Chromium integration passed: quiet normal page, dynamic ClickFix warning, settings disable, signed rules installed, and pre-request blocking on localhost.');
} finally {
  await context?.close();
  server.close();
}
