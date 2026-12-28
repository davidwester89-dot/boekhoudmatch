// Inkomstenbelasting per belastingjaar. 2026 staat in constants.js, 2027 hier (gecontroleerd 29-12-2026).
// Bronnen 2027 (jonger dan AOW-leeftijd):
// - schijven, algemene heffingskorting, arbeidskorting: Belastingdienst, Voorlopige aanslag 2027 + tabellen 2027
// - tariefaanpassing 11,48% boven € 80.819: Belastingdienst, Afbouw tarief aftrekposten; Staatscourant 2026, 43889
// - zelfstandigenaftrek € 900, startersaftrek € 10, mkb-winstvrijstelling 12,7%, Zvw 5,02% tot € 82.543: Belastingdienst, Fiscale informatie 2027
import { IB2026 } from './constants.js';

export const IB2027 = {
  year: 2027,
  brackets: [
    { upTo: 39337, rate: 0.3584 },
    { upTo: 80819, rate: 0.3802 },
    { upTo: Infinity, rate: 0.4950 },
  ],
  ahk: { max: 3164, start: 30910, rate: 0.06340, end: 80819 },
  ak: [
    { from: 0, to: 12438, base: 0, rate: 0.08273 },
    { from: 12438, to: 26865, base: 1029, rate: 0.30297 },
    { from: 26865, to: 47784, base: 5400, rate: 0.01869 },
    { from: 47784, to: 136740, base: 5791, rate: -0.06510 },
  ],
  zelfstandigenaftrek: 900,
  startersaftrek: 10,
  urencriterium: 1225,
  mkbRate: 0.127,
  aftrekTarief: 0.3802,
  tariefAanpassing: 0.1148,
  tariefAanpassingGrens: 80819,
  zvwRate: 0.0502,
  zvwMax: 82543,
};

/** Regels voor het gekozen belastingjaar; zonder geldige keuze 2027. */
export const ibJaar = (jaar) => (Number(jaar) === 2026 ? IB2026 : IB2027);
