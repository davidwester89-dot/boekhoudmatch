// Homepage: de match in acht schermen, de prijslijst per aantal facturen en de bon met je netto-inkomen.
// Zelfde vragen, regels en cijfers als /boekhoudprogramma-kiezen/ en /zzp-netto-inkomen/. De antwoorden blijven in de browser.
import { PAKKETTEN } from './lib/pakketten.js';
import { match, VRAGEN } from './lib/match.js';
import { REDACTIE, vendorHref } from './lib/aanbieders.js';
import { metNoot, uitgaand } from './lib/partnerlinks.js';
import { e2, pakketBij, planTekst, prijsTekst, volgordeBij } from './lib/prijsbij.js';
import { bonRegels } from './lib/bon.js';
import { track } from './consent.js';

const $ = (id) => document.getElementById(id);
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = Object.fromEntries(PAKKETTEN.map((a) => [a.id, a]));
const kort = (a) => REDACTIE[a.id].kort || a.naam;
const veilig = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const LOGO = Object.fromEntries([...document.querySelectorAll('#prijzen li')].map((li) => [li.dataset.id, li.querySelector('.mlogo')?.outerHTML || ''])); // merklogo's staan al in de prijslijst
const LABEL = document.querySelector('.ptag')?.outerHTML || '';

// ---- De match ----
const STAPPEN = [
  ['rechtsvorm', 'Wat is je rechtsvorm?'],
  ['facturen', 'Hoeveel facturen stuur je per maand?'],
  ['uitgaven', 'Hoeveel bonnen heb je per maand?', 'Tel inkoopfacturen mee. Denk aan abonnementen, tanken, materiaal en telefoon.'],
  ['btw', 'Doe je btw-aangifte?'],
  ['bank', 'Wil je je bank automatisch koppelen?'],
  ['extra', 'Wat wil je er ook mee doen?', 'Je mag er meer kiezen, of niets.'],
  ['ib', 'Hoe doe je je aangifte inkomstenbelasting?'],
  ['budget', 'Wat mag het per maand kosten?', 'Bedragen zonder btw.'],
];
const EXTRA = [['offertes', 'Offertes maken'], ['uren', 'Uren of projecten bijhouden']];
const vak = $('vraag'); const begin = vak.innerHTML;
let a = {}; let stap = 0; let gestart = false; let geteld = false;

const waarde = (v) => (v === Infinity ? 'geen' : String(v));
function vraag() {
  if (!stap) { vak.innerHTML = begin; return; }
  const [id, titel, uitleg] = STAPPEN[stap];
  const opties = id === 'extra' ? EXTRA : VRAGEN[id];
  const aan = (v) => (id === 'extra' ? (a.extra || []).includes(v) : a[id] === waarde(v));
  vak.innerHTML = `<p class="hero-q-step">Vraag ${stap + 1} van ${STAPPEN.length}</p><div class="hq-balk"><i style="width:${(stap + 1) / STAPPEN.length * 100}%"></i></div>`
    + `<div class="hq-in"><h2 tabindex="-1">${titel}</h2>${uitleg ? `<p class="hq-uitleg">${uitleg}</p>` : ''}<div class="hero-q-opts${opties.length % 3 ? '' : ' drie'}">${opties.map(([v, l]) => `<button type="button" class="choice" data-v="${waarde(v)}" aria-pressed="${aan(v)}">${veilig(l[0].toUpperCase() + l.slice(1))}</button>`).join('')}</div></div>`
    + `<div class="hq-onder">${id === 'extra' ? '<button type="button" class="btn" data-verder>Verder</button>' : ''}<button type="button" class="linkbtn" data-terug>Vorige vraag</button></div>`;
}
/** Knop bij een uitslag. Alleen de knop kijkt of er een partnerlink is; de volgorde komt uit de match. */
function knop(aanb, cls) {
  const u = uitgaand(aanb);
  if (!u.partner) return `<a class="${cls}" href="${vendorHref(aanb.id)}" data-pos="home_match">${LOGO[aanb.id]}Bekijk ${veilig(kort(aanb))}</a>`;
  return `<a class="${cls}" href="${veilig(u.href.replace(/([?&])ws=(?=&|$)/, '$1ws=bm-home-match'))}" target="_blank" rel="${u.rel}" data-vendor="${veilig(aanb.naam)}" data-pos="home_match" data-cta="visit">${LOGO[aanb.id]}Bekijk ${veilig(kort(aanb))}<span class="sr-only"> (opent in een nieuw tabblad)</span></a>`;
}
const label = (aanb) => (uitgaand(aanb).partner ? LABEL : '');
const boven = (r) => (r.binnenBudget || r.opAanvraag ? '' : ', boven je budget');
function uitslag() {
  const v = { ...a, extra: a.extra || [] };
  const [r, ...rest] = match(PAKKETTEN, v).filter((x) => x.past);
  const q = new URLSearchParams({ ...a, offertes: v.extra.includes('offertes') ? '1' : '0', uren: v.extra.includes('uren') ? '1' : '0' }); q.delete('extra');
  const heel = `<p class="hq-heel"><a class="meer" href="/boekhoudprogramma-kiezen/?${veilig(q)}" rel="nofollow">Bekijk of bewaar je hele uitslag</a></p>`;
  const onder = '<div class="hq-onder"><button type="button" class="linkbtn" data-terug>Vorige vraag</button><button type="button" class="linkbtn" data-opnieuw>Opnieuw beginnen</button></div>';
  if (!r) vak.innerHTML = `<div class="hq-in"><p class="hero-q-step">Je uitslag</p><h2 tabindex="-1">Geen pakket past bij al je wensen.</h2><p class="hq-uitleg">In de hele uitslag zie je per aanbieder waarom, en wat het dichtst in de buurt komt.</p>${heel}</div>${onder}`;
  else {
    const aanb = byId[r.aanbieder];
    vak.innerHTML = `<div class="hq-in"><p class="hero-q-step">Jouw beste match</p><h2 tabindex="-1">${veilig(kort(aanb))} ${veilig(r.planNaam)}</h2>${label(aanb)}`
      + `<p class="hq-groot">${r.opAanvraag ? 'Op aanvraag' : r.prijs ? e2(r.prijs) : '€\u00a00'}</p><p class="hq-uitleg">${r.opAanvraag ? 'Vraag de prijs aan de aanbieder' : `per maand${boven(r)}`}</p>`
      + metNoot(`<p class="actions">${knop(aanb, 'btn')}${label(aanb) ? `<a class="meer" href="${vendorHref(aanb.id)}">Lees eerst alles over ${veilig(kort(aanb))}</a>` : ''}</p>`)
      + `<ul class="hq-punten">${r.plus.slice(0, 3).map((t) => `<li>${veilig(t)}</li>`).join('')}${r.let_op.slice(0, 2).map((t) => `<li class="op">${veilig(t)}</li>`).join('')}</ul>`
      + (rest.length ? `<p class="hq-kop">Past ook</p>${metNoot(`<ul class="hq-daarna">${rest.slice(0, 2).map((x) => { const y = byId[x.aanbieder]; return `<li><p><b>${veilig(kort(y))} ${veilig(x.planNaam)}</b>${label(y)}<span>${x.opAanvraag ? 'Prijs op aanvraag' : `${e2(x.prijs)} per maand${boven(x)}`}</span></p>${knop(y, 'btn wit')}</li>`; }).join('')}</ul>`)}` : '')
      + `${heel}</div>${onder}`;
  }
  if (gestart && !geteld) { geteld = true; track('quiz_complete', { vendor: r ? r.naam : 'geen' }); }
}
vak.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v],[data-terug],[data-opnieuw],[data-verder]');
  if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (b.dataset.v) {
    if (e.isTrusted && !gestart) { gestart = true; track('quiz_start', {}); }
    const id = STAPPEN[stap][0];
    if (id === 'extra') { // meer keuzes mogelijk: blijf op deze vraag
      const s = new Set(a.extra || []); if (!s.delete(b.dataset.v)) s.add(b.dataset.v);
      a.extra = [...s]; b.setAttribute('aria-pressed', String(s.has(b.dataset.v))); return;
    }
    a[id] = b.dataset.v; stap += 1;
  } else if ('verder' in b.dataset) stap += 1;
  else if ('terug' in b.dataset) stap -= 1;
  else { a = {}; stap = 0; }
  if (stap < STAPPEN.length) vraag(); else uitslag();
  vak.querySelector('h2').focus({ preventScroll: true });
  if (vak.getBoundingClientRect().top < 56 || stap === STAPPEN.length) $('match').scrollIntoView();
});

// ---- Prijslijst: kies een aantal facturen, de prijzen lopen mee en de rijen schuiven naar hun plek ----
const ol = $('prijzen'); const knoppen = [...$('aantal').querySelectorAll('[data-n]')];
const rijen = [...ol.children].map((li) => ({ li, aanb: byId[li.dataset.id], naam: kort(byId[li.dataset.id]), partner: 'partner' in li.dataset }));
knoppen.forEach((k) => k.addEventListener('click', () => {
  knoppen.forEach((x) => x.setAttribute('aria-pressed', String(x === k)));
  const was = new Map(rijen.map((r) => [r.li, r.li.getBoundingClientRect().top]));
  for (const r of rijen) {
    r.p = pakketBij(r.aanb, Number(k.dataset.n));
    const prijs = r.li.querySelector('[data-prijs]'); const t = prijsTekst(r.p);
    if (prijs.textContent !== t) { prijs.textContent = t; if (!rustig) prijs.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 }); }
    r.li.querySelector('[data-plan]').textContent = planTekst(r.p);
  }
  ol.append(...volgordeBij(rijen).map((r) => r.li));
  if (rustig) return;
  for (const { li } of rijen) {
    const d = was.get(li) - li.getBoundingClientRect().top;
    if (d) li.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
}));

// ---- De bon ----
const winst = $('winst'); const printer = $('printer');
const toonBon = () => {
  const r = bonRegels(Number(winst.value));
  winst.style.setProperty('--v', `${(winst.value - winst.min) / (winst.max - winst.min) * 100}%`);
  winst.setAttribute('aria-valuetext', r.winst); $('winst-uit').textContent = r.winst;
  printer.querySelectorAll('[data-b]').forEach((x) => { x.textContent = r[x.dataset.b]; });
};
winst.addEventListener('input', toonBon);
let gerekend = false;
winst.addEventListener('change', (e) => { if (e.isTrusted && !gerekend) { gerekend = true; track('calculator_use', { tool_name: 'home_bon' }); } });
toonBon();
if (!rustig && 'IntersectionObserver' in window && printer.getBoundingClientRect().top > innerHeight) {
  printer.classList.add('leeg');
  const kijk = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { printer.classList.remove('leeg'); kijk.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
  kijk.observe(printer);
}
