import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { REDACTIE } from '../src/lib/aanbieders.js';
import { PARTNERLINKS, uitgaand, ctaTekst, bronLinkHtml, NEUTRALE_BRONNEN } from '../src/lib/partnerlinks.js';

test('partnerlinks: alleen bestaande aanbieders en https', () => {
  for (const [id, pl] of Object.entries(PARTNERLINKS)) {
    assert.ok(PAKKETTEN.some((a) => a.id === id), id);
    assert.match(pl.url, /^https:\/\//);
  }
});
test('uitgaand: zonder partnerlink de eigen site, nofollow noopener, geen label', () => {
  const a = PAKKETTEN.find((x) => x.id === 'netto'); // 17-12: PAKKETTEN[0] (e-Boekhouden) is nu een neutrale bronlink
  assert.deepEqual(uitgaand(a, {}), { href: a.site, partner: false, rel: 'nofollow noopener', bron: false });
});
test('uitgaand: met partnerlink sponsored + label', () => {
  const a = PAKKETTEN[0];
  const r = uitgaand(a, { [a.id]: { url: 'https://example.com/x' } });
  assert.equal(r.partner, true); assert.equal(r.rel, 'nofollow sponsored noopener'); assert.equal(r.href, 'https://example.com/x');
});
test('ctaTekst: proefperiode of gratis pakket in de knop, anders Bekijk', () => {
  assert.equal(ctaTekst('MoneyMonk', { proef: 30, prijs: 9 }).tekst, '30 dagen gratis proberen bij MoneyMonk');
  assert.equal(ctaTekst('MoneyMonk', { proef: 30, prijs: 9 }).gratis, true);
  assert.equal(ctaTekst('Tellow', { proef: null, prijs: 0 }).tekst, 'Gratis beginnen bij Tellow');
  assert.equal(ctaTekst('Tellow', { proef: null, prijs: 12.99 }).tekst, 'Bekijk Tellow');
  assert.equal(ctaTekst('Rompslomp', { proef: null, prijs: 8.95 }).tekst, 'Bekijk Rompslomp');
  // Jortt: betaalde route, geen actietekst in de knop (SC B3 punt 6).
  assert.equal(ctaTekst('Jortt', { proef: 30, prijs: 0, id: 'jortt' }).tekst, 'Bekijk Jortt');
  assert.equal(ctaTekst('Jortt', { proef: 30, prijs: 0, id: 'jortt' }).gratis, false);
  // SnelStart + de vier van 2-12: neutrale bronlink, geen trial-CTA (alleen als id is meegegeven).
  assert.equal(ctaTekst('SnelStart', { proef: 30, prijs: 15.50, id: 'snelstart' }).tekst, 'Bron: SnelStart');
  assert.equal(ctaTekst('SnelStart', { proef: 30, prijs: 15.50, id: 'snelstart' }).bron, true);
  assert.equal(bronLinkHtml('snelstart'), '<a href="https://www.snelstart.nl" rel="noopener">Bron: SnelStart</a>');
  assert.equal(NEUTRALE_BRONNEN.snelstart.href, 'https://www.snelstart.nl');
  for (const id of ['tellow', 'moneymonk', 'rompslomp', 'silvasoft']) {
    const c = ctaTekst(NEUTRALE_BRONNEN[id].naam, { proef: 30, prijs: 0, id });
    assert.equal(c.tekst, `Bron: ${NEUTRALE_BRONNEN[id].naam}`);
    assert.equal(c.bron, true);
    assert.equal(c.gratis, false);
  }
});
test('match en volgorde lezen partnerlinks nooit', () => {
  for (const f of ['src/lib/match.js', 'src/lib/situaties.mjs']) assert.doesNotMatch(readFileSync(f, 'utf8'), /partnerlinks|PARTNERLINKS/);
  for (const id of Object.keys(REDACTIE)) assert.ok(PAKKETTEN.some((a) => a.id === id));
});
