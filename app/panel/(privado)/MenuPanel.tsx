'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import p from '../panel.module.css';

export function MenuPanel({ enlaces }: { enlaces: { href: string; texto: string }[] }) {
  const ruta = usePathname();
  const activo = (href: string) => (href === '/panel' ? ruta === '/panel' : ruta.startsWith(href));
  return (
    <nav aria-label="Menú del panel">
      <ul className={p.menu}>
        {enlaces.map((e) => (
          <li key={e.href}>
            <Link href={e.href} aria-current={activo(e.href) ? 'page' : undefined}>
              {e.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
