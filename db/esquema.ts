/**
 * Tablas de la base de datos (Postgres de Neon), según §6.2.
 * Las migraciones se generan con `npm run db:generar` y se aplican solas en
 * cada compilación (`scripts/db-preparar.ts`).
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type {
  Ajustes,
  DiaSemana,
  EstadoEvento,
  EstadoSesion,
  FotoContenido,
  Texto,
  TipoPlantilla,
} from '../content/tipos';
import type { ValorContenido } from '../content/bloques';

const creado = () => timestamp('creado', { withTimezone: true }).notNull().defaultNow();

export const eventos = pgTable('eventos', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  orden: integer('orden').notNull().default(0),
  estado: text('estado').$type<EstadoEvento>().notNull().default('activo'),
  nombre: jsonb('nombre').$type<Texto>().notNull(),
  nota: jsonb('nota').$type<Texto | null>(),
  entradilla: jsonb('entradilla').$type<Texto>().notNull(),
  paraQuien: jsonb('para_quien').$type<Texto | null>(),
  pasos: jsonb('pasos').$type<Texto[]>().notNull().default(sql`'[]'::jsonb`),
  diaSemana: text('dia_semana').$type<DiaSemana | null>(),
  hora: text('hora'),
  duracionMinutos: integer('duracion_minutos'),
  precioCentimos: integer('precio_centimos'),
  incluye: jsonb('incluye').$type<Texto | null>(),
  aforoPorDefecto: integer('aforo_por_defecto'),
  plazasWebPorDefecto: integer('plazas_web_por_defecto'),
  foto: jsonb('foto').$type<FotoContenido | null>(),
  fotoAlt: jsonb('foto_alt').$type<Texto | null>(),
  creado: creado(),
  actualizado: timestamp('actualizado', { withTimezone: true }).notNull().defaultNow(),
});

export const sesiones = pgTable(
  'sesiones',
  {
    id: serial('id').primaryKey(),
    eventoId: integer('evento_id')
      .notNull()
      .references(() => eventos.id, { onDelete: 'cascade' }),
    fecha: date('fecha', { mode: 'string' }).notNull(),
    horaInicio: text('hora_inicio').notNull(),
    horaFin: text('hora_fin'),
    aforo: integer('aforo').notNull(),
    plazasWeb: integer('plazas_web').notNull(),
    estado: text('estado').$type<EstadoSesion>().notNull().default('abierta'),
    notas: text('notas'),
    creado: creado(),
  },
  (t) => [index('sesiones_evento_fecha').on(t.eventoId, t.fecha)],
);

export const inscripciones = pgTable(
  'inscripciones',
  {
    id: serial('id').primaryKey(),
    sesionId: integer('sesion_id')
      .notNull()
      .references(() => sesiones.id, { onDelete: 'cascade' }),
    nombre: text('nombre').notNull(),
    correo: text('correo').notNull(),
    telefono: text('telefono'),
    idioma: text('idioma'),
    estado: text('estado').$type<'confirmada' | 'anulada'>().notNull().default('confirmada'),
    asistio: boolean('asistio').notNull().default(false),
    origen: text('origen').$type<'web' | 'local'>().notNull().default('web'),
    tokenAnulacion: text('token_anulacion'),
    creado: creado(),
  },
  (t) => [index('inscripciones_correo').on(t.correo)],
);

export const suscriptores = pgTable(
  'suscriptores',
  {
    id: serial('id').primaryKey(),
    eventoId: integer('evento_id')
      .notNull()
      .references(() => eventos.id, { onDelete: 'cascade' }),
    correo: text('correo').notNull(),
    nombre: text('nombre'),
    idioma: text('idioma').$type<'es' | 'en'>().notNull(),
    estado: text('estado').$type<'pendiente' | 'confirmado' | 'baja'>().notNull().default('pendiente'),
    consentimientoTexto: text('consentimiento_texto').notNull(),
    consentimientoVersion: text('consentimiento_version').notNull(),
    ipAbreviada: text('ip_abreviada'),
    /** Huella (SHA-256) del enlace de confirmación; el enlace solo va en el correo. */
    tokenConfirmacion: text('token_confirmacion'),
    /** Enlace de baja: va en claro porque se incluye en cada correo de la lista. */
    tokenBaja: text('token_baja').notNull(),
    creado: creado(),
    confirmado: timestamp('confirmado', { withTimezone: true }),
    baja: timestamp('baja', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('suscriptores_evento_correo').on(t.eventoId, t.correo),
    uniqueIndex('suscriptores_token_baja').on(t.tokenBaja),
  ],
);

export const usuariosPanel = pgTable('usuarios_panel', {
  id: serial('id').primaryKey(),
  nombre: text('nombre').notNull(),
  correo: text('correo').notNull().unique(),
  papel: text('papel').$type<'administrador' | 'equipo'>().notNull(),
  activo: boolean('activo').notNull().default(true),
  hashContrasena: text('hash_contrasena'),
  intentosFallidos: integer('intentos_fallidos').notNull().default(0),
  bloqueadoHasta: timestamp('bloqueado_hasta', { withTimezone: true }),
  ultimoAcceso: timestamp('ultimo_acceso', { withTimezone: true }),
  /** Enlace para crear o cambiar la contraseña (huella SHA-256) y su caducidad. */
  tokenContrasena: text('token_contrasena'),
  tokenContrasenaCaduca: timestamp('token_contrasena_caduca', { withTimezone: true }),
  creado: creado(),
});

export const sesionesPanel = pgTable('sesiones_panel', {
  /** Huella del valor de la cookie. */
  id: text('id').primaryKey(),
  usuarioId: integer('usuario_id')
    .notNull()
    .references(() => usuariosPanel.id, { onDelete: 'cascade' }),
  caduca: timestamp('caduca', { withTimezone: true }).notNull(),
  creado: creado(),
});

export const registroActividad = pgTable('registro_actividad', {
  id: serial('id').primaryKey(),
  usuarioId: integer('usuario_id').references(() => usuariosPanel.id, { onDelete: 'set null' }),
  accion: text('accion').notNull(),
  detalle: text('detalle'),
  creado: creado(),
});

export const contenidos = pgTable('contenidos', {
  clave: text('clave').primaryKey(),
  valor: jsonb('valor').$type<ValorContenido>(),
  actualizado: timestamp('actualizado', { withTimezone: true }).notNull().defaultNow(),
  actualizadoPor: integer('actualizado_por').references(() => usuariosPanel.id, { onDelete: 'set null' }),
});

export const ajustes = pgTable('ajustes', {
  id: integer('id').primaryKey().default(1),
  datos: jsonb('datos').$type<Ajustes>().notNull(),
  actualizado: timestamp('actualizado', { withTimezone: true }).notNull().defaultNow(),
});

export const plantillasCorreo = pgTable('plantillas_correo', {
  tipo: text('tipo').$type<TipoPlantilla>().primaryKey(),
  asunto: jsonb('asunto').$type<Texto>().notNull(),
  texto: jsonb('texto').$type<Texto>().notNull(),
  actualizado: timestamp('actualizado', { withTimezone: true }).notNull().defaultNow(),
});

/** Límite de envíos por IP (formularios públicos y acceso al panel). */
export const limites = pgTable('limites', {
  clave: text('clave').primaryKey(),
  ventana: timestamp('ventana', { withTimezone: true }).notNull(),
  cuenta: integer('cuenta').notNull(),
});
