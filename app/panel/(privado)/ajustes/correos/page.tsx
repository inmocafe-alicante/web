import Link from 'next/link';
import { db, esquema } from '@/lib/db';
import { bilingueAValores } from '@/lib/panel/formularios';
import { Aviso } from '../../Aviso';
import { FormPlantilla } from '../Formularios';
import p from '../../../panel.module.css';

export const metadata = { title: 'Correos automáticos' };

const NOMBRES: Record<string, [string, string]> = {
  avisame_confirmar: ['Confirmar «Avísame»', 'Se manda al apuntarse a la lista de un evento. Ya se usa.'],
  fecha_nueva: ['Aviso de fecha nueva', 'A los interesados, desde el panel (fase 3).'],
  inscripcion_confirmada: ['Confirmación de plaza', 'Al apuntarse a una fecha (fase 3).'],
  recordatorio: ['Recordatorio', 'El día antes del evento (fase 3).'],
  anuncio_aprobado: ['Anuncio aprobado', 'Al aprobar un anuncio del tablón (fase 4).'],
  anuncio_rechazado: ['Anuncio rechazado', 'Al rechazar un anuncio del tablón (fase 4).'],
};

export default async function Correos({ searchParams }: PageProps<'/panel/ajustes/correos'>) {
  const plantillas = await db().select().from(esquema.plantillasCorreo);
  const orden = Object.keys(NOMBRES);
  plantillas.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
  return (
    <>
      <p>
        <Link href="/panel/ajustes">← Ajustes</Link>
      </p>
      <Aviso searchParams={searchParams} />
      <h1>Correos automáticos</h1>
      <p className={p.intro}>
        Cada correo va en el idioma de la persona. Puedes usar estos huecos, que se rellenan solos: {'{nombre}'}, {'{evento}'},{' '}
        {'{fecha}'}, {'{hora}'}, {'{enlace}'} y {'{baja}'} (enlace para darse de baja). Los textos de partida son un borrador.
      </p>
      {plantillas.map((pl) => (
        <section key={pl.tipo} id={pl.tipo} className={p.tarjeta} style={{ marginBottom: 20 }}>
          <h2 style={{ marginTop: 0 }}>{NOMBRES[pl.tipo]?.[0] ?? pl.tipo}</h2>
          <p className={p.ayuda} style={{ marginBottom: 12 }}>
            {NOMBRES[pl.tipo]?.[1]}
          </p>
          <FormPlantilla tipo={pl.tipo} inicial={{ ...bilingueAValores('asunto', pl.asunto), ...bilingueAValores('texto', pl.texto) }} />
        </section>
      ))}
    </>
  );
}
