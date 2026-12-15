'use client';

import { useActionState } from 'react';
import { anadirCierre, guardarAjustes, guardarPlantilla, type EstadoCierre } from '../../acciones/ajustes';
import type { EstadoFormPanel } from '../../acciones/eventos';
import { CampoBilingue, CampoTexto, MensajeError, type Valores } from '../componentes/Campos';
import p from '../../panel.module.css';
import ui from '@/components/ui.module.css';

const DIAS: [string, string][] = [
  ['lunes', 'Lunes'],
  ['martes', 'Martes'],
  ['miercoles', 'Miércoles'],
  ['jueves', 'Jueves'],
  ['viernes', 'Viernes'],
  ['sabado', 'Sábado'],
  ['domingo', 'Domingo'],
];

function useForm(accion: (p: EstadoFormPanel, f: FormData) => Promise<EstadoFormPanel>, inicial: Valores) {
  const [estado, enviar, enviando] = useActionState<EstadoFormPanel, FormData>(accion, {});
  const v = estado.valores ? { ...inicial, ...estado.valores } : inicial;
  return { estado, enviar, enviando, v, clave: JSON.stringify(estado.valores ?? {}) };
}

export function FormAjustes({ inicial }: { inicial: Valores }) {
  const { estado, enviar, enviando, v, clave } = useForm(guardarAjustes, inicial);
  return (
    <form action={enviar} className={p.form} key={clave}>
      <MensajeError texto={estado.error} />
      <fieldset className={p.grupo}>
        <legend>Horario del local</legend>
        <span className={p.ayuda}>Hasta dos tramos por día (mañana y tarde). Un día sin horas sale como «Cerrado».</span>
        <div className={p.tablaScroll}>
          <table className={p.tabla}>
            <thead>
              <tr>
                <th>Día</th>
                <th>Abre</th>
                <th>Cierra</th>
                <th>Abre (tarde)</th>
                <th>Cierra (tarde)</th>
              </tr>
            </thead>
            <tbody>
              {DIAS.map(([dia, nombre]) => (
                <tr key={dia}>
                  <th scope="row">{nombre}</th>
                  {['abre1', 'cierra1', 'abre2', 'cierra2'].map((c) => (
                    <td key={c}>
                      <input
                        aria-label={`${nombre}: ${c.startsWith('abre') ? 'abre' : 'cierra'}${c.endsWith('2') ? ' (tarde)' : ''}`}
                        name={`${dia}_${c}`}
                        defaultValue={v[`${dia}_${c}`] ?? ''}
                        placeholder="9:00"
                        style={{ width: 90, minHeight: 40, background: 'var(--fondo)', color: 'var(--texto)', border: '1.5px solid var(--cafe-borde)', borderRadius: 8, padding: '6px 8px' }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </fieldset>

      <fieldset className={p.grupo}>
        <legend>Dirección y mapa</legend>
        <div className={p.fila2}>
          <CampoTexto nombre="calle" etiqueta="Calle y número" valores={v} />
          <CampoTexto nombre="codigoPostal" etiqueta="Código postal" valores={v} />
          <CampoTexto nombre="ciudad" etiqueta="Ciudad" valores={v} />
        </div>
        <CampoTexto nombre="enlaceMapa" etiqueta="Enlace «Cómo llegar» (Google Maps)" valores={v} tipo="url" />
        <CampoTexto nombre="mapaIncrustado" etiqueta="Dirección del mapa (se carga solo al pulsar)" valores={v} tipo="url" />
      </fieldset>

      <fieldset className={p.grupo}>
        <legend>Contacto y redes</legend>
        <div className={p.fila2}>
          <CampoTexto nombre="telefono" etiqueta="Teléfono" valores={v} tipo="tel" />
          <CampoTexto nombre="whatsapp" etiqueta="WhatsApp" valores={v} tipo="tel" />
          <CampoTexto nombre="correo" etiqueta="Correo de contacto" valores={v} tipo="email" />
          <CampoTexto nombre="instagram" etiqueta="Instagram (usuario)" valores={v} placeholder="inmo.cafealicante" />
          <CampoTexto nombre="tiktok" etiqueta="TikTok (usuario)" valores={v} placeholder="inmocafealicante" />
        </div>
        <span className={p.ayuda}>Lo que dejes vacío no sale en la web.</span>
      </fieldset>

      <fieldset className={p.grupo}>
        <legend>Tablón (se usa en la fase 4)</legend>
        <CampoTexto
          nombre="categorias"
          etiqueta="Categorías, una por línea: «español | inglés»"
          valores={v}
          multilinea
          ayuda="Por ejemplo: Libros | Books"
        />
        <CampoTexto nombre="duracionDias" etiqueta="Días que dura cada anuncio" valores={v} tipo="number" min={1} />
      </fieldset>

      <div className={p.acciones}>
        <button type="submit" className={ui.boton} disabled={enviando}>
          {enviando ? 'Guardando…' : 'Guardar los ajustes'}
        </button>
      </div>
    </form>
  );
}

export function FormCierre() {
  const [estado, enviar, enviando] = useActionState<EstadoCierre, FormData>(anadirCierre, {});
  const v = estado.valores ?? {};
  const sesiones = estado.sesiones ?? [];
  const inscritos = sesiones.reduce((t, s) => t + s.inscritos, 0);
  return (
    <form action={enviar} className={p.form} key={JSON.stringify(estado)}>
      <MensajeError texto={estado.error} />
      <CampoTexto nombre="fecha" etiqueta="Día" valores={v} tipo="date" requerido />
      <CampoBilingue nombre="motivo" etiqueta="Motivo (opcional)" valores={v} ayuda="Por ejemplo: Navidad / Christmas." />
      {sesiones.length > 0 ? (
        <div className={p.fallo} role="alert" style={{ fontWeight: 400 }}>
          <p style={{ fontWeight: 600 }}>Ese día hay {sesiones.length === 1 ? 'una fecha de evento' : `${sesiones.length} fechas de eventos`}:</p>
          <ul style={{ margin: '8px 0', paddingLeft: 20 }}>
            {sesiones.map((s) => (
              <li key={s.id}>
                {s.evento} · {s.hora}
                {s.inscritos > 0 ? ` · ${s.inscritos} inscritos` : ''}
              </li>
            ))}
          </ul>
          <p>
            Si las cancelas, dejan de salir en la web
            {inscritos > 0 ? ' y se avisa por correo a las personas inscritas' : ''}.
          </p>
          <div className={p.acciones} style={{ marginTop: 12 }}>
            <button type="submit" name="decision" value="cancelar" className={ui.boton} disabled={enviando}>
              Añadir el cierre y cancelar {sesiones.length === 1 ? 'esa fecha' : 'esas fechas'}
            </button>
            <button type="submit" name="decision" value="mantener" className={ui.botonSec} disabled={enviando}>
              Añadir el cierre sin cancelarlas
            </button>
          </div>
        </div>
      ) : (
        <div>
          <button type="submit" className={ui.botonSec} disabled={enviando}>
            Añadir el cierre
          </button>
        </div>
      )}
    </form>
  );
}

export function FormPlantilla({ tipo, inicial }: { tipo: string; inicial: Valores }) {
  const { estado, enviar, enviando, v, clave } = useForm(guardarPlantilla, inicial);
  return (
    <form action={enviar} className={p.form} key={clave}>
      <input type="hidden" name="tipo" value={tipo} />
      <MensajeError texto={estado.error} />
      <CampoBilingue nombre="asunto" etiqueta="Asunto" valores={v} requerido />
      <CampoBilingue nombre="texto" etiqueta="Texto" valores={v} multilinea requerido />
      <div>
        <button type="submit" className={ui.botonSec} disabled={enviando}>
          Guardar este correo
        </button>
      </div>
    </form>
  );
}
