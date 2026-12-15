# web

Web de InmoCafé: eventos, listas e inscripción y tablón de compraventa.

Next.js (App Router) + TypeScript, estilos con CSS Modules, Postgres (Neon) con Drizzle. Español (`/es`) e inglés (`/en`); `/` redirige a `/es`. Panel interno en `/panel`.

## Dónde se cambia cada cosa

**Todo el contenido se cambia en el panel** (`/panel`): textos y fotos de cada página, eventos y fechas, horario, cierres, contacto, correos automáticos y páginas legales. En el código solo está la estructura:

| Qué | Archivo |
|---|---|
| Qué bloques de texto y foto tiene cada página (no sus valores) | `content/bloques.ts` |
| Tablas de la base de datos | `db/esquema.ts` (migraciones en `db/migraciones`) |
| Datos iniciales (se copian a la base de datos solo donde falta) | `db/semilla.ts` |
| Botones, menús y etiquetas de formularios | `diccionarios/es.ts` y `diccionarios/en.ts` |
| Colores y tipografías de la marca | `app/globals.css` |

Un dato vacío **no se muestra en la web** (se oculta la línea, la tarjeta, la foto o el botón). El panel lo lista en «Datos pendientes» y `npm run huecos` en la consola. La compilación de producción solo se detiene si faltan textos legales.

Cada compilación (`npm run build`) aplica las migraciones y copia la semilla donde falte (`scripts/db-preparar.ts`); nunca sobrescribe lo cambiado en el panel.

## Variables de entorno

Ver `.env.example` (solo nombres). En Vercel: `DATABASE_URL` (Neon), `BLOB_READ_WRITE_TOKEN` (Blob), `SESION_SECRETO` y `CORREO_PROVEEDOR`.

## Primer administrador

Sin consola, desde la web:

1. En Vercel, crea la variable `PRIMER_ACCESO_CODIGO` (un código que solo sepas tú) y vuelve a desplegar.
2. Abre `/panel/primer-acceso`, escribe el código, tu nombre y tu contraseña. Se crea el administrador `info@inmocafealicante.com` y entras.
3. En cuanto existe un usuario, esa página da 404. Ya puedes borrar la variable.

Hay que hacerlo una vez en cada base de datos (Preview y producción). El resto del equipo se da de alta desde el panel › Usuarios.

## Uso en local

Necesita un Postgres local y `.env.local` con `DATABASE_URL`, `SESION_SECRETO` y `ALMACEN_LOCAL=1`.

```bash
npm install
npm run db:preparar
npm run dev
```

Iconos de la web (desde el logo real): `node scripts/generar-iconos.mjs`. Migración nueva tras cambiar `db/esquema.ts`: `npm run db:generar`.
