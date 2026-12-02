# Casos de uso

Actor principal: **la clienta**, desde el celular. Actores secundarios: **las profesionales** (Angie, Anto, Naty), que ven los turnos en Google Calendar, y **la dueña**, que administra el catálogo.

## CU-01 · Reservar un turno

1. La clienta elige una categoría (Pestañas, Uñas, Micropigmentación, Cejas, Faciales, Bronceado, Maquillaje & peinado).
2. Elige el servicio. Ve el precio de lista, o "según opción" cuando depende de lo que elija.
3. Responde las preguntas del servicio (CU-02). Abajo ve en todo momento el total y la seña.
4. Si el servicio tiene avisos, los lee y los acepta (CU-03).
5. Elige profesional (o "Me da igual"), día y horario (CU-04).
6. Completa nombre y email o teléfono, y acepta las políticas (CU-05).
7. Confirma. Si es su primera vez, paga la seña (CU-06). Si ya es clienta, el turno queda confirmado directamente.

**Reglas**
- No se puede avanzar con preguntas obligatorias sin responder: se marcan en rojo.
- El precio y la duración se calculan siempre a partir del catálogo; al confirmar, se recalculan (en producción, del lado del servidor).

## CU-02 · Responder las preguntas del servicio

Las preguntas sirven para estimar **cuánto dura** el turno (y así ofrecer horarios donde realmente entra) y **cuánto cuesta**. La duración es información interna para agendar: la clienta **no la ve** en ninguna pantalla.

- **Opción única** (indicador en forma de estrella): ej. técnica de cejas, largo de las esculpidas, diseño de pestañas.
- **Varias opciones** (checkbox): extras como pestañas inferiores o laminado de cejas.

Preguntas que dependen de otras:
- **Trabajo de otro salón** (uñas y extensiones): una sola pregunta, "¿Tenés un trabajo de otro salón para remover?". Si dice que sí, se suma la remoción ($12.000 y 30 min estimados), sin importar la técnica: todo se retira igual. No se pregunta si es la primera vez en Urbana, porque una clienta habitual puede haberse atendido en otro lado entre turno y turno; y si el trabajo es de Urbana, ya va con service.
- **Diseño de uñas**: sin diseño, simple (+15 min) o complejo (+30 min). Sirve para estimar cuánto tarda Angie; la decoración se cobra por uña en el estudio, así que no suma al total online ni a la seña. En pies: sin diseño o con diseño (+15 min).
- **Lifting**: si tiene extensiones puestas, se suma la remoción, sean de Urbana o de otro salón.
- **Micropigmentación**: primera sesión o retoque (cambia precio y duración). Si es retoque, se pregunta si la primera fue en Urbana. Si es primera sesión, se pregunta si hay un trabajo previo en la zona.
- Si una respuesta oculta preguntas, las respuestas de esas preguntas dejan de contar.

**Respuestas que bloquean la reserva online** (se muestra el motivo y un botón de WhatsApp):
- Service de pestañas cuando el set no es de Urbana o tiene más de 21 días.
- Retoque de micropigmentación cuando la primera sesión se hizo en otro lugar.

## CU-03 · Leer y aceptar avisos (popups)

Antes de elegir horario, cada aviso pendiente aparece en un popup con un check de "Leí…". Sin marcarlo, el botón *Continuar* no se habilita. *Volver* (o Esc) cierra el popup y deja a la clienta en las preguntas.

| Servicio | Avisos |
|---|---|
| Micropigmentación (todas) | Contraindicaciones (embarazo, anticoagulantes, VIH, hepatitis, etc.) |
| Micro cejas | Además: el procedimiento lleva 2 sesiones, bálsamo de regalo |
| Micro labios | Además: sin efecto relleno, inflamación, 3 o más sesiones |
| Micro párpados | Además: mínimo 2 sesiones, anestesia tópica |
| Micro, con trabajo previo | Además: mandar fotos al estudio antes de reservar |
| Bronceado | Contraindicaciones de piel y alergias, y cómo prepararse |

La clienta **no declara** ninguna condición de salud: solo confirma que leyó. Ver [SEGURIDAD.md](SEGURIDAD.md).

## CU-04 · Elegir profesional, día y horario

- Si el servicio lo hacen varias (pestañas y lifting: Anto o Naty), puede elegir una o la opción conjunta "Anto o Naty". Con la opción conjunta se unen las agendas y debajo de cada horario se ve quién está libre.
- Naty tarda un poco más que Anto: sus turnos de pestañas duran 30 minutos más, con un tope de 2 h (el peor caso, remoción + aplicación). El hueco que se busca en la agenda depende de quién atiende.
- Solo se muestran días con al menos un horario libre en las próximas 4 semanas.
- Un horario se ofrece solo si el turno entero (con la duración estimada) entra antes del cierre y no pisa otro turno.
- No se ofrecen horarios con menos de 2 horas de anticipación.
- Horarios por profesional: Angie y Anto de lunes a sábado de 9 a 18; Naty solo los sábados. Bronceado solo de martes a viernes. Maquillaje los sábados hasta las 16:30.

## CU-05 · Dejar los datos y aceptar las políticas

- **Nombre**: obligatorio.
- **Email o celular**: al menos uno. Con email, el turno le llega como invitación de Google Calendar. Con celular, recibe un recordatorio por WhatsApp. Con los dos, ambas cosas.
- **Políticas**: tolerancia de 10 min, la seña se pierde si llega tarde, reprogramación con 48 h hábiles, cancelación con 1 día de anticipación (50%) o el mismo día (100%). El check es obligatorio.

## CU-06 · Pagar la seña

- Se pide **solo la primera vez** que ese email o teléfono saca turno (se compara sin importar mayúsculas, espacios ni guiones).
- Monto: 50% del **precio de lista**, redondeado a $100.
- El turno queda "pendiente de seña" y el horario se reserva 30 minutos. En producción, si no se paga en ese tiempo, el horario se libera.
- Al pagar con Mercado Pago, el turno pasa a "confirmado". En la demo el pago es simulado.
- Con el turno confirmado, la clienta puede agregarlo a su calendario: botón "Agregar a Google Calendar" (link con el evento prellenado) o archivo .ics para iPhone y Outlook. Funciona en la demo, sin backend.

## CU-07 · Pedir presupuesto (servicios sin reserva online)

Micropigmentación capilar no tiene precio fijo: en lugar de reservar, la clienta ve un botón para escribir por WhatsApp. Lo mismo vale para maquillaje en domingos o feriados.

## CU-08 · Escribir al estudio por WhatsApp

El número se configura con la variable `VITE_WHATSAPP_NUMBER`. Cada botón abre la conversación con un mensaje precargado según la situación. Los textos hablan como equipo y no nombran a nadie, para no forzar una cercanía con una clienta nueva:

| Dónde | Mensaje precargado |
|---|---|
| Ícono de WhatsApp arriba a la derecha, en todas las pantallas | "¡Hola! Quería más info sobre los servicios de Urbana." Si ya eligió un servicio, lo nombra. |
| Debajo de los horarios: "¿No encontrás un turno que se acomode? Escribinos por WhatsApp y lo coordinamos." | "¡Hola! Quería sacar turno para *servicio* (con *profesional*), pero no encontré un horario que se acomode. ¿Tienen algún otro disponible?" |
| Servicios sin reserva online (capilar) | Pide presupuesto del servicio. |
| Popups de contraindicaciones y respuestas que bloquean | Consulta antes de reservar. |

Si el número todavía no está cargado, el link abre WhatsApp con el mensaje listo para elegir a quién mandarlo.

## Pendiente para la fase 2

- CU-11 · Reprogramar o cancelar desde el link del recordatorio, aplicando la política de 48 h hábiles.
- CU-09 · La profesional ve sus turnos en su calendario, con los datos y las respuestas de la clienta en la descripción del evento.
- CU-10 · Recordatorio automático por WhatsApp 2 días antes del turno.
