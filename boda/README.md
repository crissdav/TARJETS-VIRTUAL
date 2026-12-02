# 💍 Bodas

Cada carpeta es una boda con su **tarjeta** (invitación) y su **lista** (panel de invitados):

```
boda/
├── boda01/   ← primera boda
│   ├── tarjeta/
│   └── lista/
├── boda02/
└── …
```

La plantilla de la que se copian es [`04-boda`](../04-boda/). Las mejoras se hacen ahí primero y luego se llevan a cada boda.

Todas las bodas usan **el mismo proyecto de Supabase** y la **misma tabla** (`boda_invitados`). Cada invitado lleva su `evento` (`boda01`, `boda02`…), así que **cada tarjeta y cada panel solo ven a sus propios invitados**. Los nombres no se repiten **dentro de la misma boda**.

| Boda | EVENTO | Tarjeta | Panel | Usuario del panel |
|---|---|---|---|---|
| boda01 (Bianca & Pedro, 16-01-2027) | `boda01` | https://boda-bianca-pedro.vercel.app/ | `boda-bianca-pedro-lista` | bianca&pedro01@gmail.com (novios) · lista_boda01@gmail.com (administración) |

> **Pendiente (una sola vez):** correr [`migracion-varias-bodas.sql`](migracion-varias-bodas.sql) en Supabase (SQL Editor → Run). Agrega la columna `evento`, pasa los invitados existentes a `boda01` y liga `lista_boda01@gmail.com` y `bianca&pedro01@gmail.com` a `boda01` (crear antes ese usuario en Authentication → Users). Hasta entonces, el panel no deja entrar y las tarjetas no guardan confirmaciones.

## Probar una boda en local

```bash
cd boda/boda01
python -m http.server 8080
# tarjeta: http://localhost:8080/tarjeta/
# panel:   http://localhost:8080/lista/
```

Usa la base real de Supabase, así que lo que se confirme en local queda guardado en esa boda.

## Crear una boda nueva (ejemplo: boda02)

### 1. Copiar la plantilla
```bash
cp -r 04-boda boda/boda02
```

### 2. Ponerle su identificador
En **los dos** archivos, el mismo valor:
- `boda/boda02/tarjeta/datos.js` → `EVENTO: 'boda02',`
- `boda/boda02/lista/config.js` → `EVENTO: 'boda02',`

Solo minúsculas, números, `-` o `_`.

### 3. Datos de la boda
- `tarjeta/datos.js`: novios, fecha, lugares, itinerario, WhatsApp, música, etc.
- `lista/config.js`: `NOVIOS`, `FECHA_TEXTO` y, después del paso 5, `TARJETA_URL`.

### 4. Usuario del panel (Supabase)
1. **Authentication → Users → Add user**: correo y contraseña, con **Auto Confirm User**.
2. En **SQL Editor**:
   ```sql
   update auth.users
      set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"panel":"boda","evento":"boda02"}'
    where email = 'correo-de-la-boda02@gmail.com';
   ```

Ese usuario solo podrá ver los invitados de `boda02`. No hace falta volver a correr `schema.sql`: la tabla ya sirve para todas las bodas.

### 5. Vercel (dos proyectos por boda)
| Proyecto | Root Directory | Framework |
|---|---|---|
| Tarjeta | `boda/boda02/tarjeta` | Other |
| Lista | `boda/boda02/lista` | Other |

Copia la URL de la tarjeta en `TARJETA_URL` de `boda/boda02/lista/config.js` y súbelo.

### 6. Agregar la fila de la boda en la tabla de arriba.
