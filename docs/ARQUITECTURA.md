# Arquitectura

## Hoy (demo)

```
React (Vite) ──► src/api/demo.js ──► localStorage del navegador
     │
     ├─ src/data/catalog.js   catálogo como datos
     └─ src/domain/*.js       reglas puras (precio, duración, horarios, validaciones)
```

- **Sin backend.** La demo corre entera en el navegador y se publica como sitio estático (GitHub Pages o Netlify).
- **El catálogo es datos.** Las pantallas no conocen ningún servicio en particular: el formulario se genera a partir de `catalog.js`.
- **Las reglas son funciones puras** en `src/domain`, testeadas con Vitest (`npm test`). El backend va a importar estos mismos archivos, así no hay dos cálculos distintos de precio o duración.
- **La API tiene una interfaz fija** (`getDays`, `getSlots`, `createBooking`). La demo la implementa con datos inventados. La versión real va a tener la misma forma, así que las pantallas no cambian.

### Flujo de pantallas (`App.jsx`)

`home → services → questions → (popups) → schedule → contact → done`

El estado de todo el flujo vive en `App`. Cada paso es un componente:

| Componente | Responsabilidad |
|---|---|
| `Questions` | Muestra las preguntas visibles según las respuestas |
| `WarningModal` | Popup de aviso con check obligatorio |
| `Schedule` | Profesional, día y horario, pedidos a la API |
| `ContactStep` | Datos de contacto y políticas, con validación |
| `DoneStep` | Seña o confirmación |

## Google Calendar (ya implementado, falta conectar credenciales)

En Netlify, con `VITE_API_MODE=live`, la app usa `src/api/http.js`, que llama a:

| Función | Qué hace |
|---|---|
| `GET /api/availability` | Lee los eventos del calendario y calcula días y horarios libres por chica |
| `POST /api/book` | Valida y recalcula todo, vuelve a mirar el calendario, decide si corresponde seña y crea el evento |
| `POST /api/confirm-deposit` | **Solo pruebas** (`DEMO_PAYMENTS=true`): marca la seña como pagada sin cobrar |

Hay un solo calendario y cada chica se distingue por color. La "primera vez" se detecta buscando en el calendario eventos confirmados con el mismo email o teléfono, así que por ahora no hace falta base de datos. Configuración: [GOOGLE_CALENDAR.md](GOOGLE_CALENDAR.md). Código: `netlify/functions/`, que reusa `src/domain` y `src/data`.

## Fase 2 (lo que falta)

```
React ──► /.netlify/functions/*  (Node)
             ├─ availability   → Google Calendar freeBusy (un calendario por chica)
             ├─ book           → valida, recalcula, crea el evento, guarda la reserva,
             │                   crea la preferencia de Mercado Pago si es primera vez
             ├─ mp-webhook     → verifica la firma, consulta el pago y confirma el turno
             └─ reminders (programada, cada hora)
                               → WhatsApp 2 días antes y libera las señas vencidas
          Supabase (Postgres): clientas, reservas, estado de la seña
```

Decisiones:

- **Netlify y no GitHub Pages en producción**: Pages solo sirve archivos estáticos, y hacen falta funciones de servidor para guardar las credenciales.
- **Un solo Google Calendar, un color por chica** (Anto rosa, Naty verde, Angie azul). La dueña autoriza una sola vez con OAuth y el refresh token queda como variable secreta en Netlify.
- **Invitación al calendario de la clienta**: se la agrega como invitada al evento (`sendUpdates=all`) y Google le manda el email. Esto requiere OAuth con la cuenta de la dueña; una service account no puede invitar sin Google Workspace.
- **Seña**: preferencia de Checkout Pro con `external_reference = id de reserva` y vencimiento a los 30 minutos. El turno solo pasa a confirmado por el **webhook**, nunca por la página de retorno, que la clienta podría abrir sin pagar.
- **WhatsApp**: API oficial de Meta (Cloud API). Requiere verificar el negocio y aprobar una plantilla de mensaje de tipo "utility"; cada mensaje tiene un costo bajo.
- **Primera vez**: se busca en la tabla de clientas por email o teléfono normalizados.
- **Doble reserva**: `book` vuelve a consultar freeBusy justo antes de crear el evento, y la tabla de reservas tiene una restricción única por profesional y horario.
