/* Padosi website: one place for the details you'll fill in, plus small page behaviours.
 * ── Edit these, then push. Empty values show a sensible "coming soon" text. ── */
const PADOSI_SITE = {
  supportEmail: 'vajralabs8@gmail.com',          // e.g. 'hello@padosi.in' (use a Padosi address, not a personal one)
  place: '',                 // city and state for the Contact page, e.g. 'Bengaluru, Karnataka'
  chromeUrl: '',             // Chrome Web Store link once Padosi is listed
  price30: '₹99',            // 30-day Pro pass
  price365: '₹499',          // 1-year Pro pass
  businessName: 'Padosi',    // the name customers see on payments
  maker: 'Vajra Labs',       // the studio behind Padosi
  updated: '22 November 2026',
};

(() => {
  const C = PADOSI_SITE;
  const email = C.supportEmail || 'support email coming soon';
  const fills = {
    email,
    place: C.place || 'India',
    price30: C.price30,
    price365: C.price365,
    business: C.businessName,
    maker: C.maker,
    updated: C.updated,
  };
  for (const el of document.querySelectorAll('[data-fill]')) {
    const k = el.dataset.fill;
    if (k === 'email' && C.supportEmail) { el.innerHTML = `<a href="mailto:${C.supportEmail}">${C.supportEmail}</a>`; continue; }
    if (fills[k] != null) el.textContent = fills[k];
  }
  // "Add to Chrome" buttons: live link once listed, otherwise an honest "coming soon"
  for (const a of document.querySelectorAll('[data-chrome]')) {
    if (C.chromeUrl) { a.href = C.chromeUrl; a.target = '_blank'; a.rel = 'noopener'; }
    else {
      a.textContent = a.dataset.soon || 'Coming soon to Chrome';
      a.setAttribute('aria-disabled', 'true');
      a.removeAttribute('href');
    }
  }
  for (const a of document.querySelectorAll('[data-notify]')) {
    if (C.chromeUrl) { a.hidden = true; continue; }
    if (C.supportEmail) a.href = `mailto:${C.supportEmail}?subject=${encodeURIComponent('Tell me when Padosi is live')}`;
    else a.hidden = true;
  }
  // header: border once scrolled, mobile menu
  const top = document.querySelector('.top');
  const onScroll = () => top?.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const menu = document.querySelector('.menu'), nav = document.querySelector('.nav');
  menu?.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  // the app's own map signs, drawn from js/signs.js
  const EXTRA = { sun: (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 26 26"><rect x="1" y="1" width="24" height="24" rx="7" fill="${c}" stroke="#fff" stroke-width="1.6"/><circle cx="13" cy="13" r="4.2" fill="#fff"/><g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M13 4.6v2.2M13 19.2v2.2M4.6 13h2.2M19.2 13h2.2M7 7l1.6 1.6M17.4 17.4 19 19M7 19l1.6-1.6M17.4 8.6 19 7"/></g></svg>` };
  for (const el of document.querySelectorAll('.sign[data-kind]')) {
    const k = el.dataset.kind, c = el.dataset.color || '#1D1B4B';
    el.innerHTML = EXTRA[k] ? EXTRA[k](c) : PICON.svg(k, c, false).replace('width="26" height="26"', 'width="100%" height="100%"');
    el.setAttribute('aria-hidden', 'true');
  }
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
