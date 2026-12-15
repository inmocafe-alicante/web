import type { Ajustes, DiaSemana, Evento, Idioma, Sesion, Texto, Tramo } from '@/content/tipos';
import { LEGALES, type IdLegal, type Lector } from '@/content/bloques';
import { diccionario } from '@/lib/i18n';

export const diasSemana: DiaSemana[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

export function duracion(minutos: number, idioma: Idioma): string {
  const d = diccionario(idioma).eventos;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return d.minutos(m);
  return m === 0 ? d.horas(h) : d.horasMinutos(h, m);
}

export function tramos(lista: Tramo[], idioma: Idioma): string {
  const d = diccionario(idioma).horario;
  if (lista.length === 0) return d.cerrado;
  return lista.map((t) => `${t.abre}–${t.cierra}`).join(` ${d.y} `);
}

/** «Lunes a viernes 9:00–14:00 y 16:00–20:00 · Sábado 9:00–14:00 · Domingo cerrado» */
export function resumenHorario(ajustes: Ajustes, idioma: Idioma): string {
  const dic = diccionario(idioma);
  const grupos: { desde: DiaSemana; hasta: DiaSemana; texto: string }[] = [];
  for (const dia of diasSemana) {
    const texto = tramos(ajustes.horario[dia] ?? [], idioma);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.texto === texto) ultimo.hasta = dia;
    else grupos.push({ desde: dia, hasta: dia, texto });
  }
  return grupos
    .map((g) => {
      const desde = dic.eventos.dias[g.desde];
      const hasta = dic.eventos.dias[g.hasta];
      const dias = g.desde === g.hasta ? desde : `${desde} ${dic.horario.a} ${idioma === 'es' ? hasta.toLowerCase() : hasta}`;
      return `${dias} ${g.texto}`;
    })
    .join(' · ');
}

const hoyIso = () => new Date().toISOString().slice(0, 10);

/** Cierres especiales de hoy en adelante (como mucho, los próximos 60 días). */
export function proximosCierres(ajustes: Ajustes) {
  const hoy = hoyIso();
  const limite = new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
  return ajustes.cierresEspeciales.filter((c) => c.fecha >= hoy && c.fecha <= limite).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Fechas abiertas o cerradas (no canceladas) de hoy en adelante, ordenadas. */
export function proximasSesiones(evento: Evento, sesiones: Sesion[]): Sesion[] {
  const hoy = hoyIso();
  return sesiones.filter((s) => s.eventoId === evento.id && s.estado !== 'cancelada' && s.fecha >= hoy);
}

export function plazasLibres(s: Sesion): number {
  return s.estado === 'cerrada' ? 0 : Math.max(0, s.plazasWeb - s.ocupadas);
}

export function fechaLarga(iso: string, idioma: Idioma): string {
  const fecha = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat(idioma === 'es' ? 'es-ES' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fecha);
}

export interface PaginaLegalWeb {
  titulo: Texto;
  secciones: { titulo: Texto; texto: Texto }[];
}

/** Una página legal se publica (y se enlaza en el pie) solo con todo su texto. */
export function paginaLegal(c: Lector, id: IdLegal): PaginaLegalWeb | null {
  const def = LEGALES.find((l) => l.id === id);
  const titulo = c.texto(`legal.${id}.titulo`);
  if (!def || !titulo) return null;
  const secciones = [];
  for (let i = 0; i < def.secciones; i++) {
    const t = c.texto(`legal.${id}.s${i}.titulo`);
    const x = c.texto(`legal.${id}.s${i}.texto`);
    if (!t || !x) return null;
    secciones.push({ titulo: t, texto: x });
  }
  return { titulo, secciones };
}

export function paginasLegales(c: Lector): IdLegal[] {
  return LEGALES.map((l) => l.id).filter((id) => paginaLegal(c, id) !== null);
}

const soloDigitos = (n: string) => n.replace(/\D/g, '');

/** Enlaces de contacto que existen; los que faltan no salen. */
export function enlacesContacto(ajustes: Ajustes) {
  const c = ajustes.contacto;
  const usuario = (u: string) => u.replace(/^@/, '');
  return {
    telefono: c.telefono ? { texto: c.telefono, href: `tel:+34${soloDigitos(c.telefono)}` } : null,
    whatsapp: c.whatsapp ? { texto: c.whatsapp, href: `https://wa.me/34${soloDigitos(c.whatsapp)}` } : null,
    correo: c.correo ? { texto: c.correo, href: `mailto:${c.correo}` } : null,
    instagram: c.instagram ? { texto: `@${usuario(c.instagram)}`, href: `https://www.instagram.com/${usuario(c.instagram)}/` } : null,
    tiktok: c.tiktok ? { texto: `@${usuario(c.tiktok)}`, href: `https://www.tiktok.com/@${usuario(c.tiktok)}` } : null,
  };
}
