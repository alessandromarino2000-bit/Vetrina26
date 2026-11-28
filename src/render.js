/* ═══════════════════════════════════════════════════════════════
   V26 AI STUDIO — rendering
   Un solo modulo, usato due volte: da build.mjs per scrivere l'italiano
   dentro l'HTML (il sito si legge anche senza JavaScript) e dal browser
   quando si cambia lingua. Riceve T(chiave) e restituisce stringhe.
   ═══════════════════════════════════════════════════════════════ */
(function (root) {
  "use strict";

  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* I titoli possono contenere <br>, <em> e [parte in secondo piano]. */
  const rich = s => esc(s)
    .replace(/&lt;br&gt;/g, "<br>")
    .replace(/&lt;(\/?)em&gt;/g, "<$1em>")
    .replace(/\[([^\]]*)\]/g, "<em>$1</em>");
  const plain = s => String(s || "").replace(/[\[\]]/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const paras = s => String(s || "").split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const nn = i => String(i).padStart(2, "0");

  function make(T) {
    /* Elenchi numerati: prefix.01.field, prefix.02.field … finché esistono. */
    const list = (prefix, field) => {
      const out = [];
      for (let i = 1; i < 60; i++) {
        const k = `${prefix}.${nn(i)}`;
        if (!T(`${k}.${field}`)) break;
        out.push({ k, i: nn(i), t: f => T(`${k}.${f}`) });
      }
      return out;
    };

    function hero() {
      const facts = list("hero.stat", "value").map(s => `
      <div><dt>${esc(s.t("value"))}</dt><dd>${esc(s.t("label"))}</dd></div>`).join("");
      return `
<section id="hero" class="hero"><div class="wrap">
  <h1>${rich(T("hero.headline"))}</h1>
  <p class="lead">${esc(T("hero.subline"))}</p>
  <p><a href="#contact" class="link">${esc(T("hero.cta.primary"))}</a></p>
  <dl class="facts">${facts}
  </dl>
</div></section>`;
    }

    function work() {
      const nums = list("case.onus.num", "value").map(n => `
        <div><dt>${esc(n.t("value"))}</dt><dd>${esc(n.t("label"))}</dd></div>`).join("");
      const items = list("work", "title").map(w => {
        const name = w.t("name"), url = w.t("partnerUrl");
        const partner = name && url ? ` · <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>` : "";
        return `
      <li><b>${esc(w.t("title"))}</b><span>${esc(w.t("sector"))}${partner}</span></li>`;
      }).join("");
      return `
<section id="work" class="sec"><div class="wrap">
  <div class="row">
    <p class="label">${esc(T("case.onus.name"))}</p>
    <div>
      <h2>${rich(T("case.onus.title"))}</h2>
      <p class="txt">${esc(T("case.onus.body.01"))}</p>
      <dl class="nums">${nums}
      </dl>
      <p class="note">${esc(T("case.onus.note"))}</p>
    </div>
  </div>
  <div class="row">
    <p class="label">${esc(T("case.aol.name"))}</p>
    <div>
      <h2 class="h2s">${rich(T("case.aol.title"))}</h2>
      <p class="txt">${esc(T("case.aol.body.01"))}</p>
      <p class="note">${esc(T("case.aol.thesis"))}</p>
    </div>
  </div>
  <div class="row">
    <p class="label">${esc(plain(T("work.list.title")).split(".")[0])}</p>
    <ul class="list">${items}
    </ul>
  </div>
</div></section>`;
    }

    function how() {
      const offers = list("offer", "title").map(o => `<li>${esc(o.t("title"))}</li>`).join("");
      const prins = list("principles", "title").map(p => `<li>${esc(p.t("title"))}</li>`).join("");
      return `
<section id="how" class="sec"><div class="wrap">
  <div class="row">
    <p class="label">${esc(T("principles.kicker"))}</p>
    <div>
      <p class="big">${esc(T("intro.pull"))}</p>
      <div class="two">
        <div><h3>${esc(T("nav.offer"))}</h3><ol class="plainlist">${offers}</ol></div>
        <div><h3>${esc(plain(T("principles.title")))}</h3><ol class="plainlist">${prins}</ol></div>
      </div>
      <p class="note">${esc(T("compliance.body.01"))}</p>
    </div>
  </div>
</div></section>`;
    }

    function research() {
      const studies = list("studies", "title").map(s => `
      <li><b>${esc(s.t("title"))}</b><span>${esc(s.t("when"))}</span></li>`).join("");
      return `
<section id="research" class="sec"><div class="wrap">
  <div class="row">
    <p class="label">${esc(T("studies.kicker"))}</p>
    <ul class="list">${studies}
    </ul>
  </div>
</div></section>`;
    }

    function about() {
      return `
<section id="about" class="sec"><div class="wrap">
  <div class="row">
    <p class="label">${esc(plain(T("about.title")))}</p>
    <div>
      <p class="big">${esc(T("about.body.01"))}</p>
      <p class="txt">${esc(T("about.body.03"))}</p>
    </div>
  </div>
</div></section>`;
    }

    function contact() {
      const opts = [`<option value="">${esc(T("contact.form.che.empty"))}</option>`]
        .concat(list("offer", "title").map(o => `<option>${esc(o.t("title"))}</option>`))
        .concat([`<option>${esc(T("contact.form.che.onus"))}</option>`, `<option>${esc(T("contact.form.che.other"))}</option>`]).join("");
      const mail = T("contact.email.value");
      const tel = String(T("contact.phone.value")).replace(/[^+\d]/g, "");
      return `
<section id="contact" class="sec"><div class="wrap">
  <h2 class="ctitle">${rich(T("contact.title"))}</h2>
  <div class="cgrid">
    <div class="direct">
      <a class="mail" href="mailto:${esc(mail)}">${esc(mail)}</a>
      <a href="https://wa.me/${esc(tel.replace("+", ""))}" target="_blank" rel="noopener noreferrer">${esc(T("contact.wa.label"))} · ${esc(T("contact.wa.value"))}</a>
      <a href="tel:${esc(tel)}">${esc(T("contact.phone.label"))} · ${esc(T("contact.phone.value"))}</a>
      <p class="note">${esc(T("contact.response"))}</p>
    </div>
    <div class="form">
      <label><span>${esc(T("contact.form.chi.label"))}</span><input type="text" id="fchi" autocomplete="organization" maxlength="70"></label>
      <label><span>${esc(T("contact.form.che.label"))}</span><select id="fche">${opts}</select></label>
      <label><span>${esc(T("contact.form.dove.label"))}</span><textarea id="fdove" rows="3" maxlength="420"></textarea></label>
      <p><a class="btn" id="fapri" href="mailto:${esc(mail)}">${esc(T("contact.form.cta"))}</a></p>
      <p class="note" id="cfall"><span id="cfalltx">${esc(T("contact.form.fallback"))}</span>
        <a id="fgmail" href="#" target="_blank" rel="noopener noreferrer">Gmail</a>
        <a id="foutlook" href="#" target="_blank" rel="noopener noreferrer">Outlook</a>
        · <a href="#legale/privacy">${esc(T("contact.form.privacy.link"))}</a></p>
    </div>
  </div>
</div></section>`;
    }

    /* ── PAGINE LEGALI (dentro il dialogo) ────────────────────── */
    function legal(which) {
      const secs = list(`legal.${which}`, "h").map(s => `<section><h3>${esc(s.t("h"))}</h3>${paras(s.t("p"))}</section>`).join("");
      return { title: T(`legal.${which}.title`), updated: T(`legal.${which}.updated`), html: secs };
    }

    /* ── TESTI FUORI DAL <main>: intestazione e piè di pagina ─── */
    function chrome() {
      return {
        "nav.work": esc(T("nav.work")),
        "nav.how": esc(T("principles.kicker")),
        "nav.research": esc(T("nav.research")),
        "nav.about": esc(T("about.kicker")),
        "nav.cta": esc(T("nav.cta")),
        "ui.skip": esc(T("ui.skip")),
        "ui.close": esc(T("ui.close")),
        "footer.copyright": esc(String(T("footer.copyright")).replace("{year}", String(new Date().getFullYear()))),
        "footer.legalline": esc(T("footer.legalline")),
        "footer.privacy": esc(T("footer.privacy")),
        "footer.cookie": esc(T("footer.cookie")),
        "footer.note": esc(T("footer.note"))
      };
    }

    const main = () => [hero(), work(), how(), research(), about(), contact()].join("\n");

    return { main, legal, chrome };
  }

  const api = { make, esc };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.V26Render = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
