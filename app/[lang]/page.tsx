import Link from 'next/link';
import type { Idioma } from '@/content/tipos';
import { Foto } from '@/components/Foto';
import { Icono } from '@/components/Icono';
import { ConAcento } from '@/components/Textos';
import { Cuando } from '@/components/FichaEvento';
import { datosWeb } from '@/lib/datos';
import { diccionario, ruta } from '@/lib/i18n';
import { fechaLarga, plazasLibres, proximasSesiones, resumenHorario } from '@/lib/formato';
import { avisameAbierto, FUNCIONES, metadatosWeb } from '@/lib/sitio';
import ui from '@/components/ui.module.css';
import ev from '@/components/Eventos.module.css';
import estilos from './inicio.module.css';

export async function generateMetadata({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return metadatosWeb(lang as Idioma, '/');
}

/** Rutas de los cuatro accesos del bloque «Inmo + café» (sus textos, en el panel). */
const ACCESOS = ['/espacio', '/espacio', '/eventos', '/tablon'];

export default async function Inicio({ params }: PageProps<'/[lang]'>) {
  const idioma = (await params).lang as Idioma;
  const d = diccionario(idioma);
  const { c, eventos, sesiones, ajustes } = await datosWeb();
  const t = (clave: string) => c.texto(clave)?.[idioma];
  const avisame = avisameAbierto(c);
  const accesos = ACCESOS.map((r, i) => ({ ruta: r, titulo: t(`inicio.acceso${i + 1}Titulo`), subtitulo: t(`inicio.acceso${i + 1}Subtitulo`) })).filter(
    (a) => a.titulo,
  );
  const direccion = [ajustes.direccion.calle, ajustes.direccion.ciudad].filter(Boolean).join(' · ');
  // Primero los eventos con fecha, por fecha; después los de «Fecha por anunciar» (por su orden).
  const tarjetas = eventos
    .map((e) => ({ e, sesion: proximasSesiones(e, sesiones)[0] }))
    .sort((a, b) => {
      if (a.sesion && b.sesion) return (a.sesion.fecha + a.sesion.horaInicio.padStart(5, '0')).localeCompare(b.sesion.fecha + b.sesion.horaInicio.padStart(5, '0'));
      return a.sesion ? -1 : b.sesion ? 1 : 0;
    });

  return (
    <>
      {/* 1. Entrada */}
      <section className={`${ui.contenedor} ${estilos.entrada}`}>
        <div className={estilos.entradaTexto}>
          {t('inicio.etiqueta') && <p className={ui.etiqueta}>{t('inicio.etiqueta')}</p>}
          {t('inicio.titulo') && (
            <h1 className={estilos.titular}>
              <ConAcento texto={t('inicio.titulo')!} />
            </h1>
          )}
          {t('inicio.texto') && <p className={ui.texto}>{t('inicio.texto')}</p>}
          <div className={ui.botones}>
            <Link href={ruta('/eventos', idioma)} className={ui.boton}>
              {d.botones.verEventos}
            </Link>
            <Link href={ruta('/donde-estamos', idioma)} className={ui.botonSec}>
              {d.botones.comoLlegar}
            </Link>
          </div>
        </div>
        {c.foto('inicio.foto') && (
          <div className={estilos.entradaFoto}>
            <Foto
              foto={c.foto('inicio.foto')}
              alt={t('inicio.fotoAlt') ?? ''}
              sizes="(min-width: 1100px) 520px, (min-width: 900px) 47vw, calc(100vw - 40px)"
              prioridad
            >
              {t('inicio.notaFoto') && (
                <>
                  <div className={estilos.velo} aria-hidden="true" />
                  <p className={`${ui.nota} ${estilos.notaFoto}`} lang="es">
                    {t('inicio.notaFoto')}
                  </p>
                </>
              )}
            </Foto>
          </div>
        )}
      </section>

      {/* 2. Así funciona — Inmo + café */}
      <section className={ui.seccion} aria-labelledby="concepto">
        <div className={ui.contenedor}>
          {t('inicio.conceptoEtiqueta') && <p className={ui.etiqueta}>{t('inicio.conceptoEtiqueta')}</p>}
          {t('inicio.conceptoTitulo') && (
            <h2 id="concepto" className={estilos.h2}>
              <ConAcento texto={t('inicio.conceptoTitulo')!} />
            </h2>
          )}
          <div className={estilos.concepto}>
            <div className={`${ui.tarjeta} ${estilos.pieza}`}>
              <span className={estilos.icono}>
                <Icono nombre="edificio" tamano={32} />
              </span>
              {t('inicio.inmoNota') && <p className={ui.nota}>{t('inicio.inmoNota')}</p>}
              {t('inicio.inmoTitulo') && <h3>{t('inicio.inmoTitulo')}</h3>}
              {t('inicio.inmoTexto') && <p className={ui.texto}>{t('inicio.inmoTexto')}</p>}
            </div>
            <span className={estilos.mas} aria-hidden="true">
              +
            </span>
            <div className={`${ui.tarjetaBanda} ${estilos.pieza}`}>
              <span className={estilos.icono}>
                <Icono nombre="taza" tamano={32} />
              </span>
              {t('inicio.cafeNota') && <p className={ui.nota}>{t('inicio.cafeNota')}</p>}
              {t('inicio.cafeTitulo') && <h3>{t('inicio.cafeTitulo')}</h3>}
              {t('inicio.cafeTexto') && <p className={ui.texto}>{t('inicio.cafeTexto')}</p>}
            </div>
            <span className={estilos.igual} aria-hidden="true">
              =
            </span>
            <div className={estilos.resultado}>
              {t('inicio.resultadoTitulo') && <h3>{t('inicio.resultadoTitulo')}</h3>}
              {accesos.length > 0 && (
                <ul className={estilos.accesos}>
                  {accesos.map((a, i) => (
                    <li key={i}>
                      <Link href={ruta(a.ruta, idioma)}>
                        <strong>{a.titulo}</strong>
                        {a.subtitulo && <span>{a.subtitulo}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Esta semana — Próximos eventos */}
      {eventos.length > 0 && (
        <section className={`${ui.seccion} ${ui.banda}`} aria-labelledby="proximos">
          <div className={ui.contenedor}>
            {t('inicio.eventosEtiqueta') && <p className={ui.etiqueta}>{t('inicio.eventosEtiqueta')}</p>}
            <h2 id="proximos" className={estilos.h2}>
              {t('inicio.eventosTitulo') ?? d.menu.eventos}
            </h2>
            <ul className={ev.lista}>
              {tarjetas.map(({ e, sesion }) => {
                const libres = sesion ? plazasLibres(sesion) : 0;
                return (
                  <li key={e.slug} className={ev.tarjeta}>
                    <p className={ev.fecha}>
                      {sesion ? `${fechaLarga(sesion.fecha, idioma)} · ${sesion.horaInicio}` : d.eventos.fechaPorAnunciar}
                    </p>
                    <h3>
                      <Link href={ruta(`/eventos/${e.slug}`, idioma)} className={ev.enlaceTarjeta}>
                        {e.nombre[idioma]}
                      </Link>
                    </h3>
                    <p className={ev.plazas}>
                      {sesion ? (libres > 0 ? d.eventos.quedanPlazas(libres) : d.eventos.completo) : <Cuando evento={e} idioma={idioma} />}
                    </p>
                    {/* Hasta la fase 3, también con fecha: «Avísame». En la fase 3, con fecha, «Apúntate». */}
                    {avisame && (
                      <Link className={`${ui.boton} ${ev.accion}`} href={`${ruta(`/eventos/${e.slug}`, idioma)}#avisame`}>
                        {d.botones.avisame}
                      </Link>
                    )}
                    {/* Toda la tarjeta es enlace a la ficha (el del título se extiende a la tarjeta). */}
                    <span className={ev.verMas} aria-hidden="true">
                      {d.botones.verComoFunciona} <Icono nombre="flecha" tamano={18} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href={ruta('/eventos', idioma)} className={ui.enlace}>
              {d.botones.verTodosEventos} <Icono nombre="flecha" tamano={20} />
            </Link>
          </div>
        </section>
      )}

      {/* 4. Tablón de compraventa */}
      <section className={ui.seccion} aria-labelledby="tablon">
        <div className={ui.contenedor}>
          {t('inicio.tablonEtiqueta') && <p className={ui.etiqueta}>{t('inicio.tablonEtiqueta')}</p>}
          <h2 id="tablon" className={estilos.h2}>
            {t('inicio.tablonTitulo') ?? d.menu.tablon}
          </h2>
          {t('inicio.tablonVacio') && (
            <p className={ui.texto} style={{ margin: '16px 0 24px' }}>
              {t('inicio.tablonVacio')}
            </p>
          )}
          <div className={ui.botones}>
            <Link href={ruta('/tablon', idioma)} className={ui.boton}>
              {d.botones.verTablon}
            </Link>
            {FUNCIONES.publicarAnuncio && (
              <Link href={ruta('/tablon/publicar', idioma)} className={ui.botonSec}>
                {d.botones.publicarAnuncio}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 5. Ven a vernos */}
      <section className={estilos.visita} aria-labelledby="visita">
        <div className={ui.contenedor}>
          <div className={`${ui.tarjeta} ${ui.pila}`}>
            <h2 id="visita" className={estilos.h2}>
              {t('inicio.visitaTitulo') ?? d.menu.dondeEstamos}
            </h2>
            {direccion && <p>{direccion}</p>}
            <p className={ui.texto}>{resumenHorario(ajustes, idioma)}</p>
            <Link href={ruta('/donde-estamos', idioma)} className={ui.enlace}>
              {d.botones.comoLlegar} <Icono nombre="flecha" tamano={20} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
