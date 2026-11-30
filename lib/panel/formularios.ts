import type { FotoContenido, Texto } from '@/content/tipos';
import { subirFoto } from '@/lib/panel/almacen';

/** Error que se enseña tal cual en el formulario. */
export class ErrorFormulario extends Error {}

export const texto = (form: FormData, nombre: string) => String(form.get(nombre) ?? '').trim();

/** Texto ES/EN: vacío en los dos = null (no se muestra). Uno solo = error. */
export function bilingue(form: FormData, nombre: string, etiqueta: string, obligatorio = false): Texto | null {
  const es = texto(form, `${nombre}_es`);
  const en = texto(form, `${nombre}_en`);
  if (!es && !en) {
    if (obligatorio) throw new ErrorFormulario(`Falta «${etiqueta}».`);
    return null;
  }
  if (!es || !en) throw new ErrorFormulario(`«${etiqueta}»: rellena el español y el inglés (o deja los dos vacíos).`);
  return { es, en };
}

export function entero(form: FormData, nombre: string, etiqueta: string, { min = 0, max = 100_000 } = {}): number | null {
  const v = texto(form, nombre);
  if (!v) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new ErrorFormulario(`«${etiqueta}» tiene que ser un número entero entre ${min} y ${max}.`);
  return n;
}

export function decimal(form: FormData, nombre: string, etiqueta: string): number | null {
  const v = texto(form, nombre).replace(',', '.').replace('€', '').trim();
  if (!v) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 10_000) throw new ErrorFormulario(`«${etiqueta}» no es un precio válido.`);
  return Math.round(n * 100) / 100;
}

/** «9:00», «09:00» o «19:30». */
export function hora(form: FormData, nombre: string, etiqueta: string): string | null {
  const v = texto(form, nombre);
  if (!v) return null;
  const m = v.match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/);
  if (!m) throw new ErrorFormulario(`«${etiqueta}» tiene que ser una hora como 19:00.`);
  return `${Number(m[1])}:${m[2]}`;
}

const FOCO = /^\d{1,3}% \d{1,3}%$/;

/**
 * Foto de un CampoFoto. Devuelve la nueva foto, null si se quita, o la actual
 * (con el foco cambiado) si no se ha subido nada.
 */
export async function foto(form: FormData, nombre: string, actual: FotoContenido | null, carpeta: string): Promise<FotoContenido | null> {
  if (form.get(`${nombre}_quitar`) === 'on') return null;
  const foco = FOCO.test(texto(form, `${nombre}_foco`)) ? texto(form, `${nombre}_foco`) : '50% 50%';
  const archivo = form.get(`${nombre}_archivo`);
  if (archivo instanceof File && archivo.size > 0) {
    try {
      return { src: await subirFoto(archivo, carpeta), foco };
    } catch (e) {
      throw new ErrorFormulario(e instanceof Error ? e.message : 'No se ha podido subir la foto.');
    }
  }
  return actual ? { ...actual, foco } : null;
}

/** «Club de lectura InmoCafé» → «club-de-lectura-inmocafe». */
export function aSlug(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Valores del formulario enviados, para volver a rellenarlo si hay un error. */
export function valoresDe(form: FormData): Record<string, string> {
  const v: Record<string, string> = {};
  for (const [k, x] of form) if (typeof x === 'string') v[k] = x;
  return v;
}

export const bilingueAValores = (nombre: string, t: Texto | null): Record<string, string> => ({
  [`${nombre}_es`]: t?.es ?? '',
  [`${nombre}_en`]: t?.en ?? '',
});

export const fotoAValores = (nombre: string, f: FotoContenido | null): Record<string, string> => ({
  [`${nombre}_src`]: f?.src ?? '',
  [`${nombre}_foco`]: f?.foco ?? '50% 50%',
});
