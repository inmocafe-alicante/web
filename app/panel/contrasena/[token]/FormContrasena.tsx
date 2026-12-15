'use client';

import { useActionState } from 'react';
import { fijarContrasena, type EstadoForm } from '../../acciones/acceso';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

export function FormContrasena({ token, minimo }: { token: string; minimo: number }) {
  const [estado, accion, enviando] = useActionState<EstadoForm, FormData>(fijarContrasena, {});
  return (
    <form action={accion} className={p.form}>
      <input type="hidden" name="token" value={token} />
      <div className={p.campo}>
        <label htmlFor="contrasena">Contraseña nueva</label>
        <input id="contrasena" name="contrasena" type="password" autoComplete="new-password" minLength={minimo} required />
      </div>
      <div className={p.campo}>
        <label htmlFor="repetir">Repítela</label>
        <input id="repetir" name="repetir" type="password" autoComplete="new-password" minLength={minimo} required />
      </div>
      {estado.error && (
        <p className={p.fallo} role="alert">
          {estado.error}
        </p>
      )}
      <div>
        <button type="submit" className={ui.boton} disabled={enviando}>
          Guardar contraseña
        </button>
      </div>
    </form>
  );
}
