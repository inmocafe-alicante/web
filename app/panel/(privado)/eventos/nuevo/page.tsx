import Link from 'next/link';
import { valoresEvento } from '@/lib/panel/valores-evento';
import { FormEvento } from '../FormEvento';
import p from '../../../panel.module.css';

export const metadata = { title: 'Nuevo tipo de evento' };

export default function Nuevo() {
  return (
    <>
      <p>
        <Link href="/panel/eventos">← Eventos y fechas</Link>
      </p>
      <h1>Nuevo tipo de evento</h1>
      <p className={p.intro}>
        Al crearlo, tiene ya su página en la web (si está activo), su lista de interesados y su listado de inscritos. Los
        campos que dejes vacíos no se ven en la web.
      </p>
      <FormEvento inicial={{ ...valoresEvento(null), orden: '10' }} />
    </>
  );
}
