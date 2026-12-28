// Cortena (28-12-2026): partner voor factuurverwerking. Geen boekhoudpakket, dus nooit in de match of de pakketdata.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { PARTNERLINKS, CORTENA_PARTNER, NOOT_HTML, partnerNoten } from '../src/lib/partnerlinks.js';
import { layout } from '../src/layout.mjs';
import cortena from '../src/pages/cortena.mjs';
import vergelijken from '../src/pages/vergelijken.mjs';
import { aanbiederPages } from '../src/pages/aanbieder.mjs';

const HREF = CORTENA_PARTNER.replace(/&/g, '&amp;');

test('Cortena: niet in pakketdata, PARTNERLINKS of match', () => {
  assert.ok(!PAKKETTEN.some((a) => a.id === 'cortena'));
  assert.equal(PARTNERLINKS.cortena, undefined);
  for (const f of ['match.js', 'situaties.mjs', 'pakketten.js']) assert.doesNotMatch(readFileSync(`src/lib/${f}`, 'utf8'), /cortena/i);
});

test('Cortena: partnerlink met de afgesproken herkomst', () => {
  const u = new URL(CORTENA_PARTNER);
  assert.equal(u.origin + u.pathname, 'https://cortena.ai/nl/');
  assert.deepEqual(Object.fromEntries(u.searchParams), { utm_source: 'boekhoudmatch', utm_medium: 'vergelijking', utm_campaign: 'boekhoudmatch', utm_content: 'knop' });
});

test('Cortena: knoppen sponsored, elk met precies één partnerzin; tag Partner', () => {
  for (const [p, n] of [[cortena, 2], [vergelijken, 1]]) {
    const html = partnerNoten(layout(p));
    assert.equal(html.split(`href="${HREF}" target="_blank" rel="nofollow sponsored noopener"`).length - 1, n, p.path);
    assert.equal(html.split(NOOT_HTML).length - 1, n, p.path);
    assert.match(html, /class="ptag"/);
  }
});

test('Cortena: titel, omschrijving, beelden en links ernaartoe', () => {
  assert.ok(cortena.title.length <= 60, String(cortena.title.length));
  assert.ok(cortena.description.length >= 120 && cortena.description.length <= 155, String(cortena.description.length));
  for (const f of ['src/assets/logos/cortena.webp', 'src/assets/og/vendor-cortena.png']) assert.ok(existsSync(f), f);
  assert.ok(existsSync('scripts/merken/cortena.svg'));
  for (const b of [vergelijken.body, aanbiederPages.find((p) => p.path === '/exact/').body, readFileSync('content/gids/boekhoudprogramma-bv.md', 'utf8')]) assert.match(b, /\/cortena\//);
  assert.match(cortena.body, /geen boekhoudprogramma/);
});

test('Cortena: staat buiten het filter van de vergelijking (geen data-vanaf, dus het script mag hem niet lezen)', () => {
  assert.match(readFileSync('src/assets/js/vergelijken.js', 'utf8'), /querySelectorAll\('#vcards \.vcard'\)/);
  const lijst = vergelijken.body.slice(vergelijken.body.indexOf('id="vcards"'), vergelijken.body.indexOf('id="f-none"'));
  assert.doesNotMatch(lijst, /cortena/i);
});
