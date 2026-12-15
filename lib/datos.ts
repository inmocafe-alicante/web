import { unstable_cache } from 'next/cache';
import { and, asc, eq, ne, sql } from 'drizzle-orm';
import { lector, type MapaContenidos } from '@/content/bloques';
import type { Ajustes, Evento, Sesion } from '@/content/tipos';
import { db, esquema } from '@/lib/db';
import { aEvento, aSesion } from '@/lib/convertir';

/**
 * Todo lo que la web pública lee de la base de datos, en una sola consulta
 * cacheada con la etiqueta «web». El panel la invalida al guardar
 * (`updateTag(ETIQUETA_WEB)`), y los cambios se ven al momento.
 */
export const ETIQUETA_WEB = 'web';

export interface DatosWeb {
  contenidos: MapaContenidos;
  /** Eventos visibles en la web (estado «activo»), por orden. */
  eventos: Evento[];
  /** Fechas no canceladas desde ayer, con las plazas ocupadas. */
  sesiones: Sesion[];
  ajustes: Ajustes;
}

const cargar = unstable_cache(
  async (): Promise<DatosWeb> => {
    const d = db();
    const ayer = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const [filasContenido, filasEventos, filasSesiones, filasAjustes] = await Promise.all([
      d.select().from(esquema.contenidos),
      d.select().from(esquema.eventos).where(eq(esquema.eventos.estado, 'activo')).orderBy(asc(esquema.eventos.orden), asc(esquema.eventos.id)),
      d
        .select({
          sesion: esquema.sesiones,
          ocupadas: sql<number>`(select count(*)::int from ${esquema.inscripciones} i where i.sesion_id = ${esquema.sesiones.id} and i.estado = 'confirmada')`,
        })
        .from(esquema.sesiones)
        .where(and(ne(esquema.sesiones.estado, 'cancelada'), sql`${esquema.sesiones.fecha} >= ${ayer}`))
        .orderBy(asc(esquema.sesiones.fecha), asc(esquema.sesiones.horaInicio)),
      d.select().from(esquema.ajustes).where(eq(esquema.ajustes.id, 1)),
    ]);
    if (!filasAjustes[0]) throw new Error('No hay ajustes en la base de datos.');
    return {
      contenidos: Object.fromEntries(filasContenido.map((f) => [f.clave, f.valor ?? null])),
      eventos: filasEventos.map(aEvento),
      sesiones: filasSesiones.map((f) => aSesion(f.sesion, f.ocupadas)),
      ajustes: filasAjustes[0].datos,
    };
  },
  ['datos-web-v1'],
  { tags: [ETIQUETA_WEB] },
);

export async function datosWeb() {
  const datos = await cargar();
  return { ...datos, c: lector(datos.contenidos) };
}

export type Web = Awaited<ReturnType<typeof datosWeb>>;
