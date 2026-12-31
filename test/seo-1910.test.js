import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { aanbiederPages } from '../src/pages/aanbieder.mjs';
import { gidsPages, gidsHub } from '../src/pages/gids.mjs';
import { postPage } from '../src/pages/blog.mjs';
import uurtarief from '../src/pages/uurtarief.mjs';
import vergelijken, { TEKST_UPDATED } from '../src/pages/vergelijken.mjs';
import kiezen from '../src/pages/kiezen.mjs';
import { home } from '../src/pages/static.mjs';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { checked } from '../src/lib/weergave.mjs';
import { revisieDatum } from './nuchter-datums-helper.mjs';

test('Moneybird: H2 "Is Moneybird nog gratis?" met FAQPage-schema en prijzen uit de data', () => {
  const p = aanbiederPages.find((x) => x.path === '/moneybird/');
  assert.match(p.body, /<h2>Is Moneybird nog gratis\?<\/h2>\s*<p>Nee, Moneybird heeft geen gratis pakket\. Het kleinste pakket is Compact: € 4,00 per maand, of € 3,00/);
  const faq = p.schema.find((s) => s['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity[1].name, 'Is Moneybird nog gratis?'); // 21-12: 'Wat kost Moneybird per maand?' staat eerst
  assert.equal(faq.mainEntity[0].name, 'Wat kost Moneybird per maand?');
  assert.equal(faq.mainEntity.length, 5);
  assert.doesNotMatch(JSON.stringify(faq), /\{\{|<[a-z]/);
  assert.doesNotMatch(faq.mainEntity[1].acceptedAnswer.text, /\{\{|<[a-z]/);
});

test('Match-knop boven en onder op elke aanbiederpagina en blogpost (data-cta match_top/match_bottom)', () => {
  for (const p of aanbiederPages) {
    assert.match(p.body, /href="\/boekhoudprogramma-kiezen\/\?aanbieder=[a-z]+" rel="nofollow" data-cta="match_top"/, p.path);
    assert.match(p.body, /data-cta="match_bottom"/, p.path);
  }
  const post = postPage({ slug: 'x', path: '/blog/x/', title: 'X', seoTitle: 'X', description: 'd', date: '2026-10-19', updated: '2026-10-19', checked: '2026-10-19', html: '<p>tekst</p>', words: 100, tools: [], sources: [] }, [], 'blog');
  assert.match(post.body, /data-cta="match_top"[\s\S]*<p>tekst<\/p>[\s\S]*data-cta="match_bottom"/);
});

test('Uurtarief: title <= 60 met tarief en uurloon; FAQ minimumuurloon 2027 (Rijksoverheid) en tarief bepalen', () => {
  assert.ok(uurtarief.title.length <= 60);
  assert.match(uurtarief.title, /tarief en uurloon/);
  const names = uurtarief.schema.find((s) => s['@type'] === 'FAQPage').mainEntity.map((q) => q.name);
  assert.ok(names.includes('Wat is het minimumuurloon in 2027?') && names.includes('Hoe bepaal je je zzp-tarief?'));
  assert.match(uurtarief.body, /€ 15,29 bruto per uur vanaf 1 januari 2027/);
});

test('Interne links: Jortt kosten en boekhoudpakket voor een bv precies één keer op home en vergelijken', () => {
  for (const b of [home.body, vergelijken.body]) {
    assert.equal((b.match(/<a href="\/jortt\/">Jortt kosten<\/a>/g) || []).length, 1);
    assert.equal((b.match(/<a href="\/boekhoudprogramma-bv\/">boekhoudpakket voor een bv<\/a>/g) || []).length, 1);
  }
});

test('Vergelijken: controledatum = echte laatste controle uit de data, ook in FAQ-schema en sitemapdatum', () => {
  const nieuwst = PAKKETTEN.map(checked).sort().at(-1);
  assert.equal(vergelijken.updated, [nieuwst, TEKST_UPDATED].sort().at(-1));
  const faq = vergelijken.schema.find((s) => s['@type'] === 'FAQPage');
  const a = faq.mainEntity.find((q) => q.name === 'Hoe vaak worden de prijzen gecontroleerd?').acceptedAnswer.text;
  assert.doesNotMatch(a, /laatste controle was op 10 oktober 2026/);
  assert.match(a, /Netto en MoneyMonk controleerden we later, het laatst op 30 december 2026/); // 30-12-2026: MoneyMonk; 11-12: Netto (eerder 11 oktober: Informer en Exact)
});

test('SEO 7-11: Moneybird zegt geen gratis pakket; SnelStart linkt naar de bankgids; controle en Jortt blijven', () => {
  const mb = aanbiederPages.find((x) => x.path === '/moneybird/');
  assert.equal(mb.title, 'Moneybird kosten 2026: prijs per maand | BoekhoudMatch'); // 21-12 zoekvolume: 'moneybird kosten' vooraan
  assert.ok(mb.title.length <= 60 && mb.description.length >= 70 && mb.description.length <= 155);
  assert.match(mb.description, /Geen gratis pakket/);
  assert.doesNotMatch(mb.title + mb.description, /niet meer gratis/);
  assert.match(mb.description, /Moneybird kost € 4,00 tot € 49,00 per maand; btw niet vermeld/);
  assert.doesNotMatch(mb.description, /excl\. btw|incl\. btw/);
  assert.equal(mb.updated, '2026-12-22'); // taalronde 22-12; 21-12 SEO op zoekvolume (H1, FAQ). Eerder 11-12 link naar vs-gids Netto vs Moneybird
  assert.equal(mb.schema.find((s) => s['@type'] === 'Service').mainEntityOfPage.dateModified, '2026-12-22');
  assert.match(mb.body, /href="\/bankkoppeling-boekhoudprogramma\/">bankkoppeling in je boekhoudprogramma<\/a>/);
  assert.equal(mb.stamp.checked, '2026-10-10');
  assert.match(mb.body, /<h2>Is Moneybird nog gratis\?<\/h2>[\s\S]*<h2>In het kort<\/h2>/);
  assert.equal((mb.body.match(/<h2>Is Moneybird nog gratis\?<\/h2>/g) || []).length, 1);
  assert.match(mb.body, /href="\/gratis-boekhoudprogramma\/">gratis boekhoudprogramma<\/a>/);
  assert.match(mb.body, /vanaf Groei \(€ 35,00 per maand; btw niet vermeld\)[\s\S]*href="\/bankkoppeling-boekhoudprogramma\/">bankkoppeling per pakket<\/a>/);
  const faq = mb.schema.find((s) => s['@type'] === 'FAQPage');
  assert.doesNotMatch(faq.mainEntity[0].acceptedAnswer.text, /<[a-z]/);

  const ss = aanbiederPages.find((x) => x.path === '/snelstart/');
  assert.equal(ss.title, 'SnelStart kosten 2026: prijs per maand | BoekhoudMatch');
  assert.equal((ss.body.match(/href="\/bankkoppeling-boekhoudprogramma\/">bankkoppeling per pakket<\/a>/g) || []).length, 1);
  assert.match(ss.title + ss.description, /Wat kost SnelStart/);
  assert.equal(ss.updated, '2026-11-12');
  assert.equal(ss.schema.find((s) => s['@type'] === 'Service').mainEntityOfPage.dateModified, '2026-11-12');
  assert.equal(ss.stamp.checked, checked(PAKKETTEN.find((a) => a.id === 'snelstart')));

  for (const slug of ['silvasoft', 'rompslomp', 'tellow', 'exact', 'informer']) {
    const p = aanbiederPages.find((x) => x.path === `/${slug}/`);
    const kort = { silvasoft: 'Silvasoft', rompslomp: 'Rompslomp', tellow: 'Tellow', exact: 'Exact', informer: 'Informer' }[slug];
    assert.equal(p.title, `${kort} prijzen 2026: kosten per pakket | BoekhoudMatch`);
    assert.doesNotMatch(p.body, /bankkoppeling per pakket/);
    assert.doesNotMatch(p.body, /niet meer gratis/);
  }
});

test('SEO 7-11: bankgids en Rompslomp vs Tellow, prijzen uit de bestaande data', () => {
  const pages = gidsPages();
  const bank = pages.find((p) => p.path === '/bankkoppeling-boekhoudprogramma/');
  assert.equal(bank.title, 'Bankkoppeling boekhoudprogramma: per pakket | BoekhoudMatch');
  assert.ok(bank.title.length <= 60 && bank.description.length >= 70 && bank.description.length <= 155, `${bank.title.length} / ${bank.description.length}`);
  assert.match(bank.body, /<strong><a href="\/moneybird\/">Moneybird<\/a><\/strong>/);
  assert.match(bank.body, /<h2 id="snelstart-koppelen-met-de-rabobank">/);
  assert.match(bank.body, /<h2 id="moneybird-automatische-bankkoppeling-instellen">/);
  assert.equal(bank.schema.find((s) => s['@type'] === 'Article').datePublished, '2026-10-23');
  assert.equal(bank.schema.find((s) => s['@type'] === 'Article').dateModified, revisieDatum('/bankkoppeling-boekhoudprogramma/', '2026-11-24'));
  assert.equal(bank.updated, revisieDatum('/bankkoppeling-boekhoudprogramma/', '2026-11-24'));
  assert.equal(bank.stamp.updated, revisieDatum('/bankkoppeling-boekhoudprogramma/', '2026-11-24'));

  const vs = pages.find((p) => p.path === '/rompslomp-vs-tellow/');
  assert.equal(vs.title, 'Rompslomp vs Tellow: tarieven 2026 | BoekhoudMatch');
  assert.match(vs.title, /Rompslomp vs Tellow/);
  assert.ok(vs.title.length <= 60 && vs.description.length >= 70 && vs.description.length <= 155, `${vs.title.length} / ${vs.description.length}`);
  assert.match(vs.description, /betaald vanaf € 8,95/);
  assert.match(vs.description, /€ 12,99/);
  assert.match(vs.description, /gratis pakket/);
  assert.match(vs.body, /betaalde pakket Rompslomp Puur Factuur € 8,95 per maand, exclusief btw\. Voor Rompslomp gaat het om de voor 1 november 2026 aangekondigde tarieven\./);
  const aankondiging = (vs.body.match(/[^.]*aangekondigde tarieven\./) || [''])[0];
  assert.match(aankondiging, /Rompslomp/);
  assert.doesNotMatch(aankondiging, /Tellow/);
  assert.match(vs.body, /Tellow Basis is in die gegevens € 12,99 per maand, exclusief btw\./);
  assert.match(vs.body, /niet opnieuw gecontroleerd/);
  assert.doesNotMatch(vs.body, /omdat je die na 1 november betaalt/);
  const h2 = [...vs.body.matchAll(/<h2 id="[^"]+">([^<]+)<\/h2>/g)].map((m) => m[1]);
  assert.equal(h2[0], 'Rompslomp en Tellow tarieven 2026: wat krijg je voor je geld?');
  assert.equal(h2[1], 'Gratis: Starter tegen Gratis');
  assert.equal(vs.schema.find((s) => s['@type'] === 'Article').datePublished, '2026-10-26');
  assert.equal(vs.schema.find((s) => s['@type'] === 'Article').dateModified, revisieDatum('/rompslomp-vs-tellow/', '2026-11-08'));
  assert.equal(vs.updated, revisieDatum('/rompslomp-vs-tellow/', '2026-11-08'));
  assert.equal(vs.stamp.updated, revisieDatum('/rompslomp-vs-tellow/', '2026-11-08'));
  assert.equal(vs.stamp.checked, '2026-10-26');
});

// Vastgelegd uit main 7de0026af46609b051eb3ca54f8235b9d495917c.
// Daar ontbrak `published`; Article datePublished was het veld `updated`.
const HISTORISCHE_PUBLICATIE = {
  'content/gids/bankkoppeling-boekhoudprogramma.md': '2026-10-23',
  'content/gids/rompslomp-vs-tellow.md': '2026-10-26',
};

test('SEO-herstel: datePublished blijft de vastgelegde historische datum', () => {
  for (const [file, datum] of Object.entries(HISTORISCHE_PUBLICATIE)) {
    const slug = file.split('/').pop().replace(/\.md$/, '');
    const page = gidsPages().find((p) => p.path === `/${slug}/`);
    const article = page.schema.find((s) => s['@type'] === 'Article');
    assert.equal(article.datePublished, datum, slug);
    assert.match(readFileSync(file, 'utf8'), new RegExp(`^published: ${datum}$`, 'm'));
    const gewijzigd = { 'bankkoppeling-boekhoudprogramma': revisieDatum('/bankkoppeling-boekhoudprogramma/', '2026-11-24'), 'rompslomp-vs-tellow': revisieDatum('/rompslomp-vs-tellow/', '2026-11-08') }[slug];
    assert.equal(article.dateModified, gewijzigd, slug);
    assert.equal(page.updated, gewijzigd, slug);
  }
  assert.match(readFileSync('src/pages/gids.mjs', 'utf8'), /datePublished: meta\.published \|\| meta\.updated/);
});

test('SEO-herstel: publicatiedatumtest heeft geen main-ref nodig in een detached shallow repo', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'bm-shallow-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (args) => {
    const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, `${args.join(' ')}\n${r.stderr}`);
    return r;
  };
  git(['init', '-q', '-b', 'tijdelijk']);
  writeFileSync(join(dir, 'a.txt'), 'x\n');
  git(['add', 'a.txt']);
  git(['-c', 'user.email=test@example.com', '-c', 'user.name=test', 'commit', '-q', '-m', 'x']);
  git(['checkout', '-q', '--detach']);
  git(['branch', '-D', 'tijdelijk']);
  const head = git(['rev-parse', 'HEAD']).stdout.trim();
  writeFileSync(join(dir, '.git', 'shallow'), `${head}\n`);
  const mainRef = spawnSync('git', ['rev-parse', '--verify', 'main'], { cwd: dir, encoding: 'utf8' });
  assert.notEqual(mainRef.status, 0, mainRef.stderr);
  const shallow = spawnSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: dir, encoding: 'utf8' });
  assert.equal(shallow.status, 0, shallow.stderr);
  assert.equal(shallow.stdout.trim(), 'true');
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { gidsPages } from './src/pages/gids.mjs';
    const verwacht = ${JSON.stringify(HISTORISCHE_PUBLICATIE)};
    const pages = gidsPages();
    for (const [file, datum] of Object.entries(verwacht)) {
      const slug = file.split('/').pop().replace(/\\.md$/, '');
      const page = pages.find((p) => p.path === '/' + slug + '/');
      const article = page.schema.find((s) => s['@type'] === 'Article');
      if (!page || article.datePublished !== datum) {
        console.error('datum', slug, article && article.datePublished);
        process.exit(1);
      }
    }
  `], { cwd: process.cwd(), env: { ...process.env, GIT_DIR: join(dir, '.git'), GIT_WORK_TREE: dir }, encoding: 'utf8' });
  assert.equal(child.status, 0, `${child.stdout}\n${child.stderr}`);
});

test('SEO-herstel: /gidsen/ lastmod, zichtbare datum en dateModified blijven de eigen hubdatum (niet de nieuwste gids)', () => {
  const gidsen = gidsPages();
  const hub = gidsHub(gidsen);
  const nieuwsteKind = gidsen.map((p) => p.updated).filter(Boolean).sort().at(-1);
  assert.equal(nieuwsteKind, '2026-12-31'); // taalronde 31-12 (kor, overstappen). Eerder taalronde 30-12 (vof). Eerder Cortena-verwijzing in bv-gids 28-12. Eerder taalronde 27-12 (vereniging, moneybird-vs-jortt). Eerder zoekwoordronde 26-12 (vereniging, gratis; hub blijft 11-12). Eerder taalronde 25-12 (boekhoudprogramma-starters). Eerder taalronde 24-12 (gratis-boekhoudprogramma). Eerder 22-12: AEO-FAQ in drie gidsen (hub blijft 11-12). Eerder 18-12: FAQ in vier gidsen (AEO-nachtrun, hub blijft 11-12). Eerder 17-12: FAQ in vijf gidsen, XXL AEO-ronde (hub blijft 11-12). Eerder 14-12: taalronde in vier gidsen (hub blijft 11-12). Eerder 11-12: nieuwe gids e-boekhouden-vs-jortt. Eerder: 8-12: nieuwe gids moneybird-vs-jortt (hub eigen lift, nieuwe gids in de lijst). Eerder 6-12: 6-12: CTA + FAQ in vier geldgidsen (hub blijft 2-12). Eerder 3-12: 3-12: Tellow Compleet op aanvraag in 4 gidsen (hub blijft 2-12). Eerder: gids vereniging (push 2-12) + inlinks gratis/vof; hub krijgt eigen lift (nieuwe gids in de lijst)
  assert.equal(hub.updated, '2026-12-11');
  assert.equal(hub.stamp.updated, '2026-12-11');
  assert.equal(hub.schema.find((s) => s['@type'] === 'CollectionPage').dateModified, '2026-12-11');
});

test('Geen layoutverschuiving: cookiemelding fixed zonder body-padding; skiplink 48px; match-intro max. 1 regel', () => {
  const css = readFileSync('src/assets/css/style.css', 'utf8');
  assert.doesNotMatch(css, /body\.has-consent\{padding/);
  assert.match(css, /\.consent\{position:fixed/);
  assert.match(css, /\.skip\{position:absolute;left:-999px;min-height:48px/);
  assert.match(css, /\.calc>\*\{min-width:0\}/);
  assert.match(kiezen.body, /<p class="lead">8 korte vragen, meteen je uitslag\.<\/p>/);
});
