import type { Evento, Sesion } from '@/content/tipos';
import { bilingueAValores, fotoAValores } from '@/lib/panel/formularios';

/** Evento → valores iniciales del formulario. */
export function valoresEvento(e: Evento | null): Record<string, string> {
  return {
    ...bilingueAValores('nombre', e?.nombre ?? null),
    ...bilingueAValores('nota', e?.nota ?? null),
    ...bilingueAValores('entradilla', e?.entradilla ?? null),
    ...bilingueAValores('paraQuien', e?.paraQuien ?? null),
    ...bilingueAValores('incluye', e?.incluye ?? null),
    ...bilingueAValores('fotoAlt', e?.fotoAlt ?? null),
    ...fotoAValores('foto', e?.foto ?? null),
    pasos_es: e?.pasos.map((x) => x.es).join('\n') ?? '',
    pasos_en: e?.pasos.map((x) => x.en).join('\n') ?? '',
    diaSemana: e?.diaSemana ?? '',
    hora: e?.hora ?? '',
    duracionMinutos: e?.duracionMinutos?.toString() ?? '',
    precio: e?.precioEuros?.toString().replace('.', ',') ?? '',
    aforoPorDefecto: e?.aforoPorDefecto?.toString() ?? '',
    plazasWebPorDefecto: e?.plazasWebPorDefecto?.toString() ?? '',
    orden: e?.orden.toString() ?? '',
    estado: e?.estado ?? 'activo',
  };
}

export function valoresSesion(s: Sesion | null, e: Evento): Record<string, string> {
  return {
    fecha: s?.fecha ?? '',
    horaInicio: s?.horaInicio ?? e.hora ?? '',
    horaFin: s?.horaFin ?? '',
    aforo: (s?.aforo ?? e.aforoPorDefecto)?.toString() ?? '',
    plazasWeb: (s?.plazasWeb ?? e.plazasWebPorDefecto)?.toString() ?? '',
    notas: s?.notas ?? '',
    estado: s?.estado ?? 'abierta',
  };
}
