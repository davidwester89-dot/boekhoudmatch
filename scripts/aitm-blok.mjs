#!/usr/bin/env node
// AI Tool Match-blok (keuze Dave 7-12-2026, €300k-kaart): op de vijf pagina's met de meeste GSC-vertoningen (28 dagen tot 7-12)
// staat één blok met een voorbeeld uit de praktijk en één knop naar aitoolmatch.nl. utm_source=bm laat de klikteller (site atm,
// kolom bron = utm-bm) zien hoeveel bezoekers dit oplevert; meten op 20-12. Draait na de build: node scripts/aitm-blok.mjs dist
// Plek: vóór de veelgestelde vragen, anders vóór de bronnen, anders onderaan vóór "Fout gezien?". Idempotent.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BRON = 'bm';
const T = {
 "demo": {
  "doel": "/gratis-ai-tool-proberen/",
  "kop": "Offertes en klantmails sneller met AI",
  "tekst": "Een AI-tool op maat zet je offertes, betalingsherinneringen en antwoorden op klantmails klaar, met jouw prijzen en in jouw toon. Jij controleert en verstuurt. Vaste prijs vanaf € 99 per maand, en je probeert eerst gratis een demo.",
  "knop": "Probeer gratis een demo bij AI Tool Match"
 }
};
export const AITM_PAGINAS = {
 "/": "demo",
 "/moneybird/": "demo",
 "/blog/wat-kost-een-boekhoudprogramma/": "demo",
 "/snelstart/": "demo",
 "/tellow/": "demo"
};

const slug = (pad) => pad.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'home';

export function aitmBlok(pad) {
  const t = T[AITM_PAGINAS[pad]];
  const url = `https://aitoolmatch.nl${t.doel}?utm_source=${BRON}&amp;utm_medium=zustersite&amp;utm_content=${slug(pad)}`;
  return `<aside class="aitm" aria-labelledby="aitm-kop"><h2 id="aitm-kop">${t.kop}</h2><p>${t.tekst}</p>` +
    `<a class="btn" href="${url}" target="_blank" rel="noopener" data-vendor="AI Tool Match" data-pos="aitm-blok" data-cta="aitm">${t.knop}</a></aside>\n`;
}

const CSS = '<style id="aitm-css">.aitm{margin:2rem 0;padding:1.25rem 1.4rem;border:1px solid rgba(127,127,127,.35);border-radius:12px}.aitm h2{margin-top:0}.aitm p{margin:.5rem 0 1rem}</style>';

export function plaatsBlok(html, pad) {
  if (html.includes('class="aitm"')) return html;
  const blok = aitmBlok(pad);
  let i = -1;
  const faq = html.match(/<h2[^>]*>\s*Veelgestelde vragen/);
  if (faq) {
    i = faq.index;
    const voor = html.slice(0, i).match(/<(?:section|div)\b[^>]*>\s*$/);
    if (voor) i -= voor[0].length;
  } else {
    const m = html.match(/<h2 (?:id="bronnen"|class="bronregel")/) || html.match(/<p class="report"/);
    if (m) i = m.index;
  }
  if (i < 0) throw new Error(`aitm-blok: geen plek gevonden op ${pad}`);
  html = html.slice(0, i) + blok + html.slice(i);
  return html.replace('</head>', `${CSS}</head>`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = process.argv[2] || 'dist';
  for (const pad of Object.keys(AITM_PAGINAS)) {
    const f = join(dist, pad, 'index.html');
    if (!existsSync(f)) throw new Error(`aitm-blok: ${f} bestaat niet`);
    writeFileSync(f, plaatsBlok(readFileSync(f, 'utf8'), pad));
  }
  console.log(`AI Tool Match-blok op ${Object.keys(AITM_PAGINAS).length} pagina's`);
}
