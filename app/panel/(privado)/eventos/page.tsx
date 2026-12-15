import Link from 'next/link';
import { and, eq, gte, ne, sql } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';
import { eventosPanel } from '@/lib/panel/datos';
import { Aviso } from '../Aviso';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

export const metadata = { title: 'Eventos y fechas' };

const NOMBRES = { activo: 'Activo', oculto: 'Oculto', archivado: 'Archivado' };

export default async function Eventos({ searchParams }: PageProps<'/panel/eventos'>) {
  const archivo = (await searchParams).ver === 'archivados';
  const eventos = (await eventosPanel()).filter((e) => (archivo ? e.estado === 'archivado' : e.estado !== 'archivado'));
  const hoy = new Date().toISOString().slice(0, 10);
  const proximas = await db()
    .select({ eventoId: esquema.sesiones.eventoId, n: sql<number>`count(*)::int` })
    .from(esquema.sesiones)
    .where(and(gte(esquema.sesiones.fecha, hoy), ne(esquema.sesiones.estado, 'cancelada')))
    .groupBy(esquema.sesiones.eventoId);
  const interesados = await db()
    .select({ eventoId: esquema.suscriptores.eventoId, n: sql<number>`count(*)::int` })
    .from(esquema.suscriptores)
    .where(eq(esquema.suscriptores.estado, 'confirmado'))
    .groupBy(esquema.suscriptores.eventoId);
  const n = (lista: { eventoId: number; n: number }[], id: number) => lista.find((x) => x.eventoId === id)?.n ?? 0;

  return (
    <>
      <Aviso searchParams={searchParams} />
      <h1>Eventos y fechas</h1>
      <p className={p.intro}>
        Cada tipo de evento tiene su página en la web, su lista de interesados y sus fechas. Para añadir un día, entra en el
        evento.
      </p>
      <div className={p.acciones} style={{ marginBottom: 20 }}>
        <Link href="/panel/eventos/nuevo" className={ui.boton}>
          Nuevo tipo de evento
        </Link>
        <Link href={archivo ? '/panel/eventos' : '/panel/eventos?ver=archivados'} className={p.botonPeq}>
          {archivo ? 'Ver los actuales' : 'Ver los archivados'}
        </Link>
      </div>
      {eventos.length === 0 ? (
        <p className={p.intro}>{archivo ? 'No hay eventos archivados.' : 'Todavía no hay eventos.'}</p>
      ) : (
        <ul className={p.lista}>
          {eventos.map((e) => (
            <li key={e.id} className={p.tarjeta}>
              <p>
                <Link href={`/panel/eventos/${e.id}`}>
                  <strong>{e.nombre.es}</strong>
                </Link>{' '}
                <span className={p.etiquetaEstado}>{NOMBRES[e.estado]}</span>
              </p>
              <p className={p.ayuda} style={{ marginTop: 6 }}>
                /eventos/{e.slug} · orden {e.orden} · {n(proximas, e.id)} fechas próximas · {n(interesados, e.id)} interesados
                confirmados
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
