'use client';

import { useActionState } from 'react';
import { entrar, type EstadoForm } from '../acciones/acceso';
import p from '../panel.module.css';
import ui from '@/components/ui.module.css';

export function FormEntrar() {
  const [estado, accion, enviando] = useActionState<EstadoForm, FormData>(entrar, {});
  return (
    <form action={accion} className={p.form}>
      <div className={p.campo}>
        <label htmlFor="correo">Correo</label>
        <input id="correo" name="correo" type="email" autoComplete="username" required />
      </div>
      <div className={p.campo}>
        <label htmlFor="contrasena">Contraseña</label>
        <input id="contrasena" name="contrasena" type="password" autoComplete="current-password" required />
      </div>
      {estado.error && (
        <p className={p.fallo} role="alert">
          {estado.error}
        </p>
      )}
      <div>
        <button type="submit" className={ui.boton} disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </div>
    </form>
  );
}
