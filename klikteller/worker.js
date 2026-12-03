// Anonieme klikteller voor partnerlinks op de match-sites.
// Bewaart alleen tellingen per dag/site/pagina/link. Geen IP, geen cookies, geen user-agent, geen ID's.
// POST /  body (text/plain JSON): {"s":"bm","p":"/jortt/","l":"jortt"}  -> 204
// Opslag: KV-sleutel "YYYY-MM|site" = {"YYYY-MM-DD|pagina|link": aantal}
const SITES = {
  bm: "boekhoudmatch.nl", sm: "shopmatch.nl", km: "kassamatch.nl", vm: "verduurzaammatch.nl",
  wpm: "warmtepompenmatch.nl", tam: "thuisaccumatch.nl", srm: "simracingmatch.com", tm: "toolmatch.nl",
};
const clean = (v, max) => String(v || "").replace(/[^\w\-./]/g, "").slice(0, max);

export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response(null, { status: req.method === "OPTIONS" ? 204 : 405 });
    const origin = req.headers.get("Origin") || "";
    let host = "";
    try { host = new URL(origin).hostname.replace(/^www\./, ""); } catch (e) {}
    let b;
    try { b = JSON.parse(await req.text()); } catch (e) { return new Response(null, { status: 204 }); }
    const s = clean(b && b.s, 4);
    // alleen tellen als de site bestaat én het verzoek van dat domein komt
    if (!SITES[s] || SITES[s] !== host) return new Response(null, { status: 204 });
    const p = clean(b.p, 120) || "/", l = clean(b.l, 60) || "onbekend";
    const day = new Date().toISOString().slice(0, 10);
    const key = day.slice(0, 7) + "|" + s;
    const data = (await env.TELLER.get(key, "json")) || {};
    const k = day + "|" + p + "|" + l;
    if (Object.keys(data).length < 5000 || data[k]) {
      data[k] = (data[k] || 0) + 1;
      await env.TELLER.put(key, JSON.stringify(data));
    }
    return new Response(null, { status: 204 });
  },
};
