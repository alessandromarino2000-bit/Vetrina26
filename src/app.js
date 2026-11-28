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
  const themeLabel = () => {
    if (!themeBtn) return;
    const now = doc.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    themeBtn.setAttribute("aria-label", now === "light" ? T("ui.theme.night.aria") : T("ui.theme.day.aria"));
    return now;
  };
  if (themeBtn) {
    themeBtn.hidden = false;
    themeBtn.addEventListener("click", () => { doc.setAttribute("data-theme", themeLabel() === "light" ? "dark" : "light"); themeLabel(); });
  }

  /* ── intestazione, avanzamento della lettura, menu ──────── */
  const hdr = $("#hdr"), progress = $("#progress");
  let ticking = false;
  const onScroll = () => {
    hdr.classList.toggle("is-scrolled", scrollY > 8);
    if (progress) progress.style.setProperty("--p", String(Math.min(1, scrollY / Math.max(1, doc.scrollHeight - innerHeight))));
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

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
    $$(".rv, .pipe, .msteps").forEach(el => { if (reduce) el.classList.add("in"); else io.observe(el); });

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

    themeLabel();
    splitTitle();
    ledger();
    counters();
    spots();
    heroFx();
    composer();

    $$("[data-copy]").forEach(b => b.addEventListener("click", () => copy(b.dataset.copy, b)));
  }

  /* il titolo: ogni parola sale dal proprio rigo */
  function splitTitle() {
    const h = $("#h1");
    if (!h || reduce) return;
    h.setAttribute("aria-label", h.textContent);
    let i = 0;
    const blank = /^\s+$/;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (blank.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
            const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", String(i++));
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(h);
  }

  /* il fascicolo dell'apertura: le righe si risolvono una alla volta, poi firma e timbro */
  function ledger() {
    ledgerTimers.forEach(t => clearTimeout(t)); ledgerTimers = [];
    const el = $("#ledger");
    if (!el || reduce) return;
    const rows = $$(".lg-row", el);
    el.classList.add("is-armed");
    let t = 700;
    rows.forEach(r => {
      ledgerTimers.push(setTimeout(() => r.classList.add("on"), t));
      ledgerTimers.push(setTimeout(() => r.classList.add("done"), t + 520));
      t += 900;
    });
    ledgerTimers.push(setTimeout(() => el.classList.add("is-signed"), t + 100));
    ledgerTimers.push(setTimeout(() => el.classList.add("is-stamped"), t + 900));
    /* il foglio segue appena il puntatore, solo dove c'è un mouse */
    const hero = $("#hero");
    if (hero && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      hero.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
        el.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
      });
      hero.addEventListener("pointerleave", () => { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
    }
  }

  /* i numeri contano fino al proprio valore, nel formato della lingua */
  function counters() {
    if (reduce) return;
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target, full = el.textContent, m = /^(\d[\d.,   ]*)/.exec(full);
      if (!m) return;
      const target = parseInt(m[1].replace(/\D/g, ""), 10), sep = (/\d(\D)\d/.exec(m[1]) || [])[1] || "";
      const fmt = n => { let s = String(n); if (sep) s = s.replace(/\B(?=(\d{3})+$)/g, sep); return s + full.slice(m[1].length); };
      const t0 = performance.now(), dur = 1300;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - k, 4);
        el.textContent = k < 1 ? fmt(Math.round(target * eased)) : full;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    $$("[data-count]").forEach(el => cio.observe(el));
  }

  /* riflesso che segue il puntatore sulle tessere */
  function spots() {
    $$(".spot").forEach(el => el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }));
  }

  /* lo sfondo dell'apertura: tratti che scorrono lungo le righe del foglio,
     come una lettura. Si ferma quando non si vede. */
  let fxStop = null;
  function heroFx() {
    if (fxStop) { fxStop(); fxStop = null; }
    const cv = $("#heroFx"), hero = $("#hero");
    if (!cv || !hero || reduce || !cv.getContext) return;
    const ctx = cv.getContext("2d"), ROW = 34;
    let w = 0, h = 0, raf = 0, on = false, marks = [], last = 0;
    const tone = () => {
      const cs = getComputedStyle(hero);
      return { ink: cs.getPropertyValue("--text").trim() || "#EFEAE0", red: cs.getPropertyValue("--accent").trim() || "#FF3B12" };
    };
    let col = tone();
    const spawn = anywhere => {
      const rows = Math.max(1, Math.floor(h / ROW));
      const red = Math.random() < 0.16;
      return {
        y: (4 + Math.floor(Math.random() * Math.max(1, rows - 4))) * ROW - 0.5, x: anywhere ? Math.random() * w : -220,
        len: 40 + Math.random() * 180, v: 26 + Math.random() * 70, red, a: red ? 0.9 : 0.16 + Math.random() * 0.3
      };
    };
    const size = () => {
      const r = hero.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      marks = Array.from({ length: Math.round(Math.min(34, Math.max(10, w / 46))) }, () => spawn(true));
      col = tone();
    };
    const frame = now => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < marks.length; i++) {
        const m = marks[i];
        m.x += m.v * dt;
        if (m.x - m.len > w) { marks[i] = spawn(false); continue; }
        const g = ctx.createLinearGradient(m.x - m.len, 0, m.x, 0);
        g.addColorStop(0, "transparent"); g.addColorStop(1, m.red ? col.red : col.ink);
        ctx.globalAlpha = m.a; ctx.strokeStyle = g; ctx.lineWidth = m.red ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(m.x - m.len, m.y); ctx.lineTo(m.x, m.y); ctx.stroke();
        if (m.red) { ctx.fillStyle = col.red; ctx.beginPath(); ctx.arc(m.x, m.y, 2.6, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      if (on) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!on && !document.hidden) { on = true; last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { on = false; cancelAnimationFrame(raf); };
    const vis = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) start(); else stop(); }));
    const onVis = () => { if (document.hidden) stop(); else if (hero.getBoundingClientRect().bottom > 0) start(); };
    const ro = new ResizeObserver(size);
    const mo = new MutationObserver(() => { col = tone(); });
    size(); vis.observe(hero); ro.observe(hero); mo.observe(doc, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", onVis);
    fxStop = () => { stop(); vis.disconnect(); ro.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", onVis); };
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
    document.body.removeChild(ta);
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
