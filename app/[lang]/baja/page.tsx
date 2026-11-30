import type { Idioma } from '@/content/tipos';
import { diccionario } from '@/lib/i18n';
import { metadatos } from '@/lib/sitio';
import ui from '@/components/ui.module.css';

export async function generateMetadata({ params }: PageProps<'/[lang]/baja'>) {
  const idioma = (await params).lang as Idioma;
  return metadatos(idioma, '/baja', diccionario(idioma).baja.titulo);
}

export default async function Baja({ params, searchParams }: PageProps<'/[lang]/baja'>) {
  const idioma = (await params).lang as Idioma;
  const d = diccionario(idioma).baja;
  const ok = (await searchParams).ok === '1';
  return (
    <div className={`${ui.contenedor} ${ui.cabeceraPagina} ${ui.pila}`} style={{ paddingBottom: 64 }}>
      <h1>{ok ? d.titulo : d.invalido}</h1>
      <p className={ui.texto}>{ok ? d.texto : d.invalidoTexto}</p>
    </div>
  );
}
