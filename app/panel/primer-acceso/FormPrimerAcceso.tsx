'use client';

import { useActionState } from 'react';
import { primerAcceso, type EstadoForm } from '../acciones/acceso';
import p from '../panel.module.css';
import ui from '@/components/ui.module.css';

export function FormPrimerAcceso({ minimo }: { minimo: number }) {
  const [estado, accion, enviando] = useActionState<EstadoForm, FormData>(primerAcceso, {});
  return (
    <form action={accion} className={p.form}>
      <div className={p.campo}>
        <label htmlFor="codigo">Código de primer acceso</label>
        <input id="codigo" name="codigo" type="password" autoComplete="off" required />
      </div>
      <div className={p.campo}>
        <label htmlFor="nombre">Tu nombre</label>
        <input id="nombre" name="nombre" autoComplete="name" required />
      </div>
      <div className={p.campo}>
        <label htmlFor="contrasena">Contraseña</label>
        <input id="contrasena" name="contrasena" type="password" autoComplete="new-password" minLength={minimo} required />
        <span className={p.ayuda}>Al menos {minimo} caracteres. Puede ser una frase de tres o cuatro palabras.</span>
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
          {enviando ? 'Creando…' : 'Crear la cuenta y entrar'}
        </button>
      </div>
    </form>
  );
}
