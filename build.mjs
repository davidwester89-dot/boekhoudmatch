import { subidsPerPagina } from './src/subid-per-pagina.mjs';
import { nuchterDatum } from './src/nuchter-datums.mjs';
import { vulAuteur } from './src/auteurs.mjs';
import { kleedAan } from './src/aankleding.mjs';
import { ICONEN } from './src/aankleding.config.mjs';
import { mkdirSync, writeFileSync, readFileSync, cpSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { layout, SITE, RELATED } from './src/layout.mjs';
import { partnerNoten } from './src/lib/partnerlinks.js';
import zzpnetto from './src/pages/zzpnetto.mjs';
import uurtarief from './src/pages/uurtarief.mjs';
import * as S from './src/pages/static.mjs';
import kiezen from './src/pages/kiezen.mjs';
import vergelijken from './src/pages/vergelijken.mjs';
import { aanbiederPages } from './src/pages/aanbieder.mjs';
import cortena from './src/pages/cortena.mjs';
import { gidsPages, gidsHub } from './src/pages/gids.mjs';
import { parsePost } from './src/lib/markdown.mjs';
import { postPage, blogIndex, latestHtml, feed } from './src/pages/blog.mjs';
import { REDIRECTS, redirectPage } from './src/redirects.mjs';

const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const write = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, p.endsWith('.html') ? kleedAan(vulAuteur(p, s), p.slice(OUT.length).replace(/\\/g, '/').replace(/index\.html$/, '')) : vulAuteur(p, s)); };

// Blog: content/blog/*.md → /blog/<slug>/ (nieuwste eerst). Posts met een datum in de toekomst worden overgeslagen.
const today = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const posts = readdirSync('content/blog').filter((f) => f.endsWith('.md')).sort().reverse()
  .map((f) => parsePost(f, readFileSync(join('content/blog', f), 'utf8')))
  .filter((p) => p.date <= today);
RELATED.posts = posts;
const ogKey = (p) => (existsSync(`src/assets/og/blog-${p.slug}.png`) ? `blog-${p.slug}` : 'blog');

const home = { ...S.home, body: S.home.body.replace('{{latest}}', latestHtml(posts)) };
const gidsen = gidsPages();
const pages = [home, kiezen, vergelijken, ...aanbiederPages, cortena, ...(gidsen.length ? [gidsHub(gidsen)] : []), ...gidsen, zzpnetto, uurtarief, S.btw, S.offerte, blogIndex(posts), ...posts.map((p) => postPage(p, posts, ogKey(p))),
  S.bronnen, S.over, S.privacy, S.disclaimer, S.notfound].map(nuchterDatum);

for (const p of pages) {
  const file = p.path.endsWith('.html') ? join(OUT, p.path) : join(OUT, p.path, 'index.html');
  write(file, subidsPerPagina(partnerNoten(layout(p)), p.path)); // subID per pagina (7-12)
}

// assets
cpSync('src/assets/js', join(OUT, 'js'), { recursive: true });
cpSync('src/lib', join(OUT, 'js/lib'), { recursive: true, filter: (f) => !f.endsWith('.mjs') });
cpSync('src/assets/og', join(OUT, 'og'), { recursive: true });
cpSync('src/assets/fonts', join(OUT, 'fonts'), { recursive: true });
cpSync('src/assets/logos', join(OUT, 'logos'), { recursive: true });
cpSync('src/assets/video', join(OUT, 'video'), { recursive: true });
if (existsSync('src/assets/img')) cpSync('src/assets/img', join(OUT, 'img'), { recursive: true });
for (const f of ICONEN) cpSync(`scripts/merken/${f}`, join(OUT, 'img/merken', f)); // iconen in het gidsenoverzicht
cpSync('src/assets/icons', OUT, { recursive: true });

// Offerte- en factuurtool hergebruiken, zonder externe Google Fonts (privacy, geen derde partijen)
let ok = readFileSync('src/vendor/offerteklav.html', 'utf8');
ok = ok.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\s*/g, '');
ok = ok.replace('<title>', '<meta name="robots" content="noindex">\n<title>');
ok = ok.replace('</head>', () => `<style>${readFileSync('src/assets/css/factuurtool.css', 'utf8')}</style>\n</head>`);
write(join(OUT, 'tools/offerteklaar.html'), ok);

// Redirects voor oude URL's (niet in pages, dus ook niet in de sitemap)
for (const r of REDIRECTS) write(join(OUT, r.from, 'index.html'), redirectPage(r));

write(join(OUT, '.nojekyll'), '');
write(join(OUT, 'site.webmanifest'), JSON.stringify({
  name: 'BoekhoudMatch', short_name: 'BoekhoudMatch', lang: 'nl', start_url: '/', display: 'standalone',
  background_color: '#ffffff', theme_color: SITE.theme,
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 1));
write(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\n# AI-zoekmachines en antwoordmachines zijn welkom\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
const urls = pages.filter((p) => !p.noindex).map((p) => `<url><loc>${SITE.domain}${p.path}</loc><lastmod>${p.updated || SITE.updated}</lastmod></url>`);
write(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
write(join(OUT, 'blog/feed.xml'), feed(posts));

const files = [];
const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => e.isDirectory() ? walk(join(d, e.name)) : files.push(join(d, e.name)));
walk(OUT);
console.log(`Built ${pages.length} pages (${posts.length} blogposts), ${files.length} files → ${OUT}/  (partnerplekken ${SITE.showSlots ? 'zichtbaar' : 'verborgen'})`);
