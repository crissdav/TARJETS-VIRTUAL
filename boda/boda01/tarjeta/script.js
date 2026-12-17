(function () {
  'use strict';

  const D = window.BODA || {};
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FECHA = new Date(D.FECHA);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const pad = n => String(n).padStart(2, '0');
  const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

  function horaBonita(d) {
    let h = d.getHours();
    const m = d.getMinutes();
    const suf = h < 12 ? 'a. m.' : 'p. m.';
    h = h % 12 || 12;
    return h + ':' + pad(m) + ' ' + suf;
  }

  /* ── Iconos (constantes, seguros para innerHTML) ── */
  const ICONOS = {
    anillos: '<circle cx="9" cy="14.5" r="5"/><circle cx="15" cy="14.5" r="5"/><path d="M10.5 5.5L12 3l1.5 2.5L12 7z"/>',
    copas: '<path d="M5 3h5l-.4 5.2a2.1 2.1 0 0 1-4.2 0zM14 3h5l-.4 5.2a2.1 2.1 0 0 1-4.2 0zM7.5 10.5V19M16.5 10.5V19M5 20.5h5M14 20.5h5"/>',
    cena: '<circle cx="12.5" cy="13" r="6.5"/><circle cx="12.5" cy="13" r="3.4"/><path d="M3 4v4.5a1.5 1.5 0 0 0 3 0V4M4.5 9v11M21.5 4c-2 1.5-2 6 0 7.5V20"/>',
    baile: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    pastel: '<path d="M4 20.5h16M5 20.5v-7h14v7M7.5 13.5v-4h9v4M12 9.5V6.5M12 3.5c-1 1-1 2 0 3 1-1 1-2 0-3zM5 16.5c2 1.3 3.5 1.3 5 0s3-1.3 5 0 3 1.3 4 0"/>',
    luna: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    camara: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    musica: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    iglesia: '<path d="M12 2v4M10 4h4M6 21V11l6-5 6 5v10M3 21h18M10 21v-4a2 2 0 0 1 4 0v4M4 21v-6h2M20 21v-6h-2"/>'
  };
  function svgIcono(nombre) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONOS[nombre] || ICONOS.baile) + '</svg>';
  }
  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }

  /* ── Rellenar textos ── */
  function rellenar() {
    const valores = Object.assign({}, D, {
      FECHA_CORTA: pad(FECHA.getDate()) + '.' + pad(FECHA.getMonth() + 1) + '.' + FECHA.getFullYear(),
      FECHA_PUNTOS: pad(FECHA.getDate()) + ' · ' + pad(FECHA.getMonth() + 1) + ' · ' + FECHA.getFullYear(),
      FECHA_LARGA: mayus(DIAS[FECHA.getDay()]) + ' ' + FECHA.getDate() + ' de ' + MESES[FECHA.getMonth()] +
        ' de ' + FECHA.getFullYear() + ' · ' + (D.HORA_POR_CONFIRMAR ? 'Hora por confirmar' : horaBonita(FECHA))
    });
    $$('[data-b]').forEach(n => {
      const v = valores[n.dataset.b];
      if (typeof v === 'string' && v.trim()) n.textContent = v;
      else n.hidden = true;
    });
    document.title = D.NOVIA + ' & ' + D.NOVIO + ' · Nuestra Boda';
    const iniciales = (D.NOVIA || ' ').trim().charAt(0) + (D.NOVIO || ' ').trim().charAt(0);
    $$('.sello-mitad').forEach(m => {
      if (window.Flora) m.appendChild(Flora.sello(iniciales));
      else m.textContent = iniciales;
    });
  }

  /* ── Ilustraciones ── */
  function flores() {
    if (!window.Flora) return;
    $$('.titulo').forEach((t, i) => {
      const g = el('div', 'titulo-flor');
      g.dataset.flora = 'guirnalda';
      g.dataset.semilla = String(101 + i * 13);
      g.setAttribute('aria-hidden', 'true');
      t.insertAdjacentElement('afterend', g);
    });
    Flora.pintarTodo();
  }

  /* ── Papel rasgado ──
     Máscara SVG con bordes irregulares (como papel cortado a mano).
     lados: qué bordes van rasgados ('arriba', 'abajo', 'izq', 'der'). */
  function azarDe(semilla) {
    let s = semilla % 2147483647 || 7;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  function mascaraRota(semilla, lados, extra) {
    extra = extra || 0;
    const rnd = azarDe(semilla);
    const roto = l => lados.indexOf(l) >= 0;
    /* Recorrido aleatorio continuo: el corte sube y baja suave, con
       algunos "mordiscos" más hondos, como papel rasgado a mano. */
    const borde = (fijo, desde, hasta, eje, hacia) => {
      const pts = [];
      const max = eje === 'arriba' || eje === 'abajo' ? 3.4 : 2.6;
      let prof = rnd() * max * 0.5;
      for (let t = desde; hacia > 0 ? t <= hasta : t >= hasta; t += (0.7 + rnd() * 1.1) * hacia) {
        if (roto(eje)) {
          prof += (rnd() - 0.5) * 1.1;
          if (rnd() < 0.06) prof += rnd() * 1.6;          // mordisco
          prof = Math.min(max, Math.max(0.2, prof));
        } else {
          prof = 0;
        }
        const q = roto(eje) ? prof + extra : 0;
        const v = fijo + (fijo < 50 ? q : -q);
        pts.push(eje === 'arriba' || eje === 'abajo' ? [t, v] : [v, t]);
      }
      return pts;
    };
    const pts = [].concat(
      borde(0, 0, 100, 'arriba', 1),
      borde(100, 0, 100, 'der', 1),
      borde(100, 100, 0, 'abajo', -1),
      borde(0, 100, 0, 'izq', -1)
    );
    const d = 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + d + '"/></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  /* La foto llena todo el papel: el corte rasga la propia foto y deja
     solo un filo blanco irregular (el alma del papel fotográfico). */
  function aplicarPapel(nodo, semilla, lados) {
    const poner = (n, m) => { n.style.webkitMaskImage = m; n.style.maskImage = m; };
    poner(nodo, mascaraRota(semilla, lados));
    const img = nodo.querySelector('img');
    if (img && lados.length) poner(img, mascaraRota(semilla + 7, lados, 0.9));
  }

  /* Estilos y tamaños del collage (se repiten en ciclo). */
  const ESTILOS_PAPEL = [
    { estilo: 'roto', lados: ['arriba', 'der', 'abajo', 'izq'], tam: 'grande' },
    { estilo: 'roto-ab', lados: ['arriba', 'abajo'], tam: '' },
    { estilo: 'polaroid', lados: [], tam: 'alta' },
    { estilo: 'cinta', lados: ['arriba', 'abajo', 'der'], tam: '' },
    { estilo: 'roto-ab', lados: ['arriba', 'abajo'], tam: 'ancha' },
    { estilo: 'roto', lados: ['izq', 'der', 'abajo'], tam: '' }
  ];

  /* ── Fotos de fondo (detrás de algunas secciones, con velo azul) ── */
  function fondos() {
    const mapa = D.FONDOS || {};
    Object.keys(mapa).forEach(clave => {
      const sec = { portada: '#portada', cuenta: '#secCuenta', confirmar: '#confirmar' }[clave];
      const src = mapa[clave];
      if (!sec || !src || !$(sec)) return;
      const img = new Image();
      img.onload = () => {
        $(sec).style.setProperty('--fondo', 'url("' + src + '")');
        $(sec).classList.add('con-fondo');
      };
      img.src = src;   /* si no existe, la sección queda como está */
    });
  }

  /* ── Arco de la portada ──
     Se dibuja al tamaño real de la caja: arriba siempre un semicírculo,
     y la foto empieza donde el arco ya es más ancho que ella (así ninguna
     punta se sale de la línea). */
  function ajustarArco() {
    const c = $('.portada-centro');
    const svg = c && c.querySelector('.arco');
    if (!svg) return;
    const W = c.clientWidth;
    const foto = $('#portadaFoto');
    if (foto && !foto.hidden && W) {
      const fw = foto.offsetWidth;
      const R2 = (W - 24) / 2;                       // radio de la línea interior
      const mitad = fw / 2 + fw * 0.02 + 10;          // media foto + inclinación + margen
      const d = Math.sqrt(Math.max(0, R2 * R2 - mitad * mitad));
      const arriba = Math.ceil(R2 + 12 - d);          // alto donde el arco ya cabe la foto
      const pad = parseFloat(getComputedStyle(c).paddingTop) || 0;
      const margen = Math.max(0, arriba - pad) + 'px';
      if (foto.style.marginTop !== margen) foto.style.marginTop = margen;
    }
    const H = c.clientHeight;
    if (!W || !H) return;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    const arco = (inset) => {
      const R = (W - inset * 2) / 2;
      const cy = R + inset;
      return 'M' + inset + ' ' + H + ' V' + cy.toFixed(1) + ' A' + R.toFixed(1) + ' ' + R.toFixed(1) +
        ' 0 0 1 ' + (W - inset) + ' ' + cy.toFixed(1) + ' V' + H;
    };
    const lineas = svg.querySelectorAll('.arco-linea');
    if (lineas[0]) lineas[0].setAttribute('d', arco(2));
    if (lineas[1]) lineas[1].setAttribute('d', arco(12));
  }
  function iniciarArco() {
    ajustarArco();
    let pendiente = false;
    const programar = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; ajustarArco(); });
    };
    if ('ResizeObserver' in window) new ResizeObserver(programar).observe($('.portada-centro'));
    window.addEventListener('resize', programar);
    $('#portadaImg').addEventListener('load', programar);
  }

  /* ── Fotos sueltas repartidas por la tarjeta ──
     D.FOTOS_SUELTAS: [{ src, despues: 'frase'|'cuenta'|'calendario'|'padres'|'lugares'|
       'itinerario'|'dress'|'regalos', lado: 'izq'|'der', estilo: 'roto'|'roto-ab'|'polaroid'|'cinta',
       texto: 'opcional', pos: 'center 40%' }] */
  const SECCIONES = {
    frase: '#frase', cuenta: '#secCuenta', calendario: '#secCalendario', padres: '#secPadres',
    lugares: '#secLugares', itinerario: '#secItinerario', dress: '#secDress', regalos: '#secRegalos'
  };
  function fotosSueltas() {
    const LADOS = { roto: ['arriba', 'der', 'abajo', 'izq'], 'roto-ab': ['arriba', 'abajo'], polaroid: [], cinta: ['arriba', 'der', 'abajo', 'izq'] };
    (D.FOTOS_SUELTAS || []).forEach((f, i) => {
      const ancla = $(SECCIONES[f.despues] || '');
      if (!ancla || !f.src) return;
      const lado = f.lado === 'der' ? 'der' : 'izq';
      const estilo = f.estilo || 'roto';
      const fig = el('figure', 'foto-suelta reveal lado-' + lado);
      const marco = el('button', 'galeria-item papel-' + estilo);
      marco.type = 'button';
      marco.setAttribute('aria-label', 'Ver foto en grande');
      marco.style.setProperty('--giro', (lado === 'izq' ? -1 : 1) * (2 + (i % 2) * 1.5) + 'deg');
      const papel = el('span', 'papel');
      const img = el('img');
      img.alt = 'Foto de ' + D.NOVIA + ' y ' + D.NOVIO;
      img.decoding = 'async';
      img.loading = 'lazy';
      if (f.pos) img.style.objectPosition = f.pos;
      img.onerror = () => fig.remove();   /* si la foto no está, no queda hueco */
      img.src = f.src;
      papel.appendChild(img);
      if ((LADOS[estilo] || []).length) aplicarPapel(papel, 2000 + i * 131, LADOS[estilo]);
      marco.appendChild(papel);
      marco.addEventListener('click', () => {
        $('#visorImg').src = f.src;
        $('#visorFoto').hidden = false;
      });
      fig.appendChild(marco);
      if (f.texto) fig.appendChild(el('figcaption', '', f.texto));
      ancla.insertAdjacentElement('afterend', fig);
    });
  }

  /* ── Fotos ── */
  function fotos() {
    fotosSueltas();
    fondos();
    if (D.FOTO_PORTADA) {
      aplicarPapel($('#portadaPapel'), 4242, ['arriba', 'der', 'abajo', 'izq']);
      /* Si la foto no existe, la portada queda sin foto (sin imagen rota). */
      $('#portadaImg').onerror = () => {
        $('#portadaFoto').hidden = true;
        $('#portada').classList.remove('con-foto');
      };
      $('#portadaImg').src = D.FOTO_PORTADA;
      $('#portadaImg').alt = 'Foto de ' + D.NOVIA + ' y ' + D.NOVIO;
      /* Se decodifica mientras el sobre sigue cerrado: al abrirlo la foto ya está lista y no traba la entrada */
      if ($('#portadaImg').decode) $('#portadaImg').decode().catch(() => {});
      $('#portadaFoto').hidden = false;
      $('#portada').classList.add('con-foto');
    }
    /* Cada foto puede ser un texto ('fotos/foto-01.jpg') o un objeto
       { src, tam: 'grande'|'alta'|'ancha'|'', estilo: 'roto'|'roto-ab'|'polaroid'|'cinta', pos: 'center 30%' } */
    const lista = (D.GALERIA || []).filter(Boolean).map(x => (typeof x === 'string' ? { src: x } : x));
    if (!lista.length) {
      $('#visorFoto').addEventListener('click', () => { $('#visorFoto').hidden = true; });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#visorFoto').hidden = true; });
      return;
    }
    $('#secGaleria').hidden = false;
    const cont = $('#galeria');
    let pendientes = lista.length;
    let visibles = 0;
    /* Las fotos que no existen se quitan; si no hay ninguna, se oculta la sección. */
    const listo = ok => {
      if (ok) visibles++;
      if (--pendientes === 0 && !visibles) $('#secGaleria').hidden = true;
      if (window.BodaFX) BodaFX.refrescar();
    };
    const LADOS = { roto: ['arriba', 'der', 'abajo', 'izq'], 'roto-ab': ['arriba', 'abajo'], polaroid: [], cinta: ['arriba', 'der', 'abajo', 'izq'] };
    lista.forEach((foto, i) => {
      const src = foto.src;
      const ciclo = ESTILOS_PAPEL[i % ESTILOS_PAPEL.length];
      const estilo = foto.estilo || ciclo.estilo;
      const tipo = {
        estilo,
        lados: foto.estilo ? (LADOS[estilo] || []) : ciclo.lados,
        tam: foto.tam !== undefined ? foto.tam : ciclo.tam
      };
      const b = el('button', 'galeria-item reveal papel-' + tipo.estilo + (tipo.tam ? ' tam-' + tipo.tam : ''));
      b.type = 'button';
      /* Cada foto un poco inclinada, distinta de la anterior */
      b.style.setProperty('--giro', (((i * 37) % 7) - 3) * 0.9 + 'deg');
      b.setAttribute('aria-label', 'Ver foto ' + (i + 1));
      const img = el('img');
      img.src = src;
      if (foto.pos) img.style.objectPosition = foto.pos;
      img.alt = 'Foto ' + (i + 1) + ' de ' + D.NOVIA + ' y ' + D.NOVIO;
      img.decoding = 'async';
      img.onload = () => listo(true);
      img.onerror = () => { b.remove(); listo(false); };
      const papel = el('span', 'papel');
      papel.appendChild(img);
      if (tipo.lados.length) aplicarPapel(papel, 1000 + i * 97, tipo.lados);
      b.appendChild(papel);
      b.addEventListener('click', () => {
        $('#visorImg').src = src;
        $('#visorFoto').hidden = false;
      });
      cont.appendChild(b);
    });
    const cerrar = () => { $('#visorFoto').hidden = true; };
    $('#visorFoto').addEventListener('click', cerrar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  }

  /* ── Hospedaje ── */
  function hospedaje() {
    const lista = D.HOSPEDAJE || [];
    if (!lista.length) return;
    $('#secHospedaje').hidden = false;
    const cont = $('#hospedaje');
    lista.forEach(h => {
      const t = el('article', 'tarjeta regalo reveal');
      t.appendChild(el('h3', '', h.nombre || ''));
      if (h.texto) t.appendChild(el('p', '', h.texto));
      if (h.enlace) {
        const a = el('a', 'btn btn-borde', 'Ver más');
        a.href = h.enlace;
        a.target = '_blank';
        a.rel = 'noopener';
        t.appendChild(a);
      }
      cont.appendChild(t);
    });
  }

  /* ── Cuenta regresiva ──
     Más de un mes: meses · días · horas · min.
     Último mes:    días · horas · min · seg. */
  function sumarMeses(d, m) {
    const r = new Date(d);
    const dia = r.getDate();
    r.setDate(1);
    r.setMonth(r.getMonth() + m);
    r.setDate(Math.min(dia, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
    return r;
  }
  function mesesEntre(desde, hasta) {
    let m = (hasta.getFullYear() - desde.getFullYear()) * 12 + hasta.getMonth() - desde.getMonth();
    if (sumarMeses(desde, m) > hasta) m--;
    return Math.max(0, m);
  }
  function poner(n, valor, etiqueta) {
    const b = $('#cU' + n);
    if (b.textContent !== valor) {
      b.textContent = valor;
      const caja = b.parentNode;
      caja.classList.remove('gira');
      void caja.offsetWidth;
      caja.classList.add('gira');
    }
    $('#cL' + n).textContent = etiqueta;
  }
  const plural = (n, uno, varios) => (n === 1 ? uno : varios);
  function cuenta() {
    const ahora = new Date();
    const diff = FECHA - ahora;
    if (isNaN(diff)) return;
    if (diff <= 0) {
      $('#cuenta').hidden = true;
      $('#cuentaFin').hidden = false;
      return true;
    }
    const meses = mesesEntre(ahora, FECHA);
    if (meses >= 1) {
      const resto = Math.floor((FECHA - sumarMeses(ahora, meses)) / 1000);
      const dias = Math.floor(resto / 86400);
      const horas = Math.floor(resto / 3600) % 24;
      poner(1, String(meses), plural(meses, 'mes', 'meses'));
      poner(2, String(dias), plural(dias, 'día', 'días'));
      poner(3, pad(horas), plural(horas, 'hora', 'horas'));
      poner(4, pad(Math.floor(resto / 60) % 60), 'min');
    } else {
      const s2 = Math.floor(diff / 1000);
      const dias = Math.floor(s2 / 86400);
      const horas = Math.floor(s2 / 3600) % 24;
      poner(1, String(dias), plural(dias, 'día', 'días'));
      poner(2, pad(horas), plural(horas, 'hora', 'horas'));
      poner(3, pad(Math.floor(s2 / 60) % 60), 'min');
      poner(4, pad(s2 % 60), 'seg');
    }
  }
  function iniciarCuenta() {
    if (cuenta()) return;
    const t = setInterval(() => { if (cuenta()) clearInterval(t); }, 1000);
  }

  /* ── Calendario (semana de lunes a domingo) ── */
  function calendario() {
    if (isNaN(FECHA)) return;
    const y = FECHA.getFullYear();
    const m = FECHA.getMonth();
    $('#calMes').textContent = MESES[m] + ' ' + y;
    const grid = $('#calGrid');
    ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach(d => grid.appendChild(el('span', 'dia-sem', d)));
    const vacios = (new Date(y, m, 1).getDay() + 6) % 7;
    for (let i = 0; i < vacios; i++) grid.appendChild(el('span'));
    const total = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= total; d++) {
      grid.appendChild(el('span', d === FECHA.getDate() ? 'marcado' : '', String(d)));
    }

    const utc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const dia = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    const fin = new Date(FECHA.getTime() + 10 * 3600 * 1000);
    /* Sin hora definida: evento de todo el día. */
    const fechas = D.HORA_POR_CONFIRMAR
      ? dia(FECHA) + '/' + dia(new Date(y, m, FECHA.getDate() + 1))
      : utc(FECHA) + '/' + utc(fin);
    const lugar = [D.CEREMONIA && D.CEREMONIA.LUGAR, D.CEREMONIA && D.CEREMONIA.DIRECCION]
      .filter(t => t && !/por confirmar/i.test(t)).join(', ');
    $('#btnAgendar').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Boda de ' + D.NOVIA + ' & ' + D.NOVIO) +
      '&dates=' + fechas +
      '&location=' + encodeURIComponent(lugar) +
      '&details=' + encodeURIComponent(location.origin + location.pathname);
  }

  /* ── Padres y padrinos ── */
  function padres() {
    /* Invitación formal con los nombres completos (si están). */
    if (D.NOVIA_COMPLETO && D.NOVIO_COMPLETO) {
      const p = $('#invitan');
      p.textContent = '';
      p.append(el('b', '', D.NOVIA_COMPLETO), ' y ', el('b', '', D.NOVIO_COMPLETO),
        ', junto a nuestros padres y padrinos, tenemos el honor de invitarte a celebrar nuestra boda.');
      p.hidden = false;
    }
    let alguno = !!(D.NOVIA_COMPLETO && D.NOVIO_COMPLETO);
    [['#padresNovia', D.PADRES_NOVIA], ['#padresNovio', D.PADRES_NOVIO], ['#padrinos', D.PADRINOS]].forEach(([sel, lista]) => {
      const caja = $(sel);
      const nombres = (lista || []).filter(x => x && x.trim());
      if (!nombres.length) { caja.hidden = true; return; }
      alguno = true;
      nombres.forEach(n => caja.appendChild(el('p', '', n)));
    });
    if (!alguno) $('#secPadres').hidden = true;
  }

  /* ── Lugares ── */
  function lugares() {
    const cont = $('#lugares');
    [[D.CEREMONIA, 'iglesia'], [D.RECEPCION, 'copas']].forEach(([l, ico]) => {
      if (!l || !l.LUGAR) return;
      const t = el('article', 'tarjeta lugar reveal');
      const i = el('div', 'lugar-ico');
      i.innerHTML = svgIcono(ico);
      t.appendChild(i);
      t.appendChild(el('h3', '', l.TITULO || ''));
      t.appendChild(el('p', 'lugar-nombre', l.LUGAR));
      if (l.HORA) t.appendChild(el('p', 'lugar-hora', l.HORA));
      if (l.DIRECCION) t.appendChild(el('p', 'lugar-dir', l.DIRECCION));
      if (l.MAPA) {
        const a = el('a', 'btn btn-borde', 'Cómo llegar');
        a.href = l.MAPA;
        a.target = '_blank';
        a.rel = 'noopener';
        t.appendChild(a);
      }
      cont.appendChild(t);
    });
    if (cont.childElementCount === 1) cont.style.gridTemplateColumns = '1fr';
  }

  /* ── Itinerario ── */
  function itinerario() {
    const ol = $('#itinerario');
    (D.ITINERARIO || []).forEach(it => {
      const li = el('li', 'reveal');
      const ico = el('div', 'it-ico');
      ico.innerHTML = svgIcono(it.icono);
      const txt = el('div');
      if (it.hora) txt.appendChild(el('p', 'it-hora', it.hora));   /* sin hora: solo título y texto */
      txt.appendChild(el('p', 'it-titulo', it.titulo || ''));
      if (it.texto) txt.appendChild(el('p', 'it-texto', it.texto));
      li.appendChild(ico);
      li.appendChild(txt);
      ol.appendChild(li);
    });
    if (!ol.childElementCount) ol.closest('.seccion').hidden = true;
  }

  /* ── Dress code ── */
  function dress() {
    const cont = $('#dressColores');
    (D.DRESS_COLORES || []).forEach(c => {
      const s = el('span');
      s.style.background = c;
      s.title = c;
      cont.appendChild(s);
    });
  }

  /* ── Regalos ── */
  function regalos() {
    const lista = D.REGALOS || [];
    if (!lista.length) { $('#secRegalos').hidden = true; return; }
    const cont = $('#regalos');
    lista.forEach(r => {
      const t = el('article', 'tarjeta regalo reveal');
      t.appendChild(el('h3', '', r.titulo || ''));
      if (r.texto) t.appendChild(el('p', '', r.texto));
      if (r.copiar) {
        const b = el('button', 'btn btn-borde', 'Copiar');
        b.type = 'button';
        b.addEventListener('click', () => copiar(r.copiar));
        t.appendChild(b);
      }
      cont.appendChild(t);
    });
  }

  function copiar(texto) {
    const ok = () => toast('Copiado ✓');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(ok, () => copiarViejo(texto, ok));
    } else copiarViejo(texto, ok);
  }
  function copiarViejo(texto, ok) {
    const ta = el('textarea');
    ta.value = texto;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); ok(); } catch (e) { toast(texto); }
    ta.remove();
  }

  /* ── Toast ── */
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ── Aparición al hacer scroll ── */
  function reveal() {
    if (window.BodaFX && BodaFX.activo()) return;
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('visible')); return; }
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(i => io.observe(i));
  }

  /* ── Música ── */
  const audio = $('#audio');
  const btnMusica = $('#btnMusica');
  function musica(on) {
    if (!D.MUSICA) return;
    if (on) audio.play().then(() => marcarMusica(true)).catch(() => marcarMusica(false));
    else { audio.pause(); marcarMusica(false); }
  }
  function marcarMusica(sonando) {
    btnMusica.classList.toggle('sonando', sonando);
    btnMusica.setAttribute('aria-label', sonando ? 'Pausar música' : 'Reproducir música');
  }
  function iniciarMusica() {
    if (!D.MUSICA) return;
    audio.preload = 'auto';
    audio.src = D.MUSICA;
    btnMusica.hidden = false;
    btnMusica.addEventListener('click', () => musica(audio.paused));
    /* Si el archivo no está, no se muestra un botón que no hace nada. */
    audio.addEventListener('error', () => { btnMusica.hidden = true; });
  }

  /* ── Sobre ── */
  function abrirSobre() {
    const caja = $('#sobreCaja');
    if (caja.classList.contains('abierto')) return;
    caja.classList.add('abierto');
    $('#sobre').classList.add('abriendo');
    musica(true);
    setTimeout(() => {
      $('#sobre').classList.add('fuera');
      document.body.classList.remove('cerrado');
      window.scrollTo(0, 0);
      /* Dos cuadros de espera: el navegador termina de pintar la tarjeta y la animación arranca suave */
      if (window.BodaFX && BodaFX.activo()) requestAnimationFrame(() => requestAnimationFrame(BodaFX.portada));
      else $$('.portada .intro, .portada .nombre').forEach(n => n.classList.add('visible'));
      if (window.BodaFX) BodaFX.refrescar();
    }, reducido ? 0 : 2900);
  }

  /* ════════ CONFIRMACIÓN ════════ */
  const supabaseOk = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(D.SUPABASE_URL || '') &&
    !/^TU-ANON-KEY/.test(D.SUPABASE_ANON_KEY || '') && !/TU-PROYECTO/.test(D.SUPABASE_URL || '');
  const codigoUrl = (new URLSearchParams(location.search).get('i') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const GUARDADO = 'boda-respuesta';
  let invitacion = null;   // { codigo, nombre, pases, estado, asistentes, mensaje }

  async function rpc(fn, body) {
    const r = await fetch(D.SUPABASE_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: D.SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + D.SUPABASE_ANON_KEY
      },
      body: JSON.stringify(body)
    });
    if (!r.ok) {
      let detalle = '';
      try { detalle = await r.text(); } catch (e) { /* sin cuerpo */ }
      throw new Error('HTTP ' + r.status + ' ' + detalle);
    }
    return r.json();
  }

  function leerGuardado() {
    try { return JSON.parse(localStorage.getItem(GUARDADO) || 'null'); } catch (e) { return null; }
  }
  function guardar(r) {
    try { localStorage.setItem(GUARDADO, JSON.stringify(r)); } catch (e) { /* sin almacenamiento */ }
  }

  function maxPersonas() {
    return invitacion ? Math.max(1, invitacion.pases) : Math.max(1, D.MAX_PERSONAS_SIN_INVITACION || 1);
  }

  function llenarPersonas(elegido) {
    const sel = $('#rPersonas');
    sel.innerHTML = '';
    for (let i = 1; i <= maxPersonas(); i++) {
      const o = el('option', '', i === 1 ? '1 persona' : i + ' personas');
      o.value = i;
      sel.appendChild(o);
    }
    sel.value = String(Math.min(elegido || 1, maxPersonas()));
    $('#campoPersonas').hidden = maxPersonas() === 1 || asisteElegido() === false;
  }

  /* Un campo por cada acompañante (personas − 1). Conserva lo ya escrito. */
  function pintarAcomp(valores) {
    const cont = $('#listaAcomp');
    const previos = valores || [...cont.querySelectorAll('input')].map(i => i.value);
    const cuantos = asisteElegido() ? Math.max(0, (Number($('#rPersonas').value) || 1) - 1) : 0;
    cont.textContent = '';
    for (let k = 0; k < cuantos; k++) {
      const fila = el('div', 'acomp-fila');
      fila.appendChild(el('span', '', String(k + 2)));
      const inp = el('input');
      inp.type = 'text';
      inp.maxLength = 80;
      inp.placeholder = 'Nombre y apellido del acompañante';
      inp.setAttribute('aria-label', 'Acompañante ' + (k + 1));
      inp.value = previos[k] || '';
      inp.addEventListener('input', () => inp.classList.remove('error'));
      fila.appendChild(inp);
      cont.appendChild(fila);
    }
    $('#campoAcomp').hidden = cuantos === 0;
  }

  function actualizarCampos() {
    $('#campoPersonas').hidden = maxPersonas() === 1 || !asisteElegido();
    pintarAcomp();
  }

  function asisteElegido() {
    const r = document.querySelector('input[name="asiste"]:checked');
    return !r || r.value === 'si';
  }

  function mostrarFormulario(previo) {
    $('#rsvpCargando').hidden = true;
    $('#rsvpListo').hidden = true;
    $('#rsvpForm').hidden = false;
    $('#campoNombre').hidden = !!invitacion;
    if (previo) {
      if (!invitacion && previo.nombre) $('#rNombre').value = previo.nombre;
      document.querySelector('input[name="asiste"][value="' + (previo.asiste === false ? 'no' : 'si') + '"]').checked = true;
      $('#rMensaje').value = previo.mensaje || '';
    }
    $('#listaAcomp').textContent = '';
    llenarPersonas(previo && previo.personas);
    pintarAcomp((previo && previo.acompanantes) || []);
  }

  function mensajeWhatsapp(r) {
    let m = '💍 *Confirmación — Boda de ' + D.NOVIA + ' & ' + D.NOVIO + '*\n\n' +
      '👤 *Nombre:* ' + r.nombre + '\n';
    m += r.asiste
      ? '✅ *Asistiré* · ' + r.personas + (r.personas === 1 ? ' persona' : ' personas') + '\n'
      : '❌ *No podré asistir*\n';
    if (r.asiste && r.acompanantes && r.acompanantes.length) m += '👥 *Acompañantes:* ' + r.acompanantes.join(', ') + '\n';
    if (r.mensaje) m += '\n💬 ' + r.mensaje + '\n';
    return 'https://wa.me/' + D.WHATSAPP + '?text=' + encodeURIComponent(m);
  }

  /* r = { nombre, asiste, personas, mensaje, codigo, guardado } */
  function mostrarListo(r) {
    $('#rsvpCargando').hidden = true;
    $('#rsvpForm').hidden = true;
    $('#rsvpListo').hidden = false;
    /* «Confirmar a otra persona» solo sin enlace personal (cada familia tiene el suyo). */
    $('#btnOtra').hidden = !!invitacion || D.RSVP_ABIERTO === false;

    $('#listoTitulo').textContent = r.asiste ? '¡Gracias por confirmar!' : 'Te vamos a extrañar';
    $('#listoTexto').textContent = !r.guardado
      ? 'Envíanos tu respuesta por WhatsApp para dejarla anotada.'
      : r.asiste
        ? 'Tu asistencia quedó registrada. ¡Nos vemos en la boda!'
        : 'Gracias por avisarnos. Recibimos tu respuesta con cariño.';

    const acomp = r.asiste && r.acompanantes && r.acompanantes.length ? r.acompanantes : null;
    $('#listoAcomp').hidden = !acomp;
    $('#listoAcomp').textContent = acomp ? 'Te acompañan: ' + acomp.join(', ') : '';

    const wa = $('#btnWhatsapp');
    wa.href = mensajeWhatsapp(r);
    wa.className = r.guardado ? 'btn btn-borde' : 'btn';

    if (r.asiste && r.codigo) pintarPase(r);
    else $('#pase').hidden = true;
  }

  async function enviar(e) {
    e.preventDefault();
    const nombre = invitacion ? invitacion.nombre : $('#rNombre').value.trim().replace(/\s+/g, ' ');
    if (!nombre) {
      $('#campoNombre').classList.add('error');
      $('#rNombre').focus();
      toast('Escribe tu nombre, por favor');
      return;
    }
    avisoNombre('');
    const asiste = asisteElegido();
    const camposAcomp = asiste ? [...$('#listaAcomp').querySelectorAll('input')] : [];
    const vacio = camposAcomp.find(i => !i.value.trim());
    if (vacio) {
      camposAcomp.forEach(i => i.classList.toggle('error', !i.value.trim()));
      vacio.focus();
      toast('Escribe el nombre de cada acompañante');
      return;
    }
    const r = {
      nombre,
      asiste,
      personas: asiste ? Number($('#rPersonas').value) || 1 : 0,
      acompanantes: camposAcomp.map(i => i.value.trim().replace(/\s+/g, ' ')),
      mensaje: $('#rMensaje').value.trim(),
      codigo: invitacion ? invitacion.codigo : null,
      guardado: false
    };

    const btn = $('#btnEnviar');
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    if (supabaseOk) {
      try {
        if (invitacion) {
          const filas = await rpc('boda_responder', {
            p_codigo: invitacion.codigo, p_asiste: asiste, p_asistentes: r.personas, p_mensaje: r.mensaje,
            p_acompanantes: r.acompanantes
          });
          if (!filas || !filas.length) throw new Error('sin invitación');
          Object.assign(invitacion, filas[0]);
          r.personas = asiste ? invitacion.asistentes : 0;
          r.acompanantes = invitacion.acompanantes || r.acompanantes;
        } else {
          /* Si ya se anotó antes desde este teléfono, manda su código para
             cambiar su respuesta (así su propio nombre no cuenta como repetido). */
          const anterior = leerGuardado();
          r.codigo = await rpc('boda_registrar', {
            p_nombre: nombre, p_asiste: asiste, p_asistentes: r.personas, p_mensaje: r.mensaje,
            p_acompanantes: r.acompanantes, p_codigo: (anterior && anterior.codigo) || null,
            p_evento: D.EVENTO || 'demo'
          });
        }
        r.guardado = true;
      } catch (err) {
        if (/ya_existe/.test(err.message || '')) {
          btn.disabled = false;
          btn.textContent = 'Enviar confirmación';
          avisoNombre('Ya existe un invitado con ese nombre. Si ya confirmaste, no necesitas hacerlo otra vez; si eres otra persona, escribe también tu segundo apellido.');
          return;
        }
        toast('No pudimos guardar tu respuesta. Envíala por WhatsApp.');
      }
    }
    btn.disabled = false;
    btn.textContent = 'Enviar confirmación';
    if (!invitacion) guardar(r);
    mostrarListo(r);
    if (r.guardado && r.asiste && window.BodaFX) BodaFX.confeti();
    $('#rsvp').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
  }

  function avisoNombre(texto) {
    const caja = $('#campoNombre');
    const msg = $('#errNombre');
    caja.classList.toggle('error', !!texto);
    msg.textContent = texto || '';
    msg.hidden = !texto;
    if (texto) {
      $('#rNombre').focus();
      caja.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'center' });
    }
  }

  function saludar(inv) {
    $('#rsvpInvitacion').hidden = false;
    $('#rsvpNombre').textContent = inv.nombre;
    const pases = $('#rsvpPases');
    pases.textContent = '';
    pases.append('Hemos reservado ', el('b', '', inv.pases === 1 ? '1 lugar' : inv.pases + ' lugares'), ' en tu honor.');
    $('#sobreNombre').textContent = inv.nombre;
    $('#sobrePara').hidden = false;
    const p = $('#portadaInvitado');
    p.textContent = '';
    p.append('Con cariño para ', el('b', '', inv.nombre));
    p.hidden = false;
  }

  function modoAbierto() {
    const previo = leerGuardado();
    if (previo && previo.nombre) { mostrarListo(previo); return; }
    if (D.RSVP_ABIERTO === false) {
      $('#rsvpCargando').hidden = true;
      $('#rsvpCerrado').hidden = false;
      const a = el('a', 'btn btn-borde', 'Escribir por WhatsApp');
      a.href = 'https://wa.me/' + D.WHATSAPP;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.marginTop = '14px';
      $('#rsvpCerrado').appendChild(a);
      return;
    }
    mostrarFormulario();
  }

  async function iniciarRsvp() {
    $('#rsvpForm').addEventListener('submit', enviar);
    $('#rNombre').addEventListener('input', () => { if (!$('#errNombre').hidden) avisoNombre(''); });
    $$('input[name="asiste"]').forEach(r => r.addEventListener('change', actualizarCampos));
    $('#rPersonas').addEventListener('change', () => pintarAcomp());
    $('#btnCambiar').addEventListener('click', () => {
      const previo = invitacion
        ? { asiste: invitacion.estado !== 'no_asiste', personas: invitacion.asistentes, mensaje: invitacion.mensaje, acompanantes: invitacion.acompanantes }
        : leerGuardado();
      mostrarFormulario(previo);
    });
    $('#btnOtra').addEventListener('click', () => {
      const previo = leerGuardado();
      if (previo && previo.asiste && previo.codigo &&
          !confirm('Antes de seguir, guarda el pase de ' + previo.nombre + ' (botón «Guardar pase»): al confirmar a otra persona dejará de verse aquí.\n\n¿Continuar con otra persona?')) return;
      /* Se olvida la respuesta anterior en este celular: la nueva persona es un registro aparte. */
      try { localStorage.removeItem(GUARDADO); } catch (e) { /* sin almacenamiento */ }
      $('#rsvpForm').reset();
      $('#rNombre').value = '';
      avisoNombre('');
      mostrarFormulario();
      $('#rsvp').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => $('#rNombre').focus(), 400);
    });

    if (!codigoUrl || !supabaseOk) { modoAbierto(); return; }

    try {
      const filas = await rpc('boda_invitacion', { p_codigo: codigoUrl });
      if (!filas || !filas.length) {
        toast('No encontramos tu invitación. Revisa el enlace.');
        modoAbierto();
        return;
      }
      invitacion = Object.assign({ codigo: codigoUrl }, filas[0]);
    } catch (e) {
      toast('Sin conexión: puedes confirmar por WhatsApp.');
      modoAbierto();
      return;
    }

    saludar(invitacion);
    if (invitacion.estado === 'pendiente') {
      mostrarFormulario();
    } else {
      const asiste = invitacion.estado === 'asiste';
      mostrarListo({
        nombre: invitacion.nombre, asiste, personas: asiste ? invitacion.asistentes : 0,
        mensaje: invitacion.mensaje, acompanantes: invitacion.acompanantes || [], codigo: invitacion.codigo, guardado: true
      });
    }
  }

  /* ── Pase QR ── */
  function nombreArchivo(t) {
    return 'pase-boda-' + ((t || 'invitado').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).toLowerCase() || 'invitado') + '.png';
  }

  function esIOS() {
    return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function pintarPase(r) {
    if (typeof qrcode === 'undefined') { $('#pase').hidden = true; return; }
    const url = location.origin + location.pathname + '?i=' + r.codigo;
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();

    /* Pase: QR arriba, nombre y personas abajo; el alto se ajusta al QR. */
    const canvas = $('#paseCanvas');
    const W = 600, pad = 60;
    const n = qr.getModuleCount();
    const celda = Math.floor((W - pad * 2) / n);
    const H = pad + celda * n + 150;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#8FA6BC';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    const x0 = Math.round((W - celda * n) / 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x0 - 16, pad - 16, celda * n + 32, celda * n + 32);
    ctx.fillStyle = '#2E4258';
    for (let f = 0; f < n; f++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(f, c)) ctx.fillRect(x0 + c * celda, pad + f * celda, celda, celda);
      }
    }
    const yTxt = pad + celda * n + 60;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2E4258';
    ctx.font = '600 34px Georgia, serif';
    ctx.fillText(recortar(ctx, r.nombre, W - 80), W / 2, yTxt);
    ctx.fillStyle = '#5B7690';
    ctx.font = '24px Georgia, serif';
    ctx.fillText((r.personas === 1 ? '1 persona' : r.personas + ' personas') + ' · ' + D.NOVIA + ' & ' + D.NOVIO, W / 2, yTxt + 42);

    const dataUrl = canvas.toDataURL('image/png');
    $('#paseImg').src = dataUrl;
    $('#pase').hidden = false;

    const archivo = nombreArchivo(r.nombre);
    const ios = esIOS();
    const btn = $('#btnPase');
    btn.textContent = ios ? 'Guardar pase' : 'Descargar pase';
    $('#paseIos').hidden = true;
    btn.onclick = () => {
      canvas.toBlob(blob => {
        let file = null;
        try { file = new File([blob], archivo, { type: 'image/png' }); } catch (e) { /* sin File */ }
        if (ios) {
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: 'Pase de entrada' }).catch(() => { $('#paseIos').hidden = false; });
          } else {
            $('#paseIos').hidden = false;
          }
          return;
        }
        const u = URL.createObjectURL(blob || new Blob());
        const a = el('a');
        a.href = blob ? u : dataUrl;
        a.download = archivo;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 4000);
        toast('Pase descargado ✓');
      }, 'image/png');
    };
  }

  function recortar(ctx, texto, max) {
    if (ctx.measureText(texto).width <= max) return texto;
    while (texto.length > 1 && ctx.measureText(texto + '…').width > max) texto = texto.slice(0, -1);
    return texto + '…';
  }

  /* ── Inicio ── */
  function init() {
    rellenar();
    flores();
    fotos();
    iniciarArco();
    iniciarCuenta();
    calendario();
    padres();
    lugares();
    itinerario();
    dress();
    regalos();
    hospedaje();
    iniciarMusica();
    reveal();
    iniciarRsvp();

    $('#sello').addEventListener('click', abrirSobre);
    let y0 = null;
    $('#sobre').addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
    $('#sobre').addEventListener('touchend', e => {
      if (y0 !== null && y0 - e.changedTouches[0].clientY > 60) abrirSobre();
      y0 = null;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && !audio.paused) musica(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
