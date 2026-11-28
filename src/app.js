/* ═══════════════════════════════════════════════════════════════
   V26 AI STUDIO — comportamento
   Lingua, tema, menu, comparsa allo scorrimento, modulo che scrive la
   mail, pagine legali. Nessun cookie, nessuna memoria locale o di
   sessione, nessuna richiesta di rete: tutto vive nello stato della
   pagina, e la lingua nell'indirizzo.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  const doc = document.documentElement;
  const LANGS = ["it", "en", "es", "fr"];
  let LANG = LANGS.includes(doc.getAttribute("data-lang")) ? doc.getAttribute("data-lang") : "it";
  const T = k => (CONTENT[LANG] && CONTENT[LANG][k]) || CONTENT.it[k] || "";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const main = $("#main");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R = V26Render.make(T);

  /* ── lingua ─────────────────────────────────────────────── */
  function paint() {
    R = V26Render.make(T);
    main.innerHTML = R.main();
    const c = R.chrome();
    $$("[data-c]").forEach(el => { const k = el.getAttribute("data-c"); if (k in c) el.innerHTML = c[k]; });
    document.title = T("meta.title");
    const d = $('meta[name="description"]'); if (d) d.setAttribute("content", T("meta.desc"));
  }
  function markLang() {
    doc.lang = LANG; doc.setAttribute("data-lang", LANG);
    $$(".lang a").forEach(a => {
      if (a.dataset.lang === LANG) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  function setLang(l) {
    if (!LANGS.includes(l) || l === LANG) return;
    /* si resta nel punto in cui si stava leggendo */
    const secs = $$("main > section");
    const cur = secs.filter(s => s.getBoundingClientRect().top <= 120).pop();
    const id = cur && cur.id, off = cur ? cur.getBoundingClientRect().top : 0;
    LANG = l;
    paint(); markLang(); bind();
    history.replaceState(null, "", (l === "it" ? location.pathname : "?lang=" + l) + location.hash);
    if (id && $("#" + id)) scrollTo({ top: Math.max(0, scrollY + $("#" + id).getBoundingClientRect().top - Math.max(off, -400)), behavior: "instant" });
    if ($("#legal").open) openLegal(legalWhich);
  }
  $$(".lang a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); setLang(a.dataset.lang); }));

  /* ── tema: Giorno / Notte, solo nello stato della pagina ── */
  const themeBtn = $("#themeToggle");
  if (themeBtn) {
    themeBtn.hidden = false;
    const current = () => doc.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const label = () => themeBtn.setAttribute("aria-label", T(current() === "light" ? "ui.theme.night.aria" : "ui.theme.day.aria"));
    themeBtn.addEventListener("click", () => { doc.setAttribute("data-theme", current() === "light" ? "dark" : "light"); label(); });
    label();
  }

  /* ── intestazione e menu ────────────────────────────────── */
  const hdr = $("#hdr");
  const onScroll = () => hdr.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const mob = $("#mob"), burger = $("#burger");
  if (mob && burger && mob.showModal) {
    burger.hidden = false;
    burger.addEventListener("click", () => { mob.showModal(); burger.setAttribute("aria-expanded", "true"); });
    mob.addEventListener("close", () => burger.setAttribute("aria-expanded", "false"));
    mob.addEventListener("click", e => { if (e.target.closest("a,[data-close]")) mob.close(); });
  }

  /* ── pagine legali: #legale/privacy · cookie · note ─────── */
  const legal = $("#legal");
  let legalWhich = null;
  function openLegal(which) {
    if (!["privacy", "cookie", "note"].includes(which)) return;
    legalWhich = which;
    const L = R.legal(which);
    $("#legalTitle").textContent = L.title;
    $("#legalUpdated").textContent = L.updated;
    $("#legalBody").innerHTML = L.html;
    if (!legal.open && legal.showModal) { legal.showModal(); legal.scrollTop = 0; }
  }
  function route() {
    const m = /^#legale\/(\w+)$/.exec(location.hash);
    if (m) openLegal(m[1]); else if (legal.open) legal.close();
  }
  legal.addEventListener("click", e => { if (e.target === legal || e.target.closest("[data-close]")) legal.close(); });
  legal.addEventListener("close", () => {
    if (/^#legale\//.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  });
  addEventListener("hashchange", route);

  /* ── tutto ciò che va riagganciato dopo un cambio lingua ── */
  let io, navIo, ledgerTimers = [];
  function bind() {
    /* comparsa allo scorrimento */
    doc.classList.add("rv-on");
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });
    $$(".rv").forEach(el => {
      if (reduce || el.getBoundingClientRect().top < innerHeight * 0.96) el.classList.add("in"); else io.observe(el);
    });

    /* voce di menu della sezione che si sta leggendo */
    if (navIo) navIo.disconnect();
    const links = $$(".nav a");
    navIo = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section[id]").forEach(s => navIo.observe(s));

    ledger();
    composer();

    $$("[data-copy]").forEach(b => b.addEventListener("click", () => copy(b.dataset.copy, b)));
  }

  /* il fascicolo dell'apertura: le righe si risolvono una alla volta */
  function ledger() {
    ledgerTimers.forEach(clearTimeout); ledgerTimers = [];
    const el = $("#ledger");
    if (!el || reduce) return;
    const rows = $$(".lg-row", el);
    el.classList.add("is-armed");
    let t = 350;
    rows.forEach(r => {
      ledgerTimers.push(setTimeout(() => r.classList.add("on"), t));
      ledgerTimers.push(setTimeout(() => r.classList.add("done"), t + 520));
      t += 900;
    });
    ledgerTimers.push(setTimeout(() => el.classList.add("is-signed"), t + 100));
  }

  /* copia negli appunti, con conferma scritta sul tasto */
  function copy(text, btn) {
    const done = () => {
      const s = $("span", btn) || btn, old = s.textContent;
      s.textContent = T("ui.copied");
      setTimeout(() => { s.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => legacyCopy(text, done));
    else legacyCopy(text, done);
  }
  function legacyCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* niente da fare: il testo resta visibile nell'anteprima */ }
    ta.remove();
  }

  /* il modulo non manda niente: compone una mail sul dispositivo di chi scrive */
  function composer() {
    const chi = $("#fchi"), che = $("#fche"), dove = $("#fdove");
    if (!chi) return;
    const mail = T("contact.email.value");
    const enc = encodeURIComponent;
    const build = () => {
      const a = chi.value.trim(), b = che.value.trim(), c = dove.value.trim();
      const subject = a ? T("contact.form.subject.pre") + " " + a : T("contact.mail.subject");
      const lines = [T("contact.form.hello"), "", a ? T("contact.form.iam").replace("{}", a) : T("contact.form.iam.empty")];
      if (b) lines.push(T("contact.form.need").replace("{}", b));
      if (c) lines.push(T("contact.form.stuck").replace("{}", c));
      lines.push("", T("contact.form.nodata"));
      const body = lines.join("\n");
      $("#fogg").textContent = subject;
      $("#fcorpo").textContent = body;
      $("#fapri").href = "mailto:" + mail + "?subject=" + enc(subject) + "&body=" + enc(body);
      $("#fgmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + enc(mail) + "&su=" + enc(subject) + "&body=" + enc(body);
      $("#foutlook").href = "https://outlook.live.com/mail/0/deeplink/compose?to=" + enc(mail) + "&subject=" + enc(subject) + "&body=" + enc(body);
      return subject + "\n\n" + body;
    };
    [chi, che, dove].forEach(f => f.addEventListener("input", build));
    build();
    $("#fcopia").addEventListener("click", e => copy(build(), e.currentTarget));
    /* se «mailto:» non apre niente (nessun programma di posta predefinito), lo si dice a parole */
    $("#fapri").addEventListener("click", () => {
      let left = false;
      const mark = () => { left = true; };
      addEventListener("blur", mark, { once: true });
      document.addEventListener("visibilitychange", mark, { once: true });
      setTimeout(() => {
        removeEventListener("blur", mark);
        document.removeEventListener("visibilitychange", mark);
        if (!left) { $("#cfall").classList.add("is-warn"); $("#cfalltx").textContent = T("contact.form.fallback.warn"); }
      }, 1500);
    });
  }

  /* ── avvio ──────────────────────────────────────────────── */
  if (LANG !== "it") paint();
  markLang();
  bind();
  doc.removeAttribute("data-pending");
  route();
})();
