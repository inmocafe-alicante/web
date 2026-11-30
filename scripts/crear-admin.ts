/**
 * Crea (o recupera) un administrador del panel. La contraseña se escribe aquí,
 * en la consola, y no se guarda en ningún sitio más que cifrada en la base de datos.
 *
 *   npm run panel:admin -- info@inmocafealicante.com
 *
 * Necesita DATABASE_URL de la base de datos donde se quiere crear (la de
 * Preview o la de producción): ver README, «Primer administrador».
 */
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { Pool } from 'pg';
import { hash } from '@node-rs/argon2';
import * as esquema from '../db/esquema';

const LONGITUD_MINIMA = 12;
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('✗ Falta DATABASE_URL.');
  process.exit(1);
}

let silencio = false;
const salida = new Writable({
  write(trozo, codificacion, listo) {
    if (!silencio) process.stdout.write(trozo, codificacion);
    listo();
  },
});
const rl = createInterface({ input: process.stdin, output: salida, terminal: Boolean(process.stdin.isTTY) });
const lineas = rl[Symbol.asyncIterator]();
async function preguntar(texto: string, oculto = false): Promise<string> {
  process.stdout.write(texto);
  silencio = oculto;
  const { value } = await lineas.next();
  silencio = false;
  if (oculto) process.stdout.write('\n');
  return String(value ?? '').trim();
}

const pool = new Pool({ connectionString: url, max: 1 });
try {
  const db = drizzle(pool, { schema: esquema });
  const correo = (process.argv[2] || (await preguntar('Correo: '))).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) throw new Error('Correo no válido.');
  const [existe] = await db.select().from(esquema.usuariosPanel).where(eq(esquema.usuariosPanel.correo, correo));
  const nombre = existe?.nombre ?? ((await preguntar('Nombre: ')) || 'Administración');
  const c1 = await preguntar(`Contraseña (al menos ${LONGITUD_MINIMA} caracteres): `, true);
  if (c1.length < LONGITUD_MINIMA) throw new Error('La contraseña es demasiado corta.');
  const c2 = await preguntar('Repítela: ', true);
  if (c1 !== c2) throw new Error('Las contraseñas no coinciden.');
  const cifrada = await hash(c1, { memoryCost: 19456, timeCost: 2, parallelism: 1 });

  if (existe) {
    await db
      .update(esquema.usuariosPanel)
      .set({ papel: 'administrador', activo: true, hashContrasena: cifrada, intentosFallidos: 0, bloqueadoHasta: null })
      .where(eq(esquema.usuariosPanel.id, existe.id));
    await db.delete(esquema.sesionesPanel).where(eq(esquema.sesionesPanel.usuarioId, existe.id));
    await db.insert(esquema.registroActividad).values({ usuarioId: existe.id, accion: 'Administrador recuperado desde la consola' });
    console.log(`✓ ${correo} es administrador y tiene contraseña nueva.`);
  } else {
    const [u] = await db
      .insert(esquema.usuariosPanel)
      .values({ nombre, correo, papel: 'administrador', hashContrasena: cifrada })
      .returning({ id: esquema.usuariosPanel.id });
    await db.insert(esquema.registroActividad).values({ usuarioId: u.id, accion: 'Primer administrador creado desde la consola' });
    console.log(`✓ Administrador creado: ${correo}. Ya puedes entrar en /panel.`);
  }
} catch (e) {
  console.error('✗', e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
