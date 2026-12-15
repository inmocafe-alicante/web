import { and, eq, inArray, sql } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';
import { registrar } from '@/lib/panel/registro';

/**
 * Cancela fechas de eventos (dejan de salir en la web) y avisa a los inscritos.
 *
 * El aviso por correo a los inscritos llega con la inscripción (fase 3): aquí
 * está el punto donde se enviará. Mientras no hay inscripciones, no hay a quién avisar.
 */
export async function cancelarSesiones(ids: number[], usuarioId: number, motivo: string) {
  if (ids.length === 0) return { canceladas: 0, inscritos: 0 };
  const canceladas = await db()
    .update(esquema.sesiones)
    .set({ estado: 'cancelada' })
    .where(and(inArray(esquema.sesiones.id, ids), sql`${esquema.sesiones.estado} <> 'cancelada'`))
    .returning({ id: esquema.sesiones.id, fecha: esquema.sesiones.fecha, eventoId: esquema.sesiones.eventoId });

  let inscritos = 0;
  for (const s of canceladas) {
    const [ev] = await db().select({ nombre: esquema.eventos.nombre }).from(esquema.eventos).where(eq(esquema.eventos.id, s.eventoId));
    const [{ n }] = await db()
      .select({ n: sql<number>`count(*)::int` })
      .from(esquema.inscripciones)
      .where(and(eq(esquema.inscripciones.sesionId, s.id), eq(esquema.inscripciones.estado, 'confirmada')));
    inscritos += n;
    // FASE 3: enviar aquí el correo de cancelación a los `n` inscritos de esta fecha.
    await registrar(usuarioId, 'Fecha cancelada', `${ev?.nombre.es ?? ''} · ${s.fecha} · ${motivo}${n ? ` · ${n} inscritos por avisar` : ''}`);
  }
  return { canceladas: canceladas.length, inscritos };
}
