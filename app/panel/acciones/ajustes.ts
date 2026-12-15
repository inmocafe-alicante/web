'use server';

import { and, asc, eq, ne, sql } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Ajustes, DiaSemana, Texto, TipoPlantilla, Tramo } from '@/content/tipos';
import { db, esquema } from '@/lib/db';
import { ETIQUETA_WEB } from '@/lib/datos';
import { diasSemana } from '@/lib/formato';
import { requerirUsuario } from '@/lib/panel/auth';
import { registrar } from '@/lib/panel/registro';
import { bilingue, entero, ErrorFormulario, hora, texto, valoresDe } from '@/lib/panel/formularios';
import type { EstadoFormPanel } from './eventos';
import { cancelarSesiones } from '@/lib/panel/cancelaciones';

async function leer(): Promise<Ajustes> {
  const [fila] = await db().select().from(esquema.ajustes).where(eq(esquema.ajustes.id, 1));
  return fila.datos;
}

async function escribir(datos: Ajustes) {
  await db().update(esquema.ajustes).set({ datos, actualizado: new Date() }).where(eq(esquema.ajustes.id, 1));
  updateTag(ETIQUETA_WEB);
}

const opcional = (form: FormData, nombre: string) => texto(form, nombre) || null;

export async function guardarAjustes(_p: EstadoFormPanel, form: FormData): Promise<EstadoFormPanel> {
  const u = await requerirUsuario();
  try {
    const actuales = await leer();
    const horario = {} as Record<DiaSemana, Tramo[]>;
    for (const dia of diasSemana) {
      const tramos: Tramo[] = [];
      for (const n of [1, 2]) {
        const abre = hora(form, `${dia}_abre${n}`, `${dia}: abre`);
        const cierra = hora(form, `${dia}_cierra${n}`, `${dia}: cierra`);
        if (abre && cierra) tramos.push({ abre, cierra });
        else if (abre || cierra) throw new ErrorFormulario(`Horario del ${dia}: pon la hora de abrir y la de cerrar (o ninguna).`);
      }
      horario[dia] = tramos;
    }
    const categorias: Texto[] = texto(form, 'categorias')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [es, en] = l.split('|').map((x) => x.trim());
        if (!es || !en) throw new ErrorFormulario(`Categoría «${l}»: escribe «español | inglés».`);
        return { es, en };
      });
    const correo = opcional(form, 'correo');
    if (correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) throw new ErrorFormulario('El correo de contacto no es válido.');

    const datos: Ajustes = {
      ...actuales,
      direccion: { calle: opcional(form, 'calle'), codigoPostal: opcional(form, 'codigoPostal'), ciudad: opcional(form, 'ciudad') },
      enlaceMapa: opcional(form, 'enlaceMapa'),
      mapaIncrustado: opcional(form, 'mapaIncrustado'),
      horario,
      contacto: {
        telefono: opcional(form, 'telefono'),
        whatsapp: opcional(form, 'whatsapp'),
        correo,
        instagram: opcional(form, 'instagram')?.replace(/^@/, '') ?? null,
        tiktok: opcional(form, 'tiktok')?.replace(/^@/, '') ?? null,
      },
      tablon: { categorias, duracionDias: entero(form, 'duracionDias', 'Duración de los anuncios', { min: 1, max: 365 }) },
    };
    for (const url of [datos.enlaceMapa, datos.mapaIncrustado]) {
      if (url && !url.startsWith('https://')) throw new ErrorFormulario('Los enlaces del mapa tienen que empezar por https://');
    }
    await escribir(datos);
    await registrar(u.id, 'Ajustes guardados');
  } catch (e) {
    if (e instanceof ErrorFormulario) return { error: e.message, valores: valoresDe(form) };
    throw e;
  }
  redirect('/panel/ajustes?ok=guardado');
}

export type SesionEnCierre = { id: number; evento: string; hora: string; inscritos: number };
export type EstadoCierre = EstadoFormPanel & { sesiones?: SesionEnCierre[] };

export async function anadirCierre(_p: EstadoCierre, form: FormData): Promise<EstadoCierre> {
  const u = await requerirUsuario();
  let destino = '/panel/ajustes?ok=guardado#cierres';
  try {
    const fecha = texto(form, 'fecha');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new ErrorFormulario('Elige la fecha del cierre.');
    const motivo = bilingue(form, 'motivo', 'Motivo');

    // ¿Hay fechas de eventos ese día? Se avisa y se ofrece cancelarlas.
    const sesiones: SesionEnCierre[] = (
      await db()
        .select({
          id: esquema.sesiones.id,
          evento: esquema.eventos.nombre,
          hora: esquema.sesiones.horaInicio,
          inscritos: sql<number>`(select count(*)::int from ${esquema.inscripciones} i where i.sesion_id = ${esquema.sesiones.id} and i.estado = 'confirmada')`,
        })
        .from(esquema.sesiones)
        .innerJoin(esquema.eventos, eq(esquema.eventos.id, esquema.sesiones.eventoId))
        .where(and(eq(esquema.sesiones.fecha, fecha), ne(esquema.sesiones.estado, 'cancelada')))
        .orderBy(asc(esquema.sesiones.horaInicio))
    ).map((s) => ({ ...s, evento: s.evento.es }));
    const decision = texto(form, 'decision');
    if (sesiones.length && decision !== 'cancelar' && decision !== 'mantener') {
      return { sesiones, valores: valoresDe(form) };
    }
    if (sesiones.length && decision === 'cancelar') {
      await cancelarSesiones(
        sesiones.map((s) => s.id),
        u.id,
        `cierre especial${motivo ? `: ${motivo.es}` : ''}`,
      );
      destino = '/panel/ajustes?ok=cierre-cancelado#cierres';
    }
    const a = await leer();
    const cierres = [...a.cierresEspeciales.filter((c) => c.fecha !== fecha), { fecha, motivo }].sort((x, y) => x.fecha.localeCompare(y.fecha));
    await escribir({ ...a, cierresEspeciales: cierres });
    await registrar(u.id, 'Cierre especial añadido', fecha);
  } catch (e) {
    if (e instanceof ErrorFormulario) return { error: e.message, valores: valoresDe(form) };
    throw e;
  }
  redirect(destino);
}

export async function quitarCierre(form: FormData) {
  const u = await requerirUsuario();
  const fecha = String(form.get('fecha'));
  const a = await leer();
  await escribir({ ...a, cierresEspeciales: a.cierresEspeciales.filter((c) => c.fecha !== fecha) });
  await registrar(u.id, 'Cierre especial quitado', fecha);
  redirect('/panel/ajustes?ok=guardado#cierres');
}

export async function guardarPlantilla(_p: EstadoFormPanel, form: FormData): Promise<EstadoFormPanel> {
  const u = await requerirUsuario();
  const tipo = texto(form, 'tipo') as TipoPlantilla;
  try {
    const asunto = bilingue(form, 'asunto', 'Asunto', true)!;
    const cuerpo = bilingue(form, 'texto', 'Texto', true)!;
    if (tipo === 'avisame_confirmar' && (!cuerpo.es.includes('{enlace}') || !cuerpo.en.includes('{enlace}'))) {
      throw new ErrorFormulario('Este correo tiene que llevar {enlace} en los dos idiomas: es el enlace para confirmar.');
    }
    if (tipo === 'fecha_nueva' && (!cuerpo.es.includes('{baja}') || !cuerpo.en.includes('{baja}'))) {
      throw new ErrorFormulario('Este correo tiene que llevar {baja} en los dos idiomas: es el enlace para darse de baja.');
    }
    const filas = await db()
      .update(esquema.plantillasCorreo)
      .set({ asunto, texto: cuerpo, actualizado: new Date() })
      .where(eq(esquema.plantillasCorreo.tipo, tipo))
      .returning();
    if (!filas.length) throw new ErrorFormulario('Plantilla desconocida.');
    await registrar(u.id, 'Plantilla de correo editada', tipo);
  } catch (e) {
    if (e instanceof ErrorFormulario) return { error: e.message, valores: valoresDe(form) };
    throw e;
  }
  redirect(`/panel/ajustes/correos?ok=guardado#${tipo}`);
}
