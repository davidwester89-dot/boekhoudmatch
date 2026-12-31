import { SITE, esc, slot, fmtDate, faqHtml, faqSchema, METHODE_LIJST } from '../layout.mjs';
import { PAKKETTEN } from '../lib/pakketten.js';
import { REDACTIE, vendorHref } from '../lib/aanbieders.js';
import { situaties } from '../lib/situaties.mjs';
import { VS_GIDSEN } from '../lib/vsgidsen.mjs';
import { CORTENA, cortenaKnop } from '../lib/factuurverwerking.mjs';
import { e2, pp, UNK, BTW_L, yn, ibL, bankL, rvL, limieten, checked, vanaf, bronLinks, N_AANB, N_PAK, ALFA, VOLGORDE, isPartner, PTAG, logo, softwareSchema, btwNoot } from '../lib/weergave.mjs';

const path = '/boekhoudprogramma-vergelijken/';
const matchMet = (a) => `/boekhoudprogramma-kiezen/?aanbieder=${a.id}`;

// Filterkenmerken per pakket (data-attributen; filteren gebeurt in /js/vergelijken.js).
const rv = (a, p) => (p.rechtsvormen ?? a.rechtsvormen);
const attrs = (a, p) => {
  const r = rv(a, p);
  return `data-v="${a.id}" data-prijs="${p.prijs}" data-prijsbank="${p.prijs + (p.bank === 'auto-extra' ? p.bankExtra : 0)}" data-rv="${r ? r.join(' ') : 'onbekend'}" data-bank="${p.bank === 'auto' || p.bank === 'auto-extra' ? 1 : 0}" data-btw="${p.btwAangifte === 'direct' ? 1 : 0}" data-uren="${p.uren === true ? 1 : 0}" data-ib="${['controle', 'inclusief', 'rapportage'].includes(p.ib) ? 1 : 0}" data-proef="${REDACTIE[a.id].proef ? 1 : 0}" data-boekhouding="${p.boekhouding === false ? 0 : 1}"`;
};

const rows = VOLGORDE.flatMap((a) => a.plannen.map((p, i) => `<tr${i === 0 ? ' class="first"' : ''} ${attrs(a, p)}>
<th scope="row"><a href="${vendorHref(a.id)}">${esc(a.naam)}</a>${isPartner(a) ? ' ' + PTAG : ''}</th>
<td>${esc(p.naam)}${p.noot ? `<br><span class="sub">${esc(p.noot)}</span>` : ''}</td>
<td class="n">${pp(p)}${p.opAanvraag || a.btwPrijzen === 'excl' ? '' : '<sup>*</sup>'}</td>
<td class="n">${p.prijsJaar != null ? e2(p.prijsJaar) : UNK}</td>
<td>${limieten(p)}</td>
<td>${BTW_L[String(p.btwAangifte)]}</td>
<td>${bankL(p, a)}</td>
<td>${yn(p.offertes)}</td>
<td>${yn(p.uren)}</td>
<td>${ibL(p)}</td>
<td>${rvL(p, a)}</td>
</tr>`)).join('\n');

const kaart = (a) => {
  const r = REDACTIE[a.id], v = vanaf(a);
  return `<article class="card vcard" id="${r.slug}" data-v="${a.id}">
<div class="vhead">${logo(a)}<div><h3><a href="${vendorHref(a.id)}">${esc(a.naam)}</a>${isPartner(a) ? ' ' + PTAG : ''}</h3><p class="vprice">vanaf <strong data-vanaf>${e2(v.prijs)}</strong> p/m${a.btwPrijzen === 'excl' ? '' : '<sup>*</sup>'} <span class="sub">(${esc(v.naam)}${v.perFactuur ? `, ${e2(v.perFactuur)} per factuur` : ''})</span></p></div></div>
<dl class="vfacts"><dt>Limiet die vaak knelt</dt><dd>${esc(r.knelt)}</dd><dt>Sterk</dt><dd>${esc(r.sterk)}</dd><dt>Zwak</dt><dd>${esc(r.zwak)}</dd><dt>Gratis proberen</dt><dd>${r.proef ? `${r.proef} dagen` : UNK}</dd></dl>
<p class="vlinks"><a href="${vendorHref(a.id)}">Alles over ${esc(r.kort)} →</a> <a href="${matchMet(a)}" rel="nofollow">Match met ${esc(r.kort)} →</a></p>
</article>`;
};

const sit = situaties();
const sitBlok = (s) => {
  if (!s.top) return '';
  const t = s.top;
  return `<div class="card sit"><span class="tag">${esc(s.titel)}</span><h3><a href="${vendorHref(t.a.id)}">${esc(t.a.naam)} ${esc(t.p.naam)}</a></h3>
<p class="vprice">${t.p.opAanvraag ? '<strong>Prijs op aanvraag</strong>' : `<strong>${e2(t.prijs)}</strong> p/m${t.prijs !== t.p.prijs ? ' (incl. bankkoppeling)' : ''}`}</p>
<p>${esc(s.regel)}${s.alt ? ` Met je eigen boekhouder: ${esc(s.alt.a.naam)} ${esc(s.alt.p.naam)} (${e2(s.alt.prijs)} p/m plus je boekhouder).` : ''}</p></div>`;
};

const goedkoopst = sit.find((s) => s.id === 'instap');
// Echte controledatums uit de data (pakketten.js: CHECKED of per aanbieder `gecontroleerd`); geen latere datum claimen dan er echt gecontroleerd is.
const CDATA = PAKKETTEN.map((a) => [checked(a), a.naam]).sort((x, y) => x[0].localeCompare(y[0]));
const C_OUD = CDATA[0][0], C_NIEUW = CDATA.at(-1)[0];
// Laatste tekstwijziging van deze pagina (FAQ 'periodiek' i.p.v. 'Elke maand', techronde 19-11, push 23-11). Sitemapdatum = de nieuwste van tekst en prijscontrole.
export const TEKST_UPDATED = '2027-01-01'; // 1-1: jaarwissel. 28-12: blok factuurverwerking (Cortena). Eerder 26-12: FAQ mkb (GSC pos 5-8). Eerder 17-12: e-Boekhouden geen partner meer (Awin stopt), FAQ zonder Awin. Eerder 15-12: FAQ noemt partnerprogramma Netto. Eerder 14-12: 14-12: taalronde (FAQ volgorde). Eerder 11-12: 11-12: link naar vs-gids e-Boekhouden vs Jortt. Eerder 8-12: 8-12: link naar nieuwe vs-gids Moneybird vs Jortt. Eerder: partners eerst + tag (Dave 2-12-2026); Tellow Compleet op aanvraag (3-12)
const C_LATER = CDATA.filter(([d]) => d > C_OUD).map(([, n]) => n);
const controleTekst = C_OUD === C_NIEUW ? `De laatste controle was op ${fmtDate(C_NIEUW)}.` : `De meeste prijzen zijn gecontroleerd op ${fmtDate(C_OUD)}. Die van ${new Intl.ListFormat('nl').format(C_LATER)} controleerden we later, het laatst op ${fmtDate(C_NIEUW)}.`;
const prijs = (a, p) => PAKKETTEN.find((x) => x.id === a).plannen.find((x) => x.id === p).prijs;
const faq = [
  ['Wat is het goedkoopste boekhoudprogramma voor zzp\'ers?', `Gratis en heel goedkope pakketten, zoals Tellow Gratis, Rompslomp Starter en Moneybird Compact, hebben strenge limieten. Voor btw-aangifte en 5 facturen en 5 uitgaven per maand is ${goedkoopst.top.a.naam} ${goedkoopst.top.p.naam} (${e2(goedkoopst.top.prijs)} p/m) het goedkoopst. Stuur je maar af en toe een factuur? Dan is onze gratis <a href="/offerte-factuur-maken/">factuurtool</a> misschien genoeg.`],
  ['Wat is het beste boekhoudprogramma voor het mkb?', `Dat hangt af van je rechtsvorm en je aantal boekingen. Met een vof of bv kijk je eerst naar aanbieders die die rechtsvorm noemen. Jortt MKB (${e2(prijs('jortt', 'mkb'))} p/m) is er voor eenmanszaak, vof en bv, zonder limiet op boekingen. Informer MKB Basis (${e2(prijs('informer', 'mkb-basis'))} p/m) heeft geen limiet op facturen en transacties. Moneybird noemt eenmanszaak, vof en bv bij al zijn pakketten.`],
  ['Waarom staat er soms “niet vermeld”?', 'De aanbieder noemt het niet op zijn site. We vullen niets zelf in. Vraag het na of probeer het in de proefperiode.'],
  ['Hoe vaak worden de prijzen gecontroleerd?', `We controleren de prijzen periodiek op de prijspagina's van de aanbieders. ${controleTekst} Is een prijswijziging al aangekondigd (zoals bij Rompslomp per 1 november 2026), dan rekenen we met de nieuwe prijs.`],
  ['Telt commissie mee in de volgorde?', 'In de overzichten wel: aanbieders met partnerlinks (via Daisycon of het partnerprogramma van Netto) staan bovenaan, met de tag Partner. Daarna volgt de rest: op deze pagina op alfabet, in het overzicht op de homepage op prijs. De situaties volgen een vaste regel op prijs en functies, en in de match telt commissie nooit mee.'],
];

const sel = (name, label, opts) => `<div class="field"><label for="f-${name}">${label}</label><select id="f-${name}" name="${name}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>`;
const chk = (name, label) => `<label class="check"><input type="checkbox" name="${name}" id="f-${name}"> <span>${label}</span></label>`;

const body = `
<h1>Boekhoudprogramma's vergelijken (2027)</h1>
<p class="lead">Boekhoudpakketten vergelijken zonder tien prijspagina's open: alle ${N_PAK} pakketten van ${N_AANB} aanbieders naast elkaar, met prijs, limieten en functies.</p>
<div class="actions"><a class="btn" href="/boekhoudprogramma-kiezen/">Liever advies op maat? Doe de match</a></div>
<section class="band methodbox" aria-labelledby="methode"><h2 id="methode">Zo vergelijken we</h2>
${METHODE_LIJST}
<p>Gecontroleerd door ons team. Alle <a href="/bronnen/">bronnen</a>.</p></section>

<h2>Per situatie</h2>
<div class="grid cards two sits">${sit.map(sitBlok).join('\n')}</div>
<p>Wil je één aanbieder beter bekijken? Zie bijvoorbeeld de <a href="/jortt/">Jortt kosten</a> per pakket. Heb je een bv, lees dan welk <a href="/boekhoudprogramma-bv/">boekhoudpakket voor een bv</a> past.</p>

<h2 id="filter">Filter de aanbieders</h2>
<form class="card filters" id="filters" novalidate>
<div class="fgrid">
${sel('rv', 'Rechtsvorm', [['', 'Alle'], ['eenmanszaak', 'Eenmanszaak'], ['vof', 'Vof (door aanbieder genoemd)'], ['bv', 'Bv (door aanbieder genoemd)']])}
${sel('budget', 'Budget per maand', [['', 'Maakt niet uit'], ['10', 'Tot € 10'], ['20', 'Tot € 20'], ['30', 'Tot € 30'], ['50', 'Tot € 50']])}
</div>
<div class="fchecks">
${chk('bank', 'Automatische bankkoppeling')}${chk('btw', 'Btw-aangifte direct indienen')}${chk('uren', 'Urenregistratie')}${chk('ib', 'Hulp bij aangifte IB')}${chk('proef', 'Gratis proefperiode')}
</div>
<p class="count" id="f-count" aria-live="polite">${N_AANB} aanbieders, ${N_PAK} pakketten.</p>
</form>

<h2 id="per-aanbieder">Per aanbieder</h2>
<p class="alert ok" id="f-sel" hidden></p>
<div class="grid cards two vcards" id="vcards">
${VOLGORDE.map(kaart).join('\n')}
</div>
<p id="f-none" hidden>Geen aanbieder voldoet aan alle filters. Zet een filter uit.</p>

<h2 id="factuurverwerking">Veel inkoopfacturen? Automatische factuurverwerking</h2>
<p>Dit is geen boekhoudprogramma, maar software die ernaast draait. Handig voor een mkb-bedrijf met een eigen financeteam, niet nodig als zzp'er.</p>
<article class="card vcard" id="cortena">
<div class="vhead"><img src="/logos/${CORTENA.logo}.webp" width="160" height="48" alt="${esc(CORTENA.naam)}" loading="lazy" decoding="async"><div><h3><a href="${CORTENA.path}">${esc(CORTENA.naam)}</a> ${PTAG}</h3><p class="vprice"><strong>Prijs op aanvraag</strong></p></div></div>
<dl class="vfacts"><dt>Wat het doet</dt><dd>Leest inkoopfacturen, zet grootboekrekening en btw-code klaar en laat ze goedkeuren.</dd><dt>Werkt met</dt><dd>${esc(CORTENA.koppelingen)}</dd><dt>Voor wie</dt><dd>Mkb, financeteams en accountantskantoren</dd></dl>
${cortenaKnop('vergelijken_factuur')}
<p class="vlinks"><a href="${CORTENA.path}">Alles over ${esc(CORTENA.naam)} →</a></p>
</article>

<h2 id="tabel">Alle pakketten in detail</h2>
<p class="scrollhint">Schuif opzij voor alle kolommen →</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="Vergelijkingstabel boekhoudprogramma's (scroll horizontaal)">
<table class="data compare">
<thead><tr><th>Aanbieder</th><th>Pakket</th><th>Prijs p/m</th><th>Bij jaar&shy;betaling</th><th>Limieten</th><th>Btw-aangifte</th><th>Bank&shy;koppeling</th><th>Offertes</th><th>Uren</th><th>Aangifte IB</th><th>Rechtsvorm</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
<p>Maandprijzen bij maandbetaling, exclusief btw. <sup>*</sup> Btw niet vermeld door de aanbieder.</p>
<p>Twee aanbieders naast elkaar: ${VS_GIDSEN.map((g) => `<a href="${g.path}">${esc(g.kort)}</a>`).join(' · ')}.</p>
${slot('vergelijken-partner', 'partnerlinks naar proefperiodes.')}

<h2>Veelgestelde vragen</h2>
${faqHtml(faq)}
<p>Liever niet zelf vergelijken? <a href="/boekhoudprogramma-kiezen/">Doe de match</a>.</p>
{{related}}
`;

export default {
  path, title: 'Boekhoudpakket zzp vergelijken 2027 | BoekhoudMatch', og: 'vergelijken', ogTitle: 'Boekhoudprogramma\'s vergelijken 2027',
  description: `Vergelijk ${N_PAK} pakketten van ${N_AANB} boekhoudprogramma's op prijs, limieten, btw-aangifte en bankkoppeling. Filter op je situatie. Met bron en datum.`,
  crumb: 'Boekhoudprogramma vergelijken', body, scripts: ['/js/vergelijken.js'], updated: [C_NIEUW, TEKST_UPDATED].sort().at(-1), stamp: { checked: PAKKETTEN.map(checked).sort()[0], updated: [C_NIEUW, TEKST_UPDATED].sort().at(-1) },
  schema: [faqSchema(faq), {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Boekhoudprogramma\'s voor zzp\'ers (partners eerst, daarna op alfabet)', dateModified: [C_NIEUW, TEKST_UPDATED].sort().at(-1),
    itemListElement: VOLGORDE.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.naam, url: SITE.domain + vendorHref(a.id).replace(/#.*/, '') })),
  }],
};
