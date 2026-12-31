// Aanbiederpagina's: /<slug>/ per aanbieder. Alleen feiten uit pakketten.js en aanbieders.js (bron: site van de aanbieder).
import { existsSync } from 'node:fs';
import { AUTEUR } from '../auteurs.mjs';
import { SITE, esc, fmtDate, faqSchema, matchCta } from '../layout.mjs';
import { PAKKETTEN } from '../lib/pakketten.js';
import { REDACTIE } from '../lib/aanbieders.js';
import { VERDIEPING } from '../lib/verdieping.mjs';
import { uitgaand, ctaTekst, bronLinkHtml } from '../lib/partnerlinks.js';
import { praktijktest } from '../lib/praktijktests.js';
import { e2, checked, vanaf, bronLinks, pakketTabel, logo, softwareSchema, btwNoot, N_AANB, UNK } from '../lib/weergave.mjs';
import { vsVoor } from '../lib/vsgidsen.mjs';

// Uitgaande knop naar de aanbieder: partnerlink alleen als die is goedgekeurd, anders gewone link.
function uitCta(a, r, pos = 'aanbiederpagina') {
  const u = uitgaand(a);
  if (u.bron) return `<div class="card vendor-out">${bronLinkHtml(a.id)}</div>`;
  const c = ctaTekst(r.kort, { proef: r.proef, prijs: Math.min(...a.plannen.map((p) => p.prijs)), id: a.id });
  return `<div class="card vendor-out"><a class="btn" href="${esc(u.href)}" target="_blank" rel="${u.rel}" data-vendor="${esc(a.naam)}" data-pos="${pos}" data-cta="${c.gratis ? 'trial' : 'visit'}">${esc(c.tekst)}<span aria-hidden="true"> ↗</span><span class="sr-only"> (opent in een nieuw tabblad)</span></a></div>`;
}
// Praktijktest-sectie (alleen als er een test is). Feiten uit praktijktests.js, geen scores.
function praktijkSectie(a, r, t) {
  const m = t.metingen, am = t.aanmelden;
  const rij = (k, v) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`;
  const rijen = [
    rij('Aanmelden', esc(`${am.velden.length} verplichte velden (${am.velden.join(', ')}). Bevestigingsmail: ${am.bevestigingsmail.toLowerCase()}. Tot het dashboard: ${am.minutenTotDashboard}.`)),
    rij('KvK-nummer nodig', esc(am.kvk)),
    rij('Telefoon, betaalgegevens, ID', esc(`Telefoon: ${am.telefoon.toLowerCase()}. Betaalgegevens: ${am.betaalgegevens.toLowerCase()}. Identiteitsbewijs: ${am.id.toLowerCase()}.`)),
    rij('Eerste factuur', esc(m.eersteFactuur)),
    rij('Bon automatisch herkend', esc(m.bon)),
    rij('Bankkoppeling', esc(m.bank)),
    rij('Btw-aangifte', `${esc(m.btw)}${m.btwBron ? ` <a href="${esc(m.btwBron)}" rel="noopener" data-vendor="${esc(a.naam)}">Bron</a>` : ''}`),
    rij('App', esc(m.app)),
    rij('Support', esc(m.support)),
    rij('Proefperiode', esc(m.proef)),
  ].join('');
  const shots = t.screenshots.map((s) => `<figure class="ptest-shot"><a href="${esc(s.src)}" title="Screenshot op ware grootte"><img src="${esc(s.src)}" width="${s.width}" height="${s.height}" alt="${esc(s.alt)}" loading="lazy" decoding="async"></a><figcaption>${esc(s.bijschrift)}</figcaption></figure>`).join('');
  return `
<section id="praktijktest" class="ptest" aria-labelledby="praktijktest-kop">
<h2 id="praktijktest-kop">Praktijktest: zo werkt ${esc(r.kort)} in de praktijk</h2>
<p>Getest op <time datetime="${t.datum}">${fmtDate(t.datum)}</time> door <a href="/over/">${esc(t.door)}</a></p>
<div class="table-wrap" tabindex="0" role="region" aria-label="Meetresultaten praktijktest ${esc(r.kort)}"><table class="data ptest-facts"><tbody>${rijen}</tbody></table></div>
<div class="ptest-shots">${shots}</div>
<h3>Wat opviel</h3>
<ul>${t.waarnemingen.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
<p>${esc(t.grenzen)}</p>
</section>
`;
}
const ul = (l) => `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

// Jaartal in titel en H1 van elke aanbiederpagina: bij de jaarwissel samen ophogen.
const JAAR_TITEL_UPDATED = '2027-01-01';
export const aanbiederPages = PAKKETTEN.map((a) => {
  const r = { ...REDACTIE[a.id], ...(VERDIEPING[a.id] || {}) }, v = vanaf(a), t = praktijktest(a.id), c = checked(a), mod = [c, t && t.datum, r.bijgewerkt, JAAR_TITEL_UPDATED].filter(Boolean).sort().at(-1), path = `/${r.slug}/`;
  const prijzen = a.plannen.filter((p) => !p.opAanvraag).map((p) => p.prijs).filter((x) => x > 0);
  const pl = (id) => { const x = a.plannen.find((q) => q.id === id); if (!x) throw new Error(`Onbekend pakket ${a.id}/${id}`); return x; };
  // Placeholders met prijzen uit pakketten.js: p = per maand, pj = p/m bij jaarbetaling, pjj = 12 × pj, pmj = 12 × p (onze rekensom), verschil = pmj − pjj. Op de cent (L3).
  const c2 = (x) => Math.round(x * 100) / 100;
  // {{p:aanbieder/pakket}} = maandprijs van een andere aanbieder (21-12, alternatief op /moneybird/).
  const plX = (aid, id) => PAKKETTEN.find((q) => q.id === aid).plannen.find((q) => q.id === id);
  const vul = (x) => x
    .replace(/\{\{p:([a-z-]+)\/([a-z-]+)\}\}/g, (_, aid, id) => e2(plX(aid, id).prijs))
    .replace(/\{\{p:([a-z-]+)\}\}/g, (_, id) => (pl(id).opAanvraag ? 'prijs op aanvraag' : e2(pl(id).prijs)))
    .replace(/\{\{pj:([a-z-]+)\}\}/g, (_, id) => e2(pl(id).prijsJaar))
    .replace(/\{\{pjj:([a-z-]+)\}\}/g, (_, id) => e2(c2(12 * (pl(id).prijsJaar ?? pl(id).prijs))))
    .replace(/\{\{pmj:([a-z-]+)\}\}/g, (_, id) => e2(c2(12 * pl(id).prijs)))
    .replace(/\{\{verschil:([a-z-]+)\}\}/g, (_, id) => e2(c2(12 * pl(id).prijs - 12 * pl(id).prijsJaar)));
  const faq = (r.faq || []).map(([q, x]) => [q, vul(x)]);
  // Eén vraag: als eigen H2 (zoals Moneybird). Meer vragen: onder "Veelgestelde vragen over <aanbieder>" met H3's.
  // Moneybird (21-12, zoekvolume): eerste twee vragen ('Wat kost Moneybird per maand?', 'Is Moneybird nog gratis?') als H2 bovenaan, de rest onder 'Veelgestelde vragen'.
  const mbTop = a.id === 'moneybird' ? faq.slice(0, 2).map(([q, ans]) => `<h2>${esc(q)}</h2>\n<p>${ans}</p>`).join('\n') : '';
  const mbRest = a.id === 'moneybird' && faq.length > 2 ? `<h2>Veelgestelde vragen over ${esc(r.kort)}</h2>\n${faq.slice(2).map(([q, ans]) => `<h3>${esc(q)}</h3>\n<p>${ans}</p>`).join('\n')}` : '';
  const faqHtml = faq.length > 1
    ? `<h2>Veelgestelde vragen over ${esc(r.kort)}</h2>\n${faq.map(([q, ans]) => `<h3>${esc(q)}</h3>\n<p>${ans}</p>`).join('\n')}`
    : faq.map(([q, ans]) => `<h2>${esc(q)}</h2>\n<p>${ans}</p>`).join('\n');
  const verdieping = (r.verdieping || []).map(([kop, html]) => `<h2>${esc(kop)}</h2>\n${vul(html).replace(/€ (?=\d)/g, '€&nbsp;')}`).join('\n');
  const bronnen = [...a.bronnen, ...(r.bronnen || [])];
  // Alleen deze twee pagina's. Bedragen komen uit pakketten.js. Geen partnerlink en geen andere aanbieder.
  const naGratis = a.id === 'moneybird' ? `<p>Zoek je een pakket zonder maandprijs, kijk dan bij <a href="/gratis-boekhoudprogramma/">gratis boekhoudprogramma</a>. Je externe bank koppelen kan vanaf Groei (${e2(pl('groei').prijs)} per maand; ${btwNoot(a)}). De stappen staan bij <a href="/bankkoppeling-boekhoudprogramma/">bankkoppeling per pakket</a>.</p>` : '';
  const naTabel = a.id === 'snelstart' ? `\n<p>Elk SnelStart-pakket in deze lijst heeft een bankkoppeling. De stappen voor de Rabobank staan bij <a href="/bankkoppeling-boekhoudprogramma/">bankkoppeling per pakket</a>.</p>` : '';
  const body = `
<h1>${a.id === 'moneybird' ? 'Moneybird kosten: prijzen en pakketten (2027)' : `${esc(a.naam)}: prijzen en pakketten (2027)`}</h1>
<p class="lead">${esc(r.kort)} heeft ${a.plannen.length} pakketten${prijzen.length ? `, van ${e2(Math.min(...prijzen))} tot ${e2(Math.max(...prijzen))} per maand` : ''}.</p>
<p class="post-meta">Door ${AUTEUR} · <a href="/boekhoudprogramma-kiezen/#methode">Hoe we vergelijken</a></p>
${matchCta('top', { tekst: `Past ${r.kort} bij jou? Doe de match`, href: `/boekhoudprogramma-kiezen/?aanbieder=${a.id}`, sub: '' })}
<p><a href="/boekhoudprogramma-vergelijken/">Vergelijk met ${N_AANB - 1} andere aanbieders →</a></p>
${a.id === 'moneybird' ? `${mbTop}\n${naGratis}\n` : ''}
<h2>In het kort</h2>
<div class="vhead big">${logo(a, false)}</div>
<dl class="vfacts wide"><dt>Vanaf</dt><dd>${v.prijs === 0 ? 'gratis' : `${e2(v.prijs)} p/m`} (${esc(v.naam)}${v.perFactuur ? `, ${e2(v.perFactuur)} per factuur` : ''})</dd><dt>Limiet die vaak knelt</dt><dd>${esc(r.knelt)}</dd><dt>Sterk</dt><dd>${esc(r.sterk)}</dd><dt>Zwak</dt><dd>${esc(r.zwak)}</dd><dt>Gratis proberen</dt><dd>${r.proef ? `${r.proef} dagen` : UNK}</dd>${a.actie ? `<dt>Actie</dt><dd>${esc(a.actie)}</dd>` : ''}</dl>

${uitgaand(a).partner ? uitCta(a, r, 'aanbiederpagina_top') : ''}
<h2>Pakketten en prijzen</h2>
${pakketTabel(a)}${naTabel}
<details><summary>Goed om te weten</summary><p>${esc(a.noot)}${r.nootLink ? ` ${r.nootLink}` : ''}</p></details>
${a.id === 'moneybird' ? '' : [verdieping, faqHtml].filter(Boolean).join('\n')}
${t ? praktijkSectie(a, r, t) : ''}

<div class="grid cards two">
<div class="card"><h2 class="h3">Voor wie wel</h2>${ul(r.wel)}</div>
<div class="card"><h2 class="h3">Voor wie niet</h2>${ul(r.niet)}</div>
</div>
${mbRest}
${uitCta(a, r)}
${a.id === 'exact' ? '<p>Verwerk je in Exact Online veel inkoopfacturen met een team? Lees hoe <a href="/cortena/">automatische factuurverwerking met Cortena</a> werkt.</p>' : ''}
${r.alternatief ? `<p>${vul(r.alternatief)}</p>` : ''}
<h2 id="bronnen" class="bronregel">Bronnen</h2>
<ul class="sources">${bronnen.map((b) => `<li><a href="${b.url}" rel="noopener" data-vendor="${esc(a.naam)}">${esc(b.titel)}</a></li>`).join('')}</ul>
${vsVoor(r.slug).map((g) => `<p>Twijfel je tussen ${esc(r.kort)} en ${esc(g.ander)}? Lees <a href="${g.path}">${esc(g.kort)}</a>.</p>`).join('\n')}
<p>${vsVoor(r.slug).length ? 'Nog twijfels?' : `Twijfel je tussen ${esc(r.kort)} en een ander pakket?`} <a href="/boekhoudprogramma-kiezen/">Doe de match</a> of bekijk de <a href="/boekhoudprogramma-vergelijken/">vergelijking</a>.</p>
${matchCta('bottom', { tekst: `Twijfel je over ${r.kort}? Doe de match` })}
{{related}}`;
  const titelStandaard = `${r.kort} prijzen 2027: kosten per pakket | BoekhoudMatch`; // max. 60 tekens, anders korter
  const titel = a.id === 'moneybird' ? 'Moneybird kosten 2027: prijs per maand | BoekhoudMatch' : (r.title || titelStandaard);
  const description = a.id === 'moneybird'
    ? `Moneybird kost ${e2(pl('compact').prijs)} tot ${e2(pl('compleet').prijs)} per maand; ${btwNoot(a)}. Geen gratis pakket, wel 60 dagen proberen. Alle abonnementen naast elkaar.`
    : (r.description ? vul(r.description) : `${r.kort}: ${a.plannen.length} pakketten, ${v.prijs === 0 ? 'ook een gratis pakket' : `vanaf ${e2(v.prijs)} p/m`}. Prijs, limieten, btw-aangifte en bankkoppeling per pakket, gecontroleerd op ${fmtDate(c)}.`);
  return {
    path, title: a.id === 'moneybird' || titel.length <= 60 ? titel : `${r.kort} prijzen 2027 | BoekhoudMatch`, ogTitle: a.id === 'moneybird' ? `${a.naam}: prijzen en pakketten` : (r.title || `${a.naam}: prijzen en pakketten`), og: existsSync(`src/assets/og/vendor-${r.slug}.png`) ? `vendor-${r.slug}` : 'vergelijken',
    description,
    crumb: r.kort, parents: [['/boekhoudprogramma-vergelijken/', 'Vergelijken']], navPath: '/boekhoudprogramma-vergelijken/', updated: mod, stamp: { checked: c, updated: mod },
    body, schema: [softwareSchema(a, SITE.domain + path, mod), ...(faq.length ? [faqSchema(faq)] : [])],
  };
});
