import { asc, eq } from 'drizzle-orm';
import type { MapaContenidos } from '@/content/bloques';
import { db, esquema } from '@/lib/db';
import { aEvento } from '@/lib/convertir';

/** Lecturas del panel: siempre de la base de datos, sin caché. */
export async function contenidosPanel(): Promise<MapaContenidos> {
  const filas = await db().select().from(esquema.contenidos);
  return Object.fromEntries(filas.map((f) => [f.clave, f.valor ?? null]));
}

export async function eventosPanel() {
  const filas = await db().select().from(esquema.eventos).orderBy(asc(esquema.eventos.orden), asc(esquema.eventos.id));
  return filas.map(aEvento);
}

export async function ajustesPanel() {
  const [fila] = await db().select().from(esquema.ajustes).where(eq(esquema.ajustes.id, 1));
  if (!fila) throw new Error('No hay ajustes en la base de datos.');
  return fila.datos;
}
