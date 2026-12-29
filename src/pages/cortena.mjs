// /cortena/: partnerpagina over factuurverwerking (28-12-2026). Zoekwoorden (Ahrefs NL, 28-12): 'factuurverwerking automatiseren' >100,
// 'automatische factuurverwerking' >100, 'exact online factuurverwerking' >100. Alleen feiten van cortena.ai; geen boekhoudpakket en dus niet in de match.
import { AUTEUR } from '../auteurs.mjs';
import { SITE, esc, faqSchema } from '../layout.mjs';
import { CORTENA, cortenaKnop } from '../lib/factuurverwerking.mjs';
import { PTAG } from '../lib/weergave.mjs';

const UPDATED = '2026-12-29';
const faq = [
  ['Is Cortena een boekhoudprogramma?', 'Nee. Cortena verwerkt facturen en werkt naast je boekhoudprogramma. Je boekhouding, btw-aangifte en jaarcijfers blijven in bijvoorbeeld Exact Online of Twinfield.'],
  ['Wat kost Cortena?', 'Er staat geen prijs op de site. Je krijgt een offerte op basis van je aantal facturen per maand, het aantal bedrijven en de software die je gebruikt. Volgens Cortena heb je die binnen een werkdag na een gesprek van 30 minuten.'],
  ['Werkt Cortena met Exact Online?', 'Ja. Cortena leest je leveranciers, grootboekrekeningen, btw-codes en kostenplaatsen uit Exact Online. Goedgekeurde facturen gaan als batch terug, waarna je team ze in Exact importeert en boekt. Een directe koppeling met één klik staat nog op de planning.'],
  ['Boekt Cortena facturen zonder dat ik het zie?', 'Nee. Cortena doet een voorstel en je team keurt het goed. Je bepaalt zelf wie welke facturen moet goedkeuren.'],
  ['Is Cortena geschikt voor zzp\'ers?', 'Meestal niet. Met een paar bonnen en facturen per maand heb je genoeg aan een gewoon boekhoudprogramma. Doe de <a href="/boekhoudprogramma-kiezen/">match</a> om te zien welk pakket past.'],
];

const body = `
<h1>Cortena: factuurverwerking automatiseren naast je boekhoudprogramma</h1>
<p class="lead">Cortena leest je inkoopfacturen, stelt de boeking voor en laat je team goedkeuren. Voor bedrijven die werken met Exact Online, Twinfield, DATEV of Business Central.</p>
<p class="post-meta">Door ${AUTEUR}</p>
<h2>In het kort</h2>
<div class="vhead big"><img src="/logos/${CORTENA.logo}.webp" width="160" height="48" alt="${CORTENA.naam}" decoding="async">${PTAG}</div>
<dl class="vfacts wide"><dt>Wat het is</dt><dd>Software voor factuurverwerking met AI, geen boekhoudprogramma</dd><dt>Voor wie</dt><dd>Mkb, financeteams en accountantskantoren</dd><dt>Werkt met</dt><dd>${esc(CORTENA.koppelingen)}</dd><dt>Prijs</dt><dd>Op aanvraag, met een offerte op maat</dd><dt>Proberen</dt><dd>Demo en een pilot met je eigen facturen</dd><dt>Gegevens</dt><dd>Opgeslagen in Duitsland</dd></dl>
${cortenaKnop('cortena_top')}

<h2>Hoe werkt automatische factuurverwerking met Cortena?</h2>
<ol>
<li><strong>Facturen komen binnen</strong> via e-mail, door ze te uploaden of als e-factuur (UBL). Dubbele facturen worden herkend.</li>
<li><strong>Elke regel krijgt een voorstel</strong> met grootboekrekening, btw-code en kostenplaats. Cortena gebruikt daarvoor je eigen rekeningschema en leert van eerdere boekingen.</li>
<li><strong>Je team keurt goed.</strong> Je stelt zelf in wie wat goedkeurt, bijvoorbeeld boven een bepaald bedrag.</li>
<li><strong>De factuur gaat naar je boekhouding</strong>, met het originele document erbij.</li>
</ol>
<p>Cortena helpt ook bij verkoopfacturen, declaraties en het koppelen van betalingen aan facturen.</p>

<h2>Factuurverwerking in Exact Online, Twinfield en Business Central</h2>
<p>De koppeling verschilt per programma. Vraag daarom in de demo hoe het in jouw administratie werkt.</p>
<ul>
<li><strong>Exact Online:</strong> goedgekeurde facturen gaan als batch naar Exact. Je team importeert en boekt ze daar. Een directe koppeling met één klik is er nog niet.</li>
<li><strong>Twinfield:</strong> Cortena maakt eerst een voorlopige boeking in het inkoopdagboek. Na goedkeuring wordt dezelfde boeking definitief.</li>
<li><strong>Business Central:</strong> goedgekeurde inkoop- en verkoopfacturen gaan klaar om te boeken naar Business Central.</li>
</ul>
<p>Heb je meerdere bedrijven, dan verwerk je ze samen in Cortena, elk met een eigen rekeningschema en eigen regels. Zoek je nog een boekhoudprogramma? Bekijk dan <a href="/exact/">Exact: prijzen en pakketten</a> of <a href="/boekhoudprogramma-bv/">boekhoudprogramma's voor een bv</a>.</p>

<h2>Een voorbeeld</h2>
<p>Stel, je bedrijf krijgt 400 inkoopfacturen per maand en twee mensen verwerken die in Exact Online. Kost elke factuur 4 minuten overtypen en rondsturen, dan is dat bijna 27 uur per maand. Gaat dat met een voorstel dat je alleen controleert naar 1 minuut, dan blijft er bijna 7 uur over. Reken dit na met je eigen aantallen voordat je een offerte vergelijkt.</p>

<div class="grid cards two">
<div class="card"><h2 class="h3">Voor wie wel</h2><ul><li>Je verwerkt elke maand veel inkoopfacturen.</li><li>Meerdere mensen moeten facturen goedkeuren.</li><li>Je hebt meerdere bedrijven of administraties.</li></ul></div>
<div class="card"><h2 class="h3">Voor wie niet</h2><ul><li>Je bent zzp'er met een paar facturen per maand.</li><li>Je zoekt een boekhoudprogramma met btw-aangifte.</li><li>Je wilt vooraf een vaste prijs zien.</li></ul></div>
</div>

<h2>Veelgestelde vragen over Cortena</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${a}</p>`).join('\n')}
${cortenaKnop('cortena_onder')}
<h2 id="bronnen" class="bronregel">Bronnen</h2>
<ul class="sources">${CORTENA.bronnen.map((b) => `<li><a href="${b.url}" rel="nofollow noopener" data-vendor="${CORTENA.naam}">${esc(b.titel)}</a></li>`).join('')}</ul>
`;

export default {
  path: CORTENA.path, title: 'Cortena: factuurverwerking automatiseren | BoekhoudMatch', ogTitle: 'Cortena: factuurverwerking automatiseren', og: 'vendor-cortena',
  description: 'Cortena automatiseert je factuurverwerking naast Exact Online, Twinfield, DATEV of Business Central. Lees hoe het werkt, voor wie het past en wat het kost.',
  crumb: CORTENA.naam, parents: [['/boekhoudprogramma-vergelijken/', 'Vergelijken']], navPath: '/boekhoudprogramma-vergelijken/', updated: UPDATED, stamp: { checked: CORTENA.gecontroleerd, updated: UPDATED },
  body, schema: [
    { '@context': 'https://schema.org', '@type': 'Service', name: CORTENA.naam, url: 'https://cortena.ai/nl', serviceType: 'Factuurverwerking', mainEntityOfPage: { '@type': 'WebPage', '@id': SITE.domain + CORTENA.path, dateModified: UPDATED } },
    faqSchema(faq),
  ],
};
