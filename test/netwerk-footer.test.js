import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { networkFor } from '../src/network.mjs';

const VERWACHT = [
  ['https://verduurzaammatch.nl/', 'Je huis verduurzamen'],
  ['https://shopmatch.nl/', 'Webshopplatform kiezen'],
  ['https://warmtepompenmatch.nl/', 'Warmtepomp kiezen'],
  ['https://thuisaccumatch.nl/', 'Thuisaccu kiezen'],
  ['https://kassamatch.nl/', 'Kassasysteem kiezen'],
  ['https://toolmatch.nl/', 'AI-tools kiezen'],
  ['https://simracingmatch.com/', 'Simrace-setup kiezen'],
];

test('BM-footer toont alle eigen match-sites, zonder deze site', () => {
  const sites = networkFor('boekhoudmatch.nl');
  assert.deepEqual(sites.map((s) => [s.url, s.wat]), VERWACHT);
  for (const s of sites) {
    assert.match(s.logo, /<b>Match<\/b>/);
    assert.ok(s.wat.split(/\s+/).length >= 2 && s.wat.split(/\s+/).length <= 3, s.wat);
  }
  const urls = sites.map((s) => s.url).join(' ');
  for (const d of ['boekhoudmatch.nl', 'goodfellassimracing.nl', 'vanlangenart.nl']) assert.ok(!urls.includes(d), d);
  const layout = readFileSync(new URL('../src/layout.mjs', import.meta.url), 'utf8');
  const net = layout.slice(layout.indexOf('class="net"'), layout.indexOf('class="fine"'));
  assert.match(net, /Ook van ons/);
  assert.doesNotMatch(net, /rel=/);
});
