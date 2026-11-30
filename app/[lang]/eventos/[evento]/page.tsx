import type { Idioma } from '@/content/tipos';
import { PanelEvento } from '@/components/VistaEventos';
import { datosWeb } from '@/lib/datos';
import { metadatosWeb } from '@/lib/sitio';

// Los tipos de evento se crean en el panel: los nuevos se generan al pedirlos.
export const dynamicParams = true;

export async function generateStaticParams() {
  const { eventos } = await datosWeb();
  return eventos.map((e) => ({ evento: e.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/eventos/[evento]'>) {
  const { lang, evento } = await params;
  const idioma = lang as Idioma;
  const { eventos } = await datosWeb();
  const e = eventos.find((x) => x.slug === evento);
  return metadatosWeb(idioma, `/eventos/${evento}`, e?.nombre[idioma]);
}

export default async function Evento({ params }: PageProps<'/[lang]/eventos/[evento]'>) {
  const { lang, evento } = await params;
  return <PanelEvento idioma={lang as Idioma} slug={evento} />;
}
