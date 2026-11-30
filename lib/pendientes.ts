/**
 * Datos pendientes (§0, regla 4): lo que falta no se ve en la web, pero se
 * lista aquí para que el equipo lo rellene. Lo usan el panel («Datos
 * pendientes») y `npm run huecos`. Solo importa tipos y estructura (sin
 * Next), para poder usarse también desde los scripts.
 */
import { BLOQUES, PAGINAS_CONTENIDO, type MapaContenidos } from '../content/bloques';
import type { Ajustes, Evento } from '../content/tipos';

export interface Pendiente {
  grupo: string;
  dato: string;
  /** Pantalla del panel donde se rellena. */
  enlace: string;
  /** Los textos legales bloquean la publicación en producción (§8). */
  bloquea: boolean;
}

const CAMPOS_EVENTO: [keyof Evento, string][] = [
  ['nota', 'Nota a mano'],
  ['paraQuien', 'Para quién es'],
  ['diaSemana', 'Día habitual'],
  ['hora', 'Hora habitual'],
  ['duracionMinutos', 'Duración'],
  ['precioEuros', 'Precio'],
  ['incluye', 'Qué incluye la entrada'],
  ['aforoPorDefecto', 'Aforo por defecto'],
  ['plazasWebPorDefecto', 'Plazas que se ofrecen en la web'],
  ['foto', 'Foto principal'],
  ['fotoAlt', 'Descripción de la foto'],
];

export function datosPendientes(datos: { contenidos: MapaContenidos; eventos: Evento[]; ajustes: Ajustes }): Pendiente[] {
  const lista: Pendiente[] = [];

  for (const pagina of PAGINAS_CONTENIDO) {
    for (const b of pagina.bloques) {
      if (datos.contenidos[b.clave] == null) {
        lista.push({
          grupo: `Contenido · ${pagina.nombre}`,
          dato: b.etiqueta,
          enlace: `/panel/contenido/${pagina.id}`,
          bloquea: b.clave.startsWith('legal.'),
        });
      }
    }
  }

  for (const e of datos.eventos.filter((x) => x.estado === 'activo')) {
    for (const [campo, nombre] of CAMPOS_EVENTO) {
      if (e[campo] == null) {
        lista.push({ grupo: `Evento · ${e.nombre.es}`, dato: nombre, enlace: `/panel/eventos/${e.id}`, bloquea: false });
      }
    }
  }

  const a = datos.ajustes;
  const ajuste = (dato: string, falta: boolean) => {
    if (falta) lista.push({ grupo: 'Ajustes', dato, enlace: '/panel/ajustes', bloquea: false });
  };
  ajuste('Dirección · calle', !a.direccion.calle);
  ajuste('Dirección · código postal', !a.direccion.codigoPostal);
  ajuste('Dirección · ciudad', !a.direccion.ciudad);
  ajuste('Enlace «Cómo llegar»', !a.enlaceMapa);
  ajuste('Mapa', !a.mapaIncrustado);
  ajuste('Teléfono', !a.contacto.telefono);
  ajuste('WhatsApp', !a.contacto.whatsapp);
  ajuste('Correo de contacto', !a.contacto.correo);
  ajuste('Instagram', !a.contacto.instagram);
  ajuste('TikTok', !a.contacto.tiktok);
  ajuste('Duración de los anuncios del tablón', a.tablon.duracionDias == null);
  if (!a.carta) lista.push({ grupo: 'Contenido · El espacio', dato: 'Carta (PDF o imagen)', enlace: '/panel/contenido/espacio', bloquea: false });

  return lista;
}

/** Comprueba que el registro de bloques no tenga claves repetidas. */
export function clavesRepetidas(): string[] {
  const vistas = new Set<string>();
  return BLOQUES.map((b) => b.clave).filter((c) => (vistas.has(c) ? true : (vistas.add(c), false)));
}
