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
// 1-12 (AEO + CRO Golf 1): direct antwoord, feitenblok, FAQ's + directe CTA op 4 top-URL's.
export const AEO_GOLF1_PADEN = new Set(['/blog/wat-kost-een-boekhoudprogramma/', '/voorschotfactuur-maken/', '/bankkoppeling-boekhoudprogramma/', '/blog/kia-2026-zzp/']);
// 1-12 (onbetaalde CTA → neutrale bronlink, laag op Golf 1): Tellow, MoneyMonk, Rompslomp, Silvasoft en de matchpagina. Geen hub-lift.
export const NEUTRAAL0112_PADEN = new Set(['/tellow/', '/moneymonk/', '/rompslomp/', '/silvasoft/', '/boekhoudprogramma-kiezen/']);
// 1-12 (blog wk49 aangifte inkomstenbelasting): inlinks in bestaande zinnen; eigen bodywijziging.
export const WK49_IB_INLINK_PADEN = new Set(['/boekhoudprogramma-eenmanszaak/', '/blog/voorlopige-aanslag-zzp/', '/urenregistratie-zzp/']);
// 2-12 (gids /boekhoudprogramma-vereniging/): inlink via 'Verder kiezen' op gratis en vof; eigen bodywijziging.
export const VERENIGING_INLINK_PADEN = new Set(['/gratis-boekhoudprogramma/', '/boekhoudprogramma-vof/']);
// 2-12 (gids /moneybird-alternatief/, actie 11 affiliate-analyse): inlink via 'related' op de Moneybird-vs-e-Boekhouden-gids.
export const MB_ALT_INLINK_PADEN = new Set(['/moneybird-vs-e-boekhouden/']);
// 2-12 (Dave: partners eerst met tag Partner): FAQ kiezen en volgorde/FAQ vergelijken; eigen bodywijziging.
export const PARTNERS_EERST_PADEN = new Set(['/boekhoudprogramma-kiezen/', '/boekhoudprogramma-vergelijken/']);
// 3-12 (prijzencheck): Tellow Compleet 'op aanvraag'; eigen bodywijziging op deze pagina's.
export const TELLOW_AANVRAAG_PADEN = new Set(['/', '/tellow/', '/boekhoudprogramma-vergelijken/', '/rompslomp-vs-tellow/', '/beste-boekhoudprogramma-zzp/', '/boekhoudprogramma-eenmanszaak/', '/btw-aangifte-boekhoudprogramma/', '/blog/wat-kost-een-boekhoudprogramma/']);
// 6-12 (SEO/AEO-ronde): CTA bovenaan + FAQ op vier geldgidsen; eigen bodywijziging.
export const AEO6_PADEN = new Set(['/beste-boekhoudprogramma-zzp/', '/boekhoudprogramma-eenmanszaak/', '/goedkoopste-boekhoudprogramma/', '/gratis-boekhoudprogramma/']);
// 8-12 (gids /moneybird-vs-jortt/): link vanaf Moneybird, Jortt en de vergelijking; /gidsen/ eigen lift. Eigen bodywijziging.
export const MB_JORTT_INLINK_PADEN = new Set(['/moneybird/', '/jortt/', '/boekhoudprogramma-vergelijken/', '/gidsen/']);
// 11-12 (gids /e-boekhouden-vs-jortt/): link vanaf e-Boekhouden, Jortt, de vergelijking en /gidsen/.
export const EB_JORTT_INLINK_PADEN = new Set(['/e-boekhouden/', '/jortt/', '/boekhoudprogramma-vergelijken/', '/gidsen/']);
// 11-12 (Netto erbij + gids /netto-vs-moneybird/): Netto in de gratis-gids en Moneybird-alternatief, vs-link op /moneybird/.
export const NETTO_PADEN = new Set(['/gratis-boekhoudprogramma/', '/moneybird-alternatief/', '/moneybird/']);
// 14-12 (taalronde): kleine taalfixes, eigen bodywijziging op deze pagina's.
export const TAAL14_PADEN = new Set(['/', '/jortt/', '/boekhoudprogramma-vergelijken/', '/boekhoudprogramma-eenmanszaak/', '/e-boekhouden-vs-jortt/', '/jortt-vs-moneymonk/', '/moneybird-vs-jortt/']);
// 15-12: Netto-partnerlink, partnerzin kiezen/vergelijken FAQ (+ over/privacy).
export const NETTO15_PADEN = new Set(['/boekhoudprogramma-kiezen/', '/boekhoudprogramma-vergelijken/']);
// XXL SEO/AEO-ronde 17-12-2026: FAQ (+ FAQPage) op 5 gidsen.
export const XXL17_PADEN = new Set(['/jortt-vs-moneymonk/', '/moneybird-vs-e-boekhouden/', '/rompslomp-vs-tellow/', '/boekhoudprogramma-bv/', '/kor-boekhoudprogramma/']);
// 17-12: e-Boekhouden geen partner meer (Awin stopt 1-1-2027): FAQ kiezen/vergelijken zonder Awin, /e-boekhouden/ bronlink.
export const EB_AWIN_WEG17_PADEN = new Set(['/boekhoudprogramma-kiezen/', '/boekhoudprogramma-vergelijken/', '/e-boekhouden/']);
export const AEO18_PADEN = new Set(['/boekhoudprogramma-starters/', '/boekhoudprogramma-vof/', '/btw-aangifte-boekhoudprogramma/', '/overstappen-boekhoudprogramma/']); // AEO-nachtrun 18-12: FAQ
// 21-12 (Dave: SEO + blog op zoekvolume): /moneybird/ (H1, FAQ, alternatief) en inlinks naar /blog/factuur-maken-zzp/; eigen bodywijziging.
export const ZOEK21_PADEN = new Set(['/moneybird/', '/offerte-factuur-maken/']);
// 22-12 AEO: antwoorden op vragen uit GSC (kiezen, bv, vof, starters, jortt, IB-blog).
export const AEO22_PADEN = new Set(['/boekhoudprogramma-kiezen/', '/boekhoudprogramma-bv/', '/boekhoudprogramma-vof/', '/boekhoudprogramma-starters/', '/jortt/', '/blog/aangifte-inkomstenbelasting-boekhoudprogramma/']);
// 26-12 zoekwoordronde: KIA 2026/2027, Belastingplan definitief, vereniging/stichting (gratis), inlink gratis-gids, mkb-FAQ vergelijken; eigen bodywijziging.
export const ZOEK26_PADEN = new Set(['/blog/kia-2026-zzp/', '/blog/belastingplan-2027-zzp/', '/boekhoudprogramma-vereniging/', '/gratis-boekhoudprogramma/', '/boekhoudprogramma-vergelijken/']);
export const TAAL27_PADEN = new Set(['/blog/bewaarplicht-administratie-zzp/', '/boekhoudprogramma-vereniging/', '/moneybird-vs-jortt/']); // taalronde 27-12
export const APPLE27_PADEN = new Set(['/']); // 27-12 homepage in Apple-stijl: nieuwe opbouw en tekst. De andere pagina's kregen alleen CSS en houden hun datum.
export const TAAL28_PADEN = new Set(['/jortt/']); // taalronde 28-12
// 28-12: Cortena (factuurverwerking) op de vergelijking, /exact/ en de bv-gids.
export const CORTENA28_PADEN = new Set(['/boekhoudprogramma-vergelijken/', '/exact/', '/boekhoudprogramma-bv/']);
// verbetervraag 29-12: grens rechtsvermoeden € 39 vanaf 1-1-2027 (Staatscourant 2026, 44362) en belastingregels 2027 in de rekentools, bon en bronnen; eigen bodywijziging.
export const JAAR2027_PADEN = new Set(['/', '/blog/schijnzelfstandigheid-2027-zzp/', '/blog/belastingplan-2027-zzp/', '/zzp-netto-inkomen/', '/zzp-uurtarief/', '/bronnen/']);
export const TAAL29_PADEN = new Set(['/blog/zakelijke-rekening-zzp/', '/cortena/']); // taalronde 29-12
export const TAAL30_PADEN = new Set(['/boekhoudprogramma-vof/', '/blog/voorlopige-aanslag-zzp/', '/blog/verplichte-e-factuur-2030/']); // taalronde 30-12
export const TAAL31_PADEN = new Set(['/overstappen-boekhoudprogramma/', '/kor-boekhoudprogramma/', '/blog/boekhoudprogramma-peppol/']); // taalronde 31-12, Peppol: tijdlijn wetsvoorstel
// Jaarwissel titels 30-12 (geplande taak): titel/H1 naar 2027 op keuzegidsen; updated 30-12.
export const JAAR30_PADEN = new Set(['/boekhoudprogramma-bv/', '/boekhoudprogramma-vof/', '/boekhoudprogramma-eenmanszaak/', '/boekhoudprogramma-starters/', '/beste-boekhoudprogramma-zzp/', '/moneybird-alternatief/', '/gratis-boekhoudprogramma/']);
// 30-12: MoneyMonk noemt prijzen excl. btw (gecontroleerd op de prijspagina); prijslijst op de homepage telt alleen facturen en bonnen.
export const MONEYMONK30_PADEN = new Set(['/', '/moneymonk/', '/jortt-vs-moneymonk/', '/goedkoopste-boekhoudprogramma/', '/moneybird-alternatief/', '/boekhoudprogramma-vergelijken/']);
// 1-1-2027 jaarwissel: titels en H1 naar 2027, nieuwe prijzen van Informer en Exact, btw-data 2027, verzuimboetes uitgesteld.
export const JAAR27_PADEN = new Set(['/', '/blog/kia-2026-zzp/', '/bankkoppeling-boekhoudprogramma/', '/beste-boekhoudprogramma-zzp/', '/blog/boekhouden-als-zzper/', '/blog/schijnzelfstandigheid-2027-zzp/', '/blog/voorlopige-aanslag-zzp/', '/blog/wat-kost-een-boekhoudprogramma/', '/boekhoudprogramma-eenmanszaak/', '/boekhoudprogramma-starters/', '/boekhoudprogramma-vereniging/', '/boekhoudprogramma-vergelijken/', '/boekhoudprogramma-kiezen/', '/bronnen/', '/btw-aangifte-boekhoudprogramma/', '/e-boekhouden-vs-jortt/', '/e-boekhouden/', '/exact/', '/goedkoopste-boekhoudprogramma/', '/gratis-boekhoudprogramma/', '/informer/', '/jortt-vs-moneymonk/', '/jortt/', '/moneybird-alternatief/', '/moneybird-vs-e-boekhouden/', '/moneybird-vs-jortt/', '/moneybird/', '/moneymonk/', '/netto-vs-moneybird/', '/netto/', '/rompslomp-vs-tellow/', '/rompslomp/', '/silvasoft/', '/snelstart/', '/tellow/', '/urenregistratie-zzp/']);
export const TAAL0201_PADEN = new Set(['/bankkoppeling-boekhoudprogramma/']); // taalronde 2-1
// 2-1 (blog kilometervergoeding zzp): inlinks in bestaande zinnen; eigen bodywijziging.
export const KM0201_PADEN = new Set(['/blog/belastingplan-2027-zzp/', '/blog/boekhouden-als-zzper/']);
export const revisieDatum = (pad, vorige) => KM0201_PADEN.has(pad) || TAAL0201_PADEN.has(pad) ? '2027-01-02' : JAAR27_PADEN.has(pad) ? '2027-01-01' : TAAL31_PADEN.has(pad) ? '2026-12-31' : (MONEYMONK30_PADEN.has(pad) || TAAL30_PADEN.has(pad) || JAAR30_PADEN.has(pad)) ? '2026-12-30' : TAAL29_PADEN.has(pad) ? '2026-12-29' : JAAR2027_PADEN.has(pad) ? '2026-12-29' : TAAL28_PADEN.has(pad) || CORTENA28_PADEN.has(pad) ? '2026-12-28' : APPLE27_PADEN.has(pad) ? '2026-12-27' : TAAL27_PADEN.has(pad) ? '2026-12-27' : ZOEK26_PADEN.has(pad) ? '2026-12-26' : ['/blog/zakelijke-rekening-zzp/', '/blog/btw-aangifte-doen-zzp/' /* Q4 */].includes(pad) ? '2026-12-26' /* taalronde 26-12 */ : pad === '/boekhoudprogramma-starters/' ? '2026-12-25' /* taalronde 25-12 */ : pad === '/gratis-boekhoudprogramma/' ? '2026-12-24' /* taalronde 24-12 */ : ['/blog/btw-aangifte-doen-zzp/', '/blog/boekhoudprogramma-webshop/'].includes(pad) ? '2026-12-23' /* taalronde 23-12 */ : AEO22_PADEN.has(pad) || pad === '/moneybird/' ? '2026-12-22' /* taalronde 22-12 */ : ZOEK21_PADEN.has(pad) ? '2026-12-21' : AEO18_PADEN.has(pad) ? '2026-12-18' : (XXL17_PADEN.has(pad) || EB_AWIN_WEG17_PADEN.has(pad)) ? '2026-12-17' : NETTO15_PADEN.has(pad) ? '2026-12-15' : TAAL14_PADEN.has(pad) ? '2026-12-14' : (EB_JORTT_INLINK_PADEN.has(pad) || NETTO_PADEN.has(pad)) ? '2026-12-11' : MB_JORTT_INLINK_PADEN.has(pad) ? '2026-12-08' : AEO6_PADEN.has(pad) ? '2026-12-06' : TELLOW_AANVRAAG_PADEN.has(pad) ? '2026-12-03' : (PARTNERS_EERST_PADEN.has(pad) || VERENIGING_INLINK_PADEN.has(pad) || MB_ALT_INLINK_PADEN.has(pad)) ? '2026-12-02' : WK49_IB_INLINK_PADEN.has(pad) ? '2026-12-01' : (NEUTRAAL0112_PADEN.has(pad) || AEO_GOLF1_PADEN.has(pad)) ? '2026-12-01' : TECH1911_PADEN.has(pad) ? '2026-11-26' : WEBSHOP_INLINK_PADEN.has(pad) ? '2026-11-25' : STIJL_PADEN.has(pad) ? '2026-11-24' : vorige;
