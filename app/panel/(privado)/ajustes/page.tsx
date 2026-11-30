import Link from 'next/link';
import { diasSemana, fechaLarga } from '@/lib/formato';
import { ajustesPanel } from '@/lib/panel/datos';
import { quitarCierre } from '../../acciones/ajustes';
import { Aviso } from '../Aviso';
import { FormAjustes, FormCierre } from './Formularios';
import p from '../../panel.module.css';

export const metadata = { title: 'Ajustes' };

export default async function Ajustes({ searchParams }: PageProps<'/panel/ajustes'>) {
  const a = await ajustesPanel();
  const inicial: Record<string, string> = {
    calle: a.direccion.calle ?? '',
    codigoPostal: a.direccion.codigoPostal ?? '',
    ciudad: a.direccion.ciudad ?? '',
    enlaceMapa: a.enlaceMapa ?? '',
    mapaIncrustado: a.mapaIncrustado ?? '',
    telefono: a.contacto.telefono ?? '',
    whatsapp: a.contacto.whatsapp ?? '',
    correo: a.contacto.correo ?? '',
    instagram: a.contacto.instagram ?? '',
    tiktok: a.contacto.tiktok ?? '',
    categorias: a.tablon.categorias.map((c) => `${c.es} | ${c.en}`).join('\n'),
    duracionDias: a.tablon.duracionDias?.toString() ?? '',
  };
  for (const dia of diasSemana) {
    (a.horario[dia] ?? []).forEach((t, i) => {
      inicial[`${dia}_abre${i + 1}`] = t.abre;
      inicial[`${dia}_cierra${i + 1}`] = t.cierra;
    });
  }
  const hoy = new Date().toISOString().slice(0, 10);
  const cierres = a.cierresEspeciales.filter((c) => c.fecha >= hoy);

  return (
    <>
      <Aviso searchParams={searchParams} />
      <h1>Ajustes</h1>
      <p className={p.intro}>
        Horario, cierres, dirección y contacto: salen en la portada, en «Dónde estamos» y en el pie. Los textos de los correos
        automáticos están en <Link href="/panel/ajustes/correos">Correos automáticos</Link>.
      </p>
      <FormAjustes inicial={inicial} />

      <h2 id="cierres">Cierres especiales y festivos</h2>
      <p className={p.intro}>Salen en «Dónde estamos» desde 60 días antes.</p>
      {cierres.length > 0 && (
        <ul className={p.lista} style={{ marginBottom: 16 }}>
          {cierres.map((c) => (
            <li key={c.fecha} className={p.tarjeta}>
              <div className={p.acciones} style={{ justifyContent: 'space-between' }}>
                <span>
                  <strong>{fechaLarga(c.fecha, 'es')}</strong>
                  {c.motivo ? ` · ${c.motivo.es}` : ''}
                </span>
                <form action={quitarCierre}>
                  <input type="hidden" name="fecha" value={c.fecha} />
                  <button className={p.botonPeq}>Quitar</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className={p.tarjeta}>
        <FormCierre />
      </div>
    </>
  );
}
