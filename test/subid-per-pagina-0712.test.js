// Nachtrun 7-12-2026: subID per pagina op Daisycon (ws=) en Awin (clickref=). Doel-URL en deeplink blijven exact.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { subidsPerPagina, subidWaarde, zonderSubid } from '../src/subid-per-pagina.mjs';
import { JORTT_DAISYCON, MONEYBIRD_DAISYCON } from '../src/lib/partnerlinks.js';
// 17-12-2026: e-Boekhouden (Awin) is geen partner meer; de Awin-regel in subid-per-pagina blijft werken, getest met de oude vaste link.
const EBOEKHOUDEN_AWIN = 'https://www.awin1.com/cread.php?awinmid=101519&awinaffid=3145721&ued=https%3A%2F%2Fwww.e-boekhouden.nl%2F';

const esc = (u) => u.replace(/&/g, '&amp;');
test('subidWaarde: bm-<slug>-<n>', () => {
  assert.equal(subidWaarde('/', 1), 'bm-home-1');
  assert.equal(subidWaarde('/aanbieders/jortt/', 2), 'bm-jortt-2');
});
test('subidsPerPagina: Daisycon ws= en Awin clickref= vóór ued, rest ongewijzigd', () => {
  const h = `<a href="${esc(JORTT_DAISYCON)}">a</a><a href="${esc(JORTT_DAISYCON)}">b</a><a href="${esc(MONEYBIRD_DAISYCON)}">c</a><a href="${esc(EBOEKHOUDEN_AWIN)}">d</a><a href="https://example.com/?ws=">e</a>`;
  const o = subidsPerPagina(h, '/vergelijken/');
  assert.match(o, /ws=bm-vergelijken-1&amp;dl=prijs%2F"/);
  assert.match(o, /ws=bm-vergelijken-2&amp;dl=prijs%2F"/);
  assert.match(o, /wi=436745&amp;ws=bm-vergelijken-1"/);
  assert.match(o, /awinaffid=3145721&amp;clickref=bm-vergelijken-1&amp;ued=https%3A%2F%2Fwww\.e-boekhouden\.nl%2F"/);
  assert.match(o, /example\.com\/\?ws="/);
  assert.equal(zonderSubid(o), h);
});
test('build: geen partnerlink meer zonder subID', () => {
  execSync('node build.mjs', { stdio: 'ignore' });
  const files = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.html') ? [p] : []; });
  let n = 0;
  for (const f of files('dist')) for (const [, href] of readFileSync(f, 'utf8').matchAll(/href="(https:\/\/(?:jf79\.net|bdt9\.net|glp8\.net|lt45\.net|www\.awin1\.com)[^"]*)"/g)) {
    n++;
    assert.match(href, /ws=bm-[a-z0-9-]+|clickref=bm-[a-z0-9-]+/, `${f}: ${href}`);
  }
  assert.ok(n >= 5, `te weinig partnerlinks (${n})`);
});
