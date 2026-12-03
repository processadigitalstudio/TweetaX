/* TweetaX · Reproductor de unidades (Master Unit Template v1). */
(function () {
  const { h, shuffle, speak, stopSpeak, toast, initials, fmtMin, esc } = UI;
  const U = window.UNIT;
  const P = U.people; Object.keys(P).forEach((k, i) => { P[k].key = k; P[k].voiceIdx = i; });
  const C = window.TWEETAX_CONFIG || {};
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let cur = 0, curBlock = null;

  const get = k => Store.act(U.id, k);
  const acts = () => Report.allActs(U);
  const blockDone = b => b.activities.filter(a => a.tier === "core").every(a => get(Report.key(b, a)));
  function save(a, data) {
    const k = Report.key(curBlock, a); const prev = get(k) || {};
    Store.setAct(U.id, k, Object.assign({}, prev, data, { code: Report.code(U, curBlock, a), lo: a.lo, mode: a.mode, category: a.category }));
    refreshSide(); refreshPill(a);
  }
  let tick = Date.now();
  setInterval(() => { if (!document.hidden) { Store.set(`units.${U.id}.seconds`, Store.get(`units.${U.id}.seconds`, 0) + Math.round((Date.now() - tick) / 1000)); } tick = Date.now(); }, 15000);

  const CAT = { learning: "Learning Activity", formative: "Formative Practice", assessment: "Assessment Activity" };
  const TIER = { reinforcement: "Reinforcement · optional", extension: "Extension · optional" };

  /* ── navegación ── */
  const side = h("aside", { class: "card steps" });
  const main = h("main", {});
  function refreshSide() {
    side.innerHTML = "";
    U.blocks.forEach((b, i) => side.append(h("div", { class: "step" + (i === cur ? " on" : "") + (blockDone(b) ? " done" : ""), onclick: () => go(i) },
      h("div", { class: "num" }, blockDone(b) ? "✓" : b.n), h("div", {}, h("div", { class: "t" }, b.kind), h("div", { class: "k" }, `${b.title} · ${b.minutes} min`)))));
    const core = acts().filter(x => x.a.tier === "core"); const done = core.filter(x => get(x.key)).length;
    const g = Report.unitGrade(U, get);
    side.append(h("div", { class: "total" },
      h("div", { class: "row", style: "justify-content:space-between" }, h("b", {}, "Unit progress"), h("span", {}, Math.round(100 * done / core.length) + "%")),
      h("div", { class: "bar", style: "margin:8px 0" }, h("i", { style: `width:${100 * done / core.length}%` })),
      h("div", { class: "muted" }, `Estimated time: ${fmtMin(U.totalMinutes)}`),
      h("div", { class: "muted" }, g.complete ? `Unit grade: ${g.grade.toFixed(1)} / 5.0` : "Unit grade: in progress"),
      h("div", { class: "muted small", style: "margin-top:6px" }, AI.label())));
  }
  function refreshPill(a) {
    const el = document.getElementById("pill-" + a.id); if (!el) return;
    const r = get(Report.key(curBlock, a));
    let t = "To do", cls = "pill";
    if (r) { cls = "pill ok"; t = r.grade != null ? `✓ ${r.grade.toFixed(1)} / 5.0` : (r.max && a.mode === "assessment") ? `✓ ${r.score}/${r.max}` : "✓ Done"; }
    el.className = cls; el.textContent = t;
  }
  function go(i) {
    stopSpeak(); cur = Math.max(0, Math.min(U.blocks.length - 1, i)); curBlock = U.blocks[cur];
    history.replaceState(null, "", "#" + U.blocks[cur].id);
    renderBlock(); refreshSide(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function renderBlock() {
    const b = U.blocks[cur]; curBlock = b; main.innerHTML = "";
    main.append(h("div", { class: "card pad" }, h("div", { class: "blockhead" },
      h("div", {}, h("div", { class: "kind" }, `${String(b.n).padStart(2, "0")} · ${b.kind} · ${b.focus}`), h("h2", {}, b.title), h("p", {}, b.intro), h("p", { class: "es" }, b.introEs)),
      h("span", { class: "pill gold" }, `${b.minutes} min`))));
    b.activities.forEach(a => {
      const box = h("section", { class: "card pad act" + (a.tier !== "core" ? " opt" : ""), style: "margin-top:16px" });
      box.append(h("div", { class: "acthead" }, h("h3", {}, a.title), h("span", { id: "pill-" + a.id, class: "pill", style: "margin-left:auto" }, "")),
        a.titleEs ? h("p", { class: "es", style: "margin-top:-6px" }, a.titleEs) : null,
        h("div", { class: "meta" }, h("span", { class: "code" }, Report.code(U, b, a)), ...a.lo.map(l => h("span", { class: "tag lo", title: U.outcomes[l].en }, l)),
          h("span", { class: "tag " + (a.mode === "assessment" ? "as" : "le") }, a.mode === "assessment" ? "Assessment mode" : "Learning mode"),
          h("span", { class: "tag" }, CAT[a.category]), a.tier !== "core" ? h("span", { class: "tag ext" }, TIER[a.tier]) : null,
          h("span", { class: "tag" }, `${a.skill} · ${a.minutes} min`)));
      main.append(box);
      (R[a.type] || (() => box.append("Unknown activity")))(a, box);
      refreshPill(a);
    });
    if (cur === 3 || cur === 5) main.append(h("a", { class: "card pad pc-link", href: "project-lab.html" }, h("b", {}, "Project Lab"), " · Guides, models and templates for your integrated project →"));
    main.append(h("div", { class: "nav-bottom", style: "margin-top:18px" },
      cur > 0 ? h("button", { class: "btn ghost", onclick: () => go(cur - 1) }, "← " + U.blocks[cur - 1].kind) : h("span"),
      cur < U.blocks.length - 1 ? h("button", { class: "btn", onclick: () => go(cur + 1) }, U.blocks[cur + 1].kind + " →") : h("a", { class: "btn gold", href: "index.html" }, "Back to my course")));
    spanishToggles(main);
  }

  /* Apoyo en español: oculto por defecto, se muestra solo si el estudiante lo pide */
  const TR_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12.9 15.1l-2.5-2.5.03-.03A17.5 17.5 0 0 0 14.1 6H17V4h-7V2H8v2H1v2h11.2A15.8 15.8 0 0 1 9 11.4 15.6 15.6 0 0 1 6.7 8H4.7a17.6 17.6 0 0 0 2.98 4.6l-5.1 5 1.4 1.4L9 14l3.1 3.1.8-2zM18.5 10h-2L12 22h2l1.1-3h4.8l1.1 3h2l-4.5-12zm-2.6 7l1.6-4.3 1.6 4.3h-3.2z"/></svg>';
  function spanishToggles(root) {
    root.querySelectorAll(".es").forEach(el => {
      if (el.dataset.tr) return; el.dataset.tr = 1; el.classList.add("es-hidden");
      const b = h("button", { class: "es-btn", type: "button", title: "Ver en español", "aria-label": "Ver en español", "aria-expanded": "false", html: TR_ICON + "<span>ES</span>" });
      b.onclick = () => {
        const open = el.classList.toggle("es-hidden") === false;
        b.classList.toggle("on", open); b.setAttribute("aria-expanded", open);
        if (open) Store.set(`units.${U.id}.spanishHelp`, Store.get(`units.${U.id}.spanishHelp`, 0) + 1);
      };
      /* el botón va al lado del texto en inglés al que traduce */
      let target = el.previousElementSibling;
      if (target && target.classList.contains("acthead")) target = target.querySelector("h3");
      if (target && /^(P|H2|H3|B|DIV)$/.test(target.tagName)) target.append(b); else el.before(b);
    });
  }

  /* ── utilidades de actividad ── */
  const Btn = (label, onclick, cls = "btn sm") => h("button", { class: cls, style: "margin-top:12px", onclick }, label);
  const Result = (score, max, msg) => h("div", { class: "result" }, h("span", { class: "pill " + (score === max ? "ok" : "gold") }, `${score} / ${max}`), msg || (score === max ? "Perfect! " : "Check the answers in green. You can try again."));
  function emailView(a) {
    const p = P.maya;
    return h("div", { class: "mail", style: "margin-bottom:14px" },
      h("div", { class: "mh" }, h("div", { class: "avatar", style: `background:${p.color}` }, p.initials),
        h("div", {}, h("div", { class: "small muted" }, h("b", {}, "From: "), "Maya Chen   ", h("b", {}, "To: "), "You"), h("div", { class: "subj" }, "Subject: Welcome to Solara Logistics!"))),
      h("div", { class: "mb" }, ...[
        "Hi!", "Welcome to Solara Logistics. We are happy to have you on our team. You are in the <b>Operations</b> department.",
        "Here is your new team:<br>• <b>Sam Ortiz</b> is the operations coordinator.<br>• <b>Daniel Brooks</b> is a marketing analyst.<br>• <b>Lucía Pérez</b> is a sales representative.<br>• <b>Ana Torres</b> is an accountant. She is in Finance.",
        "Please introduce yourself in the team chat <b>before Friday</b>.", "Best regards,<br>Maya Chen | HR Manager"
      ].map(x => h("p", { html: x }))));
  }

  /* Evaluación: sin retroalimentación inmediata, intentos controlados, feedback al final */
  function assessment(a, box, getItems, opts = {}) {
    const k = Report.key(curBlock, a);
    const wrap = h("div", {}); box.append(wrap);
    function draw() {
      wrap.innerHTML = "";
      const rec = get(k) || { attempts: [] }; const used = (rec.attempts || []).length;
      const max = a.attempts || 2;
      wrap.append(h("div", { class: "row wrapflex", style: "margin-bottom:10px" },
        h("span", { class: "pill" }, `Attempts: ${used} of ${max}`), rec.attempts && rec.attempts.length ? h("span", { class: "pill ok" }, `Best: ${rec.score}/${rec.max}`) : null,
        h("span", { class: "small muted" }, "Feedback appears when you finish. " + (opts.note || ""))));
      if (used >= max) { wrap.append(h("p", { class: "muted" }, "You used all your attempts. Review your feedback below."), review(rec.attempts[used - 1])); return; }
      const items = getItems(rec);
      const ans = {};
      const form = h("div", {});
      items.forEach((it, n) => {
        const opts2 = h("div", { class: "opts" });
        it.options.forEach((o, j) => opts2.append(h("button", { class: "opt", onclick: (e) => { ans[it.id] = j; [...opts2.children].forEach(x => x.classList.remove("sel")); e.currentTarget.classList.add("sel"); } }, o)));
        form.append(h("div", { class: "q" }, h("div", { class: "qt" }, `${n + 1}. ${it.q}`), opts2));
      });
      const go = h("button", { class: "btn", style: "margin-top:12px", onclick: () => {
        const missing = items.filter(it => ans[it.id] == null).length;
        if (missing && !confirm(`${missing} question(s) without an answer. Submit anyway?`)) return;
        const res = items.map(it => ({ id: it.id, lo: it.lo || a.lo[0], cat: it.cat, ok: ans[it.id] === it.a, chosen: ans[it.id] }));
        const score = res.filter(r => r.ok).length;
        const attempts = (rec.attempts || []).concat([{ score, max: items.length, items: res, ids: items.map(i => i.id), at: Date.now() }]);
        const best = attempts.reduce((m, x) => Math.max(m, x.score), 0);
        save(a, { attempts, score: best, max: items.length });
        draw();
        if (attempts.length < max) wrap.append(review(attempts[attempts.length - 1]));
      } }, "Submit answers");
      wrap.append(form, go);
    }
    function review(att) {
      const all = (a.items || a.bank);
      const r = h("div", { class: "fb", style: "margin-top:14px" }, h("h4", {}, `Your result: ${att.score} / ${att.max}`));
      if (a.catLabels) {
        const by = {}; att.items.forEach(i => { by[i.cat] = by[i.cat] || [0, 0]; by[i.cat][1]++; if (i.ok) by[i.cat][0]++; });
        r.append(h("div", { class: "wrapflex", style: "margin-bottom:10px" }, ...Object.entries(by).map(([c, [o, t]]) => h("span", { class: "pill " + (o === t ? "ok" : o / t < 0.6 ? "bad" : "gold") }, `${a.catLabels[c]}: ${o}/${t}`))));
      }
      att.items.forEach((x, n) => {
        const it = all.find(i => i.id === x.id);
        r.append(h("div", { class: x.ok ? "good" : "corr", html: `<b>${n + 1}. ${esc(it.q)}</b><br>${x.ok ? "✓ " : "✗ Your answer: " + esc(x.chosen != null ? it.options[x.chosen] : "—") + " · Correct: "}<b>${esc(it.options[it.a])}</b>${it.fb ? `<div class="small muted">${esc(it.fb)}</div>` : ""}` }));
      });
      return r;
    }
    draw();
  }

  /* Grabadora reutilizable: audio + transcripción del navegador */
  function Recorder({ seconds = 45, compact = false, onDone }) {
    const timer = h("div", { class: "timer" + (compact ? " sm" : "") }, fmtS(seconds));
    const rec = h("button", { class: "recbtn" + (compact ? " sm" : ""), title: "Record" }, "");
    const status = h("div", { class: "muted small" }, "Press and speak.");
    const tr = h("div", { class: "transcript muted" + (compact ? " hide" : "") }, "Your words will appear here…");
    const audio = h("audio", { controls: true, class: "hide", style: "width:100%" });
    const typed = h("textarea", { class: "big hide", placeholder: "Your browser can't transcribe audio. Type what you said." });
    const el = h("div", { class: "rec" + (compact ? " compact" : "") }, h("div", { class: "row" }, rec, timer), status, tr, audio, typed);
    let recog, media, chunks = [], finalText = "", t0, iv, on = false;
    function fmtS(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
    async function start() {
      finalText = ""; chunks = []; tr.textContent = ""; tr.classList.remove("muted"); audio.classList.add("hide");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        media = new MediaRecorder(stream); media.ondataavailable = e => chunks.push(e.data);
        media.onstop = () => { stream.getTracks().forEach(t => t.stop()); audio.src = URL.createObjectURL(new Blob(chunks, { type: media.mimeType })); audio.classList.remove("hide"); };
        media.start();
      } catch (e) { status.textContent = "Microphone not available. You can type what you would say."; typed.classList.remove("hide"); el.append(Btn("Use my text", () => onDone(typed.value.trim(), 0))); return; }
      if (SR) {
        recog = new SR(); recog.lang = C.speechLang || "en-US"; recog.continuous = true; recog.interimResults = true;
        recog.onresult = e => { let interim = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) finalText += r[0].transcript + " "; else interim += r[0].transcript; } tr.textContent = (finalText + interim).trim(); };
        recog.onend = () => { if (on) try { recog.start(); } catch (e) {} };
        try { recog.start(); } catch (e) {}
      }
      on = true; t0 = Date.now(); rec.classList.add("on"); rec.textContent = "■"; status.textContent = "Recording… press ■ to stop.";
      iv = setInterval(() => { const left = Math.max(0, seconds - Math.floor((Date.now() - t0) / 1000)); timer.textContent = fmtS(left); if (!left) stop(); }, 250);
    }
    function stop() {
      if (!on) return; on = false; clearInterval(iv); rec.classList.remove("on"); rec.textContent = "";
      try { recog && recog.stop(); } catch (e) {} try { media && media.state !== "inactive" && media.stop(); } catch (e) {}
      const secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
      setTimeout(() => {
        const text = tr.textContent.trim();
        if (!text && SR) { typed.classList.remove("hide"); status.textContent = "We couldn't hear words. Try again, or type what you said."; el.append(Btn("Use my text", () => onDone(typed.value.trim(), secs))); }
        else { status.textContent = `Recorded ${secs} s.`; onDone(text, secs); }
      }, 800);
    }
    if (!SR) { typed.classList.remove("hide"); status.textContent = "Record and listen to yourself. Your browser can't transcribe: type what you said."; el.append(Btn("Use my text", () => onDone(typed.value.trim(), 0))); }
    rec.onclick = () => on ? stop() : start();
    return el;
  }

  /* ── componentes ── */
  const R = {
    activation(a, box) {
      const sel = new Set();
      const wrap = h("div", { class: "wrapflex" }, ...a.items.map((t, i) => { const b = h("button", { class: "opt", onclick: () => { sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle("sel"); } }, t); return b; }));
      box.append(wrap, h("p", { class: "small muted", style: "margin-top:8px" }, "No grade. This helps you and your teacher see your starting point."),
        Btn("Continue", () => { save(a, { selected: [...sel].map(i => a.items[i]) }); toast(`You know ${sel.size} of ${a.items.length} expressions. Let's learn the rest!`); }));
    },

    video(a, box) {
      /* Reproductor: en producción usa el MP4 y los subtítulos .vtt del activo; aquí, escena animada con voces del navegador */
      const chars = [...new Set(a.scenes.map(s => s.who))].filter(w => w !== "narrator");
      const scene = h("div", { class: "scene " + a.scenes[0].bg });
      [h("div", { class: "deco", style: "left:6%;top:12%;width:22%;height:30%;background:rgba(255,255,255,.55)" }), h("div", { class: "deco", style: "right:8%;top:10%;width:16%;height:22%;background:rgba(59,74,42,.18)" }), h("div", { class: "deco", style: "left:0;right:0;bottom:22%;height:6%;background:rgba(0,0,0,.08);border-radius:0" })].forEach(d => scene.append(d));
      const charEls = {};
      chars.forEach((w, i) => {
        const p = P[w]; const left = 10 + i * (80 / Math.max(1, chars.length - 1));
        const el = h("div", { class: "v-char", style: `left:calc(${left}% - 52px)` }, h("div", { class: "head", style: `background:${p.color}` }, p.initials), h("div", { class: "body", style: `background:${p.color};opacity:.85` }), h("div", { class: "lbl" }, w === "newemp" ? "You" : p.name));
        charEls[w] = el; scene.append(el);
      });
      const dur = a.scenes.map(s => Math.max(2.2, s.text.split(/\s+/).length / 2.4 + 0.6));
      const total = dur.reduce((x, y) => x + y, 0);
      const startAt = i => dur.slice(0, i).reduce((x, y) => x + y, 0);
      const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
      const subs = h("div", { class: "subs hide" });
      const big = h("button", { class: "vplay", "aria-label": "Play" }, h("span", { html: UI.ICON.play }));
      const pp = h("button", { class: "vb", "aria-label": "Play", html: UI.ICON.play });
      const fill = h("i"); const track = h("div", { class: "vtrack" }, fill, ...a.scenes.map((s, i) => h("span", { class: "vmark", style: `left:${100 * startAt(i) / total}%` })));
      const time = h("span", { class: "vtime" }, `0:00 / ${fmt(total)}`);
      const speed = h("button", { class: "vb txt", title: "Speed" }, "1×");
      const cc = h("button", { class: "vb txt on", title: "Subtitles" }, "CC");
      const trB = h("button", { class: "vb", title: "Transcript", html: UI.ICON.text });
      const fs = h("button", { class: "vb", title: "Full screen", html: UI.ICON.full });
      const bar = h("div", { class: "vbar" }, pp, track, time, speed, cc, trB, fs);
      const v = h("div", { class: "video" }, scene, subs, big, bar);
      const trBox = h("div", { class: "transcript hide", style: "margin-top:10px" }, ...a.scenes.map(s => h("div", { html: `<b>${s.who === "narrator" ? "Narrator" : s.who === "newemp" ? "New employee" : P[s.who].name.split(" ")[0]}:</b> ${esc(s.text)}` })));
      box.append(v, trBox);
      let i = 0, playing = false, token = 0, rate = 1, ccOn = true, t0 = 0, raf;
      const setIcon = () => { pp.innerHTML = playing ? UI.ICON.pause : UI.ICON.play; big.classList.toggle("hide", playing); };
      function progress() {
        const t = Math.min(total, startAt(i) + (playing ? (Date.now() - t0) / 1000 * rate : 0));
        fill.style.width = (100 * t / total) + "%"; time.textContent = `${fmt(t)} / ${fmt(total)}`;
        if (playing) raf = requestAnimationFrame(progress);
      }
      async function run() {
        const my = ++token; playing = true; setIcon();
        while (i < a.scenes.length && my === token) {
          const s = a.scenes[i]; scene.className = "scene " + s.bg;
          Object.entries(charEls).forEach(([w, el]) => { el.classList.toggle("on", w === s.who); el.classList.toggle("talk", w === s.who); });
          const p = Object.assign({}, P[s.who], { rate: (P[s.who].rate || .9) * rate });
          subs.innerHTML = (s.who === "narrator" ? "" : `<b>${s.who === "newemp" ? "You" : p.name}:</b> `) + s.text;
          subs.classList.toggle("hide", !ccOn);
          t0 = Date.now(); cancelAnimationFrame(raf); progress();
          await speak(s.text, p); if (my !== token) return;
          await new Promise(r => setTimeout(r, 350)); i++;
        }
        if (my === token) { playing = false; setIcon(); Object.values(charEls).forEach(el => el.classList.remove("talk")); i = 0; fill.style.width = "100%"; save(a, { watched: true }); }
      }
      function pause() { token++; stopSpeak(); playing = false; setIcon(); cancelAnimationFrame(raf); }
      big.onclick = pp.onclick = () => playing ? pause() : run();
      track.onclick = e => { const r = track.getBoundingClientRect(); const t = (e.clientX - r.left) / r.width * total; let k = 0; while (k < a.scenes.length - 1 && startAt(k + 1) <= t) k++; i = k; const was = playing; pause(); if (was || true) run(); };
      speed.onclick = () => { rate = rate === 1 ? 0.8 : 1; speed.textContent = rate + "×"; };
      cc.onclick = () => { ccOn = !ccOn; cc.classList.toggle("on", ccOn); subs.classList.toggle("hide", !ccOn || !subs.innerHTML); };
      trB.onclick = () => { trBox.classList.toggle("hide"); trB.classList.toggle("on"); save(a, { transcript: true }); };
      fs.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else v.requestFullscreen && v.requestFullscreen(); };
    },

    mcq(a, box) {
      if (a.showEmail) box.append(emailView(a));
      if (a.mode === "assessment") return assessment(a, box, () => a.items);
      learningItems(a, box, a.items);
    },

    directory(a, box) {
      const sels = [];
      const t = h("table", { class: "tt" }, h("thead", {}, h("tr", {}, h("th", {}, "Name"), h("th", {}, "Job"), h("th", {}, "Department"))));
      const tb = h("tbody"); t.append(tb);
      a.rows.forEach(r => {
        const j = h("select", { class: "sel" }, h("option", { value: "" }, "…"), ...a.jobs.map(o => h("option", { value: o }, o)));
        const d = h("select", { class: "sel" }, h("option", { value: "" }, "…"), ...a.depts.map(o => h("option", { value: o }, o)));
        sels.push([j, r.job], [d, r.dept]); tb.append(h("tr", {}, h("td", {}, h("b", {}, r.name)), h("td", {}, j), h("td", {}, d)));
      });
      box.append(h("div", { class: "doc" }, h("div", { class: "dh" }, "", h("b", {}, "Team directory · Operations"), h("span", { class: "muted", style: "margin-left:auto" }, "Use the email above")), h("div", { style: "padding:10px" }, t)),
        Btn("Check", () => { let r = 0; sels.forEach(([s, ans]) => { const ok = s.value === ans; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++; }); box.querySelector(".result")?.remove(); box.append(Result(r, sels.length)); save(a, { score: r, max: sels.length }); }));
    },

    voicenotes(a, box) {
      const played = new Set();
      let usedTranscript = false;
      a.notes.forEach((n, i) => box.append(noteRow(n, i, { transcript: true, onPlay: () => { played.add(i); }, onTranscript: () => { usedTranscript = true; } })));
      const gistBox = h("div", { style: "margin-top:12px" });
      box.append(gistBox);
      learningItems(a, gistBox, [a.gist], () => save(a, { played: played.size, transcript: usedTranscript }));
    },

    listencheck(a, box) {
      const src = curBlock.activities.find(x => x.id === a.notesFrom);
      const k = Report.key(curBlock, a);
      const plays = Store.get(`units.${U.id}.plays.${k}`, {});
      src.notes.forEach((n, i) => {
        const left = () => a.maxPlays - (plays[i] || 0);
        const lbl = h("span", { class: "pill" }, `Plays left: ${left()}`);
        box.append(noteRow(n, i, { transcript: false, extra: lbl, canPlay: () => left() > 0, onPlay: () => { plays[i] = (plays[i] || 0) + 1; Store.set(`units.${U.id}.plays.${k}`, plays); lbl.textContent = `Plays left: ${left()}`; } }));
      });
      assessment(a, box, () => a.items, { note: "No transcript in this check." });
    },

    discrimination(a, box) {
      let right = 0, n = 0;
      a.items.forEach(it => {
        const q = h("div", { class: "q row wrapflex" }, h("button", { class: "play", onclick: () => speak(it.say) }, "▶"));
        shuffle(it.options).forEach(o => q.append(h("button", { class: "opt", onclick: (e) => { if (q.dataset.done) return; q.dataset.done = 1; n++; const ok = o === it.say; if (ok) right++; e.currentTarget.classList.add(ok ? "right" : "wrong"); if (!ok) q.append(h("span", { class: "why" }, "You heard: " + it.say)); if (n === a.items.length) { box.append(Result(right, n)); save(a, { score: right, max: n }); } } }, o)));
        box.append(q);
      });
    },

    vocab(a, box) {
      const seen = new Set();
      const grid = h("div", { class: "cards" });
      a.productive.forEach(([en, es, def, ex], i) => {
        const c = h("div", { class: "fc tall", onclick: () => { c.classList.toggle("flip"); seen.add(i); if (seen.size === a.productive.length && !get(Report.key(curBlock, a))) save(a, { seen: seen.size }); } },
          h("div", { class: "in" }, h("div", { class: "f" }, h("div", {}, h("div", {}, en), h("div", { class: "small muted", style: "font-weight:500;margin-top:6px" }, def))),
            h("div", { class: "b" }, h("div", {}, h("div", {}, es), h("div", { style: "font-weight:500;font-style:italic;margin-top:6px" }, ex)))),
          h("button", { class: "say", title: "Listen", onclick: (e) => { e.stopPropagation(); speak(`${en.replace(/\(.*\)/, "")}. ${ex}`); } }, ""));
        grid.append(c);
      });
      box.append(grid, h("p", { class: "small muted", style: "margin-top:8px" }, "Tap a card to see the translation and an example. Tap to listen."),
        h("div", { class: "gr-card", style: "margin-top:10px" }, h("b", {}, "Recognize only (receptive): "), a.receptive.join(" · ")));
    },

    match(a, box) {
      const sels = a.items.map(it => {
        const s = h("select", { class: "sel", style: "max-width:100%" }, h("option", { value: "" }, "Choose…"), ...shuffle(a.options).map(o => h("option", { value: o }, o)));
        box.append(h("div", { class: "q", style: "display:grid;grid-template-columns:180px 1fr;gap:10px;align-items:center" }, h("b", {}, it.q), s)); return s;
      });
      box.append(Btn("Check", () => { let r = 0; sels.forEach((s, i) => { const ok = s.value === a.items[i].a; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++; }); box.querySelector(".result")?.remove(); box.append(Result(r, sels.length)); save(a, { score: r, max: sels.length }); }));
    },

    typein(a, box) {
      const ins = a.items.map(it => {
        const [pre, post] = it.s.split("___");
        const inp = h("input", { class: "tin", placeholder: it.hint, autocomplete: "off" });
        const q = h("div", { class: "q" }, pre, inp, post); q._inp = inp; box.append(q); return q;
      });
      box.append(Btn("Check", () => {
        let r = 0; ins.forEach((q, i) => { const v = q._inp.value.trim().toLowerCase().replace(/[.]$/, ""); const ok = a.items[i].a.includes(v); q._inp.classList.toggle("right", ok); q._inp.classList.toggle("wrong", !ok); q.querySelector(".why")?.remove(); if (!ok) q.append(h("div", { class: "why" }, "Answer: " + a.items[i].a[0])); if (ok) r++; });
        box.querySelector(".result")?.remove(); box.append(Result(r, ins.length)); save(a, { score: r, max: ins.length });
      }));
    },

    grammar(a, box) { box.append(h("div", { html: a.html }), Btn("Got it ✓", () => { save(a, { read: true }); toast("Great! Now practice."); })); },

    builder(a, box) {
      const sS = h("select", { class: "sel" }, ...a.subjects.map(s => h("option", {}, s)));
      const sC = h("select", { class: "sel" }, ...a.complements.map(s => h("option", {}, s)));
      const sT = h("select", { class: "sel" }, h("option", { value: "+" }, "Affirmative (+)"), h("option", { value: "-" }, "Negative (−)"), h("option", { value: "?" }, "Question (?)"));
      const out = h("div", { class: "builder-out" }); const why = h("div", { class: "small muted" });
      let tries = 0;
      const BE = { I: ["am", "I'm", "I'm not"], You: ["are", "You're", "You aren't"], He: ["is", "He's", "He isn't"], She: ["is", "She's", "She isn't"], We: ["are", "We're", "We aren't"], They: ["are", "They're", "They aren't"] };
      function upd() {
        const s = sS.value, c = sC.value, t = sT.value, [be, con, neg] = BE[s];
        if (t === "+") { out.innerHTML = `${s} <b>${be}</b> ${c}. <span class="muted">→ ${con} ${c}.</span>`; why.textContent = "Subject + be + complement."; }
        if (t === "-") { out.innerHTML = `${s} <b>${be} not</b> ${c}. <span class="muted">→ ${neg} ${c}.</span>`; why.textContent = "Subject + be + not + complement."; }
        if (t === "?") { out.innerHTML = `<b>${cap(be)}</b> ${s === "I" ? "I" : s.toLowerCase()} ${c}? <span class="muted">→ Yes, ${s === "I" ? "you are" : s.toLowerCase() + " " + be}. / No, ${s === "I" ? "you aren't" : neg.toLowerCase().replace(/^i'm not/, "I'm not")}.</span>`; why.textContent = "Questions: be goes before the subject."; }
        if (++tries >= 4 && !get(Report.key(curBlock, a))) save(a, { tries });
      }
      const cap = x => x[0].toUpperCase() + x.slice(1);
      [sS, sC, sT].forEach(x => x.onchange = upd);
      box.append(h("div", { class: "row wrapflex" }, sS, sC, sT), out, why, h("p", { class: "small muted" }, "Try at least 3 combinations."));
      upd();
    },

    gapfill(a, box) {
      const sels = a.items.map(it => {
        const s = h("select", { class: "sel gap" }, h("option", { value: "" }, "…"), ...it.options.map(o => h("option", { value: o }, o)));
        const [pre, post] = it.s.split("___"); const q = h("div", { class: "q" }, h("span", {}, pre), s, h("span", {}, post));
        box.append(q); s._q = q; return s;
      });
      box.append(Btn("Check", () => {
        let r = 0; sels.forEach((s, i) => { const ok = s.value === a.items[i].a; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++; s._q.querySelector(".why")?.remove(); if (!ok) s._q.append(h("div", { class: "why" }, `Answer: ${a.items[i].a}. ${a.items[i].why || ""}`)); });
        box.querySelector(".result")?.remove(); box.append(Result(r, sels.length)); save(a, { score: r, max: sels.length });
      }));
    },

    transform(a, box) {
      const ins = a.items.map(it => { const inp = h("input", { class: "tin wide", placeholder: "Write the negative sentence" }); const q = h("div", { class: "q" }, h("div", { class: "qt" }, it.s), inp); q._i = inp; box.append(q); return q; });
      box.append(Btn("Check", () => {
        let r = 0; ins.forEach((q, i) => { const v = q._i.value.trim().toLowerCase().replace(/[.!]$/, "").replace(/’/g, "'"); const ok = a.items[i].a.includes(v); q._i.classList.toggle("right", ok); q._i.classList.toggle("wrong", !ok); q.querySelector(".why")?.remove(); if (!ok) q.append(h("div", { class: "why" }, "Possible answer: " + cap1(a.items[i].a[1] || a.items[i].a[0]) + ".")); if (ok) r++; });
        box.querySelector(".result")?.remove(); box.append(Result(r, ins.length)); save(a, { score: r, max: ins.length });
      }));
      function cap1(x) { return x.replace(/^./, c => c.toUpperCase()).replace(/\bsales\b/, "Sales").replace(/\btoronto\b/, "Toronto"); }
    },

    functional(a, box) {
      box.append(h("div", { class: "gr-grid" }, ...a.groups.map(([g, list]) => h("div", { class: "gr-card" }, h("h4", {}, g), ...list.map(t => h("div", { class: "row", style: "gap:6px;margin:4px 0" }, h("button", { class: "say-sm", onclick: () => speak(t) }, ""), t))))),
        h("p", { class: "note small", style: "margin-top:10px", html: a.note }),
        h("h4", { style: "margin-top:14px" }, "Model dialogue"),
        h("div", { class: "cr" }, ...a.dialogue.map(([w, t]) => h("div", { class: "m" + (w === "newemp" ? " me" : ""), style: "margin:6px 0" }, h("div", { class: "avatar sm", style: `background:${P[w].color}` }, w === "newemp" ? "AL" : P[w].initials), h("div", {}, h("div", { class: "n" }, w === "newemp" ? "Alex" : "Sam"), h("div", { class: "bub" }, t))))),
        h("div", { class: "row" }, Btn("▶ Listen to the dialogue", async () => { for (const [w, t] of a.dialogue) await speak(t, P[w]); save(a, { listened: true }); }, "btn sm ghost"), Btn("Got it ✓", () => save(a, { read: true }))));
    },

    pronunciation(a, box) {
      let n = 0;
      box.append(h("h4", {}, "Contractions"), h("div", { class: "wrapflex" }, ...a.contractions.map(([w, ipa]) => h("button", { class: "opt spk", onclick: () => speak(w) }, `${w} `, h("span", { class: "muted" }, ipa)))),
        h("p", { class: "small muted" }, "Approximate American English models; other accents are also correct."),
        h("h4", { style: "margin-top:12px" }, "Word stress"), h("div", { class: "wrapflex" }, ...a.stress.map(([s, w]) => h("button", { class: "opt spk", onclick: () => speak(w) }, h("span", { html: s.replace(/([A-Z]{2,})/g, "<b>$1</b>") })))),
        h("h4", { style: "margin-top:12px" }, "Listen, record and compare"));
      a.repeat.forEach(t => {
        const status = h("span", { class: "small muted" });
        const row = h("div", { class: "vn" }, h("button", { class: "play", onclick: () => speak(t) }, "▶"), h("div", { style: "flex:1" }, h("b", {}, t), h("div", {}, status)));
        row.append(Recorder({ seconds: 6, compact: true, onDone: (text) => { const ok = text && text.toLowerCase().replace(/[^a-z' ]/g, "").includes(t.toLowerCase().replace(/[^a-z' ]/g, "").split(" ").slice(-1)[0]); status.textContent = text ? (ok ? `✓ Understood: “${text}”` : `Heard: “${text}”. Listen again and compare.`) : "Listen to your recording and compare."; if (++n >= 2 && !get(Report.key(curBlock, a))) save(a, { recorded: n }); } }));
        box.append(row);
      });
      box.append(h("p", { class: "small muted" }, "Formative: no grade. Intelligibility matters, not a native accent."), Btn("Done ✓", () => save(a, { recorded: n })));
    },

    chatreply(a, box) {
      let answered = 0, right = 0;
      a.items.forEach(it => {
        const p = P[it.who]; const opts = h("div", { class: "opts", style: "margin-top:10px" });
        const cr = h("div", { class: "cr" }, h("div", { class: "m" }, h("div", { class: "avatar sm", style: `background:${p.color}` }, p.initials), h("div", {}, h("div", { class: "n" }, p.name), h("div", { class: "bub" }, it.msg))), opts);
        it.options.forEach((o, k) => opts.append(h("button", { class: "opt", onclick: (e) => {
          if (cr.dataset.done) return; cr.dataset.done = 1; answered++; const ok = k === it.a; if (ok) right++;
          e.currentTarget.classList.add(ok ? "right" : "wrong"); opts.children[it.a].classList.add("right");
          if (answered === a.items.length) { box.append(Result(right, a.items.length)); save(a, { score: right, max: a.items.length }); }
        } }, o)));
        box.append(cr);
      });
    },

    fixdoc(a, box) {
      let fixed = 0, firstTry = 0; const db = h("div", { class: "db" });
      a.lines.forEach(L => {
        const toks = L.s.split(" "); let tries = 0; const line = h("div", { class: "dl" });
        toks.forEach((t, i) => {
          const sp = h("span", { class: "tok", onclick: () => {
            if (line.dataset.done || line.querySelector(".fixbox")) return; tries++;
            if (i !== L.wrong) { sp.style.background = "var(--bad-50)"; setTimeout(() => sp.style.background = "", 500); return; }
            sp.classList.add("picked");
            const fb = h("span", { class: "fixbox" }, ...shuffle(L.options).map(o => h("button", { class: "opt", style: "padding:2px 9px;font-size:14px", onclick: (e) => {
              if (o === L.a) { line.dataset.done = 1; sp.textContent = (/^[A-Z]/.test(toks[i]) ? o : o.toLowerCase()) + (toks[i].match(/[.,]$/) || [""])[0]; sp.classList.remove("picked"); sp.classList.add("fixed"); fb.remove(); fixed++; if (tries === 1) firstTry++;
                if (fixed === a.lines.length) { box.append(Result(firstTry, a.lines.length, "Score = mistakes found on the first try.")); save(a, { score: firstTry, max: a.lines.length }); } }
              else { tries++; e.currentTarget.classList.add("wrong"); }
            } }, o)));
            line.append(fb);
          } }, t);
          line.append(sp, " ");
        });
        db.append(line);
      });
      box.append(h("div", { class: "doc" }, h("div", { class: "dh" }, "", h("b", {}, "Employee directory – draft"), h("span", { class: "muted", style: "margin-left:auto" }, "Shared by Maya Chen")), db));
    },

    orderlines(a, box) {
      let order = shuffle(a.lines.map((l, i) => ({ l, i })));
      const list = h("div", { class: "lines" });
      const draw = () => { list.innerHTML = ""; order.forEach((o, k) => list.append(h("div", { class: "ln" },
        h("div", { class: "ar" }, h("button", { onclick: () => { if (k > 0) { [order[k - 1], order[k]] = [order[k], order[k - 1]]; draw(); } } }, "▲"), h("button", { onclick: () => { if (k < order.length - 1) { [order[k + 1], order[k]] = [order[k], order[k + 1]]; draw(); } } }, "▼")),
        h("b", { style: "width:42px" }, o.l[0] + ":"), h("span", {}, o.l[1])))); };
      draw();
      box.append(list, Btn("Check", () => { const r = order.filter((o, k) => o.i === k).length; list.classList.toggle("right", r === order.length); box.querySelector(".result")?.remove(); box.append(Result(r, order.length, r === order.length ? "Perfect order! " : "Some lines are in the wrong place. Try again.")); save(a, { score: r, max: order.length }); }));
    },

    introduce(a, box) {
      const k = Report.key(curBlock, a);
      const card = c => h("div", { class: "idcard" }, h("div", { class: "avatar", style: `background:${P[c.who].color}` }, P[c.who].initials), h("div", {}, h("b", {}, c.name), h("div", { class: "small" }, `Job: ${c.job}`), h("div", { class: "small" }, `Department: ${c.dept}`), c.from ? h("div", { class: "small" }, `From: ${c.from}`) : null));
      const ins = a.frames.map(f => { const i = h("input", { class: "tin" }); return [f, i]; });
      const res = h("div", {});
      box.append(h("h4", {}, "1 · Write"), card(a.card), h("div", { class: "frames" }, ...ins.map(([f, i]) => h("div", { class: "q" }, f.pre + " ", i, f.post))),
        Btn("Check", () => {
          let r = 0; ins.forEach(([f, i]) => { const v = i.value.trim().toLowerCase().replace(/[.]$/, ""); const ok = f.a.includes(v); i.classList.toggle("right", ok); i.classList.toggle("wrong", !ok); if (ok) r++; });
          res.innerHTML = ""; res.append(Result(r, ins.length, r === ins.length ? "Great! Model: " + a.model : "Model: " + a.model));
          const prev = get(k) || {}; save(a, { written: r / ins.length, oral: prev.oral });
        }), res,
        h("h4", { style: "margin-top:16px" }, "2 · Say it (formative oral practice)"), h("p", { class: "small" }, "Now introduce Ana to a coworker. Say it out loud."), card(a.oral.card));
      const oralRes = h("div", {});
      box.append(Recorder({ seconds: a.oral.seconds, onDone: (text) => {
        oralRes.innerHTML = "";
        const ok = a.oral.checks.map(c => [c, new RegExp(c.re, "i").test(text || "")]);
        oralRes.append(h("div", { class: "wrapflex", style: "margin-top:8px" }, ...ok.map(([c, v]) => h("span", { class: "pill " + (v ? "ok" : "") }, (v ? "✓ " : "○ ") + c.label))),
          h("p", { class: "small muted" }, "Model: This is Ana Torres. She's an accountant. She's in Finance."));
        const prev = get(k) || {}; save(a, { oral: ok.filter(x => x[1]).length / ok.length, oralText: text, written: prev.written });
      } }), oralRes);
    },

    simulation(a, box) {
      const p = P[a.who]; const k = Report.key(curBlock, a);
      let history, demo, ended, sending, hintsUsed;
      const msgs = h("div", { class: "msgs" }); const typing = h("div", { class: "typing" });
      const ta = h("textarea", { placeholder: "Write your message in English… (Enter to send)", rows: 1 });
      const send = h("button", { class: "btn" }, "Send");
      const hintBox = h("div", { class: "chips hide" }, ...a.hints.map(t => h("button", { class: "chip", onclick: () => { hintsUsed++; ta.value = (ta.value ? ta.value + " " : "") + t.replace(" …", " "); ta.focus(); } }, t)));
      const hintBtn = h("button", { class: "chip", style: "margin:0 12px 12px", onclick: () => { hintBox.classList.toggle("hide"); hintBtn.textContent = hintBox.classList.contains("hide") ? "Show hints (optional)" : "Hide hints"; } }, "Show hints (optional)");
      const missionBox = h("div", {}); const counter = h("div", { class: "counter muted" });
      const fbBtn = h("button", { class: "btn gold", style: "width:100%;margin-top:14px" }, "Finish & get feedback");
      const restart = h("button", { class: "btn ghost sm", style: "width:100%;margin-top:8px" }, "↺ Start again");
      const fbWrap = h("div", {});
      const c = a.card;
      const cardEl = h("div", { class: "idcard", style: "margin-top:14px;background:#fff" }, h("div", { class: "avatar", style: `background:${P[c.who].color}` }, P[c.who].initials), h("div", {}, h("div", { class: "small muted" }, c.title), h("b", {}, c.name), h("div", { class: "small" }, c.job), h("div", { class: "small" }, `Department: ${c.dept}`), h("div", { class: "small" }, `From: ${c.from}`)));
      const sideEl = h("div", { class: "ws-side" }, h("div", { class: "wsn" }, "" + a.workspace.name),
        h("div", { class: "sec" }, "Channels"), ...a.workspace.channels.map(x => h("div", { class: "it" }, x)),
        h("div", { class: "sec" }, "Direct messages"), ...a.workspace.dms.map(x => h("div", { class: "it" + (x === a.who ? " on" : "") }, h("span", { class: "dot" }), P[x].name)));
      const chat = h("div", { class: "ws-chat" },
        h("div", { class: "ws-ch" }, h("div", { class: "avatar", style: `background:${p.color}` }, p.initials), h("div", {}, h("b", {}, p.name), h("div", { class: "small muted" }, `${p.role} · Coworker · online`))),
        msgs, typing, h("div", { class: "comp" }, ta, send), hintBtn, hintBox);
      const mission = h("div", { class: "ws-mission" }, h("h4", {}, "Communicative mission"), missionBox, cardEl, counter, fbBtn, restart,
        h("p", { class: "engine", style: "margin-top:12px" }, AI.enabled ? "Sam is an AI character (Claude)." : "Demo mode: scripted character. In AI mode Sam answers freely."));
      box.append(h("div", { class: "ws" }, sideEl, chat, mission), fbWrap,
        h("p", { class: "small muted", style: "margin-top:8px" }, "Assessment activity: this chat is evidence of written interaction, not of speaking. Using hints is recorded as “with support”."));
      function bubble(role, text) {
        const me = role === "me";
        msgs.append(h("div", { class: "m" + (me ? " me" : "") }, h("div", { class: "avatar sm", style: `background:${me ? "var(--olive-500)" : p.color}` }, me ? initials(C.studentName) : p.initials), h("div", {}, h("div", { class: "n" }, me ? "You" : "Sam"), h("div", { class: "bub" }, text))));
        msgs.scrollTop = msgs.scrollHeight;
      }
      function drawMission() {
        const mine = history.filter(x => x.role === "me").map(x => x.text);
        const st = mine.length ? Evaluator.evalChat(mine, a.mission).mission : {};
        missionBox.innerHTML = "";
        a.mission.forEach(m => missionBox.append(h("div", { class: "mi" + (st[m.id] ? " done" : "") }, h("div", { class: "ck" }, st[m.id] ? "✓" : ""), h("span", {}, m.label))));
        counter.textContent = `Messages: ${mine.length} of ${a.maxTurns}` + (hintsUsed ? ` · hints used: ${hintsUsed}` : "");
        fbBtn.disabled = mine.length < 3;
        if (mine.length && a.mission.every(m => st[m.id]) && !ended) { ended = true; ta.disabled = true; send.disabled = true; typing.textContent = "Mission complete! Get your feedback →"; }
      }
      function reset() {
        history = [{ role: "bot", text: a.opening }]; demo = Evaluator.SamBot(); ended = false; sending = false; hintsUsed = 0;
        msgs.innerHTML = ""; fbWrap.innerHTML = ""; ta.disabled = false; send.disabled = false; ta.value = ""; typing.textContent = "";
        bubble("bot", a.opening); drawMission();
      }
      async function doSend() {
        const t = ta.value.trim(); if (!t || ended || sending) return;
        sending = true; ta.value = ""; bubble("me", t); history.push({ role: "me", text: t });
        typing.textContent = "Sam is typing…";
        const [reply] = await Promise.all([AI.chat(a.bot, history, demo, t), new Promise(r => setTimeout(r, 800))]);
        typing.textContent = ""; bubble("bot", reply); history.push({ role: "bot", text: reply });
        const mine = history.filter(x => x.role === "me").length;
        if (demo.state.ended) ended = true;
        if (mine >= a.maxTurns && !ended) { ended = true; bubble("bot", "Oh, I have a meeting now. See you later! "); }
        if (ended) { ta.disabled = true; send.disabled = true; typing.textContent = "Conversation finished. Get your feedback →"; }
        sending = false; drawMission(); ta.focus();
      }
      send.onclick = doSend;
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); } });
      restart.onclick = reset;
      fbBtn.onclick = async () => {
        fbBtn.disabled = true; fbBtn.textContent = "Analyzing…";
        const res = await AI.evaluateChat(a.bot, history, a.mission, { supported: hintsUsed > 0 });
        res.supported = hintsUsed > 0;
        fbBtn.textContent = "Finish & get feedback"; fbBtn.disabled = false;
        fbWrap.innerHTML = ""; fbWrap.append(Feedback(res, a.mission, "Simulation feedback", res.supported ? h("span", { class: "pill gold" }, `With support · ${hintsUsed} hint(s) used`) : h("span", { class: "pill ok" }, "Independent · no hints")));
        const prev = get(k);
        const tries = (prev && prev.tries || 0) + 1;
        if (!prev || res.grade >= (prev.grade || 0)) save(a, { grade: res.grade, scores: res.scores, mission: res.mission, transcript: history, engine: res.engine, supported: res.supported, hints: hintsUsed, tries });
        else save(a, { tries });
        fbWrap.scrollIntoView({ behavior: "smooth" });
      };
      reset();
    },

    writing(a, box) {
      const k = Report.key(curBlock, a); const prev = get(k);
      const ta = h("textarea", { class: "big", placeholder: "Hi everyone! …" }); if (prev && prev.text) ta.value = prev.text;
      const wc = h("div", { class: "wc" }); const ck = h("div", { class: "wrapflex", style: "margin:10px 0" });
      const upd = () => {
        const n = (ta.value.match(/\S+/g) || []).length; wc.textContent = `${n} words · suggested ${a.minWords}–${a.maxWords}`; wc.style.color = n >= a.minWords && n <= a.maxWords ? "var(--ok)" : "";
        const m = Evaluator.evalText(ta.value, a.checklist).mission; ck.innerHTML = "";
        a.checklist.forEach(c => ck.append(h("span", { class: "pill " + (m[c.id] ? "ok" : "") }, (m[c.id] ? "✓ " : "○ ") + c.label)));
      };
      ta.oninput = upd;
      const out = h("div", {}); const pc = h("div", {});
      const btn = h("button", { class: "btn", onclick: async () => {
        if ((ta.value.match(/\S+/g) || []).length < 8) return toast("Write a little more first.");
        btn.disabled = true; btn.textContent = "Analyzing…";
        const res = await AI.evaluateText("writing", ta.value, a.checklist, { minWords: a.minWords, maxWords: a.maxWords, prompt: a.prompt, rubric: "writing" });
        btn.disabled = false; btn.textContent = "Get feedback";
        out.innerHTML = ""; out.append(Feedback(res, a.checklist, "Writing feedback · formative", h("span", { class: "pill" }, "Formative · no grade in Unit 1")),
          h("details", { style: "margin-top:12px", open: true }, h("summary", { style: "cursor:pointer;font-weight:700" }, "Model answer"), h("div", { class: "good" }, a.model)));
        save(a, { grade: res.grade, scores: res.scores, text: ta.value, engine: res.engine, formative: true });
        if (a.project) { pc.innerHTML = ""; pc.append(projectConnection(ta.value)); }
      } }, "Get feedback");
      const p = P.maya;
      box.append(h("div", { class: "cr", style: "background:#fff" }, h("div", { class: "small muted", style: "margin-bottom:8px" }, "#general · Solara Logistics"),
          h("div", { class: "m" }, h("div", { class: "avatar sm", style: `background:${p.color}` }, p.initials), h("div", {}, h("div", { class: "n" }, p.name), h("div", { class: "bub" }, a.context)))),
        h("p", { style: "margin-top:12px" }, a.prompt), h("p", { class: "es" }, a.promptEs), ck, ta, wc, btn, out, pc);
      upd();
      if (prev && a.project) pc.append(projectConnection(prev.text || ""));
    },

    speaking(a, box) {
      const k = Report.key(curBlock, a);
      const out = h("div", {});
      box.append(h("p", {}, a.prompt), h("p", { class: "es" }, a.promptEs),
        h("div", { class: "wrapflex", style: "margin:8px 0 14px" }, h("b", { class: "small" }, "Support: "), ...a.support.map(c => h("span", { class: "pill" }, c))),
        h("p", { class: "small muted" }, "Prepare, record, listen and repeat as many times as you want. Duration is not penalized if you complete the task."),
        Recorder({ seconds: a.seconds, onDone: async (text, secs) => {
          if ((text.match(/\S+/g) || []).length < 4) { out.innerHTML = ""; out.append(h("p", { class: "muted" }, "Speak a little more and try again.")); return; }
          const wpm = secs ? Math.round((text.match(/\S+/g) || []).length / (secs / 60)) : 0;
          out.innerHTML = ""; out.append(h("p", { class: "muted" }, "Analyzing…"));
          const res = await AI.evaluateText("speaking", text, a.checklist, { spoken: true, wpm, seconds: secs, prompt: a.prompt, rubric: "speaking" });
          out.innerHTML = ""; out.append(Feedback(res, a.checklist, "Speaking feedback · formative", h("div", { class: "row wrapflex" }, h("span", { class: "pill" }, "Formative · no grade in Unit 1"),
            secs ? h("span", { class: "pill" }, `${secs} s`) : null, h("span", { class: "pill" }, `${res.words || 0} words`), wpm ? h("span", { class: "pill" }, `≈ ${wpm} words/min`) : null)));
          save(a, { grade: res.grade, scores: res.scores, text, seconds: secs, wpm, engine: res.engine, formative: true });
        } }), out,
        h("p", { class: "small muted", style: "margin-top:8px" }, "The transcript supports feedback but is not enough to measure pronunciation. Pronunciation needs speech assessment (full version)."));
    },

    quiz(a, box) {
      const ids = new Set(a.bank.map(i => i.id));
      assessment(a, box, rec => {
        const usedIds = new Set((rec.attempts || []).flatMap(x => x.ids || []));
        const pick = [];
        Object.entries(a.blueprint).forEach(([cat, n]) => {
          const pool = a.bank.filter(i => i.cat === cat);
          const fresh = shuffle(pool.filter(i => !usedIds.has(i.id)));
          const rest = shuffle(pool.filter(i => usedIds.has(i.id)));
          pick.push(...fresh.concat(rest).slice(0, n));
        });
        return pick;
      }, { note: `15 questions from a bank of ${ids.size}, same distribution every attempt (Grammar 5 · Vocabulary 3 · Functional 3 · Error recognition 2 · Application 2).` });
    },

    selfassess(a, box) {
      const k = Report.key(curBlock, a);
      const ans = Object.assign({}, (get(k) || {}).answers || {});
      const levels = [["yes", "Yes, I can"], ["almost", "Almost"], ["no", "Not yet"]];
      Object.entries(U.outcomes).forEach(([lo, c]) => {
        const opts = h("div", { class: "opts" });
        levels.forEach(([v, l]) => { const b = h("button", { class: "opt" + (ans[lo] === v ? " sel" : ""), onclick: () => { ans[lo] = v; [...opts.children].forEach(x => x.classList.remove("sel")); b.classList.add("sel"); if (Object.keys(ans).length === 5) { save(a, { answers: ans }); drawReport(); } } }, l); opts.append(b); });
        box.append(h("div", { class: "sa" }, h("div", {}, h("span", { class: "tag lo" }, lo), " ", h("b", {}, c.en), h("div", { class: "es" }, c.es)), opts));
      });
      const rep = h("div", {}); box.append(rep);
      function drawReport() {
        rep.innerHTML = "";
        const comp = Report.competency(U, get);
        rep.append(h("h4", { style: "margin-top:16px" }, "Your evidence vs. your self-assessment"), CompetencyTable(comp, true));
      }
      if (Object.keys(ans).length === 5) drawReport();
    }
  };

  /* Preguntas de aprendizaje: feedback inmediato, pista y reintento ilimitado */
  function learningItems(a, box, items, onDone) {
    let answered = 0, right = 0; const wrap = h("div", {}); box.append(wrap);
    items.forEach(it => {
      const q = h("div", { class: "q" }); const opts = h("div", { class: "opts" });
      it.options.forEach((o, k) => opts.append(h("button", { class: "opt", onclick: (e) => {
        if (q.dataset.done) return; const ok = k === it.a;
        if (!ok && it.hint && !q.dataset.hinted) { q.dataset.hinted = 1; e.currentTarget.classList.add("wrong"); q.append(h("div", { class: "why" }, "" + it.hint)); return; }
        q.dataset.done = 1; answered++; if (ok && !q.dataset.hinted) right++;
        e.currentTarget.classList.add(ok ? "right" : "wrong"); opts.children[it.a].classList.add("right");
        if (it.fb) q.append(h("div", { class: "why" }, it.fb));
        if (answered === items.length) { wrap.append(Result(right, items.length)); save(a, { score: right, max: items.length }); onDone && onDone(); }
      } }, o)));
      q.append(h("div", { class: "qt" }, it.q), opts); wrap.append(q);
    });
  }
  function noteRow(n, i, o) {
    const p = P[n.who];
    const wave = h("div", { class: "wave" }, ...Array.from({ length: 34 }, (_, k) => h("i", { style: `height:${8 + Math.abs(Math.sin(k * 1.7 + i)) * 22}px;animation-delay:${(k % 6) * 0.08}s` })));
    const tx = h("div", { class: "tx hide" }, "“" + n.text + "”");
    const row = h("div", { class: "vn" });
    const btn = h("button", { class: "play", onclick: async () => {
      if (o.canPlay && !o.canPlay()) return toast("No plays left for this audio.");
      o.onPlay && o.onPlay(); row.classList.add("playing"); btn.textContent = "■"; await speak(n.text, p); row.classList.remove("playing"); btn.textContent = "▶";
    } }, "▶");
    row.append(h("div", { class: "avatar", style: `background:${p.color}` }, p.initials), btn, h("div", { style: "flex:1" }, h("div", { class: "small" }, h("b", {}, p.name)), wave, tx), o.extra || null,
      o.transcript ? h("button", { class: "btn sm ghost", onclick: () => { tx.classList.toggle("hide"); o.onTranscript && o.onTranscript(); } }, "Transcript") : null);
    return row;
  }

  /* Retroalimentación con la Master Assessment Rubric */
  function Feedback(res, checklist, title, extra) {
    const f = h("div", { class: "fb" });
    const rub = Evaluator.RUBRICS[res.rubric || "sim"];
    f.append(h("div", { class: "top" },
      h("div", {}, h("h3", { style: "margin:0" }, title), h("div", { class: "engine" }, res.engine === "ai" ? "Evaluated by AI (Claude) · suggested, teacher validates" : "Demo mode · automatic rule-based feedback · teacher validates")),
      h("div", { style: "text-align:right" }, h("div", { class: "grade", html: `${(res.grade || 0).toFixed(1)}<small> / 5.0</small>` }), h("div", { class: "small muted" }, "Suggested · not a final grade"))));
    if (extra) f.append(h("div", { style: "margin-top:8px" }, extra));
    const g = h("div", { class: "grid2", style: "margin-top:14px" });
    g.append(h("div", {}, h("h4", {}, "Master Assessment Rubric"), ...Object.entries(rub).map(([d, w]) => {
      const v = res.scores[d];
      return h("div", { class: "crit", style: "grid-template-columns:190px 1fr 40px" }, h("span", {}, `${Evaluator.DIMS[d]} `, h("span", { class: "muted small" }, w + "%")),
        v == null ? h("span", { class: "small muted" }, "Not assessed in demo") : h("div", { class: "bar" }, h("i", { style: `width:${v * 20}%` })), h("b", {}, v == null ? "–" : v.toFixed(1)));
    })), h("div", {}, h("h4", {}, "Checklist"), ...checklist.map(m => h("div", { class: "mi" + (res.mission && res.mission[m.id] ? " done" : "") }, h("div", { class: "ck" }, res.mission && res.mission[m.id] ? "✓" : "✗"), h("span", { style: "text-decoration:none" }, m.label)))));
    f.append(g);
    if (res.strengths && res.strengths.length) f.append(h("h4", { style: "margin-top:16px" }, "Strengths"), ...res.strengths.slice(0, 2).map(s => h("div", { class: "good", html: "✓ " + s })));
    if (res.corrections && res.corrections.length) f.append(h("h4", { style: "margin-top:16px" }, "Instead of… try…"), ...res.corrections.slice(0, 3).map(c => h("div", { class: "corr", html: `<s>${esc(c.original)}</s> → <b>${esc(c.better)}</b>${c.why ? `<div class="small muted">${c.why}</div>` : ""}` })));
    if (res.tip) f.append(h("div", { class: "corr", style: "border-left-color:var(--olive-500);background:var(--olive-50)", html: "<b style='color:var(--olive)'>Practice recommendation:</b> " + res.tip }));
    f.append(h("p", { class: "small muted", style: "margin-top:10px" }, "Scale per dimension: 5 Excellent · 4 Proficient · 3 Developing · 2 Emerging · 1 Beginning · 0 No Evidence (for the task and level)."));
    return f;
  }

  function projectConnection(text) {
    const pc = U.projectConnection; const ex = pc.example;
    const fields = pc.frames.map(f => [f, h("input", { class: "tin wide", placeholder: "…" })]);
    const preview = h("div", { class: "transcript" });
    const draw = () => { preview.innerHTML = fields.map(([f, i]) => i.value.trim() ? `${f.replace(" / ", "/").replace("a/an", /^[aeiou]/i.test(i.value.trim()) ? "an" : "a")} ${esc(i.value.trim())}.` : "").filter(Boolean).join(" ") || "<span class='muted'>Your introduction appears here…</span>"; };
    fields.forEach(([, i]) => i.oninput = draw);
    const el = h("div", { class: "pcbox" },
      h("div", { class: "kind" }, "Project Connection · From Learning to Doing"), h("h3", {}, "Your Professional Introduction"), h("p", {}, pc.text),
      h("div", { class: "grid2" },
        h("div", {}, h("div", { class: "small muted" }, "Example"), h("div", { class: "pcard" }, h("div", { class: "cov" }), h("div", { class: "pb" }, h("div", { class: "pav" }, initials(ex.name)), h("h3", {}, ex.name), h("div", { class: "hl" }, ex.headline), h("div", { class: "small muted" }, "" + ex.city), h("p", { style: "font-size:14px;margin-top:8px" }, ex.about)))),
        h("div", {}, h("div", { class: "small muted" }, "Practice activity · complete the professional introduction"), ...fields.map(([f, i]) => h("div", { class: "q" }, f + " ", i)), h("div", { class: "small muted" }, "Preview practice"), preview)),
      h("p", { class: "note small", style: "margin-top:10px" }, "ℹ" + pc.note), h("a", { class: "btn sm ghost", href: "project-lab.html" }, "Open Project Lab →"));
    draw(); return el;
  }

  const CompetencyTable = (comp, student) => Report.table(U, comp, student);

  /* ── arranque ── */
  document.body.prepend(UI.topbar("unit", `${U.electiva} · ${U.elective} · ${U.unit} · ${U.title}`));
  const root = document.getElementById("app");
  root.append(
    h("div", { class: "uhead" },
      h("div", {}, h("div", { class: "eyebrow" }, `${U.elective} · ${U.unit} · ${U.level} · ${U.interlocutor}`), h("h1", { style: "margin:4px 0" }, U.title), h("div", { class: "muted" }, `${U.subtitle} · ${U.challenge}`)),
      h("div", { class: "row wrapflex" }, h("span", { class: "pill" }, "" + fmtMin(U.totalMinutes)), h("a", { class: "pill gold", href: "project-lab.html", style: "text-decoration:none" }, "Project Lab"))),
    h("div", { class: "player" }, side, main));
  root.after(UI.footer());
  const m = location.hash.match(/#B0(\d)/); cur = m ? Math.min(U.blocks.length - 1, +m[1] - 1) : 0; curBlock = U.blocks[cur];
  renderBlock(); refreshSide();
  new MutationObserver(() => spanishToggles(main)).observe(main, { childList: true, subtree: true });
  if (!Store.get(`units.${U.id}.started`)) Store.set(`units.${U.id}.started`, Date.now());
})();
