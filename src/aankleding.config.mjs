// Welk beeld hoort bij welke pagina (zie aankleding.mjs). De eerste regel die past, telt. Beelden: src/assets/img/kop/<naam>.webp en <naam>-k.webp.
// Nieuwe pagina's en blogs krijgen vanzelf een beeld via de woorden in het adres; wil je iets anders, zet dan een regel bovenaan.
const PAKKET = /^\/(moneybird|moneymonk|jortt|e-boekhouden|exact|informer|netto|rompslomp|silvasoft|snelstart|tellow)\/$/;
import { existsSync } from 'node:fs';
// A vs B: de logo's van de twee pakketten naast elkaar (src/assets/logos/<naam>.webp); ontbreekt een logo, dan telt de volgende regel.
const paar = (pad) => pad.split('/').filter(Boolean).at(-1).split('-vs-').map((m) => `logo-${m}`).join('+');
export const REGELS = [
  [/^\/$/, null], [/^\/cortena\/$/, 'factuur'],
  [/^\/blog\/$/, 'blog'], [/^\/(gidsen|bronnen)\/$/, 'gidsen'], [/^\/contact\//, 'contact'], [/^\/(privacy|disclaimer|voorwaarden)\//, 'privacy'],
  [/^\/over\//, 'pakket'], [/boekhoudprogramma-kiezen/, 'pakket'], [/boekhoudprogramma-vergelijken/, 'vergelijken'], [/-vs-/, paar], [/-vs-|alternatief/, 'versus'],
  [/salderen|belastingplan|schijnzelf/, 'jaar2027'], [/bankkoppeling|zakelijke-rekening/, 'bank'], [/peppol|e-factuur/, 'peppol'], [/webshop/, 'webshop'],
  [/bewaarplicht/, 'ordners'], [/kilometer/, 'rekenen'], [/btw|kor-/, 'btw'], [/voorschotfactuur|factuur/, 'factuur'], [/uren|uurtarief/, 'uren'], [/overstap/, 'overstap'],
  [/inkomen|inkomstenbelasting|voorlopige|kia/, 'inkomen'], [/kost|gratis|prijs/, 'kosten'], [/terugverdien/, 'rekenen'],
  [/boekhouden-als|wat-is-boekhouden|waarom/, 'ordners'], [/vereniging|vof|-bv/, 'ordners'], [/beste/, 'vergelijken'], [PAKKET, 'pakket'], [/^\//, 'pakket'],
];
// Groot beeld halverwege een lang artikel (vóór het derde kopje).
export const MIDDEN = [
  [/^\/cortena\/$/, null],
  [/^\/(gidsen|bronnen|contact|privacy|disclaimer|over|blog\/$|boekhoudprogramma-(kiezen|vergelijken))/, null], [PAKKET, null],
  [/-vs-|alternatief|beste/, 'kosten'], [/bank|zakelijke-rekening/, 'factuur'], [/btw|kor-/, 'rekenen'], [/factuur/, 'bank'], [/peppol/, 'factuur'], [/webshop/, 'btw'],
  [/uren|uurtarief|inkomen|inkomstenbelasting|voorlopige|kia/, 'rekenen'], [/kost|gratis/, 'pakket'], [/overstap|vereniging|vof|-bv|eenmanszaak|starters/, 'bank'], [/^\//, 'factuur'],
];
export const SLOT = {
  overslaan: /^\/(privacy|disclaimer|bronnen)\//,
  beeld: (pad) => (/boekhoudprogramma-kiezen/.test(pad) || PAKKET.test(pad) ? 'vergelijken' : /^\/over/.test(pad) ? 'factuur' : 'pakket'),
  blok: (pad, base) => (/boekhoudprogramma-kiezen/.test(pad) || PAKKET.test(pad)
    ? { kop: 'Liever alles naast elkaar?', zin: 'Bekijk alle pakketten op prijs, facturen, btw-aangifte en bankkoppeling.', knop: `<a class="btn" href="${base}/boekhoudprogramma-vergelijken/">Pakketten vergelijken</a>` }
    : { kop: 'Welk boekhoudprogramma past bij jou?', zin: 'Acht korte vragen, gratis en zonder account. Je ziet meteen welk pakket past en wat het kost.', knop: `<a class="btn" href="${base}/boekhoudprogramma-kiezen/" data-cta="slot_match">Doe de match</a>` }),
};
export const KAART_OVERSLAAN = /^$/; // pagina's waar kaarten geen beeld krijgen
// Gidsenoverzicht: een klein beeld voor elke gids in de lijst; bij A vs B de twee iconen uit scripts/merken (het hele logo is daar te klein). build.mjs kopieert ICONEN.
export const ICONEN = new Set();
const iconen = (naam) => {
  const f = naam.split('+').map((n) => `${n.slice(5).replace(/-/g, '')}.png`);
  if (!naam.includes('+') || !f.every((x) => existsSync(`scripts/merken/${x}`))) return '';
  return `<span class="duo n2">${f.map((x) => { ICONEN.add(x); return `<span class="logob"><img src="/img/merken/${x}" width="64" height="64" alt="" loading="lazy" decoding="async"></span>`; }).join('')}</span>`;
};
export const EIGEN = {
  na: (html, pad, beeld, beeldVoor) => (pad !== '/gidsen/' ? html : html.replace(/<li><a href="(\/[^"]+)">(?=<strong>)/g, (t, h) => { const n = beeldVoor(h); return n ? `${t}<!--a--><span class="lijstb">${iconen(n) || beeld(n, { klein: true })}</span><!--/a-->` : t; })),
};
