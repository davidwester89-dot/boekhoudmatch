// Netwerk-footer ("Ook van ons"). Eén regel per site; een site toevoegen = één regel erbij.
// Alleen live match-sites. Geen Goodfellas en geen vanlangenart.nl. Elke site filtert zichzelf eruit.
export const NETWORK = [
  { naam: 'BoekhoudMatch', logo: 'Boekhoud<b>Match</b>.nl', url: 'https://boekhoudmatch.nl/', wat: 'Boekhoudprogramma kiezen' },
  { naam: 'VerduurzaamMatch', logo: 'Verduurzaam<b>Match</b>.nl', url: 'https://verduurzaammatch.nl/', wat: 'Je huis verduurzamen' },
  { naam: 'ShopMatch', logo: 'Shop<b>Match</b>.nl', url: 'https://shopmatch.nl/', wat: 'Webshopplatform kiezen' },
  { naam: 'WarmtepompenMatch', logo: 'Warmtepompen<b>Match</b>.nl', url: 'https://warmtepompenmatch.nl/', wat: 'Warmtepomp kiezen' },
  { naam: 'ThuisaccuMatch', logo: 'Thuisaccu<b>Match</b>.nl', url: 'https://thuisaccumatch.nl/', wat: 'Thuisaccu kiezen' },
  { naam: 'KassaMatch', logo: 'Kassa<b>Match</b>.nl', url: 'https://kassamatch.nl/', wat: 'Kassasysteem kiezen' },
  { naam: 'ToolMatch', logo: 'Tool<b>Match</b>.nl', url: 'https://toolmatch.nl/', wat: 'AI-tools kiezen' },
  { naam: 'SimracingMatch', logo: 'Simracing<b>Match</b>.com', url: 'https://simracingmatch.com/', wat: 'Simrace-setup kiezen' },
];

export const networkFor = (self) => NETWORK.filter((s) => !s.url.includes(self));
