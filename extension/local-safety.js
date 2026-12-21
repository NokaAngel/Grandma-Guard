(function attachLocalSafety(root) {
  'use strict';

  function sensitiveSelection(value) {
    const text = String(value || '').trim();
    if (!text || text.length > 4096) return false;
    return /^https?:\/\/[^\s]+$/i.test(text) ||
      /^(?:0x[a-f0-9]{40}|bc1[a-z0-9]{25,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/i.test(text) ||
      /^(?:powershell(?:\.exe)?|pwsh|cmd(?:\.exe)?|mshta(?:\.exe)?|wscript(?:\.exe)?|cscript(?:\.exe)?|curl|wget|bash|sh)\s+\S/i.test(text);
  }

  function analyzeClickFix(text, context = {}) {
    if (context.educational || context.editable) return { warn: false, reasons: [] };
    const value = String(text || '').slice(0, 16000);
    const verification = /\b(?:captcha|verify\s+(?:that\s+)?you(?:\s+are|'re)|human\s+verification|security\s+(?:check|verification)|fix\s+(?:this|the)\s+(?:error|problem))\b/i.test(value);
    const run = /(?:\b(?:win(?:dows)?\s*(?:key\s*)?\+\s*r|windows\s+key\s+and\s+r)\b|\b(?:open|launch|start)\s+(?:the\s+)?(?:run\s+(?:dialog|box)|powershell|terminal|command\s+prompt)\b)/i.test(value);
    const paste = /(?:ctrl\s*\+\s*v|command\s*\+\s*v|\bpaste\b)/i.test(value);
    const execute = /\b(?:press|hit|tap)\s+(?:the\s+)?(?:enter|return)\b|\b(?:run|execute)\s+(?:the\s+)?command\b/i.test(value);
    const payload = /\b(?:powershell|pwsh|mshta|wscript|cscript)\b[^\n]{0,200}(?:https?:|encodedcommand|\s-enc\b|downloadstring|frombase64string)|\b(?:curl|wget)\b[^\n]{0,200}\|\s*(?:ba)?sh\b/i.test(value);
    const warn = verification && run && paste && (execute || payload);
    return { warn, reasons: warn ? ['Verification asks you to open a system command tool', 'It instructs you to paste and execute text outside the browser'] : [] };
  }

  function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildNetworkRules(pack) {
    const rules = [];
    let id = 20000;
    const add = (condition) => rules.push({ id: id++, priority: 1, action: { type: 'block' }, condition: { ...condition, resourceTypes: ['main_frame', 'sub_frame'] } });
    for (const host of pack.blocked_hosts || []) {
      add({ regexFilter: `^https?://${escapeRegex(host)}(:[0-9]+)?/`, isUrlFilterCaseSensitive: false });
    }
    for (const domain of pack.blocked_domains || []) {
      add({ requestDomains: [domain], regexFilter: '^https?://', isUrlFilterCaseSensitive: false });
    }
    for (const entry of pack.blocked_url_prefixes || []) {
      add({ requestDomains: [entry.domain], regexFilter: `^https?://[^/]+${escapeRegex(entry.path_prefix)}`, isUrlFilterCaseSensitive: true });
    }
    return rules;
  }

  root.GrandmaGuardLocalSafety = { sensitiveSelection, analyzeClickFix, buildNetworkRules };
}(globalThis));
