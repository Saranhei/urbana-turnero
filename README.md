# Urbana · Turnero

Sistema de turnos online para **Urbana Beauty Studio** (Liniers, CABA). La clienta elige un servicio, responde unas preguntas que estiman duración y precio, acepta los avisos de contraindicaciones y las políticas, elige profesional, día y horario, y confirma con una seña del 50% si es su primera vez.

> **Estado: demo.** El flujo completo funciona, pero la agenda, la seña y los avisos a la clienta están **simulados** en el navegador. La conexión real con Google Calendar, Mercado Pago y WhatsApp es la fase 2 (ver [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)).

## Probarlo en tu compu

Necesitás Node 20 o más nuevo.

```bash
npm install
npm run dev      # abre http://localhost:5173
npm test         # reglas de precios, horarios y validaciones
npm run build    # genera dist/ para publicar
```

Para ver el botón de WhatsApp funcionando, copiá `.env.example` como `.env.local` y completá `VITE_WHATSAPP_NUMBER`.

## Publicar la demo

**GitHub Pages** (gratis, repo público):
1. En el repo: *Settings → Pages → Source: GitHub Actions*.
2. (Opcional) *Settings → Secrets and variables → Actions → Variables*: crear `VITE_WHATSAPP_NUMBER`.
3. Cada push a `main` publica en `https://<usuario>.github.io/urbana-turnero/`.

**Netlify** (sirve también para la fase 2, porque corre funciones de Node):
1. *Add new site → Import from GitHub* y elegir el repo. Netlify lee `netlify.toml`.
2. Cargar `VITE_WHATSAPP_NUMBER` en *Site configuration → Environment variables*.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Catálogo: servicios, preguntas, precios, duraciones, avisos, políticas | [`src/data/catalog.js`](src/data/catalog.js) |
| Reglas: precio, duración, seña, preguntas visibles, avisos | [`src/domain/quote.js`](src/domain/quote.js) |
| Horarios libres | [`src/domain/slots.js`](src/domain/slots.js) |
| Validación de nombre, email y teléfono | [`src/domain/contact.js`](src/domain/contact.js) |
| API simulada (agenda, reservas, seña) | [`src/api/demo.js`](src/api/demo.js) |
| Pantallas | [`src/App.jsx`](src/App.jsx) y [`src/components/`](src/components) |

## Documentación

- [Casos de uso](docs/CASOS_DE_USO.md): qué puede hacer la clienta y qué pasa en cada caso.
- [Arquitectura](docs/ARQUITECTURA.md): cómo está armado y cómo se conecta el backend real.
- [Catálogo](docs/CATALOGO.md): cómo editar servicios y preguntas, y qué datos faltan confirmar.
- [Seguridad](docs/SEGURIDAD.md): credenciales, datos personales y validaciones.
- [Google Calendar](docs/GOOGLE_CALENDAR.md): cómo conectar el calendario de Urbana (paso a paso).
