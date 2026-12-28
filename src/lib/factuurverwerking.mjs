// Factuurverwerking naast een boekhoudprogramma. Bewust los van pakketten.js: dit is geen boekhoudpakket,
// dus het telt niet mee in de match, de situaties, de prijslijst of het aantal aanbieders.
// Feiten van cortena.ai/nl (home, prijzen, integraties Exact Online, Twinfield en Business Central), gelezen 28-12-2026.
import { esc } from '../layout.mjs';
import { CORTENA_PARTNER, NOOT_HTML } from './partnerlinks.js';

export const CORTENA = {
  naam: 'Cortena', path: '/cortena/', logo: 'cortena', gecontroleerd: '2026-12-28',
  koppelingen: 'Exact Online, Twinfield, DATEV en Microsoft Dynamics 365 Business Central',
  bronnen: [
    { url: 'https://cortena.ai/nl', titel: 'Cortena – Home' },
    { url: 'https://cortena.ai/nl/pricing', titel: 'Cortena – Prijzen' },
    { url: 'https://cortena.ai/nl/integrations/exact-online', titel: 'Cortena – Exact Online' },
    { url: 'https://cortena.ai/nl/integrations/twinfield', titel: 'Cortena – Twinfield' },
    { url: 'https://cortena.ai/nl/integrations/business-central', titel: 'Cortena – Business Central' },
    { url: 'https://cortena.ai/nl/trust/eu-hosting', titel: 'Cortena – EU-hosting' },
  ],
};

/** Partnerknop met de vaste partnerzin eronder. */
export const cortenaKnop = (pos) => `<div class="card vendor-out"><a class="btn" href="${esc(CORTENA_PARTNER)}" target="_blank" rel="nofollow sponsored noopener" data-vendor="${CORTENA.naam}" data-pos="${pos}" data-cta="visit">Bekijk ${CORTENA.naam}<span aria-hidden="true"> ↗</span><span class="sr-only"> (opent in een nieuw tabblad)</span></a></div>${NOOT_HTML}`;
