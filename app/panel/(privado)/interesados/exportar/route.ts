import { eq } from 'drizzle-orm';
import { NextResponse, type NextRequest } from 'next/server';
import { db, esquema } from '@/lib/db';
import { usuarioActual } from '@/lib/panel/auth';
import { interesados, type FiltroInteresados } from '@/lib/panel/interesados';
import { registrar } from '@/lib/panel/registro';

/** CSV de los interesados CONFIRMADOS de un evento (con su consentimiento). */
export async function GET(req: NextRequest) {
  const u = await usuarioActual();
  if (!u) return NextResponse.redirect(new URL('/panel/entrar', req.url));
  const eventoId = Number(req.nextUrl.searchParams.get('evento'));
  const filtro = (['todos', 'nunca', 'ya'].includes(req.nextUrl.searchParams.get('filtro') ?? '')
    ? req.nextUrl.searchParams.get('filtro')
    : 'todos') as FiltroInteresados;
  const [evento] = await db().select().from(esquema.eventos).where(eq(esquema.eventos.id, eventoId));
  if (!evento) return new NextResponse('Evento desconocido', { status: 404 });

  const filas = await interesados(eventoId, filtro, 'confirmado');
  const celda = (v: unknown) => {
    const t = v instanceof Date ? v.toISOString() : String(v ?? '');
    // Evita que una hoja de cálculo interprete fórmulas.
    const seguro = /^[=+\-@]/.test(t) ? `'${t}` : t;
    return `"${seguro.replaceAll('"', '""')}"`;
  };
  const cabecera = ['correo', 'idioma', 'se_apunto', 'confirmo', 'ha_venido', 'version_consentimiento'];
  const lineas = filas.map((f) =>
    [f.correo, f.idioma, f.creado, f.confirmado, f.haVenido ? 'si' : 'no', f.consentimientoVersion].map(celda).join(','),
  );
  const csv = '﻿' + [cabecera.join(','), ...lineas].join('\r\n');
  await registrar(u.id, 'Exportación CSV de interesados', `${evento.nombre.es} · ${filtro} · ${filas.length} filas`);
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="interesados-${evento.slug}-${filtro}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
