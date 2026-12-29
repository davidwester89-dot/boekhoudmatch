// Homepage: de bon met je netto-inkomen. Zelfde rekenregels als /zzp-netto-inkomen/ (zzp.js). Build en browser.
import { zzpNetto } from './zzp.js';
import { euro } from './format.js';
import { IB2027 } from './ib.js';

export function bonRegels(winst, P = IB2027) {
  const r = zzpNetto({ winst, urencriterium: true, starter: false }, P);
  return { winst: euro(r.winst), ib: `− ${euro(r.inkomstenbelasting)}`, zvw: `− ${euro(r.zvw)}`, netto: euro(r.netto), maand: euro(r.netto / 12) };
}
