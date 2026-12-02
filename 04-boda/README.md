# 💍 Plantilla de boda: Tarjeta de invitación y Lista de invitados

> **Esta carpeta es la PLANTILLA** (`EVENTO: 'demo'`). Las bodas reales viven en [`boda/`](../boda/README.md) (`boda01`, `boda02`…) y cada una es una copia de esta carpeta con su propio `EVENTO`. Las mejoras se hacen aquí primero y luego se llevan a cada boda. Los pasos para crear una boda nueva están en [`boda/README.md`](../boda/README.md).

Dos sitios estáticos que se publican en **Vercel** y comparten una base de datos en **Supabase**:

| Carpeta | Qué es | Quién la usa |
|---|---|---|
| `tarjeta/` | Invitación digital (sobre con sello, cuenta regresiva, calendario, lugares, itinerario, dress code, regalos, confirmación y pase QR) | Invitados |
| `lista/` | Panel privado: lista de invitados, envío de invitaciones por WhatsApp, respuestas en vivo, control de ingreso con escáner QR, CSV y PDF | Los novios |

## Cómo funciona

1. Los novios agregan invitados en el panel (uno por uno o pegando la lista desde Excel), con el **número de pases** de cada uno.
2. Cada invitado tiene un **enlace personal** (`https://tarjeta…/?i=codigo`). El botón **Enviar** lo manda por WhatsApp con un mensaje ya escrito.
3. Al abrir el enlace, la tarjeta saluda al invitado por su nombre ("Para Familia Rojas") y le muestra cuántos lugares tiene reservados.
4. El invitado responde **sí / no**, cuántas personas van (hasta sus pases), el **nombre de cada acompañante** (un campo por persona extra, obligatorio) y un mensaje. Queda guardado al instante en el panel.
   - El panel tiene dos apartados: **Invitados** (los que asisten y los que aún no responden; es la lista para confirmar asistentes y controlar el ingreso) y **No asistirán** (quienes marcaron «No podré asistir», con su mensaje). Desde «No asistirán», **Volver a la lista** lo devuelve a *sin responder* si cambia de opinión. El PDF trae las dos listas por separado.
5. Si confirma, recibe un **pase QR** que puede descargar. El día de la boda, en la puerta, se escanea desde el panel (**Escanear pase**) y se registra el ingreso. El panel avisa si un pase ya se usó.
   - En la ficha del panel, el ingreso se marca **por persona**: un botón para el invitado y uno para cada acompañante (independientes), más un botón general («Confirmar a los 2») que confirma o quita a todos. Lo mismo al escanear el pase en la puerta.
   - Por seguridad, la sesión del panel se cierra tras **30 minutos sin usarlo** (`INACTIVIDAD_MIN` en `lista/config.js`), con aviso un minuto antes.
6. Si `RSVP_ABIERTO: true`, quien no tenga enlace personal también puede confirmar escribiendo su nombre. En el panel aparece como *"se anotó desde la tarjeta"*.
7. Si Supabase no está configurado o no hay internet, la tarjeta igual permite confirmar **por WhatsApp**.

## 1. Poner los datos de la boda

- **`tarjeta/datos.js`**: nombres, fecha, lugares y enlaces de Google Maps, padres, padrinos, itinerario, dress code, regalos, WhatsApp, hashtag y música. Todo lo que dice `← CAMBIAR` son datos de ejemplo.
- **`lista/config.js`**: nombres, fecha, la URL pública de la tarjeta (`TARJETA_URL`) y el mensaje de WhatsApp para las invitaciones.
- Música (opcional): copia el `.mp3` en `tarjeta/` y pon su nombre en `MUSICA`.
- Fotos (opcional): crea `tarjeta/fotos/`, copia las fotos y escribe sus rutas en `FOTO_PORTADA` (va dentro del arco de la portada; mejor vertical) y en `GALERIA` (sección «Nuestra historia» con visor). Vacío = no se muestra.
- Hospedaje (opcional): lista `HOSPEDAJE` con `nombre`, `texto` y `enlace`. `[]` = se oculta.

## Diseño y animaciones

- **Ilustraciones** (`flora.js`): rosas en capas, eucalipto, olivo, bayas y el sello de lacre se dibujan por código en SVG. No hay imágenes que descargar y se ven nítidas en cualquier pantalla.
- **Sobre**: papel con textura, sello de lacre en relieve que se parte en dos, solapa que gira en 3D con forro salvia y filete dorado, y la carta que sale del sobre.
- **Animaciones** (`animaciones.js`, con GSAP + ScrollTrigger): entrada de la portada (flores, arco dorado que se dibuja, nombres que aparecen como escritos), contenido que aparece al bajar, línea del itinerario que se dibuja con el scroll, flores con parallax, pétalos que caen en canvas y confeti al confirmar.
- **Cuenta regresiva**: muestra meses · días · horas · min mientras falte más de un mes; en el último mes pasa a días · horas · min · seg.
- **Mobile-first**: los estilos base son para celular; tablet (≥ 768 px) y escritorio (≥ 1024 px) solo agregan cambios.
- Si GSAP no carga o el teléfono tiene activado «reducir movimiento», la tarjeta funciona con animaciones simples. En teléfonos modestos se dibujan menos pétalos.

## 2. Supabase

Todas las bodas usan el **mismo proyecto** (el de los XV, `dgogtngftdqibxrwmgzs`) y la **misma tabla** `boda_invitados`. Cada invitado lleva su `evento`, y cada tarjeta y cada panel solo ven el suyo.

- La tabla y las funciones **ya existen**. La estructura está en `lista/supabase/schema.sql`, que se puede volver a correr sin borrar datos. Para pasar de una sola boda a varias se usó una vez [`boda/migracion-varias-bodas.sql`](../boda/migracion-varias-bodas.sql).
- **Un solo correo para todas las bodas:** `listaboda.tarjetas@gmail.com`, con `evento: "*"` (ver [`boda/acceso-un-correo.sql`](../boda/acceso-un-correo.sql)). Opcionalmente, una boda puede tener su propio usuario ligado a su evento:
  ```sql
  update auth.users
     set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"panel":"boda","evento":"boda02"}'
   where email = 'correo-de-la-boda@gmail.com';
  ```
- `SUPABASE_URL` y `SUPABASE_ANON_KEY` ya están puestos en `tarjeta/datos.js` y `lista/config.js`. La anon key es pública por diseño; RLS protege la lista.

La tarjeta solo usa tres funciones públicas:
- `boda_invitacion(codigo)`: lee **una** invitación personal.
- `boda_responder(codigo, …)`: guarda la respuesta; nunca más personas que los pases.
- `boda_registrar(nombre, …, p_evento)`: confirmación sin enlace, dentro de su boda, como máximo 10 personas y sin nombres repetidos.

El panel tiene:
- Ingreso por persona (columna `presentes`).
- Modales de confirmación.
- Nombres únicos por boda.
- Cierre de sesión tras 30 min sin uso (`INACTIVIDAD_MIN`).

## 3. Vercel (dos proyectos por boda)

Se despliegan las **copias** de `boda/`, no esta plantilla:

| Proyecto | Root Directory | Framework / Build |
|---|---|---|
| Tarjeta | `boda/bodaNN/tarjeta` | Other · sin build |
| Lista | `boda/bodaNN/lista` | Other · sin build |

Copia la URL de la tarjeta en `TARJETA_URL` de `boda/bodaNN/lista/config.js`. `vercel.json` activa `cleanUrls`; el panel envía `X-Robots-Tag: noindex`.

## Probar en local

```bash
cd 04-boda            # o boda/boda01, etc.
python -m http.server 8080
# tarjeta: http://localhost:8080/tarjeta/
# panel:   http://localhost:8080/lista/
```

La plantilla usa `EVENTO: 'demo'`: para entrar a su panel hace falta un usuario con `"evento":"demo"`.

## Archivos

```
04-boda/
├── tarjeta/
│   ├── index.html          estructura
│   ├── styles.css          estilos (marfil, salvia y dorado)
│   ├── script.js           relleno desde datos.js, sobre, cuenta, confirmación, pase QR
│   ├── flora.js            ilustraciones botánicas y sello de lacre (SVG)
│   ├── animaciones.js      GSAP, pétalos, confeti
│   ├── datos.js            ← DATOS DE LA BODA
│   ├── qrcode-generator.js QR (Kazuhiko Arase, MIT)
│   ├── favicon.svg
│   └── vercel.json
└── lista/
    ├── index.html          redirige a login
    ├── login.html/.js      acceso (Supabase Auth)
    ├── lista.html/.js      panel
    ├── styles.css
    ├── config.js           ← CONFIGURACIÓN DEL PANEL
    ├── supabase/schema.sql
    ├── favicon.svg
    └── vercel.json
```
