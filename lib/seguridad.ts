import { createHash, randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { sql } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';

/** Valor aleatorio para enlaces de un solo uso (32 bytes, base64url). */
export const tokenAleatorio = () => randomBytes(32).toString('base64url');

/** Huella SHA-256: en la base de datos se guarda la huella, no el enlace. */
export const huella = (valor: string) => createHash('sha256').update(valor).digest('hex');

/** IP del visitante, abreviada (§6.2): 203.0.113.45 → 203.0.113.0. */
export async function ipAbreviada(): Promise<string> {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? h.get('x-real-ip') ?? '').split(',')[0].trim();
  if (!ip) return 'desconocida';
  if (ip.includes(':')) return ip.split(':').slice(0, 3).join(':') + '::';
  const partes = ip.split('.');
  return partes.length === 4 ? `${partes[0]}.${partes[1]}.${partes[2]}.0` : 'desconocida';
}

/** Dirección base de la petición actual (sirve en local, en Preview y en producción). */
export async function urlBasePeticion(): Promise<string> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

/**
 * Límite de envíos: como mucho `maximo` intentos por `clave` cada `segundos`.
 * Devuelve true si se permite.
 */
export async function limitar(clave: string, maximo: number, segundos: number): Promise<boolean> {
  const [fila] = await db()
    .insert(esquema.limites)
    .values({ clave, ventana: new Date(), cuenta: 1 })
    .onConflictDoUpdate({
      target: esquema.limites.clave,
      set: {
        cuenta: sql`case when ${esquema.limites.ventana} < now() - make_interval(secs => ${segundos}) then 1 else ${esquema.limites.cuenta} + 1 end`,
        ventana: sql`case when ${esquema.limites.ventana} < now() - make_interval(secs => ${segundos}) then now() else ${esquema.limites.ventana} end`,
      },
    })
    .returning({ cuenta: esquema.limites.cuenta });
  return (fila?.cuenta ?? 1) <= maximo;
}
