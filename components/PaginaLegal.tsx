import { notFound } from 'next/navigation';
import type { Idioma } from '@/content/tipos';
import type { IdLegal } from '@/content/bloques';
import { datosWeb } from '@/lib/datos';
import { paginaLegal } from '@/lib/formato';
import { metadatosWeb } from '@/lib/sitio';
import ui from './ui.module.css';

export async function metadatosLegal(idioma: Idioma, id: IdLegal) {
  const { c } = await datosWeb();
  return metadatosWeb(idioma, `/${id}`, paginaLegal(c, id)?.titulo[idioma]);
}

/** Página legal. Sin todo su texto no se publica (404) ni se enlaza en el pie. */
export async function PaginaLegal({ id, idioma }: { id: IdLegal; idioma: Idioma }) {
  const { c } = await datosWeb();
  const pagina = paginaLegal(c, id);
  if (!pagina) notFound();
  return (
    <div className={ui.contenedor}>
      <header className={ui.cabeceraPagina}>
        <h1>{pagina.titulo[idioma]}</h1>
      </header>
      <div className={ui.pila} style={{ paddingBottom: 64, maxWidth: 760 }}>
        {pagina.secciones.map((s, i) => (
          <section key={i} className={ui.pila}>
            <h2 style={{ fontSize: 26 }}>{s.titulo[idioma]}</h2>
            {s.texto[idioma].split(/\n\s*\n/).map((parrafo, j) => (
              <p key={j} className={ui.texto} style={{ whiteSpace: 'pre-line' }}>
                {parrafo}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
