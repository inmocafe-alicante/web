import type { Idioma } from '@/content/tipos';
import { metadatosLegal, PaginaLegal } from '@/components/PaginaLegal';

export async function generateMetadata({ params }: PageProps<'/[lang]/privacidad'>) {
  return metadatosLegal((await params).lang as Idioma, 'privacidad');
}

export default async function Pagina({ params }: PageProps<'/[lang]/privacidad'>) {
  return <PaginaLegal id="privacidad" idioma={(await params).lang as Idioma} />;
}
