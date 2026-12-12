// Netto (nettoapp.nl) erbij op 11-12-2026: prijzen van nettoapp.nl/nl/pricing, eigen aanbiederpagina en vs-gids met Moneybird.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { REDACTIE } from '../src/lib/aanbieders.js';
import { PARTNERLINKS, uitgaand } from '../src/lib/partnerlinks.js';
import { aanbiederPages } from '../src/pages/aanbieder.mjs';
import { gidsPages } from '../src/pages/gids.mjs';
import { match } from '../src/lib/match.js';

const netto = PAKKETTEN.find((a) => a.id === 'netto');

test('Netto: drie pakketten met prijzen van de eigen prijspagina', () => {
  assert.deepEqual(netto.plannen.map((p) => [p.id, p.prijs]), [['gratis', 0], ['starter', 14.95], ['pro', 29.95]]);
  assert.equal(netto.btwPrijzen, 'excl');
  assert.ok(netto.bronnen.every((b) => b.url.startsWith('https://nettoapp.nl/')));
  assert.equal(REDACTIE.netto.slug, 'netto');
  assert.ok(existsSync('src/assets/logos/netto.webp'));
  assert.ok(existsSync('scripts/merken/netto.png'));
});

test('Netto: partnerstatus verandert de match niet', () => {
  const a = { rechtsvorm: 'eenmanszaak', facturen: 5, uitgaven: 10, btw: 'plichtig', bank: 'auto', ib: 'zelf', budget: Infinity, extra: [] };
  const met = match(PAKKETTEN, a).map((r) => `${r.aanbieder}/${r.plan}`);
  const zonder = match(PAKKETTEN.map((x) => ({ ...x, partner: null })), a).map((r) => `${r.aanbieder}/${r.plan}`);
  assert.deepEqual(met, zonder);
});

test('Netto: aanbiederpagina en vs-gids met Moneybird, onderling gelinkt', () => {
  const p = aanbiederPages.find((x) => x.path === '/netto/');
  assert.ok(p);
  assert.match(p.body, /href="\/netto-vs-moneybird\/"/);
  const g = gidsPages().find((x) => x.path === '/netto-vs-moneybird/');
  assert.ok(g && g.title.length <= 60, g?.title);
  assert.ok(g.description.length >= 120 && g.description.length <= 155, String(g.description.length));
  assert.match(g.body, /href="\/netto\/"/);
  assert.match(aanbiederPages.find((x) => x.path === '/moneybird/').body, /href="\/netto-vs-moneybird\/"/);
});

test('Netto: partnerknop in de gids alleen met goedgekeurde partnerlink, dan sponsored', () => {
  const g = gidsPages().find((x) => x.path === '/netto-vs-moneybird/');
  if (uitgaand(netto).partner) {
    assert.match(g.body, new RegExp(`href="${PARTNERLINKS.netto.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/&/g, '&amp;')}"[^>]*rel="nofollow sponsored noopener"`));
  } else {
    assert.doesNotMatch(g.body, /data-pos="gids_knop"/);
  }
});
