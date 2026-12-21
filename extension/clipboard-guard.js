(() => {
  'use strict';
  if (globalThis.__grandmaGuardClipboardGuard || !globalThis.GrandmaGuardLocalSafety) return;
  globalThis.__grandmaGuardClipboardGuard = true;
  if (globalThis.GrandmaGuardDetection?.isMailHost(location.hostname)) return;
  const safety = globalThis.GrandmaGuardLocalSafety;
  const api = globalThis.browser ?? globalThis.chrome;
  const bannerId = 'grandma-guard-local-safety';
  let enabled = false;
  let scheduled = false;
  let dismissedClickFix = false;
  let showedClickFix = false;
  let bannerTimer = null;
  const educationalSelector = 'article, [role="article"], blockquote, pre, code, [itemtype*="Article"]';
  const editableSelector = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';

  function editable(node) {
    return Boolean(node?.closest?.(editableSelector) || node?.isContentEditable);
  }

  function showNotice(title, message, clickFix = false) {
    if (!clickFix && showedClickFix && !dismissedClickFix) return;
    document.getElementById(bannerId)?.remove();
    clearTimeout(bannerTimer);
    const banner = document.createElement('div');
    banner.id = bannerId;
    banner.setAttribute('role', 'status');
    // Closed shadow root avoids accidental page stylesheet conflicts. It is not a security boundary.
    const shadow = banner.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = ':host{all:initial;position:fixed!important;bottom:20px!important;right:20px!important;z-index:2147483647!important;max-width:calc(100vw - 40px)!important}section{box-sizing:border-box;width:430px;max-width:100%;padding:18px;border:2px solid #bc5724;border-radius:14px;background:#fff;color:#172033;box-shadow:0 8px 35px #0005;font:15px/1.5 system-ui,sans-serif}strong{display:block;font-size:18px}p{margin:8px 0}button{padding:8px 14px;border:0;border-radius:8px;cursor:pointer;background:#172033;color:white;font:inherit}';
    const panel = document.createElement('section');
    const heading = document.createElement('strong');
    heading.textContent = title;
    const body = document.createElement('p');
    body.textContent = message;
    const dismiss = document.createElement('button');
    dismiss.textContent = 'Dismiss';
    dismiss.type = 'button';
    dismiss.addEventListener('click', () => {
      if (clickFix) dismissedClickFix = true;
      banner.remove();
    });
    panel.append(heading, body, dismiss);
    shadow.append(style, panel);
    (document.documentElement || document).append(banner);
    if (!clickFix) bannerTimer = setTimeout(() => banner.remove(), 6000);
  }

  // No clipboard reads, clipboard permissions, persistent text, or API monkey-patching.
  // This shields explicit non-editable selections from later page copy-event handlers.
  // Async clipboard writes by page scripts and native apps remain outside this protection.
  window.addEventListener('copy', (event) => {
    if (!enabled || !event.isTrusted || event.defaultPrevented || editable(event.target) || editable(document.activeElement)) return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return;
    const range = selection.getRangeAt(0);
    const ancestor = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
    if (editable(ancestor) || ancestor?.closest?.(educationalSelector) || ancestor?.closest?.(`#${bannerId}`)) return;
    const text = selection.toString();
    if (!safety.sensitiveSelection(text) || !event.clipboardData) return;
    event.clipboardData.setData('text/plain', text);
    event.preventDefault();
    event.stopImmediatePropagation();
    // Never echo the selected address or command into page-visible markup.
    showNotice('Selected text copied', 'Grandma Guard copied your selection as plain text and prevented page copy-event handlers from replacing it.');
  }, true);

  function checkClickFix() {
    scheduled = false;
    if (!enabled || dismissedClickFix || showedClickFix || !document.body) return;
    const chunks = [];
    let count = 0;
    // Inspect bounded visible text, excluding editors and educational/quoted material.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode() && count++ < 1200 && chunks.length < 180) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!parent || parent.closest(`${editableSelector},${educationalSelector},script,style,noscript,[hidden],#${bannerId}`)) continue;
      if (!parent.getClientRects().length) continue;
      const style = getComputedStyle(parent);
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      const value = String(node.textContent || '').trim();
      if (value) chunks.push(value.slice(0, 500));
    }
    const text = chunks.join(' ');
    const risk = globalThis.GrandmaGuardDetection?.analyzeRequest?.(text);
    if (risk && !safety.analyzeClickFix(text).warn) {
      showedClickFix = true;
      showNotice('Pause before you act', 'This page ' + risk.reason + '. ' + risk.tip, true);
      return;
    }
    if (safety.analyzeClickFix(text).warn) {
      showedClickFix = true;
      showNotice('Do not paste a verification command', 'This page asks you to open a system command tool and paste instructions. That is a common ClickFix scam pattern. Do not run the command; close the tab. Grandma Guard cannot undo a command already run.', true);
    }
  }

  function scheduleCheck() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(checkClickFix, 800);
  }

  async function loadSettings() {
    try {
      const state = await api.storage.local.get({ localSafetyEnabled: true });
      enabled = state.localSafetyEnabled !== false;
      if (!enabled) document.getElementById(bannerId)?.remove();
      else scheduleCheck();
    } catch { /* Leave protection inactive if the saved preference cannot be read. */ }
  }
  api.storage?.onChanged?.addListener?.((changes, area) => {
    if (area === 'local' && changes.localSafetyEnabled) loadSettings();
  });
  const start = () => {
    new MutationObserver(scheduleCheck).observe(document.body, { childList: true, subtree: true, characterData: true });
    scheduleCheck();
  };
  loadSettings();
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
