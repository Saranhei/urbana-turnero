/**
 * Catálogo de Urbana Beauty Studio (precios Nov–Dic).
 *
 * Todo lo que ve la clienta sale de este archivo: categorías, servicios,
 * preguntas, precios, duraciones y avisos (popups). Para cambiar un precio o
 * agregar una pregunta no hace falta tocar componentes. Ver docs/CATALOGO.md.
 *
 * Unidades: precios en pesos (precio de LISTA), duraciones en minutos.
 * Las duraciones marcadas como ESTIMADAS deben confirmarlas las chicas.
 *
 * Esquema de una pregunta:
 *   { id, label, help?, type: 'radio' | 'check' | 'count',
 *     options?: [{ value, label, help?, price?, minutes?, block? }],
 *     unit?: { price, minutes }, max?,          // solo type 'count'
 *     showIf?: { q: 'idPregunta', in: ['valor', ...] },
 *     absolute?: true,   // el precio de la opción es el total, no un adicional
 *     warning?: { value: 'valor', warning: 'idAviso' } }  // popup según respuesta
 *
 * `price` y `minutes` pueden ser un número o { by: 'idPregunta', values: {...} }
 * cuando dependen de otra respuesta (ej. primera sesión vs. retoque).
 */

// ---------------------------------------------------------------------------
// Avisos (popups). `ack` es el texto del check obligatorio.
// ---------------------------------------------------------------------------
export const WARNINGS = {
  microContraindicaciones: {
    title: 'Antes de reservar: contraindicaciones',
    intro:
      'La micropigmentación puede estar contraindicada o requerir autorización médica en determinadas situaciones, entre ellas:',
    items: [
      'Embarazo o período de lactancia',
      'Tratamientos con anticoagulantes',
      'Quimioterapia o radioterapia',
      'Diabetes o dependencia de insulina',
      'Úlceras o lesiones en la zona',
      'Infección local activa',
      'Psoriasis o urticaria activa en la zona',
      'Quemaduras faciales que no se hayan regenerado por completo',
      'VIH',
      'Hepatitis B o C',
    ],
    outro:
      'Si tenés alguna condición médica, tomás medicación o tenés un trabajo previo de micropigmentación, consultanos antes de reservar para evaluar tu caso.',
    ack: 'Leí las contraindicaciones. No estoy en ninguna de estas situaciones, o ya lo consulté con Anto.',
    whatsapp: true,
  },
  microTrabajoPrevio: {
    title: 'Tenés un trabajo previo',
    intro:
      'Antes de reservar necesitamos ver cómo está. Mandanos una foto o video de la zona por WhatsApp para que Anto te asesore.',
    ack: 'Ya le mandé fotos a Anto y lo conversamos.',
    whatsapp: true,
  },
  microCejasSesiones: {
    title: 'El procedimiento consta de 2 sesiones',
    items: [
      'Primera sesión: diseño personalizado + primera pigmentación.',
      'Sesión de retoque: aproximadamente a las 4 semanas. Es fundamental para perfeccionar y fijar el resultado.',
      'La primera sesión incluye un bálsamo regenerador para el cuidado de tu micropigmentación.',
      'Duración aproximada del resultado: 12 a 18 meses, según tu piel y los cuidados.',
    ],
    ack: 'Entiendo que el tratamiento lleva 2 sesiones.',
  },
  microLabios: {
    title: 'Sobre la micropigmentación de labios',
    items: [
      'Sin efecto relleno: se trabaja el color y la definición, no se aumenta el volumen.',
      'La inflamación inicial suele bajar considerablemente luego de aproximadamente 6 horas.',
      'La cantidad de sesiones varía según cada labio. En muchos casos se recomiendan 3 sesiones o más.',
      'Duración aproximada: 12 a 24 meses.',
    ],
    ack: 'Leí cómo es el tratamiento de labios.',
  },
  microParpados: {
    title: 'Sobre la micropigmentación de párpados',
    items: [
      'Se realiza en un mínimo de 2 sesiones para garantizar resultados duraderos.',
      'Utilizamos anestesia tópica y todas las medidas de seguridad.',
      'Duración aproximada: 2 a 3 años.',
    ],
    ack: 'Entiendo que el tratamiento lleva al menos 2 sesiones.',
  },
  bronceadoContraindicaciones: {
    title: 'Importante antes del bronceado',
    items: [
      'No realizamos la sesión si tenés la piel irritada, lastimada o con quemaduras solares.',
      'Si tenés antecedentes de alergias o piel muy sensible, recomendamos una evaluación previa o una prueba de tolerancia.',
      'Si tuviste reacciones alérgicas importantes, es preferible evitarlo.',
      'Apto embarazo y lactancia (uso externo), con recomendación de consultar antes con tu médico.',
      'El bronceado artificial no reemplaza al protector solar ni protege de los rayos UV.',
    ],
    ack: 'Leí las indicaciones y mi piel está sana, sin irritaciones.',
    whatsapp: true,
  },
  bronceadoPreparacion: {
    title: 'Cómo venir al turno',
    items: [
      'Exfoliá todo el cuerpo 24 h antes.',
      'Si necesitás depilarte o rasurarte, hacelo 24 h antes.',
      'Hacete manicura y pedicura antes.',
      'Vení con la piel limpia y seca, sin cremas, aceites, perfumes ni desodorante.',
      'Usá ropa holgada y oscura.',
    ],
    ack: 'Leí cómo prepararme.',
  },
}

// ---------------------------------------------------------------------------
// Políticas que se aceptan antes de confirmar cualquier turno.
// ---------------------------------------------------------------------------
export const POLICIES = {
  title: 'Respeto y responsabilidad',
  items: [
    'Tenemos 10 minutos de tolerancia.',
    'La seña garantiza tu turno: no es un pago adelantado, es la confirmación de tu compromiso.',
    'Si llegás tarde y no podemos realizar el servicio, la seña se pierde.',
    'Las reprogramaciones pueden hacerse con hasta 48 h hábiles de anticipación (martes a sábados hasta las 18 h).',
    'Si cancelás un día antes del turno, se abona el 50% del valor del servicio.',
    'Si cancelás el mismo día del turno, se abona el 100% del valor del servicio.',
    'Las cancelaciones o reprogramaciones de domingo y lunes no entran en ese plazo: esos días no hay atención telefónica.',
  ],
  ack: 'Leí y acepto las políticas de turnos y cancelación.',
}

// ---------------------------------------------------------------------------
// Preguntas reutilizables
// ---------------------------------------------------------------------------
const primeraVez = {
  id: 'primeraVez',
  label: '¿Es tu primera vez atendiéndote en Urbana?',
  type: 'radio',
  options: [
    { value: 'si', label: 'Sí, es mi primera vez' },
    { value: 'no', label: 'No, ya vine antes' },
  ],
}

const REMOCION_UNAS = 12000 // "Remoción acrílico/gel (para colocar)"

function intakeUnas() {
  return [
    primeraVez,
    {
      id: 'algunaVezUnas',
      label: '¿Alguna vez te hiciste las uñas?',
      type: 'radio',
      showIf: { q: 'primeraVez', in: ['si'] },
      options: [
        { value: 'si', label: 'Sí' },
        { value: 'no', label: 'No, nunca' },
      ],
    },
    {
      id: 'tieneTrabajoUnas',
      label: '¿Tenés algo hecho en las manos ahora?',
      type: 'radio',
      showIf: { q: 'primeraVez', in: ['si'] },
      options: [
        { value: 'si', label: 'Sí' },
        { value: 'no', label: 'No, vengo con las uñas naturales' },
      ],
    },
    {
      id: 'removerUnas',
      label: '¿Hay que remover un trabajo hecho por otra persona?',
      type: 'radio',
      showIf: { q: 'tieneTrabajoUnas', in: ['si'] },
      options: [
        { value: 'si', label: 'Sí, hay que sacarlo' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'tipoTrabajoUnas',
      label: '¿Qué tipo de trabajo es?',
      help: 'Se suma la remoción para colocar el nuevo.',
      type: 'radio',
      showIf: { q: 'removerUnas', in: ['si'] },
      options: [
        { value: 'semi', label: 'Esmaltado semipermanente', price: REMOCION_UNAS, minutes: 15 },
        { value: 'gel', label: 'Nivelación en gel o soft gel', price: REMOCION_UNAS, minutes: 20 },
        { value: 'capping', label: 'Capping acrílico', price: REMOCION_UNAS, minutes: 25 },
        { value: 'esculpidas', label: 'Esculpidas acrílicas', price: REMOCION_UNAS, minutes: 30 },
        { value: 'nose', label: 'No sé', price: REMOCION_UNAS, minutes: 30 },
      ],
    },
  ]
}

const decoracionManos = [
  {
    id: 'decoSimple',
    label: 'Uñas con decoración simple',
    help: 'French, glitter, polvo aurora o chrome, baby color…',
    type: 'count',
    max: 10,
    unit: { price: 480, minutes: 3 },
  },
  {
    id: 'decoCompleja',
    label: 'Uñas con decoración compleja',
    help: 'Nail art, encapsulados, baby boomer, pedrería, dijes…',
    type: 'count',
    max: 10,
    unit: { price: 960, minutes: 6 },
  },
]

// --- Pestañas --------------------------------------------------------------
const ESTILOS_PESTANAS = [
  // [value, label, precio set, precio service, minutos set]
  ['clasicas', 'Clásicas (1D)', 48000, 40800, 120],
  ['natural', 'Natural (Art 3–4D)', 50400, 43200, 150],
  ['wet', 'Wet effect (Art 3D)', 50400, 43200, 150],
  ['marrones', 'Marrones', 56000, 45600, 150],
  ['hawaiano', 'Hawaiano (Tech 3D)', 50400, 43200, 150],
  ['foxy', 'Foxy (Tech 3 LU)', 50400, 43200, 150],
  ['miami', 'Vol Miami (Tech 4D)', 52000, 45600, 150],
  ['hollywood', 'Hollywood (Tech 5D)', 49200, 45600, 180],
  ['anime', 'Anime effect (Tech + spike)', 51600, 48000, 180],
]

function estiloPestanas(kind) {
  const options = ESTILOS_PESTANAS.map(([value, label, set, service, minutes]) => ({
    value,
    label,
    price: kind === 'set' ? set : service,
    minutes: kind === 'set' ? minutes : 90,
  }))
  if (kind === 'set') {
    options.push({
      value: 'nose',
      label: 'No sé, lo definimos juntas en el turno',
      help: 'Calculamos con un precio estimado; el final depende del diseño.',
      price: 50400,
      minutes: 150,
    })
  }
  return {
    id: 'estilo',
    absolute: true,
    label: kind === 'set' ? '¿Qué diseño te gustaría?' : '¿Qué diseño tenés puesto?',
    type: 'radio',
    options,
  }
}

const intakePestanas = [
  primeraVez,
  {
    id: 'algunaVezPestanas',
    label: '¿Alguna vez te hiciste extensiones de pestañas?',
    type: 'radio',
    showIf: { q: 'primeraVez', in: ['si'] },
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'no', label: 'No, nunca' },
    ],
  },
  {
    id: 'tienePestanas',
    label: '¿Tenés extensiones puestas ahora?',
    type: 'radio',
    showIf: { q: 'primeraVez', in: ['si'] },
    options: [
      { value: 'si', label: 'Sí' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    id: 'removerPestanas',
    label: '¿Hay que remover un trabajo hecho por otra persona?',
    type: 'radio',
    showIf: { q: 'tienePestanas', in: ['si'] },
    options: [
      { value: 'si', label: 'Sí, hay que sacarlas' },
      { value: 'no', label: 'No' },
    ],
  },
  {
    id: 'tecnicaPrevia',
    label: '¿Qué técnica tenés puesta?',
    help: 'Se suma la remoción para colocar otro set.',
    type: 'radio',
    showIf: { q: 'removerPestanas', in: ['si'] },
    options: [
      { value: 'ppp', label: 'Pelo por pelo / clásicas' },
      { value: 'humedo', label: 'Efecto húmedo (wet)' },
      { value: 'rimel', label: 'Efecto rímel' },
      { value: 'foxy', label: 'Foxy' },
      { value: 'tecno', label: 'Tecnológicas (hawaiano, Miami, Hollywood, anime)' },
      { value: 'volNatural', label: 'Volumen natural' },
      { value: 'volRuso', label: 'Volumen ruso' },
      { value: '3d', label: '3D' },
      { value: 'nose', label: 'No sé' },
    ].map((o) => ({ ...o, price: 12000, minutes: 20 })),
  },
]

const extrasPestanas = {
  id: 'extras',
  label: '¿Querés sumar algo?',
  type: 'check',
  options: [
    { value: 'inferiores', label: 'Pestañas inferiores', price: 9600, minutes: 15 },
    { value: 'touchColor', label: 'Touch color', price: 12000, minutes: 10 },
    { value: 'epiCejas', label: 'Mantenimiento de epilación de cejas', price: 10800, minutes: 15 },
    { value: 'laminadoCejas', label: 'Laminado de cejas (incluye monodosis de keratina)', price: 24000, minutes: 40 },
  ],
}

// --- Micropigmentación -----------------------------------------------------
function sesionMicro() {
  return [
    {
      id: 'sesion',
      label: '¿Qué sesión es?',
      type: 'radio',
      options: [
        { value: 'primera', label: 'Primera sesión' },
        { value: 'retoque', label: 'Retoque (3 a 4 semanas después)' },
      ],
    },
    {
      id: 'primeraEnUrbana',
      label: '¿La primera sesión te la hiciste en Urbana?',
      type: 'radio',
      showIf: { q: 'sesion', in: ['retoque'] },
      options: [
        { value: 'si', label: 'Sí' },
        {
          value: 'no',
          label: 'No, en otro lugar',
          block: 'Para retocar un trabajo hecho en otro lugar, Anto primero tiene que verlo. Escribinos por WhatsApp con una foto.',
        },
      ],
    },
    {
      id: 'trabajoPrevio',
      label: '¿Tenés un trabajo previo de micropigmentación en la zona?',
      type: 'radio',
      showIf: { q: 'sesion', in: ['primera'] },
      warning: { value: 'si', warning: 'microTrabajoPrevio' },
      options: [
        { value: 'no', label: 'No' },
        { value: 'si', label: 'Sí' },
      ],
    },
  ]
}

/** Precio/duración según la sesión elegida. */
const bySesion = (primera, retoque) => ({ by: 'sesion', values: { primera, retoque } })

// ---------------------------------------------------------------------------
// Profesionales. `schedule`: día de la semana (0 = domingo) → [desde, hasta] en horas.
// ---------------------------------------------------------------------------
const LUN_A_SAB = { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 18] }

export const PROFESSIONALS = [
  { id: 'angie', name: 'Angie', schedule: LUN_A_SAB },
  { id: 'anto', name: 'Anto', schedule: LUN_A_SAB },
  { id: 'naty', name: 'Naty', schedule: { 6: [9, 18] } },
]

// ---------------------------------------------------------------------------
// Categorías y servicios
// ---------------------------------------------------------------------------
export const CATEGORIES = [
  {
    id: 'pestanas',
    name: 'Pestañas',
    blurb: 'Extensiones, service y lifting.',
    image: 'img/lifting.jpg',
    services: [
      {
        id: 'pestanas-set',
        name: 'Extensiones · set nuevo',
        description: 'Diseños personalizados que se adaptan a tus pestañas naturales y a la forma de tus ojos.',
        pros: ['anto', 'naty'],
        price: 0,
        minutes: 0,
        questions: [...intakePestanas, estiloPestanas('set'), extrasPestanas],
      },
      {
        id: 'pestanas-service',
        name: 'Service de extensiones',
        description: 'Cada 15 a 21 días, con un mínimo de 40% de retención.',
        pros: ['anto', 'naty'],
        price: 0,
        minutes: 0,
        questions: [
          {
            id: 'condicionService',
            label: '¿Tu set se hizo en Urbana hace 21 días o menos y conserva al menos el 40%?',
            type: 'radio',
            options: [
              { value: 'si', label: 'Sí' },
              {
                value: 'no',
                label: 'No',
                block: 'En ese caso corresponde un set nuevo. Volvé atrás y elegí "Extensiones · set nuevo".',
              },
            ],
          },
          estiloPestanas('service'),
          extrasPestanas,
        ],
      },
      {
        id: 'lifting',
        name: 'Lifting + tinte + nutrición + hidratación',
        description: 'Incluye monodosis de nutrición para tu casa.',
        pros: ['anto', 'naty'],
        price: 40800,
        minutes: 60, // ESTIMADA
        questions: [
          primeraVez,
          {
            id: 'tienePestanas',
            label: '¿Tenés extensiones puestas ahora?',
            help: 'Si tenés, se suma la remoción.',
            type: 'radio',
            showIf: { q: 'primeraVez', in: ['si'] },
            options: [
              { value: 'no', label: 'No' },
              { value: 'si', label: 'Sí, hay que sacarlas', price: 24000, minutes: 30 },
            ],
          },
          {
            id: 'extras',
            label: '¿Querés sumar algo?',
            type: 'check',
            options: extrasPestanas.options.slice(2),
          },
        ],
      },
      {
        id: 'pestanas-remocion',
        name: 'Remoción de extensiones',
        pros: ['anto', 'naty'],
        price: 24000,
        minutes: 30, // ESTIMADA
        questions: [],
      },
    ],
  },
  {
    id: 'unas',
    name: 'Uñas',
    blurb: 'Gel, capping, esculpidas y pies. Con Angie.',
    services: [
      {
        id: 'unas-nivelacion',
        name: 'Nivelación en gel + semipermanente',
        description: 'Nivelación con gel sobre la uña natural, terminada en semipermanente. Dura 15 a 21 días.',
        pros: ['angie'],
        price: 38400,
        minutes: 60,
        questions: [...intakeUnas(), ...decoracionManos],
      },
      {
        id: 'unas-capping',
        name: 'Capping acrílico',
        description: 'Fina capa de acrílico sobre la uña natural para dar resistencia, terminada en semipermanente.',
        pros: ['angie'],
        price: 43000,
        minutes: 90,
        questions: [...intakeUnas(), ...decoracionManos],
      },
      {
        id: 'unas-esculpidas',
        name: 'Esculpidas acrílicas',
        description: 'En el largo y formato que quieras, con distintas opciones de decoración.',
        pros: ['angie'],
        price: 50400,
        minutes: 90,
        questions: [
          ...intakeUnas(),
          {
            id: 'largo',
            label: '¿Qué largo querés?',
            type: 'radio',
            options: [
              { value: 'corto', label: 'Largo N° 1, 2 o 3' },
              { value: 'largo', label: 'Largo N° 4, 5 o 6', price: 6000, minutes: 30 },
            ],
          },
          ...decoracionManos,
        ],
      },
      {
        id: 'unas-softgel',
        name: 'Soft gel',
        pros: ['angie'],
        price: 50400,
        minutes: 90, // ESTIMADA
        questions: [...intakeUnas(), ...decoracionManos],
      },
      {
        id: 'unas-service',
        name: 'Service acrílico (15/21 días)',
        pros: ['angie'],
        price: 43200,
        minutes: 90, // ESTIMADA
        questions: [...decoracionManos],
      },
      {
        id: 'unas-remocion',
        name: 'Remoción acrílico/gel + belleza de manos',
        pros: ['angie'],
        price: 26000,
        minutes: 45, // ESTIMADA
        questions: [],
      },
      {
        id: 'unas-retoque',
        name: 'Retoque de 1 o 2 uñas',
        description: 'Arreglo por accidente fuera de la garantía de 3 días.',
        pros: ['angie'],
        price: 20400,
        minutes: 30,
        questions: [],
      },
      {
        id: 'pies-semi',
        name: 'Belleza de pies + esmaltado semi',
        pros: ['angie'],
        price: 38400,
        minutes: 60, // ESTIMADA
        questions: [
          {
            id: 'decoPies',
            label: 'Uñas con decoración',
            help: 'French, strass, nail art o pigmento.',
            type: 'count',
            max: 10,
            unit: { price: 240, minutes: 3 },
          },
        ],
      },
      {
        id: 'pies-remocion',
        name: 'Remoción semi de pies + belleza',
        pros: ['angie'],
        price: 26000,
        minutes: 45, // ESTIMADA
        questions: [],
      },
    ],
  },
  {
    id: 'micro',
    name: 'Micro\u00ADpigmentación',
    blurb: 'Cejas, labios, párpados y pecas. Con Anto.',
    services: [
      {
        id: 'micro-cejas',
        name: 'Micropigmentación de cejas',
        description: 'Técnica semipermanente, con diseño 100% personalizado. Dura 12 a 18 meses.',
        pros: ['anto'],
        price: 0,
        minutes: 0,
        warnings: ['microContraindicaciones', 'microCejasSesiones'],
        questions: [
          ...sesionMicro(),
          {
            id: 'tecnica',
            absolute: true,
            label: '¿Qué técnica te interesa?',
            help: 'No hace falta decidirlo antes: en el turno vemos juntas cuál te queda mejor.',
            type: 'radio',
            options: [
              { value: 'microblading', label: 'Microblading', help: 'Trazos hiperrealistas que imitan el pelo.', price: bySesion(144000, 72000), minutes: bySesion(150, 90) },
              { value: 'shading', label: 'Shading / shadow brows', help: 'Efecto maquillado y esfumado.', price: bySesion(144000, 72000), minutes: bySesion(150, 90) },
              { value: 'combinadas', label: 'Combinadas / híbridas', help: 'Microblading + shading.', price: bySesion(180000, 90000), minutes: bySesion(180, 90) },
              { value: 'nose', label: 'No sé, lo definimos juntas', help: 'Calculamos desde el precio base.', price: bySesion(144000, 72000), minutes: bySesion(180, 90) },
            ],
          },
        ],
      },
      {
        id: 'micro-labios',
        name: 'Micropigmentación de labios',
        description: 'Corrige, define y realza el tono de los labios, sin efecto relleno.',
        pros: ['anto'],
        price: bySesion(180000, 100000),
        minutes: bySesion(150, 90), // ESTIMADA
        warnings: ['microContraindicaciones', 'microLabios'],
        questions: sesionMicro(),
      },
      {
        id: 'micro-parpados',
        name: 'Lash line y delineado',
        description: 'Realzá tu mirada y ahorrá tiempo todas las mañanas.',
        pros: ['anto'],
        price: bySesion(129000, 66000),
        minutes: bySesion(120, 75), // ESTIMADA
        warnings: ['microContraindicaciones', 'microParpados'],
        questions: [
          ...sesionMicro(),
          {
            id: 'estiloDelineado',
            label: '¿Qué estilo te gustaría?',
            type: 'radio',
            options: [
              { value: 'lashline', label: 'Lash line' },
              { value: 'cola', label: 'Delineado con cola' },
              { value: 'esfumado', label: 'Delineado esfumado' },
              { value: 'nose', label: 'No sé, lo vemos juntas' },
            ],
          },
        ],
      },
      {
        id: 'micro-pecas',
        name: 'Pecas',
        pros: ['anto'],
        price: bySesion(72000, 48000),
        minutes: bySesion(90, 60), // ESTIMADA
        warnings: ['microContraindicaciones'],
        questions: sesionMicro(),
      },
      {
        id: 'micro-capilar',
        name: 'Micropigmentación capilar',
        description: 'Se presupuesta según cada caso.',
        pros: ['anto'],
        consultOnly: true,
      },
    ],
  },
  {
    id: 'cejas',
    name: 'Cejas',
    blurb: 'Diseño, perfilado, tinte y laminado. Con Anto.',
    services: [
      { id: 'cejas-diseno', name: 'Diseño + epilación con pinza', pros: ['anto'], price: 24000, minutes: 30, questions: [] },
      { id: 'cejas-mant', name: 'Mantenimiento de epilación (21 días)', pros: ['anto'], price: 18000, minutes: 20, questions: [] },
      { id: 'cejas-tinte', name: 'Epilación + tinte', pros: ['anto'], price: 30000, minutes: 40, questions: [] },
      { id: 'cejas-laminado', name: 'Laminado + epilación + nutrición + hidratación', description: 'Incluye monodosis de keratina para tu casa.', pros: ['anto'], price: 36000, minutes: 60, questions: [] },
      { id: 'cejas-laminado-tinte', name: 'Laminado + epilación + tinte', description: 'Incluye monodosis de keratina para tu casa.', pros: ['anto'], price: 42000, minutes: 60, questions: [] },
      { id: 'cejas-nutricion', name: 'Nutrición + hidratación', pros: ['anto'], price: 12000, minutes: 20, questions: [] },
    ],
  },
  {
    id: 'faciales',
    name: 'Faciales',
    blurb: 'Limpiezas y tratamientos. Con Naty, los sábados.',
    services: [
      { id: 'fac-basica', name: 'Limpieza básica', pros: ['naty'], price: 40000, minutes: 60, questions: [] },
      { id: 'fac-profunda', name: 'Limpieza profunda', pros: ['naty'], price: 43000, minutes: 75, questions: [] },
      { id: 'fac-dermaplaning', name: 'Dermaplaning', pros: ['naty'], price: 45000, minutes: 60, questions: [] },
      { id: 'fac-microneedling', name: 'Microneedling', pros: ['naty'], price: 50000, minutes: 75, questions: [] },
      { id: 'fac-fullglow', name: 'Full Glow', pros: ['naty'], price: 55000, minutes: 90, questions: [] },
      { id: 'fac-hidralips', name: 'Hidra Lips', pros: ['naty'], price: 35000, minutes: 30, questions: [] },
      { id: 'fac-peeling', name: 'Peeling', pros: ['naty'], price: 45000, minutes: 60, questions: [] },
      { id: 'fac-espalda', name: 'Limpieza de espalda', pros: ['naty'], price: 45000, minutes: 75, questions: [] },
    ],
  },
  {
    id: 'bronceado',
    name: 'Bronceado orgánico',
    blurb: 'Spray tan Cannelle, de martes a viernes.',
    services: [
      {
        id: 'bronceado',
        name: 'Bronceado orgánico · cuerpo completo',
        description: 'Cannelle Zeta Plus con 14% de DHA vegetal, ácido hialurónico, aloe vera y vitamina B5. Sesión de 15 a 20 minutos.',
        pros: ['anto'],
        price: 45000,
        minutes: 30,
        days: [2, 3, 4, 5], // martes a viernes
        warnings: ['bronceadoContraindicaciones', 'bronceadoPreparacion'],
        questions: [
          {
            id: 'tono',
            label: '¿Qué tono buscás?',
            help: 'Define cuántas horas dejás actuar el producto antes de la primera ducha.',
            type: 'radio',
            options: [
              { value: 'medio', label: 'Tono medio', help: '5 horas de exposición.' },
              { value: 'intenso', label: 'Oscuro e intenso', help: '8 a 12 horas de exposición.' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'maquillaje',
    name: 'Maquillaje & peinado',
    blurb: 'Novias, quinces, invitadas, books. Con Anto.',
    image: 'img/maquillaje.jpg',
    services: [
      {
        id: 'maquillaje',
        name: 'Maquillaje y peinado en el estudio',
        description: 'Domingos y feriados: solicitá presupuesto por WhatsApp.',
        pros: ['anto'],
        price: 0,
        minutes: 0,
        // Sábados hasta las 16:30 según el catálogo.
        hours: { 6: [9, 16.5] },
        questions: [
          {
            id: 'servicio',
            absolute: true,
            label: '¿Qué necesitás?',
            type: 'radio',
            options: [
              { value: 'maquillaje', label: 'Maquillaje', price: 120000, minutes: 90 },
              { value: 'peinado', label: 'Peinado', price: 120000, minutes: 90 },
              { value: 'combo', label: 'Combo maquillaje + peinado', price: 216000, minutes: 150 },
              { value: 'clase', label: 'Clase de automaquillaje', price: 96000, minutes: 120 },
            ],
          },
          {
            id: 'evento',
            label: '¿Para qué ocasión?',
            type: 'radio',
            showIf: { q: 'servicio', in: ['maquillaje', 'peinado', 'combo'] },
            options: [
              { value: 'novia', label: 'Novia' },
              { value: 'quince', label: 'Quinceañera' },
              { value: 'madrina', label: 'Madrina o dama de honor' },
              { value: 'invitada', label: 'Invitada' },
              { value: 'produccion', label: 'Rodaje, show, video clip o book' },
            ],
          },
        ],
      },
    ],
  },
]

export const DEPOSIT_RATE = 0.5

export const STUDIO = {
  name: 'Urbana Beauty Studio',
  tagline: 'Un espacio íntimo pensado para vos',
  address: 'Av. Rivadavia 10850, 10°, Liniers, CABA',
}

export function findService(serviceId) {
  for (const category of CATEGORIES) {
    const service = category.services.find((s) => s.id === serviceId)
    if (service) return { category, service }
  }
  return null
}
