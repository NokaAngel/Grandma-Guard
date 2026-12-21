import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../extension/local-safety.js';

const { sensitiveSelection, analyzeClickFix, buildNetworkRules } = globalThis.GrandmaGuardLocalSafety;
const dangerous = 'Security verification: open the Run dialog with Win+R, paste with Ctrl+V and press Enter.';
for (const text of [dangerous, 'CAPTCHA: open Terminal, paste the text and run the command.', 'Verify you are human. Windows + R then Ctrl + V and hit Enter.']) {
  assert.equal(analyzeClickFix(text).warn, true, text);
}
for (const text of ['Verify your email address.', 'Press Ctrl+V to paste into this editor.', 'Open Terminal and run the command to install Node.js.', 'Security check: enter the code sent to your phone.', 'CAPTCHA: select every image containing a bicycle.']) {
  assert.equal(analyzeClickFix(text).warn, false, text);
}
assert.equal(analyzeClickFix(dangerous, { educational: true }).warn, false);
assert.equal(analyzeClickFix(dangerous, { editable: true }).warn, false);
for (const text of ['https://example.com/pay', '0x' + 'a'.repeat(40), 'powershell -NoProfile example', 'bc1' + 'q'.repeat(39)]) assert.equal(sensitiveSelection(text), true);
for (const text of ['', 'hello world', '123456', 'user@example.com', 'my password', 'https://example.com/ '.repeat(1000)]) assert.equal(sensitiveSelection(text), false);

const pack = { blocked_hosts: ['exact.evil.test'], blocked_domains: ['domain.evil.test'], blocked_url_prefixes: [{ domain: 'campaign.test', path_prefix: '/Case+path/' }], warn_domains: ['warning.test'] };
const rules = buildNetworkRules(pack);
assert.equal(rules.length, 3);
function blocked(value) {
  const url = new URL(value);
  return rules.some(({ condition }) => {
    const domainMatch = !condition.requestDomains || condition.requestDomains.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));
    const regex = new RegExp(condition.regexFilter, condition.isUrlFilterCaseSensitive ? '' : 'i');
    return domainMatch && regex.test(url.href);
  });
}
for (const url of ['https://exact.evil.test/', 'http://exact.evil.test:8080/a', 'https://sub.domain.evil.test/', 'https://sub.campaign.test/Case+path/file']) assert.equal(blocked(url), true, url);
for (const url of ['https://www.exact.evil.test/', 'https://exact.evil.test.safe.test/', 'https://safe.test/?url=https://exact.evil.test/', 'https://campaign.test/case+path/', 'https://campaign.test/other', 'https://evilcampaign.test/Case+path/', 'https://warning.test/']) assert.equal(blocked(url), false, url);
assert.ok(rules.every((rule) => rule.action.type === 'block' && rule.condition.resourceTypes.join(',') === 'main_frame,sub_frame'));

// Exercise the actual content-script copy listener with a minimal DOM harness.
const events = new Map();
let selectedText = 'https://example.com/pay';
let editableTarget = false;
const inertNode = () => ({ setAttribute() {}, append() {}, remove() {}, addEventListener() {}, attachShadow() { return inertNode(); } });
const ancestor = { nodeType: 1, closest() { return null; } };
const target = { closest() { return editableTarget ? {} : null; } };
const context = vm.createContext({
  GrandmaGuardLocalSafety: globalThis.GrandmaGuardLocalSafety,
  location: { hostname: 'example.test' },
  chrome: { storage: { local: { async get() { return { localSafetyEnabled: true }; } }, onChanged: { addListener() {} } } },
  document: { body: null, activeElement: null, documentElement: inertNode(), getElementById() { return null; }, createElement: inertNode, addEventListener() {} },
  window: { addEventListener(name, listener) { events.set(name, listener); }, getSelection() { return { isCollapsed: !selectedText, rangeCount: 1, toString() { return selectedText; }, getRangeAt() { return { commonAncestorContainer: ancestor }; } }; } },
  setTimeout() { return 1; }, clearTimeout() {}
});
vm.runInContext(fs.readFileSync(new URL('../extension/clipboard-guard.js', import.meta.url), 'utf8'), context);
await new Promise(setImmediate);
function copy(overrides = {}) {
  const result = { prevented: false, stopped: false, written: null };
  events.get('copy')({ isTrusted: true, target, defaultPrevented: false, clipboardData: { setData(type, value) { result.written = [type, value]; } }, preventDefault() { result.prevented = true; }, stopImmediatePropagation() { result.stopped = true; }, ...overrides });
  return result;
}
assert.equal(copy().stopped, true);
assert.deepEqual(copy().written, ['text/plain', selectedText]);
assert.equal(copy({ isTrusted: false }).prevented, false);
assert.equal(copy({ defaultPrevented: true }).prevented, false);
editableTarget = true;
assert.equal(copy().prevented, false);
editableTarget = false;
selectedText = 'ordinary text';
assert.equal(copy().prevented, false);
selectedText = '';
assert.equal(copy().prevented, false);

// Dynamic rules install only from verified pack helpers and replace only our ID range.
const changes = new Map();
const installed = [];
const stored = [];
let allowRemote = true;
const networkContext = vm.createContext({
  GrandmaGuardLocalSafety: globalThis.GrandmaGuardLocalSafety,
  GrandmaGuardRulePacks: { async initBundledPack() {}, async hydrateRemoteFromStorage() {}, allBlockedHosts() { return allowRemote ? ['exact.evil.test'] : []; }, allBlockedDomains() { return []; }, allBlockedUrlPrefixes() { return []; } },
  chrome: {
    storage: { local: { async get() { return {}; }, async set(value) { stored.push(value); } }, onChanged: { addListener(fn) { changes.set('storage', fn); } } },
    runtime: { onInstalled: { addListener() {} }, onStartup: { addListener() {} } },
    declarativeNetRequest: { async getDynamicRules() { return [{ id: 7 }, { id: 20000 }]; }, async updateDynamicRules(value) { installed.push(value); } }
  }
});
vm.runInContext(fs.readFileSync(new URL('../extension/network-guard.js', import.meta.url), 'utf8'), networkContext);
await new Promise(setImmediate);
assert.equal(installed.length, 1);
assert.equal(JSON.stringify(installed[0].removeRuleIds), '[20000]');
assert.equal(installed[0].addRules.length, 1);
allowRemote = false;
changes.get('storage')({ remoteRulePackEnabled: {} }, 'local');
await new Promise(setImmediate);
assert.equal(installed[1].addRules.length, 0);
assert.equal(stored.at(-1).networkGuardStatus.ok, true);
console.log('Local safety tests passed: ClickFix, copy-event safeguards, exact network matching, and rule lifecycle.');
