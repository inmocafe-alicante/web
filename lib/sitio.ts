import type { Metadata } from 'next';
import type { Idioma } from '@/content/tipos';
import type { Lector } from '@/content/bloques';
import { paginaLegal } from '@/lib/formato';
import { idiomas, ruta } from '@/lib/i18n';

/**
 * Mientras no haya dominio ni OK de publicación (§8), la web no se indexa.
 * Se cambia a `true` solo cuando Ariadna dé el «fusiona y publica» con dominio.
 */
export const INDEXAR = false;

/**
 * Funciones que aún no funcionan no se muestran (§0 regla 4).
 * - publicarAnuncio: publicar en el tablón (fase 4).
 */
export const FUNCIONES = {
  publicarAnuncio: false,
};

/**
 * «Avísame» (lista de interesados, fase 2). En Preview y en local, siempre.
 * En producción, solo cuando la política de privacidad esté publicada
 * (§6.3: no se abren las listas sin el texto de privacidad revisado).
 */
export function avisameAbierto(c: Lector): boolean {
  return process.env.VERCEL_ENV !== 'production' || paginaLegal(c, 'privacidad') !== null;
}

function urlBase(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return new URL(host ? `https://${host}` : 'http://localhost:3000');
}

/** Metadatos de una página: título, descripción, `hreflang` y `noindex`. */
export function metadatos(idioma: Idioma, camino: string, titulo?: string | null, descripcion?: string | null): Metadata {
  const languages: Record<string, string> = Object.fromEntries(idiomas.map((i) => [i, ruta(camino, i)]));
  languages['x-default'] = ruta(camino, 'es');
  return {
    metadataBase: urlBase(),
    title: titulo ? `${titulo} · InmoCafé` : 'InmoCafé',
    description: descripcion ?? undefined,
    alternates: { canonical: ruta(camino, idioma), languages },
    robots: INDEXAR ? undefined : { index: false, follow: false },
  };
}

/** Metadatos con la descripción guardada en el panel (Contenido › Pie y descripción). */
export async function metadatosWeb(idioma: Idioma, camino: string, titulo?: string | null): Promise<Metadata> {
  const { datosWeb } = await import('@/lib/datos');
  const { c } = await datosWeb();
  return metadatos(idioma, camino, titulo, c.texto('comun.descripcion')?.[idioma]);
}
