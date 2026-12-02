/* ─────────────────────────────────────────────────────────────
   TweetaX · Configuración del piloto
   aiEndpoint vacío  → MODO DEMO: todo funciona gratis en el navegador
                       (bot guionado y evaluación por reglas).
   aiEndpoint con URL → MODO IA: el bot y la retroalimentación usan
                       Claude Haiku a través del Worker de /worker.
   ───────────────────────────────────────────────────────────── */
window.TWEETAX_CONFIG = {
  aiEndpoint: "",            // ej: "https://tweetax-ai.TU-SUBDOMINIO.workers.dev"
  speechLang: "en-US",       // idioma del reconocimiento de voz del navegador
  studentName: "Valentina Gómez" // estudiante de demostración
};
