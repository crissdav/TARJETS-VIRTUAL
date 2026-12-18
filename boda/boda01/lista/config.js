/* ── Configuración del panel ─────────────────────────────────
   Supabase: Settings → API (los mismos dos valores que en
   tarjeta/datos.js). La anon key es pública: la protege RLS. */
/* Versión del panel: 2026-12-17 (hora, ciudad y lugares en la cabecera y en el mensaje). */
window.BODA_PANEL = {
  /* Identificador de esta boda (el mismo que en tarjeta/datos.js).
     El usuario del panel debe tener app_metadata.evento con este valor. */
  EVENTO: 'boda01',

  SUPABASE_URL: 'https://dgogtngftdqibxrwmgzs.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRnb2d0bmdmdGRxaWJ4cndtZ3pzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2Njg0NDEsImV4cCI6MjEwMTI0NDQ0MX0.uPAoAVgW13JwzaGoKX3k8CNYGZSvjroB29PGaP6frhA',

  NOVIOS: 'Bianca & Pedro',
  FECHA_TEXTO: 'Sábado 16 de enero de 2027 · 10:30 a. m. · Tingo María',

  /* Minutos sin usar el panel antes de cerrar la sesión. */
  INACTIVIDAD_MIN: 15,

  /* Dirección pública de la tarjeta en Vercel (termina en /). */
  TARJETA_URL: 'https://boda-bianca-pedro.vercel.app/',

  /* Mensaje que se envía por WhatsApp con la invitación.
     {nombre}, {pases} y {enlace} se reemplazan solos. */
  MENSAJE: '¡Hola, {nombre}! 💍\n\nCon mucha alegría queremos invitarte a nuestra boda ' +
    'el sábado 16 de enero de 2027 en Tingo María.\n\n' +
    '⛪ Ceremonia religiosa: 10:30 a. m., Iglesia Santa Teresita\n' +
    '🥂 Recepción: 2:00 p. m., Roca y Bambú\n' +
    '💍 Ceremonia civil: 3:00 p. m., Roca y Bambú\n\n' +
    'Hemos reservado {pases} para ti.\n\nAbre tu invitación y confírmanos aquí:\n{enlace}\n\n' +
    'Con cariño, Bianca & Pedro'
};
