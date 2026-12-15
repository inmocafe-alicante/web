import type { Idioma } from '@/content/tipos';
import { metadatosLegal, PaginaLegal } from '@/components/PaginaLegal';

export async function generateMetadata({ params }: PageProps<'/[lang]/cookies'>) {
  return metadatosLegal((await params).lang as Idioma, 'cookies');
}

export default async function Pagina({ params }: PageProps<'/[lang]/cookies'>) {
  return <PaginaLegal id="cookies" idioma={(await params).lang as Idioma} />;
}
