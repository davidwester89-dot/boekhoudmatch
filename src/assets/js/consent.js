// Cookiemuur en Google Analytics 4. Doet niets als er geen Metings-ID is (data-ga op <body> ontbreekt).
// De muur staat in de HTML (layout.mjs); dit script koppelt de knoppen. gtag.js laadt pas na "Accepteren".
// Logica: ./lib/consent.js (getest).
import { createConsent } from './lib/consent.js';

const body = document.body;
const gaId = body.dataset.ga || '';
let store;
try { store = window.localStorage; } catch { store = { getItem: () => null, setItem() {} }; }

const consent = createConsent({
  gaId, storage: store, doc: document, win: window, hostname: location.hostname,
  load(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); },
});

/** Stuur een event naar Analytics, alleen als de bezoeker toestemming gaf. Geen persoonsgegevens of invoer meegeven. */
export const track = (name, params) => consent.track(name, params);

const TOOLS = {
  '/zzp-netto-inkomen/': 'netto_inkomen', '/zzp-uurtarief/': 'uurtarief', '/btw-berekenen/': 'btw',
};

const dialog = document.getElementById('consent');
let returnFocus = null;

function siteRoot() { return document.getElementById('site'); }

function focusables() {
  if (!dialog) return [];
  return [...dialog.querySelectorAll('a[href], button:not([disabled])')];
}

function close() {
  if (!dialog || dialog.hidden) return;
  dialog.classList.remove('is-open');
  dialog.hidden = true;
  body.classList.remove('consent-open');
  document.documentElement.classList.add('consent-chosen');
  const site = siteRoot();
  if (site) site.removeAttribute('inert');
  const wasInside = dialog.contains(document.activeElement);
  if (returnFocus && document.contains(returnFocus) && !dialog.contains(returnFocus)) returnFocus.focus();
  else if (wasInside) {
    const m = document.getElementById('inhoud');
    if (m) {
      if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1');
      m.focus({ preventScroll: true });
    }
  }
  returnFocus = null;
}

function choose(ok) {
  if (ok) consent.accept(); else consent.reject();
  const msg = document.querySelector('.consent-status');
  if (msg) msg.textContent = ok ? 'Bedankt, statistieken staan aan.' : 'Alleen essentiële cookies. Statistieken staan uit.';
  close();
}

function open(focus) {
  if (!dialog) return;
  dialog.hidden = false;
  dialog.classList.add('is-open');
  body.classList.add('consent-open');
  const site = siteRoot();
  if (site) site.setAttribute('inert', '');
  const c = consent.choice();
  dialog.querySelectorAll('button[data-c]').forEach((b) => {
    b.setAttribute('aria-pressed', String((b.dataset.c === 'yes' && c === 'granted') || (b.dataset.c === 'no' && c === 'denied')));
  });
  if (focus) {
    returnFocus = document.activeElement;
    const btn = dialog.querySelector('button');
    if (btn) btn.focus();
  }
}

function onKey(e) {
  if (!dialog || dialog.hidden) return;
  if (e.key === 'Escape') {
    // Eerste bezoek: niet sluiten zonder keuze. Na een keuze (footer) mag Escape wel.
    if (consent.choice() !== null) { e.preventDefault(); close(); }
    return;
  }
  if (e.key !== 'Tab') return;
  const items = focusables();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !dialog.contains(active))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (active === last || !dialog.contains(active))) { e.preventDefault(); first.focus(); }
}

if (dialog) {
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (b) choose(b.dataset.c === 'yes');
  });
  document.addEventListener('keydown', onKey);
}

if (consent.enabled) {
  if (consent.init()) open(false);
  else if (dialog) {
    dialog.classList.remove('is-open');
    dialog.hidden = true;
    body.classList.remove('consent-open');
    document.documentElement.classList.add('consent-chosen');
    const site = siteRoot();
    if (site) site.removeAttribute('inert');
  }
  document.addEventListener('click', (e) => {
    // Knoppen naar de match buiten de uitslag (aanbieder- en blogpagina's, sticky knop): match_cta met cta_type. De uitslag op de matchpagina telt kiezen.js zelf.
    const m = e.target.closest('a[data-cta][href^="/boekhoudprogramma-kiezen/"]');
    if (m && !m.dataset.vendor && !m.closest('#uitkomst')) track('match_cta', { cta_type: m.dataset.cta });
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-tool]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos, cta_type: t.dataset.cta });
    if (t.dataset.tool) track('calculator_use', { tool_name: t.dataset.tool });
  });
  const tool = TOOLS[location.pathname];
  const form = document.getElementById('form');
  if (tool && form) {
    let used = false;
    const once = (e) => { if (used || !e.isTrusted) return; used = true; track('calculator_use', { tool_name: tool }); };
    form.addEventListener('input', once);
    form.addEventListener('change', once);
    form.addEventListener('click', (e) => { if (e.target.closest('button')) once(e); });
  }
}
