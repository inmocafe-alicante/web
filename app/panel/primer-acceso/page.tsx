import Image from 'next/image';
import { notFound } from 'next/navigation';
import { CORREO_PRIMER_ADMIN, primerAccesoAbierto } from '@/lib/panel/primer-acceso';
import { LONGITUD_MINIMA } from '@/lib/panel/auth';
import { FormPrimerAcceso } from './FormPrimerAcceso';
import p from '../panel.module.css';

export const metadata = { title: 'Primer acceso' };
export const dynamic = 'force-dynamic';

/** Crea el primer administrador. En cuanto existe un usuario, esta página no existe (404). */
export default async function PrimerAcceso() {
  if (!(await primerAccesoAbierto())) notFound();
  return (
    <main className={p.entrar}>
      <Image src="/marca/logo-crema.png" alt="InmoCafé" width={150} height={114} priority />
      <h1>Primer acceso al panel</h1>
      <p className={p.intro}>
        Crea la cuenta de administración de <strong>{CORREO_PRIMER_ADMIN}</strong>. Necesitas el código de primer acceso.
        Después, esta página deja de existir y el resto del equipo se da de alta desde el panel.
      </p>
      <FormPrimerAcceso minimo={LONGITUD_MINIMA} />
    </main>
  );
}
