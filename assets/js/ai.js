/* TweetaX · Capa de IA.
   Si config.aiEndpoint está vacío o falla, usa el modo demo (Evaluator). */
(function () {
  const C = window.TWEETAX_CONFIG || {};
  const enabled = !!C.aiEndpoint;
  async function call(task, payload) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 25000);
    try {
      const r = await fetch(C.aiEndpoint.replace(/\/$/, "") + "/" + task, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal
      });
      if (!r.ok) throw new Error("AI " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }
  window.AI = {
    enabled,
    label() { return enabled ? "AI feedback · Claude" : "Demo mode · rule-based feedback"; },
    /* history: [{role:'bot'|'me', text}] */
    async chat(botId, history, demoBot, userMsg) {
      if (enabled) {
        try { const r = await call("chat", { bot: botId, history }); if (r && r.reply) return r.reply; } catch (e) { console.warn("AI chat fallback", e); }
      }
      return demoBot.reply(userMsg);
    },
    async evaluateChat(botId, history, mission, opts = {}) {
      if (enabled) {
        try { const r = await call("evaluate", { kind: "chat", rubric: "sim", bot: botId, history, checklist: mission }); if (r && r.scores) return Object.assign(r, { engine: "ai", rubric: "sim", grade: Evaluator.weighted(r.scores, "sim") }); } catch (e) { console.warn("AI eval fallback", e); }
      }
      return Evaluator.evalChat(history.filter(h => h.role === "me").map(h => h.text), mission, opts);
    },
    async evaluateText(kind, text, checklist, opts) {
      if (enabled) {
        try { const r = await call("evaluate", { kind, rubric: opts.rubric, text, checklist, prompt: opts.prompt, seconds: opts.seconds }); if (r && r.scores) { if (opts.rubric === "speaking") r.scores.pronunciation = null; return Object.assign(r, { engine: "ai", rubric: opts.rubric, grade: Evaluator.weighted(r.scores, opts.rubric), words: (text.match(/\S+/g) || []).length }); } } catch (e) { console.warn("AI eval fallback", e); }
      }
      return Evaluator.evalText(text, checklist, opts);
    }
  };
})();
