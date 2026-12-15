/**
 * Prepara la base de datos antes de cada compilación (también en Vercel):
 *   1. Aplica las migraciones pendientes (db/migraciones).
 *   2. Copia la semilla (db/semilla.ts) SOLO donde falta: bloques de contenido
 *      nuevos, plantillas nuevas, ajustes y eventos si la tabla está vacía.
 *      Nunca sobrescribe lo que el equipo haya cambiado en el panel.
 *
 * Usa DATABASE_URL_UNPOOLED si existe (recomendado por Neon para migraciones).
 */
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { and, eq, sql } from 'drizzle-orm';
import { Pool } from 'pg';
import * as esquema from '../db/esquema';
import { cambiosDeSemilla, semillaAjustes, semillaContenidos, semillaEventos, semillaPlantillas } from '../db/semilla';

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error('✗ Falta DATABASE_URL: conecta la base de datos de Neon al proyecto en Vercel (o pon la variable en .env.local).');
  process.exit(1);
}

const pool = new Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema: esquema });

try {
  await migrate(db, { migrationsFolder: 'db/migraciones' });
  console.log('✓ Migraciones aplicadas.');

  const filas = Object.entries(semillaContenidos).map(([clave, valor]) => ({ clave, valor }));
  const nuevos = await db.insert(esquema.contenidos).values(filas).onConflictDoNothing().returning({ clave: esquema.contenidos.clave });

  // Textos iniciales cambiados: solo si siguen sin tocar en el panel.
  let cambiados = 0;
  for (const c of cambiosDeSemilla) {
    const r = await db
      .update(esquema.contenidos)
      .set({ valor: c.despues, actualizado: new Date() })
      .where(and(eq(esquema.contenidos.clave, c.clave), sql`${esquema.contenidos.valor} = ${JSON.stringify(c.antes)}::jsonb`))
      .returning({ clave: esquema.contenidos.clave });
    cambiados += r.length;
  }

  const nuevasPlantillas = await db
    .insert(esquema.plantillasCorreo)
    .values(semillaPlantillas)
    .onConflictDoNothing()
    .returning({ tipo: esquema.plantillasCorreo.tipo });

  const ajustesNuevos = await db
    .insert(esquema.ajustes)
    .values({ id: 1, datos: semillaAjustes })
    .onConflictDoNothing()
    .returning({ id: esquema.ajustes.id });

  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(esquema.eventos);
  let eventosNuevos = 0;
  if (n === 0) {
    await db.insert(esquema.eventos).values(
      semillaEventos.map(({ precioEuros, ...e }) => ({
        ...e,
        precioCentimos: precioEuros === null ? null : Math.round(precioEuros * 100),
      })),
    );
    eventosNuevos = semillaEventos.length;
  }

  console.log(
    `✓ Semilla: ${nuevos.length} bloques de contenido (${cambiados} textos iniciales actualizados), ${nuevasPlantillas.length} plantillas, ` +
      `${ajustesNuevos.length ? 'ajustes' : 'ajustes ya estaban'}, ${eventosNuevos} eventos.`,
  );
} catch (e) {
  console.error('✗ No se ha podido preparar la base de datos:', e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await pool.end();
}
