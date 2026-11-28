#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════
   V26 AI STUDIO — build
   Mette insieme src/ in un solo file: index.html.
   Nessuna dipendenza: basta Node 18 o più recente.

     node build.mjs            → scrive index.html
     node build.mjs --check    → controlla soltanto le chiavi dei testi

   Il sito pubblicato è quel file e niente altro: caratteri incorporati,
   nessuna richiesta a terzi, nessun cookie, nessuna memoria locale.
   ═══════════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = (...p) => join(here, "src", ...p);
const read = (...p) => readFileSync(src(...p), "utf8");
const require = createRequire(import.meta.url);

const LANGS = ["it", "en", "es", "fr"];
const SITE_URL = read("site.txt").trim().replace(/\/+$/, "");

/* ── testi ─────────────────────────────────────────────────── */
const CONTENT = Object.fromEntries(LANGS.map(l => [l, JSON.parse(read("content", `${l}.json`))]));
const problems = [];
for (const l of LANGS.slice(1)) {
  for (const k of Object.keys(CONTENT.it)) if (!(k in CONTENT[l])) problems.push(`${l}: manca «${k}»`);
  for (const k of Object.keys(CONTENT[l])) if (!(k in CONTENT.it)) problems.push(`${l}: «${k}» non esiste in italiano`);
}
if (problems.length) {
  console.error(`Testi non allineati fra le lingue (${problems.length}):\n  ` + problems.slice(0, 40).join("\n  "));
  process.exit(1);
}
if (process.argv.includes("--check")) {
  console.log(`Testi allineati: ${Object.keys(CONTENT.it).length} chiavi × ${LANGS.length} lingue.`);
  process.exit(0);
}

/* ── rendering dell'italiano dentro l'HTML ─────────────────── */
const { make, esc } = require(src("render.js"));
const used = new Set();
const T = k => { used.add(k); return CONTENT.it[k] || ""; };
const R = make(T);
const main = R.main();
const chrome = R.chrome();
["privacy", "cookie", "note"].forEach(w => R.legal(w));          // solo per contare le chiavi usate

/* ── caratteri incorporati ─────────────────────────────────── */
const font = (family, file, style, weight) => {
  const b64 = readFileSync(src("fonts", file)).toString("base64");
  return `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64}) format("woff2")}`;
};
const FONTS = [
  "/* Instrument Serif · Inter Tight · JetBrains Mono — SIL Open Font License 1.1 */",
  font("V26 Serif", "v26-serif-normal-400.woff2", "normal", "400"),
  font("V26 Serif", "v26-serif-italic-400.woff2", "italic", "400"),
  font("V26 Sans", "v26-sans-normal-300_700.woff2", "normal", "300 700"),
  font("V26 Mono", "v26-mono-normal-400.woff2", "normal", "400")
].join("\n");

/* ── dati strutturati ──────────────────────────────────────── */
const JSONLD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "V26 AI Studio",
  legalName: "Vetrina26 di Alessandro Marino",
  url: SITE_URL + "/",
  description: CONTENT.it["meta.desc"],
  vatID: "IT02783170208",
  email: "infovetrina26@gmail.com",
  telephone: "+393338518263",
  address: { "@type": "PostalAddress", streetAddress: "via Andrea Barbato 21", postalCode: "46029", addressLocality: "Suzzara", addressRegion: "MN", addressCountry: "IT" },
  founder: { "@type": "Person", name: "Alessandro Marino", jobTitle: "Founder", affiliation: { "@type": "CollegeOrUniversity", name: "The Open University" } },
  knowsLanguage: LANGS
}).replace(/</g, "\\u003c");

/* ── montaggio ─────────────────────────────────────────────── */
const inlineScript = s => s.replace(/<\/script/gi, "<\\/script");
let html = read("template.html");
const put = (token, value) => { html = html.split(token).join(value); };

html = html.replace(/\{\{c:([a-z.]+)\}\}/g, (_, k) => {
  if (!(k in chrome)) throw new Error(`template: chiave sconosciuta ${k}`);
  return chrome[k];
});
put("{{META_TITLE}}", esc(CONTENT.it["meta.title"]));
put("{{META_DESC}}", esc(CONTENT.it["meta.desc"]));
put("{{SITE_URL}}", SITE_URL);
put("{{JSONLD}}", JSONLD);
put("{{FONTS}}", FONTS);
put("{{CSS}}", read("styles.css"));
put("{{MAIN}}", main);
put("{{CONTENT}}", inlineScript(JSON.stringify(CONTENT)));
put("{{RENDER}}", inlineScript(read("render.js")));
put("{{APP}}", inlineScript(read("app.js")));

const left = html.match(/\{\{[A-Za-z:_.]+\}\}/);
if (left) throw new Error(`template: segnaposto non risolto ${left[0]}`);

writeFileSync(join(here, "index.html"), html);
const kb = n => (n / 1024).toFixed(0) + " KB";
console.log(`index.html scritto: ${kb(Buffer.byteLength(html))} · ${Object.keys(CONTENT.it).length} chiavi × ${LANGS.length} lingue · ${SITE_URL}`);
