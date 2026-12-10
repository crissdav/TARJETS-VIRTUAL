/* ════════════════════════════════════════════════════════════
   DATOS DE LA BODA
   Todo lo que se ve en la tarjeta sale de aquí. Cambia los
   textos entre comillas y la tarjeta se actualiza sola.
   Lo marcado con  ← CAMBIAR  son datos de ejemplo.
   ════════════════════════════════════════════════════════════ */
window.BODA = {
  /* Identificador de esta boda en la base de datos (el mismo que en
     lista/config.js). Cada boda usa uno distinto: boda01, boda02…
     Separa a los invitados de cada boda dentro del mismo Supabase. */
  EVENTO: 'boda01',

  NOVIA: 'Bianca',
  /* Nombres completos: aparecen en la invitación formal (sección «Con la bendición de»).
     Vacío '' = no se muestra. */
  NOVIA_COMPLETO: 'Bianca Carolyn Sarmiento Céspedes',
  NOVIO_COMPLETO: 'Pedro Eduardo Ríos Panduro',
  NOVIO: 'Pedro',
  /* Fecha y hora de la ceremonia (hora local, formato AAAA-MM-DDTHH:MM). */
  FECHA: '2027-01-16T16:00',
  /* true mientras la hora no esté definida: se muestra «Hora por confirmar»
     y el evento se agenda como de todo el día. Ponlo en false al definirla. */
  HORA_POR_CONFIRMAR: true,
  CIUDAD: 'Ciudad por confirmar',         // ← CAMBIAR

  FRASE: 'El amor no consiste en mirarse el uno al otro, sino en mirar juntos en la misma dirección.',
  FRASE_AUTOR: 'Antoine de Saint-Exupéry',

  /* Se omiten las filas que queden vacías. */
  PADRES_NOVIA: ['Gregorio Sarmiento Falcón', 'Claribel Sarmiento Céspedes'],
  PADRES_NOVIO: ['Pedro Arturo Ríos Tenazoa', 'Margarita Panduro Angulo'],
  PADRINOS: ['Anderson Prado Flores', 'Carla Jazmín Vela Silva'],

  CEREMONIA: {
    TITULO: 'Ceremonia religiosa',
    LUGAR: 'Lugar por confirmar',         // ← CAMBIAR
    DIRECCION: 'Dirección por confirmar', // ← CAMBIAR
    HORA: 'Hora por confirmar',           // ← CAMBIAR
    MAPA: ''                              // ← CAMBIAR (enlace de Google Maps; vacío = sin botón «Cómo llegar»)
  },
  RECEPCION: {
    TITULO: 'Recepción',
    LUGAR: 'Lugar por confirmar',         // ← CAMBIAR
    DIRECCION: 'Dirección por confirmar', // ← CAMBIAR
    HORA: 'Hora por confirmar',           // ← CAMBIAR
    MAPA: ''                              // ← CAMBIAR
  },

  /* Iconos disponibles: anillos, copas, cena, baile, pastel, luna, camara, musica */
  ITINERARIO: [
    { hora: 'Hora por confirmar', titulo: 'Ceremonia', texto: 'Nos damos el sí', icono: 'anillos' },
    { hora: 'Hora por confirmar', titulo: 'Recepción', texto: 'Brindis de bienvenida', icono: 'copas' },
    { hora: 'Hora por confirmar', titulo: 'Cena', texto: 'Compartimos la mesa', icono: 'cena' },
    { hora: 'Hora por confirmar', titulo: 'Primer baile', texto: 'Y abrimos la pista', icono: 'baile' },
    { hora: 'Hora por confirmar', titulo: 'Pastel', texto: 'Un dulce momento', icono: 'pastel' },
    { hora: 'Hora por confirmar', titulo: 'Despedida', texto: 'Gracias por venir', icono: 'luna' }
  ],

  DRESS_CODE: 'Formal',
  DRESS_TEXTO: 'Damas: vestido largo o de cóctel. Caballeros: terno y corbata.',
  /* Colores sugeridos (puedes poner los que quieras) y la nota final. */
  DRESS_COLORES: ['#8FA6BC', '#B9C9D8', '#5B7690', '#2E4258', '#E8DCC8'],
  DRESS_NOTA: 'El color blanco está reservado para la novia.',

  /* Regalos. Deja la lista vacía [] para ocultar la sección. */
  REGALOS_TEXTO: 'Tu presencia es nuestro mejor regalo. Si deseas tener un detalle con nosotros, puedes hacerlo así:',
  REGALOS: [
    { titulo: 'Lluvia de sobres', texto: 'Habrá un buzón en la recepción.' },
    { titulo: 'BCP Soles', texto: 'Cuenta: 56009332034041', copiar: '56009332034041' },
    { titulo: 'Interbancaria (CCI)', texto: 'CCI: 00256010933203404111', copiar: '00256010933203404111' },
    { titulo: 'Yape', texto: 'Número: 916 168 919', copiar: '916168919' }
  ],

  /* WhatsApp que recibe las confirmaciones (código de país + número, sin +). */
  WHATSAPP: '51917845115',
  /* Hasta cuándo se confirma (texto libre). */
  CONFIRMAR_ANTES: '31 de diciembre de 2026',
  /* Sin enlace personal, ¿cuántas personas puede confirmar alguien? */
  MAX_PERSONAS_SIN_INVITACION: 2,
  /* true: cualquiera con la tarjeta puede confirmar.
     false: solo quien abre su enlace personal (?i=codigo). */
  RSVP_ABIERTO: true,

  HASHTAG: '#BiancaYPedro',
  /* Fotos (opcional). Copia las fotos a la carpeta tarjeta/fotos/ y
     escribe sus nombres. Vacío = no se muestra.
     FOTO_PORTADA va dentro del arco de la portada (vertical queda mejor). */
  /* Copia las fotos en tarjeta/fotos/ con estos nombres (en .jpg).
     Las que no estén no se muestran; si no hay ninguna, la sección se oculta. */
  FOTO_PORTADA: 'fotos/portada.jpg',
  HISTORIA: 'Cada momento juntos nos trajo hasta aquí.',
  /* Fotos de fondo (con un velo azul encima para que el texto se lea).
     Las que no existan se ignoran. */
  /* Fotos de fondo con velo azul (opcional): { portada, cuenta, confirmar }.
     Sin fondos por ahora: las 4 fotos ya se usan en portada y collage. */
  FONDOS: {},
  /* Sin galería agrupada: las fotos van repartidas por la tarjeta (FOTOS_SUELTAS). */
  GALERIA: [],

  /* Fotos sueltas entre secciones, en papel rasgado.
     despues: frase | cuenta | calendario | padres | lugares | itinerario | dress | regalos
     lado: izq | der · estilo: roto | roto-ab | polaroid | cinta · texto: opcional */
  FOTOS_SUELTAS: [
    { src: 'fotos/foto-02.jpg', despues: 'frase', lado: 'izq', estilo: 'polaroid' },                        // beso sentados
    { src: 'fotos/foto-01.jpg', despues: 'calendario', lado: 'der', estilo: 'roto', pos: 'center 60%' },    // junto al árbol
    { src: 'fotos/foto-03.jpg', despues: 'itinerario', lado: 'izq', estilo: 'cinta' }                      // caminando de la mano
  ],

  /* Hospedaje para invitados de fuera (opcional). [] = se oculta. */
  HOSPEDAJE_TEXTO: 'Si vienes de fuera, estos lugares quedan cerca:',
  HOSPEDAJE: [],                          // ej.: [{ nombre: 'Hotel X', texto: 'A 5 min del salón', enlace: 'https://...' }]

  /* Música de fondo: copia la canción (.mp3) en esta carpeta (tarjeta/)
     con el nombre musica.mp3, o escribe aquí el nombre de tu archivo.
     Suena al abrir el sobre; el botón de abajo a la derecha la pausa.
     Si el archivo no existe, el botón no aparece. Vacío '' = sin música. */
  MUSICA: 'musica_boda_01.mp3',

  /* Supabase (Settings → API). Igual que en lista/config.js.
     Sin configurar, la tarjeta confirma solo por WhatsApp. */
  SUPABASE_URL: 'https://dgogtngftdqibxrwmgzs.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRnb2d0bmdmdGRxaWJ4cndtZ3pzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2Njg0NDEsImV4cCI6MjEwMTI0NDQ0MX0.uPAoAVgW13JwzaGoKX3k8CNYGZSvjroB29PGaP6frhA'
};
