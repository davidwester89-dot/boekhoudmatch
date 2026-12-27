// Elke lastmod-lift vereist dateModified = PUSH_DATE, ook op templates die eerder geen dateModified hadden (SEO-les 19-11 / 23-11).
// Zonder PUSH_DATE/BUILD_DATE (zoals pages.yml): gebruik vandaag in Europe/Amsterdam. 0 lifts = vacuüm groen. De lastmod⇒dateModified-check zelf blijft hard.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const amsterdamToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());
const PUSH = process.env.PUSH_DATE || process.env.BUILD_DATE || amsterdamToday();
const fixture = mkdtempSync(join(tmpdir(), 'bm-datemodified-lastmod-'));
after(() => rmSync(fixture, { recursive: true, force: true }));

const dateModifieds = (html) => {
  const out = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (typeof o.dateModified === 'string') out.push(o.dateModified.slice(0, 10));
    for (const v of Object.values(o)) walk(v);
  };
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    walk(JSON.parse(m[1]));
  }
  return out;
};

test('elke pagina met lastmod = PUSH_DATE heeft dateModified = PUSH_DATE', () => {
  assert.match(PUSH, /^\d{4}-\d{2}-\d{2}$/, 'PUSH_DATE of BUILD_DATE ongeldig');
  for (const file of ['build.mjs', 'package.json', 'src', 'content', 'scripts']) cpSync(file, join(fixture, file), { recursive: true });
  execSync('node build.mjs', { cwd: fixture, stdio: 'ignore', env: { ...process.env, BUILD_DATE: PUSH, PUSH_DATE: PUSH, SHOW_SLOTS: process.env.SHOW_SLOTS ?? '0' } });
  const sm = readFileSync(join(fixture, 'dist/sitemap.xml'), 'utf8');
  const pages = [...sm.matchAll(/<loc>https:\/\/boekhoudmatch\.nl([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod>/g)];
  const lifted = pages.filter(([, , last]) => last === PUSH);
  const missing = [];
  for (const [, path, last] of lifted) {
    const file = path === '/' ? join(fixture, 'dist/index.html') : join(fixture, 'dist', path, 'index.html');
    const dms = dateModifieds(readFileSync(file, 'utf8'));
    if (!dms.includes(last)) missing.push(`${path}: lastmod ${last}, dateModified ${dms.join('/') || 'ontbreekt'}`);
  }
  assert.equal(missing.length, 0, missing.join('\n'));
});
