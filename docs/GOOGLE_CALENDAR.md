# Conectar Google Calendar

Todos los turnos van a **un solo calendario**, el de la cuenta de Google de Urbana (por ahora, una cuenta de prueba). Cada chica se distingue por el **color** del evento:

| Profesional | Color en Google Calendar | `colorId` |
|---|---|---|
| Anto | Rosa (Flamenco) | 4 |
| Naty | Verde (Albahaca) | 10 |
| Angie | Azul (Arándano) | 9 |

**Cómo lee la agenda el turnero**
- Un turno reservado online lleva la profesional guardada adentro del evento.
- Un evento cargado a mano cuenta para la chica de ese color. Por ejemplo, uno rosa bloquea a Anto.
- Un evento **sin color** (o de otro color) bloquea a las tres. Sirve para "estudio cerrado" o feriados.
- Un evento marcado como **Disponible**, en lugar de Ocupado, no bloquea a nadie.

**Qué crea el turnero en cada reserva**
- Un evento con el color de la chica y el título `Anto · Lifting — Sol Pérez`. Si falta la seña, el título termina en "(seña pendiente)".
- En la descripción: datos de la clienta, respuestas del formulario, total y estado de la seña.
- Si la clienta dejó email, queda como invitada y Google le manda la invitación a su calendario.

## Paso a paso (una sola vez)

Todo esto se hace con la sesión iniciada en la **cuenta de Google de Urbana**.

1. **Crear el proyecto**: https://console.cloud.google.com/projectcreate. Nombre: `Urbana Turnero`.
2. **Activar la API de Calendar**: https://console.cloud.google.com/apis/library/calendar-json.googleapis.com → *Habilitar*.
3. **Pantalla de consentimiento**: https://console.cloud.google.com/auth/overview → *Comenzar*.
   - Nombre de la app: `Urbana Turnero`. Email de asistencia: el de la cuenta.
   - Público: **Externo**.
   - En *Público* → *Usuarios de prueba*, agregar el mail de la cuenta.
4. **Credenciales**: https://console.cloud.google.com/auth/clients → *Crear cliente*.
   - Tipo: **Aplicación web**.
   - URI de redireccionamiento autorizado: `https://developers.google.com/oauthplayground`
   - Guardar el **ID de cliente** y el **secreto**. No los pegues en el código ni en el chat.
5. **Obtener el refresh token**: https://developers.google.com/oauthplayground
   - Engranaje ⚙️ → tildar *Use your own OAuth credentials* → pegar el ID y el secreto.
   - En el paso 1, escribir el scope `https://www.googleapis.com/auth/calendar.events` → *Authorize APIs* → entrar con la cuenta de Urbana → aceptar. Google avisa que la app no está verificada: es normal, porque es tu propia app.
   - En el paso 2, *Exchange authorization code for tokens* → copiar el **Refresh token**.
6. **Cargar las variables en Netlify** (*Site configuration → Environment variables*):

| Variable | Valor |
|---|---|
| `GOOGLE_CLIENT_ID` | ID de cliente del paso 4 |
| `GOOGLE_CLIENT_SECRET` | secreto del paso 4 |
| `GOOGLE_REFRESH_TOKEN` | refresh token del paso 5 |
| `GOOGLE_CALENDAR_ID` | el mail de la cuenta de Urbana |
| `DEMO_PAYMENTS` | `true` mientras no esté Mercado Pago |

7. **Volver a publicar**: *Deploys → Trigger deploy*.

> **Importante:** mientras la app esté en modo "Prueba" en Google, el refresh token **vence a los 7 días**. Para la demo alcanza. Para usarla en serio, en https://console.cloud.google.com/auth/audience tocar **Publicar app** y repetir el paso 5 una vez. Para cambiar la cuenta de prueba por la oficial, se repiten los pasos 1 a 6 con la cuenta oficial.

## Permisos

El token tiene solo el permiso `calendar.events`: ver y crear eventos. No puede leer el mail ni el Drive de la cuenta, ni borrar calendarios.
