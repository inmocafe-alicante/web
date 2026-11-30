import Link from 'next/link';
import type { Idioma } from '@/content/tipos';
import { Foto } from '@/components/Foto';
import { datosWeb } from '@/lib/datos';
import { diccionario, ruta } from '@/lib/i18n';
import { metadatosWeb } from '@/lib/sitio';
import ui from '@/components/ui.module.css';
import estilos from './espacio.module.css';

export async function generateMetadata({ params }: PageProps<'/[lang]/espacio'>) {
  const idioma = (await params).lang as Idioma;
  const { c } = await datosWeb();
  return metadatosWeb(idioma, '/espacio', c.texto('espacio.titulo')?.[idioma]);
}

export default async function Espacio({ params }: PageProps<'/[lang]/espacio'>) {
  const idioma = (await params).lang as Idioma;
  const d = diccionario(idioma);
  const { c, ajustes } = await datosWeb();
  const t = (k: string) => c.texto(`espacio.${k}`)?.[idioma];
  const fotoBarra = c.foto('espacio.fotoBarra');
  const fotoMesa = c.foto('espacio.fotoMesa');
  const datos = [
    { dt: d.espacio.wifi, dd: t('wifi') },
    { dt: d.espacio.enchufes, dd: t('enchufes') },
    { dt: d.espacio.mesas, dd: t('mesas') },
    { dt: d.espacio.mejorMomento, dd: t('mejorMomento') },
  ].filter((x) => x.dd); // lo que falta no se muestra

  return (
    <div className={ui.contenedor}>
      <header className={ui.cabeceraPagina}>
        {t('nota') && <p className={ui.nota}>{t('nota')}</p>}
        <h1>{t('titulo') ?? d.menu.espacio}</h1>
      </header>

      <div className={estilos.filas}>
        <section className={`${estilos.cafe} ${fotoBarra ? '' : estilos.sinFoto}`} aria-labelledby="el-cafe">
          <Foto
            foto={fotoBarra}
            alt={t('fotoBarraAlt') ?? ''}
            prioridad
            sizes="(min-width: 1100px) 494px, (min-width: 900px) 46vw, calc(100vw - 40px)"
          />
          <div className={ui.pila}>
            {t('cafeTitulo') && <h2 id="el-cafe">{t('cafeTitulo')}</h2>}
            {t('cafeTexto') && <p className={ui.texto}>{t('cafeTexto')}</p>}
            {ajustes.carta && (
              <a href={ajustes.carta.src} className={ui.boton} target="_blank" rel="noopener noreferrer">
                {d.botones.verCarta}
              </a>
            )}
          </div>
        </section>

        <section className={`${ui.tarjeta} ${estilos.mesas} ${fotoMesa ? '' : estilos.sinFoto}`} aria-labelledby="las-mesas">
          {t('mesasTitulo') && (
            <h2 id="las-mesas" className={estilos.mesasTitulo}>
              {t('mesasTitulo')}
            </h2>
          )}
          <Foto
            foto={fotoMesa}
            alt={t('fotoMesaAlt') ?? ''}
            sizes="(min-width: 1100px) 466px, (min-width: 900px) 42vw, calc(100vw - 88px)"
            className={estilos.mesasFoto}
          />
          {datos.length > 0 && (
          <dl className={`${ui.datos} ${estilos.mesasDatos}`}>
            {datos.map((x) => (
              <div key={x.dt} className={ui.dato}>
                <dt>{x.dt}</dt>
                <dd>{x.dd}</dd>
              </div>
            ))}
          </dl>
          )}
        </section>

        <section className={`${ui.tarjetaBanda} ${ui.pila}`} aria-labelledby="y-eventos">
          {t('eventosTitulo') && <h2 id="y-eventos">{t('eventosTitulo')}</h2>}
          <Link href={ruta('/eventos', idioma)} className={ui.boton}>
            {d.botones.verEventos}
          </Link>
        </section>
      </div>
    </div>
  );
}
