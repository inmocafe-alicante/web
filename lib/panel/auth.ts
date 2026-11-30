import { createHmac } from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { and, eq, gt, lt } from 'drizzle-orm';
import { hash, verify } from '@node-rs/argon2';
import { db, esquema } from '@/lib/db';
import { tokenAleatorio } from '@/lib/seguridad';

/**
 * Acceso al panel (§5.9): correo y contraseña propios, contraseña cifrada con
 * argon2, sesión en cookie httpOnly y bloqueo tras varios intentos fallidos.
 */
export const COOKIE_PANEL = 'inmocafe_panel';
const HORAS_SESION = 12;
export const INTENTOS_MAXIMOS = 5;
export const MINUTOS_BLOQUEO = 15;
export const LONGITUD_MINIMA = 12;

export type Papel = 'administrador' | 'equipo';
export interface UsuarioPanel {
  id: number;
  nombre: string;
  correo: string;
  papel: Papel;
}

function secreto(): string {
  const s = process.env.SESION_SECRETO;
  if (!s || s.length < 32) throw new Error('Falta SESION_SECRETO (al menos 32 caracteres) en las variables de entorno.');
  return s;
}

/** En la base de datos se guarda la huella firmada de la cookie, no la cookie. */
const huellaSesion = (token: string) => createHmac('sha256', secreto()).update(token).digest('hex');

export const cifrarContrasena = (c: string) => hash(c, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
export const comprobarContrasena = (h: string, c: string) => verify(h, c).catch(() => false);

export async function crearSesion(usuarioId: number) {
  const token = tokenAleatorio();
  const caduca = new Date(Date.now() + HORAS_SESION * 3_600_000);
  await db().insert(esquema.sesionesPanel).values({ id: huellaSesion(token), usuarioId, caduca });
  // Limpieza de sesiones caducadas.
  await db().delete(esquema.sesionesPanel).where(lt(esquema.sesionesPanel.caduca, new Date()));
  (await cookies()).set(COOKIE_PANEL, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: caduca,
  });
}

export async function cerrarSesion() {
  const almacen = await cookies();
  const token = almacen.get(COOKIE_PANEL)?.value;
  if (token) await db().delete(esquema.sesionesPanel).where(eq(esquema.sesionesPanel.id, huellaSesion(token)));
  almacen.delete(COOKIE_PANEL);
}

/** Usuario con sesión válida, o null. Una consulta por petición. */
export const usuarioActual = cache(async (): Promise<UsuarioPanel | null> => {
  const token = (await cookies()).get(COOKIE_PANEL)?.value;
  if (!token) return null;
  const [fila] = await db()
    .select({
      id: esquema.usuariosPanel.id,
      nombre: esquema.usuariosPanel.nombre,
      correo: esquema.usuariosPanel.correo,
      papel: esquema.usuariosPanel.papel,
    })
    .from(esquema.sesionesPanel)
    .innerJoin(esquema.usuariosPanel, eq(esquema.usuariosPanel.id, esquema.sesionesPanel.usuarioId))
    .where(
      and(
        eq(esquema.sesionesPanel.id, huellaSesion(token)),
        gt(esquema.sesionesPanel.caduca, new Date()),
        eq(esquema.usuariosPanel.activo, true),
      ),
    );
  return fila ?? null;
});

/** Para páginas y acciones del panel: sin sesión, a la pantalla de entrada. */
export async function requerirUsuario(): Promise<UsuarioPanel> {
  const u = await usuarioActual();
  if (!u) redirect('/panel/entrar');
  return u;
}

/** Solo administradores (gestión de usuarios). */
export async function requerirAdmin(): Promise<UsuarioPanel> {
  const u = await requerirUsuario();
  if (u.papel !== 'administrador') redirect('/panel?error=solo-admin');
  return u;
}
