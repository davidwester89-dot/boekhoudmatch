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
  // Cookieloze bezoekteller (25-12): één telling per paginaweergave (site, pagina, soort bron, apparaattype). Geen cookies, geen IP, geen ID.
  // Eigen bezoeken (?intern=1) en geautomatiseerde browsers tellen niet mee.
  (function ktBezoek() {
    try {
      if (localStorage.getItem("bm_intern") === "1" || navigator.webdriver) return;
      var w = window.innerWidth || 1200, grof = window.matchMedia && matchMedia("(pointer: coarse)").matches;
      var app = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
      var body = JSON.stringify({ s: "bm", p: location.pathname, b: ktBron, d: app });
      fetch("https://klikteller.matchteller.workers.dev/bezoek", { method: "POST", body: body, keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" } }).catch(function () {});
    } catch (err) {}
  })();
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

// Exit-intent (Matchcheck, 9-12-2026): wie de pagina wil verlaten, ziet nog één keer de belangrijkste partnerknop of offertestap van deze pagina.
// Cookieloos: alleen sessionStorage "kt_exit" (max. 1x per tabblad-sessie). Desktop: muis naar de bovenrand. Mobiel: snel terugscrollen.
// De knop is een kopie van de eerste partner-/offerteknop op de pagina met data-pos="exit"; de bestaande klikteller (ktKlik) telt hem zo mee.
(function () {
  try {
    var K = "kt_exit", d = document, w = window;
    var ss = null; try { ss = w.sessionStorage; } catch (e) {}
    if (!ss || ss.getItem(K) || !d.querySelector) return;
    if (/\/(offerte|contact|privacy|disclaimer|bedankt|over|over-ons|over-matchcheck|404)(\/|\.html|$)/.test(location.pathname)) return;
    var en = /^en/i.test(d.documentElement.lang || "");
    var start = Date.now(), toon;

    function kandidaat() {
      var root = d.querySelector("main") || d.body, lijst = root.querySelectorAll('a[data-vendor], a[data-lead], a[rel~="sponsored"]');
      var reserve = null;
      for (var i = 0; i < lijst.length; i++) {
        var a = lijst[i];
        if (a.closest("nav, header, footer, #consent, .kt-exit, .src-h, .sources, details:not([open])")) continue;
        if ((a.textContent || "").replace(/\s+/g, " ").trim().length < 4) continue;
        if (!a.offsetParent && a.getClientRects().length === 0) continue;
        var bgc = w.getComputedStyle(a).backgroundColor;
        if (bgc && bgc !== "transparent" && !/rgba\(.*,\s*0\)$/.test(bgc)) return a; // knop met eigen kleur gaat voor
        if (!reserve) reserve = a;
      }
      return reserve;
    }
    function bannerOpen() {
      var c = d.getElementById("consent");
      var g = d.getElementById("cookie-banner");
      return (c && !c.hidden) || (g && !g.hidden && g.getClientRects().length > 0) || d.documentElement.classList.contains("gf-consent-needed");
    }
    function sluit(el) {
      el.classList.remove("kt-exit--in");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 250);
    }
    toon = function () {
      if (ss.getItem(K) || bannerOpen()) return;
      var a = kandidaat();
      if (!a) return;
      ss.setItem(K, "1");
      var st = w.getComputedStyle(a), bg = st.backgroundColor, kl = st.color;
      if (!bg || bg === "transparent" || /rgba\(.*,\s*0\)$/.test(bg)) { bg = kl; kl = "#fff"; }
      var css = d.createElement("style");
      css.textContent = ".kt-exit{position:fixed;right:20px;bottom:20px;z-index:2147483000;max-width:360px;width:calc(100% - 40px);box-sizing:border-box;background:#fff;color:#1a1a1a;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.22);border:1px solid rgba(128,128,128,.28);padding:18px 18px 16px;font:inherit;transform:translateY(24px);opacity:0;transition:transform .25s ease,opacity .25s ease}" +
        ".kt-exit--in{transform:none;opacity:1}.kt-exit__kop{margin:0 28px 12px 0;font-weight:700;font-size:1.05rem;line-height:1.3}" +
        ".kt-exit__x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:0;background:none;color:#555;font-size:22px;line-height:1;cursor:pointer;border-radius:50%}.kt-exit__x:hover{background:#f0f0f0}" +
        ".kt-exit a.kt-exit__knop{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;padding:12px 16px;border-radius:10px;font-weight:700;text-decoration:none;text-align:center;line-height:1.25}" +
        ".kt-exit a.kt-exit__knop img{width:20px;height:20px;object-fit:contain;flex:none;margin:0}" +
        "@media (max-width:640px){.kt-exit{right:10px;left:10px;bottom:10px;width:auto;max-width:none}}" +
        "@media (prefers-reduced-motion:reduce){.kt-exit{transition:none}}";
      d.head.appendChild(css);
      var box = d.createElement("div");
      box.className = "kt-exit";
      var bs = w.getComputedStyle(d.body), bb = bs.backgroundColor;
      if (bb && bb !== "transparent" && !/rgba\(.*,\s*0\)$/.test(bb)) { box.style.background = bb; box.style.color = bs.color; }
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-label", en ? "Before you go" : "Voordat je gaat");
      var kop = d.createElement("p");
      kop.className = "kt-exit__kop";
      kop.textContent = en ? "Before you go" : "Voordat je gaat";
      var x = d.createElement("button");
      x.type = "button"; x.className = "kt-exit__x"; x.setAttribute("aria-label", en ? "Close" : "Sluiten"); x.textContent = "×";
      var k = a.cloneNode(true);
      k.removeAttribute("id"); k.removeAttribute("data-ecta-pos");
      k.className = "kt-exit__knop";
      k.setAttribute("data-pos", "exit");
      k.style.background = bg; k.style.color = kl; if (parseFloat(st.borderRadius) > 0) k.style.borderRadius = st.borderRadius;
      box.appendChild(x); box.appendChild(kop); box.appendChild(k);
      d.body.appendChild(box);
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("kt-exit--in"); }); });
      x.addEventListener("click", function () { sluit(box); });
      k.addEventListener("click", function () { setTimeout(function () { sluit(box); }, 50); });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") sluit(box); });
    };

    // Wie al op een partner- of offerteknop klikte, krijgt niets meer te zien.
    d.addEventListener("click", function (e) {
      var t = e.target && e.target.closest && e.target.closest('a[data-vendor], a[data-lead], a[rel~="sponsored"]');
      if (t) { try { ss.setItem(K, "1"); } catch (err) {} }
    }, true);

    var fijn = w.matchMedia && w.matchMedia("(pointer: fine)").matches;
    if (fijn) {
      d.addEventListener("mouseout", function (e) {
        if (e.relatedTarget || e.clientY > 8 || Date.now() - start < 6000) return;
        toon();
      });
    } else {
      var maxY = 0, vorigY = w.scrollY || 0, vorigT = Date.now();
      w.addEventListener("scroll", function () {
        var y = w.scrollY || 0, t = Date.now(), vh = w.innerHeight || 700;
        if (y > maxY) maxY = y;
        var dt = t - vorigT;
        if (dt > 0 && dt < 400 && vorigY - y > 0.25 * vh && maxY > 1.5 * vh && y > 300 && t - start > 10000) toon();
        if (dt >= 300) { vorigY = y; vorigT = t; }
      }, { passive: true });
    }
  } catch (err) {}
})();
