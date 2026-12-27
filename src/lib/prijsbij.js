// Homepage: goedkoopste pakket per aanbieder bij een aantal facturen per maand (en evenveel bonnen).
// Zelfde volumeschatting als de match. Draait in de build én in de browser, zodat de cijfers altijd gelijk zijn.
import { volumes } from './match.js';

export const AANTALLEN = [2, 5, 10, 25, 100];
const btwJa = (p) => p.btwAangifte === 'direct' || p.btwAangifte === 'ja';
export const e2 = (x) => `€\u00a0${x.toFixed(2).replace('.', ',')}`;

/** Goedkoopste pakket waarmee je zelf boekhoudt én btw-aangifte doet, en dat dit aantal aankan. */
export function pakketBij(aanbieder, n) {
  const v = volumes({ facturen: n, uitgaven: n });
  const ruim = (p) => ['facturen', 'uitgaven', 'transacties', 'boekingenMaand', 'boekingenJaar'].every((k) => (p[k] ?? Infinity) >= v[k]);
  return aanbieder.plannen
    .filter((p) => p.boekhouding !== false && !p.viaBoekhouder && !p.opAanvraag && !p.perFactuur && btwJa(p) && ruim(p))
    .sort((x, y) => x.prijs - y.prijs)[0] || null;
}
export const bankTekst = (p) => (p.bank === 'auto' ? 'bank automatisch gekoppeld' : p.bank === 'auto-extra' ? `bankkoppeling + ${e2(p.bankExtra)}` : 'bank handmatig importeren');
export const prijsTekst = (p) => (p ? e2(p.prijs) : '–');
export const planTekst = (p) => (p ? `${p.naam}, ${bankTekst(p)}` : 'Geen pakket voor dit aantal');
/** Partners eerst (regel voor overzichten), daarna op prijs, dan op naam. */
export const volgordeBij = (rijen) => [...rijen].sort((x, y) => y.partner - x.partner || (x.p?.prijs ?? 1e9) - (y.p?.prijs ?? 1e9) || x.naam.localeCompare(y.naam, 'nl'));
