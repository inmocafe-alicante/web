import { db, esquema } from '@/lib/db';

/** Registro de actividad (§5.9): quién hizo qué y cuándo. Sin datos personales de terceros. */
export async function registrar(usuarioId: number | null, accion: string, detalle?: string) {
  await db().insert(esquema.registroActividad).values({ usuarioId, accion, detalle: detalle ?? null });
}
