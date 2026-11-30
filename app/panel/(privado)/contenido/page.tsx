import Link from 'next/link';
import { PAGINAS_CONTENIDO } from '@/content/bloques';
import { contenidosPanel } from '@/lib/panel/datos';
import p from '../../panel.module.css';

export const metadata = { title: 'Contenido de la web' };

export default async function Contenido() {
  const valores = await contenidosPanel();
  const web = PAGINAS_CONTENIDO.filter((x) => !x.id.startsWith('legal-'));
  const legales = PAGINAS_CONTENIDO.filter((x) => x.id.startsWith('legal-'));
  const faltan = (id: string) => PAGINAS_CONTENIDO.find((x) => x.id === id)!.bloques.filter((b) => valores[b.clave] == null).length;
  const Lista = ({ paginas }: { paginas: typeof web }) => (
    <ul className={p.lista}>
      {paginas.map((x) => (
        <li key={x.id} className={p.tarjeta}>
          <Link href={`/panel/contenido/${x.id}`}>
            <strong>{x.nombre}</strong>
          </Link>{' '}
          {faltan(x.id) > 0 && <span className={p.etiquetaEstado}>{faltan(x.id)} sin rellenar</span>}
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <h1>Contenido de la web</h1>
      <p className={p.intro}>
        Los textos y las fotos de cada página, en español e inglés. Un bloque vacío no se ve en la web. Los eventos se
        editan en «Eventos y fechas» y el horario y el contacto, en «Ajustes».
      </p>
      <Lista paginas={web} />
      <h2>Páginas legales</h2>
      <p className={p.intro}>
        Cada página legal se publica (y sale en el pie) cuando tiene todos sus apartados. Los textos los decide InmoCafé con su
        asesor.
      </p>
      <Lista paginas={legales} />
    </>
  );
}
