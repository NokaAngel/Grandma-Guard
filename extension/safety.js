'use strict';
(() => {
  const el = id => document.getElementById(id);
  const packs = globalThis.GrandmaGuardRulePacks;
  const engine = globalThis.GrandmaGuardDetection;
  function inspect() {
    const text = el('sample').value.trim();
    const output = el('verdict');
    if (!text) { output.textContent = 'Enter a link or a message first.'; return; }
    const found = new Set();
    const urls = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
    if (!urls.length && /^(?:[\w-]+\.)+[a-z]{2,}(?:[/?#]\S*)?$/i.test(text)) urls.push('https://' + text);
    for (const href of urls.slice(0, 24)) {
      try {
        const host = new URL(href).hostname;
        const link = engine.analyzeLink({ href, contextText: text.slice(0, 1200) });
        if (link.suspicious) found.add(host + ' • ' + link.reasons.join(', '));
        if (engine.isShortenerHost(host)) found.add('A shortened address hides the final destination.');
      } catch { found.add('This address could not be read.'); }
    }
    if (urls.length > 24) found.add('Only the first 24 links were checked.');
    const request = engine.analyzeRequest(text);
    if (request) found.add(request.tip);
    const mail = engine.analyzeEmailMessage({ subject: text.slice(0, 100), bodyText: text });
    if (mail.suspicious) found.add(engine.pickEmailScamTip(mail.kind, mail.reasons));
    if (globalThis.GrandmaGuardLocalSafety.analyzeClickFix(text).warn)
      found.add('Do not run a command to pass a verification check.');
    output.textContent = found.size ? 'Pause and check. ' + [...found].join(' ') :
      'No warning signs detected by these checks. This does not guarantee safety. Verify unexpected requests independently.';
  }
  function render() {
    const list = [...packs.allBlockedDomains(), ...packs.allBlockedHosts(),
      ...packs.allBlockedUrlPrefixes().map(x => x.domain + x.path_prefix)].map(x => 'Block • ' + x)
      .concat(packs.allWarnDomains().map(x => 'Warn • ' + x));
    const matches = list.filter(x => x.toLowerCase().includes(el('filter').value.toLowerCase().trim()));
    el('count').textContent = matches.length + ' matches. Showing up to 100.';
    el('matches').replaceChildren(...matches.slice(0, 100).map(value => {
      const li = document.createElement('li');
      li.textContent = value;
      return li;
    }));
  }
  el('filter').oninput = render;
  el('inspect').onclick = inspect;
  let revision = 0;
  el('clear').onclick = () => {
    revision++;
    el('sample').value = el('qr').value = el('verdict').textContent = '';
    el('sample').focus();
  };
  const reset = () => {
    el('preview').textContent = '';
    el('submitReport').hidden = true;
    el('submitReport').removeAttribute('href');
  };
  el('domain').oninput = el('category').onchange = reset;
  el('prepare').onclick = () => {
    reset();
    const domain = el('domain').value.trim().toLowerCase();
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain) ||
        /\.(local|internal|localhost|home|lan)$/.test(domain)) {
      el('preview').textContent = 'Enter only a public domain, without a path or email address.';
      return;
    }
    const title = el('category').value + ' • ' + domain;
    el('preview').textContent = 'Public draft: ' + title;
    el('submitReport').href = 'https://github.com/NokaAngel/Grandma-Guard/issues/new?' +
      new URLSearchParams({ title, body: 'Please review ' + domain });
    el('submitReport').hidden = false;
  };
  async function setup() {
    await packs.initBundledPack();
    if (!packs.bundledVersion()) throw Error('Missing rules');
    el('pack').textContent = 'Verified bundled rules v' + packs.bundledVersion();
    el('inspect').disabled = false;
    render();
    try {
      if (!(await BarcodeDetector.getSupportedFormats()).includes('qr_code')) throw Error();
      const scanner = new BarcodeDetector({ formats: ['qr_code'] });
      el('qr').disabled = false;
      el('qr').onchange = async () => {
        const id = ++revision;
        const file = el('qr').files[0];
        if (!file) return;
        let image;
        try {
          if (file.size > 5242880 || !['image/png', 'image/jpeg'].includes(file.type)) throw Error();
          image = await createImageBitmap(file);
          const codes = await scanner.detect(image);
          if (codes.length !== 1 || !codes[0].rawValue || codes[0].rawValue.length > 20000) throw Error();
          if (revision !== id) return;
          el('sample').value = codes[0].rawValue;
          inspect();
        } catch {
          if (revision === id) el('verdict').textContent = 'Choose a PNG or JPEG under 5 MB with one clear QR code.';
        } finally { image?.close(); }
      };
    } catch { el('qrInfo').textContent = 'QR reading is unavailable in this browser. Paste the decoded text above.'; }
  }
  setup().catch(() => { el('pack').textContent = 'Unable to load verified rules. Checks unavailable.'; });
})();
