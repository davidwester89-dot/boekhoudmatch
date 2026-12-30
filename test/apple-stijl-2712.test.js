// Apple-stijl (27-12-2026, Dave): homepage met de match op de pagina, prijslijst per aantal facturen en de bon met het netto-inkomen.
// Vervangt redesign-2010.test.js: de illustratie, de actieband en de donkere footer van 20-10 zijn weg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { home } from '../src/pages/static.mjs';
import { PAKKETTEN } from '../src/lib/pakketten.js';
import { uitgaand } from '../src/lib/partnerlinks.js';
import { AANTALLEN, pakketBij, volgordeBij } from '../src/lib/prijsbij.js';
import { bonRegels } from '../src/lib/bon.js';
import { zzpNetto } from '../src/lib/zzp.js';
import { IB2027 } from '../src/lib/ib.js';
import { layout } from '../src/layout.mjs';

const lees = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const lijst = home.body.match(/<ol[^>]*id="prijzen"[\s\S]*?<\/ol>/)[0];

test('homepage: beelden bestaan, zijn eigen bestanden en hebben een alt-tekst', () => {
  const imgs = [...home.body.matchAll(/<img [^>]+>/g)].map((m) => m[0]);
  assert.ok(imgs.length >= 2);
  for (const i of imgs) {
    assert.match(i, / alt="/); assert.match(i, / width="\d+" height="\d+"/);
    const src = i.match(/ src="([^"]+)"/)[1];
    assert.ok(src.startsWith('/'), `extern beeld: ${src}`);
    if (src.startsWith('/img/')) assert.ok(existsSync(new URL(`../src/assets${src}`, import.meta.url)), src);
  }
});

test('homepage: werkt zonder JavaScript, vraag 1 linkt naar de match en elke aanbieder staat in de prijslijst', () => {
  for (const v of ['eenmanszaak', 'vof', 'bv']) assert.ok(home.body.includes(`href="/boekhoudprogramma-kiezen/?rechtsvorm=${v}"`), v);
  assert.equal((lijst.match(/<li /g) || []).length, PAKKETTEN.length);
});

test('prijslijst: partners eerst met label, daarna op prijs, en per aanbieder precies één knop', () => {
  const rijen = [...lijst.matchAll(/<li data-id="([^"]+)"([\s\S]*?)<\/li>/g)].map(([, id, rest]) => ({ id, rest }));
  const partner = rijen.map(({ id }) => uitgaand(PAKKETTEN.find((a) => a.id === id)).partner);
  assert.ok(partner.some(Boolean));
  assert.deepEqual(partner, [...partner].sort((a, b) => b - a), 'een partner staat onder een niet-partner');
  rijen.forEach(({ id, rest }, i) => {
    assert.equal(/class="ptag"/.test(rest), !!partner[i], `${id}: label`);
    assert.equal((rest.match(/class="btn/g) || []).length, 1, `${id}: aantal knoppen`);
    assert.equal(/rel="[^"]*sponsored/.test(rest), !!partner[i], `${id}: alleen partners krijgen een partnerlink`);
  });
});

test('prijslijst: goedkoopste pakket dat het aantal aankan; nooit gratis factuurpakketten of op aanvraag', () => {
  for (const a of PAKKETTEN) {
    let vorige = 0;
    for (const n of AANTALLEN) {
      const p = pakketBij(a, n);
      if (!p) continue;
      assert.ok(!p.opAanvraag && p.boekhouding !== false, `${a.id} ${n}`);
      assert.ok((p.facturen ?? Infinity) >= n, `${a.id} ${n}: ${p.naam} kan maar ${p.facturen}`);
      assert.ok(p.prijs >= vorige, `${a.id}: meer facturen mag niet goedkoper worden`);
      vorige = p.prijs;
    }
  }
  const r = volgordeBij([{ naam: 'B', partner: false, p: { prijs: 1 } }, { naam: 'A', partner: true, p: { prijs: 9 } }, { naam: 'C', partner: true, p: null }, { naam: 'D', partner: true, p: { prijs: 5 } }]);
  assert.deepEqual(r.map((x) => x.naam), ['D', 'A', 'C', 'B']);
});

test('prijslijst: n facturen en n bonnen is 2n banktransacties, voor elke aanbieder gelijk (30-12)', () => {
  const plan = (id, n) => pakketBij(PAKKETTEN.find((a) => a.id === id), n)?.id;
  assert.deepEqual([10, 25, 100].map((n) => plan('moneymonk', n)), ['basis', 'pro', 'ultra']);
  assert.deepEqual([10, 25, 100].map((n) => plan('moneybird', n)), ['start', 'groei', 'compleet']);
});

test('match op de homepage: volgorde komt uit match.js en kijkt niet naar partnerschap', () => {
  const js = lees('src/assets/js/home.js');
  assert.match(js, /import \{[^}]*\} from '\.\/lib\/match\.js'/);
  assert.doesNotMatch(lees('src/lib/match.js'), /partnerlinks|uitgaand|\.partner\b/);
  // Alleen de prijslijst sorteert, en die gebruikt volgordeBij (partners eerst is daar de regel).
  assert.doesNotMatch(js, /\.sort\(/);
});

test('bon: zelfde rekenregels als de netto-inkomentool', () => {
  const cijfer = (t) => Number(t.replace(/[^\d]/g, ''));
  for (const w of [10000, 45000, 120000]) {
    const b = bonRegels(w), r = zzpNetto({ winst: w, urencriterium: true, starter: false }, IB2027);
    assert.equal(cijfer(b.netto), Math.round(r.netto)); assert.equal(cijfer(b.maand), Math.round(r.netto / 12));
    assert.ok(Math.abs(cijfer(b.winst) - cijfer(b.ib) - cijfer(b.zvw) - cijfer(b.netto)) <= 1, `optelling bij ${w}`);
  }
});

test('stijl: apple.css op elke pagina, home.css alleen op de homepage', () => {
  // Zonder spaties vergelijken: de layout perst de CSS in.
  const pers = (t) => t.replace(/\s+/g, '');
  const pagina = (path) => pers(layout({ path, title: 'T', description: 'D', body: '<h1>x</h1>' }));
  const kiezen = pagina('/boekhoudprogramma-kiezen/'), start = pagina('/');
  assert.ok(start.includes('.hs-terra{') && !kiezen.includes('.hs-terra{'));
  for (const h of [start, kiezen]) assert.ok(h.includes('main:not(.full)'), 'apple.css ontbreekt');
  assert.match(lees('src/assets/css/home.css') + lees('src/assets/css/apple.css'), /prefers-reduced-motion/);
});
