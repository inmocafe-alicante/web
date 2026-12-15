/**
 * Tipos del contenido de la web. Siguen las tablas de §6.2 (db/esquema.ts).
 *
 * Regla de los huecos (§0, regla 4): un valor `null` es un dato que falta. En la
 * web no se muestra (se oculta el elemento entero); se lista en el panel
 * («Datos pendientes») y en `npm run huecos`.
 */

export type Idioma = 'es' | 'en';

/** Texto en los dos idiomas. */
export type Texto = { es: string; en: string };

/**
 * Foto del contenido. `foco` es el punto de interés (CSS `object-position`):
 * qué parte de la foto se conserva si hay que recortarla.
 */
export interface FotoContenido {
  /** Ruta dentro de /public o dirección de Vercel Blob. */
  src: string;
  /** «50% 50%» = centro. */
  foco: string;
}

export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';

export type EstadoEvento = 'activo' | 'oculto' | 'archivado';

/** Tabla `eventos` (tipo de evento). */
export interface Evento {
  id: number;
  slug: string;
  orden: number;
  /** activo = en la web; oculto = solo en el panel; archivado = guardado aparte. */
  estado: EstadoEvento;
  nombre: Texto;
  /** Nota a mano (Caveat) encima del nombre. */
  nota: Texto | null;
  entradilla: Texto;
  paraQuien: Texto | null;
  pasos: Texto[];
  /** Día habitual. `null` = sin confirmar → «Día y hora por anunciar». */
  diaSemana: DiaSemana | null;
  /** Hora habitual, «19:00». `null` = sin decidir (D5). */
  hora: string | null;
  duracionMinutos: number | null;
  precioEuros: number | null;
  /** Qué incluye la entrada. */
  incluye: Texto | null;
  aforoPorDefecto: number | null;
  /** Cupo de plazas que se ofrece en la web. `null` = sin decidir. */
  plazasWebPorDefecto: number | null;
  foto: FotoContenido | null;
  fotoAlt: Texto | null;
}

export type EstadoSesion = 'abierta' | 'cerrada' | 'cancelada';

/** Tabla `sesiones` (días de evento). */
export interface Sesion {
  id: number;
  eventoId: number;
  /** AAAA-MM-DD */
  fecha: string;
  horaInicio: string;
  horaFin: string | null;
  aforo: number;
  plazasWeb: number;
  /** Plazas ya ocupadas (inscripciones confirmadas; fase 3). */
  ocupadas: number;
  estado: EstadoSesion;
  notas: string | null;
}

export interface Tramo {
  abre: string;
  cierra: string;
}

export interface CierreEspecial {
  /** AAAA-MM-DD */
  fecha: string;
  motivo: Texto | null;
}

export interface Carta {
  src: string;
  tipo: 'pdf' | 'imagen';
}

/** Tabla `ajustes`. */
export interface Ajustes {
  direccion: { calle: string | null; codigoPostal: string | null; ciudad: string | null };
  /** Enlace «Cómo llegar». */
  enlaceMapa: string | null;
  /** Dirección del mapa incrustado (solo se carga al pulsar). */
  mapaIncrustado: string | null;
  horario: Record<DiaSemana, Tramo[]>;
  cierresEspeciales: CierreEspecial[];
  contacto: {
    telefono: string | null;
    whatsapp: string | null;
    correo: string | null;
    instagram: string | null;
    tiktok: string | null;
  };
  carta: Carta | null;
  tablon: {
    categorias: Texto[];
    duracionDias: number | null;
  };
}

export type TipoPlantilla =
  | 'avisame_confirmar'
  | 'inscripcion_confirmada'
  | 'recordatorio'
  | 'fecha_nueva'
  | 'anuncio_aprobado'
  | 'anuncio_rechazado';

export interface Plantilla {
  tipo: TipoPlantilla;
  asunto: Texto;
  texto: Texto;
}
