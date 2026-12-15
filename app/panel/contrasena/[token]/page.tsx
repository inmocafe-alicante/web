import Image from 'next/image';
import { FormContrasena } from './FormContrasena';
import { LONGITUD_MINIMA } from '@/lib/panel/auth';
import p from '../../panel.module.css';

export const metadata = { title: 'Crear contraseña' };

export default async function Contrasena({ params }: PageProps<'/panel/contrasena/[token]'>) {
  const { token } = await params;
  return (
    <main className={p.entrar}>
      <Image src="/marca/logo-crema.png" alt="InmoCafé" width={150} height={114} preload />
      <h1>Crea tu contraseña</h1>
      <p className={p.intro}>
        Al menos {LONGITUD_MINIMA} caracteres. Puede ser una frase que recuerdes, por ejemplo tres o cuatro palabras
        seguidas. No la compartas con nadie.
      </p>
      <FormContrasena token={token} minimo={LONGITUD_MINIMA} />
    </main>
  );
}
