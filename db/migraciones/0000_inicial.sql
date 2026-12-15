CREATE TABLE "ajustes" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"datos" jsonb NOT NULL,
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contenidos" (
	"clave" text PRIMARY KEY NOT NULL,
	"valor" jsonb,
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_por" integer
);
--> statement-breakpoint
CREATE TABLE "eventos" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"orden" integer DEFAULT 0 NOT NULL,
	"estado" text DEFAULT 'activo' NOT NULL,
	"nombre" jsonb NOT NULL,
	"nota" jsonb,
	"entradilla" jsonb NOT NULL,
	"para_quien" jsonb,
	"pasos" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"dia_semana" text,
	"hora" text,
	"duracion_minutos" integer,
	"precio_centimos" integer,
	"incluye" jsonb,
	"aforo_por_defecto" integer,
	"plazas_web_por_defecto" integer,
	"foto" jsonb,
	"foto_alt" jsonb,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "eventos_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "inscripciones" (
	"id" serial PRIMARY KEY NOT NULL,
	"sesion_id" integer NOT NULL,
	"nombre" text NOT NULL,
	"correo" text NOT NULL,
	"telefono" text,
	"idioma" text,
	"estado" text DEFAULT 'confirmada' NOT NULL,
	"asistio" boolean DEFAULT false NOT NULL,
	"origen" text DEFAULT 'web' NOT NULL,
	"token_anulacion" text,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "limites" (
	"clave" text PRIMARY KEY NOT NULL,
	"ventana" timestamp with time zone NOT NULL,
	"cuenta" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plantillas_correo" (
	"tipo" text PRIMARY KEY NOT NULL,
	"asunto" jsonb NOT NULL,
	"texto" jsonb NOT NULL,
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "registro_actividad" (
	"id" serial PRIMARY KEY NOT NULL,
	"usuario_id" integer,
	"accion" text NOT NULL,
	"detalle" text,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"id" serial PRIMARY KEY NOT NULL,
	"evento_id" integer NOT NULL,
	"fecha" date NOT NULL,
	"hora_inicio" text NOT NULL,
	"hora_fin" text,
	"aforo" integer NOT NULL,
	"plazas_web" integer NOT NULL,
	"estado" text DEFAULT 'abierta' NOT NULL,
	"notas" text,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sesiones_panel" (
	"id" text PRIMARY KEY NOT NULL,
	"usuario_id" integer NOT NULL,
	"caduca" timestamp with time zone NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suscriptores" (
	"id" serial PRIMARY KEY NOT NULL,
	"evento_id" integer NOT NULL,
	"correo" text NOT NULL,
	"nombre" text,
	"idioma" text NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"consentimiento_texto" text NOT NULL,
	"consentimiento_version" text NOT NULL,
	"ip_abreviada" text,
	"token_confirmacion" text,
	"token_baja" text NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	"confirmado" timestamp with time zone,
	"baja" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "usuarios_panel" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"correo" text NOT NULL,
	"papel" text NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"hash_contrasena" text,
	"intentos_fallidos" integer DEFAULT 0 NOT NULL,
	"bloqueado_hasta" timestamp with time zone,
	"ultimo_acceso" timestamp with time zone,
	"token_contrasena" text,
	"token_contrasena_caduca" timestamp with time zone,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_panel_correo_unique" UNIQUE("correo")
);
--> statement-breakpoint
ALTER TABLE "contenidos" ADD CONSTRAINT "contenidos_actualizado_por_usuarios_panel_id_fk" FOREIGN KEY ("actualizado_por") REFERENCES "public"."usuarios_panel"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inscripciones" ADD CONSTRAINT "inscripciones_sesion_id_sesiones_id_fk" FOREIGN KEY ("sesion_id") REFERENCES "public"."sesiones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registro_actividad" ADD CONSTRAINT "registro_actividad_usuario_id_usuarios_panel_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios_panel"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_evento_id_eventos_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."eventos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones_panel" ADD CONSTRAINT "sesiones_panel_usuario_id_usuarios_panel_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios_panel"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suscriptores" ADD CONSTRAINT "suscriptores_evento_id_eventos_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."eventos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "inscripciones_correo" ON "inscripciones" USING btree ("correo");--> statement-breakpoint
CREATE INDEX "sesiones_evento_fecha" ON "sesiones" USING btree ("evento_id","fecha");--> statement-breakpoint
CREATE UNIQUE INDEX "suscriptores_evento_correo" ON "suscriptores" USING btree ("evento_id","correo");--> statement-breakpoint
CREATE UNIQUE INDEX "suscriptores_token_baja" ON "suscriptores" USING btree ("token_baja");