// Homepage: de bon met je netto-inkomen. Zelfde rekenregels als /zzp-netto-inkomen/ (zzp.js). Build en browser.
import { zzpNetto } from './zzp.js';
import { euro } from './format.js';

export function bonRegels(winst) {
  const r = zzpNetto({ winst, urencriterium: true, starter: false });
  return { winst: euro(r.winst), ib: `− ${euro(r.inkomstenbelasting)}`, zvw: `− ${euro(r.zvw)}`, netto: euro(r.netto), maand: euro(r.netto / 12) };
}
