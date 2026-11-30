/** Convierte filas de la base de datos en los tipos que usa la web. Sin Next. */
import type { Evento, Sesion } from '../content/tipos';
import type * as esquema from '../db/esquema';

export function aEvento(f: typeof esquema.eventos.$inferSelect): Evento {
  return {
    id: f.id,
    slug: f.slug,
    orden: f.orden,
    estado: f.estado,
    nombre: f.nombre,
    nota: f.nota ?? null,
    entradilla: f.entradilla,
    paraQuien: f.paraQuien ?? null,
    pasos: f.pasos,
    diaSemana: f.diaSemana ?? null,
    hora: f.hora,
    duracionMinutos: f.duracionMinutos,
    precioEuros: f.precioCentimos === null ? null : f.precioCentimos / 100,
    incluye: f.incluye ?? null,
    aforoPorDefecto: f.aforoPorDefecto,
    plazasWebPorDefecto: f.plazasWebPorDefecto,
    foto: f.foto ?? null,
    fotoAlt: f.fotoAlt ?? null,
  };
}

export function aSesion(f: typeof esquema.sesiones.$inferSelect, ocupadas = 0): Sesion {
  return {
    id: f.id,
    eventoId: f.eventoId,
    fecha: f.fecha,
    horaInicio: f.horaInicio,
    horaFin: f.horaFin,
    aforo: f.aforo,
    plazasWeb: f.plazasWeb,
    ocupadas,
    estado: f.estado,
    notas: f.notas,
  };
}
