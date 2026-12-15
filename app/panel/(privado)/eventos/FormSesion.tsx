'use client';

import { useActionState } from 'react';
import { guardarSesion, type EstadoFormPanel } from '../../acciones/eventos';
import { CampoTexto, MensajeError, type Valores } from '../componentes/Campos';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

export function FormSesion({ eventoId, sesionId, inicial }: { eventoId: number; sesionId?: number; inicial: Valores }) {
  const [estado, accion, enviando] = useActionState<EstadoFormPanel, FormData>(guardarSesion, {});
  const v = estado.valores ? { ...inicial, ...estado.valores } : inicial;
  return (
    <form action={accion} className={p.form} key={JSON.stringify(estado.valores ?? {})}>
      <input type="hidden" name="eventoId" value={eventoId} />
      <input type="hidden" name="sesionId" value={sesionId ?? ''} />
      <MensajeError texto={estado.error} />
      <div className={p.fila2}>
        <CampoTexto nombre="fecha" etiqueta="Fecha" valores={v} tipo="date" requerido />
        <div className={p.fila2}>
          <CampoTexto nombre="horaInicio" etiqueta="Empieza" valores={v} placeholder="19:00" requerido />
          <CampoTexto nombre="horaFin" etiqueta="Termina" valores={v} placeholder="21:00" />
        </div>
        <CampoTexto nombre="aforo" etiqueta="Aforo de esta fecha" valores={v} tipo="number" min={1} requerido />
        <CampoTexto nombre="plazasWeb" etiqueta="Plazas que se ofrecen en la web" valores={v} tipo="number" min={0} requerido />
      </div>
      <CampoTexto nombre="notas" etiqueta="Notas internas (no salen en la web)" valores={v} multilinea />
      {sesionId && (
        <div className={p.campo}>
          <label htmlFor="c-estado-s">Estado</label>
          <select id="c-estado-s" name="estado" defaultValue={v.estado}>
            <option value="abierta">Abierta</option>
            <option value="cerrada">Completo (no admite a más gente)</option>
            <option value="cancelada">Cancelada (no se ve)</option>
          </select>
        </div>
      )}
      <div className={p.acciones}>
        <button type="submit" className={ui.boton} disabled={enviando}>
          {enviando ? 'Guardando…' : sesionId ? 'Guardar la fecha' : 'Añadir la fecha'}
        </button>
      </div>
    </form>
  );
}
