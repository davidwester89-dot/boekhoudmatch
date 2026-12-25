// Netwerk-footer ("Ook van ons"). Eén regel per site; een site toevoegen = één regel erbij.
// Alleen live match-sites. Geen Goodfellas en geen vanlangenart.nl. Elke site filtert zichzelf eruit.
export const NETWORK = [
  { naam: 'BoekhoudMatch', logo: 'Boekhoud<b>Match</b>.nl', url: 'https://boekhoudmatch.nl/', wat: 'Boekhoudprogramma kiezen' },
  { naam: 'VerduurzaamMatch', logo: 'Verduurzaam<b>Match</b>.nl', url: 'https://verduurzaammatch.nl/', wat: 'Je huis verduurzamen' },
  { naam: 'ShopMatch', logo: 'Shop<b>Match</b>.nl', url: 'https://shopmatch.nl/', wat: 'Webshopplatform kiezen' },
  { naam: 'WarmtepompenMatch', logo: 'Warmtepompen<b>Match</b>.nl', url: 'https://warmtepompenmatch.nl/', wat: 'Warmtepomp kiezen' },
  { naam: 'ThuisaccuMatch', logo: 'Thuisaccu<b>Match</b>.nl', url: 'https://thuisaccumatch.nl/', wat: 'Thuisaccu kiezen' },
  { naam: 'KassaMatch', logo: 'Kassa<b>Match</b>.nl', url: 'https://kassamatch.nl/', wat: 'Kassasysteem kiezen' },
  { naam: 'AI Tool Match', logo: 'AITool<b>Match</b>.nl', url: 'https://aitoolmatch.nl/', wat: 'AI-tools kiezen' },
  { naam: 'SimracingMatch', logo: 'Simracing<b>Match</b>.com', url: 'https://simracingmatch.com/', wat: 'Simrace-setup kiezen' },
];

// Audit 6-12-2026: alleen verwante zustersites (energie onderling, ondernemen onderling) plus één link naar Matchcheck,
// zodat de footer geen sitebreed linknetwerk vormt. Een site zonder verwante zus toont alleen de Matchcheck-link.
export const GROEPEN = [['verduurzaammatch.nl', 'warmtepompenmatch.nl', 'thuisaccumatch.nl'], ['boekhoudmatch.nl', 'shopmatch.nl', 'kassamatch.nl', 'aitoolmatch.nl'], ['simracingmatch.com']];
export const MATCHCHECK = { naam: 'Matchcheck', logo: 'Onderdeel van <b>Matchcheck</b>', url: 'https://matchcheck.nl/', wat: 'Alle vergelijkers' };
const groepVan = (self) => GROEPEN.find((g) => g.some((d) => d.includes(self) || self.includes(d))) || [];
export const networkFor = (self) => [...NETWORK.filter((s) => !s.url.includes(self) && groepVan(self).some((d) => s.url.includes(d))), MATCHCHECK];
