import { and, desc, eq, exists, not, sql, type SQL } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';

export type FiltroInteresados = 'todos' | 'nunca' | 'ya';
export type EstadoInteresados = 'confirmado' | 'pendiente' | 'baja';

/**
 * Interesados de un evento. «No han venido nunca» = sin ninguna asistencia
 * marcada en una fecha de ESE evento (la asistencia se marca en la fase 3).
 */
export async function interesados(eventoId: number, filtro: FiltroInteresados, estado: EstadoInteresados) {
  const s = esquema.suscriptores;
  const i = esquema.inscripciones;
  const se = esquema.sesiones;
  const asistio = exists(
    db()
      .select({ uno: sql`1` })
      .from(i)
      .innerJoin(se, eq(se.id, i.sesionId))
      .where(and(eq(se.eventoId, s.eventoId), sql`lower(${i.correo}) = ${s.correo}`, eq(i.asistio, true))),
  );
  const condiciones: SQL[] = [eq(s.eventoId, eventoId), eq(s.estado, estado)];
  if (filtro === 'nunca') condiciones.push(not(asistio));
  if (filtro === 'ya') condiciones.push(asistio);
  return db()
    .select({
      id: s.id,
      correo: s.correo,
      nombre: s.nombre,
      idioma: s.idioma,
      estado: s.estado,
      creado: s.creado,
      confirmado: s.confirmado,
      baja: s.baja,
      consentimientoVersion: s.consentimientoVersion,
      haVenido: sql<boolean>`${asistio}`,
    })
    .from(s)
    .where(and(...condiciones))
    .orderBy(desc(s.creado));
}

export async function recuentos(eventoId: number) {
  const filas = await db()
    .select({ estado: esquema.suscriptores.estado, n: sql<number>`count(*)::int` })
    .from(esquema.suscriptores)
    .where(eq(esquema.suscriptores.eventoId, eventoId))
    .groupBy(esquema.suscriptores.estado);
  const n = (e: string) => filas.find((f) => f.estado === e)?.n ?? 0;
  return { confirmado: n('confirmado'), pendiente: n('pendiente'), baja: n('baja') };
}
