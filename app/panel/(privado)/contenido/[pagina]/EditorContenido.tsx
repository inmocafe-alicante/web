'use client';

import { useActionState, useState } from 'react';
import type { PaginaContenido } from '@/content/bloques';
import type { Carta } from '@/content/tipos';
import { guardarContenido } from '../../../acciones/contenido';
import type { EstadoFormPanel } from '../../../acciones/eventos';
import { CampoBilingue, CampoFoto, MensajeError, type Valores } from '../../componentes/Campos';
import p from '../../../panel.module.css';
import ui from '@/components/ui.module.css';

interface Props {
  pagina: PaginaContenido;
  inicial: Valores;
  /** Solo en El espacio: la carta (src vacío = sin carta). */
  carta?: Carta;
}

export function EditorContenido({ pagina, inicial, carta }: Props) {
  const [estado, accion, enviando] = useActionState<EstadoFormPanel, FormData>(guardarContenido, {});
  const base = estado.valores ? { ...inicial, ...estado.valores } : inicial;
  const [vivo, setVivo] = useState<Valores>(base);
  const [idioma, setIdioma] = useState<'es' | 'en'>('es');

  function alEscribir(e: React.FormEvent<HTMLFormElement>) {
    const datos: Valores = {};
    for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === 'string') datos[k] = v;
    setVivo((ant) => ({ ...ant, ...datos }));
  }

  return (
    <div style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', alignItems: 'start' }}>
      <form action={accion} onInput={alEscribir} className={p.form} key={JSON.stringify(estado.valores ?? {})}>
        <input type="hidden" name="pagina" value={pagina.id} />
        <MensajeError texto={estado.error} />
        {pagina.bloques.map((b) => {
          const campo = b.clave.replaceAll('.', '__');
          return b.tipo === 'foto' ? (
            <CampoFoto key={b.clave} nombre={campo} etiqueta={b.etiqueta} valores={base} ayuda={b.ayuda} />
          ) : (
            <CampoBilingue key={b.clave} nombre={campo} etiqueta={b.etiqueta} valores={base} multilinea={b.tipo === 'parrafo'} ayuda={b.ayuda} />
          );
        })}
        {carta && (
          <fieldset className={p.grupo}>
            <legend>Carta (PDF o foto)</legend>
            {carta.src ? (
              <p>
                <a href={carta.src} target="_blank" rel="noopener">
                  Ver la carta actual ↗
                </a>
              </p>
            ) : (
              <p className={p.ayuda}>Sin carta, el botón «Ver la carta» no sale en la web.</p>
            )}
            <div className={p.campo}>
              <label htmlFor="c-carta">{carta.src ? 'Cambiar la carta' : 'Subir la carta'}</label>
              <input id="c-carta" name="carta_archivo" type="file" accept="application/pdf,image/*" />
              <span className={p.ayuda}>Hasta 4 MB.</span>
            </div>
            {carta.src && (
              <label className={p.casilla}>
                <input type="checkbox" name="carta_quitar" /> Quitar la carta
              </label>
            )}
          </fieldset>
        )}
        <div className={p.acciones}>
          <button type="submit" className={ui.boton} disabled={enviando}>
            {enviando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>

      <aside className={p.tarjeta} style={{ position: 'sticky', top: 16 }} aria-label="Vista previa">
        <div className={p.acciones} style={{ justifyContent: 'space-between' }}>
          <strong>Vista previa</strong>
          <div className={p.pestanas} style={{ margin: 0 }}>
            {(['es', 'en'] as const).map((i) => (
              <a
                key={i}
                href="#"
                aria-current={idioma === i ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setIdioma(i);
                }}
              >
                {i === 'es' ? 'Español' : 'Inglés'}
              </a>
            ))}
          </div>
        </div>
        <div className={ui.pila} style={{ marginTop: 16 }}>
          {pagina.bloques.map((b) => {
            const campo = b.clave.replaceAll('.', '__');
            if (b.tipo === 'foto') {
              const src = vivo[`${campo}_src`];
              return src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={b.clave} src={src} alt="" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', objectPosition: vivo[`${campo}_foco`], borderRadius: 12 }} />
              ) : null;
            }
            const t = vivo[`${campo}_${idioma}`]?.trim();
            if (!t) return null;
            return (
              <div key={b.clave}>
                <p className={p.ayuda}>{b.etiqueta}</p>
                <p style={{ whiteSpace: 'pre-line' }}>
                  {t.split('*').map((parte, i) =>
                    i % 2 ? (
                      <span key={i} className={ui.acento}>
                        {parte}
                      </span>
                    ) : (
                      parte
                    ),
                  )}
                </p>
              </div>
            );
          })}
          <p className={p.ayuda}>Lo que está vacío no sale en la web.</p>
        </div>
      </aside>
    </div>
  );
}
