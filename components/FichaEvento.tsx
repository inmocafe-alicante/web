import type { Evento, Idioma, Sesion } from '@/content/tipos';
import type { Lector } from '@/content/bloques';
import { diccionario } from '@/lib/i18n';
import { duracion, fechaLarga, plazasLibres, proximasSesiones } from '@/lib/formato';
import { Avisame } from './Avisame';
import { Foto } from './Foto';
import ui from './ui.module.css';
import estilos from './Eventos.module.css';

export function Cuando({ evento, idioma }: { evento: Evento; idioma: Idioma }) {
  const d = diccionario(idioma);
  // Sin día o sin hora confirmados: «Día y hora por anunciar».
  if (evento.diaSemana === null || evento.hora === null) return <>{d.eventos.diaHoraPorAnunciar}</>;
  return (
    <>
      {d.eventos.dias[evento.diaSemana]} · {evento.hora}
    </>
  );
}

interface Props {
  evento: Evento;
  sesiones: Sesion[];
  idioma: Idioma;
  c: Lector;
  /** «Avísame» abierto (ver avisameAbierto en lib/sitio). */
  avisame: boolean;
}

export function FichaEvento({ evento, sesiones, idioma, c, avisame }: Props) {
  const d = diccionario(idioma);
  const proximas = proximasSesiones(evento, sesiones);
  return (
    <article className={estilos.ficha}>
      <div className={estilos.fichaIntro}>
        {evento.nota && <p className={ui.nota}>{evento.nota[idioma]}</p>}
        <h2>{evento.nombre[idioma]}</h2>
        <p className={ui.texto}>{evento.entradilla[idioma]}</p>
      </div>

      <Foto foto={evento.foto} alt={evento.fotoAlt?.[idioma] ?? ''} sizes="(min-width: 700px) 640px, calc(100vw - 40px)" />

      <dl className={ui.datos}>
        <div className={ui.dato}>
          <dt>{d.eventos.cuando}</dt>
          <dd>
            <Cuando evento={evento} idioma={idioma} />
          </dd>
        </div>
        {evento.duracionMinutos !== null && (
          <div className={ui.dato}>
            <dt>{d.eventos.duracion}</dt>
            <dd>{duracion(evento.duracionMinutos, idioma)}</dd>
          </div>
        )}
        {evento.precioEuros !== null && (
          <div className={ui.dato}>
            <dt>{d.eventos.entrada}</dt>
            <dd>
              {d.eventos.precio(evento.precioEuros)} {d.eventos.porPersona}
              {evento.incluye && <span className={estilos.incluye}>{evento.incluye[idioma]}</span>}
            </dd>
          </div>
        )}
      </dl>

      {evento.paraQuien && (
        <section aria-labelledby={`para-${evento.slug}`}>
          <h3 id={`para-${evento.slug}`}>{d.eventos.paraQuien}</h3>
          <p className={ui.texto} style={{ marginTop: 12 }}>
            {evento.paraQuien[idioma]}
          </p>
        </section>
      )}

      {evento.pasos.length > 0 && (
        <section aria-labelledby={`como-${evento.slug}`}>
          <h3 id={`como-${evento.slug}`}>{d.eventos.comoFunciona}</h3>
          <ol className={estilos.pasos}>
            {evento.pasos.map((p, i) => (
              <li key={i}>{p[idioma]}</li>
            ))}
          </ol>
        </section>
      )}

      {proximas.length > 0 ? (
        <section aria-labelledby={`fechas-${evento.slug}`}>
          <h3 id={`fechas-${evento.slug}`}>{d.eventos.proximasFechas}</h3>
          <ul className={estilos.fechas}>
            {proximas.map((s) => {
              const libres = plazasLibres(s);
              // Hasta la fase 3, cada fecha lleva «Avísame»; en la fase 3, «Apúntate».
              return (
                <li key={s.id} className={ui.tarjeta2}>
                  <p className={estilos.fecha}>
                    {fechaLarga(s.fecha, idioma)} · {s.horaInicio}
                    {s.horaFin ? `–${s.horaFin}` : ''}
                  </p>
                  <p className={estilos.plazas}>{libres > 0 ? d.eventos.quedanPlazas(libres) : d.eventos.completo}</p>
                  {avisame && (
                    <a className={ui.boton} href="#avisame">
                      {d.botones.avisame}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p className={estilos.porAnunciar}>{d.eventos.fechaPorAnunciar}</p>
      )}

      {avisame && <Avisame evento={evento} idioma={idioma} c={c} />}
    </article>
  );
}
