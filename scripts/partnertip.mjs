#!/usr/bin/env node
// Partnertip (Dave 25-12-2026, "alle sites"): gidsen, blogs en aanbiederpagina's hadden geen partnerknop, dus daar viel niets te klikken.
// Per pagina één korte tip met één knop, vlak na de eerste alinea. Prijzen komen uit pakketten.js, zodat ze nooit achterlopen.
// Geen tip waar geen partner past: Netto noemt geen rechtsvormen (dus niet bij bv, vof of vereniging) en ondersteunt geen Peppol volgens onze data.
// Meting: data-pos="partnertip" in de klikteller. Draait na de build, vóór merklogos: node scripts/partnertip.mjs dist. Idempotent.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as P from '../src/lib/pakketten.js';
import { PARTNERLINKS, NOOT_HTML } from '../src/lib/partnerlinks.js';
import { subidWaarde } from '../src/subid-per-pagina.mjs';

const AANBIEDERS = Object.values(P).find((x) => Array.isArray(x) && x.some((a) => a?.id === 'netto'));
const NAAM = { netto: 'Netto', jortt: 'Jortt', moneybird: 'Moneybird' };
const prijs = (id, plan) => {
  const p = AANBIEDERS.find((a) => a.id === id).plannen.find((x) => x.id === plan);
  if (!p || typeof p.prijs !== 'number') throw new Error(`partnertip: geen prijs voor ${id}/${plan}`);
  return `€ ${p.prijs.toFixed(2).replace('.', ',')} per maand`;
};
const N = prijs('netto', 'starter'), JZ = prijs('jortt', 'zzp'), JM = prijs('jortt', 'mkb');

const T = {
  netto: ['netto', `Netto Starter kost ${N}. Daarvoor krijg je onbeperkt facturen, een automatische bankkoppeling en de volledige btw-aangifte.`],
  nettoAlt: ['netto', `Ook andere pakketten bekijken? Netto Starter kost ${N}, met onbeperkt facturen, een automatische bankkoppeling en de volledige btw-aangifte.`],
  nettoGratis: ['netto', `Bij Netto verstuur je tot 5 facturen per maand gratis. Heb je er meer, dan kost Starter ${N} met onbeperkt facturen en een automatische bankkoppeling.`],
  nettoBtw: ['netto', `Netto vult je btw-aangifte in terwijl je werkt. Jij controleert en dient in. Starter kost ${N}, met een automatische bankkoppeling.`],
  nettoBon: ['netto', `Bij Netto stuur je bonnen in via WhatsApp of e-mail. Starter kost ${N}, met een automatische bankkoppeling.`],
  nettoIb: ['netto', `Netto schat het hele jaar door hoeveel inkomstenbelasting je moet betalen. Starter kost ${N}, met een automatische bankkoppeling.`],
  jorttIb: ['jortt', `Jortt ZZP kost ${JZ}, met een automatische bankkoppeling en een gecontroleerde btw-aangifte en jaarafsluiting. Het pakket is voor eenmanszaken.`],
  jorttMkb: ['jortt', `Jortt MKB kost ${JM}, met onbeperkt facturen, een automatische bankkoppeling en de btw-aangifte.`],
  jorttVereniging: ['jortt', `Jortt verwijst verenigingen en stichtingen naar het pakket MKB. Dat kost ${JM}, met onbeperkt facturen en een automatische bankkoppeling.`],
  jorttShop: ['jortt', `Jortt koppelt met onder meer Shopify, WooCommerce en bol. Daarvoor heb je het pakket MKB nodig: ${JM}.`],
  jorttPeppol: ['jortt', `Bij Jortt verstuur en ontvang je e-facturen via Peppol in elk pakket, ook in het gratis Starter. Daar zit geen boekhouding in.`],
  moneybird: ['moneybird', 'Je kunt Moneybird 60 dagen gratis proberen en daarna pas een pakket kiezen.'],
};

export const PARTNERTIPS = {
  '/moneybird/': 'moneybird', '/moneybird-vs-e-boekhouden/': 'moneybird', '/moneybird-vs-jortt/': 'jorttIb',
  '/moneybird-alternatief/': 'nettoAlt',
  '/snelstart/': 'nettoAlt', '/e-boekhouden/': 'nettoAlt', '/exact/': 'nettoAlt', '/tellow/': 'nettoAlt', '/rompslomp/': 'nettoAlt',
  '/moneymonk/': 'nettoAlt', '/informer/': 'nettoAlt', '/silvasoft/': 'nettoAlt', '/rompslomp-vs-tellow/': 'nettoAlt',
  '/e-boekhouden-vs-jortt/': 'jorttIb', '/jortt-vs-moneymonk/': 'jorttIb',
  '/gratis-boekhoudprogramma/': 'nettoGratis', '/goedkoopste-boekhoudprogramma/': 'nettoGratis', '/kor-boekhoudprogramma/': 'nettoGratis',
  '/boekhoudprogramma-starters/': 'nettoGratis', '/voorschotfactuur-maken/': 'nettoGratis',
  '/beste-boekhoudprogramma-zzp/': 'netto', '/bankkoppeling-boekhoudprogramma/': 'netto', '/overstappen-boekhoudprogramma/': 'netto',
  '/urenregistratie-zzp/': 'netto', '/btw-aangifte-boekhoudprogramma/': 'nettoBtw',
  '/boekhoudprogramma-eenmanszaak/': 'jorttIb', '/boekhoudprogramma-bv/': 'jorttMkb', '/boekhoudprogramma-vof/': 'jorttMkb',
  '/boekhoudprogramma-vereniging/': 'jorttVereniging',
  '/zzp-uurtarief/': 'nettoIb', '/zzp-netto-inkomen/': 'nettoIb', '/btw-berekenen/': 'nettoBtw',
  '/blog/wat-kost-een-boekhoudprogramma/': 'netto', '/blog/boekhouden-als-zzper/': 'netto', '/blog/zakelijke-rekening-zzp/': 'netto',
  '/blog/boekhoudprogramma-webshop/': 'jorttShop', '/blog/factuur-maken-zzp/': 'nettoGratis', '/blog/btw-aangifte-doen-zzp/': 'nettoBtw',
  '/blog/bewaarplicht-administratie-zzp/': 'nettoBon', '/blog/kia-2026-zzp/': 'nettoIb', '/blog/belastingplan-2027-zzp/': 'nettoIb',
  '/blog/voorlopige-aanslag-zzp/': 'nettoIb', '/blog/aangifte-inkomstenbelasting-boekhoudprogramma/': 'jorttIb',
  '/blog/boekhoudprogramma-peppol/': 'jorttPeppol', '/blog/verplichte-e-factuur-2030/': 'jorttPeppol',
};
// Rekentools: de tip komt na de uitkomst, zodat het formulier bovenaan blijft staan.
const NA_TOOL = new Set(['/zzp-uurtarief/', '/zzp-netto-inkomen/', '/btw-berekenen/']);

export function tipHtml(pad) {
  const [id, tekst] = T[PARTNERTIPS[pad]];
  const href = PARTNERLINKS[id].url.replace(/([?&])ws=(?=&|$)/, `$1ws=${subidWaarde(pad, 'tip')}`).replace(/&/g, '&amp;');
  return `<aside class="partnertip" aria-label="Partnertip"><p>${tekst}</p><a class="btn" href="${href}" target="_blank" rel="nofollow sponsored noopener" data-vendor="${id}" data-pos="partnertip">Bekijk ${NAAM[id]}</a>${NOOT_HTML}</aside>\n`;
}

const CSS = '<style id="partnertip-css">.partnertip{margin:1.25rem 0;padding:1rem 1.2rem;border:1px solid rgba(127,127,127,.35);border-radius:12px}.partnertip p{margin:0 0 .8rem}.partnertip .pnoot{margin:.6rem 0 0}@media(max-width:699px){.partnertip .btn{width:100%;text-align:center}}</style>';

/** Plek: na de eerste echte alinea (80+ tekens tekst) en na de matchknoppen die daar direct op volgen; bij rekentools na de uitkomst. */
function plek(html, pad) {
  if (NA_TOOL.has(pad)) {
    const bar = html.indexOf('<a class="mobilebar"');
    if (bar < 0) throw new Error(`partnertip: geen uitkomst gevonden op ${pad}`);
    return bar;
  }
  // Aanbiederpagina's zonder partnerprogramma: eerst "In het kort" over de aanbieder zelf, dan pas de tip.
  const pakketten = html.match(/<h2[^>]*>Pakketten en prijzen<\/h2>/);
  if (pakketten && PARTNERTIPS[pad] === 'nettoAlt') return pakketten.index;
  const start = Math.max(html.indexOf('class="stamp"', html.indexOf('<main')), html.indexOf('</h1>'));
  for (const m of html.slice(start).matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const i = start + m.index;
    if (m[1].replace(/<[^>]*>/g, '').trim().length < 80) continue;
    let eind = i + m[0].length;
    const voor = html.slice(start, i);
    for (const tag of ['blockquote', 'li', 'section']) if (voor.split(`<${tag}`).length > voor.split(`</${tag}>`).length) eind = html.indexOf(`</${tag}>`, i) + tag.length + 3;
    const act = html.slice(eind).match(/^\s*<div class="actions">[\s\S]*?<\/div>/);
    return act ? eind + act[0].length : eind;
  }
  throw new Error(`partnertip: geen alinea gevonden op ${pad}`);
}

export function plaatsTip(html, pad) {
  if (html.includes('class="partnertip"')) return html;
  const i = plek(html, pad);
  return `${html.slice(0, i)}\n${tipHtml(pad)}${html.slice(i)}`.replace('</head>', `${CSS}</head>`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = process.argv[2] || 'dist';
  for (const pad of Object.keys(PARTNERTIPS)) {
    const f = join(dist, pad, 'index.html');
    if (!existsSync(f)) throw new Error(`partnertip: ${f} bestaat niet`);
    writeFileSync(f, plaatsTip(readFileSync(f, 'utf8'), pad));
  }
  console.log(`Partnertip op ${Object.keys(PARTNERTIPS).length} pagina's`);
}
