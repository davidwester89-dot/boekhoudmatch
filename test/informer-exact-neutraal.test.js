import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { PARTNERLINKS, NEUTRALE_BRONNEN, uitgaand, ctaTekst, bronLinkHtml, partnerNoten, NOOT_HTML } from '../src/lib/partnerlinks.js';
import { aanbiederPages } from '../src/pages/aanbieder.mjs';
import { layout } from '../src/layout.mjs';
import { checked } from '../src/lib/weergave.mjs';
import { revisieDatum } from './nuchter-datums-helper.mjs';

const byId = Object.fromEntries(PAKKETTEN.map((a) => [a.id, a]));
const NEUTRAAL_0212 = ['moneymonk', 'rompslomp', 'tellow', 'silvasoft'];

test('Informer en Exact: neutrale bronlink, geen partner/CTA/sponsored/ref', () => {
  assert.deepEqual(Object.keys(NEUTRALE_BRONNEN).sort(), ['eboekhouden', 'exact', 'informer', 'moneymonk', 'rompslomp', 'silvasoft', 'snelstart', 'tellow']);
  assert.equal(NEUTRALE_BRONNEN.informer.href, 'https://www.informer.nl');
  assert.equal(NEUTRALE_BRONNEN.exact.href, 'https://www.exact.com/nl');
  assert.equal(bronLinkHtml('informer'), '<a href="https://www.informer.nl" rel="noopener">Bron: Informer</a>');
  assert.equal(bronLinkHtml('exact'), '<a href="https://www.exact.com/nl" rel="noopener">Bron: Exact</a>');

  for (const id of ['informer', 'exact']) {
    assert.equal(PARTNERLINKS[id], undefined, id);
    const u = uitgaand(byId[id]);
    assert.equal(u.partner, false, id);
    assert.equal(u.bron, true, id);
    assert.equal(u.rel, 'noopener', id);
    assert.equal(u.href, NEUTRALE_BRONNEN[id].href, id);
    assert.doesNotMatch(u.href, /ref=|sponsored|[?&](si|li|wi|awinmid)=/);
    assert.doesNotMatch(u.rel, /sponsored|nofollow/);
    const c = ctaTekst(byId[id].naam, { proef: 30, prijs: 16, id });
    assert.equal(c.tekst, `Bron: ${NEUTRALE_BRONNEN[id].naam}`);
    assert.equal(c.gratis, false);
    assert.equal(c.bron, true);
  }
});

test('Tellow, MoneyMonk, Rompslomp, Silvasoft: neutrale bronlink (2-12), URL = site uit pakketten.js', () => {
  for (const id of NEUTRAAL_0212) {
    assert.equal(PARTNERLINKS[id], undefined, id);
    const u = uitgaand(byId[id]);
    assert.equal(u.partner, false, id);
    assert.equal(u.bron, true, id);
    assert.equal(u.rel, 'noopener', id);
    assert.equal(u.href, byId[id].site, id);
    assert.equal(u.href, NEUTRALE_BRONNEN[id].href, id);
    assert.doesNotMatch(u.href, /ref=|sponsored|[?&](si|li|wi|awinmid)=/);
    assert.doesNotMatch(u.rel, /sponsored|nofollow/);
    const c = ctaTekst(byId[id].naam, { proef: 30, prijs: 0, id });
    assert.equal(c.tekst, `Bron: ${NEUTRALE_BRONNEN[id].naam}`);
    assert.equal(c.gratis, false);
    assert.equal(c.bron, true);
  }
  assert.equal(bronLinkHtml('tellow'), '<a href="https://www.tellow.nl" rel="noopener">Bron: Tellow</a>');
  assert.equal(bronLinkHtml('moneymonk'), '<a href="https://www.moneymonk.nl" rel="noopener">Bron: MoneyMonk</a>');
  assert.equal(bronLinkHtml('rompslomp'), '<a href="https://rompslomp.nl" rel="noopener">Bron: Rompslomp</a>');
  assert.equal(bronLinkHtml('silvasoft'), '<a href="https://www.silvasoft.nl" rel="noopener">Bron: Silvasoft</a>');
});

test('aanbiederpagina Informer/Exact: bronlink zonder btn/sponsored/partnernoot; datums 18-11 (Exact 28-12, Cortena-verwijzing)', () => {
  for (const id of ['informer', 'exact']) {
    const p = aanbiederPages.find((x) => x.path === `/${id}/`);
    const html = partnerNoten(layout(p));
    const link = bronLinkHtml(id);
    const out = p.body.match(/<div class="card vendor-out">[\s\S]*?<\/div>/)[0];
    assert.equal(out, `<div class="card vendor-out">${link}</div>`);
    assert.doesNotMatch(out, /class="btn|ghost|data-cta|sponsored|nofollow|target="_blank"/);
    assert.doesNotMatch(p.body, /dagen gratis proberen bij (?:Informer|Exact)|Gratis beginnen bij (?:Informer|Exact)|Bekijk (?:Informer|Exact)/);
    // Uitgaande links naar het merk: alleen de bronlink, nooit een CTA of sponsored.
    const naarMerk = [...p.body.matchAll(/<a\b[^>]*href="https:\/\/www\.(?:informer\.nl|exact\.com)[^"]*"[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0]);
    assert.ok(naarMerk.includes(link), id);
    for (const a of naarMerk) {
      assert.doesNotMatch(a, /class="btn|rel="[^"]*sponsored|data-cta="(?:trial|visit)"/);
    }
    assert.equal(html.split(NOOT_HTML).length - 1, 0, id);
    assert.doesNotMatch(html, /<p class="pnoot">/);

    const datum = '2027-01-01'; // jaarwissel: nieuwe prijzen, gecontroleerd op dezelfde dag
    assert.equal(p.updated, datum);
    assert.equal(p.stamp.updated, datum);
    assert.equal(p.stamp.checked, checked(byId[id]));
    assert.equal(p.stamp.checked, datum);
    assert.equal(p.schema.find((s) => s['@type'] === 'Service').mainEntityOfPage.dateModified, datum);
  }
});

test('aanbiederpagina Tellow/MoneyMonk/Rompslomp/Silvasoft: bronlink zonder btn/sponsored/partnernoot; datums 2-12', () => {
  for (const id of NEUTRAAL_0212) {
    const p = aanbiederPages.find((x) => x.path === `/${id}/`);
    const html = partnerNoten(layout(p));
    const link = bronLinkHtml(id);
    const out = p.body.match(/<div class="card vendor-out">[\s\S]*?<\/div>/)[0];
    assert.equal(out, `<div class="card vendor-out">${link}</div>`, id);
    assert.doesNotMatch(out, /class="btn|ghost|data-cta|sponsored|nofollow|target="_blank"/);
    assert.doesNotMatch(p.body, /dagen gratis proberen bij (?:MoneyMonk|Rompslomp|Tellow|Silvasoft)|Gratis beginnen bij (?:MoneyMonk|Rompslomp|Tellow|Silvasoft)|Bekijk (?:MoneyMonk|Rompslomp|Tellow|Silvasoft)/);
    assert.equal(html.split(NOOT_HTML).length - 1, 0, id);
    assert.equal(p.updated, revisieDatum(p.path, '2026-11-24'));
    assert.equal(p.stamp.updated, revisieDatum(p.path, '2026-11-24'));
    assert.equal(p.schema.find((s) => s['@type'] === 'Service').mainEntityOfPage.dateModified, revisieDatum(p.path, '2026-11-24'));
  }
});

test('betaalde merken blijven partnerlink; standaarduitslag kiezen heeft bronlinks i.p.v. CTA voor de vier', async () => {
  const kiezen = (await import('../src/pages/kiezen.mjs')).default;
  const mb = aanbiederPages.find((x) => x.path === '/moneybird/');
  assert.match(mb.body, /rel="nofollow sponsored noopener"/);

  // 11-12-2026: Netto (nieuw, partner) neemt in de standaarduitslag de plek van Informer over; Informer blijft elders een bronlink.
  assert.match(kiezen.body, /Bekijk Netto/);
  assert.match(bronLinkHtml('informer'), /<a href="https:\/\/www\.informer\.nl" rel="noopener">Bron: Informer<\/a>/);
  assert.doesNotMatch(kiezen.body, /Bekijk Informer|proberen bij Informer/);
  assert.doesNotMatch(kiezen.body, /Bron: Exact|Bekijk Exact|proberen bij Exact/);
  assert.match(kiezen.body, /<a href="https:\/\/www\.moneymonk\.nl" rel="noopener">Bron: MoneyMonk<\/a>/);
  assert.match(kiezen.body, /Bron: Rompslomp/);
  assert.doesNotMatch(kiezen.body, /30 dagen gratis proberen bij MoneyMonk|Bekijk Rompslomp|Gratis beginnen bij Tellow/);
  assert.equal(kiezen.updated, revisieDatum('/boekhoudprogramma-kiezen/', '2026-11-24'));
});
