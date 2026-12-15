'use server';

import { and, eq, ne } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { DiaSemana, EstadoEvento, EstadoSesion, Texto } from '@/content/tipos';
import { db, esquema } from '@/lib/db';
import { ETIQUETA_WEB } from '@/lib/datos';
import { aEvento } from '@/lib/convertir';
import { requerirUsuario } from '@/lib/panel/auth';
import { registrar } from '@/lib/panel/registro';
import { cancelarSesiones } from '@/lib/panel/cancelaciones';
import { aSlug, bilingue, decimal, entero, ErrorFormulario, foto, hora, texto, valoresDe } from '@/lib/panel/formularios';

export type EstadoFormPanel = { error?: string; valores?: Record<string, string> };

const DIAS: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
const ESTADOS: EstadoEvento[] = ['activo', 'oculto', 'archivado'];

function pasos(form: FormData): Texto[] {
  const lineas = (v: string) =>
    v
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  const es = lineas(texto(form, 'pasos_es'));
  const en = lineas(texto(form, 'pasos_en'));
  if (es.length !== en.length) {
    throw new ErrorFormulario(`«Cómo funciona»: hay ${es.length} pasos en español y ${en.length} en inglés; tiene que haber los mismos.`);
  }
  return es.map((x, i) => ({ es: x, en: en[i] }));
}

export async function guardarEvento(_p: EstadoFormPanel, form: FormData): Promise<EstadoFormPanel> {
  const u = await requerirUsuario();
  const id = Number(texto(form, 'id')) || null;
  let destino: string;
  try {
    const actual = id ? (await db().select().from(esquema.eventos).where(eq(esquema.eventos.id, id)))[0] : undefined;
    if (id && !actual) throw new ErrorFormulario('Ese evento ya no existe.');

    const nombre = bilingue(form, 'nombre', 'Nombre', true)!;
    const dia = texto(form, 'diaSemana');
    const estado = texto(form, 'estado') as EstadoEvento;
    const precio = decimal(form, 'precio', 'Precio');
    const valores = {
      nombre,
      nota: bilingue(form, 'nota', 'Nota a mano'),
      entradilla: bilingue(form, 'entradilla', 'Entradilla', true)!,
      paraQuien: bilingue(form, 'paraQuien', 'Para quién es'),
      pasos: pasos(form),
      incluye: bilingue(form, 'incluye', 'Qué incluye la entrada'),
      diaSemana: DIAS.includes(dia as DiaSemana) ? (dia as DiaSemana) : null,
      hora: hora(form, 'hora', 'Hora habitual'),
      duracionMinutos: entero(form, 'duracionMinutos', 'Duración', { min: 1, max: 1440 }),
      precioCentimos: precio === null ? null : Math.round(precio * 100),
      aforoPorDefecto: entero(form, 'aforoPorDefecto', 'Aforo por defecto', { min: 1, max: 1000 }),
      plazasWebPorDefecto: entero(form, 'plazasWebPorDefecto', 'Plazas en la web', { min: 0, max: 1000 }),
      orden: entero(form, 'orden', 'Orden', { min: 0, max: 999 }) ?? 0,
      estado: ESTADOS.includes(estado) ? estado : 'activo',
      fotoAlt: bilingue(form, 'fotoAlt', 'Descripción de la foto'),
      foto: await foto(form, 'foto', actual?.foto ?? null, 'eventos'),
      actualizado: new Date(),
    };
    if (valores.aforoPorDefecto && valores.plazasWebPorDefecto && valores.plazasWebPorDefecto > valores.aforoPorDefecto) {
      throw new ErrorFormulario('Las plazas en la web no pueden ser más que el aforo.');
    }
    if (valores.foto && !valores.fotoAlt) throw new ErrorFormulario('Con foto, escribe también su descripción (para quien no la ve).');

    if (actual) {
      await db().update(esquema.eventos).set(valores).where(eq(esquema.eventos.id, actual.id));
      await registrar(u.id, 'Evento editado', nombre.es);
      destino = `/panel/eventos/${actual.id}?ok=guardado`;
    } else {
      // La dirección de la página se genera sola a partir del nombre en español.
      const base = aSlug(nombre.es) || 'evento';
      let slug = base;
      for (let n = 2; (await db().select({ id: esquema.eventos.id }).from(esquema.eventos).where(eq(esquema.eventos.slug, slug))).length; n++) {
        slug = `${base}-${n}`;
      }
      const [nuevo] = await db().insert(esquema.eventos).values({ ...valores, slug }).returning({ id: esquema.eventos.id });
      await registrar(u.id, 'Tipo de evento creado', `${nombre.es} (/${slug})`);
      destino = `/panel/eventos/${nuevo.id}?ok=creado`;
    }
    updateTag(ETIQUETA_WEB);
  } catch (e) {
    if (e instanceof ErrorFormulario) return { error: e.message, valores: valoresDe(form) };
    throw e;
  }
  redirect(destino);
}

const ESTADOS_SESION: EstadoSesion[] = ['abierta', 'cerrada', 'cancelada'];

export async function guardarSesion(_p: EstadoFormPanel, form: FormData): Promise<EstadoFormPanel> {
  const u = await requerirUsuario();
  const eventoId = Number(texto(form, 'eventoId'));
  const sesionId = Number(texto(form, 'sesionId')) || null;
  try {
    const [ev] = await db().select().from(esquema.eventos).where(eq(esquema.eventos.id, eventoId));
    if (!ev) throw new ErrorFormulario('Ese evento ya no existe.');
    const fecha = texto(form, 'fecha');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new ErrorFormulario('Elige la fecha.');
    const horaInicio = hora(form, 'horaInicio', 'Hora de inicio');
    if (!horaInicio) throw new ErrorFormulario('Falta la hora de inicio.');
    const aforo = entero(form, 'aforo', 'Aforo', { min: 1, max: 1000 });
    const plazasWeb = entero(form, 'plazasWeb', 'Plazas en la web', { min: 0, max: 1000 });
    if (aforo === null) throw new ErrorFormulario('Falta el aforo de esta fecha.');
    if (plazasWeb === null) throw new ErrorFormulario('Falta cuántas plazas se ofrecen en la web.');
    if (plazasWeb > aforo) throw new ErrorFormulario('Las plazas en la web no pueden ser más que el aforo.');
    const estado = texto(form, 'estado') as EstadoSesion;
    const valores = {
      fecha,
      horaInicio,
      horaFin: hora(form, 'horaFin', 'Hora de fin'),
      aforo,
      plazasWeb,
      notas: texto(form, 'notas') || null,
      estado: ESTADOS_SESION.includes(estado) ? estado : 'abierta',
    };
    if (sesionId) {
      // Cancelar pasa por cancelarSesiones (avisa a los inscritos, fase 3).
      const cancelar = valores.estado === 'cancelada';
      const [antes] = await db().select().from(esquema.sesiones).where(eq(esquema.sesiones.id, sesionId));
      await db()
        .update(esquema.sesiones)
        .set(cancelar ? { ...valores, estado: antes?.estado ?? 'abierta' } : valores)
        .where(and(eq(esquema.sesiones.id, sesionId), eq(esquema.sesiones.eventoId, eventoId)));
      await registrar(u.id, 'Fecha editada', `${ev.nombre.es} · ${fecha}`);
      if (cancelar) await cancelarSesiones([sesionId], u.id, 'desde el panel');
    } else {
      await db().insert(esquema.sesiones).values({ ...valores, eventoId });
      await registrar(u.id, 'Fecha añadida', `${ev.nombre.es} · ${fecha}`);
    }
    updateTag(ETIQUETA_WEB);
  } catch (e) {
    if (e instanceof ErrorFormulario) return { error: e.message, valores: valoresDe(form) };
    throw e;
  }
  redirect(`/panel/eventos/${eventoId}?ok=guardado#fechas`);
}

/** Abrir, cerrar o cancelar una fecha. */
export async function estadoSesion(form: FormData) {
  const u = await requerirUsuario();
  const sesionId = Number(form.get('sesionId'));
  const estado = String(form.get('estado')) as EstadoSesion;
  if (!ESTADOS_SESION.includes(estado)) return;
  if (estado === 'cancelada') {
    const [s] = await db().select().from(esquema.sesiones).where(eq(esquema.sesiones.id, sesionId));
    if (!s) return;
    await cancelarSesiones([s.id], u.id, 'desde el panel');
    updateTag(ETIQUETA_WEB);
    redirect(`/panel/eventos/${s.eventoId}?ok=guardado#fechas`);
  }
  const [s] = await db()
    .update(esquema.sesiones)
    .set({ estado })
    .where(and(eq(esquema.sesiones.id, sesionId), ne(esquema.sesiones.estado, estado)))
    .returning();
  if (s) {
    const [ev] = await db().select().from(esquema.eventos).where(eq(esquema.eventos.id, s.eventoId));
    const accion = { abierta: 'Fecha vuelta a abrir', cerrada: 'Fecha marcada como completa', cancelada: 'Fecha cancelada' }[estado];
    await registrar(u.id, accion, `${ev ? aEvento(ev).nombre.es : ''} · ${s.fecha}`);
    updateTag(ETIQUETA_WEB);
    redirect(`/panel/eventos/${s.eventoId}?ok=guardado#fechas`);
  }
}
