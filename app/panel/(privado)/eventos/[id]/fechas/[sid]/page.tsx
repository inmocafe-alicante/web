import Link from 'next/link';
import { notFound } from 'next/navigation';
import { and, eq, sql } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';
import { aEvento, aSesion } from '@/lib/convertir';
import { fechaLarga } from '@/lib/formato';
import { valoresSesion } from '@/lib/panel/valores-evento';
import { estadoSesion } from '../../../../../acciones/eventos';
import { FormSesion } from '../../../FormSesion';
import p from '../../../../../panel.module.css';

export const metadata = { title: 'Fecha' };

export default async function FechaPanel({ params }: PageProps<'/panel/eventos/[id]/fechas/[sid]'>) {
  const { id, sid } = await params;
  const [f] = await db()
    .select({
      s: esquema.sesiones,
      e: esquema.eventos,
      inscritos: sql<number>`(select count(*)::int from ${esquema.inscripciones} i where i.sesion_id = ${esquema.sesiones.id} and i.estado = 'confirmada')`,
    })
    .from(esquema.sesiones)
    .innerJoin(esquema.eventos, eq(esquema.eventos.id, esquema.sesiones.eventoId))
    .where(and(eq(esquema.sesiones.id, Number(sid) || 0), eq(esquema.sesiones.eventoId, Number(id) || 0)));
  if (!f) notFound();
  const evento = aEvento(f.e);
  const sesion = aSesion(f.s, f.inscritos);

  return (
    <>
      <p>
        <Link href={`/panel/eventos/${evento.id}#fechas`}>← {evento.nombre.es}</Link>
      </p>
      <h1>{fechaLarga(sesion.fecha, 'es')}</h1>
      <p className={p.intro}>
        {evento.nombre.es} · {sesion.ocupadas} apuntados de {sesion.plazasWeb} plazas en la web.
      </p>
      <FormSesion eventoId={evento.id} sesionId={sesion.id} inicial={valoresSesion(sesion, evento)} />
      {sesion.estado !== 'cancelada' && (
        <section className={p.tarjeta} style={{ marginTop: 32 }}>
          <h2 style={{ marginTop: 0 }}>Cancelar esta fecha</h2>
          <p className={p.intro}>
            Deja de verse en la web.
            {sesion.ocupadas > 0 &&
              ` Hay ${sesion.ocupadas} personas apuntadas: el aviso por correo de la cancelación llega con la inscripción (fase 3); mientras, avísales tú.`}
          </p>
          <form action={estadoSesion}>
            <input type="hidden" name="sesionId" value={sesion.id} />
            <input type="hidden" name="estado" value="cancelada" />
            <button className={`${p.botonPeq} ${p.botonPeligro}`}>Cancelar la fecha</button>
          </form>
        </section>
      )}
    </>
  );
}
