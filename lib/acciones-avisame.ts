'use server';

import { and, eq, gt } from 'drizzle-orm';
import { z } from 'zod';
import type { Idioma } from '@/content/tipos';
import { db, esquema } from '@/lib/db';
import { enviarCorreo, rellenar } from '@/lib/correo';
import { diccionario, esIdioma } from '@/lib/i18n';
import { huella, ipAbreviada, limitar, tokenAleatorio, urlBasePeticion } from '@/lib/seguridad';

/** Versión del texto de las casillas; cambia si cambian sus textos. */
const VERSION_CONSENTIMIENTO = 'avisame-v1-2026-11';
/** Días que vale el enlace de confirmación. */
const DIAS_CONFIRMACION = 7;

export type EstadoAvisame = { estado: 'inicial' | 'ok' | 'error'; mensaje?: string };

const Datos = z.object({
  evento: z.coerce.number().int().positive(),
  idioma: z.string().refine(esIdioma),
  correo: z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(254)),
  avisos: z.literal('on'),
  privacidad: z.literal('on'),
});

export async function apuntarAvisame(_previo: EstadoAvisame, form: FormData): Promise<EstadoAvisame> {
  const idioma: Idioma = esIdioma(String(form.get('idioma'))) ? (String(form.get('idioma')) as Idioma) : 'es';
  const d = diccionario(idioma).avisame;

  // Campo trampa: las personas no lo ven; los robots lo rellenan.
  if (String(form.get('sitio_web') ?? '') !== '') return { estado: 'ok', mensaje: d.gracias };

  if (form.get('avisos') !== 'on' || form.get('privacidad') !== 'on') return { estado: 'error', mensaje: d.errorCasillas };
  const datos = Datos.safeParse(Object.fromEntries(form));
  if (!datos.success) return { estado: 'error', mensaje: d.errorCorreo };

  try {
    const ip = await ipAbreviada();
    if (!(await limitar(`avisame:${ip}`, 5, 600))) return { estado: 'error', mensaje: d.errorLimite };

    const [evento] = await db()
      .select()
      .from(esquema.eventos)
      .where(and(eq(esquema.eventos.id, datos.data.evento), eq(esquema.eventos.estado, 'activo')));
    if (!evento) return { estado: 'error', mensaje: d.errorGeneral };

    const { correo } = datos.data;
    const [existente] = await db()
      .select()
      .from(esquema.suscriptores)
      .where(and(eq(esquema.suscriptores.eventoId, evento.id), eq(esquema.suscriptores.correo, correo)));

    // Ya confirmado: no se cambia nada ni se dice (no revelamos quién está en la lista).
    if (existente?.estado === 'confirmado') return { estado: 'ok', mensaje: d.gracias };

    const token = tokenAleatorio();
    const consentimiento = `${d.quieroAvisos} · ${d.aceptoPrivacidad}`;
    const valores = {
      idioma,
      estado: 'pendiente' as const,
      consentimientoTexto: consentimiento,
      consentimientoVersion: VERSION_CONSENTIMIENTO,
      ipAbreviada: ip,
      tokenConfirmacion: huella(token),
      creado: new Date(),
      baja: null,
    };
    if (existente) {
      await db().update(esquema.suscriptores).set(valores).where(eq(esquema.suscriptores.id, existente.id));
    } else {
      await db()
        .insert(esquema.suscriptores)
        .values({ ...valores, eventoId: evento.id, correo, tokenBaja: tokenAleatorio() });
    }

    const [plantilla] = await db()
      .select()
      .from(esquema.plantillasCorreo)
      .where(eq(esquema.plantillasCorreo.tipo, 'avisame_confirmar'));
    if (!plantilla) throw new Error('Falta la plantilla avisame_confirmar.');
    const huecos = { evento: evento.nombre[idioma], enlace: `${await urlBasePeticion()}/${idioma}/avisame/${token}` };
    await enviarCorreo({
      para: correo,
      asunto: rellenar(plantilla.asunto[idioma], huecos),
      texto: rellenar(plantilla.texto[idioma], huecos),
    });
    return { estado: 'ok', mensaje: d.gracias };
  } catch (e) {
    console.error('[avisame] error al apuntar:', e instanceof Error ? e.message : 'desconocido');
    return { estado: 'error', mensaje: d.errorGeneral };
  }
}

/** Confirma la suscripción (botón de la página del enlace). */
export async function confirmarAvisame(token: string): Promise<boolean> {
  const limite = new Date(Date.now() - DIAS_CONFIRMACION * 86_400_000);
  const filas = await db()
    .update(esquema.suscriptores)
    .set({ estado: 'confirmado', confirmado: new Date(), tokenConfirmacion: null })
    .where(
      and(
        eq(esquema.suscriptores.tokenConfirmacion, huella(token)),
        eq(esquema.suscriptores.estado, 'pendiente'),
        gt(esquema.suscriptores.creado, limite),
      ),
    )
    .returning({ id: esquema.suscriptores.id });
  return filas.length > 0;
}
