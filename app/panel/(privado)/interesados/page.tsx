import Link from 'next/link';
import { eventosPanel } from '@/lib/panel/datos';
import { interesados, recuentos, type EstadoInteresados, type FiltroInteresados } from '@/lib/panel/interesados';
import { bajaManual, borrarInteresado } from '../../acciones/interesados';
import { Aviso } from '../Aviso';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

export const metadata = { title: 'Interesados' };

const FILTROS: [FiltroInteresados, string][] = [
  ['todos', 'Todos'],
  ['nunca', 'No han venido nunca'],
  ['ya', 'Ya han venido'],
];
const ESTADOS: [EstadoInteresados, string][] = [
  ['confirmado', 'Confirmados'],
  ['pendiente', 'Sin confirmar'],
  ['baja', 'De baja'],
];

const fecha = (d: Date | null) => (d ? d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default async function Interesados({ searchParams }: PageProps<'/panel/interesados'>) {
  const sp = await searchParams;
  const eventos = (await eventosPanel()).filter((e) => e.estado !== 'archivado');
  const evento = eventos.find((e) => e.id === Number(sp.evento)) ?? eventos[0];
  const filtro = (FILTROS.find(([f]) => f === sp.filtro)?.[0] ?? 'todos') as FiltroInteresados;
  const estado = (ESTADOS.find(([e]) => e === sp.estado)?.[0] ?? 'confirmado') as EstadoInteresados;

  if (!evento) {
    return (
      <>
        <h1>Interesados</h1>
        <p className={p.intro}>Todavía no hay eventos.</p>
      </>
    );
  }
  const [lista, n] = await Promise.all([interesados(evento.id, filtro, estado), recuentos(evento.id)]);
  const enlace = (cambios: Record<string, string>) => {
    const q = new URLSearchParams({ evento: String(evento.id), filtro, estado, ...cambios });
    return `/panel/interesados?${q}`;
  };

  return (
    <>
      <Aviso searchParams={searchParams} />
      <h1>Interesados</h1>
      <p className={p.intro}>
        Las personas que han pedido «Avísame» en cada evento. Solo cuentan las que han confirmado su correo. «No han venido nunca» y «Ya han venido» miran la asistencia a las fechas de este evento. El botón «Avisar de
        una fecha nueva» llega con la herramienta de correo (fase 3); mientras, exporta la lista.
      </p>
      <nav className={p.pestanas} aria-label="Eventos">
        {eventos.map((e) => (
          <Link key={e.id} href={`/panel/interesados?evento=${e.id}`} aria-current={e.id === evento.id ? 'true' : undefined}>
            {e.nombre.es}
          </Link>
        ))}
      </nav>
      <nav className={p.pestanas} aria-label="Estado">
        {ESTADOS.map(([e, t]) => (
          <Link key={e} href={enlace({ estado: e })} aria-current={e === estado ? 'true' : undefined}>
            {t} ({n[e]})
          </Link>
        ))}
      </nav>
      <nav className={p.pestanas} aria-label="Filtro">
        {FILTROS.map(([f, t]) => (
          <Link key={f} href={enlace({ filtro: f })} aria-current={f === filtro ? 'true' : undefined}>
            {t}
          </Link>
        ))}
      </nav>
      <div className={p.acciones} style={{ marginBottom: 16 }}>
        <a href={`/panel/interesados/exportar?evento=${evento.id}&filtro=${filtro}`} className={ui.botonSec} download>
          Exportar CSV (confirmados, filtro actual)
        </a>
        <span className={p.ayuda}>{lista.length} personas en esta vista.</span>
      </div>
      {lista.length === 0 ? (
        <p className={p.intro}>No hay nadie en esta vista.</p>
      ) : (
        <div className={p.tablaScroll}>
          <table className={p.tabla}>
            <thead>
              <tr>
                <th>Correo</th>
                <th>Idioma</th>
                <th>Se apuntó</th>
                <th>{estado === 'baja' ? 'Baja' : 'Confirmó'}</th>
                <th>Ha venido</th>
                <th>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((x) => (
                <tr key={x.id}>
                  <td>{x.correo}</td>
                  <td>{x.idioma.toUpperCase()}</td>
                  <td>{fecha(x.creado)}</td>
                  <td>{fecha(estado === 'baja' ? x.baja : x.confirmado)}</td>
                  <td>{x.haVenido ? 'Sí' : 'No'}</td>
                  <td>
                    <div className={p.acciones}>
                      {x.estado !== 'baja' && (
                        <form action={bajaManual}>
                          <input type="hidden" name="id" value={x.id} />
                          <button className={p.botonPeq}>Dar de baja</button>
                        </form>
                      )}
                      <form action={borrarInteresado}>
                        <input type="hidden" name="id" value={x.id} />
                        <button className={`${p.botonPeq} ${p.botonPeligro}`} title="Borra del todo sus datos (si lo pide)">
                          Borrar datos
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
