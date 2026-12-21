import assert from 'node:assert/strict';
import '../extension/rule-packs-data.js';
import '../extension/rule-packs.js';
import '../extension/detection-engine.js';
await GrandmaGuardRulePacks.initBundledPack();

class Element extends EventTarget {
  append() {}
  focus() {}
  setAttribute() {}
  closest() { return this; }
  querySelector() { return {}; }
}
globalThis.HTMLFormElement = class extends Element {};
globalThis.HTMLInputElement = class extends Element {};
globalThis.location = new URL('https://news.example/');
const handlers = {};
globalThis.document = {
  baseURI: location.href, documentElement: new Element(),
  getElementById: () => null, createElement: () => new Element(),
  addEventListener: (name, handler) => { handlers[name] = handler; }
};
const messages = [];
globalThis.browser = {
  storage: { local: { get: () => new Promise(() => {}) } },
  runtime: { sendMessage: async msg => messages.push(msg.type) }
};
await import('../extension/link-guard.js');
function dispatch(type, target, extra = {}) {
  const event = new Event(type, { cancelable: true });
  Object.defineProperty(event, 'target', { value: target });
  handlers[type](Object.assign(event, extra));
  return event.defaultPrevented;
}
const risky = 'https://paypal-secure-login.top/secure';
const anchor = href => Object.assign(new Element(), { href, getAttribute: () => href });
assert.equal(dispatch('click', anchor(location.href)), false);
assert.equal(dispatch('click', anchor(risky)), true);
assert.equal(dispatch('auxclick', anchor(risky)), true);
assert.equal(dispatch('click', anchor('https://bit.ly/example')), true);
assert.equal(dispatch('paste', new HTMLInputElement(), { clipboardData: { getData: () => risky } }), true);
assert.equal(dispatch('submit', new HTMLFormElement(), { submitter: { getAttribute: () => risky } }), true);
assert.equal(messages.includes('resolve-short-link'), false);
console.log('Synchronous link, paste and form cancellation passed with storage pending.');
