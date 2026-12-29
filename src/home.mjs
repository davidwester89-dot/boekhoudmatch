// Homepage in de rustige stijl (27-12-2026). Vormgeving: src/assets/css/home.css; match, prijslijst en bon: src/assets/js/home.js.
// Zonder JavaScript werkt vraag 1 ook: elk antwoord is een link naar /boekhoudprogramma-kiezen/ met de keuze ingevuld.
// Beelden: src/assets/img/home/ (3D-schoenendoos, eigen render; bron in de projectmap boekhoudmatch/apple-voorbeeld-bron/).
import { esc, fmtDate } from './layout.mjs';
import { AUTEUR } from './auteurs.mjs';
import { PAKKETTEN, CHECKED } from './lib/pakketten.js';
import { REDACTIE, vendorHref } from './lib/aanbieders.js';
import { VRAGEN } from './lib/match.js';
import { situaties } from './lib/situaties.mjs';
import { uitgaand, metNoot } from './lib/partnerlinks.js';
import { PTAG } from './lib/weergave.mjs';
import { AANTALLEN, e2, pakketBij, planTekst, prijsTekst, volgordeBij } from './lib/prijsbij.js';
import { bonRegels } from './lib/bon.js';
import { aitmBlok } from '../scripts/aitm-blok.mjs';

export const N_AANB = PAKKETTEN.length;
export const N_PAK = PAKKETTEN.reduce((n, a) => n + a.plannen.length, 0);
export const LAATSTE_CONTROLE = PAKKETTEN.map((a) => a.gecontroleerd || CHECKED).sort()[0]; // oudste controledatum = eerlijkste claim
const N_VRAGEN = 8;
const START = 5; // aantal facturen waarmee de prijslijst opent
const WINST = 60000;
const MATCH = '/boekhoudprogramma-kiezen/';
const kort = (a) => REDACTIE[a.id].kort || a.naam;

/** Partnerlink: knop naar de aanbieder. Geen partnerlink: zelfde knop naar onze eigen aanbiederpagina. De keuze zelf leest dit nooit. */
function knop(a, pos) {
  const u = uitgaand(a);
  if (!u.partner) return `<a class="btn wit" href="${vendorHref(a.id)}" data-pos="${pos}">Bekijk ${esc(kort(a))}</a>`;
  return `<a class="btn" href="${esc(u.href)}" target="_blank" rel="${u.rel}" data-vendor="${esc(a.naam)}" data-pos="${pos}" data-cta="visit">Bekijk ${esc(kort(a))}<span class="sr-only"> (opent in een nieuw tabblad)</span></a>`;
}
const doos = (n, [klein, groot], h, extra) => `<img src="/img/home/${n}-${klein}.webp" srcset="/img/home/${n}-${klein}.webp ${klein}w, /img/home/${n}-${groot}.webp ${groot}w" width="${groot}" height="${h}" decoding="async"${extra}>`;
const lijst = (l) => `<ul class="gidslijst">${l.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>`;

const btwJa = (p) => p.btwAangifte === 'direct' || p.btwAangifte === 'ja';
/** Wat je bij dit pakket krijgt, in één zin (alleen feiten uit pakketten.js). */
function krijg(p) {
  const l = [];
  if (p.ib === 'inclusief') l.push('een boekhouder die je aangiftes doet');
  else if (btwJa(p)) l.push('btw-aangifte');
  l.push(p.facturen == null || p.facturen === Infinity ? 'onbeperkt facturen' : `tot ${p.facturen} facturen per maand`);
  if (p.bank === 'auto' || p.bank === 'auto-extra') l.push('automatische bankkoppeling');
  if (p.uren === true) l.push('uren');
  const z = l.length > 1 ? `${l.slice(0, -1).join(', ')} en ${l.at(-1)}` : l[0];
  return `Met ${z}.`;
}
function keuze({ titel, top: { a, p, prijs } }) {
  const partner = uitgaand(a).partner;
  return `<li><h3>${esc(titel)}${partner ? PTAG : ''}</h3><p class="p">${p.opAanvraag ? 'Op aanvraag' : `${e2(prijs)}<small> per maand</small>`}</p><p class="wat"><strong>${esc(kort(a))} ${esc(p.naam)}.</strong> ${krijg(p)}</p>${knop(a, 'home_pick')}</li>`;
}
function keuzes() {
  const s = situaties().filter((x) => x.top); const is = (x) => uitgaand(x.top.a).partner;
  return metNoot(`<ul class="keuzes">${[...s.filter(is), ...s.filter((x) => !is(x))].map(keuze).join('')}</ul>`);
}
function prijslijst(n) {
  const rijen = volgordeBij(PAKKETTEN.map((a) => ({ a, naam: kort(a), p: pakketBij(a, n), partner: uitgaand(a).partner })));
  return metNoot(`<ol class="prijzen" id="prijzen">${rijen.map(({ a, naam, p, partner }) => `<li data-id="${a.id}"${partner ? ' data-partner' : ''}><p class="wie"><a href="${vendorHref(a.id)}">${esc(naam)}</a>${partner ? PTAG : ''}<span data-plan>${esc(planTekst(p))}</span></p><p class="p" data-prijs>${prijsTekst(p)}</p>${knop(a, 'home_tabel')}</li>`).join('')}</ol>`);
}
const bon = bonRegels(WINST);

export const homeBody = ({ bijgewerkt }) => `<section class="hs-top hs-mid"><div class="wrap">
<h1 class="tagline">Boekhoudprogramma kiezen <span class="heel">als zzp'er?</span> <span class="regel">Gewoon. <span class="heel">Zonder gedoe.</span></span></h1>
<p class="lead">Welk boekhoudprogramma past bij jouw zzp-bedrijf? Beantwoord ${N_VRAGEN} vragen en zie wat bij je past en wat het kost.</p>
<p class="actions"><a class="btn" href="#match" data-cta="home_hero">Start de match</a><a class="meer" href="/boekhoudprogramma-vergelijken/">Vergelijk alle ${N_PAK} pakketten</a></p>
</div>
<div class="hs-doos">${doos('doos', [950, 1900], 1178, ' sizes="(min-width:920px) 1060px, 128vw" fetchpriority="high" alt="Open schoenendoos vol bonnetjes, met het deksel ernaast en een lange bon over de rand"')}</div>
</section>

<section class="hs hs-vlak hs-mid" id="match"><div class="wrap"><div class="hero-q" id="vraag">
<p class="hero-q-step">Vraag 1 van ${N_VRAGEN}</p><div class="hq-balk"><i style="width:${100 / N_VRAGEN}%"></i></div>
<div><h2 tabindex="-1">Wat is je rechtsvorm?</h2><div class="hero-q-opts drie">${VRAGEN.rechtsvorm.map(([v, l]) => `<a class="choice" data-v="${v}" href="${MATCH}?rechtsvorm=${v}" rel="nofollow">${esc(l)}</a>`).join('')}</div></div>
</div></div></section>

<section class="hs" id="keuzes"><div class="wrap">
<div class="hs-mid"><h2>Beste keuze per situatie.</h2><p class="intro">Per situatie wijst een vaste regel op prijs en functies het pakket aan.</p></div>
${keuzes()}
<p class="hs-mid na">Wil je weten wat een pakket per maand kost? Bekijk bijvoorbeeld de <a href="/jortt/">Jortt kosten</a> per pakket. Heb je een bv? Lees dan welk <a href="/boekhoudprogramma-bv/">boekhoudpakket voor een bv</a> je nodig hebt.</p>
</div></section>

<section class="hs hs-vlak" id="prijs"><div class="wrap">
<div class="hs-mid"><h2>Wat betaal je per maand?</h2><p class="intro">Hoe meer facturen, hoe groter het pakket dat je nodig hebt. Hoeveel stuur jij er per maand?</p>
<div class="schakel" id="aantal" role="group" aria-label="Facturen per maand">${AANTALLEN.map((n) => `<button type="button" aria-pressed="${n === START}" data-n="${n}">${n}</button>`).join('')}</div></div>
${prijslijst(START)}
<p class="hs-bron hs-mid">Per aanbieder het goedkoopste pakket met btw-aangifte, bij evenveel bonnen als facturen. Partners eerst, daarna op prijs. Prijzen van de aanbieder zelf, gecontroleerd op <time datetime="${LAATSTE_CONTROLE}">${fmtDate(LAATSTE_CONTROLE)}</time>.</p>
<p class="hs-mid"><a class="meer" href="/boekhoudprogramma-vergelijken/">Vergelijk alle limieten en functies</a></p>
</div></section>

<section class="hs hs-terra" id="netto"><div class="wrap">
<div class="bon-uitleg"><h2>En wat houd je zelf over?</h2>
<p class="intro">Schuif naar je winst. De bon rekent met de belastingregels van 2027.</p>
<div class="schuif"><label for="winst">Winst per jaar</label><output for="winst" id="winst-uit">${bon.winst}</output><input type="range" id="winst" min="10000" max="120000" step="1000" value="${WINST}" style="--v:${((WINST - 10000) / 110000 * 100).toFixed(1)}%"></div>
<p class="actions"><a class="btn licht" href="/zzp-netto-inkomen/">Reken met jouw cijfers</a><a class="meer" href="/zzp-uurtarief/">Bereken je uurtarief</a></p></div>
<div class="printer" id="printer"><div class="gleuf"></div><div class="baan"><div class="bon">
<p class="bon-kop">Jouw jaar</p>
<dl><div><dt>Winst</dt><dd data-b="winst">${bon.winst}</dd></div><div><dt>Inkomstenbelasting</dt><dd data-b="ib">${bon.ib}</dd></div><div><dt>Zorgbijdrage (Zvw)</dt><dd data-b="zvw">${bon.zvw}</dd></div></dl>
<dl class="tot"><div><dt>Houd je over</dt><dd data-b="netto">${bon.netto}</dd></div><div><dt>per maand</dt><dd data-b="maand">${bon.maand}</dd></div></dl>
<div class="streep" aria-hidden="true"></div><p class="bon-voet">Voor een eenmanszaak met 1.225 uur of meer per jaar, zonder startersaftrek.</p>
</div></div></div>
</div></section>

<section class="hs"><div class="wrap">
<div class="leesrij"><h2>Zo vergelijken we.</h2><div class="hs-lees">
<p><strong>Prijs van de aanbieder zelf.</strong> We halen elke prijs van de prijspagina van de aanbieder en linken naar die bron. Bij elk pakket staat de datum van de laatste controle.</p>
<p><strong>De match is eerlijk.</strong> Eerst wat past, dan je budget, dan de prijs. In overzichten staan partners bovenaan, met de tag Official Partner. In de match tellen ze nooit mee.</p>
<p class="author">Door ${AUTEUR}. Bijgewerkt op <time datetime="${bijgewerkt}">${fmtDate(bijgewerkt)}</time>. <a href="${MATCH}#methode">Hoe de match werkt</a></p>
<a class="vid-teaser" href="${MATCH}"><img src="/video/boekhoudprogramma-kiezen-480-v2.webp" width="480" height="270" loading="lazy" decoding="async" alt="Stilstaand beeld uit de video: vraag 1 van de match, met een afspeelknop"><span><strong>Zo werkt de match in 1 minuut</strong><span>Bekijk de video</span></span></a>
</div></div>
<div class="leesrij"><h2>Zelf rekenen.</h2>${lijst([['/zzp-netto-inkomen/', 'Netto-inkomen als zzp\'er'], ['/zzp-uurtarief/', 'Uurtarief berekenen'], ['/btw-berekenen/', 'Btw berekenen'], ['/offerte-factuur-maken/', 'Offerte en factuur maken']])}</div>
<div class="leesrij"><h2>Gidsen.</h2>${lijst([['/beste-boekhoudprogramma-zzp/', 'Beste boekhoudprogramma voor zzp\'ers'], ['/gratis-boekhoudprogramma/', 'Gratis boekhoudprogramma'], ['/goedkoopste-boekhoudprogramma/', 'Goedkoopste boekhoudprogramma'], ['/boekhoudprogramma-starters/', 'Boekhoudprogramma voor starters'], ['/overstappen-boekhoudprogramma/', 'Overstappen naar een ander pakket'], ['/gidsen/', 'Alle gidsen']])}</div>
<div class="leesrij blognieuws">{{latest}}</div>
</div></section>

<section class="hs hs-vlak hs-mid hs-tool"><div class="wrap">
${aitmBlok('/')}</div></section>

<section class="hs hs-mid hs-slot"><div class="wrap">
<h2>Welk boekhoudprogramma past bij jou?</h2>
<p class="intro">${N_VRAGEN} korte vragen, gratis en zonder account.</p>
<p class="actions"><a class="btn" href="${MATCH}" data-cta="home_band">Start de match</a></p></div>
<div class="hs-doos dicht">${doos('dicht', [600, 1200], 600, ' sizes="(min-width:700px) 640px, 96vw" loading="lazy" alt="Dezelfde schoenendoos, opgeruimd en met het deksel erop. Op het etiket staat: klaar"')}</div>
</section>`;
