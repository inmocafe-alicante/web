import { eq } from 'drizzle-orm';
import { NextResponse, type NextRequest } from 'next/server';
import { db, esquema } from '@/lib/db';

/**
 * Baja de un clic (§6.3): el enlace de cada correo de la lista lleva aquí y la
 * baja se cumple al momento. Acepta también POST (cabecera List-Unsubscribe-Post).
 */
async function darDeBaja(token: string) {
  const [fila] = await db()
    .update(esquema.suscriptores)
    .set({ estado: 'baja', baja: new Date(), tokenConfirmacion: null })
    .where(eq(esquema.suscriptores.tokenBaja, token))
    .returning({ idioma: esquema.suscriptores.idioma });
  return fila;
}

export async function GET(req: NextRequest, { params }: RouteContext<'/baja/[token]'>) {
  const { token } = await params;
  const fila = await darDeBaja(token);
  const idioma = fila?.idioma ?? 'es';
  return NextResponse.redirect(new URL(`/${idioma}/baja?${fila ? 'ok=1' : 'error=1'}`, req.url), 303);
}

export async function POST(_req: NextRequest, { params }: RouteContext<'/baja/[token]'>) {
  const { token } = await params;
  await darDeBaja(token);
  return new NextResponse(null, { status: 200 });
}
