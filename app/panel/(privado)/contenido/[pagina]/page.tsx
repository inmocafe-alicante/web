import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PAGINAS_CONTENIDO } from '@/content/bloques';
import type { FotoContenido, Texto } from '@/content/tipos';
import { ajustesPanel, contenidosPanel } from '@/lib/panel/datos';
import { bilingueAValores, fotoAValores } from '@/lib/panel/formularios';
import { Aviso } from '../../Aviso';
import { EditorContenido } from './EditorContenido';
import p from '../../../panel.module.css';

export const metadata = { title: 'Editar contenido' };

export default async function EditarPagina({ params, searchParams }: PageProps<'/panel/contenido/[pagina]'>) {
  const id = (await params).pagina;
  const pagina = PAGINAS_CONTENIDO.find((x) => x.id === id);
  if (!pagina) notFound();
  const [valores, ajustes] = await Promise.all([contenidosPanel(), ajustesPanel()]);
  let inicial: Record<string, string> = {};
  for (const b of pagina.bloques) {
    const campo = b.clave.replaceAll('.', '__');
    const v = valores[b.clave];
    inicial = {
      ...inicial,
      ...(b.tipo === 'foto' ? fotoAValores(campo, (v as FotoContenido) ?? null) : bilingueAValores(campo, (v as Texto) ?? null)),
    };
  }
  return (
    <>
      <p>
        <Link href="/panel/contenido">← Contenido de la web</Link>
      </p>
      <Aviso searchParams={searchParams} />
      <h1>{pagina.nombre}</h1>
      <p className={p.intro}>
        Cambia lo que necesites y mira la vista previa antes de guardar. Al guardar, el cambio se ve en la web al momento.{' '}
        <a href={`/es${pagina.ruta === '/' ? '' : pagina.ruta}`} target="_blank" rel="noopener">
          Ver la página ↗
        </a>
      </p>
      <EditorContenido
        pagina={pagina}
        inicial={inicial}
        carta={pagina.id === 'espacio' ? (ajustes.carta ?? { src: '', tipo: 'pdf' }) : undefined}
      />
    </>
  );
}
