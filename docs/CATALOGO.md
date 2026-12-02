# Catálogo

Todo lo que ve la clienta sale de [`src/data/catalog.js`](../src/data/catalog.js). Precios de lista Nov–Dic, en pesos. Duraciones en minutos.

## Cómo cambiar cosas

- **Precio o duración de un servicio**: editar `price` y `minutes` del servicio.
- **Precio que depende de otra respuesta** (ej. primera sesión o retoque): `price: bySesion(144000, 72000)`.
- **Agregar una pregunta**: sumar un objeto a `questions` del servicio. Tipos: `radio` (una opción, con estrella), `check` (varias) o `count` (cantidad).
- **Mostrar una pregunta solo según otra respuesta**: `showIf: { q: 'primeraVez', in: ['si'] }`. La pregunta tiene que estar después de la que la condiciona.
- **Opción que suma precio o tiempo**: `{ value, label, price: 12000, minutes: 20 }`.
- **Opción que impide reservar online**: `block: 'motivo que ve la clienta'`.
- **Popup obligatorio**: agregar el aviso en `WARNINGS` y su id en `warnings` del servicio. Para que aparezca según una respuesta: `warning: { value: 'si', warning: 'idDelAviso' }` en la pregunta.
- **Días u horarios especiales de un servicio**: `days: [2, 3, 4, 5]` (0 = domingo) u `hours: { 6: [9, 16.5] }`.
- **Horario de una profesional**: `schedule` en `PROFESSIONALS`.
- **Profesional que tarda más**: `extraMinutes: { pestanas: 30 }` en `PROFESSIONALS` (minutos extra por categoría) y `maxMinutes: { pestanas: 120 }` para el tope.

Después de cambiar algo, correr `npm test`.

## Para confirmar con las chicas

Las duraciones marcadas `// ESTIMADA` en el código no están en el catálogo y las estimé yo:

| Servicio | Estimado |
|---|---|
| Extensiones set nuevo (Anto) | 1 h 15 (clásicas) a 1 h 30 |
| Service de extensiones (Anto) | 1 h |
| Lifting | 1 h |
| Remoción de extensiones | 30 min (+30 min si se hace antes de un lifting) |
| Remoción de un trabajo de otro salón (uñas o pestañas) | 30 min |
| Soft gel, service acrílico | 1 h 30 |
| Pies y remociones de uñas | 45 min a 1 h |
| Cejas | 20 min a 1 h |
| Faciales | 30 min (Hidra Lips) a 1 h 30 (Full Glow) |
| Micropigmentación, primera sesión | 1 h 30 (pecas) a 3 h (cejas combinadas) |
| Micropigmentación, retoque | 1 h a 1 h 30 |
| Maquillaje / peinado / combo | 1 h 30 / 1 h 30 / 2 h 30 |
| Diseño de uñas | +15 min (simple), +30 min (complejo); pies con diseño +15 min |
| Turnos de pestañas con Naty | +30 min sobre lo que tarda Anto, con tope de 2 h (remoción + aplicación) |

Otros puntos abiertos:

- **Faciales, cejas, pestañas y lifting** no tienen contraindicaciones en el catálogo. Si las chicas las usan (peeling, microneedling, laminado), se agregan como popup.
- **Hollywood** figura más barato que Vol Miami en el set ($49.200 vs. $52.000). Lo dejé como está en el catálogo, pero conviene confirmarlo.
- **Retoque de micro**: los precios dicen "3 semanas" y la descripción dice "4 semanas". En la app dice "3 a 4 semanas".
- **Días**: la app atiende de lunes a sábado, pero las políticas de cancelación hablan de martes a sábado.
