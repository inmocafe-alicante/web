import Link from 'next/link';
import type { Idioma } from '@/content/tipos';
import { datosWeb } from '@/lib/datos';
import { diccionario, ruta } from '@/lib/i18n';
import { FUNCIONES, metadatosWeb } from '@/lib/sitio';
import ui from '@/components/ui.module.css';

export async function generateMetadata({ params }: PageProps<'/[lang]/tablon'>) {
  const idioma = (await params).lang as Idioma;
  const { c } = await datosWeb();
  return metadatosWeb(idioma, '/tablon', c.texto('tablon.titulo')?.[idioma]);
}

/** Tablón: de momento solo la cabecera; anuncios y publicación llegan en la fase 4. */
export default async function Tablon({ params }: PageProps<'/[lang]/tablon'>) {
  const idioma = (await params).lang as Idioma;
  const d = diccionario(idioma);
  const { c } = await datosWeb();
  const t = (k: string) => c.texto(k)?.[idioma];
  return (
    <div className={ui.contenedor} style={{ padding: '32px var(--margen) 64px' }}>
      <header className={`${ui.tarjeta} ${ui.pila}`}>
        {t('tablon.nota') && <p className={ui.nota}>{t('tablon.nota')}</p>}
        <h1>{t('tablon.titulo') ?? d.menu.tablon}</h1>
        {t('tablon.texto') && <p className={ui.texto}>{t('tablon.texto')}</p>}
        {FUNCIONES.publicarAnuncio && (
          <Link href={ruta('/tablon/publicar', idioma)} className={ui.boton}>
            {d.botones.publicarAnuncio}
          </Link>
        )}
      </header>
      {t('inicio.tablonVacio') && (
        <p className={ui.texto} style={{ marginTop: 28 }}>
          {t('inicio.tablonVacio')}
        </p>
      )}
    </div>
  );
}
