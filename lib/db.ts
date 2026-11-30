import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as esquema from '@/db/esquema';

/**
 * Conexión a Postgres (Neon). La dirección está en la variable de entorno
 * DATABASE_URL, que pone la integración de Neon en Vercel.
 */
const global = globalThis as unknown as { __inmocafePool?: Pool };

function pool(): Pool {
  if (!global.__inmocafePool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('Falta la variable de entorno DATABASE_URL (base de datos).');
    global.__inmocafePool = new Pool({ connectionString: url, max: 5 });
  }
  return global.__inmocafePool;
}

let instancia: NodePgDatabase<typeof esquema> | null = null;

export function db(): NodePgDatabase<typeof esquema> {
  instancia ??= drizzle(pool(), { schema: esquema });
  return instancia;
}

export { esquema };
