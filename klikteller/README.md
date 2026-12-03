# Klikteller (Cloudflare Worker)

Anonieme telling van partnerkliks op de 8 match-sites, ook zonder cookietoestemming.
Telt alleen datum, site, pagina en link. Geen IP, cookies of ID's.

- Deploy en ophalen: `.github/workflows/klikteller.yml` (secret `CLOUDFLARE_API_TOKEN`; Account ID staat in de workflow). URL: https://klikteller.matchteller.workers.dev.
- Wekelijks (ma) en handmatig: tellingen van deze en vorige maand in de job-samenvatting en als artifact.
