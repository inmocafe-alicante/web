'use server';

import { and, eq, gt } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db, esquema } from '@/lib/db';
import { huella, ipAbreviada, limitar } from '@/lib/seguridad';
import {
  cerrarSesion,
  cifrarContrasena,
  comprobarContrasena,
  crearSesion,
  INTENTOS_MAXIMOS,
  LONGITUD_MINIMA,
  MINUTOS_BLOQUEO,
} from '@/lib/panel/auth';
import { registrar } from '@/lib/panel/registro';

export type EstadoForm = { error?: string };

const MENSAJE_GENERICO = 'Correo o contraseña incorrectos.';

export async function entrar(_p: EstadoForm, form: FormData): Promise<EstadoForm> {
  const correo = String(form.get('correo') ?? '').trim().toLowerCase();
  const contrasena = String(form.get('contrasena') ?? '');
  if (!correo || !contrasena) return { error: MENSAJE_GENERICO };

  if (!(await limitar(`entrar:${await ipAbreviada()}`, 20, 900))) {
    return { error: 'Demasiados intentos desde esta conexión. Espera 15 minutos.' };
  }

  const [u] = await db().select().from(esquema.usuariosPanel).where(eq(esquema.usuariosPanel.correo, correo));
  if (!u || !u.activo || !u.hashContrasena) return { error: MENSAJE_GENERICO };

  if (u.bloqueadoHasta && u.bloqueadoHasta > new Date()) {
    return { error: `Usuario bloqueado por demasiados intentos. Prueba de nuevo dentro de ${MINUTOS_BLOQUEO} minutos.` };
  }

  if (!(await comprobarContrasena(u.hashContrasena, contrasena))) {
    const intentos = u.intentosFallidos + 1;
    const bloquear = intentos >= INTENTOS_MAXIMOS;
    await db()
      .update(esquema.usuariosPanel)
      .set({
        intentosFallidos: bloquear ? 0 : intentos,
        bloqueadoHasta: bloquear ? new Date(Date.now() + MINUTOS_BLOQUEO * 60_000) : u.bloqueadoHasta,
      })
      .where(eq(esquema.usuariosPanel.id, u.id));
    if (bloquear) {
      await registrar(u.id, 'Bloqueo por intentos fallidos');
      return { error: `Usuario bloqueado por demasiados intentos. Prueba de nuevo dentro de ${MINUTOS_BLOQUEO} minutos.` };
    }
    return { error: MENSAJE_GENERICO };
  }

  await db()
    .update(esquema.usuariosPanel)
    .set({ intentosFallidos: 0, bloqueadoHasta: null, ultimoAcceso: new Date() })
    .where(eq(esquema.usuariosPanel.id, u.id));
  await crearSesion(u.id);
  await registrar(u.id, 'Entrada al panel');
  redirect('/panel');
}

export async function salir() {
  await cerrarSesion();
  redirect('/panel/entrar');
}

/** Crear o cambiar la contraseña desde el enlace que da un administrador. */
export async function fijarContrasena(_p: EstadoForm, form: FormData): Promise<EstadoForm> {
  const token = String(form.get('token') ?? '');
  const c1 = String(form.get('contrasena') ?? '');
  const c2 = String(form.get('repetir') ?? '');
  if (c1.length < LONGITUD_MINIMA) return { error: `La contraseña tiene que tener al menos ${LONGITUD_MINIMA} caracteres.` };
  if (c1 !== c2) return { error: 'Las dos contraseñas no coinciden.' };

  const [u] = await db()
    .select()
    .from(esquema.usuariosPanel)
    .where(
      and(
        eq(esquema.usuariosPanel.tokenContrasena, huella(token)),
        gt(esquema.usuariosPanel.tokenContrasenaCaduca, new Date()),
        eq(esquema.usuariosPanel.activo, true),
      ),
    );
  if (!u) return { error: 'Este enlace ya no sirve. Pide uno nuevo a un administrador.' };

  await db()
    .update(esquema.usuariosPanel)
    .set({
      hashContrasena: await cifrarContrasena(c1),
      tokenContrasena: null,
      tokenContrasenaCaduca: null,
      intentosFallidos: 0,
      bloqueadoHasta: null,
    })
    .where(eq(esquema.usuariosPanel.id, u.id));
  // Cambiar la contraseña cierra las sesiones abiertas.
  await db().delete(esquema.sesionesPanel).where(eq(esquema.sesionesPanel.usuarioId, u.id));
  await registrar(u.id, 'Contraseña creada o cambiada');
  redirect('/panel/entrar?ok=contrasena');
}
