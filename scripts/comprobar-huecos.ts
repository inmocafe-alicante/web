/**
 * Datos que faltan (§0, regla 4 y §8). Lee la base de datos.
 *
 * - `npm run huecos`: lista todo lo que falta (en la web no se ve).
 * - En la compilación de PRODUCCIÓN (VERCEL_ENV=production) o con
 *   `--estricto`: falla SOLO si faltan textos legales. El resto no bloquea.
 * - Siempre: falla si una foto con ruta local (/fotos/…) no está en /public.
 */
import fs from 'node:fs';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as esquema from '../db/esquema';
import { clavesRepetidas, datosPendientes } from '../lib/pendientes';
import { aEvento } from '../lib/convertir';
import type { MapaContenidos } from '../content/bloques';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('✗ Falta DATABASE_URL.');
  process.exit(1);
}
const pool = new Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema: esquema });

try {
  const repetidas = clavesRepetidas();
  if (repetidas.length) throw new Error(`Claves de contenido repetidas: ${repetidas.join(', ')}`);

  const filas = await db.select().from(esquema.contenidos);
  const contenidos: MapaContenidos = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
  const eventos = (await db.select().from(esquema.eventos)).map(aEvento);
  const [fila] = await db.select().from(esquema.ajustes);
  if (!fila) throw new Error('No hay ajustes en la base de datos (ejecuta npm run db:preparar).');

  const fotos = [
    ...Object.values(contenidos).flatMap((v) => (v && 'src' in v ? [v.src] : [])),
    ...eventos.flatMap((e) => (e.foto ? [e.foto.src] : [])),
    ...(fila.datos.carta ? [fila.datos.carta.src] : []),
  ].filter((src) => src.startsWith('/'));
  const perdidas = [...new Set(fotos)].filter((src) => !fs.existsSync(`public${src}`));
  if (perdidas.length) {
    for (const f of perdidas) console.error(`✗ El archivo public${f} está en la base de datos pero no en el repositorio.`);
    process.exitCode = 1;
  }

  const lista = datosPendientes({ contenidos, eventos, ajustes: fila.datos });
  if (lista.length === 0) console.log('✓ No falta ningún dato.');
  else {
    console.log(`Datos que faltan (${lista.length}); en la web no se muestran:`);
    for (const p of lista) console.log(`  · ${p.grupo} › ${p.dato}${p.bloquea ? '  [bloquea producción]' : ''}`);
  }

  const bloquean = lista.filter((p) => p.bloquea);
  const estricto = process.env.VERCEL_ENV === 'production' || process.argv.includes('--estricto');
  if (bloquean.length) {
    if (estricto) {
      console.error(`\n✗ Compilación de producción detenida: faltan ${bloquean.length} textos legales (§8).`);
      process.exitCode = 1;
    } else {
      console.log(`\n(Faltan ${bloquean.length} textos legales: en producción detienen la compilación. En Preview, no.)`);
    }
  }
} catch (e) {
  console.error('✗', e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await pool.end();
}
