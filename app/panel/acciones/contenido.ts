'use server';

import { eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { PAGINAS_CONTENIDO, type ValorContenido } from '@/content/bloques';
import { db, esquema } from '@/lib/db';
import { ETIQUETA_WEB } from '@/lib/datos';
import { requerirUsuario } from '@/lib/panel/auth';
import { subirCarta } from '@/lib/panel/almacen';
import { registrar } from '@/lib/panel/registro';
import { bilingue, ErrorFormulario, foto, valoresDe } from '@/lib/panel/formularios';
import { contenidosPanel } from '@/lib/panel/datos';
import type { EstadoFormPanel } from './eventos';

export async function guardarContenido(_p: EstadoFormPanel, form: FormData): Promise<EstadoFormPanel> {
  const u = await requerirUsuario();
  const pagina = PAGINAS_CONTENIDO.find((x) => x.id === form.get('pagina'));
  if (!pagina) return { error: 'Página desconocida.' };
  try {
    const actuales = await contenidosPanel();
    const filas: { clave: string; valor: ValorContenido }[] = [];
    for (const b of pagina.bloques) {
      const campo = b.clave.replaceAll('.', '__');
      if (b.tipo === 'foto') {
        const actual = actuales[b.clave];
        filas.push({ clave: b.clave, valor: await foto(form, campo, actual && 'src' in actual ? actual : null, 'contenido') });
      } else {
        filas.push({ clave: b.clave, valor: bilingue(form, campo, b.etiqueta) });
      }
    }
    for (const f of filas) {
      await db()
        .insert(esquema.contenidos)
        .values({ ...f, actualizado: new Date(), actualizadoPor: u.id })
        .onConflictDoUpdate({ target: esquema.contenidos.clave, set: { valor: f.valor, actualizado: new Date(), actualizadoPor: u.id } });
    }

    // La carta va con El espacio.
    if (pagina.id === 'espacio') {
      const [fila] = await db().select().from(esquema.ajustes).where(eq(esquema.ajustes.id, 1));
      let carta = fila.datos.carta;
      if (form.get('carta_quitar') === 'on') carta = null;
      const archivo = form.get('carta_archivo');
      if (archivo instanceof File && archivo.size > 0) {
        try {
          carta = await subirCarta(archivo);
        } catch (e) {
          throw new ErrorFormulario(e instanceof Error ? e.message : 'No se ha podido subir la carta.');
        }
      }
      await db()
        .update(esquema.ajustes)
        .set({ datos: { ...fila.datos, carta }, actualizado: new Date() })
        .where(eq(esquema.ajustes.id, 1));
    }

    await registrar(u.id, 'Contenido editado', pagina.nombre);
    updateTag(ETIQUETA_WEB);
  } catch (e) {
    if (e instanceof ErrorFormulario) return { error: e.message, valores: valoresDe(form) };
    throw e;
  }
  redirect(`/panel/contenido/${pagina.id}?ok=guardado`);
}
