// Gedeelde blokken voor de rekentools: keuze van het belastingjaar en tabellen 2026 naast 2027, berekend bij de build.
import { IB2026 } from '../lib/constants.js';
import { IB2027 } from '../lib/ib.js';
import { zzpNetto } from '../lib/zzp.js';
import { euro } from '../lib/format.js';

const nl = (x, d = 0) => new Intl.NumberFormat('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
export const eu = (x) => `€ ${nl(x)}`;
export const pc = (x) => nl(x * 100, 3).replace(/,?0+$/, '') + '%';
export const akMax = (P) => P.ak.at(-1).base;

export const jaarKeuze = '<div class="field"><label for="f-jaar">Belastingjaar</label><select id="f-jaar" name="jaar"><option value="2027" selected>2027</option><option value="2026">2026</option></select></div>';

export function cijferTabel() {
  const rij = (naam, f) => `<tr><td>${naam}</td><td class="n">${f(IB2026)}</td><td class="n">${f(IB2027)}</td></tr>`;
  return `<div class="table-wrap"><table class="data"><thead><tr><th>Onderdeel</th><th>2026</th><th>2027</th></tr></thead><tbody>
${rij('Tarief schijf 1', (P) => pc(P.brackets[0].rate))}
${rij('Schijf 1 loopt tot en met', (P) => eu(P.brackets[0].upTo))}
${rij('Tarief schijf 2', (P) => pc(P.brackets[1].rate))}
${rij('Schijf 2 loopt tot en met', (P) => eu(P.brackets[1].upTo))}
${rij('Tarief schijf 3', (P) => pc(P.brackets[2].rate))}
${rij('Algemene heffingskorting (hoogste bedrag)', (P) => eu(P.ahk.max))}
${rij('Afbouw algemene heffingskorting', (P) => `${pc(P.ahk.rate)} vanaf ${eu(P.ahk.start)}`)}
${rij('Arbeidskorting (hoogste bedrag)', (P) => eu(akMax(P)))}
${rij('Zelfstandigenaftrek', (P) => eu(P.zelfstandigenaftrek))}
${rij('Startersaftrek', (P) => eu(P.startersaftrek))}
${rij('Mkb-winstvrijstelling', (P) => pc(P.mkbRate))}
${rij('Tariefaanpassing aftrekposten', (P) => pc(P.tariefAanpassing))}
${rij('Zvw-bijdrage', (P) => `${pc(P.zvwRate)} tot ${eu(P.zvwMax)}`)}
</tbody></table></div>`;
}

/** Netto per maand bij vaste winsten, met urencriterium en zonder startersaftrek. */
export function voorbeeldTabel(winsten = [30000, 40000, 50000, 60000, 80000, 100000]) {
  const n = (winst, P) => zzpNetto({ winst, urencriterium: true, starter: false }, P).nettoPerMaand;
  return `<div class="table-wrap"><table class="data"><thead><tr><th>Winst per jaar</th><th>Netto per maand 2026</th><th>Netto per maand 2027</th></tr></thead><tbody>
${winsten.map((w) => `<tr><td>${euro(w)}</td><td class="n">${euro(n(w, IB2026))}</td><td class="n">${euro(n(w, IB2027))}</td></tr>`).join('\n')}
</tbody></table></div>`;
}
