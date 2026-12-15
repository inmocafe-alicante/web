import type { Idioma } from '@/content/tipos';
import { metadatosLegal, PaginaLegal } from '@/components/PaginaLegal';

export async function generateMetadata({ params }: PageProps<'/[lang]/normas-del-tablon'>) {
  return metadatosLegal((await params).lang as Idioma, 'normas-del-tablon');
}

export default async function Pagina({ params }: PageProps<'/[lang]/normas-del-tablon'>) {
  return <PaginaLegal id="normas-del-tablon" idioma={(await params).lang as Idioma} />;
}
