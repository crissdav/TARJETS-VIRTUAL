# 💍 boda01: Tarjeta de invitación y Lista de invitados

Primera boda de la carpeta [`boda/`](../README.md). Es una copia de la plantilla [`04-boda`](../../04-boda/) con su propio identificador: **`EVENTO: 'boda01'`**.

Son dos sitios estáticos que se publican en **Vercel** y guardan los datos en **Supabase** (el mismo proyecto de los XV):

| Carpeta | Qué es | Quién la usa |
|---|---|---|
| `tarjeta/` | Invitación digital: sobre con sello, cuenta regresiva, calendario, lugares, itinerario, dress code, regalos, confirmación y pase QR | Invitados |
| `lista/` | Panel privado: invitados, envío de invitaciones por WhatsApp, respuestas en vivo, ingreso por persona con escáner QR, CSV y PDF | Los novios |

## Estado actual

| | |
|---|---|
| Evento | `boda01` |
| Tarjeta | https://boda-bianca-pedro.vercel.app/ (Vercel, proyecto `boda-bianca-pedro`) |
| Panel | Vercel, proyecto `boda-bianca-pedro-lista` (Root Directory `boda/boda01/lista`) |
| Usuario del panel | `listaboda.tarjetas@gmail.com`, el correo único de todas las bodas (`app_metadata` `{"panel":"boda","evento":"*"}`). Solo para iniciar sesión: no se verifica ni recibe correos |
| WhatsApp que recibe las confirmaciones | +51 917 845 115 |
| Novios | **Bianca** Carolyn Sarmiento Céspedes & **Pedro** Eduardo Ríos Panduro |
| Padres y padrinos | listos |
| Regalos | BCP Soles, CCI y Yape (con botón Copiar) |
| Fecha | **sábado 16 de enero de 2027** (`FECHA` en `datos.js`) · confirmar antes del 31 de diciembre de 2026 |
| Diseño | **Dusty Blue** en acuarela: fondo en degradado azul/gris claro, manchas y marcos sombreados tipo acuarela (sin flores en las esquinas), sello azul «BP» |
| Fotos | carpeta `tarjeta/fotos/` (pendientes): `portada.jpg` y `foto-01.jpg` … `foto-12.jpg` en **papel rasgado** (collage con tamaños y estilos distintos: rasgado, polaroid, con cinta) y fotos de fondo `fondo-portada.jpg`, `fondo-cuenta.jpg`, `fondo-confirmar.jpg` con velo azul. Ver `tarjeta/fotos/LEEME.txt` |
| Hora, ciudad, lugares, direcciones e itinerario | **por confirmar** |
| Música | `tarjeta/musica_boda_01.mp3` (1,1 MB, 47 s en bucle): suena al abrir el sobre |

### 🔐 Credenciales
Están en **`credenciales.local.md`**, dentro de esta carpeta y **solo en la computadora del administrador**. Ese archivo está en `.gitignore` (`*.local.md`), así que nunca se sube.

> ⚠️ El repositorio de GitHub es **público**: nunca escribas contraseñas en el README ni en ningún archivo que se suba. Quien tenga la contraseña del panel ve a todos los invitados, con sus teléfonos y mensajes.

| Usuario del panel | Para quién |
|---|---|
| `listaboda.tarjetas@gmail.com` | todas las bodas (también se les da a los novios) |

> Con ese correo se entra al panel de cualquier boda. Cambiar su contraseña la cambia para todas a la vez.

### Configuración en Supabase (una sola vez, en este orden)
Proyecto `dgogtngftdqibxrwmgzs` (el de los XV), en https://supabase.com/dashboard.

1. **Crear el usuario de los novios:** Authentication → Users → **Add user** → **Create new user**.
   - Email: `biancaypedro01@gmail.com`
   - Password: la de `credenciales.local.md`
   - Marcar **Auto Confirm User** → **Create user**.
2. **Correr la migración:** SQL Editor → New query → pegar todo [`../migracion-varias-bodas.sql`](../migracion-varias-bodas.sql) → **Run**. Hace todo lo demás:
   - Agrega la columna `evento` y pasa a `boda01` los invitados que ya existían.
   - Liga `biancaypedro01@gmail.com` a `boda01` y quita el acceso a `lista_boda01@gmail.com`, que ya no se usa.
   - Deja los nombres únicos por boda, las reglas de seguridad (RLS) por boda y la función `boda_registrar` con `p_evento`.
3. **Comprobar:** el resultado del paso 2 debe listar solo `biancaypedro01@gmail.com` con `evento = boda01`.

✅ **Estado:** migración aplicada (columna `evento`, reglas por boda y `boda_registrar` con `p_evento`).

✅ **Un solo correo, aplicado:** `listaboda.tarjetas@gmail.com` entra a todas las bodas ([`../acceso-un-correo.sql`](../acceso-un-correo.sql)). `biancaypedro01@gmail.com` y `lista_boda01@gmail.com` ya no tienen acceso.
4. **Ya está hecho, no hay que repetirlo:** la tabla `boda_invitados`, las funciones de la tarjeta (`schema.sql`), la extensión `unaccent`, las claves en `datos.js` y `config.js`, y el registro público desactivado.

Para cambiar la contraseña más adelante: Authentication → Users → el usuario → **Reset password** / **Update user**.

### Pendiente para que funcione
1. En Vercel, crear los proyectos `boda-bianca-pedro` (Root Directory `boda/boda01/tarjeta`) y `boda-bianca-pedro-lista` (`boda/boda01/lista`).
2. Completar en `tarjeta/datos.js` la hora, la ciudad, los lugares (con enlace de Google Maps) y el itinerario. Copiar las fotos en `tarjeta/fotos/`.

## Cómo funciona

### Invitaciones y confirmación
1. Los novios agregan invitados en el panel, uno por uno o pegando la lista desde Excel (`nombre; pases; teléfono`), con el **número de pases** de cada uno.
2. Cada invitado tiene un **enlace personal** (`https://boda-bianca-pedro.vercel.app/?i=codigo`). En los que aún no responden, **Enviar por WhatsApp** manda la invitación con un mensaje ya escrito y **Copiar enlace** lo copia.
3. Al abrir su enlace, la tarjeta saluda al invitado por su nombre («Para Familia Rojas») y muestra cuántos lugares tiene reservados.
4. El invitado responde **sí o no**, cuántas personas van (empieza en 1, hasta sus pases), el **nombre de cada acompañante** (un campo por persona extra, obligatorio) y un mensaje opcional. Queda guardado al instante en el panel.
5. Si confirma, recibe un **pase QR** con su nombre y el número de personas, para descargar o guardar en el celular.
6. Después, **Avisar por WhatsApp** abre un chat con los novios (+51 917 845 115) con la confirmación ya escrita. Es un aviso extra: la respuesta ya quedó guardada en el panel.
7. Con `RSVP_ABIERTO: true`, quien no tiene enlace personal también puede confirmar escribiendo su nombre. En el panel aparece como *«se anotó desde la tarjeta»*.
8. Si no hay conexión con Supabase, la tarjeta permite confirmar solo **por WhatsApp**.

### Nombres únicos
- Dentro de boda01 **no puede haber dos invitados con el mismo nombre**. No se distinguen mayúsculas, tildes ni espacios de más: «Juan Pérez» y «juan perez» cuentan como el mismo.
- En la tarjeta aparece: *«Ya existe un invitado con ese nombre…»*. Quien ya se anotó puede usar **Cambiar mi respuesta**, porque la tarjeta lo reconoce por su código.
- En el panel, al agregar o renombrar aparece: *«Ya existe ese invitado: «…»»*.
- Otra boda (boda02…) sí puede tener a una persona con el mismo nombre.

### Panel de la lista
- **Dos apartados:** **Invitados** (asisten y sin responder; es la lista para confirmar e ingresar) y **No asistirán** (quienes marcaron «No podré asistir», con su mensaje). **Volver a la lista** devuelve a alguien a *sin responder*.
- **Botones de cada ficha:** **Confirmar**, **Editar** y **Eliminar**. El botón Confirmar cambia según el estado del invitado:
  - Sin responder: **Confirmar asistencia** (por ejemplo, si confirmó por teléfono).
  - Asistirá: **Confirmar ingreso**, que se usa el día de la boda.
  - Ya ingresó: **Ingresó ✓**, que permite deshacer.
- **Ingreso por persona:** si la invitación es de 2 o más, hay un botón **Confirmar / Quitar** para el invitado y uno para cada acompañante, independientes entre sí, más uno general (**Confirmar a los 2**). Se guarda quién entró (columna `presentes`).
- **Modales de confirmación:** cada acción (confirmar o quitar ingreso, confirmar asistencia, volver a la lista, eliminar) abre una ventana con las personas afectadas. Solo se guarda al aceptar; Cancelar, Escape o tocar fuera no cambian nada.
- **Escanear pase:** en la puerta, con la cámara del celular, muestra el invitado, sus acompañantes y los mismos botones por persona. Avisa si el pase ya se usó o si la persona no había confirmado.
- **Contadores en vivo:** invitaciones, pases, asistirán, no asistirán, sin responder y ya ingresaron. La lista se actualiza cada 15 s.
- **Exportar:** CSV (incluye quiénes ingresaron) y PDF (asistentes y «No asistirán» por separado).
- **Seguridad:** junto a «En vivo» se ve el contador **«🔒 Sesión: mm:ss»**; la sesión se cierra tras **15 minutos sin usar el panel** (`INACTIVIDAD_MIN: 15` en `lista/config.js`), con aviso 1 minuto antes. También se cierra al volver después de ese tiempo con la pestaña cerrada. Solo entra un usuario con `panel = boda` y `evento = boda01`.

### Datos por confirmar
Mientras falten datos, la tarjeta no muestra nada inventado:
- Lugares, direcciones, horas e itinerario dicen **«… por confirmar»**.
- El botón **Cómo llegar** solo aparece cuando hay enlace de Google Maps (`MAPA`).
- Con `HORA_POR_CONFIRMAR: true`, el calendario dice «Hora por confirmar» y **Agendar en mi calendario** guarda el día completo.
- La cuenta regresiva y el calendario usan la fecha de `FECHA`.

## Datos de la boda

**`tarjeta/datos.js`** (todo lo marcado `← CAMBIAR`):
- `EVENTO: 'boda01'`: no cambiar; tiene que coincidir con `lista/config.js`.
- `NOVIA`, `NOVIO`, `FECHA`, `HORA_POR_CONFIRMAR`, `CIUDAD`, `FRASE`.
- `PADRES_NOVIA`, `PADRES_NOVIO`, `PADRINOS` (las filas vacías se ocultan).
- `CEREMONIA` y `RECEPCION`: `LUGAR`, `DIRECCION`, `HORA`, `MAPA`.
- `ITINERARIO`, con iconos `anillos, copas, cena, baile, pastel, luna, camara, musica`.
- `DRESS_CODE`, `DRESS_TEXTO`, `DRESS_COLORES`, `DRESS_NOTA`.
- `REGALOS` (agrega `copiar: 'número'` para el botón Copiar; `[]` oculta la sección).
- `WHATSAPP`, `CONFIRMAR_ANTES`, `MAX_PERSONAS_SIN_INVITACION`, `RSVP_ABIERTO`, `HASHTAG`.
- `MUSICA: 'musica_boda_01.mp3'`: la canción está en `tarjeta/`. Si el archivo no existe, el botón de música no aparece.
- **Fotos:** copia en `tarjeta/fotos/` `portada.jpg` (va en el arco de la portada; mejor vertical) y `foto-01.jpg` … `foto-12.jpg` (sección «Nuestra historia», con visor). Las que no estén no se muestran y, si no hay ninguna, la sección se oculta sola. Detalles en `tarjeta/fotos/LEEME.txt`.
- Opcional: `HOSPEDAJE`.

**`lista/config.js`**:
- `EVENTO: 'boda01'`, `NOVIOS`, `FECHA_TEXTO`.
- `TARJETA_URL`: `https://boda-bianca-pedro.vercel.app/`, que se usa para armar los enlaces personales.
- `INACTIVIDAD_MIN`: 15.
- `MENSAJE`: texto de la invitación por WhatsApp (`{nombre}`, `{pases}`, `{enlace}`).

## Diseño y animaciones (tarjeta)

- **Ilustraciones** (`flora.js`): rosas en capas, eucalipto, olivo, bayas y el sello de lacre, dibujados por código en SVG. Se ven nítidas en cualquier pantalla.
- **Sobre:** papel con textura, sello de lacre en relieve que se parte en dos, solapa que gira en 3D con forro salvia y filete dorado, y la carta que sale del sobre.
- **Animaciones** (`animaciones.js`, con GSAP + ScrollTrigger):
  - Entrada de la portada: flores, arco dorado que se dibuja y nombres que aparecen como escritos.
  - Contenido que aparece al bajar y línea del itinerario que se dibuja con el scroll.
  - Parallax en las flores, pétalos que caen y confeti al confirmar.
- **Cuenta regresiva:** meses · días · horas · min mientras falte más de un mes; en el último mes, días · horas · min · seg.
- **Mobile-first:** los estilos base son para celular; tablet (≥ 768 px) y escritorio (≥ 1024 px) solo agregan cambios. Letra y gráficos grandes.
- Si GSAP no carga, o el teléfono tiene activado «reducir movimiento», la tarjeta funciona con animaciones simples.

## Supabase

Proyecto `dgogtngftdqibxrwmgzs`, compartido con los XV y con las demás bodas. Tabla `public.boda_invitados`, en la que cada fila lleva su `evento`.

- **RLS:** el panel solo lee y escribe filas con `evento` igual al `app_metadata.evento` del usuario. Sin sesión, la tabla no se puede leer.
- La **tarjeta** solo usa tres funciones públicas:
  - `boda_invitacion(codigo)`: lee **una** invitación personal.
  - `boda_responder(codigo, …)`: guarda la respuesta; nunca más personas que los pases.
  - `boda_registrar(nombre, …, p_evento)`: confirmación sin enlace, dentro de su boda, como máximo 10 personas y sin nombres repetidos (`ya_existe`).
- Índice único `(evento, nombre normalizado)`.
- La estructura completa está en [`lista/supabase/schema.sql`](lista/supabase/schema.sql), que se puede volver a correr sin borrar datos.

## Vercel

| Proyecto | Root Directory | Framework / Build |
|---|---|---|
| Tarjeta (`boda-bianca-pedro`) | `boda/boda01/tarjeta` | Other · sin build |
| Lista (`boda-bianca-pedro-lista`) | `boda/boda01/lista` | Other · sin build |

Cada `git push` a `main` vuelve a publicar los dos proyectos. `vercel.json` activa `cleanUrls`; el panel envía `X-Robots-Tag: noindex` para que no aparezca en buscadores.

## Probar en local

Desde la carpeta de esta boda (`boda/boda01`):

```bash
python -m http.server 8080
# tarjeta: http://localhost:8080/tarjeta/
# panel:   http://localhost:8080/lista/
```

O con `npx serve .`, en el puerto 3000. **Usa la base real de Supabase:** lo que confirmes o agregues en local queda guardado en boda01.

## Archivos

```
boda/boda01/
├── tarjeta/
│   ├── index.html          estructura
│   ├── styles.css          estilos (marfil, salvia y dorado; mobile-first)
│   ├── script.js           relleno desde datos.js, sobre, cuenta, confirmación, pase QR
│   ├── flora.js            ilustraciones botánicas y sello de lacre (SVG)
│   ├── animaciones.js      GSAP, pétalos, confeti
│   ├── datos.js            ← DATOS DE LA BODA (EVENTO 'boda01')
│   ├── qrcode-generator.js QR (Kazuhiko Arase, MIT)
│   ├── favicon.svg / favicon-32.png / apple-touch-icon.png
│   └── vercel.json
└── lista/
    ├── index.html          redirige al acceso
    ├── login.html/.js      acceso (Supabase Auth + cierre por inactividad)
    ├── lista.html/.js      panel
    ├── styles.css
    ├── config.js           ← CONFIGURACIÓN DEL PANEL (EVENTO 'boda01')
    ├── supabase/schema.sql
    ├── favicon.svg / favicon-32.png / apple-touch-icon.png
    └── vercel.json
```
