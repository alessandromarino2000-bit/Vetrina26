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
  const firstPara = s => String(s || "").split(/\n+/).filter(Boolean)[0] || "";
  const paras = s => String(s || "").split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const nn = i => String(i).padStart(2, "0");

  const ARROW = '<svg class="arw" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12L12 4M12 4H5.5M12 4v6.5" stroke="currentColor" stroke-width="1.4"/></svg>';
  const PLUS = '<svg class="plus" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" stroke="currentColor" stroke-width="1.4"/></svg>';

  /* Un segno per capacità: promemoria della materia, non decorazione. */
  const GLYPHS = [
    '<rect x="8" y="9" width="24" height="30" rx="3"/><path d="M14 19h12M14 25h8"/><circle cx="35" cy="33" r="7"/><path d="m32 33 2.2 2.2 4-4.4"/>',
    '<ellipse cx="24" cy="12" rx="14" ry="5"/><path d="M10 12v12c0 2.8 6.3 5 14 5s14-2.2 14-5V12M10 24v12c0 2.8 6.3 5 14 5s14-2.2 14-5V24"/>',
    '<rect x="6" y="8" width="12" height="10" rx="2"/><rect x="30" y="8" width="12" height="10" rx="2"/><rect x="18" y="30" width="12" height="10" rx="2"/><path d="M12 18v6h24v-6M24 24v6"/>',
    '<rect x="6" y="9" width="36" height="30" rx="3"/><path d="M6 17h36M11 13h.1M15 13h.1M19 13h.1M12 25h14M12 31h22"/>',
    '<path d="M24 6 39 12v11c0 9-6.2 15.7-15 19-8.8-3.3-15-10-15-19V12z"/><path d="m17 24 5 5 9-10"/>',
    '<circle cx="21" cy="21" r="12"/><path d="m30 30 11 11M15 21h12M21 15v12"/>',
    '<circle cx="18" cy="24" r="11"/><circle cx="30" cy="24" r="11"/><path d="M24 15v18"/>',
    '<path d="M5 18 24 9l19 9-19 9z"/><path d="M13 22v9c0 2.5 5 5 11 5s11-2.5 11-5v-9M43 18v11"/>'
  ];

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

    const shead = (num, kicker, title, extra) => `
  <header class="shead rv">
    <span class="sghost" aria-hidden="true">${num}</span>
    <p class="skick"><span class="snum">§ ${num}</span><span>${esc(T(kicker))}</span></p>
    <h2 class="stitle">${rich(T(title))}</h2>${extra || ""}
  </header>`;

    const statusClass = s => {
      if (s === T("ui.status.live")) return "st-live";
      if (s === T("ui.status.research")) return "st-res";
      if (s === T("ui.status.confidential")) return "st-conf";
      return "st-wip";
    };
    const status = s => s ? `<span class="status ${statusClass(s)}"><i></i>${esc(s)}</span>` : "";

    /* ── HERO ─────────────────────────────────────────────────── */
    function hero() {
      const rows = list("hero.ledger", "q").map(r => `
        <li class="lg-row" data-state="${esc(r.t("state"))}">
          <span class="lg-id">${esc(r.t("id"))}</span>
          <div class="lg-body">
            <p class="lg-q">${esc(r.t("q"))}</p>
            <p class="lg-a"><b class="tag tag-${esc(r.t("state"))}">${esc(r.t("tag"))}</b><span>${esc(r.t("a"))}</span></p>
          </div>
        </li>`).join("");
      const stats = list("hero.stat", "value").map(s => `
        <div class="stat"><dt data-count>${esc(s.t("value"))}</dt><dd>${esc(s.t("label"))}</dd></div>`).join("");
      const phrases = list("ticker", "title").map(p => `<li>${esc(p.t("title"))}</li>`).join("");
      return `
<section id="hero" class="hero">
  <canvas class="hero-fx" id="heroFx" aria-hidden="true"></canvas>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="hero-kick">${esc(T("hero.kicker"))}</p>
      <h1 id="h1">${rich(T("hero.headline"))}</h1>
      <p class="hero-sub">${esc(T("hero.subline"))}</p>
      <div class="hero-cta">
        <a href="#contact" class="btn btn-p"><span>${esc(T("hero.cta.primary"))}</span>${ARROW}</a>
        <a href="#work" class="btn btn-s"><span>${esc(T("hero.cta.secondary"))}</span></a>
      </div>
    </div>
    <div class="ledger-wrap">
      <figure class="ledger" id="ledger">
        <figcaption><span class="lg-t">${esc(T("hero.ledger.title"))}</span><span class="lg-n">${esc(T("hero.ledger.note"))}</span></figcaption>
        <ol class="lg-rows">${rows}
        </ol>
        <div class="lg-sign"><span>${esc(T("hero.ledger.sign.label"))}</span><i></i><span>${esc(T("hero.ledger.sign.value"))}</span></div>
        <span class="stamp" aria-hidden="true">${esc(T("hero.ledger.stamp"))}</span>
      </figure>
    </div>
  </div>
  <div class="wrap"><dl class="stats rv">${stats}
  </dl></div>
</section>
<div class="ticker">
  <ul class="ticker-track">${phrases}</ul>
  <ul class="ticker-track" aria-hidden="true">${phrases}</ul>
</div>`;
    }

    /* ── LAVORI ───────────────────────────────────────────────── */
    function work() {
      const nums = list("case.onus.num", "value").map(n => `
          <div class="num"><dt>${esc(n.t("value"))}</dt><dd>${esc(n.t("label"))}</dd></div>`).join("");
      const pipe = list("case.onus.pipe", "title").map(p => `
          <li><span class="pi">${p.i}</span><h4>${esc(p.t("title"))}</h4><p>${esc(p.t("body"))}</p></li>`).join("");
      const rules = list("case.onus.rule", "title").map(r => `<li>${esc(r.t("title"))}</li>`).join("");

      const onus = `
  <article class="case case-onus invert rv" id="onus">
    <header class="case-head">
      <p class="case-kick"><span class="chip chip-a">${esc(T("ui.featured"))}</span><span>${esc(T("case.onus.sector"))}</span></p>
      <p class="case-name"><b>${esc(T("case.onus.name"))}</b><i>${esc(T("case.onus.tagline"))}</i></p>
      <h3 class="case-title">${rich(T("case.onus.title"))}</h3>
    </header>
    <div class="case-cols">
      <div class="case-text">
        <p>${esc(T("case.onus.body.01"))}</p>
        <p>${esc(T("case.onus.body.02"))}</p>
      </div>
      <dl class="nums">${nums}
      </dl>
    </div>
    <div class="pipe">
      <p class="mini">${esc(T("case.onus.pipe.kicker"))}</p>
      <ol class="pipe-steps">${pipe}
      </ol>
    </div>
    <div class="case-foot">
      <div class="cf cf-check">
        <p class="mini">${esc(T("case.onus.recheck.kicker"))}</p>
        <p>${esc(T("case.onus.recheck.body"))}</p>
      </div>
      <div class="cf cf-caught">
        <p class="mini">${esc(T("case.onus.caught.kicker"))}</p>
        <p>${esc(T("case.onus.caught.body"))}</p>
      </div>
      <div class="cf cf-rules">
        <p class="mini">${esc(T("case.onus.rules.kicker"))}</p>
        <ol class="rules">${rules}</ol>
      </div>
    </div>
    <footer class="case-end">
      <p>${esc(T("case.onus.note"))}</p>
      <a href="#contact" class="tlink"><span>${esc(T("case.onus.cta"))}</span>${ARROW}</a>
    </footer>
  </article>`;

      const aol = `
  <article class="case case-aol rv" id="atomic-aol">
    <div class="aol-main">
      <p class="case-kick"><span class="chip">${esc(T("case.aol.kicker"))}</span>${status(T("case.aol.status"))}</p>
      <p class="case-name"><b>${esc(T("case.aol.name"))}</b><i>${esc(T("case.aol.sector"))}</i></p>
      <h3 class="case-title">${rich(T("case.aol.title"))}</h3>
      <p class="aol-body">${esc(T("case.aol.body.01"))}</p>
    </div>
    <div class="aol-side">
      <p class="mini">${esc(T("case.aol.thesis.kicker"))}</p>
      <p class="thesis">${esc(T("case.aol.thesis"))}</p>
      <p class="mini">${esc(T("case.aol.pattern.kicker"))}</p>
      <p>${esc(T("case.aol.pattern"))}</p>
    </div>
  </article>`;

      const items = list("work", "title").map(w => {
        const name = w.t("name");
        const url = w.t("partnerUrl");
        const nameHtml = name ? (url
          ? `<a class="wname" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}${ARROW}</a>`
          : `<span class="wname">${esc(name)}</span>`) : "";
        return `
    <details class="wrow rv" name="work">
      <summary>
        <span class="wnum">${w.i}</span>
        <span class="wmain"><b>${esc(w.t("title"))}</b><i>${esc(w.t("sector"))}</i></span>
        ${status(w.t("status"))}${PLUS}
      </summary>
      <div class="wbody">${nameHtml}<p>${esc(w.t("body"))}</p></div>
    </details>`;
      }).join("");

      return `
<section id="work" class="sec"><div class="wrap">${shead("01", "nav.work", "work.title")}
  ${onus}
  ${aol}
  <div class="wlist-head rv"><h3>${rich(T("work.list.title"))}</h3><p>${esc(T("work.note"))}</p></div>
  <div class="wlist">${items}
  </div>
</div></section>`;
    }

    /* ── LA DOMANDA: una fascia a tutto colore ────────────────── */
    function band() {
      return `
<aside class="band"><div class="wrap">
  <blockquote class="rv">${esc(T("intro.pull"))}</blockquote>
</div></aside>`;
    }

    /* ── METODO ───────────────────────────────────────────────── */
    function method() {
      const steps = list("method", "title").map(m => `
    <li class="mstep rv">
      <span class="mnum">${m.i}</span>
      <h3>${esc(m.t("title"))}</h3>
      <p>${esc(m.t("body"))}</p>
      <p class="mout">${esc(m.t("out"))}</p>
    </li>`).join("");
      return `
<section id="method" class="sec"><div class="wrap">${shead("02", "method.kicker", "method.title")}
  <ol class="msteps">${steps}
  </ol>
</div></section>`;
    }

    /* ── CAPACITÀ ─────────────────────────────────────────────── */
    function capabilities() {
      const caps = list("capabilities", "title").map((c, i) => `
    <li class="bcard spot rv">
      <div class="bhead"><svg class="glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[i % GLYPHS.length]}</svg><span class="cnum">${c.i}</span></div>
      <h3>${esc(c.t("title"))}</h3>
      <p>${esc(c.t("body"))}</p>
    </li>`).join("");
      return `
<section id="capabilities" class="sec"><div class="wrap">${shead("03", "capabilities.kicker", "capabilities.title",
        `<p class="slead">${esc(T("capabilities.principle.body"))}</p>`)}
  <ul class="bento">${caps}
  </ul>
</div></section>`;
    }

    /* ── INCARICHI ────────────────────────────────────────────── */
    function offer() {
      const offs = list("offer", "title").map((o, i) => `
    <details class="orow rv" name="offer"${i === 0 ? " open" : ""}>
      <summary><span class="onum">${o.i}</span><span class="oprob">${esc(o.t("problem"))}</span>${PLUS}</summary>
      <div class="obody">
        <div class="osol">
          <p class="mini mini-a">${esc(T("ui.offer.solution"))}</p>
          <h3>${esc(o.t("title"))}</h3>
          <p>${esc(o.t("body"))}</p>
        </div>
        <dl class="off-dl">
          <div><dt>${esc(T("ui.offer.form"))}</dt><dd>${esc(o.t("form"))}</dd></div>
          <div><dt>${esc(T("ui.offer.out"))}</dt><dd>${esc(o.t("out"))}</dd></div>
        </dl>
      </div>
    </details>`).join("");
      return `
<section id="offer" class="sec"><div class="wrap">${shead("04", "nav.offer", "offer.title", `<p class="slead">${esc(T("offer.lead"))}</p>`)}
  <div class="offs">${offs}
  </div>
  <aside class="collab rv">
    <div><h3>${esc(T("offer.extra.problem"))}</h3><p>${esc(T("offer.extra.title"))}</p></div>
    <a href="#contact" class="btn btn-p"><span>${esc(T("ui.offer.ask"))}</span>${ARROW}</a>
  </aside>
</div></section>`;
    }

    /* ── GARANZIE E REGOLE ────────────────────────────────────── */
    function compliance() {
      const ps = list("principles", "title").map(p => `
    <li class="prin spot rv">
      <p class="mini"><span class="snum">${p.i}</span>${esc(p.t("label"))}</p>
      <h3>${esc(p.t("title"))}</h3>
      <p>${esc(firstPara(p.t("body")))}</p>
    </li>`).join("");
      const facts = list("compliance", "fact").map(f => `
    <details class="fact rv" name="fact">
      <summary><b>${esc(f.t("fact"))}</b><span>${esc(f.t("short"))}</span>${PLUS}</summary>
      <p>${esc(f.t("detail"))}</p>
    </details>`).join("");
      return `
<section id="compliance" class="sec"><div class="wrap">${shead("05", "compliance.kicker", "compliance.title", `<p class="slead">${esc(T("compliance.body.01"))}</p>`)}
  <p class="sub-kick rv">${rich(T("principles.title"))}</p>
  <ul class="prins">${ps}
  </ul>
  <div class="facts">${facts}
  </div>
  <p class="fine rv">${esc(T("footer.legal"))}</p>
</div></section>`;
    }

    /* ── RICERCA E STUDI ──────────────────────────────────────── */
    function research() {
      const studies = list("studies", "title").map(s => `
    <li class="study rv"><span class="when">${esc(s.t("when"))}</span><div><h3>${esc(s.t("title"))}</h3>${s.t("body") ? `<p>${esc(s.t("body"))}</p>` : ""}</div></li>`).join("");
      const threads = list("research", "title").map(r => `
      <details class="thread" name="thread"><summary><span class="rnum">${r.i}</span><b>${esc(r.t("title"))}</b>${PLUS}</summary><p>${esc(r.t("body"))}</p></details>`).join("");
      return `
<section id="research" class="sec"><div class="wrap">${shead("06", "studies.kicker", "studies.title", `<p class="slead">${esc(T("studies.lead"))}</p>`)}
  <ol class="studies">${studies}
  </ol>
  <div class="threads-box rv">
    <div class="threads-head"><p class="mini mini-a">${esc(T("research.kicker"))}</p><h3>${rich(T("research.title"))}</h3><p>${esc(T("research.lead"))}</p></div>
    <div class="threads">${threads}
    </div>
  </div>
</div></section>`;
    }

    /* ── CHI C'È DIETRO ───────────────────────────────────────── */
    function about() {
      const fails = list("about.fail", "title").map(f => `
      <li><h4>${esc(f.t("title"))}</h4><p>${esc(f.t("body"))}</p><p class="lesson"><b>${esc(T("about.fail.lesson"))}</b> ${esc(f.t("lesson"))}</p></li>`).join("");
      return `
<section id="about" class="sec"><div class="wrap">${shead("07", "about.kicker", "about.title")}
  <div class="about">
    <div class="about-text rv">
      <p class="lead">${esc(T("about.body.01"))}</p>
      <p>${esc(T("about.body.02"))}</p>
      <p>${esc(T("about.body.03"))}</p>
      <p class="fine">${esc(T("about.team"))}</p>
    </div>
    <div class="fails rv">
      <p class="mini mini-a">${esc(T("about.fail.kicker"))}</p>
      <h3>${esc(T("about.fail.title"))}</h3>
      <ol>${fails}
      </ol>
    </div>
  </div>
</div></section>`;
    }

    /* ── CONTATTI ─────────────────────────────────────────────── */
    function contact() {
      const opts = [`<option value="">${esc(T("contact.form.che.empty"))}</option>`]
        .concat(list("offer", "title").map(o => `<option>${esc(o.t("title"))}</option>`))
        .concat([`<option>${esc(T("contact.form.che.onus"))}</option>`, `<option>${esc(T("contact.form.che.other"))}</option>`]).join("");
      const mail = T("contact.email.value");
      const tel = String(T("contact.phone.value")).replace(/[^+\d]/g, "");
      return `
<section id="contact" class="sec sec-contact"><div class="wrap">
  <h2 class="ctitle rv">${rich(T("contact.title"))}</h2>
  <p class="csub rv">${esc(T("contact.subtitle"))}</p>
  <div class="cgrid rv">
    <div class="cbox">
      <p class="mini mini-a">${esc(T("contact.form.kick"))}</p>
      <h3>${rich(T("contact.form.title"))}</h3>
      <p class="cl">${esc(T("contact.form.lead"))}</p>
      <div class="fields">
        <label><span>${esc(T("contact.form.chi.label"))}</span><input type="text" id="fchi" autocomplete="organization" maxlength="70"></label>
        <label><span>${esc(T("contact.form.che.label"))}</span><select id="fche">${opts}</select></label>
        <label><span>${esc(T("contact.form.dove.label"))}</span><textarea id="fdove" rows="3" maxlength="420"></textarea></label>
      </div>
      <div class="cprev" aria-live="polite">
        <p><b>${esc(T("contact.form.subject.label"))}</b><span id="fogg"></span></p>
        <p><b>${esc(T("contact.form.body.label"))}</b><span id="fcorpo"></span></p>
      </div>
      <div class="cact">
        <a class="btn btn-p" id="fapri" href="mailto:${esc(mail)}"><span>${esc(T("contact.form.cta"))}</span>${ARROW}</a>
        <button type="button" class="btn btn-s" id="fcopia"><span>${esc(T("contact.form.copy"))}</span></button>
      </div>
      <p class="cfall" id="cfall"><span id="cfalltx">${esc(T("contact.form.fallback"))}</span>
        <a id="fgmail" href="#" target="_blank" rel="noopener noreferrer">Gmail</a>
        <a id="foutlook" href="#" target="_blank" rel="noopener noreferrer">Outlook</a></p>
      <p class="fine">${esc(T("contact.form.note"))}</p>
      <a class="tlink" href="#legale/privacy"><span>${esc(T("contact.form.privacy.link"))}</span>${ARROW}</a>
    </div>
    <div class="cbox cbox-d">
      <p class="mini">${esc(T("contact.direct.kick"))}</p>
      <h3>${esc(T("contact.direct.title"))}</h3>
      <a class="cmail" href="mailto:${esc(mail)}"><span>${esc(T("contact.email.label"))}</span><b>${esc(mail)}</b></a>
      <button type="button" class="ccopy" id="fcopiam" data-copy="${esc(mail)}"><span>${esc(T("contact.direct.copy"))}</span></button>
      <div class="clines">
        <a href="https://wa.me/${esc(tel.replace("+", ""))}" target="_blank" rel="noopener noreferrer"><span>${esc(T("contact.wa.label"))}</span><b>${esc(T("contact.wa.value"))}</b>${ARROW}</a>
        <a href="tel:${esc(tel)}"><span>${esc(T("contact.phone.label"))}</span><b>${esc(T("contact.phone.value"))}</b>${ARROW}</a>
        <a href="mailto:alessandromarino2000@gmail.com"><span>${esc(T("contact.email.alt.label"))}</span><b>alessandromarino2000@gmail.com</b>${ARROW}</a>
      </div>
      <p class="fine">${esc(T("contact.response"))}</p>
      <p class="fine">${esc(T("contact.location"))}</p>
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
      const sig = String(T("nav.signature")).replace("|", " ");
      return {
        "nav.signature": esc(sig),
        "nav.work": esc(T("nav.work")),
        "nav.method": esc(T("nav.method")),
        "nav.capabilities": esc(T("nav.capabilities")),
        "nav.offer": esc(T("nav.offer")),
        "nav.compliance": esc(T("nav.compliance")),
        "nav.research": esc(T("nav.research")),
        "nav.about": esc(T("about.kicker")),
        "nav.cta": esc(T("nav.cta")),
        "ui.skip": esc(T("ui.skip")),
        "ui.menu": esc(T("ui.menu")),
        "ui.close": esc(T("ui.close")),
        "footer.tagline": rich(T("footer.tagline")),
        "footer.copyright": esc(String(T("footer.copyright")).replace("{year}", String(new Date().getFullYear()))),
        "footer.legalline": esc(T("footer.legalline")),
        "footer.privacy": esc(T("footer.privacy")),
        "footer.cookie": esc(T("footer.cookie")),
        "footer.note": esc(T("footer.note")),
        "ui.back.to.top": esc(T("ui.back.to.top"))
      };
    }

    const main = () => [hero(), work(), band(), method(), capabilities(), offer(), compliance(), research(), about(), contact()].join("\n");

    return { main, legal, chrome };
  }

  const api = { make, esc };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.V26Render = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
