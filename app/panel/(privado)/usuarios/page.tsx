import { asc, desc, eq } from 'drizzle-orm';
import { db, esquema } from '@/lib/db';
import { requerirAdmin } from '@/lib/panel/auth';
import { cambiarUsuario } from '../../acciones/usuarios';
import { Aviso } from '../Aviso';
import { BotonEnlace, FormNuevoUsuario } from './Formularios';
import p from '../../panel.module.css';

export const metadata = { title: 'Usuarios' };

const fecha = (d: Date | null) =>
  d ? d.toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }) : '—';

export default async function Usuarios({ searchParams }: PageProps<'/panel/usuarios'>) {
  const yo = await requerirAdmin();
  const usuarios = await db().select().from(esquema.usuariosPanel).orderBy(asc(esquema.usuariosPanel.nombre));
  const actividad = await db()
    .select({ a: esquema.registroActividad, nombre: esquema.usuariosPanel.nombre })
    .from(esquema.registroActividad)
    .leftJoin(esquema.usuariosPanel, eq(esquema.usuariosPanel.id, esquema.registroActividad.usuarioId))
    .orderBy(desc(esquema.registroActividad.creado))
    .limit(100);

  const Boton = ({ id, accion, texto, peligro }: { id: number; accion: string; texto: string; peligro?: boolean }) => (
    <form action={cambiarUsuario}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="accion" value={accion} />
      <button className={`${p.botonPeq} ${peligro ? p.botonPeligro : ''}`}>{texto}</button>
    </form>
  );

  return (
    <>
      <Aviso searchParams={searchParams} />
      <h1>Usuarios</h1>
      <p className={p.intro}>
        Cada persona entra con su correo y su contraseña. Al dar a alguien de alta, te sale un enlace para que cree su
        contraseña: pásaselo tú (por WhatsApp, en persona…). Nadie más ve las contraseñas, tampoco tú.
      </p>
      <div className={p.tablaScroll}>
        <table className={p.tabla}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Papel</th>
              <th>Último acceso</th>
              <th>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} style={u.activo ? undefined : { opacity: 0.6 }}>
                <td>
                  {u.nombre}
                  {!u.activo && ' (desactivado)'}
                  {!u.hashContrasena && u.activo && <p className={p.ayuda}>Aún no ha creado su contraseña.</p>}
                </td>
                <td>{u.correo}</td>
                <td>{u.papel === 'administrador' ? 'Administración' : 'Equipo'}</td>
                <td>{fecha(u.ultimoAcceso)}</td>
                <td>
                  {u.id === yo.id ? (
                    <span className={p.ayuda}>Eres tú</span>
                  ) : (
                    <div className={p.acciones}>
                      {u.activo && (
                        <Boton id={u.id} accion={u.papel === 'administrador' ? 'equipo' : 'administrador'} texto={u.papel === 'administrador' ? 'Pasar a equipo' : 'Hacer administrador'} />
                      )}
                      {u.activo ? <Boton id={u.id} accion="desactivar" texto="Desactivar" peligro /> : <Boton id={u.id} accion="activar" texto="Activar" />}
                      {u.activo && <BotonEnlace id={u.id} />}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Dar de alta a una persona</h2>
      <div className={p.tarjeta}>
        <FormNuevoUsuario />
      </div>

      <h2>Registro de actividad</h2>
      <p className={p.intro}>Las últimas 100 acciones: quién hizo qué y cuándo.</p>
      <div className={p.tablaScroll}>
        <table className={p.tabla}>
          <thead>
            <tr>
              <th>Cuándo</th>
              <th>Quién</th>
              <th>Qué</th>
            </tr>
          </thead>
          <tbody>
            {actividad.map(({ a, nombre }) => (
              <tr key={a.id}>
                <td>{fecha(a.creado)}</td>
                <td>{nombre ?? '—'}</td>
                <td>
                  {a.accion}
                  {a.detalle && <span className={p.ayuda}> · {a.detalle}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
