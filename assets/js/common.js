/* TweetaX · utilidades compartidas: DOM, voz (TTS), barra superior y pie. */
(function () {
  /* append() ignora null/false (componentes opcionales) */
  const _ap = Element.prototype.append;
  Element.prototype.append = function (...k) { return _ap.apply(this, k.filter(x => x != null && x !== false)); };
  const _pp = Element.prototype.prepend;
  Element.prototype.prepend = function (...k) { return _pp.apply(this, k.filter(x => x != null && x !== false)); };
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Voz del navegador: gratis, sin servidor. */
  let voices = [];
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
  }
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const FEMALE = /female|samantha|victoria|karen|moira|tessa|zira|aria|jenny|libby|sonia|susan|serena|fiona|google us english|google uk english female/i;
  const MALE = /male|daniel|alex|fred|david|guy|ryan|george|mark|tom|google uk english male|arthur|oliver/i;
  function pickVoice(person) {
    if (!voices.length) loadVoices();
    if (!voices.length) return null;
    const fem = person && /maya|lucia|ana/i.test(person.key || "");
    const male = person && /sam|daniel/i.test(person.key || "");
    let pool = voices.filter(v => fem ? FEMALE.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, "")) : male ? MALE.test(v.name) && !/female/i.test(v.name) : true);
    if (!pool.length) pool = voices;
    const us = pool.filter(v => /en[-_]US/i.test(v.lang));
    const list = us.length ? us : pool;
    const idx = person && person.voiceIdx ? person.voiceIdx % list.length : 0;
    return list[idx];
  }
  function speak(text, person) {
    return new Promise(res => {
      if (!("speechSynthesis" in window)) return setTimeout(res, Math.min(9000, 300 + text.length * 55));
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ""));
      const v = pickVoice(person); if (v) u.voice = v;
      u.lang = "en-US"; u.pitch = (person && person.pitch) || 1; u.rate = (person && person.rate) || 0.92;
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 2500 + text.length * 110); // por si el navegador no avisa
      speechSynthesis.speak(u);
    });
  }
  function stopSpeak() { if ("speechSynthesis" in window) speechSynthesis.cancel(); }

  function toast(msg) {
    const t = h("div", { class: "toast" }, msg); document.body.append(t); setTimeout(() => t.remove(), 2600);
  }
  function topbar(active, crumb) {
    const nav = h("nav", {},
      h("a", { href: "index.html", class: active === "home" ? "on" : "" }, "My course"),
      h("a", { href: "project-lab.html", class: active === "lab" ? "on" : "" }, "Project Lab"),
      h("a", { href: "teacher.html", class: active === "teacher" ? "on" : "" }, "Panel docente"),
      h("a", { href: "about.html", class: active === "about" ? "on" : "" }, "Para instituciones"),
      h("span", { class: "pilot", title: "Versión piloto" }, "Piloto")
    );
    return h("header", { class: "topbar" },
      h("a", { class: "logo", href: "index.html" }, h("span", { class: "mark" }, "X"), h("span", { html: "Tweeta<b>X</b>" })),
      crumb ? h("div", { class: "crumb" }, crumb) : null, nav);
  }
  function footer() {
    return h("footer", { class: "foot" },
      h("div", { class: "pds", html: "PROCESSA<span>DIGITAL STUDIO</span>" }),
      h("div", {}, "TweetaX es un desarrollo de Processa Digital Studio · Versión piloto · Contenido y personajes ficticios con fines educativos."));
  }
  function initials(name) { return (name || "?").split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase(); }
  function fmtMin(m) { const hh = Math.floor(m / 60), mm = Math.round(m % 60); return hh ? `${hh} h ${mm ? mm + " min" : ""}`.trim() : `${mm} min`; }

  const ICON = {
    play: '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>',
    text: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4z"/></svg>',
    full: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M5 5h5v2H7v3H5zm9 0h5v5h-2V7h-3zM5 14h2v3h3v2H5zm12 3v-3h2v5h-5v-2z"/></svg>'
  };
  window.UI = { ICON, h, esc, shuffle, speak, stopSpeak, toast, topbar, footer, initials, fmtMin };
})();
