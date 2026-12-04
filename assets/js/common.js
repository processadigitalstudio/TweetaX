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
  /* Audios grabados (ElevenLabs): assets/audio/<rol>/<hash>.mp3. Si el archivo no existe, se usa la voz del navegador. */
  const norm = t => String(t).replace(/\s+/g, " ").trim();
  function ahash(s) { let h1 = 0x811c9dc5, h2 = 0x1b873593; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 ^= c; h1 = Math.imul(h1, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 2246822507) >>> 0; } return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0"); }
  let AUDIO = null, curAudio = null;
  const audioReady = fetch("assets/audio-ready.json", { cache: "no-store" }).then(r => r.ok ? r.json() : []).then(l => { AUDIO = new Set(l); }).catch(() => { AUDIO = new Set(); });
  function playFile(id) {
    return new Promise(res => {
      const a = new Audio(`assets/audio/${id}.mp3`); curAudio = a; let done = false;
      const fin = ok => { if (!done) { done = true; res(ok); } };
      a.preload = "auto"; a.onended = () => fin(true); a.onerror = () => fin(false);
      a.play().catch(() => setTimeout(() => { if (!done) a.play().catch(() => fin(false)); }, 200));
    });
  }
  async function speak(text, person) {
    await audioReady;
    const role = (person && person.key) || "teacher"; const t = norm(text); const id = role + "/" + ahash(role + "|" + t);
    if (AUDIO && AUDIO.has(id) && await playFile(id)) return;
    return speakTTS(text, person);
  }
  function speakTTS(text, person) {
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
  function stopSpeak() { if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; } if ("speechSynthesis" in window) speechSynthesis.cancel(); }

  function toast(msg) {
    const t = h("div", { class: "toast" }, msg); document.body.append(t); setTimeout(() => t.remove(), 2600);
  }
  function topbar(active, crumb) {
    const nav = h("nav", {},
      h("a", { href: "index.html", class: active === "home" ? "on" : "" }, "My Path"),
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
  /* Los 7 bloques: color propio + ícono de línea (el color nunca es la única señal: siempre hay ícono y nombre). */
  const svg = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const BLOCKS = [
    { kind: "Explore", color: "#13A0A8", icon: svg('<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>') },
    { kind: "Understand", color: "#5B5BD6", icon: svg('<path d="M4 5.5h6a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H4zM20 5.5h-6a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2h6z"/>') },
    { kind: "Learn the Language", color: "#9B4FD8", icon: svg('<path d="M3 18l5-12 5 12M5 14h6"/><path d="M15 18v-5a3 3 0 0 1 6 0v5M15 15.5h6"/>') },
    { kind: "Practice", color: "#EE8A2B", icon: svg('<path d="M4 20l1-4.2L16.5 4.3a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3L8.2 19z"/><path d="M14.5 6.5l3 3"/>') },
    { kind: "Interact", color: "#DE3F7B", icon: svg('<path d="M4 5h16v11H10l-4.5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>') },
    { kind: "Produce", color: "#1B86D9", icon: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>') },
    { kind: "Check Your Learning", color: "#475A6E", icon: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16.5 9"/>') }
  ];
  const dev = /[?&]dev=1/.test(location.search);

  /* Concentración: pantalla completa (si el navegador la permite) y protecciones SOLO en evaluación. */
  const Focus = {
    supported: !!(document.documentElement.requestFullscreen),
    isFull() { return !!document.fullscreenElement; },
    enter() { try { return document.documentElement.requestFullscreen({ navigationUI: "hide" }); } catch (e) { return Promise.resolve(); } },
    exit() { try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {} }
  };
  const Guard = (() => {
    let active = false, onFlag = () => {}; let shield, timer;
    const mk = () => { if (shield) return shield; shield = h("div", { class: "shield hide", role: "alert" }, h("div", { class: "shield-box" }, h("b", {}, "Paused"), h("p", {}, "Return to this window to continue your graded activity."))); document.body.append(shield); return shield; };
    const hideNow = (why) => { if (!active) return; mk().classList.remove("hide"); document.body.classList.add("blurred"); onFlag(why); };
    const showAgain = () => { if (shield) shield.classList.add("hide"); document.body.classList.remove("blurred"); };
    const block = e => { if (!active) return; if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; e.preventDefault(); };
    document.addEventListener("visibilitychange", () => { if (document.hidden) hideNow("tab"); else showAgain(); });
    window.addEventListener("blur", () => hideNow("blur"));
    window.addEventListener("focus", showAgain);
    ["contextmenu", "copy", "cut", "dragstart"].forEach(ev => document.addEventListener(ev, block));
    document.addEventListener("keydown", e => { if (active && (e.ctrlKey || e.metaKey) && /^[ps]$/i.test(e.key)) e.preventDefault(); });
    document.addEventListener("keyup", e => { if (active && e.key === "PrintScreen") { hideNow("screenshot"); try { navigator.clipboard.writeText(""); } catch (x) {} clearTimeout(timer); timer = setTimeout(showAgain, 1800); } });
    return {
      set(on, cb) { active = !!on; if (cb) onFlag = cb; document.body.classList.toggle("guarded", active); if (!active) showAgain(); }
    };
  })();

  window.UI = { ICON, BLOCKS, h, esc, shuffle, speak, stopSpeak, toast, topbar, footer, initials, fmtMin, Focus, Guard, dev };
})();

try{ if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js"); }catch(e){}
