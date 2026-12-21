'use strict';

const extensionApi = globalThis.browser ?? globalThis.chrome;
const detection = globalThis.GrandmaGuardDetection;
const popupSummary = document.getElementById('popupSummary');
const popupStatus = document.getElementById('popupStatus');
const popupVersion = document.getElementById('popupVersion');
const EXTENSION_VERSION = String(extensionApi.runtime?.getManifest?.().version || '');

popupVersion.textContent = EXTENSION_VERSION ? `Version ${EXTENSION_VERSION}` : '';

function renderSummary(events, state) {
  popupSummary.replaceChildren();
  const summary = detection && typeof detection.summarizeWeeklyProtection === 'function'
    ? detection.summarizeWeeklyProtection(events)
    : { counts: { blocked: 0, email: 0, links: 0, continued: 0 } };

  const cards = [
    ['Blocked pages', summary.counts.blocked],
    ['Suspicious emails', summary.counts.email],
    ['Suspicious links', summary.counts.links]
  ];

  for (const [label, value] of cards) {
    const card = document.createElement('div');
    card.className = 'summary-card';
    const strong = document.createElement('strong');
    strong.textContent = String(value);
    const span = document.createElement('span');
    span.textContent = label;
    card.append(strong, span);
    popupSummary.append(card);
  }

  const parts = [];
  if (state.protectionLevel === 'careful') {
    parts.push('Extra careful');
  } else {
    parts.push('Standard');
  }
  if (state.shoppingModeEnabled) {
    parts.push('Shopping mode on');
  }
  if (Number(state.afterScamUntil) > Date.now()) {
    parts.push('Extra protection until ' + new Date(state.afterScamUntil).toLocaleString());
    document.getElementById('popupAfterScam').disabled = true;
    document.getElementById('popupAfterScam').textContent = 'Extra protection is on';
  }
  if (state.strictModeEnabled) {
    parts.push('Strict mode on');
  }
  popupStatus.textContent = parts.join(' · ');
}

async function loadPopup() {
  const state = await extensionApi.storage.local.get({
    detectionEvents: [],
    protectionLevel: 'standard',
    shoppingModeEnabled: false,
    afterScamUntil: 0,
    strictModeEnabled: false
  });
  renderSummary(state.detectionEvents || [], state);
}

document.getElementById('popupSettings').addEventListener('click', () => {
  extensionApi.runtime.openOptionsPage();
  window.close();
});

document.getElementById('popupAfterScam').addEventListener('click', async () => {
  const button = document.getElementById('popupAfterScam');
  button.disabled = true;
  const response = await extensionApi.runtime.sendMessage({ type: 'activate-after-scam' }).catch(() => null);
  if (response?.ok) {
    button.textContent = 'Extra protection is on';
    popupStatus.textContent = `After-scam active until ${new Date(response.afterScamUntil).toLocaleString()}.`;
    return;
  }
  popupStatus.textContent = 'Could not enable extra protection. Please try again.';
  button.disabled = false;
});

loadPopup();

for (const [id, section] of [['popupSafety', 'check'], ['popupRecovery', 'recover'], ['popupReport', 'report']]) {
  document.getElementById(id).addEventListener('click', () => {
    extensionApi.tabs.create({ url: extensionApi.runtime.getURL('safety.html') + '#' + section });
    window.close();
  });
}

async function offerMailScan() {
  const [tab] = await extensionApi.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || !detection.isMailHost(new URL(tab.url).hostname)) return;
  const scan = document.getElementById('scanMail');
  const result = document.getElementById('mailResult');
  scan.hidden = false;
  scan.onclick = async () => {
    scan.disabled = true;
    const response = await extensionApi.tabs.sendMessage(tab.id, { type: 'scan-visible-email' }, { frameId: 0 }).catch(() => null);
    result.hidden = false;
    result.textContent = !response?.available ? 'Open one message in the reading pane, or use the private checker.' :
      response.suspicious ? response.advice : 'No warning signs found in the visible message. Verify unexpected requests independently.';
    scan.disabled = false;
  };
}
offerMailScan().catch(() => {});
