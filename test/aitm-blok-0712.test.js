// AI Tool Match-blok (7-12): vijf pagina's, één knop, utm_source=bm voor de klikteller.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AITM_PAGINAS, plaatsBlok } from '../scripts/aitm-blok.mjs';

test('vijf pagina\'s met elk één knop naar aitoolmatch.nl met utm_source=bm', () => {
  assert.equal(Object.keys(AITM_PAGINAS).length, 5);
  for (const pad of Object.keys(AITM_PAGINAS)) {
    const html = plaatsBlok('<html><head></head><body><main><h2>Veelgestelde vragen</h2><p class="report">x</p></main></body></html>', pad);
    assert.equal((html.match(/href="https:\/\/aitoolmatch\.nl\//g) || []).length, 1, pad);
    assert.match(html, /utm_source=bm&amp;/);
    assert.ok(html.indexOf('class="aitm"') < html.indexOf('Veelgestelde vragen'), 'vóór de FAQ');
    assert.equal(plaatsBlok(html, pad), html, 'idempotent');
  }
});
