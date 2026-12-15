import Link from 'next/link';
import { datosPendientes } from '@/lib/pendientes';
import { ajustesPanel, contenidosPanel, eventosPanel } from '@/lib/panel/datos';
import { Aviso } from './Aviso';
import p from '../panel.module.css';

export const metadata = { title: 'Datos pendientes' };

export default async function Inicio({ searchParams }: PageProps<'/panel'>) {
  const [contenidos, eventos, ajustes] = await Promise.all([contenidosPanel(), eventosPanel(), ajustesPanel()]);
  const lista = datosPendientes({ contenidos, eventos, ajustes });
  const grupos = Map.groupBy(lista, (x) => x.grupo);
  const bloquean = lista.filter((x) => x.bloquea).length;

  return (
    <>
      <Aviso searchParams={searchParams} />
      <h1>Datos pendientes</h1>
      <p className={p.intro}>
        Lo que falta no se ve en la web: en cuanto lo rellenes, aparece solo. Pulsa cada grupo para ir a la pantalla donde
        se completa.
        {bloquean > 0 && (
          <>
            {' '}
            <strong>
              Faltan {bloquean} textos legales: sin ellos no se puede publicar la web en producción.
            </strong>
          </>
        )}
      </p>
      {lista.length === 0 ? (
        <p className={p.ok}>No falta ningún dato.</p>
      ) : (
        <ul className={p.lista}>
          {[...grupos].map(([grupo, items]) => (
            <li key={grupo} className={p.tarjeta}>
              <p>
                <Link href={items[0].enlace}>
                  <strong>{grupo}</strong>
                </Link>{' '}
                <span className={p.etiquetaEstado}>{items.length}</span>
              </p>
              <p className={p.ayuda} style={{ marginTop: 6 }}>
                {items.map((x) => x.dato).join(' · ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
