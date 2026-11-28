/* ═══════════════════════════════════════════════════════════════
   V26 AI STUDIO — comportamento
   Lingua, pagine legali, modulo che scrive la mail. Nessun cookie,
   nessuna memoria locale o di sessione, nessuna richiesta di rete:
   la lingua vive nell'indirizzo, il resto nello stato della pagina.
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
    /* si resta nella sezione che si stava leggendo */
    const cur = $$("main > section").filter(s => s.getBoundingClientRect().top <= 120).pop();
    const id = cur && cur.id;
    LANG = l;
    paint(); markLang(); composer();
    history.replaceState(null, "", (l === "it" ? location.pathname : "?lang=" + l) + location.hash);
    if (id && id !== "hero" && $("#" + id)) $("#" + id).scrollIntoView({ behavior: "instant", block: "start" });
    if ($("#legal").open) openLegal(legalWhich);
  }
  $$(".lang a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); setLang(a.dataset.lang); }));

  /* ── intestazione ───────────────────────────────────────── */
  const hdr = $("#hdr");
  const onScroll = () => hdr.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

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

  /* ── il modulo non manda niente: compone una mail sul dispositivo di chi scrive ── */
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
      $("#fapri").href = "mailto:" + mail + "?subject=" + enc(subject) + "&body=" + enc(body);
      $("#fgmail").href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + enc(mail) + "&su=" + enc(subject) + "&body=" + enc(body);
      $("#foutlook").href = "https://outlook.live.com/mail/0/deeplink/compose?to=" + enc(mail) + "&subject=" + enc(subject) + "&body=" + enc(body);
    };
    [chi, che, dove].forEach(f => f.addEventListener("input", build));
    build();
    /* se «mailto:» non apre niente (nessun programma di posta predefinito), lo si dice a parole */
    $("#fapri").addEventListener("click", () => {
      let left = false;
      const mark = () => { left = true; };
      addEventListener("blur", mark, { once: true });
      document.addEventListener("visibilitychange", mark, { once: true });
      setTimeout(() => {
        removeEventListener("blur", mark);
        document.removeEventListener("visibilitychange", mark);
        if (!left) $("#cfalltx").textContent = T("contact.form.fallback.warn");
      }, 1500);
    });
  }

  /* ── avvio ──────────────────────────────────────────────── */
  if (LANG !== "it") paint();
  markLang();
  composer();
  doc.removeAttribute("data-pending");
  route();
})();
