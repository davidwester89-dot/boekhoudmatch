// Anonieme klikteller voor partnerlinks (gedeeld door alle Matchcheck-sites, zelfde bestand in elke repo).
// - Werkt zonder toestemming: er wordt niets op het apparaat opgeslagen of uitgelezen (geen cookies, geen localStorage).
// - Verstuurt alleen: site-code, pad van de pagina (zonder querystring of hash) en de naam van de link. Geen ID's, geen invoer.
// - De teller (eigen script op eigen hosting) bewaart alleen tellingen per dag, site, pagina en link; geen IP-adressen.
export const COUNTER_URL = 'https://www.goodfellassimracing.nl/teller/';

const clean = (v, max) => String(v == null ? '' : v).replace(/[^\w\-./]/g, '').slice(0, max);

/** Bouw de payload: alleen korte, schone tekst. Pad zonder query of hash. */
export function clickPayload({ site, page, link }) {
  const p = String(page || '/').split(/[?#]/)[0];
  return JSON.stringify({ s: clean(site, 12), p: clean(p, 160) || '/', l: clean(link, 60) || 'onbekend' });
}

/** Stuur één tel: fetch met keepalive, zonder cookies (credentials: omit) en zonder preflight (text/plain). */
export function countClick(data, url = COUNTER_URL) {
  if (!url) return false;
  const body = clickPayload(data);
  try {
    if (typeof fetch === 'function') {
      fetch(url, { method: 'POST', body, keepalive: true, credentials: 'omit', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
      return true;
    }
  } catch { /* teller is nooit belangrijk genoeg om een klik te breken */ }
  return false;
}
