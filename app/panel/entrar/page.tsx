import Image from 'next/image';
import { redirect } from 'next/navigation';
import { usuarioActual } from '@/lib/panel/auth';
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
    </main>
  );
}
