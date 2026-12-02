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
/* "browser": la principale si apre nella lingua del browser · "scelta": chiede sempre la lingua all'arrivo, com'era */
const LINGUA_INIZIALE = "browser";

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
  if (p.footer !== false) for (const l of LANGS) if (!(p.label && p.label[l])) problems.push(`${p.slug}: manca l'etichetta in «${l}»`);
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
const linked = pages.filter(p => p.footer !== false);
const pageLabels = Object.fromEntries(LANGS.map(l => [l, Object.fromEntries(linked.map(p => [`footer.page.${p.slug}`, p.label[l]]))]));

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

/* ═══ INTESTAZIONE CHE SI ADATTA ═══
   Le voci del menu hanno lunghezze diverse nelle quattro lingue: invece di soglie fisse,
   si misura. Se non entrano: via il sottotitolo del marchio, poi voci più vicine, poi menu a scomparsa. */
(function(){
  const n=document.querySelector("nav.navi"); if(!n) return;
  const PASSI=["v26-n1","v26-n2","v26-n3"];
  const fuori=()=>{
    const b=n.getBoundingClientRect(); if(!b.width) return false;
    /* sugli schermi larghi l'intestazione esce a destra dalla colonna dei contenuti, com'era nel sito di base:
       va bene finché resta un margine dal bordo dello schermo */
    const limite=document.documentElement.clientWidth-Math.max(20,parseFloat(getComputedStyle(n).paddingRight)/2); let prima=-1e9;
    for(const e of [n.querySelector(".brand"),...n.querySelectorAll(".navlinks a"),...n.querySelectorAll(".navr > *")]){
      if(!e) continue; const r=e.getBoundingClientRect(); if(!r.width) continue;
      if(r.right>limite||r.left<prima-1) return true; prima=r.right;
    }
    return false;
  };
  const adatta=()=>{ n.classList.remove(...PASSI); for(const c of PASSI){ if(!fuori()) break; n.classList.add(c); } };
  addEventListener("resize",adatta);
  new MutationObserver(adatta).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  if(window.ResizeObserver){ const ro=new ResizeObserver(adatta); for(const s of [".brand",".navlinks",".navr"]){ const e=n.querySelector(s); if(e) ro.observe(e); } }
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(adatta);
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
  /* cambiando lingua con una sottopagina aperta, la sottopagina restava nella lingua di prima */
  once("  render();\n  setTheme(THEME);\n}", "  render();\n  setTheme(THEME);\n  if(vistaAperta) disegnaVista(vistaAperta);\n}", "lingua delle sottopagine");
  /* l'animazione d'ingresso a volte si fermava al primo fotogramma: un tempo negativo dava un raggio non valido */
  once("const p=Math.min(1,(ora-warpInizio)/DURATA_SALTO);", "const p=Math.max(0,Math.min(1,(ora-warpInizio)/DURATA_SALTO));", "animazione d'ingresso");
  /* «Ricerca» c'era nel menu del telefono ma non in quello del computer */
  once('      <a href="#compliance" data-t="nav.compliance"></a>\n      <a href="#about" data-t="about.kicker"></a>',
    '      <a href="#compliance" data-t="nav.compliance"></a>\n      <a href="#research" data-t="nav.research"></a>\n      <a href="#about" data-t="about.kicker"></a>', "voce Ricerca nel menu");
  /* immagini in WebP: stesse immagini, un decimo del peso */
  once("work-media/project-${w._i}.jpg", "work-media/project-${w._i}.webp", "immagini dei lavori");
  if ((html.match(/method-media\/method-0\d-[a-z]+\.png/g) || []).length < 4) throw new Error("immagini del metodo: riferimenti non trovati");
  html = html.replace(/(method-media\/method-0\d-[a-z]+)\.png/g, "$1.webp");

  /* 4. la lingua può arrivare dall'indirizzo (?lang=en) o essere fissata dalla pagina: allora non si chiede */
  once("  if(GATE){\n    setTimeout(()=>{GATE.hidden=false;", "  if(GATE && !window.V26_LINGUA){\n    setTimeout(()=>{GATE.hidden=false;", "scelta della lingua");
  once('scegliLinguaIngresso("it");', 'scegliLinguaIngresso(window.V26_LINGUA||"it");', "lingua predefinita");
  const lingua = page
    ? `window.V26_LINGUA=${JSON.stringify(page.lang || "it")};`
    /* sulla principale: prima l'indirizzo (?lang=en), poi la lingua dichiarata dal browser se è una delle quattro;
       altrimenti resta la schermata di scelta. Con LINGUA_INIZIALE = "scelta" la schermata torna per tutti. */
    : `window.V26_LINGUA=(function(){var m=/[?&]lang=(it|en|es|fr)\\b/.exec(location.search);if(m)return m[1];` +
      (LINGUA_INIZIALE === "browser"
        ? `var l=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];` +
          `for(var i=0;i<l.length;i++){var c=String(l[i]).slice(0,2).toLowerCase();if(/^(it|en|es|fr)$/.test(c))return c}`
        : "") +
      `return null})();`;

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
      linked.filter(p => p.slug !== slug).map(p => `\n      <a href="${slug ? "../" : ""}${p.slug}/" data-t="footer.page.${p.slug}"></a>`).join("") +
      (slug ? `\n      <a href="../">V26 AI Studio</a>` : ""), "collegamenti alle pagine");
  }
  let css = "#vpartner[hidden]{display:none!important}" +
    /* intestazione: il pulsante «Parliamone» finiva fuori dallo schermo; le classi le mette lo script che misura */
    ".navi.v26-n1 .brand small{display:none}.navi.v26-n2 .navlinks{gap:clamp(8px,1.1vw,18px)}" +
    ".navi.v26-n3 .navlinks{display:none}.navi.v26-n3 .burger{display:block}" +
    /* il riquadro «costruirlo insieme» tagliava testo e pulsante sui telefoni stretti; il menu non scorreva in orizzontale */
    ".cap-collab>*{min-width:0}.cap-collab-action .btn{white-space:normal;max-width:100%}#mob{overflow-y:auto}";
  if (page && page.alternate) for (const [l, s] of Object.entries(page.alternate))
    once("</head>", `<link rel="alternate" hreflang="${l}" href="${SITE_URL}/${s}/">\n</head>`, "pagina alternativa");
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
/* robots.txt: indica la mappa del sito ai motori di ricerca */
writeFileSync(join(here, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(built.map(b => `${b.url} · ${b.kb} KB`).join("\n") + `\nsitemap.xml · ${built.length} indirizzi`);
