#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════
   V26 AI STUDIO — build
   Il sito è quello originale, intatto: src/base.html (grafica, cielo,
   costellazioni, animazioni). Questo script ci applica sopra uno strato
   di soli contenuti e scrive index.html.

     node build.mjs            → scrive index.html
     node build.mjs --check    → controlla soltanto lo strato dei contenuti

   src/update/content.json   testi nuovi o corretti, per lingua
   src/update/remove.json    chiavi (o prefissi) da togliere
   src/update/order.json     ordine dei lavori nella sezione «Lavori»
   Nessuna dipendenza: basta Node 18 o più recente.
   ═══════════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const read = (...p) => readFileSync(join(here, "src", ...p), "utf8");
const LANGS = ["it", "en", "es", "fr"];
const SITE_URL = read("site.txt").trim().replace(/\/+$/, "");

const update = JSON.parse(read("update", "content.json"));
const remove = JSON.parse(read("update", "remove.json"));
const order = JSON.parse(read("update", "order.json"));

/* ogni chiave nuova in italiano deve esistere in tutte le lingue */
const problems = [];
for (const l of LANGS) if (!update[l]) problems.push(`manca la lingua «${l}»`);
for (const k of Object.keys(update.it || {}))
  for (const l of LANGS.slice(1)) if (!(k in (update[l] || {}))) problems.push(`${l}: manca «${k}»`);
if (problems.length) {
  console.error("Strato dei contenuti incompleto:\n  " + problems.slice(0, 40).join("\n  "));
  process.exit(1);
}
if (process.argv.includes("--check")) {
  console.log(`Strato dei contenuti a posto: ${LANGS.map(l => `${l} ${Object.keys(update[l]).length}`).join(" · ")} · ${remove.length} rimozioni.`);
  process.exit(0);
}

let html = read("base.html");
const once = (needle, replacement, what) => {
  const n = html.split(needle).length - 1;
  if (n !== 1) throw new Error(`${what}: trovato ${n} volte invece di una. Il sito di base è cambiato?`);
  html = html.replace(needle, () => replacement);
};

/* 1. i contenuti: tolti e aggiunti subito prima dell'avvio della pagina */
const inline = s => s.replace(/<\/script/gi, "<\\/script");
const layer = `/* ═══ AGGIORNAMENTO DEI CONTENUTI ═══
   Generato da build.mjs a partire da src/update/. Non modificare qui. */
(function(){
  const RIMUOVI=${inline(JSON.stringify(remove))};
  const NUOVI=${inline(JSON.stringify(update))};
  for(const l of Object.keys(CONTENT)){
    Object.assign(CONTENT[l],NUOVI[l]||{});
    for(const k of Object.keys(CONTENT[l])) if(RIMUOVI.some(r=>k===r||(r.endsWith(".")&&k.startsWith(r)))) delete CONTENT[l][k];
  }
})();

/* boot */
render();`;
once("/* boot */\nrender();", layer, "punto di avvio");

/* 2. l'ordine dei lavori */
const m = /const workOrder=\[[^\]]*\];/.exec(html);
if (!m) throw new Error("ordine dei lavori: riga non trovata");
once(m[0], `const workOrder=${JSON.stringify(order)};`, "ordine dei lavori");

/* 3. indirizzi assoluti per motori di ricerca e anteprime social */
once("<!-- og:url: scrivi il dominio in dominio.txt e ricostruisci -->",
  `<meta property="og:url" content="${SITE_URL}/">\n<link rel="canonical" href="${SITE_URL}/">`, "og:url");
once('<meta property="og:image" content="anteprima.png">', `<meta property="og:image" content="${SITE_URL}/anteprima.png">`, "og:image");
once('<meta name="twitter:image" content="anteprima.png">', `<meta name="twitter:image" content="${SITE_URL}/anteprima.png">`, "twitter:image");

/* 4. una sola correzione: nelle pagine dei lavori senza partner restava visibile il segno del collegamento */
once("</head>", "<style>#vpartner[hidden]{display:none!important}</style>\n</head>", "chiusura di head");

writeFileSync(join(here, "index.html"), html);
console.log(`index.html scritto: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB · strato contenuti ${LANGS.map(l => `${l} ${Object.keys(update[l]).length}`).join(" · ")} · ${remove.length} rimozioni · ${SITE_URL}`);
