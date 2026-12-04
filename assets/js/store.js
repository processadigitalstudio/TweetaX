/* Progreso del estudiante (en este navegador). */
(function () {
  const KEY = "tweetax.v1";
  let mem = {};
  function load() {
    try { mem = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { /* storage off */ }
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  load();
  /* Esquema 2: la unidad se renumeró (B02) y el tiempo se mide por actividad. Se descarta el avance anterior de la demo. */
  if (mem.schema !== 2) { mem = { schema: 2 }; save(); }
  const S = {
    get(path, def) {
      return path.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), mem) ?? def;
    },
    set(path, val) {
      const ks = path.split("."); let o = mem;
      ks.slice(0, -1).forEach(k => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k]; });
      o[ks[ks.length - 1]] = val; mem.lastActivity = Date.now(); save();
    },
    unit(id) { return S.get("units." + id, {}); },
    act(unitId, actId) { return S.get(`units.${unitId}.acts.${actId}`, null); },
    setAct(unitId, actId, data) { S.set(`units.${unitId}.acts.${actId}`, Object.assign({ at: Date.now() }, data)); },
    reset() { mem = {}; save(); },
    all() { return mem; }
  };
  window.Store = S;
})();
