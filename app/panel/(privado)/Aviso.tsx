import p from '../panel.module.css';

/** Aviso tras guardar: ?ok=… o ?error=… en la dirección. */
export async function Aviso({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const ok = typeof sp.ok === 'string' ? sp.ok : null;
  const error = typeof sp.error === 'string' ? sp.error : null;
  if (error) {
    return (
      <p className={p.fallo} role="alert">
        {MENSAJES[error] ?? error}
      </p>
    );
  }
  if (ok) {
    return (
      <p className={p.ok} role="status">
        {MENSAJES[ok] ?? 'Guardado.'}
      </p>
    );
  }
  return null;
}

const MENSAJES: Record<string, string> = {
  guardado: 'Guardado. Ya se ve en la web.',
  creado: 'Creado.',
  borrado: 'Borrado.',
  'cierre-cancelado': 'Cierre añadido y fechas canceladas: ya no salen en la web.',
  bienvenida: 'Ya eres administrador. Empieza por «Datos pendientes» o da de alta al resto del equipo en «Usuarios».',
  'solo-admin': 'Esa pantalla es solo para administradores.',
};
