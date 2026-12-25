// Partnertip (25-12): één tip met één knop per pagina, prijs uit pakketten.js, eigen subID; en de cookieloze bezoekteller.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARTNERTIPS, plaatsTip, tipHtml } from '../scripts/partnertip.mjs';
import { NOOT_HTML } from '../src/lib/partnerlinks.js';

test('tip: één sponsored knop, partnerzin erbij, idempotent en vlak na de eerste alinea', () => {
  const pad = '/moneybird-alternatief/';
  const html = `<html><head></head><body><main><h1>X</h1><p class="stamp">d</p><p>${'Tekst '.repeat(30)}</p><h2>Kop</h2></main></body></html>`;
  const uit = plaatsTip(html, pad);
  assert.equal(uit.split('class="partnertip"').length, 2);
  assert.ok(uit.indexOf('class="partnertip"') < uit.indexOf('<h2>Kop'));
  assert.equal(plaatsTip(uit, pad), uit);
});

test('elke tip: rel sponsored, meetplek, partnerzin en eigen subID bij Daisycon', () => {
  for (const pad of Object.keys(PARTNERTIPS)) {
    const t = tipHtml(pad);
    assert.equal(t.match(/<a /g).length, 1, pad);
    assert.match(t, /rel="nofollow sponsored noopener" data-vendor="(netto|jortt|moneybird)" data-pos="partnertip"/, pad);
    assert.ok(t.includes(NOOT_HTML), pad);
    if (/wi=436745/.test(t)) assert.match(t, /ws=bm-[a-z0-9-]+-tip["&]/, pad);
  }
});

test('Netto niet bij bv, vof of vereniging (rechtsvormen niet vermeld)', () => {
  for (const pad of ['/boekhoudprogramma-bv/', '/boekhoudprogramma-vof/', '/boekhoudprogramma-vereniging/']) assert.doesNotMatch(tipHtml(pad), /netto/i, pad);
});

test('bezoekteller: site bm, zonder cookies, eigen bezoek telt niet mee', () => {
  const js = readFileSync('src/assets/js/consent.js', 'utf8');
  assert.match(js, /klikteller\.matchteller\.workers\.dev\/bezoek/);
  assert.match(js, /s: "bm", p: location\.pathname/);
  assert.match(js, /getItem\("bm_intern"\) === "1" \|\| navigator\.webdriver\) return/);
});
