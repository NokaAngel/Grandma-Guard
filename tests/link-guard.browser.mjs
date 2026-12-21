import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.GG_PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch({ channel: process.env.GG_BROWSER_CHANNEL || 'chromium', headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => route.abort());
  await page.setContent('<form action="https://example.org"><input type="password"><button formaction="https://paypal-secure-login.top/secure">PayPal</button></form><textarea></textarea><a>Review</a>');
  await page.evaluate(() => {
    // Simulate cold storage that never resolves. No user data or live network.
    window.browser = { storage: { local: { get: () => new Promise(() => {}) } },
      runtime: { sendMessage: async m => { window.sent.push(m.type); } } };
    window.sent = [];
  });
  for (const file of ['rule-packs-data', 'rule-packs', 'detection-engine', 'link-guard']) {
    await page.addScriptTag({ path: 'extension/' + file + '.js' });
  }
  const results = await page.evaluate(() => {
    const a = document.querySelector('a');
    const bad = 'https://paypal-secure-login.top/secure';
    const click = href => {
      a.href = href;
      return a.dispatchEvent(new Event('click', { bubbles: true, cancelable: true }));
    };
    const checks = [click('https://news.example/article'), click(bad), click('https://bit.ly/example')];
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    paste.clipboardData = { getData: () => bad };
    checks.push(document.querySelector('textarea').dispatchEvent(paste));
    checks.push(document.querySelector('form').dispatchEvent(new SubmitEvent('submit', {
      bubbles: true, cancelable: true, submitter: document.querySelector('form button')
    })));
    return checks;
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(results, [true, false, false, false, false]);
  assert.equal(await page.locator('[data-gg-link-open]').count(), 0);
  assert.equal(await page.evaluate(() => sent.includes('resolve-short-link')), false);
  console.log('Browser event cancellation tests passed');
} finally {
  await browser.close();
}
