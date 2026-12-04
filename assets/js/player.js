/* TweetaX · Reproductor de unidades (paginado: una tarea por pantalla). */
(function () {
  const { h, shuffle, speak, stopSpeak, toast, initials, fmtMin, esc, BLOCKS, Focus, Guard, dev } = UI;
  const U = window.UNIT;
  const P = U.people; Object.keys(P).forEach((k, i) => { P[k].key = k; P[k].voiceIdx = i; });
  const C = window.TWEETAX_CONFIG || {};
  let curB = 0, curP = 0, curBlock = null, curAct = null;
  const INSTR = U.instr || {};

  const get = k => Store.act(U.id, k);
  const acts = () => Report.allActs(U);
  const blockDone = b => b.activities.filter(a => a.tier === "core").every(a => get(Report.key(b, a)));
  const pagesOf = (b, bi) => [{ intro: true }].concat(b.activities.map(a => ({ a })), bi === U.blocks.length - 1 ? [{ summary: true }] : []);
  function save(a, data) {
    const k = Report.key(curBlock, a); const prev = get(k) || {};
    Store.setAct(U.id, k, Object.assign({}, prev, data, { code: Report.code(U, curBlock, a), lo: a.lo, mode: a.mode, category: a.category }));
    refreshChrome();
  }

  /* ── Tiempo activo por actividad (para nosotros; el estudiante solo ve su total) ── */
  const Timer = (() => {
    let key = null, acc = 0, accTot = 0, idleAt = Date.now();
    ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"].forEach(ev => document.addEventListener(ev, () => { idleAt = Date.now(); }, { passive: true }));
    function flush() {
      if (accTot) Store.set(`units.${U.id}.seconds`, Store.get(`units.${U.id}.seconds`, 0) + accTot);
      if (key && acc) { const p = `units.${U.id}.time.${key}`; const cur = Store.get(p, { sec: 0, visits: 0 }); Store.set(p, { sec: cur.sec + acc, visits: cur.visits }); }
      acc = 0; accTot = 0;
    }
    setInterval(() => { if (document.hidden || Date.now() - idleAt > 60000) return; accTot++; if (key) acc++; if (accTot >= 5) flush(); }, 1000);
    window.addEventListener("pagehide", flush);
    return {
      set(k) { flush(); key = k; if (k) { const p = `units.${U.id}.time.${k}`; const cur = Store.get(p, { sec: 0, visits: 0 }); Store.set(p, { sec: cur.sec, visits: cur.visits + 1 }); } }
    };
  })();

  /* ── estructura de pantalla ── */
  const root = document.getElementById("app");
  root.className = "player-root";
  const stage = h("main", { class: "stage", id: "stage" });
  const strip = h("div", { class: "strip" });
  const stepper = h("nav", { class: "stepper", "aria-label": "Unit parts" });
  const dock = h("footer", { class: "dock" });
  const dictBtn = h("button", { class: "ub-btn", title: "Dictionary", onclick: () => openDict() }, h("span", { html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M10 8h5"/></svg>' }), h("span", { class: "lbl" }, "Dictionary"));
  const fsBtn = Focus.supported ? h("button", { class: "ub-btn", title: "Full screen", onclick: () => (Focus.isFull() ? Focus.exit() : Focus.enter()) }, h("span", { html: UI.ICON.full }), h("span", { class: "lbl" }, "Focus")) : null;
  const unitbar = h("header", { class: "unitbar" },
    h("a", { class: "ub-back", href: "index.html", title: "Back to My Path", "aria-label": "Back to My Path", html: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' }),
    h("div", { class: "ub-title" }, h("small", {}, `Unit ${U.number}`), h("b", {}, U.title)),
    stepper,
    h("div", { class: "ub-right" }, dictBtn, fsBtn, h("div", { class: "avatar sm", style: "background:var(--bc)", title: C.studentName }, initials(C.studentName))));
  root.append(unitbar, strip, stage, dock);
  const fsBanner = h("div", { class: "fsbanner hide" }, "Focus mode is off. ", h("button", { onclick: () => Focus.enter() }, "Return to full screen"));
  document.body.append(fsBanner);
  let wantFull = false;
  document.addEventListener("fullscreenchange", () => { if (Focus.isFull()) wantFull = true; fsBanner.classList.toggle("hide", Focus.isFull() || !wantFull); });

  function refreshChrome() {
    stepper.innerHTML = "";
    U.blocks.forEach((b, i) => {
      const done = blockDone(b);
      stepper.append(h("button", { class: "st" + (i === curB ? " on" : "") + (done ? " done" : ""), style: `--bc:${BLOCKS[i].color}`, title: b.kind, "aria-label": b.kind, onclick: () => goto(i, 0) },
        h("span", { class: "st-ic", html: done && i !== curB ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : BLOCKS[i].icon }),
        h("span", { class: "st-lbl" }, b.kind)));
    });
    const b = U.blocks[curB]; const pgs = pagesOf(b, curB);
    strip.innerHTML = "";
    pgs.forEach((pg, i) => {
      const done = pg.a ? !!get(Report.key(b, pg.a)) : false;
      strip.append(h("button", { class: "seg" + (i === curP ? " on" : "") + (done ? " done" : "") + (pg.a && pg.a.tier !== "core" ? " opt" : ""), title: pg.a ? (INSTR[Report.key(b, pg.a)] || {}).title || pg.a.title : pg.summary ? "Unit complete" : b.kind, onclick: () => goto(curB, i) }));
    });
  }

  /* ── navegación ── */
  function goto(bi, pi) {
    stopSpeak(); curB = Math.max(0, Math.min(U.blocks.length - 1, bi)); const pgs = pagesOf(U.blocks[curB], curB); curP = Math.max(0, Math.min(pgs.length - 1, pi));
    const pg = pgs[curP]; const hash = pg.a ? `#${U.blocks[curB].id}-${pg.a.id}` : `#${U.blocks[curB].id}`;
    history.replaceState(null, "", hash);
    renderPage(); stage.scrollTop = 0; window.scrollTo(0, 0);
  }
  const next = () => { const pgs = pagesOf(U.blocks[curB], curB); if (curP < pgs.length - 1) goto(curB, curP + 1); else if (curB < U.blocks.length - 1) goto(curB + 1, 0); else location.href = "index.html"; };
  const prev = () => { if (curP > 0) goto(curB, curP - 1); else if (curB > 0) goto(curB - 1, pagesOf(U.blocks[curB - 1], curB - 1).length - 1); };

  const NOT_RESET = new Set(["video", "grammar", "keywords", "functional"]);
  const AUTO_DONE = new Set(["grammar", "keywords", "vocab", "functional"]);
  function renderDock(pg, a) {
    dock.innerHTML = "";
    const b = U.blocks[curB]; const pgs = pagesOf(b, curB); const nAct = b.activities.length;
    const canReset = a && a.mode === "learning" && !NOT_RESET.has(a.type);
    const isLast = curP === pgs.length - 1; const lastBlock = curB === U.blocks.length - 1;
    const label = pg.intro ? "Start" : pg.summary ? "Back to My Path" : isLast && !lastBlock ? `Next: ${U.blocks[curB + 1].kind}` : isLast ? "Finish" : "Next";
    const backB = h("button", { class: "dk", onclick: prev, disabled: curB === 0 && curP === 0 }, h("span", { html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' }), "Back");
    const resetB = canReset ? h("button", { class: "dk", onclick: () => { renderPage(true); toast("Exercise restarted. You can try again."); } }, h("span", { html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/></svg>' }), "Reset") : h("span", { class: "dk-spacer" });
    const mid = h("div", { class: "dk-mid" }, pg.a ? h("span", { class: "dk-count" }, `${curP} / ${nAct}`) : h("span", { class: "dk-count" }, pg.summary ? "Unit complete" : b.kind));
    const nextB = h("button", { class: "dk primary", onclick: pg.summary ? () => { location.href = "index.html"; } : next }, label, h("span", { html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>' }));
    dock.append(backB, resetB, mid, nextB);
  }

  function renderPage() {
    const b = U.blocks[curB]; curBlock = b; curAct = null;
    document.body.style.setProperty("--bc", BLOCKS[curB].color);
    document.body.dataset.block = b.id;
    stage.innerHTML = ""; Guard.set(false); stopSpeak(); if (dictEl) dictEl.classList.add("hide");
    const pg = pagesOf(b, curB)[curP];
    dictBtn.disabled = false; dictBtn.title = "Dictionary";
    if (pg.intro) { Timer.set(null); renderIntro(b); }
    else if (pg.summary) { Timer.set(null); renderSummary(); }
    else { curAct = pg.a; renderActivity(b, pg.a); }
    renderDock(pg, pg.a);
    refreshChrome();
    spanishToggles(stage);
    Store.set(`units.${U.id}.last`, { b: curB, p: curP });
  }

  function renderIntro(b) {
    const i = U.blocks.indexOf(b); const bl = BLOCKS[i];
    const list = h("ol", { class: "plan" }, ...b.activities.map((a, k) => {
      const key = Report.key(b, a); const ins = INSTR[key] || {};
      return h("li", { class: (get(key) ? "done " : "") + (a.tier !== "core" ? "opt" : ""), onclick: () => goto(curB, k + 1) },
        h("span", { class: "pl-n" }, get(key) ? "✓" : k + 1), h("span", { class: "pl-t" }, ins.title || a.title), h("span", { class: "chip sm" }, ins.chip || ""), a.tier !== "core" ? h("span", { class: "optlbl" }, "Optional") : null);
    }));
    stage.append(h("section", { class: "hero-block" },
      h("div", { class: "hb-art", html: bl.icon.replace('width="22" height="22"', 'width="96" height="96"').replace('stroke-width="1.9"', 'stroke-width="1.4"') }),
      h("div", { class: "hb-main" },
        h("div", { class: "kicker" }, `Part ${i + 1} of ${U.blocks.length} · ${b.kind}`),
        h("h1", {}, b.title), h("p", { class: "lead" }, b.intro), h("p", { class: "es" }, b.introEs),
        h("h3", { class: "plan-h" }, "In this part"), list,
        dev ? h("div", { class: "devtags" }, `${U.elective}-${U.unit}-${b.id} · ${b.minutes} min · ${b.focus}`) : null)));
  }

  function renderSummary() {
    const g = Report.unitGrade(U, get); const q = get("B07-A01");
    const rows = g.groups.map(x => h("div", { class: "wg" }, h("span", {}, x.label), h("div", { class: "bar" }, h("i", { style: `width:${(x.value || 0) * 100}%` })), h("b", {}, x.value == null ? "–" : Math.round(x.value * 100) + "%")));
    stage.append(h("section", { class: "hero-block done" },
      h("div", { class: "hb-art", html: BLOCKS[6].icon.replace('width="22" height="22"', 'width="96" height="96"') }),
      h("div", { class: "hb-main" }, h("div", { class: "kicker" }, "Unit complete"), h("h1", {}, "Well done!"),
        h("p", { class: "lead" }, "You finished the parts of this unit. Here is where you are now."),
        q ? h("p", {}, h("b", {}, "Unit Checkpoint: "), `${q.score} / ${q.max} · ${(q.score / q.max * 5).toFixed(1)} / 5.0`) : h("p", { class: "muted" }, "Do the Unit Checkpoint to complete your grade."),
        h("div", { class: "card pad", style: "margin-top:14px" }, h("h3", {}, "Your unit"), ...rows,
          h("div", { class: "row", style: "justify-content:space-between;margin-top:10px" }, h("b", {}, g.complete ? "Suggested grade" : "Grade in progress"), h("span", { class: "grade", style: "font-size:30px" }, g.complete ? g.grade.toFixed(1) : "–", h("small", {}, " / 5.0"))),
          h("p", { class: "small muted" }, "Your teacher reviews and confirms your grade."), h("a", { class: "btn", href: "index.html", style: "margin-top:8px" }, "Go to My Path")))));
  }

  function renderActivity(b, a) {
    const key = Report.key(b, a); const ins = INSTR[key] || {};
    const graded = a.mode === "assessment";
    Timer.set(key);
    if (graded) { Guard.set(true, why => { Store.set(`units.${U.id}.flags.focusLoss`, Store.get(`units.${U.id}.flags.focusLoss`, 0) + 1); }); dictBtn.disabled = true; dictBtn.title = "The dictionary is not available in graded activities."; }
    stage.append(h("div", { class: "pagehead" },
      h("span", { class: "chip" }, ins.chip || "Task"), h("h2", {}, ins.title || a.title),
      graded ? h("span", { class: "pill gold" }, a.attempts ? `Graded · ${a.attempts} attempts` : "Graded") : null,
      a.tier !== "core" ? h("span", { class: "pill" }, "Optional") : null),
      instrCard(a, ins));
    if (dev) stage.append(h("div", { class: "devtags" }, Report.code(U, b, a), " · ", a.lo.join(" "), " · ", a.mode, " · ", a.category, " · ", a.tier, " · ", `${a.skill} · ${a.minutes} min`));
    const box = h("section", { class: "act card pad" + (a.type ? " t-" + a.type : "") });
    stage.append(box);
    (R[a.type] || (() => box.append("Unknown activity")))(a, box);
    if (AUTO_DONE.has(a.type) && !get(key)) save(a, { viewed: true });
  }

  /* Instrucción: tipo de tarea → qué hacer (con botón ES) → ejemplo → qué incluir */
  function instrCard(a, ins) {
    if (!ins.en) return h("span");
    const c = h("div", { class: "instr" }, h("p", { class: "instr-en" }, ins.en), ins.es ? h("p", { class: "es" }, ins.es) : null);
    if (ins.limit) c.append(h("div", { class: "limit" }, h("b", {}, "Length: "), ins.limit));
    if (ins.include) c.append(h("div", { class: "include" }, h("b", {}, "Include:"), h("ul", {}, ...ins.include.map(x => h("li", {}, x)))));
    if (ins.example) c.append(h("div", { class: "example" }, h("b", {}, "Example"), h("span", {}, ins.example)));
    return c;
  }

  /* Apoyo en español: oculto por defecto, se muestra solo si el estudiante lo pide */
  const TR_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12.9 15.1l-2.5-2.5.03-.03A17.5 17.5 0 0 0 14.1 6H17V4h-7V2H8v2H1v2h11.2A15.8 15.8 0 0 1 9 11.4 15.6 15.6 0 0 1 6.7 8H4.7a17.6 17.6 0 0 0 2.98 4.6l-5.1 5 1.4 1.4L9 14l3.1 3.1.8-2zM18.5 10h-2L12 22h2l1.1-3h4.8l1.1 3h2l-4.5-12zm-2.6 7l1.6-4.3 1.6 4.3h-3.2z"/></svg>';
  function spanishToggles(root) {
    root.querySelectorAll(".es").forEach(el => {
      if (el.dataset.tr) return; el.dataset.tr = 1; el.classList.add("es-hidden"); el.setAttribute("translate", "no");
      const b = h("button", { class: "es-btn", type: "button", title: "Ver en español", "aria-label": "Ver en español", "aria-expanded": "false", html: TR_ICON + "<span>ES</span>" });
      b.onclick = () => {
        const open = el.classList.toggle("es-hidden") === false;
        b.classList.toggle("on", open); b.setAttribute("aria-expanded", open);
        if (open) Store.set(`units.${U.id}.spanishHelp`, Store.get(`units.${U.id}.spanishHelp`, 0) + 1);
      };
      let target = el.previousElementSibling;
      if (target && target.classList.contains("acthead")) target = target.querySelector("h3");
      if (target && /^(P|H1|H2|H3|B|DIV|SPAN|LI)$/.test(target.tagName)) target.append(b); else el.before(b);
    });
  }

  /* ── utilidades de actividad ── */
  const Btn = (label, onclick, cls = "btn sm") => h("button", { class: cls, style: "margin-top:12px", onclick }, label);
  const Result = (score, max, msg) => h("div", { class: "result" }, h("span", { class: "pill " + (score === max ? "ok" : "gold") }, `${score} / ${max}`), msg || (score === max ? "Perfect!" : "Check the answers marked in green. You can try again."));
  const ICO = { ok: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', no: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' };
  const note = (txt, cls = "tip") => h("div", { class: "fbnote " + cls, html: txt });
  function emailView() {
    const p = P.maya;
    return h("div", { class: "mail" },
      h("div", { class: "mh" }, h("div", { class: "avatar", style: `background:${p.color}` }, p.initials),
        h("div", {}, h("div", { class: "small muted" }, h("b", {}, "From: "), "Maya Chen   ", h("b", {}, "To: "), "You"), h("div", { class: "subj" }, "Subject: Welcome to Solara Logistics!"))),
      h("div", { class: "mb" }, ...[
        "Hi!", "Welcome to Solara Logistics. We are happy to have you on our team. You are in the <b>Operations</b> department.",
        "Here is your new team:<br>• <b>Sam Ortiz</b> is the operations coordinator.<br>• <b>Daniel Brooks</b> is a marketing analyst.<br>• <b>Lucía Pérez</b> is a sales representative.<br>• <b>Ana Walker</b> is an accountant. She is in Finance.",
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
        h("span", { class: "small muted" }, "You see the feedback when you finish. " + (opts.note || ""))));
      if (used >= max) { wrap.append(h("p", { class: "muted" }, "You used all your attempts. Review your feedback below."), review(rec.attempts[used - 1])); return; }
      const items = getItems(rec);
      const ans = {};
      const form = h("div", {});
      items.forEach((it, n) => {
        const opts2 = h("div", { class: "opts" });
        it.options.forEach((o, j) => opts2.append(h("button", { class: "opt", onclick: (e) => { ans[it.id] = j; [...opts2.children].forEach(x => x.classList.remove("sel")); e.currentTarget.classList.add("sel"); } }, o)));
        form.append(h("div", { class: "q" }, h("div", { class: "qt" }, `${n + 1}. ${it.q}`), opts2));
      });
      const warn = h("div", {});
      const submit = () => {
        const res = items.map(it => ({ id: it.id, lo: it.lo || a.lo[0], cat: it.cat, ok: ans[it.id] === it.a, chosen: ans[it.id] }));
        const score = res.filter(r => r.ok).length;
        const attempts = (rec.attempts || []).concat([{ score, max: items.length, items: res, ids: items.map(i => i.id), at: Date.now() }]);
        const best = attempts.reduce((m, x) => Math.max(m, x.score), 0);
        save(a, { attempts, score: best, max: items.length });
        draw();
        if (attempts.length < max) wrap.append(review(attempts[attempts.length - 1]));
      };
      const go = h("button", { class: "btn", style: "margin-top:12px", onclick: () => {
        const missing = items.filter(it => ans[it.id] == null).length;
        if (missing) { warn.innerHTML = ""; warn.append(h("div", { class: "fbnote tip" }, `${missing} question(s) without an answer. `, h("button", { class: "btn sm ghost", onclick: submit }, "Submit anyway"))); return; }
        submit();
      } }, "Submit answers");
      wrap.append(form, warn, go);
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

  /* Grabadora: solo graba y se escucha (el reconocimiento de voz se deja para la versión completa) */
  function Recorder({ seconds = 45, compact = false, onDone }) {
    const timer = h("div", { class: "timer" + (compact ? " sm" : "") }, fmtS(seconds));
    const rec = h("button", { class: "recbtn" + (compact ? " sm" : ""), title: "Record", "aria-label": "Record" }, "");
    const status = h("div", { class: "muted small" }, "Press the red button and speak.");
    const audio = h("audio", { controls: true, class: "hide", style: "width:100%;max-width:340px" });
    const el = h("div", { class: "rec" + (compact ? " compact" : "") }, h("div", { class: "row" }, rec, timer), status, audio);
    let media, chunks = [], t0, iv, on = false, secsRec = 0;
    function fmtS(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
    async function start() {
      chunks = []; audio.classList.add("hide");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        media = new MediaRecorder(stream); media.ondataavailable = e => chunks.push(e.data);
        media.onstop = () => { stream.getTracks().forEach(t => t.stop()); audio.src = URL.createObjectURL(new Blob(chunks, { type: media.mimeType })); audio.classList.remove("hide"); status.textContent = `Recorded ${secsRec} s. Press play to listen to yourself.`; onDone && onDone(secsRec); };
        media.start();
      } catch (e) { status.textContent = "The microphone is not available. Check that your browser has permission to use it."; return; }
      on = true; t0 = Date.now(); rec.classList.add("on"); rec.textContent = "■"; status.textContent = "Recording… press ■ to stop.";
      iv = setInterval(() => { const left = Math.max(0, seconds - Math.floor((Date.now() - t0) / 1000)); timer.textContent = fmtS(left); if (!left) stop(); }, 250);
    }
    function stop() {
      if (!on) return; on = false; clearInterval(iv); rec.classList.remove("on"); rec.textContent = "";
      secsRec = Math.max(1, Math.round((Date.now() - t0) / 1000));
      try { media && media.state !== "inactive" && media.stop(); } catch (e) {}
    }
    rec.onclick = () => on ? stop() : start();
    return el;
  }


  /* Video real (MP4) con subtítulos en inglés o español: el estudiante elige cuál ver */
  function realVideo(a, box) {
    const vid = h("video", { class: "kvid", controls: true, playsinline: true, preload: "metadata", poster: a.poster || "", controlsList: "nodownload noplaybackrate", disablePictureInPicture: true, oncontextmenu: e => e.preventDefault() });
    vid.src = a.src;
    a.subs.forEach(([code, label, src]) => vid.append(h("track", { kind: "subtitles", srclang: code, label, src })));
    const pick = Store.get(`units.${U.id}.subs`, "en");
    const opts = [["en", "English"], ["es", "Español"], ["off", "No subtitles"]];
    const apply = v => {
      [...vid.textTracks].forEach(t => { t.mode = t.language === v ? "showing" : "disabled"; });
      row.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
      Store.set(`units.${U.id}.subs`, v);
    };
    const row = h("div", { class: "subpick", role: "group", "aria-label": "Subtitles" }, h("b", {}, "Subtitles:"),
      ...opts.map(([v, l]) => h("button", { class: "chipbtn", "data-v": v, type: "button", onclick: () => apply(v) }, l)));
    const trBox = h("div", { class: "transcript hide", style: "margin-top:10px" }, ...a.transcript.map(([w, t]) => h("div", { html: `<b>${esc(w)}:</b> ${esc(t)}` })));
    const trB = h("button", { class: "btn sm ghost", type: "button", style: "margin-top:10px", onclick: () => { trBox.classList.toggle("hide"); save(a, { transcript: true }); } }, "Show transcript");
    let marked = false;
    const mark = () => { if (!marked) { marked = true; save(a, { watched: true }); } };
    vid.addEventListener("timeupdate", () => { if (vid.duration && vid.currentTime / vid.duration > 0.9) mark(); });
    vid.addEventListener("ended", mark);
    box.append(h("div", { class: "kwrap" }, vid), row, trB, trBox);
    vid.addEventListener("loadedmetadata", () => apply(pick), { once: true });
    setTimeout(() => apply(pick), 300);
  }

  /* ── componentes ── */
  const KWICON = {
    manager: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/><path d="M12 1.5l.9 1.9 2 .2-1.5 1.4.4 2L12 6l-1.8 1 .4-2-1.5-1.4 2-.2z" transform="translate(0 -1) scale(.9) translate(1.3 0)"/>',
    accountant: '<rect x="5" y="3" width="14" height="18" rx="2"/><rect x="8" y="6" width="8" height="3"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17h.01M12 17h.01M15.5 17h.01"/>',
    sales: '<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8" r="1.2"/>',
    operations: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    marketing: '<path d="M4 10v4h3l8 4V6L7 10z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>',
    finance: '<path d="M4 20V10M10 20V5M16 20v-7M21 20H3"/>'
  };
  const R = {
    activation(a, box) {
      const k = Report.key(curBlock, a); const prev = (get(k) || {}).selected || [];
      const sel = new Set(prev.map(t => a.items.indexOf(t)).filter(i => i >= 0));
      const cnt = h("p", { class: "small muted", style: "margin-top:10px" });
      const upd = () => { cnt.textContent = `You understand ${sel.size} of ${a.items.length} expressions. This does not count for your grade. It helps you and your teacher see where you start.`; save(a, { selected: [...sel].map(i => a.items[i]) }); };
      const wrap = h("div", { class: "wrapflex big" }, ...a.items.map((t, i) => { const b = h("button", { class: "opt big" + (sel.has(i) ? " sel" : ""), onclick: () => { sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle("sel"); upd(); } }, t); return b; }));
      box.append(wrap, cnt);
      cnt.textContent = `You understand ${sel.size} of ${a.items.length} expressions. This does not count for your grade.`;
    },

    video(a, box) {
      if (a.src) return realVideo(a, box);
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
      track.onclick = e => { const r = track.getBoundingClientRect(); const t = (e.clientX - r.left) / r.width * total; let k = 0; while (k < a.scenes.length - 1 && startAt(k + 1) <= t) k++; i = k; pause(); run(); };
      speed.onclick = () => { rate = rate === 1 ? 0.8 : 1; speed.textContent = rate + "×"; };
      cc.onclick = () => { ccOn = !ccOn; cc.classList.toggle("on", ccOn); subs.classList.toggle("hide", !ccOn || !subs.innerHTML); };
      trB.onclick = () => { trBox.classList.toggle("hide"); trB.classList.toggle("on"); save(a, { transcript: true }); };
      fs.onclick = () => { if (document.fullscreenElement && document.fullscreenElement === v) document.exitFullscreen(); else v.requestFullscreen && v.requestFullscreen(); };
    },

    mcq(a, box) {
      let target = box;
      if (a.showEmail) { const left = h("div", { class: "split-l" }, emailView()); target = h("div", { class: "split-r" }); box.append(h("div", { class: "split" }, left, target)); }
      if (a.mode === "assessment") return assessment(a, target, () => a.items);
      learningItems(a, target, a.items);
    },

    directory(a, box) {
      const sels = [];
      const t = h("table", { class: "tt" }, h("thead", {}, h("tr", {}, h("th", {}, "Name"), h("th", {}, "Job"), h("th", {}, "Department"))));
      const tb = h("tbody"); t.append(tb);
      a.rows.forEach(r => {
        const j = h("select", { class: "sel" }, h("option", { value: "" }, "Choose…"), ...a.jobs.map(o => h("option", { value: o }, o)));
        const d = h("select", { class: "sel" }, h("option", { value: "" }, "Choose…"), ...a.depts.map(o => h("option", { value: o }, o)));
        sels.push([j, r.job], [d, r.dept]); tb.append(h("tr", {}, h("td", {}, h("b", {}, r.name)), h("td", {}, j), h("td", {}, d)));
      });
      const left = h("div", { class: "split-l" }, emailView());
      const right = h("div", { class: "split-r" }, h("div", { class: "doc" }, h("div", { class: "dh" }, h("b", {}, "Team directory · Operations")), h("div", { style: "padding:10px;overflow-x:auto" }, t)),
        Btn("Check", () => { let r = 0; sels.forEach(([s, ans]) => { const ok = s.value === ans; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++; }); box.querySelector(".result")?.remove(); right.append(Result(r, sels.length)); save(a, { score: r, max: sels.length }); }));
      box.append(h("div", { class: "split" }, left, right));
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

    keywords(a, box) {
      box.append(h("div", { class: "kwgrid" }, ...a.words.map(k => h("article", { class: "kw" },
        h("div", { class: "kw-ic", html: `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${KWICON[k.icon] || ""}</svg>` }),
        h("div", { class: "kw-body" },
          h("div", { class: "kw-w" }, h("h3", {}, k.w), h("button", { class: "say-sm", title: "Listen", "aria-label": "Listen to " + k.w, onclick: () => speak(`${k.w}. ${k.ex}`) })),
          h("p", { class: "kw-def" }, k.def), h("p", { class: "kw-ex" }, "“" + k.ex + "”"), h("p", { class: "es" }, k.es))))),
        h("p", { class: "small muted", style: "margin-top:10px" }, "This is a Learning activity: no grade and no limit. Listen as many times as you want."));
    },

    vocab(a, box) {
      const grid = h("div", { class: "cards" });
      a.productive.forEach(([en, es, def, ex]) => {
        const c = h("div", { class: "fc tall", onclick: () => c.classList.toggle("flip") },
          h("div", { class: "in" }, h("div", { class: "f" }, h("div", {}, h("div", {}, en), h("div", { class: "small muted", style: "font-weight:500;margin-top:6px" }, def))),
            h("div", { class: "b" }, h("div", {}, h("div", {}, es), h("div", { style: "font-weight:500;font-style:italic;margin-top:6px" }, ex)))),
          h("button", { class: "say", title: "Listen", onclick: (e) => { e.stopPropagation(); speak(`${en.replace(/\(.*\)/, "")}. ${ex}`); } }, ""));
        grid.append(c);
      });
      box.append(grid, h("p", { class: "small muted", style: "margin-top:8px" }, "Tap a card to see the translation and an example. Tap the speaker to listen."));
    },

    match(a, box) {
      const sels = a.items.map(it => {
        const s = h("select", { class: "sel", style: "max-width:100%" }, h("option", { value: "" }, "Choose…"), ...shuffle(a.options).map(o => h("option", { value: o }, o)));
        box.append(h("div", { class: "q matchrow" }, h("b", {}, it.q), s)); return s;
      });
      box.append(Btn("Check", () => { let r = 0; sels.forEach((s, i) => { const ok = s.value === a.items[i].a; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++; }); box.querySelector(".result")?.remove(); box.append(Result(r, sels.length)); save(a, { score: r, max: sels.length }); }));
    },

    typein(a, box) {
      const ins = a.items.map(it => {
        const [pre, post] = it.s.split("___");
        const inp = h("input", { class: "tin", placeholder: it.hint, autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
        const q = h("div", { class: "q" }, pre, inp, post); q._inp = inp; box.append(q); return q;
      });
      box.append(Btn("Check", () => {
        let r = 0; ins.forEach((q, i) => {
          const raw = q._inp.value.trim(); const v = raw.toLowerCase().replace(/[.]$/, ""); const ok = a.items[i].a.includes(v);
          q._inp.classList.toggle("right", ok); q._inp.classList.toggle("wrong", !ok); q.querySelector(".why")?.remove();
          if (!ok) { const near = v ? Evaluator.closest(v, a.items[i].a) : null; q.append(h("div", { class: "why" }, near ? `Almost! Check the spelling: ${a.items[i].a[0]}.` : "Answer: " + a.items[i].a[0])); }
          if (ok) r++;
        });
        box.querySelector(".result")?.remove(); box.append(Result(r, ins.length)); save(a, { score: r, max: ins.length });
      }));
    },

    grammar(a, box) {
      const k = Report.key(curBlock, a); const ticks = Object.assign({}, (get(k) || {}).ticks || {});
      box.append(h("div", { html: a.html }));
      if (a.checklist) box.append(h("div", { class: "learned" }, h("h4", {}, "What you learned"), h("p", { class: "small muted" }, "Tick what you understand. This is optional: you can continue without ticking."),
        ...a.checklist.map((t, i) => h("label", { class: "tick" }, h("input", { type: "checkbox", checked: !!ticks[i], onchange: (e) => { ticks[i] = e.target.checked; save(a, { ticks }); } }), h("span", {}, t)))));
    },

    builder(a, box) {
      let pi = 3, ci = 0, form = "+", tries = new Set();
      const k = Report.key(curBlock, a);
      const lower = s => s === "I" ? s : s.charAt(0).toLowerCase() + s.slice(1);
      const LABEL = { job: "noun · job", place: "noun · place", origin: "place of origin", state: "description" };
      const pronRow = h("div", { class: "chips-row" }), compRow = h("div", { class: "chips-row" }), formRow = h("div", { class: "form-row" });
      const out = h("div", { class: "bld-out" }), all = h("div", { class: "bld-all" }), why = h("div", { class: "small muted", style: "margin-top:8px" });
      const FORMS = [["+", "Affirmative", "f-pos"], ["-", "Negative", "f-neg"], ["?", "Question", "f-q"]];
      const tok = (txt, cls, lbl) => h("span", { class: "tk " + cls }, txt, h("small", {}, lbl));
      function sentence(f, pr, comp) {
        const [S, be, con, neg] = a.pronouns[pr]; const c = a.complements[comp];
        if (f === "+") return { toks: [tok(S, "pron", "pronoun"), tok(be, "verb", "verb to be"), tok(c.t, "cmp", LABEL[c.k])], end: ".", short: `${con} ${c.t}.`, rule: "pronoun + verb + complement" };
        if (f === "-") return { toks: [tok(S, "pron", "pronoun"), tok(be, "verb", "verb to be"), tok("not", "not", "negative"), tok(c.t, "cmp", LABEL[c.k])], end: ".", short: `${neg} ${c.t}.`, rule: "pronoun + verb + not + complement" };
        return { toks: [tok(be.charAt(0).toUpperCase() + be.slice(1), "verb", "verb to be"), tok(S === "I" ? "I" : S.toLowerCase(), "pron", "pronoun"), tok(c.t, "cmp", LABEL[c.k])], end: "?", short: `Yes, ${S === "I" ? "I am" : lower(S) + " " + be}. / No, ${lower(neg)}.`, rule: "verb + pronoun + complement" };
      }
      function draw() {
        pronRow.innerHTML = ""; compRow.innerHTML = ""; formRow.innerHTML = "";
        a.pronouns.forEach((p, i) => pronRow.append(h("button", { class: "chipbtn" + (i === pi ? " on" : ""), onclick: () => { pi = i; tries.add(`${pi}${ci}${form}`); draw(); } }, p[0])));
        a.complements.forEach((c, i) => compRow.append(h("button", { class: "chipbtn" + (i === ci ? " on" : ""), onclick: () => { ci = i; tries.add(`${pi}${ci}${form}`); draw(); } }, c.t)));
        FORMS.forEach(([f, n, cls]) => formRow.append(h("button", { class: "formbtn " + cls + (f === form ? " on" : ""), onclick: () => { form = f; tries.add(`${pi}${ci}${form}`); draw(); } }, h("span", { class: "mk" }, f === "-" ? "−" : f), n)));
        const s = sentence(form, pi, ci); const cls = FORMS.find(x => x[0] === form)[2];
        out.className = "bld-out " + cls; out.innerHTML = "";
        out.append(h("div", { class: "bld-toks" }, ...s.toks, h("span", { class: "end" }, s.end)), h("div", { class: "bld-short" }, h("b", {}, "Short form: "), s.short));
        all.innerHTML = "";
        FORMS.forEach(([f, n, c2]) => { const x = sentence(f, pi, ci); all.append(h("div", { class: "form " + c2 }, h("span", { class: "mk" }, f === "-" ? "−" : f), h("div", {}, h("b", {}, n), h("div", { class: "fm" }, x.rule), h("div", { class: "sent" }, x.toks.map(t => t.firstChild.textContent).join(" ") + x.end, h("span", { class: "muted" }, "  →  " + x.short))))); });
        why.textContent = "Look at the three forms: the verb to be changes its position or adds not.";
        if (tries.size >= 4 && !get(k)) save(a, { tries: tries.size });
      }
      box.append(h("div", { class: "bld" },
        h("div", { class: "bld-step" }, h("b", {}, "1 · Pronoun"), pronRow), h("div", { class: "bld-step" }, h("b", {}, "2 · Complement"), compRow), h("div", { class: "bld-step" }, h("b", {}, "3 · Form"), formRow),
        out, h("h4", { style: "margin:16px 0 6px" }, "The three forms together"), all, why, h("p", { class: "small muted" }, "Try at least four different combinations.")));
      draw();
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
      const ins = a.items.map(it => { const inp = h("input", { class: "tin wide", placeholder: "Write the negative sentence", autocomplete: "off", spellcheck: "false" }); const q = h("div", { class: "q" }, h("div", { class: "qt" }, it.s), inp); q._i = inp; box.append(q); return q; });
      box.append(Btn("Check", () => {
        let r = 0; ins.forEach((q, i) => {
          const raw = q._i.value.trim(); const v = raw.toLowerCase().replace(/[.!]$/, "").replace(/’/g, "'"); const ok = a.items[i].a.includes(v);
          q._i.classList.toggle("right", ok); q._i.classList.toggle("wrong", !ok); q.querySelectorAll(".why,.fbnote").forEach(x => x.remove());
          if (!ok) { const near = v ? Evaluator.closest(v.replace(/\s+/g, " "), a.items[i].a) : null; q.append(h("div", { class: "why" }, (near ? "Almost! " : "") + "Possible answer: " + cap1(a.items[i].a[1] || a.items[i].a[0]) + ".")); }
          if (ok) { r++; const hints = Evaluator.mechanics(raw); if (hints.length) q.append(note("<b>Correct! Now check how you write it:</b><br>" + hints.join("<br>"))); }
          const sp = Evaluator.spellCheck(raw); if (sp.length) q.append(note("<b>Spelling:</b> " + sp.map(s => `${esc(s.word)} → <b>${esc(s.suggestion)}</b>`).join(", ")));
        });
        box.querySelector(".result")?.remove(); box.append(Result(r, ins.length)); save(a, { score: r, max: ins.length });
      }));
      function cap1(x) { return x.replace(/^./, c => c.toUpperCase()).replace(/\bsales\b/, "Sales").replace(/\btoronto\b/, "Toronto"); }
    },

    functional(a, box) {
      box.append(h("div", { class: "gr-grid" }, ...a.groups.map(([g, list]) => h("div", { class: "gr-card" }, h("h4", {}, g), ...list.map(t => h("div", { class: "row", style: "gap:6px;margin:4px 0" }, h("button", { class: "say-sm", title: "Listen", onclick: () => speak(t) }, ""), t))))),
        h("p", { class: "note small", style: "margin-top:10px", html: a.note }),
        h("h4", { style: "margin-top:14px" }, "Model dialogue"),
        h("div", { class: "cr" }, ...a.dialogue.map(([w, t]) => h("div", { class: "m" + (w === "newemp" ? " me" : ""), style: "margin:6px 0" }, h("div", { class: "avatar sm", style: `background:${w === "newemp" ? "var(--bc)" : P[w].color}` }, w === "newemp" ? "AL" : P[w].initials), h("div", {}, h("div", { class: "n" }, w === "newemp" ? "Alex" : "Sam"), h("div", { class: "bub" }, t))))),
        h("div", { class: "row" }, Btn("▶ Listen to the dialogue", async () => { for (const [w, t] of a.dialogue) await speak(t, P[w]); }, "btn sm ghost")));
    },

    pronunciation(a, box) {
      let n = 0;
      box.append(h("h4", {}, "Contractions"), h("div", { class: "wrapflex" }, ...a.contractions.map(([w, ipa]) => h("button", { class: "opt spk", onclick: () => speak(w) }, `${w} `, h("span", { class: "muted" }, ipa)))),
        h("p", { class: "small muted" }, "Approximate American English models; other accents are also correct."),
        h("h4", { style: "margin-top:12px" }, "Word stress"), h("div", { class: "wrapflex" }, ...a.stress.map(([s, w]) => h("button", { class: "opt spk", onclick: () => speak(w) }, h("span", { html: s.replace(/([A-Z]{2,})/g, "<b>$1</b>") })))),
        h("h4", { style: "margin-top:12px" }, "Listen, record and compare"));
      a.repeat.forEach(t => {
        const row = h("div", { class: "vn" }, h("button", { class: "play", title: "Listen", onclick: () => speak(t) }, "▶"), h("div", { style: "flex:1" }, h("b", {}, t)));
        row.append(Recorder({ seconds: 6, compact: true, onDone: () => { if (++n >= 2) save(a, { recorded: n }); } }));
        box.append(row);
      });
      box.append(h("p", { class: "small muted" }, "No grade. What matters is that people understand you, not a native accent. In the full version, the system also checks your pronunciation."));
    },

    /* Team chat: el estudiante "escribe" eligiendo la respuesta; el texto aparece en la barra y se envía como mensaje */
    chatreply(a, box) {
      let answered = 0, right = 0;
      const me = C.studentName;
      a.items.forEach(it => {
        const p = P[it.who];
        const msgs = h("div", { class: "cw-msgs" }, h("div", { class: "m" }, h("div", { class: "avatar sm", style: `background:${p.color}` }, p.initials), h("div", {}, h("div", { class: "n" }, p.name), h("div", { class: "bub" }, it.msg))));
        const input = h("div", { class: "cw-input" }, h("span", { class: "ph" }, "Type your reply…"));
        const send = h("span", { class: "cw-send", html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 20l18-8L3 4v6l11 2-11 2z"/></svg>' });
        const opts = h("div", { class: "opts cw-opts" });
        const win = h("div", { class: "chatwin" }, h("div", { class: "cw-head" }, h("b", {}, "# general"), h("span", { class: "muted small" }, " · Solara Logistics")), msgs, h("div", { class: "cw-comp" }, input, send), h("div", { class: "cw-pick" }, h("span", { class: "small muted" }, "Choose your reply:"), opts));
        it.options.forEach((o, k) => opts.append(h("button", { class: "opt", onclick: async (e) => {
          if (win.dataset.done) return; win.dataset.done = 1;
          const ok = k === it.a; answered++; if (ok) right++;
          const btn = e.currentTarget; btn.classList.add("picked");
          input.innerHTML = ""; const txt = h("span", { class: "typed" }); input.append(txt);
          for (const ch of o) { txt.textContent += ch; await new Promise(r => setTimeout(r, 14)); }
          await new Promise(r => setTimeout(r, 250));
          input.innerHTML = ""; input.append(h("span", { class: "ph" }, "Type your reply…"));
          msgs.append(h("div", { class: "m me " + (ok ? "okm" : "badm") }, h("div", { class: "avatar sm", style: "background:var(--bc)" }, initials(me)), h("div", {}, h("div", { class: "n" }, "You"), h("div", { class: "bub" }, o, h("span", { class: "mark", html: ok ? ICO.ok : ICO.no })))));
          [...opts.children].forEach((x, j) => { x.disabled = true; if (j === it.a) x.classList.add("right"); else if (x === btn) x.classList.add("wrong"); });
          if (!ok) msgs.append(h("div", { class: "fbnote tip" }, "A better reply here: ", h("b", {}, it.options[it.a])));
          if (answered === a.items.length) { box.append(Result(right, a.items.length)); save(a, { score: right, max: a.items.length }); }
        } }, o)));
        box.append(win);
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
      box.append(h("div", { class: "doc" }, h("div", { class: "dh" }, h("b", {}, "Employee directory · draft"), h("span", { class: "muted", style: "margin-left:auto" }, "Shared by Maya Chen")), db));
    },

    /* Build a conversation: burbujas vacías numeradas + bloques de mensaje que se arrastran (o se tocan) a su lugar */
    orderlines(a, box) {
      const n = a.lines.length; const slots = Array(n).fill(null);
      let order = shuffle(a.lines.map((l, i) => i));
      const nameOf = s => s;
      const colorOf = s => s === "Sam" ? P.sam.color : "var(--bc)";
      const iniOf = s => s === "Sam" ? "SO" : initials(C.studentName);
      const chat = h("div", { class: "chatwin conv" }, h("div", { class: "cw-head" }, h("b", {}, "# coffee-break"), h("span", { class: "muted small" }, " · Sam and you")));
      const list = h("div", { class: "cw-msgs conv-list" }); chat.append(list);
      const tray = h("div", { class: "tray" });
      const res = h("div", {});
      let checked = false;
      function bubbleEl(k) {
        const [who] = a.lines[k]; const me = who !== "Sam"; const idx = slots[k];
        const el = h("div", { class: "slot-row m" + (me ? " me" : "") }, h("div", { class: "avatar sm", style: `background:${colorOf(who)}` }, iniOf(who)),
          h("div", { class: "slot-bub" + (idx != null ? " filled" : ""), "data-slot": k }, h("div", { class: "n" }, me ? "You" : nameOf(who)), idx != null ? h("div", { class: "bub chosen" }, a.lines[idx][1]) : h("div", { class: "bub ghost" }, `Message ${k + 1}`)));
        const sb = el.querySelector(".slot-bub");
        sb.addEventListener("dragover", e => { e.preventDefault(); sb.classList.add("over"); }); sb.addEventListener("dragleave", () => sb.classList.remove("over"));
        sb.addEventListener("drop", e => { e.preventDefault(); sb.classList.remove("over"); const i = +e.dataTransfer.getData("text/plain"); if (isNaN(i)) return; place(i, k); });
        if (idx != null) sb.addEventListener("click", () => { slots[k] = null; checked = false; res.innerHTML = ""; draw(); });
        return el;
      }
      function place(i, k) {
        const from = slots.indexOf(i); if (from >= 0) slots[from] = null;
        if (slots[k] != null) { /* el mensaje que estaba ahí vuelve a la bandeja */ }
        slots[k] = i; checked = false; res.innerHTML = ""; draw();
      }
      function draw() {
        list.innerHTML = ""; for (let k = 0; k < n; k++) list.append(bubbleEl(k));
        tray.innerHTML = ""; order.filter(i => !slots.includes(i)).forEach(i => {
          const c = h("div", { class: "block", draggable: "true", tabindex: "0", role: "button", onclick: () => { const k = slots.indexOf(null); if (k >= 0) place(i, k); } }, h("span", { class: "grip", html: "⋮⋮" }), a.lines[i][1]);
          c.addEventListener("dragstart", e => { e.dataTransfer.setData("text/plain", String(i)); c.classList.add("drag"); }); c.addEventListener("dragend", () => c.classList.remove("drag"));
          c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.click(); } });
          tray.append(c);
        });
        if (!tray.children.length) tray.append(h("div", { class: "muted small" }, "All messages are placed. Press Check."));
        checkBtn.disabled = slots.includes(null);
      }
      const checkBtn = Btn("Check", () => {
        const ok = slots.map((i, k) => i === k); const r = ok.filter(Boolean).length; checked = true;
        [...list.querySelectorAll(".slot-bub")].forEach((el, k) => { el.classList.toggle("right", ok[k]); el.classList.toggle("wrong", !ok[k]); });
        res.innerHTML = ""; res.append(Result(r, n, r === n ? "Perfect order! Press the button to watch the scene." : "Some messages are in the wrong place. Tap them to take them out and try again."));
        if (r < n) { const k = ok.indexOf(false); if (a.why && a.why[k]) res.append(h("div", { class: "fbnote tip" }, h("b", {}, `Message ${k + 1}: `), a.why[k])); }
        save(a, { score: r, max: n });
        if (r === n) res.append(Btn("▶ Play the scene", async () => { const bubs = [...list.querySelectorAll(".slot-row")]; for (let k = 0; k < n; k++) { bubs.forEach(b => b.classList.remove("speaking")); bubs[k].classList.add("speaking"); await speak(a.lines[k][1], a.lines[k][0] === "Sam" ? P.sam : P.newemp); } bubs.forEach(b => b.classList.remove("speaking")); }, "btn sm ghost"));
      });
      box.append(chat, h("div", { class: "tray-h small muted" }, "Messages — drag them to the chat, or tap to place:"), tray, checkBtn, res);
      draw();
    },

    introduce(a, box) {
      const k = Report.key(curBlock, a);
      const card = c => h("div", { class: "idcard" }, h("div", { class: "avatar", style: `background:${P[c.who].color}` }, P[c.who].initials), h("div", {}, h("b", {}, c.name), h("div", { class: "small" }, `Job: ${c.job}`), h("div", { class: "small" }, `Department: ${c.dept}`), c.from ? h("div", { class: "small" }, `From: ${c.from}`) : null));
      const ins = a.frames.map((f, idx) => { const i = h("input", { class: "tin", autocomplete: "off", spellcheck: "false" }); return [f, i, idx]; });
      const res = h("div", {});
      box.append(h("h4", {}, "1 · Write"), card(a.card), h("div", { class: "frames" }, ...ins.map(([f, i]) => h("div", { class: "q" }, f.pre + " ", i, f.post))),
        Btn("Check", () => {
          let r = 0; const hints = [];
          ins.forEach(([f, i, idx]) => { const raw = i.value.trim(); const v = raw.toLowerCase().replace(/[.]$/, ""); const ok = f.a.includes(v); i.classList.toggle("right", ok); i.classList.toggle("wrong", !ok); if (ok) { r++; if ((idx === 0 || idx === 2) && raw === raw.toLowerCase() && /[a-z]/.test(raw)) hints.push("Names of people and places start with a capital letter."); } });
          res.innerHTML = ""; res.append(Result(r, ins.length, "Model: " + a.model)); if (hints.length) res.append(note("<b>Correct! Now check how you write it:</b><br>" + [...new Set(hints)].join("<br>")));
          const prev = get(k) || {}; save(a, { written: r / ins.length, oral: prev.oral });
        }), res,
        h("h4", { style: "margin-top:18px" }, "2 · Say it"), h("p", { class: "small" }, "Now introduce Ana to a coworker. Say it out loud, record it and listen to yourself."), card(a.oral.card));
      const self = h("div", { class: "wrapflex", style: "margin-top:8px" }); const st = {};
      a.oral.checks.forEach(c => { const p = h("button", { class: "pill selfck", onclick: () => { st[c.id] = !st[c.id]; p.classList.toggle("ok", !!st[c.id]); p.textContent = (st[c.id] ? "✓ " : "○ ") + c.label; const prev = get(k) || {}; save(a, { oral: Object.values(st).filter(Boolean).length / a.oral.checks.length, oralSelf: true, written: prev.written }); } }, "○ " + c.label); self.append(p); });
      box.append(Recorder({ seconds: a.oral.seconds, onDone: () => { const prev = get(k) || {}; save(a, { recorded: true, written: prev.written, oral: prev.oral }); } }),
        h("p", { class: "small muted" }, "Listen to your recording. Tick what you said:"), self,
        h("p", { class: "small", style: "margin-top:8px" }, h("b", {}, "Model: "), "This is Ana Walker. She's an accountant. She's in Finance."));
    },

    simulation(a, box) {
      const p = P[a.who]; const k = Report.key(curBlock, a);
      let history, demo, ended, sending, hintsUsed;
      const msgs = h("div", { class: "msgs" }); const typing = h("div", { class: "typing" });
      const ta = h("textarea", { placeholder: "Write your message in English… (Enter to send)", rows: 2, spellcheck: "false", autocomplete: "off" });
      const send = h("button", { class: "btn" }, "Send");
      const hintBox = h("div", { class: "chips hide" }, ...a.hints.map(t => h("button", { class: "chip", onclick: () => { hintsUsed++; ta.value = (ta.value ? ta.value + " " : "") + t.replace(" …", " "); ta.focus(); } }, t)));
      const hintBtn = h("button", { class: "chip", style: "margin:0 12px 12px", onclick: () => { hintBox.classList.toggle("hide"); hintBtn.textContent = hintBox.classList.contains("hide") ? "Show hints (optional)" : "Hide hints"; } }, "Show hints (optional)");
      const missionBox = h("div", {}); const counter = h("div", { class: "counter muted" });
      const fbBtn = h("button", { class: "btn gold", style: "width:100%;margin-top:14px" }, "Finish & get feedback");
      const restart = dev ? h("button", { class: "btn ghost sm", style: "width:100%;margin-top:8px" }, "↺ Start again (dev)") : null;
      const fbWrap = h("div", {});
      const c = a.card;
      const cardEl = h("div", { class: "idcard", style: "margin-top:14px;background:#fff" }, h("div", { class: "avatar", style: `background:${P[c.who].color}` }, P[c.who].initials), h("div", {}, h("div", { class: "small muted" }, c.title), h("b", {}, c.name), h("div", { class: "small" }, c.job), h("div", { class: "small" }, `Department: ${c.dept}`), h("div", { class: "small" }, `From: ${c.from}`)));
      const sideEl = h("div", { class: "ws-side" }, h("div", { class: "wsn" }, "" + a.workspace.name),
        h("div", { class: "sec" }, "Channels"), ...a.workspace.channels.map(x => h("div", { class: "it" }, x)),
        h("div", { class: "sec" }, "Direct messages"), ...a.workspace.dms.map(x => h("div", { class: "it" + (x === a.who ? " on" : "") }, h("span", { class: "dot" }), P[x].name)));
      const chat = h("div", { class: "ws-chat" },
        h("div", { class: "ws-ch" }, h("div", { class: "avatar", style: `background:${p.color}` }, p.initials), h("div", {}, h("b", {}, p.name), h("div", { class: "small muted" }, `${p.role} · Coworker · online`))),
        msgs, typing, h("div", { class: "comp" }, ta, send), hintBtn, hintBox);
      const mission = h("div", { class: "ws-mission" }, h("h4", {}, "Mission"), missionBox, cardEl, counter, fbBtn, restart,
        h("p", { class: "engine", style: "margin-top:12px" }, AI.enabled ? "Sam is an AI character (Claude)." : "Demo mode: scripted character. In AI mode Sam answers freely."));
      box.append(h("div", { class: "ws" }, sideEl, chat, mission), fbWrap,
        h("p", { class: "small muted", style: "margin-top:8px" }, "This chat is evidence of written interaction, not of speaking. If you use hints, your result is recorded as “with support”."));
      function bubble(role, text, extra) {
        const mine = role === "me";
        const row = h("div", { class: "m" + (mine ? " me" : "") }, h("div", { class: "avatar sm", style: `background:${mine ? "var(--bc)" : p.color}` }, mine ? initials(C.studentName) : p.initials), h("div", {}, h("div", { class: "n" }, mine ? "You" : "Sam"), h("div", { class: "bub" }, text), extra || null));
        msgs.append(row); msgs.scrollTop = msgs.scrollHeight; return row;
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
      /* Ayuda de escritura bajo cada mensaje: ortografía y gramática por reglas, sin IA */
      function writingTip(t) {
        const sp = Evaluator.spellCheck(t, ["Solara", "Sam", "Maya", "Daniel", "Lucía"]); const gr = Evaluator.grammarCheck(t).slice(0, 1);
        const parts = [];
        if (sp.length) parts.push("Spelling: " + sp.map(s => `<s>${esc(s.word)}</s> → <b>${esc(s.suggestion)}</b>`).join(", "));
        if (gr.length) parts.push(`Try: <b>${esc(gr[0].better)}</b> <span class="muted">${gr[0].why}</span>`);
        return parts.length ? h("div", { class: "msg-tip", html: parts.join("<br>") }) : null;
      }
      async function doSend() {
        const t = ta.value.trim(); if (!t || ended || sending) return;
        sending = true; ta.value = "";
        const scr = Evaluator.screen(t);
        if (scr.type === "profanity") {
          bubble("me", "Message removed"); Store.set(`units.${U.id}.flags.language`, Store.get(`units.${U.id}.flags.language`, 0) + 1);
          typing.textContent = "Sam is typing…"; await new Promise(r => setTimeout(r, 700)); typing.textContent = ""; bubble("bot", scr.reply); sending = false; ta.focus(); return;
        }
        const tip = writingTip(t);
        bubble("me", t, tip);
        if (scr.type === "gibberish") { typing.textContent = "Sam is typing…"; await new Promise(r => setTimeout(r, 700)); typing.textContent = ""; bubble("bot", scr.reply); sending = false; ta.focus(); return; }
        history.push({ role: "me", text: t });
        typing.textContent = "Sam is typing…";
        const [reply] = await Promise.all([AI.chat(a.bot, history, demo, t), new Promise(r => setTimeout(r, 800))]);
        typing.textContent = ""; bubble("bot", reply); history.push({ role: "bot", text: reply });
        const mine = history.filter(x => x.role === "me").length;
        if (demo.state.ended) ended = true;
        if (mine >= a.maxTurns && !ended) { ended = true; bubble("bot", "Oh, I have a meeting now. See you later!"); }
        if (ended) { ta.disabled = true; send.disabled = true; typing.textContent = "Conversation finished. Get your feedback →"; }
        sending = false; drawMission(); ta.focus();
      }
      send.onclick = doSend;
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); } });
      if (restart) restart.onclick = reset;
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
      const ins = INSTR[Report.key(curBlock, a)] || {};
      const k = Report.key(curBlock, a); const prev = get(k);
      const ta = h("textarea", { class: "big", placeholder: "Hi everyone! …", spellcheck: "false", autocomplete: "off", autocorrect: "off" }); if (prev && prev.text) ta.value = prev.text;
      ta.addEventListener("paste", e => { e.preventDefault(); toast("Please write your own message. Pasting is not allowed here."); });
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
        out.innerHTML = "";
        const sim = Math.max(similarity(ta.value, ins.example || ""), similarity(ta.value, a.model || ""));
        if (sim >= 0.5) { out.append(note("<b>Your message is too similar to the example.</b> The example shows the structure. Write it again with <b>your own</b> name, job or studies, and city.", "tip warn")); return; }
        btn.disabled = true; btn.textContent = "Analyzing…";
        const res = await AI.evaluateText("writing", ta.value, a.checklist, { minWords: a.minWords, maxWords: a.maxWords, prompt: a.prompt, rubric: "writing" });
        btn.disabled = false; btn.textContent = "Get feedback";
        const sp = Evaluator.spellCheck(ta.value); const mech = Evaluator.mechanics(ta.value);
        out.append(Feedback(res, a.checklist, "Writing feedback · formative", h("span", { class: "pill" }, "Formative · no grade in Unit 1")));
        if (sp.length || mech.length) out.append(h("div", { class: "fb", style: "margin-top:12px" }, h("h4", {}, "Spelling and punctuation"), ...sp.map(s => note(`<b>Spelling:</b> <s>${esc(s.word)}</s> → <b>${esc(s.suggestion)}</b>`)), ...mech.map(m => note(esc(m)))));
        out.append(h("details", { style: "margin-top:12px", open: true }, h("summary", { style: "cursor:pointer;font-weight:700" }, "Model answer"), h("div", { class: "good" }, a.model)));
        save(a, { grade: res.grade, scores: res.scores, text: ta.value, engine: res.engine, formative: true });
        if (a.project) { pc.innerHTML = ""; pc.append(projectConnection(ta.value)); }
      } }, "Get feedback");
      const p = P.maya;
      box.append(h("div", { class: "chatwin", style: "margin-bottom:14px" }, h("div", { class: "cw-head" }, h("b", {}, "# general"), h("span", { class: "muted small" }, " · Solara Logistics")),
          h("div", { class: "cw-msgs" }, h("div", { class: "m" }, h("div", { class: "avatar sm", style: `background:${p.color}` }, p.initials), h("div", {}, h("div", { class: "n" }, p.name), h("div", { class: "bub" }, a.context))))),
        ck, ta, wc, btn, out, pc);
      upd();
      if (prev && a.project) pc.append(projectConnection(prev.text || ""));
    },

    speaking(a, box) {
      const k = Report.key(curBlock, a); const ins = INSTR[k] || {};
      const self = h("div", { class: "wrapflex", style: "margin:8px 0" }); const st = Object.assign({}, (get(k) || {}).selfCheck || {});
      let secsRec = 0;
      const persist = () => save(a, { recorded: true, seconds: secsRec, selfCheck: st, formative: true });
      a.checklist.forEach(c => { const pl = h("button", { class: "pill selfck" + (st[c.id] ? " ok" : ""), onclick: () => { st[c.id] = !st[c.id]; pl.classList.toggle("ok", !!st[c.id]); pl.textContent = (st[c.id] ? "✓ " : "○ ") + c.label; persist(); } }, (st[c.id] ? "✓ " : "○ ") + c.label); self.append(pl); });
      box.append(h("div", { class: "wrapflex", style: "margin:0 0 12px" }, h("b", { class: "small" }, "Need help? "), ...a.support.map(c => h("span", { class: "pill" }, c))),
        h("div", { class: "row", style: "margin-bottom:10px" }, h("button", { class: "btn sm ghost", onclick: () => speak(ins.example || "") }, "Listen to the example")),
        Recorder({ seconds: a.seconds, onDone: (secs) => { secsRec = secs; persist(); } }),
        h("p", { class: "small muted", style: "margin-top:12px" }, "Record as many times as you want. Listen to yourself. Then tick what you included:"), self,
        h("p", { class: "small muted", style: "margin-top:8px" }, "This is a practice activity: no grade. In the full version, the system gives you feedback on what you said."));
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
      }, { note: `15 questions from a bank of ${ids.size}.` });
    },

    selfassess(a, box) {
      const k = Report.key(curBlock, a);
      const ans = Object.assign({}, (get(k) || {}).answers || {});
      const levels = [["yes", "Yes, I can"], ["almost", "Almost"], ["no", "Not yet"]];
      Object.entries(U.outcomes).forEach(([lo, c]) => {
        const opts = h("div", { class: "opts" });
        levels.forEach(([v, l]) => { const b = h("button", { class: "opt" + (ans[lo] === v ? " sel" : ""), onclick: () => { ans[lo] = v; [...opts.children].forEach(x => x.classList.remove("sel")); b.classList.add("sel"); if (Object.keys(ans).length === 5) { save(a, { answers: ans }); drawReport(); } } }, l); opts.append(b); });
        box.append(h("div", { class: "sa" }, h("div", {}, h("b", {}, c.en), h("div", { class: "es" }, c.es)), opts));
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

  /* Texto escrito vs. ejemplo: proporción de tríos de palabras copiados */
  function similarity(text, ref) {
    const norm = s => (s.toLowerCase().match(/[a-zà-ÿ']+/g) || []);
    const t = norm(text), r = norm(ref); if (t.length < 4 || r.length < 4) return 0;
    const grams = w => { const s = new Set(); for (let i = 0; i + 2 < w.length; i++) s.add(w.slice(i, i + 3).join(" ")); return s; };
    const gt = grams(t), gr = grams(r); let hit = 0; gt.forEach(x => { if (gr.has(x)) hit++; });
    return gt.size ? hit / gt.size : 0;
  }

  /* Preguntas de aprendizaje: feedback inmediato, pista y reintento ilimitado */
  function learningItems(a, box, items, onDone) {
    let answered = 0, right = 0; const wrap = h("div", {}); box.append(wrap);
    items.forEach(it => {
      const q = h("div", { class: "q" }); const opts = h("div", { class: "opts" });
      it.options.forEach((o, k) => opts.append(h("button", { class: "opt", onclick: (e) => {
        if (q.dataset.done) return; const ok = k === it.a;
        if (!ok && it.hint && !q.dataset.hinted) { q.dataset.hinted = 1; e.currentTarget.classList.add("wrong"); q.append(h("div", { class: "why" }, "Hint: " + it.hint)); return; }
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
    if (res.tip) f.append(h("div", { class: "corr", style: "border-left-color:var(--bc);background:var(--bc-soft)", html: "<b>Practice recommendation:</b> " + res.tip }));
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
      h("div", { class: "kind" }, "From Learning to Doing"), h("h3", {}, "Your Professional Introduction"), h("p", {}, pc.text),
      h("div", { class: "grid2" },
        h("div", {}, h("div", { class: "small muted" }, "Example"), h("div", { class: "pcard" }, h("div", { class: "cov" }), h("div", { class: "pb" }, h("div", { class: "pav" }, initials(ex.name)), h("h3", {}, ex.name), h("div", { class: "hl" }, ex.headline), h("div", { class: "small muted" }, "" + ex.city), h("p", { style: "font-size:14px;margin-top:8px" }, ex.about)))),
        h("div", {}, h("div", { class: "small muted" }, "Practice activity · complete the professional introduction"), ...fields.map(([f, i]) => h("div", { class: "q" }, f + " ", i)), h("div", { class: "small muted" }, "Preview practice"), preview)),
      h("p", { class: "note small", style: "margin-top:10px" }, pc.note));
    draw(); return el;
  }

  const CompetencyTable = (comp, student) => Report.table(U, comp, student);

  /* ── Diccionario: buscador, A–Z, pestañas Words / Work Lingo, español opcional ── */
  let dictEl = null;
  function openDict() {
    if (dictBtn.disabled) return;
    if (dictEl) { dictEl.classList.remove("hide"); dictEl.querySelector("input").focus(); return; }
    const D = window.DICT; let tab = "words", q = "", es = false;
    const list = h("div", { class: "d-list" }); const letters = h("div", { class: "d-az" });
    const search = h("input", { type: "search", placeholder: "Search a word or expression…", "aria-label": "Search the dictionary", autocomplete: "off", spellcheck: "false" });
    const tabs = h("div", { class: "d-tabs" });
    const esBtn = h("button", { class: "es-btn", onclick: () => { es = !es; esBtn.classList.toggle("on", es); draw(); } }, h("span", { html: TR_ICON }), h("span", {}, "ES"));
    const closeBtn = h("button", { class: "d-x", "aria-label": "Close dictionary", onclick: () => dictEl.classList.add("hide") }, "✕");
    dictEl = h("aside", { class: "dict", role: "dialog", "aria-label": "Dictionary" },
      h("div", { class: "d-head" }, h("b", {}, "Dictionary"), esBtn, closeBtn), search, tabs, letters, list);
    document.body.append(dictEl);
    const open = e => e.key === "Escape" && dictEl.classList.add("hide"); document.addEventListener("keydown", open);
    function draw() {
      tabs.innerHTML = "";
      [["words", "Words & expressions"], ["lingo", "Work Lingo"]].forEach(([t, l]) => tabs.append(h("button", { class: "d-tab" + (t === tab ? " on" : ""), onclick: () => { tab = t; draw(); } }, l)));
      const src = (tab === "words" ? D.words : D.lingo).filter(x => (x.unit || 1) <= U.number);
      const ql = q.trim().toLowerCase();
      const items = src.filter(x => !ql || [x.w, x.def, x.es, x.full || "", x.ex].join(" ").toLowerCase().includes(ql)).sort((x, y) => x.w.toLowerCase().localeCompare(y.w.toLowerCase()));
      list.innerHTML = ""; letters.innerHTML = "";
      if (tab === "lingo") list.append(h("p", { class: "small muted" }, "Everyday words and short forms you see in work chats and messages. Check where you can use each one."));
      const groups = {}; items.forEach(x => { const L = x.w[0].toUpperCase(); (groups[L] = groups[L] || []).push(x); });
      const present = Object.keys(groups).sort();
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(L => letters.append(h("button", { class: "az" + (groups[L] ? "" : " off"), disabled: !groups[L], onclick: () => { const t = list.querySelector(`[data-l="${L}"]`); t && t.scrollIntoView({ behavior: "smooth", block: "start" }); } }, L)));
      if (!items.length) list.append(h("p", { class: "muted" }, "No results. Try another word."));
      present.forEach(L => {
        list.append(h("div", { class: "d-letter", "data-l": L }, L));
        groups[L].forEach(x => list.append(h("article", { class: "d-item" },
          h("div", { class: "d-w" }, h("b", {}, x.w), x.full ? h("span", { class: "d-full" }, "= " + x.full) : null, x.pos ? h("span", { class: "d-pos" }, x.pos) : null, x.reg ? h("span", { class: "pill " + (x.reg === "work" ? "ok" : "gold") }, D.regLabels[x.reg]) : null,
            h("button", { class: "say-sm", title: "Listen", "aria-label": "Listen to " + x.w, onclick: () => speak((x.full || x.w).replace(/\(.*\)/, "")) })),
          h("p", { class: "d-def" }, x.def), h("p", { class: "d-ex" }, "“" + x.ex + "”"), es ? h("p", { class: "d-es", translate: "no" }, x.es) : null)));
      });
    }
    search.oninput = () => { q = search.value; draw(); };
    draw(); search.focus();
  }

  /* ── Puerta de concentración: pantalla completa al iniciar la unidad ── */
  function focusGate() {
    if (sessionStorage.getItem("tweetax.gate")) return;
    const close = () => { sessionStorage.setItem("tweetax.gate", "1"); gate.remove(); };
    const gate = h("div", { class: "gate" }, h("div", { class: "gate-box" },
      h("div", { class: "gate-ic", html: UI.ICON.full.replace('width="18" height="18"', 'width="34" height="34"') }),
      h("h2", {}, `Unit ${U.number} · ${U.title}`), h("p", {}, "To help you concentrate, TweetaX works best in full screen. You can leave full screen at any time with the Esc key."),
      Focus.supported ? h("button", { class: "btn", onclick: () => { Focus.enter(); close(); } }, "Start in full screen") : null,
      h("button", { class: Focus.supported ? "btn ghost" : "btn", onclick: close }, Focus.supported ? "Continue without full screen" : "Start")));
    document.body.append(gate);
  }

  /* ── arranque ── */
  const m = location.hash.match(/#(B0\d)(?:-(A\d\d))?/);
  if (m) { const bi = U.blocks.findIndex(b => b.id === m[1]); if (bi >= 0) { curB = bi; if (m[2]) { const pi = pagesOf(U.blocks[bi], bi).findIndex(pg => pg.a && pg.a.id === m[2]); curP = pi >= 0 ? pi : 0; } } }
  curBlock = U.blocks[curB];
  window.addEventListener("hashchange", () => {
    const mm = location.hash.match(/#(B0\d)(?:-(A\d\d))?/); if (!mm) return;
    const bi = U.blocks.findIndex(b => b.id === mm[1]); if (bi < 0) return;
    const pi = mm[2] ? pagesOf(U.blocks[bi], bi).findIndex(pg => pg.a && pg.a.id === mm[2]) : 0;
    if (bi !== curB || (pi >= 0 && pi !== curP)) goto(bi, Math.max(0, pi));
  });
  if (!Store.get(`units.${U.id}.started`)) Store.set(`units.${U.id}.started`, Date.now());
  renderPage();
  focusGate();
})();
