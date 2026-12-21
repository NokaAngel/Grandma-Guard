(function initializeNetworkGuard(root) {
  'use strict';
  const api = root.browser ?? root.chrome;
  const packs = root.GrandmaGuardRulePacks;
  const safety = root.GrandmaGuardLocalSafety;
  if (!api?.declarativeNetRequest || !packs || !safety) return;
  let queue = Promise.resolve();
  async function update() {
    // Both bundled and remote rules are accepted only after signature verification.
    await packs.initBundledPack();
    const state = await api.storage.local.get({ remoteRulePackEnabled: true, remoteRulePack: null });
    await packs.hydrateRemoteFromStorage(state);
    const rules = safety.buildNetworkRules({
      blocked_hosts: packs.allBlockedHosts(),
      blocked_domains: packs.allBlockedDomains(),
      blocked_url_prefixes: packs.allBlockedUrlPrefixes()
    });
    const previous = await api.declarativeNetRequest.getDynamicRules();
    const removeRuleIds = previous.filter((rule) => rule.id >= 20000 && rule.id < 30000).map((rule) => rule.id);
    // Atomic replacement preserves the previous rule set on validation failure.
    await api.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules: rules });
    await api.storage.local.set({ networkGuardStatus: { ok: true, ruleCount: rules.length } });
  }
  function refresh() {
    queue = queue.catch(() => {}).then(update).catch(async () => {
      await api.storage.local.set({ networkGuardStatus: { ok: false } }).catch(() => {});
    });
    return queue;
  }
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.remoteRulePack || changes.remoteRulePackEnabled)) refresh();
  });
  api.runtime.onInstalled.addListener(refresh);
  api.runtime.onStartup?.addListener(refresh);
  refresh();
}(globalThis));
