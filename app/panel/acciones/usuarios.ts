'use server';

import { and, eq, ne, sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db, esquema } from '@/lib/db';
import { requerirAdmin, type Papel } from '@/lib/panel/auth';
import { registrar } from '@/lib/panel/registro';
import { huella, tokenAleatorio, urlBasePeticion } from '@/lib/seguridad';
import { texto } from '@/lib/panel/formularios';

export type EstadoUsuario = { error?: string; enlace?: string; para?: string };

const HORAS_ENLACE = 72;

async function enlaceContrasena(usuarioId: number): Promise<string> {
  const token = tokenAleatorio();
  await db()
    .update(esquema.usuariosPanel)
    .set({ tokenContrasena: huella(token), tokenContrasenaCaduca: new Date(Date.now() + HORAS_ENLACE * 3_600_000) })
    .where(eq(esquema.usuariosPanel.id, usuarioId));
  return `${await urlBasePeticion()}/panel/contrasena/${token}`;
}

/** Alta: el administrador recibe un enlace (válido 72 h) para pasárselo a la persona. */
export async function crearUsuario(_p: EstadoUsuario, form: FormData): Promise<EstadoUsuario> {
  const admin = await requerirAdmin();
  const nombre = texto(form, 'nombre');
  const correo = texto(form, 'correo').toLowerCase();
  const papel: Papel = form.get('papel') === 'administrador' ? 'administrador' : 'equipo';
  if (!nombre) return { error: 'Falta el nombre.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return { error: 'El correo no es válido.' };
  const [existe] = await db().select({ id: esquema.usuariosPanel.id }).from(esquema.usuariosPanel).where(eq(esquema.usuariosPanel.correo, correo));
  if (existe) return { error: 'Ya hay un usuario con ese correo.' };
  const [nuevo] = await db().insert(esquema.usuariosPanel).values({ nombre, correo, papel }).returning({ id: esquema.usuariosPanel.id });
  await registrar(admin.id, 'Usuario dado de alta', `${nombre} (${papel})`);
  return { enlace: await enlaceContrasena(nuevo.id), para: nombre };
}

/** Nuevo enlace para que alguien cree o cambie su contraseña (si la ha olvidado). */
export async function nuevoEnlace(_p: EstadoUsuario, form: FormData): Promise<EstadoUsuario> {
  const admin = await requerirAdmin();
  const id = Number(form.get('id'));
  const [u] = await db().select().from(esquema.usuariosPanel).where(eq(esquema.usuariosPanel.id, id));
  if (!u) return { error: 'Usuario desconocido.' };
  await registrar(admin.id, 'Enlace de contraseña generado', u.nombre);
  return { enlace: await enlaceContrasena(u.id), para: u.nombre };
}

async function adminsActivos(excepto: number) {
  const [{ n }] = await db()
    .select({ n: sql<number>`count(*)::int` })
    .from(esquema.usuariosPanel)
    .where(and(eq(esquema.usuariosPanel.papel, 'administrador'), eq(esquema.usuariosPanel.activo, true), ne(esquema.usuariosPanel.id, excepto)));
  return n;
}

export async function cambiarUsuario(form: FormData) {
  const admin = await requerirAdmin();
  const id = Number(form.get('id'));
  const accion = String(form.get('accion'));
  if (id === admin.id) redirect('/panel/usuarios?error=No puedes cambiar tu propio papel ni desactivarte.');
  const [u] = await db().select().from(esquema.usuariosPanel).where(eq(esquema.usuariosPanel.id, id));
  if (!u) redirect('/panel/usuarios');
  const quitaAdmin = u.papel === 'administrador' && (accion === 'equipo' || accion === 'desactivar');
  if (quitaAdmin && (await adminsActivos(id)) === 0) redirect('/panel/usuarios?error=Tiene que quedar al menos un administrador activo.');

  const cambios =
    accion === 'administrador' || accion === 'equipo'
      ? { papel: accion as Papel }
      : accion === 'desactivar'
        ? { activo: false }
        : accion === 'activar'
          ? { activo: true }
          : null;
  if (!cambios) redirect('/panel/usuarios');
  await db().update(esquema.usuariosPanel).set(cambios).where(eq(esquema.usuariosPanel.id, id));
  // Al desactivar, se cierran sus sesiones.
  if (accion === 'desactivar') await db().delete(esquema.sesionesPanel).where(eq(esquema.sesionesPanel.usuarioId, id));
  const textos: Record<string, string> = {
    administrador: 'Usuario pasado a administración',
    equipo: 'Usuario pasado a equipo',
    desactivar: 'Usuario desactivado',
    activar: 'Usuario activado',
  };
  await registrar(admin.id, textos[accion], u.nombre);
  redirect('/panel/usuarios?ok=guardado');
}
