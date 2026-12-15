import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, eq, sql } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';
import { aEvento, aSesion } from '@/lib/convertir';
import { fechaLarga } from '@/lib/formato';
import { valoresEvento, valoresSesion } from '@/lib/panel/valores-evento';
import { estadoSesion } from '../../../acciones/eventos';
import { Aviso } from '../../Aviso';
import { FormEvento } from '../FormEvento';
import { FormSesion } from '../FormSesion';
import p from '../../../panel.module.css';

export const metadata = { title: 'Evento' };

export default async function EventoPanel({ params, searchParams }: PageProps<'/panel/eventos/[id]'>) {
  const id = Number((await params).id);
  const [fila] = Number.isInteger(id) ? await db().select().from(esquema.eventos).where(eq(esquema.eventos.id, id)) : [];
  if (!fila) notFound();
  const evento = aEvento(fila);
  const filas = await db()
    .select({
      s: esquema.sesiones,
      inscritos: sql<number>`(select count(*)::int from ${esquema.inscripciones} i where i.sesion_id = ${esquema.sesiones.id} and i.estado = 'confirmada')`,
    })
    .from(esquema.sesiones)
    .where(eq(esquema.sesiones.eventoId, id))
    .orderBy(asc(esquema.sesiones.fecha), asc(esquema.sesiones.horaInicio));
  const sesiones = filas.map((f) => aSesion(f.s, f.inscritos));
  const hoy = new Date().toISOString().slice(0, 10);
  const proximas = sesiones.filter((s) => s.fecha >= hoy);
  const pasadas = sesiones.filter((s) => s.fecha < hoy).reverse();

  return (
    <>
      <p>
        <Link href="/panel/eventos">← Eventos y fechas</Link>
      </p>
      <Aviso searchParams={searchParams} />
      <h1>{evento.nombre.es}</h1>
      <p className={p.intro}>
        {evento.estado === 'activo' ? (
          <a href={`/es/eventos/${evento.slug}`} target="_blank" rel="noopener">
            Ver en la web ↗
          </a>
        ) : (
          'No se ve en la web (está ' + (evento.estado === 'oculto' ? 'oculto' : 'archivado') + ').'
        )}{' '}
        · <Link href={`/panel/interesados?evento=${evento.id}`}>Interesados</Link>
      </p>

      <h2 id="fechas">Fechas</h2>
      {proximas.length === 0 ? (
        <p className={p.intro}>No hay fechas próximas. Mientras no haya, la web dice «Fecha por anunciar».</p>
      ) : (
        <TablaSesiones sesiones={proximas} eventoId={evento.id} />
      )}
      <details className={p.tarjeta} style={{ marginTop: 16 }} open={proximas.length === 0}>
        <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 32 }}>Añadir una fecha</summary>
        <div style={{ marginTop: 16 }}>
          <FormSesion eventoId={evento.id} inicial={valoresSesion(null, evento)} />
        </div>
      </details>
      {pasadas.length > 0 && (
        <details style={{ marginTop: 16 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 32 }}>Fechas pasadas ({pasadas.length})</summary>
          <TablaSesiones sesiones={pasadas} eventoId={evento.id} pasadas />
        </details>
      )}

      <h2>Datos del evento</h2>
      <FormEvento id={evento.id} slug={evento.slug} inicial={valoresEvento(evento)} />
    </>
  );
}

function TablaSesiones({ sesiones, eventoId, pasadas }: { sesiones: ReturnType<typeof aSesion>[]; eventoId: number; pasadas?: boolean }) {
  const estados = { abierta: 'Abierta', cerrada: 'Completo', cancelada: 'Cancelada' };
  return (
    <div className={p.tablaScroll}>
      <table className={p.tabla}>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Apuntados / plazas web</th>
            <th>Aforo</th>
            <th>Estado</th>
            <th>
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {sesiones.map((s) => (
            <tr key={s.id}>
              <td>{fechaLarga(s.fecha, 'es')}</td>
              <td>
                {s.horaInicio}
                {s.horaFin ? `–${s.horaFin}` : ''}
              </td>
              <td>
                {s.ocupadas} / {s.plazasWeb}
              </td>
              <td>{s.aforo}</td>
              <td>
                <span className={p.etiquetaEstado}>{estados[s.estado]}</span>
                {s.notas && <p className={p.ayuda}>{s.notas}</p>}
              </td>
              <td>
                <div className={p.acciones}>
                  <Link href={`/panel/eventos/${eventoId}/fechas/${s.id}`} className={p.botonPeq}>
                    Editar
                  </Link>
                  {!pasadas && s.estado === 'abierta' && (
                    <form action={estadoSesion}>
                      <input type="hidden" name="sesionId" value={s.id} />
                      <input type="hidden" name="estado" value="cerrada" />
                      <button className={p.botonPeq}>Marcar como completo</button>
                    </form>
                  )}
                  {!pasadas && s.estado === 'cerrada' && (
                    <form action={estadoSesion}>
                      <input type="hidden" name="sesionId" value={s.id} />
                      <input type="hidden" name="estado" value="abierta" />
                      <button className={p.botonPeq}>Volver a abrir</button>
                    </form>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
