// Gidsen, vergelijkingen en beslisartikelen: content/gids/<slug>.md -> /<slug>/.
// Prijzen in de tekst komen uit de data via {{p:aanbieder/pakket}}; blokken via een regel {{blok:naam args}}.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { AUTEUR } from '../auteurs.mjs';
import { join } from 'node:path';
import { SITE, esc, fmtDate, ORG, FOUNDER, faqFromHtml, faqSchema } from '../layout.mjs';
import { parseFrontmatter, markdown, wordCount } from '../lib/markdown.mjs';
import { PAKKETTEN, CHECKED } from '../lib/pakketten.js';
import { REDACTIE, vendorHref } from '../lib/aanbieders.js';
import { match } from '../lib/match.js';
import { situaties } from '../lib/situaties.mjs';
import { e2, pp, UNK, BTW_L, yn, ibL, bankL, rvL, limieten, checked, vanaf, N_AANB, N_PAK, VOLGORDE, isPartner, PTAG, byId, btwNoot } from '../lib/weergave.mjs';
import { VOORBEELDEN, matchUrl } from './static.mjs';
import { POST_IMG, postImg } from './blog.mjs';
import { uitgaand, ctaTekst, NOOT_HTML } from '../lib/partnerlinks.js';

const plan = (ref) => { const [v, p] = ref.split('/'); const a = byId[v]; const pl = a && a.plannen.find((x) => x.id === p); if (!pl) throw new Error(`Onbekend pakket ${ref}`); return { a, p: pl }; };
const prijsTxt = (ref) => pp(plan(ref).p);

// --- blokken ---
const rv = (a, p) => p.rechtsvormen ?? a.rechtsvormen;
const FILTERS = {
  eenmanszaak: (a, p) => p.boekhouding !== false && (!rv(a, p) || rv(a, p).includes('eenmanszaak')),
  vof: (a, p) => p.boekhouding !== false && (rv(a, p) || []).includes('vof'),
  bv: (a, p) => p.boekhouding !== false && (rv(a, p) || []).includes('bv'),
  gratis: (a, p) => p.prijs === 0,
  uren: (a, p) => p.uren === true && p.boekhouding !== false,
  btwdirect: (a, p) => p.btwAangifte === 'direct',
  bankauto: (a, p) => p.bank === 'auto' || p.bank === 'auto-extra',
};
function tabel(filter, { perAanbieder = false } = {}) {
  const f = FILTERS[filter]; if (!f) throw new Error('Onbekend filter ' + filter);
  // Overzicht: partners eerst met tag Partner + vinkje, daarna alfabet (VOLGORDE, Dave 2-12; nachtrun 12-12). Filter en prijzen blijven gelijk.
  const rang = new Map(VOLGORDE.map((a, i) => [a.id, i]));
  let l = VOLGORDE.flatMap((a) => a.plannen.filter((p) => f(a, p)).map((p) => ({ a, p })));
  if (perAanbieder) { const seen = new Set(); l = l.sort((x, y) => x.p.prijs - y.p.prijs).filter(({ a }) => !seen.has(a.id) && seen.add(a.id)).sort((x, y) => rang.get(x.a.id) - rang.get(y.a.id)); }
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Pakketten"><table class="data"><thead><tr><th>Aanbieder</th><th>Pakket</th><th>Prijs p/m</th><th>Limieten</th><th>Btw-aangifte</th><th>Bankkoppeling</th><th>Uren</th><th>Rechtsvorm</th></tr></thead><tbody>
${l.map(({ a, p }) => `<tr><th scope="row"><a href="${vendorHref(a.id)}">${esc(a.naam)}</a>${isPartner(a) ? ' ' + PTAG : ''}</th><td>${esc(p.naam)}</td><td class="n">${pp(p)}${p.opAanvraag || a.btwPrijzen === 'excl' ? '' : '<sup>*</sup>'}</td><td>${limieten(p)}</td><td>${BTW_L[String(p.btwAangifte)]}</td><td>${bankL(p, a)}</td><td>${yn(p.uren)}</td><td>${rvL(p, a)}</td></tr>`).join('')}
</tbody></table></div><p>Maandprijzen bij maandbetaling, exclusief btw. <sup>*</sup> Btw niet vermeld door de aanbieder.</p>`;
}
function sitBlokken(ids) {
  const s = situaties().filter((x) => !ids || ids.includes(x.id));
  return `<div class="grid cards two">${s.map((x) => `<div class="card sit"><span class="tag">${esc(x.titel)}</span><h3><a href="${vendorHref(x.top.a.id)}">${esc(x.top.a.naam)} ${esc(x.top.p.naam)}</a></h3><p class="vprice">${x.top.p.opAanvraag ? '<strong>Prijs op aanvraag</strong>' : `<strong>${e2(x.top.prijs)}</strong> p/m`}</p><p>${esc(x.regel)}${x.alt ? ` Met je eigen boekhouder: ${esc(x.alt.a.naam)} ${esc(x.alt.p.naam)} (${e2(x.alt.prijs)} p/m plus je boekhouder).` : ''}</p></div>`).join('')}</div>`;
}
function voorbeelden(ids) {
  return `<div class="grid cards">${VOORBEELDEN.filter((v) => !ids || ids.includes(v.id)).map((v) => { const top = match(PAKKETTEN, v.a).filter((r) => r.past).slice(0, 3); return `<article class="card example"><h3>${esc(v.titel)}</h3><p class="sub">${esc(v.wie)}</p><ol class="top">${top.map((r) => `<li><strong>${esc(r.naam)} ${esc(r.planNaam)}</strong> <span class="price">${e2(r.prijs)} p/m${r.toeslagen?.length ? ` <small>(incl. ${esc(r.toeslagen.join(', '))})</small>` : ''}</span></li>`).join('')}</ol><a href="${esc(matchUrl(v.a))}" rel="nofollow">Bekijk deze match →</a></article>`; }).join('')}</div>`;
}
// Rechtsvormen per aanbieder: op aanbiederniveau, of per pakket als de aanbieder het per pakket noemt.
function rvAll(a) {
  if (a.rechtsvormen) return esc(a.rechtsvormen.join(', '));
  const per = a.plannen.filter((p) => p.boekhouding !== false && p.rechtsvormen);
  if (!per.length) return UNK;
  return per.map((p) => `${esc(p.naam)}: ${esc(p.rechtsvormen.join(', '))}`).join('<br>');
}
function vs(x, y) {
  const A = byId[x], B = byId[y];
  const rij = (label, fa, fb) => `<tr><th scope="row">${label}</th><td>${fa}</td><td>${fb}</td></tr>`;
  const r = (a) => REDACTIE[a.id];
  const pl = (a) => a.plannen.map((p) => `${esc(p.naam)}: ${pp(p)}`).join('<br>');
  const tabelHtml = `<div class="table-wrap"><table class="data vs"><thead><tr><th></th><th><a href="${vendorHref(A.id)}">${esc(A.naam)}</a></th><th><a href="${vendorHref(B.id)}">${esc(B.naam)}</a></th></tr></thead><tbody>
${rij('Pakketten (p/m)', pl(A), pl(B))}
${rij('Prijzen', btwNoot(A), btwNoot(B))}
${rij('Limiet die vaak knelt', esc(r(A).knelt), esc(r(B).knelt))}
${rij('Sterk', esc(r(A).sterk), esc(r(B).sterk))}
${rij('Zwak', esc(r(A).zwak), esc(r(B).zwak))}
${rij('Rechtsvorm', rvAll(A), rvAll(B))}
${rij('Gratis proberen', r(A).proef ? `${r(A).proef} dagen` : UNK, r(B).proef ? `${r(B).proef} dagen` : UNK)}
${rij('Actie', esc(A.actie || '–'), esc(B.actie || '–'))}
</tbody></table></div>`;
  const uit = VOORBEELDEN.map((v) => {
    const res = match([A, B], v.a);
    const cel = (a) => { const q = res.find((z) => z.aanbieder === a.id); return q.past ? `${esc(q.planNaam)}, ${q.opAanvraag ? 'prijs op aanvraag' : e2(q.prijs)}${q.binnenBudget || q.opAanvraag ? '' : ' (boven budget)'}` : `past niet: ${esc((q.nee[0] || '').replace(/\.$/, ''))}`; };
    const eerste = res[0].past ? res[0].naam : 'geen van beide';
    return `<tr><th scope="row">${esc(v.titel)}</th><td>${cel(A)}</td><td>${cel(B)}</td><td>${esc(eerste)}</td></tr>`;
  }).join('');
  return `${tabelHtml}<h2>Wat de match kiest in drie situaties</h2><div class="table-wrap"><table class="data"><thead><tr><th>Situatie</th><th>${esc(A.naam)}</th><th>${esc(B.naam)}</th><th>Hoger in de match</th></tr></thead><tbody>${uit}</tbody></table></div><p>Uitkomst van de match met alleen deze twee aanbieders, voor de drie <a href="/">voorbeelden</a>.</p>`;
}
// Optionele foto (frontmatter image + image_alt), zelfde maten als blogfiguren: src/assets/img/blog/<image>-1200/-900/-600.webp. Onder het directe antwoord, zonder bijschrift.
const gidsFig = (name, alt) => `<figure class="post-img"><img src="${postImg(name)}" srcset="${postImg(name, POST_IMG.small)} ${POST_IMG.small}w, ${existsSync(`src/assets${postImg(name, 900)}`) ? `${postImg(name, 900)} 900w, ` : ''}${postImg(name)} ${POST_IMG.w}w" sizes="(min-width: 760px) 720px, calc(100vw - 40px)" width="${POST_IMG.w}" height="${POST_IMG.h}" alt="${esc(alt)}" decoding="async"></figure>`;
const metFoto = (html, meta) => (meta.image ? html.replace('</p>', `</p>\n${gidsFig(meta.image, meta.image_alt || '')}`) : html);
const cta = (q) => `<div class="actions"><a class="btn" href="/boekhoudprogramma-kiezen/${q ? `?${q}` : ''}"${q ? ' rel="nofollow"' : ''}>Doe de match</a><a class="btn ghost" href="/boekhoudprogramma-vergelijken/">Vergelijk alle ${N_PAK} pakketten</a></div>`;

// Partnerknop naar de productpagina van een aanbieder ({{blok:knop netto}}). Alleen bij een goedgekeurde partnerlink; anders niets (geen onbetaalde CTA).
function knop(id) {
  const a = byId[id], r = REDACTIE[id], u = uitgaand(a);
  if (!u.partner) return '';
  const c = ctaTekst(r.kort, { proef: r.proef, prijs: Math.min(...a.plannen.map((p) => p.prijs)), id });
  return `<div class="card vendor-out"><a class="btn" href="${esc(u.href)}" target="_blank" rel="${u.rel}" data-vendor="${esc(a.naam)}" data-pos="gids_knop" data-cta="${c.gratis ? 'trial' : 'visit'}">${esc(c.tekst)}<span aria-hidden="true"> ↗</span><span class="sr-only"> (opent in een nieuw tabblad)</span></a></div>${NOOT_HTML}`;
}

function blok(line) {
  const [naam, ...args] = line.trim().split(/\s+/);
  if (naam === 'tabel') return tabel(args[0], { perAanbieder: args.includes('per-aanbieder') });
  if (naam === 'situaties') return sitBlokken(args.length ? args : null);
  if (naam === 'voorbeelden') return voorbeelden(args.length ? args : null);
  if (naam === 'vs') return vs(args[0], args[1]);
  if (naam === 'cta') return cta(args[0]);
  if (naam === 'knop') return knop(args[0]);
  throw new Error('Onbekend blok ' + naam);
}

function render(md) {
  md = md.replace(/\{\{p:([a-z-]+\/[a-z-]+)\}\}/g, (_, ref) => prijsTxt(ref))
    .replace(/\{\{n:aanbieders\}\}/g, String(N_AANB)).replace(/\{\{n:pakketten\}\}/g, String(N_PAK))
    .replace(/\{\{datum\}\}/g, fmtDate(CHECKED))
    .replace(/\{\{vanaf:([a-z]+)\}\}/g, (_, v) => e2(vanaf(byId[v]).prijs))
    .replace(/\{\{link:([a-z]+)\}\}/g, (_, v) => `[${byId[v].naam}](${vendorHref(v)})`);
  return md.split(/^\{\{blok:(.*)\}\}$/m).map((part, i) => (i % 2 ? blok(part) : markdown(part))).join('\n');
}

export function gidsPages() {
  if (!existsSync('content/gids')) return [];
  return readdirSync('content/gids').filter((f) => f.endsWith('.md')).sort().map((f) => {
    const src = readFileSync(join('content/gids', f), 'utf8');
    const { meta, body } = parseFrontmatter(src);
    for (const k of ['title', 'seo_title', 'description', 'updated', 'crumb']) if (!meta[k]) throw new Error(`${f}: ${k} ontbreekt`);
    const slug = f.replace(/\.md$/, ''), path = `/${slug}/`;
    const sources = (meta.sources || []).map((s) => { const [t, u] = s.split(/\s+\|\s+/); return { title: t, url: u }; });
    const vendors = String(meta.vendors || '').split(',').map((s) => s.trim()).filter(Boolean).map((v) => byId[v]);
    const words = wordCount(body.replace(/^\{\{blok:.*\}\}$/gm, ''));
    const html = render(body);
    const ogKey = existsSync(`src/assets/og/gids-${slug}.png`) ? `gids-${slug}` : 'vergelijken';
    const pageBody = `
<article class="article gids">
<h1>${esc(meta.title)}</h1>
<p class="post-meta">Door ${AUTEUR}</p>
${meta.update ? `<p class="alert ok"><strong>Update ${fmtDate(meta.updated)}:</strong> ${esc(meta.update)}</p>` : ''}
${metFoto(html, meta)}
<aside class="cta"><h2>Verder kiezen</h2><ul><li><a href="/boekhoudprogramma-kiezen/">Doe de match (8 vragen) →</a></li><li><a href="/boekhoudprogramma-vergelijken/">Vergelijk alle ${N_PAK} pakketten →</a></li>${(meta.related || []).map((r) => { const [t, u] = r.split(/\s+\|\s+/); return `<li><a href="${u}">${esc(t)} →</a></li>`; }).join('')}</ul></aside>
<h2 class="bronregel">Bronnen</h2>
<ul class="sources">${[...sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`), ...vendors.flatMap((a) => a.bronnen.slice(0, 1).map((b) => `<li><a href="${b.url}" rel="noopener" data-vendor="${esc(a.naam)}">${esc(b.titel)}</a></li>`))].join('')}<li><a href="/bronnen/">Alle prijsbronnen</a></li></ul>
</article>
{{related}}`;
    return {
      path, title: meta.seo_title, ogTitle: meta.title, description: meta.description, crumb: meta.crumb, og: ogKey, updated: meta.updated, words, stamp: { checked: meta.checked || (vendors.length ? vendors.map(checked).sort()[0] : null), updated: meta.updated }, kind: meta.kind || 'gids',
      body: pageBody,
      schema: [{ '@context': 'https://schema.org', '@type': 'Article', headline: meta.title, description: meta.description, datePublished: meta.published || meta.updated, dateModified: meta.updated, inLanguage: 'nl-NL', wordCount: words, image: `${SITE.domain}/og/${ogKey}.png`,
        author: { '@type': 'Person', name: AUTEUR }, publisher: ORG, mainEntityOfPage: { '@type': 'WebPage', '@id': SITE.domain + path }, citation: sources.map((s) => s.url) }].concat(faqFromHtml(html).length ? [faqSchema(faqFromHtml(html))] : []),
    };
  });
}

// Overzichtspagina /gidsen/ met alle gidsen, in drie groepen.
const GROEP = (slug) => (/-vs-/.test(slug) ? 'Twee aanbieders naast elkaar' : /^(beste-|gratis-|boekhoudprogramma-(eenmanszaak|vof|bv|starters|vereniging))/.test(slug) ? 'Kiezen voor jouw situatie' : 'Uitleg bij het kiezen');
export function gidsHub(gidsen) {
  const groepen = ['Kiezen voor jouw situatie', 'Twee aanbieders naast elkaar', 'Uitleg bij het kiezen'];
  const lijst = (g) => gidsen.filter((p) => GROEP(p.path.slice(1, -1)) === g).map((p) => `<li><a href="${p.path}"><strong>${esc(p.ogTitle)}</strong></a></li>`).join('');
  // Hubdatum is de eigen laatste bodywijziging, niet de nieuwste kind-updated (Jortt v2: niet optillen met 12-11-gidsen).
  // 2-12: nieuwe gids /boekhoudprogramma-vereniging/ in de lijst = eigen bodywijziging.
  // 8-12: nieuwe gids /moneybird-vs-jortt/ in de lijst = eigen bodywijziging.
  // 11-12: nieuwe gids /e-boekhouden-vs-jortt/ in de lijst.
  const GIDSEN_HUB_UPDATED = '2026-12-11';
  const laatste = GIDSEN_HUB_UPDATED;
  return {
    path: '/gidsen/', title: 'Gidsen over boekhoudprogramma\'s voor zzp | BoekhoudMatch', description: `Gidsen bij het kiezen van een boekhoudprogramma: per rechtsvorm, gratis, starters, btw, bank, KOR en uren. Prijzen gecontroleerd op ${fmtDate(CHECKED)}.`, crumb: 'Gidsen', og: 'vergelijken', updated: laatste, stamp: { updated: laatste },
    body: `<section class="article"><h1>Gidsen: boekhoudprogramma kiezen</h1>
<p class="lead">Korte gidsen om het juiste boekhoudprogramma te kiezen.</p>
${groepen.map((g) => `<h2>${g}</h2><ul class="gidslijst">${lijst(g)}</ul>`).join('\n')}
<aside class="cta"><h2>Liever meteen kiezen?</h2><ul><li><a href="/boekhoudprogramma-kiezen/">Doe de match →</a></li><li><a href="/boekhoudprogramma-vergelijken/">Vergelijk alle ${N_PAK} pakketten →</a></li></ul></aside>
</section>`,
    schema: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Gidsen: boekhoudprogramma kiezen', url: SITE.domain + '/gidsen/', dateModified: laatste, inLanguage: 'nl-NL', hasPart: gidsen.map((p) => ({ '@type': 'Article', headline: p.ogTitle, url: SITE.domain + p.path })) }],
  };
}
