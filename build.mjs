#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════
   V26 AI STUDIO — build
   Il sito è quello originale, intatto: src/base.html (grafica, cielo,
   costellazioni, animazioni). Questo script ci applica sopra uno strato
   di soli contenuti e scrive:

     index.html                 la pagina principale
     <slug>/index.html          una pagina per tipo di cliente, per ogni
                                file in src/pages/ (stessa grafica, testi
                                e sezioni scelti per quel pubblico)
     sitemap.xml

     node build.mjs            → scrive tutto
     node build.mjs --check    → controlla soltanto i contenuti

   src/update/content.json   testi nuovi o corretti, per lingua
   src/update/remove.json    chiavi (o prefissi, se finiscono col punto) da togliere
   src/update/order.json     ordine dei lavori nella sezione «Lavori»
   src/pages/<slug>.json     una pagina per tipo di cliente
   Nessuna dipendenza: basta Node 18 o più recente.
   ═══════════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const read = (...p) => readFileSync(join(here, "src", ...p), "utf8");
const LANGS = ["it", "en", "es", "fr"];
const SITE_URL = read("site.txt").trim().replace(/\/+$/, "");

const update = JSON.parse(read("update", "content.json"));
const remove = JSON.parse(read("update", "remove.json"));
const order = JSON.parse(read("update", "order.json"));
const pagesDir = join(here, "src", "pages");
const pages = existsSync(pagesDir)
  ? readdirSync(pagesDir).filter(f => f.endsWith(".json")).sort().map(f => JSON.parse(readFileSync(join(pagesDir, f), "utf8")))
  : [];

/* ── controlli ─────────────────────────────────────────────── */
const problems = [];
for (const l of LANGS) if (!update[l]) problems.push(`manca la lingua «${l}»`);
for (const k of Object.keys(update.it || {}))
  for (const l of LANGS.slice(1)) if (!(k in (update[l] || {}))) problems.push(`${l}: manca «${k}»`);
for (const p of pages) {
  if (!/^[a-z0-9-]+$/.test(p.slug || "")) problems.push(`pagina con slug non valido: «${p.slug}»`);
  for (const f of ["title", "description"]) if (!p[f]) problems.push(`${p.slug}: manca «${f}»`);
  for (const l of LANGS) if (!(p.label && p.label[l])) problems.push(`${p.slug}: manca l'etichetta in «${l}»`);
}
if (problems.length) {
  console.error("Contenuti incompleti:\n  " + problems.slice(0, 40).join("\n  "));
  process.exit(1);
}
if (process.argv.includes("--check")) {
  console.log(`Contenuti a posto: ${LANGS.map(l => `${l} ${Object.keys(update[l]).length}`).join(" · ")} · ${remove.length} rimozioni · ${pages.length} pagine per tipo di cliente.`);
  process.exit(0);
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inline = s => s.replace(/<\/script/gi, "<\\/script");
const base = read("base.html").replace(/\r\n/g, "\n");

/* etichette dei collegamenti alle pagine, nel piè di pagina di tutte */
const pageLabels = Object.fromEntries(LANGS.map(l => [l, Object.fromEntries(pages.map(p => [`footer.page.${p.slug}`, p.label[l]]))]));

function build(page) {
  const slug = page ? page.slug : "";
  const url = SITE_URL + "/" + (slug ? slug + "/" : "");
  let html = base;
  const once = (needle, replacement, what) => {
    const n = html.split(needle).length - 1;
    if (n !== 1) throw new Error(`${slug || "home"} · ${what}: trovato ${n} volte invece di una. Il sito di base è cambiato?`);
    html = html.replace(needle, () => replacement);
  };

  /* 1. i contenuti: aggiunti e tolti subito prima dell'avvio della pagina */
  const nuovi = Object.fromEntries(LANGS.map(l => [l, Object.assign({}, update[l], pageLabels[l], page && page.content && page.content[l])]));
  const via = remove.concat((page && page.remove) || []);
  once("/* boot */\nrender();", `/* ═══ AGGIORNAMENTO DEI CONTENUTI ═══
   Generato da build.mjs a partire da src/update/${page ? " e src/pages/" + slug + ".json" : ""}. Non modificare qui. */
(function(){
  const RIMUOVI=${inline(JSON.stringify(via))};
  const NUOVI=${inline(JSON.stringify(nuovi))};
  for(const l of Object.keys(CONTENT)){
    Object.assign(CONTENT[l],NUOVI[l]||{});
    for(const k of Object.keys(CONTENT[l])) if(RIMUOVI.some(r=>k===r||(r.endsWith(".")&&k.startsWith(r)))) delete CONTENT[l][k];
  }
})();

/* boot */
render();`, "punto di avvio");

  /* 2. l'ordine dei lavori */
  const m = /const workOrder=\[[^\]]*\];/.exec(html);
  if (!m) throw new Error("ordine dei lavori: riga non trovata");
  once(m[0], `const workOrder=${JSON.stringify((page && page.order) || order)};`, "ordine dei lavori");

  /* 3. tre errori del sito di base */
  /* la nota «sono esempi, non lavori consegnati» compariva anche in fondo alle pagine dei lavori veri */
  once('document.getElementById("vnote").textContent=T("ui.vista.note");',
    'document.getElementById("vnote").textContent=/^c\\d/.test(slug)?T("ui.vista.note"):"";', "nota delle sottopagine");
  /* il titolo del modulo mostrava le parentesi quadre */
  once('<h3 data-t="contact.form.title"></h3>', '<h3 data-t="contact.form.title" data-html="1"></h3>', "titolo del modulo");
  /* senza JavaScript la pagina parlava di tre lingue: sono quattro */
  once("nelle tre lingue", "nelle quattro lingue", "testo senza JavaScript");

  /* 4. la lingua può arrivare dall'indirizzo (?lang=en) o essere fissata dalla pagina: allora non si chiede */
  once("  if(GATE){\n    setTimeout(()=>{GATE.hidden=false;", "  if(GATE && !window.V26_LINGUA){\n    setTimeout(()=>{GATE.hidden=false;", "scelta della lingua");
  once('scegliLinguaIngresso("it");', 'scegliLinguaIngresso(window.V26_LINGUA||"it");', "lingua predefinita");
  const lingua = page
    ? `window.V26_LINGUA=${JSON.stringify(page.lang || "it")};`
    : `window.V26_LINGUA=(function(){var m=/[?&]lang=(it|en|es|fr)\\b/.exec(location.search);return m?m[1]:null})();`;

  /* 5. intestazione: indirizzi assoluti, e per le pagine titolo e descrizione propri */
  once("<!-- og:url: scrivi il dominio in dominio.txt e ricostruisci -->",
    `<meta property="og:url" content="${url}">\n<link rel="canonical" href="${url}">`, "og:url");
  once('<meta property="og:image" content="anteprima.png">', `<meta property="og:image" content="${SITE_URL}/anteprima.png">`, "og:image");
  once('<meta name="twitter:image" content="anteprima.png">', `<meta name="twitter:image" content="${SITE_URL}/anteprima.png">`, "twitter:image");
  if (page) {
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(page.title)}</title>`)
      .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, (_, a, b) => a + esc(page.title) + b)
      .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, (_, a, b) => a + esc(page.description) + b);
  }

  /* 6. collegamenti fra le pagine: dal piè di pagina di ognuna alle altre, e dal marchio alla principale */
  if (pages.length) {
    once('<a href="#legale/note" data-t="footer.note"></a>', '<a href="#legale/note" data-t="footer.note"></a>' +
      pages.filter(p => p.slug !== slug).map(p => `\n      <a href="${slug ? "../" : ""}${p.slug}/" data-t="footer.page.${p.slug}"></a>`).join("") +
      (slug ? `\n      <a href="../">V26 AI Studio</a>` : ""), "collegamenti alle pagine");
  }
  let css = "#vpartner[hidden]{display:none!important}";
  if (page) {
    once('<a href="#hero" class="brand" aria-label="V26 AI Studio">', '<a href="../" class="brand" aria-label="V26 AI Studio">', "marchio");
    const hide = page.hide || [];
    css += hide.concat(hide.filter(s => /^#[a-z]+$/.test(s)).map(s => `a[href="${s}"]`)).concat([".lang"]).join(",") + "{display:none!important}";
    /* le immagini stanno una cartella più su */
    html = html.split("work-media/").join("../work-media/").split("method-media/").join("../method-media/");
  }
  once("</head>", `<script>${lingua}</script>\n<style>${css}</style>\n</head>`, "chiusura di head");

  const dir = slug ? join(here, slug) : here;
  if (slug) mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
  return { url, kb: (Buffer.byteLength(html) / 1024).toFixed(0) };
}

const built = [build(null)].concat(pages.map(build));
writeFileSync(join(here, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  built.map(b => `  <url><loc>${b.url}</loc></url>`).join("\n") + `\n</urlset>\n`);
console.log(built.map(b => `${b.url} · ${b.kb} KB`).join("\n") + `\nsitemap.xml · ${built.length} indirizzi`);
