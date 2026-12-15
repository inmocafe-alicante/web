import Link from 'next/link';
import type { Idioma } from '@/content/tipos';
import type { IdLegal } from '@/content/bloques';
import { datosWeb } from '@/lib/datos';
import { diccionario, ruta } from '@/lib/i18n';
import { enlacesContacto, paginasLegales } from '@/lib/formato';
import ui from './ui.module.css';
import estilos from './Pie.module.css';

export async function Pie({ idioma }: { idioma: Idioma }) {
  const { c, ajustes } = await datosWeb();
  const dic = diccionario(idioma);
  const d = dic.pie;
  const textos: Record<IdLegal, string> = {
    'aviso-legal': d.avisoLegal,
    privacidad: d.privacidad,
    cookies: d.cookies,
    'normas-del-tablon': d.normasTablon,
  };
  // Las páginas legales sin texto no se enlazan hasta tenerlo.
  const legales = paginasLegales(c).map((k) => ({ href: `/${k}`, texto: textos[k] }));
  const e = enlacesContacto(ajustes);
  const marca = c.texto('comun.pie')?.[idioma];
  const contacto = [
    { etiqueta: dic.donde.telefono, enlace: e.telefono, externo: false },
    { etiqueta: dic.donde.whatsapp, enlace: e.whatsapp, externo: true },
    { etiqueta: dic.donde.correo, enlace: e.correo, externo: false },
  ].flatMap((x) => (x.enlace ? [{ ...x, enlace: x.enlace }] : []));

  return (
    <footer className={estilos.pie}>
      <div className={ui.contenedor}>
        {marca && <p className={estilos.marca}>{marca}</p>}
        {contacto.length > 0 && (
          <ul className={estilos.enlaces} aria-label={dic.donde.contacto}>
            {contacto.map((x) => (
              <li key={x.etiqueta}>
                <a href={x.enlace.href} {...(x.externo ? { rel: 'noopener noreferrer' } : {})}>
                  <span className={estilos.etiqueta}>{x.etiqueta}</span> {x.enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        )}
        {legales.length > 0 && (
          <nav aria-label={d.enlacesLegales}>
            <ul className={estilos.enlaces}>
              {legales.map((l) => (
                <li key={l.href}>
                  <Link href={ruta(l.href, idioma)}>{l.texto}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </footer>
  );
}
