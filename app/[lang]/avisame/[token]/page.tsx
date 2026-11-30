import { and, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import type { Idioma } from '@/content/tipos';
import { db, esquema } from '@/lib/db';
import { confirmarAvisame } from '@/lib/acciones-avisame';
import { diccionario, ruta } from '@/lib/i18n';
import { huella } from '@/lib/seguridad';
import { metadatos } from '@/lib/sitio';
import ui from '@/components/ui.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/[lang]/avisame/[token]'>) {
  const idioma = (await params).lang as Idioma;
  return metadatos(idioma, '/', diccionario(idioma).confirmar.titulo);
}

/**
 * Página del enlace de confirmación. Confirma con un botón (no al abrir el
 * enlace) para que los antivirus del correo, que abren los enlaces solos, no
 * confirmen por la persona.
 */
export default async function Confirmar({ params, searchParams }: PageProps<'/[lang]/avisame/[token]'>) {
  const { lang, token } = await params;
  const idioma = lang as Idioma;
  const d = diccionario(idioma).confirmar;
  const hecho = (await searchParams).hecho === '1';

  if (hecho) {
    return (
      <Mensaje titulo={d.hecho} texto={d.hechoTexto} />
    );
  }

  const [fila] = await db()
    .select({ evento: esquema.eventos.nombre })
    .from(esquema.suscriptores)
    .innerJoin(esquema.eventos, eq(esquema.eventos.id, esquema.suscriptores.eventoId))
    .where(and(eq(esquema.suscriptores.tokenConfirmacion, huella(token)), eq(esquema.suscriptores.estado, 'pendiente')));

  if (!fila) return <Mensaje titulo={d.invalido} texto={d.invalidoTexto} />;

  async function confirmar() {
    'use server';
    const ok = await confirmarAvisame(token);
    redirect(ok ? `${ruta(`/avisame/${token}`, idioma)}?hecho=1` : ruta(`/avisame/${token}`, idioma));
  }

  return (
    <div className={`${ui.contenedor} ${ui.cabeceraPagina} ${ui.pila}`} style={{ paddingBottom: 64 }}>
      <h1>{d.titulo}</h1>
      <p className={ui.texto}>{d.texto(fila.evento[idioma])}</p>
      <form action={confirmar}>
        <button type="submit" className={ui.boton}>
          {d.boton}
        </button>
      </form>
    </div>
  );
}

function Mensaje({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className={`${ui.contenedor} ${ui.cabeceraPagina} ${ui.pila}`} style={{ paddingBottom: 64 }}>
      <h1>{titulo}</h1>
      <p className={ui.texto}>{texto}</p>
    </div>
  );
}
