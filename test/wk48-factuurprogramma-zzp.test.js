// wk48 batch 3 (push 30-11): nieuwe gids /factuurprogramma-zzp/. Eigen bouwmap, zodat er geen race is met andere tests.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const fx = mkdtempSync(join(tmpdir(), 'bm-factuurprogramma-'));
after(() => rmSync(fx, { recursive: true, force: true }));
for (const f of ['build.mjs', 'package.json', 'src', 'content']) cpSync(f, join(fx, f), { recursive: true });
execSync('node build.mjs', { cwd: fx, stdio: 'ignore', env: { ...process.env, BUILD_DATE: process.env.BUILD_DATE || '2026-11-30', PUSH_DATE: process.env.PUSH_DATE || '2026-11-30', SHOW_SLOTS: '0' } });
const PUSH = '2026-11-30';
const page = (p) => readFileSync(join(fx, 'dist', p, 'index.html'), 'utf8');
const sitemap = () => readFileSync(join(fx, 'dist/sitemap.xml'), 'utf8');
const lastmod = (p) => sitemap().match(new RegExp(`<loc>[^<]+${p.replace(/[/]/g, '\\/')}</loc><lastmod>([^<]+)</lastmod>`))?.[1];
const tekst = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('factuurprogramma-zzp: title, meta, H1, byline Redactie, datums = pushdag', () => {
  const h = page('factuurprogramma-zzp');
  const title = h.match(/<title>([^<]+)<\/title>/)[1];
  assert.ok(title.startsWith('Factuurprogramma zzp: gratis en betaald vergeleken'));
  const desc = h.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(desc.length >= 120 && desc.length <= 155, 'meta ' + desc.length);
  assert.match(h, /<h1>Factuurprogramma voor zzp'ers: welke past bij jou\?<\/h1>|<h1>Factuurprogramma voor zzp&#39;ers: welke past bij jou\?<\/h1>/);
  assert.match(h, /Door <a href="\/over\/">Redactie BoekhoudMatch<\/a>/);
  assert.match(h, /"datePublished":"2026-11-30"/);
  for (const d of [...h.matchAll(/"dateModified":"([^"]+)"/g)].map((m) => m[1])) assert.equal(d, PUSH);
  assert.equal(lastmod('/factuurprogramma-zzp/'), PUSH);
  assert.match(h, new RegExp(`datetime="${PUSH}"`));
});

test('factuurprogramma-zzp: H2-opzet, tabel uit pakketten.js, 700–1200 woorden', () => {
  const h = page('factuurprogramma-zzp');
  const h2 = [...h.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
  for (const k of ['Factuurprogramma of boekhoudprogramma?', 'Gratis factureren: wat kan wel en niet', 'Factuurprogramma&#39;s vergeleken', 'Waar let je op bij een factuurprogramma?', 'E-factuur en Peppol', 'Zo kies je', 'Bronnen'])
    assert.ok(h2.some((x) => x.replace(/'/g, '&#39;') === k || x === k), 'H2 ' + k + ' in ' + h2.join(' | '));
  assert.match(h, /aria-label="Factuurprogramma&#39;s"|aria-label="Factuurprogramma's"/);
  for (const r of ['e-Boekhouden.nl', 'Moneybird', 'Jortt', 'SnelStart', 'Tellow']) assert.match(h, new RegExp(`<th scope="row"><a href="[^"]+">${r.replace('.', '\\.')}`));
  const m = JSON.parse(h.match(/"wordCount":(\d+)/) ? `{"w":${h.match(/"wordCount":(\d+)/)[1]}}` : '{"w":0}').w;
  assert.ok(m >= 700 && m <= 1200, 'woorden ' + m);
});

test('factuurprogramma-zzp: geen nieuwe CTA/partnerknop (E-CTA-1 golf 3), geen Black Friday, huisregels', () => {
  const h = page('factuurprogramma-zzp');
  const main = h.slice(h.indexOf('<article'), h.indexOf('</article>'));
  assert.doesNotMatch(main, /sponsored/);
  assert.doesNotMatch(main, /jf79\.net|bdt9\.net|awin1\.com/);
  assert.doesNotMatch(main, /class="[^"]*(vendor-out|match-cta|keuzebox|e-cta)/);
  const t = tekst(main);
  assert.doesNotMatch(t, /black friday|cyber monday|welkomstactie|50% korting/i);
  assert.doesNotMatch(t, /\b(volgens|aldus)\b/i);
  assert.doesNotMatch(t, /reddit|billit|lucy|wefact/i);
  assert.doesNotMatch(t, /disclaimer/i);
  for (const u of ['/boekhoudprogramma-kiezen/', '/boekhoudprogramma-vergelijken/', '/offerte-factuur-maken/', '/gratis-boekhoudprogramma/', '/voorschotfactuur-maken/', '/kor-boekhoudprogramma/', '/blog/boekhoudprogramma-peppol/', '/blog/verplichte-e-factuur-2030/', '/jortt/', '/moneybird/', '/e-boekhouden/'])
    assert.match(main, new RegExp(`href="${u}"`), u);
});

test('inlinks 30-11: offerte-factuur-maken en gratis-boekhoudprogramma linken naar de gids en tillen L7', () => {
  for (const p of ['offerte-factuur-maken', 'gratis-boekhoudprogramma', 'gidsen']) {
    const h = page(p);
    assert.match(h, /href="\/factuurprogramma-zzp\/"/, p);
    assert.equal(lastmod(`/${p}/`), PUSH, p + ' lastmod');
    const ld = [...h.matchAll(/"dateModified":"([^"]+)"/g)].map((m) => m[1]);
    assert.ok(ld.length >= 1, p + ' dateModified aanwezig');
    for (const d of ld) assert.equal(d, PUSH, p + ' dateModified');
    assert.match(h, new RegExp(`datetime="${PUSH}"`), p + ' zichtbare datum');
  }
});
