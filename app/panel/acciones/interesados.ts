'use server';

import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db, esquema } from '@/lib/db';
import { requerirUsuario } from '@/lib/panel/auth';
import { registrar } from '@/lib/panel/registro';

/** Dar de baja a mano (por ejemplo, si lo pide en el local). Se guarda la fecha de baja. */
export async function bajaManual(form: FormData) {
  const u = await requerirUsuario();
  const id = Number(form.get('id'));
  const [s] = await db()
    .update(esquema.suscriptores)
    .set({ estado: 'baja', baja: new Date(), tokenConfirmacion: null })
    .where(eq(esquema.suscriptores.id, id))
    .returning({ eventoId: esquema.suscriptores.eventoId });
  if (s) await registrar(u.id, 'Interesado dado de baja a mano', `suscriptor #${id}`);
  redirect(`/panel/interesados?evento=${s?.eventoId ?? ''}&ok=guardado`);
}

/** Borrar del todo los datos de una persona (derecho de supresión). */
export async function borrarInteresado(form: FormData) {
  const u = await requerirUsuario();
  const id = Number(form.get('id'));
  const [s] = await db().delete(esquema.suscriptores).where(eq(esquema.suscriptores.id, id)).returning({ eventoId: esquema.suscriptores.eventoId });
  if (s) await registrar(u.id, 'Datos de un interesado borrados', `suscriptor #${id}`);
  redirect(`/panel/interesados?evento=${s?.eventoId ?? ''}&ok=borrado`);
}
