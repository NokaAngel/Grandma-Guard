(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const source = globalThis.__grandmaGuardRulePacksBundled;
  const packs = globalThis.GrandmaGuardRulePacks;
  const fields = ['blocked_hosts', 'blocked_domains', 'warn_domains', 'official_suffixes'];
  const changed = new Set();
  const item = value => {
    const li = document.createElement('li');
    li.textContent = value;
    return li;
  };
  let draft;
  function update() {
    const filter = el('query').value.toLowerCase().trim();
    const rows = fields.flatMap(field => draft[field].map(host => field + ' / ' + host));
    rows.push(...draft.blocked_url_prefixes.map(r => 'Blocked path / ' + r.domain + r.path_prefix));
    el('matches').replaceChildren(...rows.filter(r => r.includes(filter)).map(item));
    el('changes').replaceChildren(...[...changed].map(item));
    el('download').disabled = !changed.size;
  }
  function reset() {
    draft = structuredClone(source);
    delete draft.sig;
    draft.version = Number(source.version) + 1;
    draft.updated = new Date().toISOString().slice(0, 10);
    changed.clear();
    el('notice').textContent = '';
    update();
  }
  function stage(add) {
    const field = el('field').value;
    const host = el('host').value.toLowerCase().trim();
    const notice = el('notice');
    if (!fields.includes(field) || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) ||
        /\.(internal|local|lan|localhost|home)$/.test(host)) {
      notice.textContent = 'Enter just a public hostname, without a URL, path or email address.';
      return;
    }
    if (draft[field].includes(host) === add) {
      notice.textContent = add ? 'That rule already exists.' : 'That exact rule is absent.';
      return;
    }
    if (add) {
      const overlaps = name => host === name || host.endsWith('.' + name) || name.endsWith('.' + host);
      const conflicts = field === 'official_suffixes'
        ? [...draft.blocked_domains, ...draft.blocked_hosts, ...draft.warn_domains, ...draft.blocked_url_prefixes.map(r=>r.domain)]
        : draft.official_suffixes;
      if (conflicts.some(overlaps)) {
        notice.textContent = 'A trust rule would overlap a warning or block. Review the existing rules first.';
        return;
      }
      draft[field].push(host);
      if (!packs.normalizePack(draft)[field].includes(host)) {
        draft[field].pop();
        notice.textContent = 'Rule rejected by the extension. Check format and list limits.';
        return;
      }
    } else draft[field] = draft[field].filter(x=>x!==host);
    const entry = field + ' / ' + host;
    if (!changed.delete((add ? 'Remove ' : 'Add ') + entry)) changed.add((add ? 'Add ' : 'Remove ') + entry);
    if (draft[field].includes(host) === source[field].includes(host)) draft[field] = [
      ...source[field].filter(x => draft[field].includes(x)), ...draft[field].filter(x => !source[field].includes(x))
    ];
    notice.textContent = 'Draft updated locally.';
    update();
  }
  packs.initBundledPack().then(ok => {
    if (!ok) throw Error('Signature');
    reset();
    el('state').textContent = 'Verified bundled rules v' + source.version + '. Draft version ' + draft.version + '.';
    el('add').disabled = el('remove').disabled = false;
    el('query').oninput = update;
    el('add').onclick = () => stage(true);
    el('remove').onclick = () => stage(false);
    el('reset').onclick = reset;
    el('download').onclick = () => {
      if (!changed.size) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(draft,null,2) + '\n'], {type:'application/json'}));
      a.download = 'unsigned-rules-v' + draft.version + '.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    };
  }).catch(()=> { el('state').textContent = 'Cannot verify the bundled rules. Drafting is disabled.'; });
})();
