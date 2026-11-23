// Onafhankelijke verwachting voor de stijlrelease van 24 november 2026.
export const STIJL_PADEN = new Set([
  "/bankkoppeling-boekhoudprogramma/",
  "/blog/bewaarplicht-administratie-zzp/",
  "/blog/boekhouden-als-zzper/",
  "/blog/boekhoudprogramma-peppol/",
  "/blog/btw-aangifte-doen-zzp/",
  "/blog/schijnzelfstandigheid-2027-zzp/",
  "/blog/voorlopige-aanslag-zzp/",
  "/blog/wat-kost-een-boekhoudprogramma/",
  "/blog/zakelijke-rekening-zzp/",
  "/boekhoudprogramma-eenmanszaak/",
  "/boekhoudprogramma-kiezen/",
  "/boekhoudprogramma-starters/",
  "/boekhoudprogramma-vof/",
  "/bronnen/",
  "/btw-aangifte-boekhoudprogramma/",
  "/e-boekhouden/",
  "/exact/",
  "/gratis-boekhoudprogramma/",
  "/informer/",
  "/jortt-vs-moneymonk/",
  "/jortt/",
  "/kor-boekhoudprogramma/",
  "/moneybird-vs-e-boekhouden/",
  "/moneybird/",
  "/moneymonk/",
  "/rompslomp-vs-tellow/",
  "/rompslomp/",
  "/silvasoft/",
  "/snelstart/",
  "/tellow/",
  "/urenregistratie-zzp/",
  "/voorschotfactuur-maken/"
]);
// 25-11 (inlink naar /blog/boekhoudprogramma-webshop/): alleen de post met eigen bodywijziging.
export const WEBSHOP_INLINK_PADEN = new Set(['/blog/wat-kost-een-boekhoudprogramma/']);
// 26-11 (techronde 19-11): inlinks in bestaande zinnen (urenregistratie, bankkoppeling) en FAQ 'periodiek' (beste-zzp); eigen bodywijziging.
export const TECH1911_PADEN = new Set(['/urenregistratie-zzp/', '/bankkoppeling-boekhoudprogramma/', '/beste-boekhoudprogramma-zzp/', '/', '/offerte-factuur-maken/']);
// 30-11 (factuurprogramma-zzp): inlink op /gratis-boekhoudprogramma/ en /offerte-factuur-maken/, en /gidsen/ (nieuwe gids in de lijst); eigen bodywijziging.
export const FACTUUR3011_PADEN = new Set(['/gratis-boekhoudprogramma/', '/offerte-factuur-maken/', '/gidsen/']);
export const revisieDatum = (pad, vorige) => FACTUUR3011_PADEN.has(pad) ? '2026-11-30' : TECH1911_PADEN.has(pad) ? '2026-11-26' : WEBSHOP_INLINK_PADEN.has(pad) ? '2026-11-25' : STIJL_PADEN.has(pad) ? '2026-11-24' : vorige;
