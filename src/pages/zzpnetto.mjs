import { SITE, field, check, slot, sourceList, webApp, faqSchema, faqHtml, fmtDate, more, volgendeStap } from '../layout.mjs';
import { SOURCES } from '../lib/constants.js';
import { jaarKeuze, cijferTabel, voorbeeldTabel } from './belastingjaar.mjs';

export const NETTO_UPDATED = '2026-12-29'; // 29-12: belastingjaar 2027 naast 2026, voorbeelden per maand

const path = '/zzp-netto-inkomen/';
const faq = [
  ['Hoeveel moet ik als zzp\'er reserveren voor belasting?', 'Dat hangt af van je winst. De tool toont het percentage van je winst dat naar inkomstenbelasting en de Zvw-bijdrage gaat. Reserveer dat deel van elke betaalde factuur (exclusief btw; de btw draag je apart af).'],
  ['Telt de arbeidskorting over mijn winst vóór of na aftrekposten?', 'Vóór. Voor ondernemers is het arbeidsinkomen de winst vóór ondernemersaftrek en mkb-winstvrijstelling (Belastingdienst). Sommige rekentools nemen de winst ná aftrek; dat geeft bij gemiddelde winsten een paar honderd euro te veel netto.'],
  ['Wat is de zelfstandigenaftrek in 2027?', '€ 900, als je aan het urencriterium van 1.225 uur per jaar voldoet en aan het begin van het jaar de AOW-leeftijd nog niet hebt bereikt. In 2026 is het € 1.200. De startersaftrek daalt van € 2.123 in 2026 naar € 10 in 2027.'],
  ['Wat is de mkb-winstvrijstelling in 2027?', '12,7% van je winst na ondernemersaftrek, net als in 2026. Je krijgt hem automatisch, ook zonder urencriterium.'],
  ['Waarom is mijn voordeel van aftrekposten beperkt bij een hoge winst?', 'Boven € 80.819 inkomen (vóór aftrekposten) krijg je in 2027 over ondernemersaftrek en mkb-winstvrijstelling maximaal 38,02% voordeel. Het verschil met het toptarief (11,48%) wordt als tariefaanpassing bijgeteld.'],
];

const body = `
<h1>Zzp bruto netto berekenen (2027)</h1>
<noscript><div class="alert">Deze rekentool heeft JavaScript nodig.</div></noscript>
<div class="grid calc">
<form class="calc-form card" id="form" novalidate>
<fieldset><legend>Je onderneming</legend>
${jaarKeuze}
${field({ name: 'omzet', label: 'Omzet (exclusief btw)', value: '72000', unit: '€/jaar' })}
${field({ name: 'kosten', label: 'Zakelijke kosten en afschrijvingen', value: '7000', unit: '€/jaar', hint: 'Exclusief btw die je terugvraagt.' })}
${check({ name: 'uren', label: 'Ik werk minstens 1.225 uur per jaar aan mijn onderneming (urencriterium)', checked: true })}
${check({ name: 'starter', label: 'Ik heb recht op startersaftrek (in 2027 nog € 10)', checked: false })}
${field({ name: 'voorz', label: 'AOV-premie en lijfrente-inleg', value: '0', unit: '€/jaar', hint: 'Aftrekbaar als inkomensvoorziening (lijfrente binnen je jaarruimte).' })}
</fieldset>
${more('Uitgangspunten', '<p>We rekenen voor iemand onder de AOW-leeftijd, zonder fiscale partner, ander inkomen of eigen woning.</p>')}
</form>
<section class="card result" id="uitkomst" aria-live="polite">
<h2>Netto per maand</h2>
<p class="big neg" id="out-netto">–</p>
<p id="out-reserve" class="sub"></p>
<table class="kv"><tbody id="out-table"></tbody></table>
${slot('boekhoudsoftware', 'partnerlink boekhoudprogramma.')}
</section>
</div>
<a class="mobilebar" href="#uitkomst"><span>Netto per maand</span><strong data-mirror></strong></a>
<p class="intro-na">Vul je omzet en kosten in. Je ziet wat je netto overhoudt en hoeveel je opzij moet zetten voor de belasting. Je kunt kiezen tussen de belastingregels van 2027 en 2026.</p>

<h2>Bruto netto zzp per maand: voorbeelden voor 2027</h2>
<p>Dit houd je per maand over van je winst, na inkomstenbelasting en Zvw. De voorbeelden gelden voor een zzp'er die het urencriterium haalt en geen startersaftrek heeft.</p>
${voorbeeldTabel()}
<p>De verschillen tussen 2026 en 2027 zijn klein: de zelfstandigenaftrek is lager en de tarieven zijn iets hoger, maar de heffingskortingen stijgen ook. Starters gaan er wel op achteruit, omdat de startersaftrek bijna verdwijnt. Wat er nog meer verandert, lees je in <a href="/blog/belastingplan-2027-zzp/">Belastingplan 2027 voor zzp'ers</a>.</p>

<h2>Zo rekenen we</h2>
${more('Berekening stap voor stap (2027)', `
<ol>
<li><strong>Winst</strong> = omzet − kosten.</li>
<li><strong>Ondernemersaftrek</strong>: zelfstandigenaftrek € 900 (alleen met urencriterium, niet hoger dan je winst tenzij je starter bent) plus eventueel startersaftrek € 10 (als je in een van de vorige 5 jaar geen ondernemer was en hooguit 2× zelfstandigenaftrek had).</li>
<li><strong>Mkb-winstvrijstelling</strong>: 12,7% van de winst na ondernemersaftrek. Wat overblijft is je <em>belastbare winst</em>.</li>
<li><strong>Inkomstenbelasting box 1</strong>: 35,84% tot € 39.337, 38,02% tot € 80.819, daarboven 49,50%. AOV en lijfrente gaan eerst van je inkomen af.</li>
<li><strong>Tariefaanpassing</strong>: ligt je inkomen vóór aftrekposten boven € 80.819, dan tellen we 11,48% bij over het deel van ondernemersaftrek en mkb-vrijstelling dat in die schijf valt.</li>
<li><strong>Heffingskortingen</strong>: algemene heffingskorting (max. € 3.164, afbouw 6,34% boven € 30.910) en arbeidskorting (max. € 5.791) over je winst vóór aftrekposten. Samen nooit meer dan de belasting.</li>
<li><strong>Zvw-bijdrage</strong>: 5,02% over je belastbare winst, tot maximaal € 82.543.</li>
</ol>
<p>Alle bedragen met bron staan op <a href="/bronnen/">Bronnen en cijfers</a>.</p>
`)}
${more('Belastingregels 2026 en 2027 naast elkaar', cijferTabel())}

<h2>Veelgestelde vragen</h2>
${faqHtml(faq)}

${more('Bronnen', sourceList(['tarieven_2027', 'aftrek_2027', 'zvw_2027', 'box1_2026', 'kortingen_2026', 'arbeidsinkomen', 'zelfstandigenaftrek_2026', 'mkb_2026', 'tariefaanpassing_2026', 'zvw_2026', 'urencriterium'], SOURCES))}
${volgendeStap([['Uurtarief berekenen', '/zzp-uurtarief/'], ['Urenregistratie voor zzp\'ers', '/urenregistratie-zzp/'], ['Boekhoudprogramma voor een eenmanszaak', '/boekhoudprogramma-eenmanszaak/']])}
{{related}}
`;

export default {
  path,
  title: 'Zzp bruto netto berekenen 2027 | BoekhoudMatch', og: 'netto', ogTitle: 'Zzp bruto netto berekenen (2027)',
  description: 'Van bruto winst naar netto per maand als zzp\'er in 2027 of 2026: met zelfstandigenaftrek, mkb-winstvrijstelling en Zvw. Plus hoeveel je moet reserveren.',
  crumb: 'Netto-inkomen zzp', updated: NETTO_UPDATED, stamp: { updated: NETTO_UPDATED },
  body,
  scripts: ['/js/zzpnetto.js'],
  schema: [Object.assign(webApp({ name: 'Netto-inkomen zzp 2027 rekentool', url: SITE.domain + path, description: 'Bereken netto-inkomen en belastingreservering voor zzp\'ers in 2027 en 2026.' }), { dateModified: NETTO_UPDATED }), faqSchema(faq)],
};
