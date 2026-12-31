// Prijzen van vóór 1-1-2027. De ranking-tests leggen de matchregels vast op die prijzen;
// Informer en Exact werden op 1 januari 2027 duurder, de regels zelf bleven gelijk.
const OUD = {
  informer: { 'zzp-basis': 15, 'zzp-plus': 23, 'mkb-basis': 34, 'mkb-plus': 45 },
  exact: { 'slim-start': 18, slim: 43, 'eol-essentials': 49 },
};
export const metPrijzen2026 = (pakketten) => pakketten.map((a) => (OUD[a.id] ? { ...a, plannen: a.plannen.map((p) => ({ ...p, prijs: OUD[a.id][p.id] ?? p.prijs })) } : a));
