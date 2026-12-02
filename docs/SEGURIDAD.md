# Seguridad

## Credenciales

- **Ninguna credencial en el código.** El único valor configurable de la demo, `VITE_WHATSAPP_NUMBER`, es público (aparece en cualquier link `wa.me`) y se carga por variable de entorno.
- `.env` y `.env.*` están en `.gitignore`. Solo se sube `.env.example`, sin valores.
- **Regla de Vite**: todo lo que empieza con `VITE_` termina en el JavaScript que descarga el navegador. Las credenciales de la fase 2 (Google, Mercado Pago, WhatsApp, Supabase) **no llevan ese prefijo** y viven solo en las variables de entorno de Netlify, accesibles únicamente desde las funciones del servidor.
- El refresh token de Google se pide con el permiso mínimo (`calendar.events`), no con acceso completo a la cuenta. El mail de la cuenta de Urbana tampoco está en el código: es la variable `GOOGLE_CALENDAR_ID`.
- `/api/confirm-deposit` (marcar seña pagada sin cobrar) solo existe si `DEMO_PAYMENTS=true`. Hay que sacar esa variable cuando se conecte Mercado Pago.
- Los errores de Google se registran en el log de Netlify; a la clienta le llega un mensaje genérico.
- Para la fase 2 se usa la *service role key* de Supabase solo en el servidor. El navegador nunca habla directo con la base.

## Datos de salud

Los avisos de contraindicaciones (VIH, hepatitis, embarazo, medicación, etc.) se **muestran**, pero la app **no pregunta ni guarda** si la clienta tiene alguna de esas condiciones: solo registra que confirmó haber leído el aviso. Así no se almacenan datos sensibles de salud, que tienen protección especial en la Ley 25.326 de Protección de Datos Personales. Si la clienta tiene una duda, se la deriva a WhatsApp para hablarlo con la profesional.

## Datos personales

- Se pide lo mínimo: nombre y email o teléfono.
- En la demo, los datos quedan solo en el `localStorage` del navegador de quien prueba. El botón *Reiniciar* los borra.
- En producción: guardar email y teléfono normalizados, no exponer listados de clientas en ninguna función pública, y que la respuesta de "primera vez" no permita averiguar si un email ya es clienta (la función solo devuelve si hay que pagar seña para *esa* reserva).

## Validaciones

- **Nunca se confía en el navegador.** Al crear la reserva se vuelven a validar las respuestas, los avisos aceptados, las políticas y el contacto, y se **recalculan precio, duración y seña** con `src/domain/quote.js`. El precio que manda el cliente se ignora.
- Se verifica que el horario siga libre justo antes de reservar.
- El turno se confirma solo por el webhook de Mercado Pago, verificando la firma `x-signature` con `MP_WEBHOOK_SECRET` y consultando el pago a la API de Mercado Pago.
- Hay que limitar la cantidad de reservas por IP o por contacto (*rate limit*) en `book` para evitar que alguien llene la agenda con turnos falsos.

## Cabeceras

`netlify.toml` define una Content Security Policy estricta (solo scripts propios; fuentes de Google Fonts), `X-Frame-Options: DENY`, `nosniff` y `Referrer-Policy`. Los links externos (WhatsApp) abren con `rel="noopener noreferrer"`.
