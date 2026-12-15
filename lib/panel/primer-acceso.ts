import { createHash, timingSafeEqual } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';

/** Correo del primer administrador (Ariadna, 15/12). */
export const CORREO_PRIMER_ADMIN = 'info@inmocafealicante.com';

/**
 * La página de primer acceso solo existe mientras no haya NINGÚN usuario y
 * esté puesta la variable PRIMER_ACCESO_CODIGO. Con un usuario creado, 404.
 */
export async function primerAccesoAbierto(): Promise<boolean> {
  if (!process.env.PRIMER_ACCESO_CODIGO) return false;
  const [{ n }] = await db().select({ n: sql<number>`count(*)::int` }).from(esquema.usuariosPanel);
  return n === 0;
}

/** Compara el código sin dar pistas por el tiempo de respuesta. */
export function codigoCorrecto(escrito: string): boolean {
  const real = process.env.PRIMER_ACCESO_CODIGO;
  if (!real) return false;
  const h = (v: string) => createHash('sha256').update(v).digest();
  return timingSafeEqual(h(escrito.trim()), h(real.trim()));
}
