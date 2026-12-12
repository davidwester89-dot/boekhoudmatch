// Nachtrun 12-12-2026: overzichtstabellen in gidsen ({{blok:tabel}}) tonen partners eerst met tag Partner + vinkje.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gidsPages } from '../src/pages/gids.mjs';
import { PARTNERLINKS } from '../src/lib/partnerlinks.js';
import { PAKKETTEN } from '../src/lib/pakketten.js';

const naamVan = Object.fromEntries(PAKKETTEN.map((a) => [a.id, a.naam]));
const partnerNamen = new Set(Object.keys(PARTNERLINKS).map((id) => naamVan[id]));
const esc = (s) => s.replace(/&/g, '&amp;');

test('gidstabellen: partners bovenaan met ptag, niet-partners zonder ptag', () => {
  let tabellen = 0;
  for (const p of gidsPages()) {
    for (const [, tbody] of p.body.matchAll(/<table class="data"><thead><tr><th>Aanbieder<\/th>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/g)) {
      tabellen++;
      const rijen = [...tbody.matchAll(/<tr><th scope="row"><a [^>]*>([^<]+)<\/a>(.*?)<\/th>/g)].map((m) => ({ naam: m[1], tag: m[2].includes('class="ptag"') }));
      const isP = rijen.map((r) => [...partnerNamen].some((n) => esc(n) === r.naam));
      const eersteNiet = isP.indexOf(false);
      if (eersteNiet >= 0) assert.ok(!isP.slice(eersteNiet).includes(true), `${p.path}: partner na niet-partner`);
      rijen.forEach((r, i) => assert.equal(r.tag, isP[i], `${p.path}: tag klopt niet bij ${r.naam}`));
    }
  }
  assert.ok(tabellen >= 10, `verwacht >= 10 gidstabellen, gevonden ${tabellen}`);
});
