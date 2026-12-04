/* TweetaX · Nota ponderada de la unidad y reporte por competencias (Learning Outcomes).
   Regla: sin evidencia suficiente → "Insufficient Evidence", nunca un porcentaje inventado. */
(function () {
  function code(U, b, a) { return `${U.elective}-${U.unit}-${b.id}-${a.id}`; }
  function key(b, a) { return `${b.id}-${a.id}`; }
  function allActs(U) { return U.blocks.flatMap(b => b.activities.map(a => ({ b, a, key: key(b, a), code: code(U, b, a) }))); }

  /* get(key) → datos guardados de la actividad o null */
  function unitGrade(U, get) {
    const acts = allActs(U);
    const perf = {
      reading: () => { const r = get("B02-A03"); return r ? r.score / r.max : null; },
      listening: () => { const r = get("B02-A06"); return r ? r.score / r.max : null; },
      sim: () => { const r = get("B05-A01"); return r ? r.grade / 5 : null; },
      quiz: () => { const r = get("B07-A01"); return r ? r.score / r.max : null; }
    };
    const groups = U.weights.map(w => {
      let value;
      if (w.basis === "completion") {
        const list = acts.filter(x => x.a.group === w.group);
        const done = list.filter(x => get(x.key)).length;
        value = list.length ? done / list.length : null;
        if (!done) value = null;
      } else value = perf[w.group] ? perf[w.group]() : null;
      return Object.assign({}, w, { value });
    });
    const complete = groups.every(g => g.value != null);
    const grade = Math.round(groups.reduce((s, g) => s + (g.value || 0) * g.pct, 0) / 100 * 5 * 10) / 10;
    return { groups, grade, complete };
  }

  function pct(list) { return list.length ? list.filter(Boolean).length / list.length : null; }

  function competency(U, get) {
    const quiz = get("B07-A01"), read = get("B02-A03"), listen = get("B02-A06"), sim = get("B05-A01");
    const wr = get("B06-A01"), sp = get("B06-A02"), intro = get("B04-A04"), self = (get("B07-A02") || {}).answers || {};
    const bestItems = r => r && r.attempts ? (r.attempts.slice().sort((x, y) => y.score - x.score)[0] || {}).items || [] : [];
    const qItems = bestItems(quiz);
    const simMission = sim && sim.mission ? sim.mission : null;
    const simDef = (U.blocks[4].activities[0].mission);
    const out = {};
    Object.keys(U.outcomes).forEach(lo => {
      const ev = {};
      const q = qItems.filter(i => i.lo === lo);
      if (q.length >= 2) ev.recognition = { value: pct(q.map(i => i.ok)), source: `Unit Checkpoint (${q.length} items)` };
      if (lo === "LO4") {
        const items = [...bestItems(read), ...bestItems(listen)];
        if (items.length) ev.comprehension = { value: pct(items.map(i => i.ok)), source: "Reading & Listening checks" };
      }
      if (simMission) {
        const pts = simDef.filter(m => m.lo === lo);
        if (pts.length) ev.interaction = { value: pct(pts.map(m => !!simMission[m.id])), source: "AI Simulation (written)", supported: !!sim.supported };
      }
      if (lo === "LO1") {
        const prods = [wr && wr.grade / 5, sp && sp.grade != null && sp.grade / 5].filter(x => x != null);
        if (prods.length) ev.production = { value: prods.reduce((a, b) => a + b, 0) / prods.length, source: [wr ? "Writing" : null, sp ? "Speaking" : null].filter(Boolean).join(" + ") + " (formative)" };
      }
      if (lo === "LO2" && intro) {
        const parts = [intro.written, intro.oral].filter(x => x != null);
        if (parts.length) ev.production = { value: parts.reduce((a, b) => a + b, 0) / parts.length, source: "Introduce a coworker" + (intro.oral != null ? " (written + oral)" : " (written only)") + " · formative" };
      }
      if (lo === "LO5" && wr) ev.production = { value: wr.grade / 5, source: "Writing in #general (formative)" };
      const types = Object.keys(ev);
      const nonRecognition = types.filter(t => t !== "recognition").length;
      const sufficient = types.length >= 2 && nonRecognition >= 1;
      const value = sufficient ? types.reduce((s, t) => s + ev[t].value, 0) / types.length : null;
      const selfAns = self[lo] || null;
      let note = null;
      if (sufficient && selfAns === "yes" && value < 0.7) note = "The student says “Yes, I can”, but the evidence shows difficulties. Recommend reinforcement.";
      if (sufficient && selfAns === "no" && value >= 0.8) note = "The evidence is strong, but the student does not feel confident yet.";
      if (lo === "LO2" && !(intro && intro.oral != null)) note = (note ? note + " " : "") + "No oral evidence yet: a multiple-choice answer or a written chat is not enough evidence of oral production.";
      out[lo] = { evidence: ev, sufficient, value, self: selfAns, note };
    });
    return out;
  }

  /* Tabla de competencias (estudiante y docente) */
  function table(U, comp, student) {
    const { h } = UI;
    const T = { recognition: "Recognition", comprehension: "Comprehension", production: "Production", interaction: "Interaction" };
    const S = { yes: "Yes, I can", almost: "Almost", no: "Not yet" };
    const t = h("div", {});
    Object.entries(comp).forEach(([lo, c]) => {
      t.append(h("div", { class: "lo-row" },
        h("div", { class: "lo-h" }, h("span", { class: "tag lo" }, lo), h("b", {}, U.outcomes[lo].short),
          c.sufficient ? h("span", { class: "lo-v" }, Math.round(c.value * 100) + "%") : h("span", { class: "pill gold" }, "Insufficient Evidence")),
        c.sufficient ? h("div", { class: "bar" }, h("i", { style: `width:${c.value * 100}%` })) : null,
        h("div", { class: "wrapflex small", style: "margin-top:6px" }, ...Object.keys(T).map(tp => c.evidence[tp] ? h("span", { class: "pill" }, `${T[tp]}: ${Math.round(c.evidence[tp].value * 100)}%${c.evidence[tp].supported ? " · with support" : ""}`) : h("span", { class: "pill", style: "opacity:.5" }, `${T[tp]}: —`)),
          h("span", { class: "pill gold" }, "Self: " + (S[c.self] || "—"))),
        c.note ? h("div", { class: "small", style: "margin-top:6px;color:var(--warn)" }, "" + c.note) : null));
    });
    if (student) t.append(h("p", { class: "small muted" }, "Insufficient Evidence means we need more evidence before showing a percentage. The quiz does not certify a CEFR level."));
    return t;
  }

  window.Report = { code, key, allActs, unitGrade, competency, table };
})();
