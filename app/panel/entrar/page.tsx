import Image from 'next/image';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { usuarioActual } from '@/lib/panel/auth';
import { primerAccesoAbierto } from '@/lib/panel/primer-acceso';
import { FormEntrar } from './FormEntrar';
import p from '../panel.module.css';

export const metadata = { title: 'Entrar' };

export default async function Entrar({ searchParams }: PageProps<'/panel/entrar'>) {
  if (await usuarioActual()) redirect('/panel');
  const ok = (await searchParams).ok === 'contrasena';
  return (
    <main className={p.entrar}>
      <Image src="/marca/logo-crema.png" alt="InmoCafé" width={150} height={114} preload />
      <h1>Panel de InmoCafé</h1>
      {ok && <p className={p.ok}>Contraseña guardada. Ya puedes entrar.</p>}
      <FormEntrar />
      {(await primerAccesoAbierto()) && (
        <p className={p.intro} style={{ marginTop: 24 }}>
          ¿Todavía no hay ninguna cuenta? <Link href="/panel/primer-acceso">Primer acceso</Link>
        </p>
      )}
    </main>
  );
}
