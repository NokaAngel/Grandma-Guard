(() => {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const panel = document.getElementById('recoveryTools');
  function add(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    panel.append(node);
    return node;
  }
  add('small', 'ON THIS DEVICE');
  const contact = add('p', '');
  add('a', 'Manage trusted contact').href = 'options.html#family';
  add('p', 'Extra protection lowers warning thresholds and removes the continue button from flagged download links for 48 hours. It cannot disconnect a remote session or reverse a payment.');
  const activate = add('button', 'Turn on extra protection');
  const status = add('p', '');
  status.setAttribute('role', 'status');
  const fail = () => { status.textContent = 'Could not access local protection settings. Please try again.'; };
  async function update() {
    const state = await api.storage.local.get({ trustedContact: null, afterScamUntil: 0 });
    contact.textContent = state.trustedContact
      ? 'Call ' + state.trustedContact.name + ' at ' + state.trustedContact.phone + ' from a trusted device.'
      : 'Call someone you trust using a number you already know.';
    activate.disabled = state.afterScamUntil > Date.now();
    status.textContent = activate.disabled ? 'Active until ' + new Date(state.afterScamUntil).toLocaleString() : '';
  }
  activate.onclick = async () => {
    try {
      const result = await api.runtime.sendMessage({ type: 'activate-after-scam' });
      if (!result?.ok) return fail();
      await update();
    } catch { fail(); }
  };
  const details = add('details', '');
  const summary = document.createElement('summary');
  summary.textContent = 'Save a private incident summary';
  const info = document.createElement('p');
  info.textContent = 'Includes the last 48 hours of recorded event times, website names and actions. Anyone with the file can read it. No messages or contact information are included.';
  const save = document.createElement('button');
  save.textContent = 'Download text file';
  details.append(summary, info, save);
  save.onclick = async () => {
    try {
      const { detectionEvents } = await api.storage.local.get({ detectionEvents: [] });
      const rows = detectionEvents.filter(e => Date.parse(e.timestamp) >= Date.now() - 172800000)
        .map(e => [new Date(e.timestamp).toISOString(), e.hostname, e.outcome]
          .map(x => String(x || '').replace(/[\r\n\t]/g, ' ')).join(' | '));
      if (!rows.length) { status.textContent = 'No recorded activity in the last 48 hours.'; return; }
      const url = URL.createObjectURL(new Blob([['Grandma Guard | Activity in the last 48 hours (UTC)', ...rows].join('\n')], {type:'text/plain'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Grandma-Guard-activity.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { fail(); }
  };
  panel.hidden = false;
  update().catch(fail);
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.trustedContact || changes.afterScamUntil)) update().catch(fail);
  });
})();
