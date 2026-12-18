import type {
  Acta,
  Ambito,
  ContenidoAmbito,
  Miembro,
  Receta,
  Resena,
} from '../types/domain';

export const MIEMBROS_INICIALES: Miembro[] = [
  {
    id: 'miembro-diego',
    username: 'Diego',
    nombre: 'Diego',
    cargo: 'Socio fundador',
    biografia:
      'Miembro fundador de la ACDC. Encargado de coordinar las catas y custodiar el cuaderno de valoraciones de la asociación.',
    rol: 'admin',
    orden: 1,
    activo: true,
  },
  {
    id: 'miembro-guille',
    username: 'Guille',
    nombre: 'Guille',
    cargo: 'Socio fundador',
    biografia:
      'Miembro fundador de la ACDC. Defensor del equilibrio entre textura, punto de sal y acompañamiento clásico en barra.',
    rol: 'miembro',
    orden: 2,
    activo: true,
  },
  {
    id: 'miembro-emilio',
    username: 'Emilio',
    nombre: 'Emilio',
    cargo: 'Socio fundador',
    biografia:
      'Miembro fundador de la ACDC. Especialista en el punto justo de dorado, la calidad de la pieza y el ambiente de taberna tradicional.',
    rol: 'miembro',
    orden: 3,
    activo: true,
  },
];

/**
 * Contraseñas iniciales locales únicamente para el modo sin Supabase.
 * En producción (Supabase Auth) la autenticación se gestiona en servidor.
 */
export const CONTRASENAS_INICIALES_LOCAL: Record<string, string> = {
  'miembro-diego': 'Diego_1234',
  'miembro-guille': 'Guille_1234',
  'miembro-emilio': 'Emilio_1234',
};

export const CONTENIDOS_AMBITO_INICIALES: Record<Ambito, ContenidoAmbito> = {
  sev: {
    ambito: 'sev',
    nombreCorto: 'Sev',
    nombreCompleto: 'Sevilla',
    subtituloChicharron: 'Chicharrones de Sevilla',
    tituloPortada: 'Crónica y catálogo de los chicharrones de Sevilla',
    descripcionAsociacion:
      'La Asociación Cultural para la Degustación del Chicharrón (ACDC) nace para reivindicar, catar y dejar constancia de una de las joyas más nobles de nuestras barras y despachos tradicionales.',
    enfoqueAmbito:
      'Reunimos nuestras catas, favoritos y recetas dedicadas al chicharrón sevillano —en pella, frito en su manteca, tierno por dentro y dorado al punto— servido en papel de estraza o en plato de taberna.',
    criteriosCata: [
      'Equilibrio entre magro jugoso y tocino bien fundido.',
      'Punto de fritura, textura exterior y aroma a manteca y especias.',
      'Temperatura de servicio, corte y honestidad de la ración.',
      'Ambiente del despacho o taberna y relación calidad-precio.',
    ],
  },
  cad: {
    ambito: 'cad',
    nombreCorto: 'Cad',
    nombreCompleto: 'Cádiz',
    subtituloChicharron: 'Chicharrón de Cádiz',
    tituloPortada: 'Crónica y catálogo del chicharrón de Cádiz',
    descripcionAsociacion:
      'La Asociación Cultural para la Degustación del Chicharrón (ACDC) nace para reivindicar, catar y celebrar la tradición gastronómica del chicharrón.',
    enfoqueAmbito:
      'Recopilamos nuestras reseñas, favoritos y recetas del chicharrón de Cádiz —tanto el chicharrón especial laminado fino con limón y sal como el chicharrón tradicional en trozos dorados de freiduría y ultramarinos—.',
    criteriosCata: [
      'Finura del corte o punto exacto de fritura según la elaboración.',
      'Sazón justa, equilibrio de especias y toque de limón cuando corresponde.',
      'Frescura del producto y trato de ultramarinos, freiduría o taberna.',
      'Calidad de la pieza y relación calidad-precio.',
    ],
  },
};

/**
 * Una única entrada de ejemplo claramente etiquetada por colección.
 */
export const RESENAS_INICIALES: Resena[] = [
  {
    id: 'resena-ejemplo-sev',
    ambito: 'sev',
    slug: 'resena-de-ejemplo-sevilla',
    nombreRestaurante: 'Reseña de ejemplo (Sevilla)',
    barrioZona: 'Barrio de ejemplo',
    direccion: 'Calle de ejemplo, 1 · Sevilla',
    fechaVisita: '2026-12-18',
    precioOrientativo: '3,50 € la tapa',
    resumen:
      'Plantilla de ejemplo para mostrar la estructura de una reseña en Sevilla.',
    textoResena:
      'Esta es una reseña de ejemplo para Sevilla. Al iniciar sesión como socio puedes editarla, eliminarla o publicar nuevas reseñas reales.\n\nAquí aparecerá la crónica completa de la degustación: textura, punto de sal, acompañamiento y ambiente del local.',
    esFavorito: true,
    paraComerAlli: true,
    paraLlevar: true,
    elaboracion: 'caseros',
    esEjemplo: true,
    etiquetas: ['Ejemplo'],
    puntuaciones: [
      {
        miembroId: 'miembro-diego',
        nota: 8.5,
        comentarioBreve: 'Comentario de ejemplo.',
      },
      {
        miembroId: 'miembro-guille',
        nota: 9.0,
        comentarioBreve: 'Comentario de ejemplo.',
      },
      {
        miembroId: 'miembro-emilio',
        nota: 8.2,
        comentarioBreve: 'Comentario de ejemplo.',
      },
    ],
    creadoPor: 'miembro-diego',
    createdAt: '2026-12-18T18:00:00.000Z',
    updatedAt: '2026-12-18T18:00:00.000Z',
  },
  {
    id: 'resena-ejemplo-cad',
    ambito: 'cad',
    slug: 'resena-de-ejemplo-cadiz',
    nombreRestaurante: 'Reseña de ejemplo (Cádiz)',
    barrioZona: 'Barrio de ejemplo',
    direccion: 'Calle de ejemplo, 1 · Cádiz',
    fechaVisita: '2026-12-18',
    precioOrientativo: '4,00 € el cartucho',
    resumen:
      'Plantilla de ejemplo para mostrar la estructura de una reseña en Cádiz.',
    textoResena:
      'Esta es una reseña de ejemplo para Cádiz. Al iniciar sesión como socio puedes editarla, eliminarla o publicar nuevas reseñas reales.\n\nAquí aparecerá la crónica completa de la cata del local.',
    esFavorito: true,
    paraComerAlli: false,
    paraLlevar: true,
    elaboracion: 'externos',
    esEjemplo: true,
    etiquetas: ['Ejemplo'],
    puntuaciones: [
      {
        miembroId: 'miembro-diego',
        nota: 9.1,
        comentarioBreve: 'Comentario de ejemplo.',
      },
      {
        miembroId: 'miembro-guille',
        nota: 8.7,
        comentarioBreve: 'Comentario de ejemplo.',
      },
      {
        miembroId: 'miembro-emilio',
        nota: 8.9,
        comentarioBreve: 'Comentario de ejemplo.',
      },
    ],
    creadoPor: 'miembro-diego',
    createdAt: '2026-12-18T18:00:00.000Z',
    updatedAt: '2026-12-18T18:00:00.000Z',
  },
];

export const RECETAS_INICIALES: Receta[] = [
  {
    id: 'receta-ejemplo-sev',
    ambito: 'sev',
    slug: 'receta-de-ejemplo-sevilla',
    titulo: 'Receta de ejemplo (Sevilla)',
    descripcion: 'Plantilla de ejemplo para el recetario de Sevilla.',
    tiempoPreparacion: '1 h 30 min',
    dificultad: 'Media',
    raciones: '4 personas',
    ingredientes: [
      'Ingrediente de ejemplo 1 (panceta fresca de cerdo en dados)',
      'Ingrediente de ejemplo 2 (manteca blanca, ajo y especias)',
      'Ingrediente de ejemplo 3 (sal gruesa)',
    ],
    pasos: [
      'Paso 1 de ejemplo: preparar la carne y adobar.',
      'Paso 2 de ejemplo: cocinar lentamente hasta el punto deseado.',
      'Paso 3 de ejemplo: escurrir bien y servir.',
    ],
    consejoAcdc: 'Espacio reservado para el consejo del socio autor de la receta.',
    esEjemplo: true,
    autorId: 'miembro-diego',
    createdAt: '2026-12-18T18:00:00.000Z',
    updatedAt: '2026-12-18T18:00:00.000Z',
  },
  {
    id: 'receta-ejemplo-cad',
    ambito: 'cad',
    slug: 'receta-de-ejemplo-cadiz',
    titulo: 'Receta de ejemplo (Cádiz)',
    descripcion: 'Plantilla de ejemplo para el recetario de Cádiz.',
    tiempoPreparacion: '2 h',
    dificultad: 'Media',
    raciones: '4-6 personas',
    ingredientes: [
      'Ingrediente de ejemplo 1 (panceta o barriga de cerdo entera)',
      'Ingrediente de ejemplo 2 (ajo, orégano, pimienta y manteca)',
      'Ingrediente de ejemplo 3 (sal fina y limón)',
    ],
    pasos: [
      'Paso 1 de ejemplo: adobar la pieza y dejar reposar.',
      'Paso 2 de ejemplo: cocinar a fuego lento hasta que quede tierna.',
      'Paso 3 de ejemplo: dejar templar, laminar fino y servir.',
    ],
    consejoAcdc: 'Espacio reservado para el consejo del socio autor de la receta.',
    esEjemplo: true,
    autorId: 'miembro-guille',
    createdAt: '2026-12-18T18:00:00.000Z',
    updatedAt: '2026-12-18T18:00:00.000Z',
  },
];

export const ACTAS_INICIALES: Acta[] = [
  {
    id: 'acta-ejemplo-01',
    numeroActa: 'Acta de ejemplo N.º 01',
    titulo: 'Acta de ejemplo — Reunión de la ACDC',
    fechaReunion: '2026-12-18',
    lugar: 'Lugar de reunión (ejemplo)',
    asistentesIds: ['miembro-diego', 'miembro-guille', 'miembro-emilio'],
    resumen: 'Plantilla de ejemplo para el archivo de actas de la asociación.',
    contenido:
      'ORDEN DEL DÍA (EJEMPLO)\n\n1. Apertura de la sesión con los socios asistentes.\n2. Acuerdos de la reunión y propuestas de próximas catas.\n3. Cierre del acta.\n\nNota: Esta entrada es una plantilla de ejemplo editable o eliminable desde el área de socios.',
    esEjemplo: true,
    creadoPor: 'miembro-diego',
    createdAt: '2026-12-18T18:00:00.000Z',
    updatedAt: '2026-12-18T18:00:00.000Z',
  },
];
