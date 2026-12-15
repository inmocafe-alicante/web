'use client';

import { useActionState } from 'react';
import { apuntarAvisame, type EstadoAvisame } from '@/lib/acciones-avisame';
import ui from './ui.module.css';

interface Props {
  id: string;
  eventoId: number;
  idioma: string;
  textos: { correo: string; quieroAvisos: string; enviar: string; enviando: string; trampa: string };
  privacidad: React.ReactNode;
}

export function FormularioAvisame({ id, eventoId, idioma, textos, privacidad }: Props) {
  const [estado, accion, enviando] = useActionState<EstadoAvisame, FormData>(apuntarAvisame, { estado: 'inicial' });

  if (estado.estado === 'ok') {
    return (
      <p className={ui.aviso} role="status" style={{ fontSize: 16 }}>
        {estado.mensaje}
      </p>
    );
  }

  return (
    <form action={accion} className={ui.formulario} noValidate={false}>
      <input type="hidden" name="evento" value={eventoId} />
      <input type="hidden" name="idioma" value={idioma} />
      {/* Campo trampa contra robots: oculto para las personas. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor={`${id}-web`}>{textos.trampa}</label>
        <input id={`${id}-web`} name="sitio_web" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className={ui.campo}>
        <label htmlFor={`${id}-correo`}>{textos.correo}</label>
        <input id={`${id}-correo`} name="correo" type="email" autoComplete="email" required maxLength={254} />
      </div>
      <label className={ui.casilla}>
        <input type="checkbox" name="avisos" required />
        <span>{textos.quieroAvisos}</span>
      </label>
      <label className={ui.casilla}>
        <input type="checkbox" name="privacidad" required />
        <span>{privacidad}</span>
      </label>
      {estado.estado === 'error' && (
        <p className={ui.error} role="alert">
          {estado.mensaje}
        </p>
      )}
      <div>
        <button type="submit" className={ui.boton} disabled={enviando}>
          {enviando ? textos.enviando : textos.enviar}
        </button>
      </div>
    </form>
  );
}
