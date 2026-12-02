# TweetaX · Piloto (Electiva 1 · Unidad 1)

Plataforma de inglés de negocios de **Processa Digital Studio**. Este repositorio es el piloto: la Unidad 1 *Introductions at work* (A1+ → A2, MCER: Marco Común Europeo de Referencia), el panel docente y una página para instituciones.

| Página | Para quién |
|---|---|
| `index.html` | Inicio del estudiante: ruta de la electiva, tareas de la semana, habilidades |
| `unit.html` | Unidad 1 completa: 7 bloques, 2 h 15 min |
| `teacher.html` | Panel docente: avance, tiempo, notas sugeridas, alertas, exportar CSV |
| `about.html` | Presentación para instituciones: ficha académica y estructura |

## Dos modos

- **Modo demo (por defecto, costo 0):** el bot de Sam sigue un guion que se adapta a lo que escribe el estudiante, y la retroalimentación sale de reglas de errores típicos A1–A2. La voz y la transcripción usan funciones gratuitas del navegador (mejor en Chrome o Edge).
- **Modo IA:** el bot conversa libremente y la retroalimentación la hace Claude Haiku a través del Worker de `/worker`. Se activa poniendo la URL del Worker en `assets/js/config.js` → `aiEndpoint`.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a un repositorio (ej. `processadigitalstudio/tweetax-piloto`).
2. En GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
3. Queda en `https://processadigitalstudio.github.io/tweetax-piloto/`.

Las páginas llevan `noindex` para que no aparezcan en buscadores.

## Activar el modo IA (opcional)

Necesitas una cuenta gratuita de Cloudflare y una clave de la API de Anthropic.

```bash
cd worker
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY   # pega la clave
npx wrangler deploy                          # te da la URL del Worker
```

Luego pon esa URL en `assets/js/config.js` (`aiEndpoint`) y vuelve a subir. Si el Worker falla, la plataforma vuelve sola al modo demo.

Límites incluidos en el Worker: solo responde al dominio de GitHub Pages configurado en `ALLOWED_ORIGIN`, 12 mensajes por simulación, 600 caracteres por mensaje y respuestas cortas.

## Cómo crecer a 36 unidades

Todo el contenido de una unidad está en un solo archivo de datos: `assets/js/units/e1u1.js`. Para la Unidad 2 se copia ese archivo, se cambia el contenido y se agrega el personaje del bot en `worker/worker.js` (objeto `BOTS`).

---
Processa Digital Studio · Contenido y personajes ficticios con fines educativos.
