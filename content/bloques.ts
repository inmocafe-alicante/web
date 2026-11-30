/**
 * ESTRUCTURA del contenido editable de la web (no los textos).
 *
 * Cada bloque es una fila de la tabla `contenidos` (§6.2): clave «página.bloque»
 * y valor ES/EN (o foto). Los valores viven en la base de datos y se editan en
 * el panel › Contenido de la web. Aquí solo se dice qué bloques hay, cómo se
 * llaman en el panel y de qué tipo son. Un bloque sin valor no se ve en la web.
 */
import type { FotoContenido, Texto } from './tipos';

export type TipoBloque = 'linea' | 'parrafo' | 'foto';

export interface Bloque {
  clave: string;
  etiqueta: string;
  tipo: TipoBloque;
  ayuda?: string;
}

export interface PaginaContenido {
  id: string;
  nombre: string;
  /** Ruta pública para «Ver en la web». */
  ruta: string;
  bloques: Bloque[];
}

const ACENTO = 'Lo que vaya entre asteriscos sale en Terracota: «una *inmobiliaria*».';

const linea = (clave: string, etiqueta: string, ayuda?: string): Bloque => ({ clave, etiqueta, tipo: 'linea', ayuda });
const parrafo = (clave: string, etiqueta: string, ayuda?: string): Bloque => ({ clave, etiqueta, tipo: 'parrafo', ayuda });
const foto = (clave: string, etiqueta: string): Bloque => ({ clave, etiqueta, tipo: 'foto' });

export const LEGALES = [
  { id: 'aviso-legal', secciones: 4 },
  { id: 'privacidad', secciones: 6 },
  { id: 'cookies', secciones: 3 },
  { id: 'normas-del-tablon', secciones: 4 },
] as const;

export type IdLegal = (typeof LEGALES)[number]['id'];

const NOMBRES_LEGALES: Record<IdLegal, string> = {
  'aviso-legal': 'Aviso legal',
  privacidad: 'Privacidad',
  cookies: 'Cookies',
  'normas-del-tablon': 'Normas del tablón',
};

export const PAGINAS_CONTENIDO: PaginaContenido[] = [
  {
    id: 'inicio',
    nombre: 'Portada',
    ruta: '/',
    bloques: [
      linea('inicio.etiqueta', 'Etiqueta sobre el titular'),
      linea('inicio.titulo', 'Titular', ACENTO),
      parrafo('inicio.texto', 'Texto de entrada'),
      foto('inicio.foto', 'Foto de portada'),
      linea('inicio.fotoAlt', 'Descripción de la foto (para quien no la ve)'),
      linea('inicio.notaFoto', 'Nota a mano sobre la foto'),
      linea('inicio.visitaTitulo', 'Título «Ven a vernos»'),
      linea('inicio.eventosEtiqueta', 'Etiqueta de «Próximos eventos»'),
      linea('inicio.eventosTitulo', 'Título de «Próximos eventos»'),
      linea('inicio.tablonEtiqueta', 'Etiqueta del tablón'),
      linea('inicio.tablonTitulo', 'Título del tablón'),
      linea('inicio.tablonVacio', 'Texto del tablón sin anuncios'),
    ],
  },
  {
    id: 'concepto',
    nombre: 'Portada · Inmo + café',
    ruta: '/',
    bloques: [
      linea('inicio.conceptoEtiqueta', 'Etiqueta'),
      linea('inicio.conceptoTitulo', 'Título', ACENTO),
      linea('inicio.inmoNota', 'Bloque «inmo» · nota a mano'),
      linea('inicio.inmoTitulo', 'Bloque «inmo» · título'),
      parrafo('inicio.inmoTexto', 'Bloque «inmo» · texto'),
      linea('inicio.cafeNota', 'Bloque «café» · nota a mano'),
      linea('inicio.cafeTitulo', 'Bloque «café» · título'),
      parrafo('inicio.cafeTexto', 'Bloque «café» · texto'),
      linea('inicio.resultadoTitulo', 'Bloque final · título'),
      linea('inicio.acceso1Titulo', 'Acceso 1 · título (va a El espacio)'),
      linea('inicio.acceso1Subtitulo', 'Acceso 1 · subtítulo'),
      linea('inicio.acceso2Titulo', 'Acceso 2 · título (va a El espacio)'),
      linea('inicio.acceso2Subtitulo', 'Acceso 2 · subtítulo'),
      linea('inicio.acceso3Titulo', 'Acceso 3 · título (va a Eventos)'),
      linea('inicio.acceso3Subtitulo', 'Acceso 3 · subtítulo'),
      linea('inicio.acceso4Titulo', 'Acceso 4 · título (va al Tablón)'),
      linea('inicio.acceso4Subtitulo', 'Acceso 4 · subtítulo'),
    ],
  },
  {
    id: 'eventos',
    nombre: 'Eventos (cabecera)',
    ruta: '/eventos',
    bloques: [
      linea('eventos.etiqueta', 'Etiqueta'),
      linea('eventos.titulo', 'Título'),
      parrafo('eventos.texto', 'Texto'),
      linea('eventos.avisameTitulo', '«Avísame» · título'),
      parrafo('eventos.avisameTexto', '«Avísame» · texto'),
    ],
  },
  {
    id: 'espacio',
    nombre: 'El espacio',
    ruta: '/espacio',
    bloques: [
      linea('espacio.nota', 'Nota a mano'),
      linea('espacio.titulo', 'Título'),
      foto('espacio.fotoBarra', 'Foto de «El café»'),
      linea('espacio.fotoBarraAlt', 'Descripción de la foto de «El café»'),
      linea('espacio.cafeTitulo', '«El café» · título'),
      parrafo('espacio.cafeTexto', '«El café» · texto'),
      linea('espacio.mesasTitulo', '«Las mesas» · título'),
      foto('espacio.fotoMesa', 'Foto de «Las mesas»'),
      linea('espacio.fotoMesaAlt', 'Descripción de la foto de «Las mesas»'),
      linea('espacio.wifi', 'Dato «Wifi»'),
      linea('espacio.enchufes', 'Dato «Enchufes»'),
      linea('espacio.mesas', 'Dato «Mesas»'),
      linea('espacio.mejorMomento', 'Dato «Mejor momento»'),
      linea('espacio.eventosTitulo', 'Bloque de eventos · título'),
    ],
  },
  {
    id: 'donde',
    nombre: 'Dónde estamos',
    ruta: '/donde-estamos',
    bloques: [
      linea('dondeEstamos.titulo', 'Título'),
      foto('dondeEstamos.fotoFachada', 'Foto de la fachada'),
      linea('dondeEstamos.fotoFachadaAlt', 'Descripción de la foto de la fachada'),
    ],
  },
  {
    id: 'tablon',
    nombre: 'Tablón (cabecera)',
    ruta: '/tablon',
    bloques: [
      linea('tablon.nota', 'Nota a mano'),
      linea('tablon.titulo', 'Título'),
      parrafo('tablon.texto', 'Texto'),
    ],
  },
  {
    id: 'comun',
    nombre: 'Pie y descripción',
    ruta: '/',
    bloques: [
      linea('comun.pie', 'Pie de página'),
      parrafo('comun.descripcion', 'Descripción para buscadores y al compartir'),
    ],
  },
  ...LEGALES.map(
    (l): PaginaContenido => ({
      id: `legal-${l.id}`,
      nombre: `Legal · ${NOMBRES_LEGALES[l.id]}`,
      ruta: `/${l.id}`,
      bloques: [
        linea(`legal.${l.id}.titulo`, 'Título de la página'),
        ...Array.from({ length: l.secciones }, (_, i) => [
          linea(`legal.${l.id}.s${i}.titulo`, `Apartado ${i + 1} · título`),
          parrafo(`legal.${l.id}.s${i}.texto`, `Apartado ${i + 1} · texto`, 'Deja una línea en blanco entre párrafos.'),
        ]).flat(),
      ],
    }),
  ),
];

export const BLOQUES: Bloque[] = PAGINAS_CONTENIDO.flatMap((p) => p.bloques);
export const BLOQUE_POR_CLAVE = new Map(BLOQUES.map((b) => [b.clave, b]));

export type ValorContenido = Texto | FotoContenido | null;
export type MapaContenidos = Record<string, ValorContenido>;

/** Acceso cómodo a los contenidos ya cargados. */
export function lector(mapa: MapaContenidos) {
  return {
    texto(clave: string): Texto | null {
      const v = mapa[clave];
      return v && 'es' in v ? v : null;
    },
    foto(clave: string): FotoContenido | null {
      const v = mapa[clave];
      return v && 'src' in v ? v : null;
    },
  };
}

export type Lector = ReturnType<typeof lector>;
