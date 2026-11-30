'use client';

import { useRef, useState } from 'react';
import p from '../../panel.module.css';

export type Valores = Record<string, string>;

interface Base {
  nombre: string;
  etiqueta: string;
  valores: Valores;
  ayuda?: string;
  requerido?: boolean;
}

export function CampoTexto({
  nombre,
  etiqueta,
  valores,
  ayuda,
  requerido,
  tipo = 'text',
  multilinea,
  ...resto
}: Base & { tipo?: string; multilinea?: boolean; min?: number; max?: number; step?: string; placeholder?: string }) {
  const id = `c-${nombre}`;
  return (
    <div className={p.campo}>
      <label htmlFor={id}>
        {etiqueta}
        {requerido ? ' *' : ''}
      </label>
      {multilinea ? (
        <textarea id={id} name={nombre} defaultValue={valores[nombre] ?? ''} required={requerido} {...resto} />
      ) : (
        <input id={id} name={nombre} type={tipo} defaultValue={valores[nombre] ?? ''} required={requerido} {...resto} />
      )}
      {ayuda && <span className={p.ayuda}>{ayuda}</span>}
    </div>
  );
}

/** Texto en español e inglés: campos «nombre_es» y «nombre_en». */
export function CampoBilingue({ nombre, etiqueta, valores, ayuda, requerido, multilinea }: Base & { multilinea?: boolean }) {
  return (
    <fieldset className={p.grupo}>
      <legend>
        {etiqueta}
        {requerido ? ' *' : ''}
      </legend>
      <div className={p.fila2}>
        <CampoTexto nombre={`${nombre}_es`} etiqueta="Español" valores={valores} multilinea={multilinea} requerido={requerido} />
        <CampoTexto nombre={`${nombre}_en`} etiqueta="Inglés" valores={valores} multilinea={multilinea} requerido={requerido} />
      </div>
      {ayuda && <span className={p.ayuda}>{ayuda}</span>}
    </fieldset>
  );
}

/**
 * Foto: elegir archivo (se reduce en el navegador antes de subirla, para que
 * las fotos del móvil quepan), marcar el punto de interés pulsando sobre ella
 * y quitarla. Campos: «nombre_archivo», «nombre_foco», «nombre_quitar».
 */
export function CampoFoto({ nombre, etiqueta, valores, ayuda }: Base) {
  const [vista, setVista] = useState<string | null>(valores[`${nombre}_src`] || null);
  const [foco, setFoco] = useState(valores[`${nombre}_foco`] || '50% 50%');
  const [quitar, setQuitar] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const entrada = useRef<HTMLInputElement>(null);

  async function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setAviso('Preparando la foto…');
    try {
      const reducida = await reducir(archivo);
      const dt = new DataTransfer();
      dt.items.add(reducida);
      if (entrada.current) entrada.current.files = dt.files;
      setVista(URL.createObjectURL(reducida));
      setFoco('50% 50%');
      setQuitar(false);
      setAviso(null);
    } catch {
      setAviso('No se ha podido leer la foto. Prueba con un JPG o PNG.');
    }
  }

  function alPulsar(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 100);
    const y = Math.round(((e.clientY - r.top) / r.height) * 100);
    setFoco(`${x}% ${y}%`);
  }

  return (
    <fieldset className={p.grupo}>
      <legend>{etiqueta}</legend>
      {vista && !quitar && (
        <div style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
          <button
            type="button"
            onClick={alPulsar}
            aria-label="Pulsa en la foto para marcar lo más importante"
            style={{ position: 'relative', display: 'block', width: '100%', padding: 0, border: 0, cursor: 'crosshair', background: 'none' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={vista} alt="" style={{ width: '100%', borderRadius: 10 }} />
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: foco.split(' ')[0],
                top: foco.split(' ')[1],
                width: 22,
                height: 22,
                marginLeft: -11,
                marginTop: -11,
                borderRadius: 999,
                border: '3px solid #FAF7F2',
                boxShadow: '0 0 0 2px #120C09',
              }}
            />
          </button>
          <span className={p.ayuda}>
            Pulsa sobre la foto para marcar lo más importante: si hay que recortarla, se conserva esa zona ({foco}).
          </span>
        </div>
      )}
      <input type="hidden" name={`${nombre}_foco`} value={foco} />
      <div className={p.campo}>
        <label htmlFor={`c-${nombre}`}>{vista ? 'Cambiar la foto' : 'Subir una foto'}</label>
        <input ref={entrada} id={`c-${nombre}`} name={`${nombre}_archivo`} type="file" accept="image/*" onChange={alElegir} />
        {aviso && <span className={p.ayuda}>{aviso}</span>}
        {ayuda && <span className={p.ayuda}>{ayuda}</span>}
      </div>
      {valores[`${nombre}_src`] && (
        <label className={p.casilla}>
          <input type="checkbox" name={`${nombre}_quitar`} checked={quitar} onChange={(e) => setQuitar(e.target.checked)} />
          Quitar la foto (deja de verse en la web)
        </label>
      )}
    </fieldset>
  );
}

/** Reduce la foto a 2400 px como mucho y la pasa a JPEG (sin metadatos de ubicación). */
async function reducir(archivo: File): Promise<File> {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, 2400 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext('2d')!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  const blob = await new Promise<Blob>((ok, mal) => lienzo.toBlob((b) => (b ? ok(b) : mal()), 'image/jpeg', 0.88));
  return new File([blob], archivo.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export function MensajeError({ texto }: { texto?: string }) {
  if (!texto) return null;
  return (
    <p className={p.fallo} role="alert">
      {texto}
    </p>
  );
}
