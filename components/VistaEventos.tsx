import { notFound } from 'next/navigation';
import type { Idioma } from '@/content/tipos';
import { datosWeb } from '@/lib/datos';
import { diccionario, ruta } from '@/lib/i18n';
import { avisameAbierto } from '@/lib/sitio';
import { FichaEvento } from './FichaEvento';
import { PestanasEventos } from './PestanasEventos';
import ui from './ui.module.css';

/** Cabecera de Eventos + pestañas. Va en el layout para conservar el foco al cambiar de pestaña. */
export async function CabeceraEventos({ idioma }: { idioma: Idioma }) {
  const d = diccionario(idioma);
  const { c, eventos } = await datosWeb();
  const t = (k: string) => c.texto(k)?.[idioma];
  return (
    <section className={ui.banda}>
      <div className={`${ui.contenedor} ${ui.cabeceraPagina}`}>
        {t('eventos.etiqueta') && <p className={ui.etiqueta}>{t('eventos.etiqueta')}</p>}
        <h1>{t('eventos.titulo') ?? d.menu.eventos}</h1>
        {t('eventos.texto') && <p className={ui.texto}>{t('eventos.texto')}</p>}
        {eventos.length > 0 && (
          <PestanasEventos
            etiqueta={d.eventos.pestanas}
            pestanas={eventos.map((e) => ({
              slug: e.slug,
              href: ruta(`/eventos/${e.slug}`, idioma),
              texto: e.nombre[idioma].split(' · ')[0],
            }))}
          />
        )}
      </div>
    </section>
  );
}

/** Panel de la pestaña elegida (por defecto, el primer evento). */
export async function PanelEvento({ idioma, slug }: { idioma: Idioma; slug?: string }) {
  const { c, eventos, sesiones } = await datosWeb();
  const evento = slug ? eventos.find((e) => e.slug === slug) : eventos[0];
  if (!evento) {
    if (slug) notFound();
    return null;
  }
  return (
    <div id="panel-evento" role="tabpanel" aria-labelledby={`pestana-${evento.slug}`} className={`${ui.contenedor} ${ui.seccion}`}>
      <FichaEvento evento={evento} sesiones={sesiones} idioma={idioma} c={c} avisame={avisameAbierto(c)} />
    </div>
  );
}
