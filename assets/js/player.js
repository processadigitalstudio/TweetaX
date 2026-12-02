/* TweetaX · Reproductor de unidades. Lee window.UNIT y pinta los 7 bloques. */
(function () {
  const { h, shuffle, speak, stopSpeak, toast, initials, fmtMin } = UI;
  const U = window.UNIT;
  const P = U.people; Object.keys(P).forEach((k, i) => { P[k].key = k; P[k].voiceIdx = i; });
  const C = window.TWEETAX_CONFIG || {};
  let cur = 0;

  /* ── progreso ── */
  const allActs = () => U.blocks.flatMap(b => b.activities);
  const actDone = a => !!Store.act(U.id, a.id);
  const blockDone = b => b.activities.every(actDone);
  function finish(act, score, max, extra) {
    const prev = Store.act(U.id, act.id);
    const attempts = (prev && prev.attempts || 0) + 1;
    Store.setAct(U.id, act.id, Object.assign({ score, max, attempts }, extra || {}));
    refreshSide(); refreshPill(act);
  }
  // tiempo en la unidad
  let tick = Date.now();
  setInterval(() => { if (!document.hidden) { const s = Store.get(`units.${U.id}.seconds`, 0); Store.set(`units.${U.id}.seconds`, s + Math.round((Date.now() - tick) / 1000)); } tick = Date.now(); }, 15000);

  /* ── estructura ── */
  const side = h("aside", { class: "card steps" });
  const main = h("main", {});
  function refreshSide() {
    side.innerHTML = "";
    U.blocks.forEach((b, i) => {
      side.append(h("div", { class: "step" + (i === cur ? " on" : "") + (blockDone(b) ? " done" : ""), onclick: () => go(i) },
        h("div", { class: "num" }, blockDone(b) ? "✓" : b.n),
        h("div", {}, h("div", { class: "t" }, b.title), h("div", { class: "k" }, `${b.kind} · ${b.minutes} min`))));
    });
    const done = allActs().filter(actDone).length, tot = allActs().length;
    side.append(h("div", { class: "total" },
      h("div", { class: "row", style: "justify-content:space-between" }, h("b", {}, "Unit progress"), h("span", {}, Math.round(100 * done / tot) + "%")),
      h("div", { class: "bar", style: "margin:8px 0" }, h("i", { style: `width:${100 * done / tot}%` })),
      h("div", { class: "muted" }, `Estimated time: ${fmtMin(U.totalMinutes)}`),
      h("div", { class: "muted" }, AI.label())));
  }
  function refreshPill(act) {
    const el = document.getElementById("pill-" + act.id); if (!el) return;
    const r = Store.act(U.id, act.id);
    el.className = "pill " + (r ? "ok" : ""); el.textContent = r ? (r.grade != null ? `✓ ${r.grade.toFixed(1)} / 5.0` : r.max ? `✓ ${r.score}/${r.max}` : "✓ Done") : "To do";
  }
  function go(i) {
    stopSpeak(); cur = Math.max(0, Math.min(U.blocks.length - 1, i));
    history.replaceState(null, "", "#b" + (cur + 1));
    renderBlock(); refreshSide(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function renderBlock() {
    const b = U.blocks[cur];
    main.innerHTML = "";
    main.append(h("div", { class: "card pad" },
      h("div", { class: "blockhead" },
        h("div", {}, h("div", { class: "kind" }, `Block ${b.n} · ${b.kind}`), h("h2", {}, b.title), h("p", {}, b.intro), h("p", { class: "es" }, b.introEs)),
        h("span", { class: "pill gold" }, `⏱ ${b.minutes} min`))));
    b.activities.forEach(a => {
      const box = h("section", { class: "card pad act", style: "margin-top:16px" });
      const r = Store.act(U.id, a.id);
      if (a.title) box.append(h("div", { class: "acthead" }, h("h3", {}, a.title), a.titleEs ? h("span", { class: "es" }, a.titleEs) : null,
        h("span", { id: "pill-" + a.id, class: "pill" + (r ? " ok" : ""), style: "margin-left:auto" }, "")));
      main.append(box);
      (R[a.type] || (() => box.append("Unknown activity")))(a, box);
      refreshPill(a);
    });
    const nav = h("div", { class: "nav-bottom", style: "margin-top:18px" },
      cur > 0 ? h("button", { class: "btn ghost", onclick: () => go(cur - 1) }, "← " + U.blocks[cur - 1].title) : h("span"),
      cur < U.blocks.length - 1 ? h("button", { class: "btn", onclick: () => go(cur + 1) }, U.blocks[cur + 1].title + " →")
        : h("a", { class: "btn gold", href: "index.html" }, "Back to my course"));
    main.append(nav);
    if (cur === U.blocks.length - 1 && U.blocks.every(blockDone)) main.prepend(h("div", { class: "good", style: "margin-bottom:14px;font-size:15px" }, h("b", {}, "🎉 Unit 1 complete! "), "Great job. Your teacher can now see your results."));
  }

  /* ── componentes ── */
  const Check = (onclick, label = "Check answers") => h("button", { class: "btn sm", style: "margin-top:12px", onclick }, label);
  const Result = (score, max) => h("div", { class: "result" }, h("span", { class: "pill " + (score === max ? "ok" : "gold") }, `${score} / ${max}`), score === max ? "Perfect! 🎉" : "Good try. Check the answers in green.");

  const R = {
    /* Video de exploración animado con voz del navegador */
    video(a, box) {
      const chars = [...new Set(a.scenes.map(s => s.who))].filter(w => w !== "narrator");
      const scene = h("div", { class: "scene " + a.scenes[0].bg });
      const deco = [h("div", { class: "deco", style: "left:6%;top:12%;width:22%;height:30%;background:rgba(255,255,255,.55)" }), h("div", { class: "deco", style: "right:8%;top:10%;width:16%;height:22%;background:rgba(59,74,42,.18)" }), h("div", { class: "deco", style: "left:0;right:0;bottom:22%;height:6%;background:rgba(0,0,0,.08);border-radius:0" })];
      deco.forEach(d => scene.append(d));
      const charEls = {};
      chars.forEach((w, i) => {
        const p = P[w]; const left = 14 + i * (72 / Math.max(1, chars.length - 1 || 1));
        const el = h("div", { class: "v-char", style: `left:calc(${chars.length === 1 ? 45 : left}% - 52px)` },
          h("div", { class: "head", style: `background:${p.color}` }, p.initials), h("div", { class: "body", style: `background:${p.color};opacity:.85` }), h("div", { class: "lbl" }, `${p.name} · ${p.dept}`));
        charEls[w] = el; scene.append(el);
      });
      const subs = h("div", { class: "subs" }, "Press play ▶");
      const play = h("button", { class: "vplay", "aria-label": "Play" }, h("span", {}, "▶"));
      const v = h("div", { class: "video" }, scene, h("div", { class: "vtitle" }, "🎬 " + a.title), subs, play);
      const bar = h("i", { style: "width:0" });
      const btnP = h("button", { class: "btn sm ghost" }, "⏸ Pause");
      const btnR = h("button", { class: "btn sm ghost" }, "↺ Restart");
      const ctrl = h("div", { class: "vctrl" }, btnP, btnR, h("div", { class: "bar" }, bar));
      box.append(v, ctrl, h("p", { class: "small muted", style: "margin-top:8px" }, "Demo video: animated scene with synthetic voices. In the final version each unit has a produced video."));
      let i = 0, playing = false, token = 0;
      async function run() {
        const my = ++token; playing = true; play.classList.add("hide"); btnP.textContent = "⏸ Pause";
        while (i < a.scenes.length && my === token) {
          const s = a.scenes[i]; scene.className = "scene " + s.bg;
          Object.entries(charEls).forEach(([w, el]) => { el.classList.toggle("on", w === s.who); el.classList.toggle("talk", w === s.who); });
          const p = P[s.who];
          subs.innerHTML = (s.who === "narrator" ? "" : `<b>${p.name}:</b> `) + s.text;
          bar.style.width = (100 * (i + 1) / a.scenes.length) + "%";
          await speak(s.text, p);
          if (my !== token) return;
          await new Promise(r => setTimeout(r, 450));
          i++;
        }
        if (my === token) {
          playing = false; Object.values(charEls).forEach(el => el.classList.remove("talk"));
          play.classList.remove("hide"); play.firstChild.textContent = "↺"; i = 0;
          if (!Store.act(U.id, a.id)) finish(a, 1, 1);
        }
      }
      play.onclick = run;
      btnP.onclick = () => { if (playing) { token++; stopSpeak(); playing = false; btnP.textContent = "▶ Resume"; } else run(); };
      btnR.onclick = () => { token++; stopSpeak(); i = 0; run(); };
    },

    mcq(a, box) {
      let answered = 0, right = 0;
      a.items.forEach(it => {
        const btns = it.options.map((o, k) => h("button", { class: "opt", onclick: () => {
          if (q.dataset.done) return; q.dataset.done = 1; answered++;
          btns[k].classList.add(k === it.a ? "right" : "wrong"); btns[it.a].classList.add("right");
          if (k === it.a) right++;
          if (answered === a.items.length) { box.append(Result(right, a.items.length)); finish(a, right, a.items.length); }
        } }, o));
        const q = h("div", { class: "q" }, h("div", { class: "qt" }, it.q), h("div", { class: "opts" }, btns));
        box.append(q);
      });
    },

    truefalse(a, box) {
      let answered = 0, right = 0;
      a.items.forEach(it => {
        const q = h("div", { class: "q" }); const opts = h("div", { class: "opts" });
        const mk = (val, label) => h("button", { class: "opt", onclick: (e) => {
          if (q.dataset.done) return; q.dataset.done = 1; answered++;
          const ok = val === it.a; if (ok) right++;
          e.currentTarget.classList.add(ok ? "right" : "wrong");
          if (!ok) [...opts.children].find(b => b !== e.currentTarget).classList.add("right");
          if (it.why) q.append(h("div", { class: "why" }, it.why));
          if (answered === a.items.length) { box.append(Result(right, a.items.length)); finish(a, right, a.items.length); }
        } }, label);
        opts.append(mk(true, "True"), mk(false, "False"));
        q.append(h("div", { class: "qt" }, it.q), opts); box.append(q);
      });
    },

    match(a, box) {
      const sels = a.items.map(it => {
        const s = h("select", { class: "sel" }, h("option", { value: "" }, "Choose…"), ...a.options.map(o => h("option", { value: o }, o)));
        box.append(h("div", { class: "q row", style: "justify-content:space-between" }, h("b", {}, it.q), s)); return s;
      });
      box.append(Check(() => {
        let r = 0; sels.forEach((s, i) => { const ok = s.value === a.items[i].a; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++; });
        box.querySelector(".result")?.remove(); box.append(Result(r, sels.length)); finish(a, r, sels.length);
      }));
    },

    gapfill(a, box) {
      const sels = a.items.map(it => {
        const s = h("select", { class: "sel gap" }, h("option", { value: "" }, "…"), ...it.options.map(o => h("option", { value: o }, o)));
        const [pre, post] = it.s.split("___");
        const q = h("div", { class: "q" }, h("span", {}, pre), s, h("span", {}, post));
        box.append(q); s._why = it.why; s._q = q; return s;
      });
      box.append(Check(() => {
        let r = 0; sels.forEach((s, i) => {
          const ok = s.value === a.items[i].a; s.classList.toggle("right", ok); s.classList.toggle("wrong", !ok); if (ok) r++;
          s._q.querySelector(".why")?.remove();
          if (!ok) s._q.append(h("div", { class: "why" }, `Answer: ${a.items[i].a}. ` + (s._why || "")));
        });
        box.querySelector(".result")?.remove(); box.append(Result(r, sels.length)); finish(a, r, sels.length);
      }));
    },

    order(a, box) {
      let right = 0, answered = 0;
      a.items.forEach(it => {
        const slot = h("div", { class: "slot" }); const bank = h("div", { class: "wrapflex" });
        const q = h("div", { class: "q" }, slot, bank);
        const words = shuffle(it.words.map((w, i) => ({ w, i })));
        const chosen = [];
        words.forEach(o => {
          const b = h("button", { class: "word", onclick: () => {
            if (q.dataset.done) return; b.classList.add("used"); chosen.push(o);
            const c = h("button", { class: "word", onclick: () => { if (q.dataset.done) return; chosen.splice(chosen.indexOf(o), 1); c.remove(); b.classList.remove("used"); } }, o.w);
            slot.append(c);
            if (chosen.length === it.words.length) {
              q.dataset.done = 1; answered++;
              const ok = chosen.map(x => x.w).join(" ") === it.a; if (ok) right++;
              slot.style.borderColor = ok ? "var(--ok)" : "var(--bad)"; slot.style.background = ok ? "var(--ok-50)" : "var(--bad-50)";
              if (!ok) q.append(h("div", { class: "why" }, "Answer: " + it.a.replace(" ?", "?")));
              if (answered === a.items.length) { box.append(Result(right, a.items.length)); finish(a, right, a.items.length); }
            }
          } }, o.w);
          bank.append(b);
        });
        box.append(q);
      });
    },

    sort(a, box) {
      let answered = 0, right = 0;
      const bins = {}; const wrap = h("div", { class: "sortb" });
      a.groups.forEach(g => { bins[g] = h("div", { class: "bin" }, h("h4", {}, g)); wrap.append(bins[g]); });
      const pool = h("div", { class: "wrapflex" });
      shuffle(a.items).forEach(it => {
        const chip = h("div", { class: "cr", style: "padding:8px 10px;margin:0;display:flex;gap:8px;align-items:center" }, h("span", {}, it.t),
          ...a.groups.map(g => h("button", { class: "opt", style: "padding:3px 9px;font-size:13px", onclick: () => {
            answered++; const ok = g === it.g; if (ok) right++;
            const placed = h("div", { class: "opt " + (ok ? "right" : "wrong"), style: "margin:4px 0;display:block" }, it.t + (ok ? "" : `  → ${it.g}`));
            bins[it.g].append(placed); chip.remove();
            if (answered === a.items.length) { box.append(Result(right, a.items.length)); finish(a, right, a.items.length); }
          } }, g)));
        pool.append(chip);
      });
      box.append(pool, wrap);
    },

    cards(a, box) {
      const seen = new Set(); const grid = h("div", { class: "cards" });
      a.cards.forEach(([en, es], i) => {
        const c = h("div", { class: "fc", onclick: () => { c.classList.toggle("flip"); seen.add(i); if (seen.size === a.cards.length && !Store.act(U.id, a.id)) finish(a, 1, 1); } },
          h("div", { class: "in" }, h("div", { class: "f" }, en), h("div", { class: "b" }, es)),
          h("button", { class: "say", title: "Listen", onclick: (e) => { e.stopPropagation(); speak(en.replace(/\(.*\)/, "")); } }, "🔊"));
        grid.append(c);
      });
      box.append(grid, h("p", { class: "small muted", style: "margin-top:8px" }, "Tap each card to see the meaning. Tap 🔊 to listen."));
    },

    grammar(a, box) {
      box.append(h("div", { html: a.html }), h("button", { class: "btn sm", style: "margin-top:12px", onclick: () => { finish(a, 1, 1); toast("Great! Now practice below."); } }, "Got it ✓"));
    },

    email(a, box) {
      const p = P[a.from];
      box.append(h("div", { class: "mail" },
        h("div", { class: "mh" }, h("div", { class: "avatar", style: `background:${p.color}` }, p.initials),
          h("div", {}, h("div", { class: "subj" }, a.subject), h("div", { class: "small muted" }, `${p.name} <maya.chen@solara-logistics.example> → ${a.to} · ${a.time}`)),
          h("button", { class: "btn sm ghost", style: "margin-left:auto", onclick: () => speak(a.body.join(" ").replace(/<[^>]+>/g, " ").replace(/•/g, ""), p) }, "🔊 Listen")),
        h("div", { class: "mb" }, ...a.body.map(x => h("p", { html: x })))),
        h("button", { class: "btn sm", style: "margin-top:12px", onclick: () => finish(a, 1, 1) }, "I've read it ✓"));
    },

    voicenotes(a, box) {
      const played = new Set();
      box.append(h("div", { class: "small muted", style: "margin-bottom:10px" }, `Channel ${a.channel} · 2 new voice messages`));
      a.notes.forEach((n, i) => {
        const p = P[n.who];
        const wave = h("div", { class: "wave" }, ...Array.from({ length: 38 }, (_, k) => h("i", { style: `height:${8 + Math.abs(Math.sin(k * 1.7 + i)) * 22}px;animation-delay:${(k % 6) * 0.08}s` })));
        const tx = h("div", { class: "tx hide" }, "“" + n.text + "”");
        const row = h("div", { class: "vn" });
        const btn = h("button", { class: "play", onclick: async () => {
          row.classList.add("playing"); btn.textContent = "■"; await speak(n.text, p); row.classList.remove("playing"); btn.textContent = "▶";
          played.add(i); if (played.size === a.notes.length && !Store.act(U.id, a.id)) finish(a, 1, 1);
        } }, "▶");
        row.append(h("div", { class: "avatar", style: `background:${p.color}` }, p.initials), btn,
          h("div", { style: "flex:1" }, h("div", { class: "small" }, h("b", {}, p.name), ` · ${p.role}`), wave, tx),
          h("button", { class: "btn sm ghost", onclick: () => tx.classList.toggle("hide") }, "Transcript"));
        box.append(row);
      });
    },

    chatreply(a, box) {
      let answered = 0, right = 0;
      a.items.forEach(it => {
        const p = P[it.who]; const opts = h("div", { class: "opts", style: "margin-top:10px" });
        const cr = h("div", { class: "cr" }, h("div", { class: "m" }, h("div", { class: "avatar sm", style: `background:${p.color}` }, p.initials), h("div", {}, h("div", { class: "n" }, p.name), h("div", { class: "bub" }, it.msg))), opts);
        it.options.forEach((o, k) => opts.append(h("button", { class: "opt", onclick: (e) => {
          if (cr.dataset.done) return; cr.dataset.done = 1; answered++;
          const ok = k === it.a; if (ok) right++;
          e.currentTarget.classList.add(ok ? "right" : "wrong"); opts.children[it.a].classList.add("right");
          cr.append(h("div", { class: "m me", style: "margin-top:10px" }, h("div", { class: "avatar sm", style: "background:var(--olive-500)" }, initials(C.studentName)), h("div", {}, h("div", { class: "bub" }, it.options[it.a]))));
          if (answered === a.items.length) { box.append(Result(right, a.items.length)); finish(a, right, a.items.length); }
        } }, o)));
        box.append(cr);
      });
    },

    fixdoc(a, box) {
      let fixed = 0, firstTry = 0;
      const db = h("div", { class: "db" });
      a.lines.forEach(L => {
        const toks = L.s.split(" "); let tries = 0;
        const line = h("div", { class: "dl" });
        toks.forEach((t, i) => {
          const sp = h("span", { class: "tok", onclick: () => {
            if (line.dataset.done || line.querySelector(".fixbox")) return;
            tries++;
            if (i !== L.wrong) { sp.style.background = "var(--bad-50)"; setTimeout(() => sp.style.background = "", 500); return; }
            sp.classList.add("picked");
            const fb = h("span", { class: "fixbox" }, ...shuffle(L.options).map(o => h("button", { class: "opt", style: "padding:2px 9px;font-size:14px", onclick: (e) => {
              if (o === L.a) {
                line.dataset.done = 1; sp.textContent = (/^[A-Z]/.test(toks[i]) ? o : o.toLowerCase()) + (toks[i].match(/[.,]$/) || [""])[0];
                sp.classList.remove("picked"); sp.classList.add("fixed"); fb.remove(); fixed++; if (tries === 1) firstTry++;
                if (fixed === a.lines.length) { box.append(Result(firstTry, a.lines.length), h("p", { class: "small muted" }, "Score = mistakes found on the first try.")); finish(a, firstTry, a.lines.length); }
              } else { tries++; e.currentTarget.classList.add("wrong"); }
            } }, o)));
            line.append(fb);
          } }, t);
          line.append(sp, " ");
        });
        db.append(line);
      });
      box.append(h("div", { class: "doc" }, h("div", { class: "dh" }, "📄 ", h("b", {}, "Team directory – draft"), h("span", { class: "muted", style: "margin-left:auto" }, "Edited by Maya Chen · 5 suggestions")), db));
    },

    orderlines(a, box) {
      let order = shuffle(a.lines.map((t, i) => ({ t: t === "Valentina" ? (C.studentName || "Valentina").split(" ")[0] : t, i })));
      const list = h("div", { class: "lines" });
      const draw = () => {
        list.innerHTML = "";
        order.forEach((o, k) => list.append(h("div", { class: "ln" },
          h("div", { class: "ar" }, h("button", { onclick: () => { if (k > 0) { [order[k - 1], order[k]] = [order[k], order[k - 1]]; draw(); } } }, "▲"), h("button", { onclick: () => { if (k < order.length - 1) { [order[k + 1], order[k]] = [order[k], order[k + 1]]; draw(); } } }, "▼")),
          h("span", {}, o.t))));
      };
      draw();
      box.append(h("div", { class: "mail" }, h("div", { class: "mh" }, h("b", {}, "Re: Welcome to Solara Logistics!"), h("span", { class: "muted small", style: "margin-left:auto" }, "To: Maya Chen")), h("div", { class: "mb" }, list)),
        Check(() => {
          const r = order.filter((o, k) => o.i === k).length; list.classList.toggle("right", r === order.length);
          box.querySelector(".result")?.remove(); box.append(Result(r, order.length)); finish(a, r, order.length);
        }));
    },

    /* ── Simulación con bot ── */
    simulation(a, box) {
      const p = P[a.who];
      let history, demo, ended, sending;
      const msgs = h("div", { class: "msgs" });
      const typing = h("div", { class: "typing" });
      const ta = h("textarea", { placeholder: "Write your message in English… (Enter to send)", rows: 1 });
      const send = h("button", { class: "btn" }, "Send");
      const chips = h("div", { class: "chips" }, ...a.phrases.map(t => h("button", { class: "chip", onclick: () => { ta.value = (ta.value ? ta.value + " " : "") + t.replace(" …", " "); ta.focus(); } }, t)));
      const missionBox = h("div", {}); const counter = h("div", { class: "counter muted" });
      const fbBtn = h("button", { class: "btn gold", style: "width:100%;margin-top:14px" }, "Finish & get feedback");
      const restart = h("button", { class: "btn ghost sm", style: "width:100%;margin-top:8px" }, "↺ Start again");
      const fbWrap = h("div", {});
      const side = h("div", { class: "ws-side" }, h("div", { class: "wsn" }, "🏢 " + a.workspace.name),
        h("div", { class: "sec" }, "Channels"), ...a.workspace.channels.map(c => h("div", { class: "it" }, c)),
        h("div", { class: "sec" }, "Direct messages"), ...a.workspace.dms.map(k => h("div", { class: "it" + (k === a.who ? " on" : "") }, h("span", { class: "dot" }), P[k].name)),
        h("div", { class: "sec" }, "Documents"), h("div", { class: "it" }, "📄 Team directory"), h("div", { class: "it" }, "📄 Welcome guide"));
      const chat = h("div", { class: "ws-chat" },
        h("div", { class: "ws-ch" }, h("div", { class: "avatar", style: `background:${p.color}` }, p.initials), h("div", {}, h("b", {}, p.name), h("div", { class: "small muted" }, `${p.role} · Coworker · 🟢 online`)), h("span", { class: "pill gold", style: "margin-left:auto" }, "Mission")),
        msgs, typing, h("div", { class: "comp" }, ta, send), chips);
      const mission = h("div", { class: "ws-mission" }, h("h4", {}, "🎯 Your mission"), h("p", { class: "small muted" }, "Chat with Sam and complete all the points."), missionBox, counter, fbBtn, restart,
        h("p", { class: "engine", style: "margin-top:12px" }, AI.enabled ? "🤖 Sam is an AI character (Claude)." : "🤖 Demo mode: scripted character. In AI mode Sam answers freely."));
      box.append(h("div", { class: "ws" }, side, chat, mission), fbWrap);

      function bubble(role, text) {
        const me = role === "me";
        msgs.append(h("div", { class: "m" + (me ? " me" : "") }, h("div", { class: "avatar sm", style: `background:${me ? "var(--olive-500)" : p.color}` }, me ? initials(C.studentName) : p.initials),
          h("div", {}, h("div", { class: "n" }, me ? "You" : p.name.split(" ")[0]), h("div", { class: "bub" }, text))));
        msgs.scrollTop = msgs.scrollHeight;
      }
      function drawMission() {
        const mine = history.filter(x => x.role === "me").map(x => x.text);
        const st = mine.length ? Evaluator.evalChat(mine, a.mission).mission : {};
        missionBox.innerHTML = "";
        a.mission.forEach(m => missionBox.append(h("div", { class: "mi" + (st[m.id] ? " done" : "") }, h("div", { class: "ck" }, st[m.id] ? "✓" : ""), h("span", {}, m.label))));
        counter.textContent = `Messages: ${mine.length} of ${a.maxTurns}`;
        fbBtn.disabled = mine.length < 3;
      }
      function reset() {
        history = [{ role: "bot", text: a.opening }]; demo = Evaluator.SamBot(); ended = false; sending = false;
        msgs.innerHTML = ""; fbWrap.innerHTML = ""; ta.disabled = false; send.disabled = false; ta.value = "";
        bubble("bot", a.opening); drawMission();
      }
      async function doSend() {
        const t = ta.value.trim(); if (!t || ended || sending) return;
        sending = true; ta.value = ""; bubble("me", t); history.push({ role: "me", text: t }); drawMission();
        typing.textContent = `${p.name.split(" ")[0]} is typing…`;
        const [reply] = await Promise.all([AI.chat(a.bot, history, demo, t), new Promise(r => setTimeout(r, 900))]);
        typing.textContent = ""; bubble("bot", reply); history.push({ role: "bot", text: reply });
        const mine = history.filter(x => x.role === "me").length;
        if (demo.state.ended || /\b(see you|bye)\b.*👋|welcome to solara! 👋/i.test(reply)) ended = true;
        if (mine >= a.maxTurns && !ended) { ended = true; bubble("bot", "Oh, I have to go to a meeting now. Talk later! 👋"); }
        if (ended) { ta.disabled = true; send.disabled = true; typing.textContent = "Conversation finished. Get your feedback →"; }
        sending = false; drawMission(); ta.focus();
      }
      send.onclick = doSend;
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); } });
      restart.onclick = reset;
      fbBtn.onclick = async () => {
        fbBtn.disabled = true; fbBtn.textContent = "Analyzing…";
        const res = await AI.evaluateChat(a.bot, history, a.mission);
        fbBtn.textContent = "Finish & get feedback"; fbBtn.disabled = false;
        fbWrap.innerHTML = ""; fbWrap.append(Feedback(res, a.mission, "Simulation feedback"));
        finish(a, null, null, { grade: res.grade, scores: res.scores, mission: res.mission, transcript: history, engine: res.engine });
        fbWrap.scrollIntoView({ behavior: "smooth" });
      };
      reset();
    },

    writing(a, box) {
      const prev = Store.act(U.id, a.id);
      const ta = h("textarea", { class: "big", placeholder: "Hi everyone! …" }); if (prev && prev.text) ta.value = prev.text;
      const wc = h("div", { class: "wc" });
      const ck = h("div", { class: "wrapflex", style: "margin:10px 0" });
      const upd = () => {
        const n = (ta.value.match(/\S+/g) || []).length; wc.textContent = `${n} words · target ${a.minWords}–${a.maxWords}`; wc.style.color = n >= a.minWords && n <= a.maxWords ? "var(--ok)" : "";
        const m = Evaluator.evalText(ta.value, a.checklist).mission; ck.innerHTML = "";
        a.checklist.forEach(c => ck.append(h("span", { class: "pill " + (m[c.id] ? "ok" : "") }, (m[c.id] ? "✓ " : "○ ") + c.label)));
      };
      ta.oninput = upd;
      const out = h("div", {});
      const btn = h("button", { class: "btn", onclick: async () => {
        if ((ta.value.match(/\S+/g) || []).length < 10) return toast("Write a little more first (at least 10 words).");
        btn.disabled = true; btn.textContent = "Analyzing…";
        const res = await AI.evaluateText("writing", ta.value, a.checklist, { minWords: a.minWords, maxWords: a.maxWords, prompt: a.prompt });
        btn.disabled = false; btn.textContent = "Get feedback";
        out.innerHTML = ""; out.append(Feedback(res, a.checklist, "Writing feedback"),
          h("details", { style: "margin-top:12px" }, h("summary", { style: "cursor:pointer;font-weight:700" }, "See a model answer"), h("div", { class: "good" }, a.model)));
        finish(a, null, null, { grade: res.grade, scores: res.scores, text: ta.value, engine: res.engine });
      } }, "Get feedback");
      const p = P.maya;
      box.append(h("p", {}, a.prompt), h("p", { class: "es" }, a.promptEs),
        h("div", { class: "cr", style: "background:#fff" }, h("div", { class: "small muted", style: "margin-bottom:8px" }, "#general · Solara Logistics"),
          h("div", { class: "m" }, h("div", { class: "avatar sm", style: `background:${p.color}` }, p.initials), h("div", {}, h("div", { class: "n" }, p.name), h("div", { class: "bub" }, "Everyone, please welcome our new team member! 🎉 Tell us about you!")))),
        ck, ta, wc, btn, out);
      upd();
    },

    speaking(a, box) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const timer = h("div", { class: "timer" }, "1:00");
      const rec = h("button", { class: "recbtn", title: "Record" }, "🎙");
      const status = h("div", { class: "muted small" }, "Press the button and speak for up to 1 minute.");
      const tr = h("div", { class: "transcript muted" }, "Your words will appear here…");
      const audio = h("audio", { controls: true, class: "hide", style: "width:100%" });
      const typed = h("textarea", { class: "big hide", placeholder: "Your browser can't transcribe audio. Type what you said here." });
      const fbBtn = h("button", { class: "btn hide" }, "Get feedback");
      const out = h("div", {});
      box.append(h("p", {}, a.prompt), h("p", { class: "es" }, a.promptEs),
        h("div", { class: "wrapflex", style: "margin:8px 0 14px" }, ...a.checklist.map(c => h("span", { class: "pill" }, c.label))),
        h("div", { class: "rec" }, rec, timer, status, tr, audio, typed, fbBtn), out,
        h("p", { class: "small muted", style: "margin-top:8px" }, "Pilot: transcription with the browser's free speech recognition (works best in Chrome or Edge). The full version adds pronunciation scoring."));
      let recog, media, chunks = [], finalText = "", t0, iv, on = false;
      if (!SR) { typed.classList.remove("hide"); fbBtn.classList.remove("hide"); }
      async function start() {
        finalText = ""; chunks = []; tr.textContent = ""; tr.classList.remove("muted"); out.innerHTML = ""; audio.classList.add("hide");
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          media = new MediaRecorder(stream); media.ondataavailable = e => chunks.push(e.data);
          media.onstop = () => { stream.getTracks().forEach(t => t.stop()); audio.src = URL.createObjectURL(new Blob(chunks, { type: media.mimeType })); audio.classList.remove("hide"); };
          media.start();
        } catch (e) { status.textContent = "Microphone not available. Allow microphone access, or type your answer."; typed.classList.remove("hide"); fbBtn.classList.remove("hide"); return; }
        if (SR) {
          recog = new SR(); recog.lang = C.speechLang || "en-US"; recog.continuous = true; recog.interimResults = true;
          recog.onresult = e => { let interim = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) finalText += r[0].transcript + " "; else interim += r[0].transcript; } tr.textContent = (finalText + interim).trim(); };
          recog.onend = () => { if (on) try { recog.start(); } catch (e) {} };
          try { recog.start(); } catch (e) {}
        }
        on = true; t0 = Date.now(); rec.classList.add("on"); rec.textContent = "■"; status.textContent = "Recording… press ■ to stop.";
        iv = setInterval(() => { const left = Math.max(0, a.seconds - Math.floor((Date.now() - t0) / 1000)); timer.textContent = `0:${String(left).padStart(2, "0")}`.replace("0:60", "1:00"); if (!left) stop(); }, 250);
      }
      function stop() {
        if (!on) return; on = false; clearInterval(iv); rec.classList.remove("on"); rec.textContent = "🎙";
        try { recog && recog.stop(); } catch (e) {} try { media && media.state !== "inactive" && media.stop(); } catch (e) {}
        box._secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
        setTimeout(() => { if (!tr.textContent.trim() && SR) { typed.classList.remove("hide"); status.textContent = "We couldn't hear words. Try again, or type what you said."; } else status.textContent = `Recorded ${box._secs} seconds. Listen to yourself and get feedback.`; fbBtn.classList.remove("hide"); }, 700);
      }
      rec.onclick = () => on ? stop() : start();
      fbBtn.onclick = async () => {
        const text = (tr.textContent.trim() && tr.textContent !== "Your words will appear here…") ? tr.textContent.trim() : typed.value.trim();
        if ((text.match(/\S+/g) || []).length < 5) return toast("Speak (or type) a little more first.");
        const secs = box._secs || a.seconds; const wpm = Math.round((text.match(/\S+/g) || []).length / (secs / 60));
        fbBtn.disabled = true; fbBtn.textContent = "Analyzing…";
        const res = await AI.evaluateText("speaking", text, a.checklist, { spoken: true, wpm, seconds: secs, prompt: a.prompt });
        fbBtn.disabled = false; fbBtn.textContent = "Get feedback";
        out.innerHTML = ""; out.append(Feedback(res, a.checklist, "Speaking feedback", h("div", { class: "row wrapflex", style: "margin:6px 0 10px" },
          h("span", { class: "pill" }, `⏱ ${secs} s`), h("span", { class: "pill" }, `🗣 ${res.words || 0} words`), h("span", { class: "pill" }, `≈ ${wpm} words/min`))));
        finish(a, null, null, { grade: res.grade, scores: res.scores, text, seconds: secs, wpm, engine: res.engine });
      };
    },

    selfassess(a, box) {
      const prev = (Store.act(U.id, a.id) || {}).answers || {};
      const ans = Object.assign({}, prev);
      const levels = [["yes", "Yes, I can 😀"], ["almost", "Almost 🙂"], ["no", "Not yet 😕"]];
      U.canDo.forEach((c, i) => {
        const opts = h("div", { class: "opts" });
        levels.forEach(([v, l]) => { const b = h("button", { class: "opt" + (ans[i] === v ? " sel" : ""), onclick: () => { ans[i] = v; [...opts.children].forEach(x => x.classList.remove("sel")); b.classList.add("sel"); if (Object.keys(ans).length === U.canDo.length) finish(a, Object.values(ans).filter(x => x === "yes").length, U.canDo.length, { answers: ans }); } }, l); opts.append(b); });
        box.append(h("div", { class: "sa" }, h("div", {}, h("b", {}, c.en), h("div", { class: "es" }, c.es)), opts));
      });
    },

    profile(a, box) {
      const prev = (Store.act(U.id, a.id) || {}).data || {};
      const F = [["name", "Full name", C.studentName || ""], ["headline", "Headline · your job or studies | what interests you", "Business Administration student | Interested in logistics"], ["city", "City", "Cartagena, Colombia"], ["langs", "Languages", "Spanish (native) · English (A2)"], ["about", "About me (2–3 sentences)", "I'm a Business Administration student. I'm from Sincelejo and I live in Cartagena. I like teamwork and I'm learning English for my career."]];
      const vals = {}; const inputs = {};
      const form = h("div", {});
      const card = h("div", { class: "pcard" });
      const draw = () => {
        card.innerHTML = "";
        card.append(h("div", { class: "cov" }), h("div", { class: "pb" }, h("div", { class: "pav" }, initials(vals.name || "?")), h("h3", {}, vals.name || "Your name"),
          h("div", { class: "hl" }, vals.headline || "Your headline"), h("div", { class: "small muted", style: "margin:4px 0 10px" }, "📍 " + (vals.city || "City") + " · 🗣 " + (vals.langs || "Languages")),
          h("div", { style: "border-top:1px solid var(--line);padding-top:10px" }, h("b", { class: "small" }, "About"), h("p", { style: "font-size:14px;margin-top:4px" }, vals.about || "…"))));
      };
      F.forEach(([k, l, ph]) => {
        vals[k] = prev[k] || (k === "name" ? ph : "");
        const inp = k === "about" ? h("textarea", { rows: 3, placeholder: ph }) : h("input", { placeholder: ph });
        inp.value = vals[k]; inp.oninput = () => { vals[k] = inp.value; draw(); }; inputs[k] = inp;
        form.append(h("div", { class: "field" }, h("label", {}, l), inp));
      });
      form.append(h("button", { class: "btn", onclick: () => {
        if (!vals.name || !vals.headline) return toast("Add at least your name and headline.");
        const errs = Evaluator.grammarCheck([vals.headline, vals.about].join(". "), { capitals: true });
        finish(a, 1, 1, { data: Object.assign({}, vals) }); toast("Profile saved! You'll add more in Unit 2.");
        box.querySelector(".corrs")?.remove();
        if (errs.length) box.append(h("div", { class: "corrs" }, h("b", {}, "Quick check before your next step:"), ...errs.map(c => h("div", { class: "corr", html: `<s>${UI.esc(c.original)}</s> → <b>${UI.esc(c.better)}</b><div class="small muted">${c.why}</div>` }))));
      } }, "Save my profile"));
      box.append(h("p", {}, a.prompt), h("p", { class: "es" }, a.promptEs), h("div", { class: "pill gold", style: "margin-bottom:14px" }, `Project: ${U.project.name} · ${U.project.step}`), h("div", { class: "prof" }, form, h("div", {}, h("div", { class: "small muted", style: "margin-bottom:6px" }, "Preview"), card)));
      draw();
    }
  };

  /* ── retroalimentación ── */
  const CRIT = [["task", "Task / mission"], ["grammar", "Grammar"], ["vocabulary", "Vocabulary"], ["register", "Register"], ["clarity", "Clarity"]];
  function Feedback(res, checklist, title, extra) {
    const f = h("div", { class: "fb" });
    f.append(h("div", { class: "top" },
      h("div", {}, h("h3", { style: "margin:0" }, title), h("div", { class: "engine" }, res.engine === "ai" ? "🤖 Evaluated by AI (Claude)" : "⚙️ Demo mode · automatic rule-based feedback")),
      h("div", { style: "text-align:right" }, h("div", { class: "grade", html: `${(res.grade || 0).toFixed(1)}<small> / 5.0</small>` }), h("div", { class: "small muted" }, "Suggested grade · your teacher confirms it"))));
    if (extra) f.append(extra);
    const g = h("div", { class: "grid2", style: "margin-top:14px" });
    const left = h("div", {}, h("h4", {}, "Scores"), ...CRIT.map(([k, l]) => h("div", { class: "crit" }, h("span", {}, l), h("div", { class: "bar" }, h("i", { style: `width:${(res.scores[k] || 0) * 20}%` })), h("b", {}, (res.scores[k] || 0).toFixed(1)))));
    const right = h("div", {}, h("h4", {}, "Checklist"), ...checklist.map(m => h("div", { class: "mi" + (res.mission && res.mission[m.id] ? " done" : "") }, h("div", { class: "ck" }, res.mission && res.mission[m.id] ? "✓" : "✗"), h("span", { style: "text-decoration:none" }, m.label))));
    g.append(left, right); f.append(g);
    if (res.strengths && res.strengths.length) f.append(h("h4", { style: "margin-top:16px" }, "What you did well"), ...res.strengths.map(s => h("div", { class: "good", html: "✓ " + s })));
    if (res.corrections && res.corrections.length) f.append(h("h4", { style: "margin-top:16px" }, "Instead of… try…"), ...res.corrections.map(c => h("div", { class: "corr", html: `<s>${UI.esc(c.original)}</s> → <b>${UI.esc(c.better)}</b>${c.why ? `<div class="small muted">${c.why}</div>` : ""}` })));
    if (res.tip) f.append(h("div", { class: "corr", style: "border-left-color:var(--olive-500);background:var(--olive-50)", html: "💡 <b style='color:var(--olive)'>Tip:</b> " + res.tip }));
    f.append(h("p", { class: "small muted", style: "margin-top:10px" }, "You can try again as many times as you want. Your best attempt is saved for your teacher."));
    return f;
  }

  /* ── arranque ── */
  document.body.prepend(UI.topbar("unit", `${U.electiva} · ${U.electivaCode} · Unit ${U.number} · ${U.title}`));
  const root = document.getElementById("app");
  root.append(
    h("div", { class: "uhead" },
      h("div", {}, h("div", { class: "eyebrow" }, `${U.electivaCode} · Unit ${U.number} · ${U.level} · ${U.interlocutor}`), h("h1", { style: "margin:4px 0" }, U.title), h("div", { class: "muted" }, U.subtitle + " · " + U.company.description)),
      h("div", { class: "row wrapflex" }, h("span", { class: "pill" }, "⏱ " + fmtMin(U.totalMinutes)), h("span", { class: "pill gold" }, "📁 Project: " + U.project.name))),
    h("div", { class: "player" }, side, main));
  root.after(UI.footer());
  const m = location.hash.match(/#b(\d)/); cur = m ? Math.min(U.blocks.length - 1, +m[1] - 1) : 0;
  renderBlock(); refreshSide();
  if (!Store.get(`units.${U.id}.started`)) Store.set(`units.${U.id}.started`, Date.now());
})();
