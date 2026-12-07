// SubID per pagina (nachtrun 7-12-2026): elke Daisycon-link (ws=) en Awin-link (clickref=) zonder subID krijgt bij de
// build "bm-<slug>-<n>" (n = hoeveelste link naar dezelfde partner op die pagina), zodat het netwerkportaal laat zien
// welke pagina de klik gaf, ook zonder cookie-akkoord. Alleen de subID verandert; doel-URL, deeplink en tekst niet.
const DAISYCON = /^https:\/\/(?:glp8\.net|jf79\.net|lt45\.net|bdt9\.net|ds1\.nl)\/c\/\?/;
const AWIN = /^https:\/\/www\.awin1\.com\/cread\.php\?/;
const schoon = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugVan = (path) => schoon(path.replace(/\/$/, '').split('/').pop().replace(/\.html$/, '')) || 'home';
export const subidWaarde = (path, n) => `bm-${slugVan(path)}`.slice(0, 55).replace(/-$/, '') + `-${n}`;
/** Vult lege ws= (Daisycon) en ontbrekende clickref= (Awin) in alle <a>-tags van een pagina. */
export function subidsPerPagina(html, path) {
  const teller = new Map();
  return html.replace(/<a\s[^>]*>/g, (tag) => {
    const m = tag.match(/\shref="([^"]+)"/);
    if (!m) return tag;
    const href = m[1].replace(/&amp;/g, '&');
    let nieuw = null;
    const n = () => { const k = href; teller.set(k, (teller.get(k) || 0) + 1); return teller.get(k); };
    if (DAISYCON.test(href) && /[?&]ws=(?=&|$)/.test(href)) nieuw = href.replace(/([?&])ws=(?=&|$)/, `$1ws=${subidWaarde(path, n())}`);
    else if (AWIN.test(href) && !/[?&]clickref=/.test(href)) nieuw = href.replace(/(\?[^#]*?)(&ued=|$)/, `$1&clickref=${subidWaarde(path, n())}$2`);
    return nieuw ? tag.replace(m[0], ` href="${nieuw.replace(/&/g, '&amp;')}"`) : tag;
  });
}
/** Voor tests: subID's weer weg, zodat een href gelijk is aan de exacte trackinglink uit de partnerkaart. */
export const zonderSubid = (s) => String(s).replace(/([?&](?:amp;)?ws)=bm-[a-z0-9-]*/g, '$1=').replace(/&(?:amp;)?clickref=bm-[a-z0-9-]*/g, '');
