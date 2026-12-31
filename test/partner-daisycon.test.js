import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { match } from '../src/lib/match.js';
import { PARTNERLINKS, uitgaand, partnerNoten, NOOT_HTML } from '../src/lib/partnerlinks.js';
import { aanbiederPages } from '../src/pages/aanbieder.mjs';
import { layout } from '../src/layout.mjs';
import { over, privacy, PRIVACY_UPDATED, OVER_UPDATED } from '../src/pages/static.mjs';
import { SITE } from '../src/layout.mjs';
import { readFileSync } from 'node:fs';

// Daisycon (media 436745): Jortt en Moneybird goedgekeurd 23-10-2026. e-Boekhouden (Awin) weg 17-12-2026: Awin stopt per 1-1-2027 met het programma; nu neutrale bronlink.
const byId = Object.fromEntries(PAKKETTEN.map((a) => [a.id, a]));

test('partnerlinks: Jortt/Moneybird via Daisycon, Netto rechtstreeks; e-Boekhouden geen partner meer', () => {
  assert.deepEqual(Object.keys(PARTNERLINKS).sort(), ['jortt', 'moneybird', 'netto']); // 17-12: e-Boekhouden eruit (Awin stopt). 14-12: Netto (eigen programma, deeplink prijspagina)
  const n = new URL(PARTNERLINKS.netto.url);
  assert.equal(n.hostname, 'nettoapp.nl'); assert.equal(n.pathname, '/nl/pricing'); assert.equal(n.searchParams.get('ref'), 'boekhoudmatch');
  const j = new URL(PARTNERLINKS.jortt.url), m = new URL(PARTNERLINKS.moneybird.url);
  assert.equal(j.hostname, 'jf79.net'); assert.equal(j.searchParams.get('si'), '16611'); assert.equal(j.searchParams.get('wi'), '436745'); assert.equal(j.searchParams.get('dl'), 'prijs/');
  assert.equal(m.hostname, 'bdt9.net'); assert.equal(m.searchParams.get('si'), '19080'); assert.equal(m.searchParams.get('wi'), '436745'); assert.equal(m.searchParams.has('dl'), false, 'Moneybird: geen deeplink (homepage)');
  assert.doesNotMatch(JSON.stringify(PARTNERLINKS), /PLACEHOLDER|\.invalid/);
  for (const id of ['jortt', 'moneybird']) {
    assert.equal(PARTNERLINKS[id].netwerk, 'Daisycon');
    const u = uitgaand(byId[id]);
    assert.equal(u.partner, true); assert.equal(u.rel, 'nofollow sponsored noopener');
  }
  assert.equal(PARTNERLINKS.eboekhouden, undefined);
  const ue = uitgaand(byId.eboekhouden);
  assert.equal(ue.partner, false); assert.equal(ue.bron, true); assert.equal(ue.rel, 'noopener');
  assert.equal(ue.href, 'https://www.e-boekhouden.nl');
  assert.equal(byId.eboekhouden.partner, null);
  assert.equal(uitgaand(byId.exact).partner, false);
});

test('aanbiederpagina Jortt/Moneybird/Netto: knop sponsored boven en onder, elk met één partnerzin; andere aanbieders geen zin', () => {
  for (const p of aanbiederPages) {
    const html = partnerNoten(layout(p));
    const n = html.split(NOOT_HTML).length - 1;
    if (p.path === '/jortt/' || p.path === '/moneybird/' || p.path === '/netto/') {
      // 2-12-2026: knop ook boven de pakkettabel (data-pos aanbiederpagina_top); elk blok zijn eigen partnerzin.
      assert.equal(n, 2, p.path);
      assert.equal([...html.matchAll(/<div class="card vendor-out"><a class="btn" href="https:\/\/[^"]+" target="_blank" rel="nofollow sponsored noopener"/g)].length, 2, p.path);
      assert.ok(html.indexOf('data-pos="aanbiederpagina_top"') < html.indexOf('<h2>Pakketten en prijzen</h2>'), p.path);
    } else assert.equal(n, 0, p.path);
  }
});

test('volgorde van de match verandert niet door partnerlinks', () => {
  const v = { rechtsvorm: 'eenmanszaak', facturen: '5', uitgaven: '10', btw: 'plichtig', bank: 'auto', offertes: false, uren: false, ib: 'zelf', budget: 'geen', extra: [] };
  const zonder = PAKKETTEN.map((a) => ({ ...a }));
  assert.deepEqual(match(PAKKETTEN, v).map((r) => r.aanbieder + r.planNaam), match(zonder, v).map((r) => r.aanbieder + r.planNaam));
});

test('over en privacy noemen Daisycon en Netto, geen Awin meer, geen "nu niet"', () => {
  assert.match(over.body, /affiliatenetwerk Daisycon, of rechtstreeks via het partnerprogramma van Netto/);
  assert.doesNotMatch(over.body + privacy.body, /Awin|awin/);
  assert.doesNotMatch(over.body + over.description, /Nu verdienen we niets|later mogelijk/);
  assert.match(privacy.body, /privacybeleid van Daisycon/);
});

test('privacy: eigen datum (PRIVACY_UPDATED) voor "Bijgewerkt op" en lastmod; SITE.updated ongewijzigd', () => {
  assert.equal(PRIVACY_UPDATED, '2026-12-28'); // 28-12 Cortena-link. 25-12 bezoekteller. 17-12 Awin weg. 15-12 Netto-partnerzin. Eerder 3-12 stijlregel Google-cookies
  assert.equal(privacy.updated, PRIVACY_UPDATED);
  assert.equal(privacy.stamp.updated, PRIVACY_UPDATED);
  assert.equal(privacy.schema[0].dateModified, PRIVACY_UPDATED);
  assert.match(privacy.body, /Bijgewerkt op 28 december 2026\./);
  assert.equal(SITE.updated, '2026-10-10');
  assert.match(readFileSync('src/pages/static.mjs', 'utf8'), /fmtDate\(PRIVACY_UPDATED\)/);
});

test('over: eigen datum (OVER_UPDATED) voor lastmod; SITE.updated ongewijzigd', () => {
  assert.equal(OVER_UPDATED, '2026-12-28'); // 28-12 Cortena. 17-12 Awin weg. 15-12 Netto-partnerprogramma
  assert.equal(over.updated, OVER_UPDATED);
  assert.equal(SITE.updated, '2026-10-10');
});

test('kiezen 2026-11-24 (Informer-bronlink in standaarduitslag); vergelijken 2026-11-26 (FAQ periodiek, techronde 19-11); partnerzin privacy blijft', async () => {
  const kiezen = (await import('../src/pages/kiezen.mjs')).default;
  const vergelijken = (await import('../src/pages/vergelijken.mjs')).default;
  // 1-12: neutrale bronlinks Tellow/MoneyMonk/Rompslomp/Silvasoft in de uitslag (laag op Golf 1) tillen kiezen naar de pushdag.
  assert.equal(kiezen.updated, '2027-01-01'); // 1-1 prijzen Informer/Exact. 22-12 AEO: twee FAQ's. Eerder 17-12 Awin weg. // 15-12 Netto in partnerzin FAQ. Eerder partners eerst (2-12)
  assert.equal(kiezen.stamp.updated, '2027-01-01');
  assert.equal(kiezen.schema.find((s) => s['@type'] === 'WebPage').dateModified, '2027-01-01');
  assert.equal(vergelijken.updated, '2027-01-01'); // 1-1 jaarwissel. 30-12 MoneyMonk excl. btw. 28-12 Cortena-blok. 26-12 FAQ mkb. Eerder 17-12 e-Boekhouden geen partner meer. 15-12 Netto in partnerzin FAQ. Eerder 14-12 taalronde (FAQ volgorde). Eerder 11-12 vs-gids e-Boekhouden vs Jortt. Eerder: 8-12 link naar vs-gids Moneybird vs Jortt. Eerder: partners eerst + tag (Dave 2-12-2026); Tellow Compleet op aanvraag 3-12
  const kSrc = readFileSync('src/pages/kiezen.mjs', 'utf8');
  const vSrc = readFileSync('src/pages/vergelijken.mjs', 'utf8');
  assert.match(kSrc, /affiliatenetwerk Daisycon, of rechtstreeks via het partnerprogramma van Netto/);
  assert.match(vSrc, /partnerlinks \(via Daisycon of het partnerprogramma van Netto\)/);
  assert.match(privacy.body, /Daisycon plaatst op zijn eigen domein een cookie en geeft een klik-ID door aan de aanbieder, om vast te leggen dat je via BoekhoudMatch kwam\./);
});
