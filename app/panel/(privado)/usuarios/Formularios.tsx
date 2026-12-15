'use client';

import { useActionState } from 'react';
import { crearUsuario, nuevoEnlace, type EstadoUsuario } from '../../acciones/usuarios';
import { MensajeError } from '../componentes/Campos';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

function Enlace({ estado }: { estado: EstadoUsuario }) {
  if (!estado.enlace) return null;
  return (
    <div className={p.ok} role="status">
      <p>Enlace para {estado.para} (válido 72 horas, se usa una sola vez). Cópialo y pásaselo por un canal privado:</p>
      <input readOnly value={estado.enlace} onFocus={(e) => e.currentTarget.select()} style={{ width: '100%', marginTop: 8, padding: 8, background: 'var(--fondo)', color: 'var(--texto)', border: '1px solid var(--linea)', borderRadius: 8 }} />
      <p className={p.ayuda} style={{ marginTop: 6 }}>
        No sale en ningún otro sitio: si lo pierdes, genera otro.
      </p>
    </div>
  );
}

export function FormNuevoUsuario() {
  const [estado, accion, enviando] = useActionState<EstadoUsuario, FormData>(crearUsuario, {});
  return (
    <form action={accion} className={p.form}>
      <MensajeError texto={estado.error} />
      <Enlace estado={estado} />
      <div className={p.fila2}>
        <div className={p.campo}>
          <label htmlFor="u-nombre">Nombre *</label>
          <input id="u-nombre" name="nombre" required />
        </div>
        <div className={p.campo}>
          <label htmlFor="u-correo">Correo *</label>
          <input id="u-correo" name="correo" type="email" required />
        </div>
        <div className={p.campo}>
          <label htmlFor="u-papel">Papel</label>
          <select id="u-papel" name="papel" defaultValue="equipo">
            <option value="equipo">Equipo: todo menos gestionar usuarios</option>
            <option value="administrador">Administración: todo</option>
          </select>
        </div>
      </div>
      <div>
        <button type="submit" className={ui.boton} disabled={enviando}>
          Dar de alta
        </button>
      </div>
    </form>
  );
}

export function BotonEnlace({ id }: { id: number }) {
  const [estado, accion, enviando] = useActionState<EstadoUsuario, FormData>(nuevoEnlace, {});
  return (
    <form action={accion}>
      <input type="hidden" name="id" value={id} />
      <MensajeError texto={estado.error} />
      <Enlace estado={estado} />
      {!estado.enlace && (
        <button className={p.botonPeq} disabled={enviando}>
          Enlace de contraseña
        </button>
      )}
    </form>
  );
}
