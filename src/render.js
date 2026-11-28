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
  const paras = s => String(s || "").split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join("");
  const nn = i => String(i).padStart(2, "0");

  const ARROW = '<svg class="arw" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12L12 4M12 4H5.5M12 4v6.5" stroke="currentColor" stroke-width="1.4"/></svg>';
  const PLUS = '<svg class="plus" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" stroke="currentColor" stroke-width="1.4"/></svg>';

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
    <p class="skick"><span class="snum">§ ${num}</span><span>${esc(T(kicker))}</span></p>
    <h2 class="stitle">${rich(T(title))}</h2>${extra || ""}
  </header>`;

    const statusClass = s => {
      if (s === T("ui.status.live")) return "st-live";
      if (s === T("ui.status.wip")) return "st-wip";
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
        <div class="stat"><dt>${esc(s.t("value"))}</dt><dd>${esc(s.t("label"))}</dd></div>`).join("");
      return `
<section id="hero" class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="hero-kick">${esc(T("hero.kicker"))}</p>
      <h1>${rich(T("hero.headline"))}</h1>
      <p class="hero-sub">${esc(T("hero.subline"))}</p>
      <div class="hero-cta">
        <a href="#contact" class="btn btn-p"><span>${esc(T("hero.cta.primary"))}</span>${ARROW}</a>
        <a href="#work" class="btn btn-s"><span>${esc(T("hero.cta.secondary"))}</span></a>
      </div>
    </div>
    <figure class="ledger" id="ledger">
      <figcaption><span class="lg-t">${esc(T("hero.ledger.title"))}</span><span class="lg-n">${esc(T("hero.ledger.note"))}</span></figcaption>
      <ol class="lg-rows">${rows}
      </ol>
      <div class="lg-sign"><span>${esc(T("hero.ledger.sign.label"))}</span><i></i><span>${esc(T("hero.ledger.sign.value"))}</span></div>
    </figure>
  </div>
  <div class="wrap"><dl class="stats rv">${stats}
  </dl></div>
</section>`;
    }

    /* ── LAVORI ───────────────────────────────────────────────── */
    function work() {
      const nums = list("case.onus.num", "value").map(n => `
          <div class="num"><dt>${esc(n.t("value"))}</dt><dd>${esc(n.t("label"))}</dd></div>`).join("");
      const pipe = list("case.onus.pipe", "title").map(p => `
          <li><span class="pi">${p.i}</span><h4>${esc(p.t("title"))}</h4><p>${esc(p.t("body"))}</p></li>`).join("");
      const rules = list("case.onus.rule", "title").map(r => `<li>${esc(r.t("title"))}</li>`).join("");

      const onus = `
  <article class="case case-onus rv" id="onus">
    <header class="case-head">
      <p class="case-kick"><span class="chip chip-a">${esc(T("ui.featured"))}</span><span>${esc(T("case.onus.sector"))}</span></p>
      <p class="case-name"><b>${esc(T("case.onus.name"))}</b><i>${esc(T("case.onus.tagline"))}</i></p>
      <h3 class="case-title">${rich(T("case.onus.title"))}</h3>
    </header>
    <div class="case-cols">
      <div class="case-text">
        <p>${esc(T("case.onus.body.01"))}</p>
        <p>${esc(T("case.onus.body.02"))}</p>
        <blockquote class="case-quote">${esc(T("case.onus.quote"))}</blockquote>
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
        <p class="cf-out">${esc(T("case.onus.outcome"))}</p>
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
    <header class="case-head">
      <p class="case-kick"><span class="chip">${esc(T("case.aol.kicker"))}</span><span>${esc(T("case.aol.sector"))}</span>${status(T("case.aol.status"))}</p>
      <p class="case-name"><b>${esc(T("case.aol.name"))}</b></p>
      <h3 class="case-title">${rich(T("case.aol.title"))}</h3>
    </header>
    <div class="case-cols">
      <div class="case-text">
        <p>${esc(T("case.aol.body.01"))}</p>
        <p>${esc(T("case.aol.body.02"))}</p>
      </div>
      <div class="case-side">
        <p class="mini">${esc(T("case.aol.thesis.kicker"))}</p>
        <p class="thesis">${esc(T("case.aol.thesis"))}</p>
        <p class="mini">${esc(T("case.aol.pattern.kicker"))}</p>
        <p>${esc(T("case.aol.pattern"))}</p>
      </div>
    </div>
  </article>`;

      const items = list("work", "title").map(w => {
        const det = list(`${w.k}.detail`, "title").map(d => `
            <li><b>${esc(d.t("title"))}</b><span>${esc(d.t("problem"))}</span></li>`).join("");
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
      <div class="wbody">${nameHtml}<p>${esc(w.t("body"))}</p>${det ? `<ul class="wdet">${det}</ul>` : ""}</div>
    </details>`;
      }).join("");

      return `
<section id="work" class="sec"><div class="wrap">${shead("01", "nav.work", "work.title")}
  ${onus}
  ${aol}
  <div class="wlist-head rv"><h3>${rich(T("work.list.title"))}</h3><p>${esc(T("work.note"))}</p></div>
  <div class="wlist">${items}
  </div>
  <a href="#contact" class="tlink tlink-lg rv"><span>${esc(T("work.cta"))}</span>${ARROW}</a>
</div></section>`;
    }

    /* ── STUDIO (manifesto) ───────────────────────────────────── */
    function studio() {
      return `
<section id="studio" class="sec sec-band"><div class="wrap">
  <blockquote class="pull rv">${esc(T("intro.pull"))}</blockquote>
  <div class="manifesto rv">
    <h2>${rich(T("intro.title"))}</h2>
    <div class="mcols"><p>${esc(T("intro.body.01"))}</p><p>${esc(T("intro.body.02"))}</p><p>${esc(T("intro.body.03"))}</p></div>
  </div>
</div></section>`;
    }

    /* ── METODO ───────────────────────────────────────────────── */
    function method() {
      const steps = list("method", "title").map(m => `
    <li class="mstep rv">
      <span class="mnum">${m.i}</span>
      <p class="mtag">${esc(m.t("tag"))}</p>
      <h3>${esc(m.t("title"))}</h3>
      <p>${esc(m.t("body"))}</p>
      <p class="mout"><b>${esc(T("ui.method.out"))}</b>${esc(String(m.t("out")).replace(/^[^:]+:\s*/, ""))}</p>
    </li>`).join("");
      return `
<section id="method" class="sec"><div class="wrap">${shead("02", "method.kicker", "method.title")}
  <ol class="msteps">${steps}
  </ol>
</div></section>`;
    }

    /* ── CAPACITÀ ─────────────────────────────────────────────── */
    function capabilities() {
      const caps = list("capabilities", "title").map(c => {
        const ex = list(`${c.k}.ex`, "title").map(e => `
          <li><b>${esc(e.t("title"))}</b><span>${esc(e.t("problem"))}</span><i>${esc(e.t("sector"))}</i></li>`).join("");
        const meta = String(c.t("meta") || "").split("·").map(s => s.trim()).filter(Boolean).map(s => `<li>${esc(s)}</li>`).join("");
        return `
    <details class="cap rv" name="cap">
      <summary>
        <span class="cnum">${c.i}</span>
        <span class="cmain"><b>${esc(c.t("title"))}</b><span>${esc(c.t("body"))}</span></span>
        ${PLUS}
      </summary>
      <div class="cbody">
        ${c.t("why") ? `<p class="cwhy"><b>${esc(T("ui.cap.why"))}</b> ${esc(c.t("why"))}</p>` : ""}
        <ul class="cmeta">${meta}</ul>
        <p class="cintro">${esc(c.t("exIntro"))}</p>
        <ul class="cex">${ex}
        </ul>
        <p class="cnote">${esc(T("ui.vista.note"))}</p>
      </div>
    </details>`;
      }).join("");
      return `
<section id="capabilities" class="sec"><div class="wrap">${shead("03", "capabilities.kicker", "capabilities.title",
        `<p class="slead">${esc(T("capabilities.principle.body"))}</p>`)}
  <div class="caps">${caps}
  </div>
  <aside class="collab rv">
    <div><p class="mini">${esc(T("capabilities.collab.kicker"))}</p><h3>${esc(T("capabilities.collab.title"))}</h3><p>${esc(T("capabilities.collab.body"))}</p></div>
    <a href="#contact" class="btn btn-p"><span>${esc(T("ui.offer.ask"))}</span>${ARROW}</a>
  </aside>
</div></section>`;
    }

    /* ── INCARICHI ────────────────────────────────────────────── */
    function offer() {
      const offs = list("offer", "title").map(o => `
    <article class="off rv">
      <div class="off-p"><p class="mini">${esc(T("ui.offer.problem"))} · ${o.i}</p><p class="off-problem">${esc(o.t("problem"))}</p></div>
      <div class="off-s">
        <p class="mini">${esc(T("ui.offer.solution"))}</p>
        <h3>${esc(o.t("title"))}</h3>
        <p>${esc(o.t("body"))}</p>
        <dl class="off-dl">
          <div><dt>${esc(T("ui.offer.form"))}</dt><dd>${esc(o.t("form"))}</dd></div>
          <div><dt>${esc(T("ui.offer.out"))}</dt><dd>${esc(o.t("out"))}</dd></div>
        </dl>
      </div>
    </article>`).join("");
      return `
<section id="offer" class="sec"><div class="wrap">${shead("04", "nav.offer", "offer.title", `<p class="slead">${esc(T("offer.lead"))}</p>`)}
  <div class="offs">${offs}
    <article class="off off-x rv">
      <div class="off-p"><p class="off-problem">${esc(T("offer.extra.problem"))}</p></div>
      <div class="off-s"><p>${esc(T("offer.extra.title"))}</p>
        <a href="#contact" class="tlink"><span>${esc(T("ui.offer.ask"))}</span>${ARROW}</a></div>
    </article>
  </div>
  <p class="fine rv">${esc(T("offer.note"))}</p>
</div></section>`;
    }

    /* ── GARANZIE ─────────────────────────────────────────────── */
    function principles() {
      const ps = list("principles", "title").map(p => `
    <article class="prin rv">
      <p class="mini"><span class="snum">${p.i}</span>${esc(p.t("label"))}</p>
      <h3>${esc(p.t("title"))}</h3>
      <div class="prin-b">${paras(p.t("body"))}</div>
      <a href="${esc(p.t("href") || "#contact")}" class="tlink"><span>${esc(p.t("cta"))}</span>${ARROW}</a>
    </article>`).join("");
      return `
<section id="principles" class="sec"><div class="wrap">${shead("05", "principles.kicker", "principles.title")}
  <div class="prins">${ps}
  </div>
</div></section>`;
    }

    /* ── CONFORMITÀ ───────────────────────────────────────────── */
    function compliance() {
      const facts = list("compliance", "fact").map(f => `
    <details class="fact rv" name="fact">
      <summary><b>${esc(f.t("fact"))}</b><span>${esc(f.t("short"))}</span>${PLUS}</summary>
      <p>${esc(f.t("detail"))}</p>
    </details>`).join("");
      return `
<section id="compliance" class="sec"><div class="wrap">${shead("06", "compliance.kicker", "compliance.title")}
  <div class="comp">
    <div class="comp-text rv"><p>${esc(T("compliance.body.01"))}</p><p>${esc(T("compliance.body.02"))}</p></div>
    <div class="facts">${facts}
      <p class="fine rv">${esc(T("footer.legal"))}</p>
    </div>
  </div>
</div></section>`;
    }

    /* ── RICERCA E STUDI ──────────────────────────────────────── */
    function research() {
      const studies = list("studies", "title").map(s => `
    <li class="study rv"><span class="when">${esc(s.t("when"))}</span><div><h3>${esc(s.t("title"))}</h3>${s.t("body") ? `<p>${esc(s.t("body"))}</p>` : ""}</div></li>`).join("");
      const threads = list("research", "title").map(r => `
      <li><span class="rnum">${r.i}</span><div><h4>${esc(r.t("title"))}</h4><p>${esc(r.t("body"))}</p></div></li>`).join("");
      const nexts = list("next", "title").map(n => `
      <li${n.t("priority") ? ' class="prio"' : ""}>${n.t("priority") ? `<p class="mini mini-a">${esc(n.t("priority"))}</p>` : ""}
        <h4>${esc(n.t("title"))}</h4><p>${esc(n.t("body"))}</p>
        <p class="seek">${esc(n.t("seek"))}</p></li>`).join("");
      return `
<section id="research" class="sec"><div class="wrap">${shead("07", "studies.kicker", "studies.title", `<p class="slead">${esc(T("studies.lead"))}</p>`)}
  <ol class="studies">${studies}
  </ol>
  <details class="fold rv" open>
    <summary><span class="mini">${esc(T("research.kicker"))}</span><h3>${rich(T("research.title"))}</h3>${PLUS}</summary>
    <p class="slead">${esc(T("research.lead"))}</p>
    <ol class="threads">${threads}
    </ol>
  </details>
  <details class="fold rv">
    <summary><span class="mini">${esc(T("next.kicker"))}</span><h3>${rich(T("next.title"))}</h3>${PLUS}</summary>
    <p class="slead">${esc(T("next.lead"))}</p>
    <ul class="nexts">${nexts}
    </ul>
  </details>
  <aside class="collab rv">
    <div><h3>${esc(T("next.collabTitle"))}</h3><p>${esc(T("next.collabBody"))}</p></div>
    <a href="#contact" class="btn btn-p"><span>${esc(T("next.collabCta"))}</span>${ARROW}</a>
  </aside>
</div></section>`;
    }

    /* ── CHI C'È DIETRO ───────────────────────────────────────── */
    function about() {
      const fails = list("about.fail", "title").map(f => `
      <li><h4>${esc(f.t("title"))}</h4><p>${esc(f.t("body"))}</p><p class="lesson"><b>${esc(T("about.fail.lesson"))}</b>${esc(f.t("lesson"))}</p></li>`).join("");
      return `
<section id="about" class="sec"><div class="wrap">${shead("08", "about.kicker", "about.title")}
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
  <div class="cextra rv"><p>${esc(T("contact.dossier"))}</p><p>${esc(T("contact.collaboration"))}</p></div>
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

    const main = () => [hero(), work(), studio(), method(), capabilities(), offer(), principles(), compliance(), research(), about(), contact()].join("\n");

    return { main, legal, chrome };
  }

  const api = { make, esc };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.V26Render = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
