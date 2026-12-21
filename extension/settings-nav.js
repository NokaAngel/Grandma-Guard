(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const storage = (globalThis.browser ?? globalThis.chrome).storage.local;
  const links = [...document.querySelectorAll('.settings-nav nav a')];
  function route(event) {
    const link = links.find(a => a.hash === location.hash) || links[0];
    for (const page of document.querySelectorAll('[data-page]')) page.hidden = '#' + page.dataset.page !== link.hash;
    for (const a of links) {
      if (a === link) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    const title = byId('history-title');
    title.textContent = link.textContent;
    if (event) { title.focus(); window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', route);
  route();
  const name = byId('contactName'), phone = byId('contactPhone');
  const status = byId('contactStatus');
  const error = () => { status.textContent = 'Could not access local settings. Please try again.'; };
  storage.get({ trustedContact: null }).then(({ trustedContact }) => {
    if (trustedContact && !name.value && !phone.value) {
      name.value = trustedContact.name;
      phone.value = trustedContact.phone;
    }
  }).catch(error);
  byId('contactForm').onsubmit = async event => {
    event.preventDefault();
    const value = phone.value.trim();
    if (!name.value.trim() || !/^\+?[0-9 ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, ''))) {
      status.textContent = 'Enter a name and a phone number with 7 to 15 digits.';
      return;
    }
    try {
      await storage.set({ trustedContact: { name: name.value.trim(), phone: value } });
      status.textContent = 'Saved. Open recovery help to see this contact.';
    } catch { error(); }
  };
  byId('forgetContact').onclick = async () => {
    try {
      await storage.remove('trustedContact');
      name.value = phone.value = '';
      status.textContent = 'Contact removed from this device.';
    } catch { error(); }
  };
})();
