import type { Idioma } from '@/content/tipos';
import { metadatosLegal, PaginaLegal } from '@/components/PaginaLegal';

export async function generateMetadata({ params }: PageProps<'/[lang]/aviso-legal'>) {
  return metadatosLegal((await params).lang as Idioma, 'aviso-legal');
}

export default async function Pagina({ params }: PageProps<'/[lang]/aviso-legal'>) {
  return <PaginaLegal id="aviso-legal" idioma={(await params).lang as Idioma} />;
}
