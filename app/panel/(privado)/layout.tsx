import Image from 'next/image';
import Link from 'next/link';
import { requerirUsuario } from '@/lib/panel/auth';
import { salir } from '../acciones/acceso';
import { MenuPanel } from './MenuPanel';
import p from '../panel.module.css';

export const dynamic = 'force-dynamic';

export default async function LayoutPrivado({ children }: { children: React.ReactNode }) {
  const u = await requerirUsuario();
  const enlaces = [
    { href: '/panel', texto: 'Datos pendientes' },
    { href: '/panel/eventos', texto: 'Eventos y fechas' },
    { href: '/panel/interesados', texto: 'Interesados' },
    { href: '/panel/contenido', texto: 'Contenido de la web' },
    { href: '/panel/ajustes', texto: 'Ajustes' },
    ...(u.papel === 'administrador' ? [{ href: '/panel/usuarios', texto: 'Usuarios' }] : []),
    { href: '/panel/ayuda', texto: 'Ayuda' },
  ];
  return (
    <div className={p.marco}>
      <aside className={p.lateral}>
        <Link href="/panel" className={p.logo} aria-label="Panel de InmoCafé">
          <Image src="/marca/logo-crema.png" alt="" width={150} height={114} preload />
        </Link>
        <MenuPanel enlaces={enlaces} />
        <div className={p.cuenta}>
          <p>
            {u.nombre} · {u.papel === 'administrador' ? 'Administración' : 'Equipo'}
          </p>
          <form action={salir}>
            <button type="submit">Salir</button>
          </form>
          <p>
            <a href="/es" target="_blank" rel="noopener">
              Ver la web ↗
            </a>
          </p>
        </div>
      </aside>
      <main className={p.contenido} id="contenido">
        {children}
      </main>
    </div>
  );
}
