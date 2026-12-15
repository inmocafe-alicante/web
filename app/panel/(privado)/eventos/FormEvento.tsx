'use client';

import { useActionState } from 'react';
import { guardarEvento, type EstadoFormPanel } from '../../acciones/eventos';
import { CampoBilingue, CampoFoto, CampoTexto, MensajeError, type Valores } from '../componentes/Campos';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

const DIAS = [
  ['', 'Sin decidir'],
  ['lunes', 'Lunes'],
  ['martes', 'Martes'],
  ['miercoles', 'Miércoles'],
  ['jueves', 'Jueves'],
  ['viernes', 'Viernes'],
  ['sabado', 'Sábado'],
  ['domingo', 'Domingo'],
];

export function FormEvento({ inicial, id, slug }: { inicial: Valores; id?: number; slug?: string }) {
  const [estado, accion, enviando] = useActionState<EstadoFormPanel, FormData>(guardarEvento, {});
  const v = estado.valores ? { ...inicial, ...estado.valores } : inicial;
  return (
    <form action={accion} className={p.form} key={JSON.stringify(estado.valores ?? {})}>
      <input type="hidden" name="id" value={id ?? ''} />
      <MensajeError texto={estado.error} />

      <CampoBilingue nombre="nombre" etiqueta="Nombre" valores={v} requerido />
      {slug ? (
        <p className={p.ayuda}>
          Dirección de la página: <code>/es/eventos/{slug}</code> (no cambia aunque cambies el nombre, para no romper enlaces).
        </p>
      ) : (
        <p className={p.ayuda}>La dirección de la página se crea sola a partir del nombre en español.</p>
      )}
      <CampoBilingue nombre="nota" etiqueta="Nota a mano (encima del nombre)" valores={v} ayuda="Una o dos palabras, en letra manuscrita." />
      <CampoBilingue nombre="entradilla" etiqueta="Entradilla" valores={v} multilinea requerido />
      <CampoBilingue nombre="paraQuien" etiqueta="Para quién es" valores={v} multilinea />
      <fieldset className={p.grupo}>
        <legend>Cómo funciona</legend>
        <div className={p.fila2}>
          <CampoTexto nombre="pasos_es" etiqueta="Español (un paso por línea)" valores={v} multilinea />
          <CampoTexto nombre="pasos_en" etiqueta="Inglés (un paso por línea)" valores={v} multilinea />
        </div>
        <span className={p.ayuda}>Tiene que haber el mismo número de líneas en los dos idiomas.</span>
      </fieldset>

      <fieldset className={p.grupo}>
        <legend>Cuándo y cuánto</legend>
        <div className={p.fila2}>
          <div className={p.campo}>
            <label htmlFor="c-diaSemana">Día habitual</label>
            <select id="c-diaSemana" name="diaSemana" defaultValue={v.diaSemana ?? ''}>
              {DIAS.map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </div>
          <CampoTexto nombre="hora" etiqueta="Hora habitual" valores={v} placeholder="19:00" ayuda="Sin día y hora, la web dice «Día y hora por anunciar»." />
          <CampoTexto nombre="duracionMinutos" etiqueta="Duración (minutos)" valores={v} tipo="number" min={1} />
          <CampoTexto nombre="precio" etiqueta="Precio por persona (€)" valores={v} placeholder="8" ayuda="Vacío: no se muestra la entrada." />
          <CampoTexto nombre="aforoPorDefecto" etiqueta="Aforo por defecto" valores={v} tipo="number" min={1} />
          <CampoTexto nombre="plazasWebPorDefecto" etiqueta="Plazas que se ofrecen en la web (por defecto)" valores={v} tipo="number" min={0} />
        </div>
      </fieldset>
      <CampoBilingue nombre="incluye" etiqueta="Qué incluye la entrada" valores={v} />

      <CampoFoto nombre="foto" etiqueta="Foto principal" valores={v} />
      <CampoBilingue nombre="fotoAlt" etiqueta="Descripción de la foto (para quien no la ve)" valores={v} />

      <fieldset className={p.grupo}>
        <legend>En la web</legend>
        <div className={p.fila2}>
          <div className={p.campo}>
            <label htmlFor="c-estado">Estado</label>
            <select id="c-estado" name="estado" defaultValue={v.estado ?? 'activo'}>
              <option value="activo">Activo: se ve en la web</option>
              <option value="oculto">Oculto: solo en el panel</option>
              <option value="archivado">Archivado</option>
            </select>
          </div>
          <CampoTexto nombre="orden" etiqueta="Orden en la web" valores={v} tipo="number" min={0} ayuda="Los números más bajos salen primero." />
        </div>
      </fieldset>

      <div className={p.acciones}>
        <button type="submit" className={ui.boton} disabled={enviando}>
          {enviando ? 'Guardando…' : id ? 'Guardar cambios' : 'Crear el evento'}
        </button>
      </div>
    </form>
  );
}
