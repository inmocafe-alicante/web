import type { Metadata, Viewport } from 'next';
import { Caveat, Cormorant_Garamond, Inter } from 'next/font/google';
import '../globals.css';

const titulo = Cormorant_Garamond({ subsets: ['latin'], weight: ['600'], variable: '--fuente-titulo', display: 'swap' });
const texto = Inter({ subsets: ['latin'], weight: ['400', '600'], variable: '--fuente-texto', display: 'swap' });
// Notas a mano: decorativas y cortas; no se precargan para no competir con la foto principal.
const nota = Caveat({ subsets: ['latin'], weight: ['600'], variable: '--fuente-nota', display: 'swap', preload: false });

/**
 * Panel interno (§5.9). Solo en español: es la herramienta del equipo.
 * Nunca se indexa.
 */
export const metadata: Metadata = {
  title: { default: 'Panel · InmoCafé', template: '%s · Panel InmoCafé' },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#120C09', colorScheme: 'dark' };

export default function LayoutPanel({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${titulo.variable} ${texto.variable} ${nota.variable}`}>
      <body>{children}</body>
    </html>
  );
}
