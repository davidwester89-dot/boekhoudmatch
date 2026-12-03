// Cookiebanner en Google Analytics 4. Doet niets als er geen Metings-ID is (data-ga op <body> ontbreekt).
// De banner staat in de HTML (layout.mjs); dit script koppelt de knoppen. gtag.js laadt pas na "Accepteren".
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

// Cookiebanner zonder muur: geen inert, geen focusval, geen overlay. De pagina blijft bruikbaar terwijl de banner staat.
function setBannerHeight() {
  if (!dialog || dialog.hidden) return;
  document.documentElement.style.setProperty('--consent-h', `${dialog.offsetHeight}px`);
}

function close() {
  if (!dialog || dialog.hidden) return;
  const wasInside = dialog.contains(document.activeElement);
  dialog.classList.remove('is-open');
  dialog.hidden = true;
  body.classList.remove('consent-open');
  document.documentElement.classList.add('consent-chosen');
  if (wasInside) {
    const m = document.getElementById('inhoud');
    if (m) {
      if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1');
      m.focus({ preventScroll: true });
    }
  }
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
  setBannerHeight();
  const c = consent.choice();
  dialog.querySelectorAll('button[data-c]').forEach((b) => {
    b.setAttribute('aria-pressed', String((b.dataset.c === 'yes' && c === 'granted') || (b.dataset.c === 'no' && c === 'denied')));
  });
  if (focus) {
    const btn = dialog.querySelector('button');
    if (btn) btn.focus();
  }
}

if (dialog) {
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (b) choose(b.dataset.c === 'yes');
  });
  window.addEventListener('resize', setBannerHeight);
}

if (consent.enabled) {
  if (consent.init()) open(false);
  else if (dialog) {
    dialog.classList.remove('is-open');
    dialog.hidden = true;
    body.classList.remove('consent-open');
    document.documentElement.classList.add('consent-chosen');
  }
  // Anonieme klikteller (geen cookies, geen IP, geen ID's; telt ook zonder toestemming).
  // Stuurt per partnerklik: site, pagina, partner, doel (host+pad van de link), bron van het bezoek, apparaattype en knoppositie.
  // De bron (bijv. "google" of "chatgpt") staat alleen tijdens dit tabblad in sessionStorage; niets wordt aan een persoon gekoppeld.
  var ktBron = (function () {
    var K = "kt_bron", eigen = location.hostname.replace(/^www\./, ""), lijst = [
      [/(^|\.)gemini\.google\./, "gemini"], [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"], [/(^|\.)perplexity\.ai$/, "perplexity"],
      [/(^|\.)copilot\.microsoft\.com$/, "copilot"], [/(^|\.)claude\.ai$/, "claude"], [/(^|\.)google\./, "google"], [/(^|\.)bing\.com$/, "bing"],
      [/(^|\.)duckduckgo\.com$/, "duckduckgo"], [/(^|\.)ecosia\.org$/, "ecosia"], [/(^|\.)yahoo\./, "yahoo"], [/(^|\.)(facebook\.com|fb\.com)$/, "facebook"],
      [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)reddit\.com$/, "reddit"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"], [/(^|\.)tiktok\.com$/, "tiktok"],
      [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"], [/(^|\.)(x\.com|twitter\.com|t\.co)$/, "x"], [/(^|\.)discord(app)?\.com$/, "discord"],
      [/(^|\.)pinterest\./, "pinterest"], [/(^|\.)whatsapp\.(com|net)$/, "whatsapp"]
    ], bron = null, opgeslagen = null;
    try { opgeslagen = sessionStorage.getItem(K); } catch (e) {}
    try {
      var utm = new URLSearchParams(location.search).get("utm_source");
      if (utm) bron = "utm-" + utm.toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 30);
      else if (!document.referrer) bron = opgeslagen ? null : "direct";
      else {
        var h = new URL(document.referrer).hostname.replace(/^www\./, "");
        if (h !== eigen) {
          bron = h.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
          for (var i = 0; i < lijst.length; i++) if (lijst[i][0].test(h)) { bron = lijst[i][1]; break; }
        }
      }
    } catch (e) {}
    if (bron) { try { sessionStorage.setItem(K, bron); } catch (e) {} return bron; }
    return opgeslagen || "intern";
  })();
  function ktKlik(site, a, partner) {
    try {
      var doel = "";
      try {
        var u = new URL(a.href, location.href);
        // netwerk-redirects (Daisycon, Awin, TradeTracker): het echte productadres staat in een parameter
        u.searchParams.forEach(function (v) { if (/^https?:\/\//.test(v)) { try { u = new URL(v); } catch (e) {} } });
        doel = u.hostname.replace(/^www\./, "") + u.pathname;
      } catch (e) {}
      var w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      var app = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
      var body = JSON.stringify({ s: site, p: location.pathname, l: partner, t: doel, b: ktBron, d: app, k: (a.dataset && (a.dataset.pos || a.dataset.cta)) || "" });
      fetch("https://klikteller.matchteller.workers.dev/", { method: "POST", body: body, keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" } }).catch(function () {});
    } catch (err) {}
  }
  document.addEventListener('click', (e) => {
    // Knoppen naar de match buiten de uitslag (aanbieder- en blogpagina's, sticky knop): match_cta met cta_type. De uitslag op de matchpagina telt kiezen.js zelf.
    const m = e.target.closest('a[data-cta][href^="/boekhoudprogramma-kiezen/"]');
    if (m && !m.dataset.vendor && !m.closest('#uitkomst')) track('match_cta', { cta_type: m.dataset.cta });
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-tool]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos, cta_type: t.dataset.cta });
    if (t.dataset.vendor) ktKlik('bm', t, t.dataset.vendor);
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
