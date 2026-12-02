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
| boda01 (Bianca & Pedro, 16-01-2027) | `boda01` | https://boda-bianca-pedro.vercel.app/ | `boda-bianca-pedro-lista` | listaboda.tarjetas@gmail.com |

> ✅ **Ya aplicada:** se corrió [`migracion-varias-bodas.sql`](migracion-varias-bodas.sql) en Supabase (SQL Editor → Run). Agrega la columna `evento`, pasa los invitados existentes a `boda01` y liga `biancaypedro01@gmail.com` a `boda01` (crear antes ese usuario en Authentication → Users). Para las bodas nuevas no hace falta volver a correrla.

## Acceso con un solo correo ✅ (ya aplicado)
Para activar `listaboda.tarjetas@gmail.com` en todas las bodas se hizo una vez:
1. Supabase → **Authentication → Users → Add user**: `listaboda.tarjetas@gmail.com`, su contraseña, **Auto Confirm User**.
2. **SQL Editor**: correr [`acceso-un-correo.sql`](acceso-un-correo.sql). Habilita `evento: "*"` en las reglas, da acceso a `listaboda.tarjetas@gmail.com` y quita el acceso a los correos anteriores.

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

### 4. Usuario del panel: no hace falta crear nada
Todas las bodas usan **un único correo**, **`listaboda.tarjetas@gmail.com`** (`app_metadata` `{"panel":"boda","evento":"*"}`). Entra al panel de cualquier boda, y cada panel solo muestra los invitados de su propio `EVENTO`. La contraseña está en `credenciales.local.md`, que nunca se sube.

> ⚠️ Quien tenga ese correo y su contraseña puede entrar al panel de **cualquier** boda si conoce su dirección. Cambiar la contraseña la cambia para todas las bodas a la vez (Authentication → Users → listaboda.tarjetas@gmail.com).

Opcional: para que una pareja vea **solo su boda**, crea un usuario aparte y ligalo a su evento:
```sql
update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"panel":"boda","evento":"boda02"}'
 where email = 'correo-de-la-boda02@gmail.com';
```

No hace falta volver a correr `schema.sql`: la tabla ya sirve para todas las bodas.

### 5. Vercel (dos proyectos por boda)
| Proyecto | Root Directory | Framework |
|---|---|---|
| Tarjeta | `boda/boda02/tarjeta` | Other |
| Lista | `boda/boda02/lista` | Other |

Copia la URL de la tarjeta en `TARJETA_URL` de `boda/boda02/lista/config.js` y súbelo.

### 6. Agregar la fila de la boda en la tabla de arriba.
