import Link from 'next/link';
import type { Evento, Idioma } from '@/content/tipos';
import type { Lector } from '@/content/bloques';
import { diccionario, ruta } from '@/lib/i18n';
import { paginaLegal } from '@/lib/formato';
import { FormularioAvisame } from './FormularioAvisame';
import ui from './ui.module.css';

/** «Avísame de los próximos»: lista de interesados con doble confirmación (§6.3). */
export function Avisame({ evento, idioma, c }: { evento: Evento; idioma: Idioma; c: Lector }) {
  const d = diccionario(idioma).avisame;
  const titulo = c.texto('eventos.avisameTitulo')?.[idioma];
  const texto = c.texto('eventos.avisameTexto')?.[idioma];
  const id = `avisame-${evento.slug}`;
  return (
    <section id="avisame" className={ui.tarjetaBanda} aria-labelledby={titulo ? `${id}-titulo` : undefined}>
      {titulo && <h3 id={`${id}-titulo`}>{titulo}</h3>}
      {texto && (
        <p className={ui.texto} style={{ margin: '8px 0 20px' }}>
          {texto}
        </p>
      )}
      <FormularioAvisame
        id={id}
        eventoId={evento.id}
        idioma={idioma}
        textos={{
          correo: d.correo,
          quieroAvisos: d.quieroAvisos,
          enviar: d.enviar,
          enviando: d.enviando,
          trampa: d.trampa,
        }}
        privacidad={
          // Enlace solo si la página de privacidad está publicada (§0, regla 4).
          paginaLegal(c, 'privacidad') ? (
            <>
              {d.aceptoPrivacidadAntes}
              <Link href={ruta('/privacidad', idioma)}>{d.aceptoPrivacidadEnlace}</Link>
            </>
          ) : (
            d.aceptoPrivacidad
          )
        }
      />
    </section>
  );
}
