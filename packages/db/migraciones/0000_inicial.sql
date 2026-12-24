CREATE TYPE "public"."estado_render" AS ENUM('en_cola', 'procesando', 'listo', 'fallido');--> statement-breakpoint
CREATE TABLE "personajes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sesion_id" uuid NOT NULL,
	"diseno" jsonb NOT NULL,
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "personajes_sesion_id_unique" UNIQUE("sesion_id")
);
--> statement-breakpoint
CREATE TABLE "renders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sesion_id" uuid NOT NULL,
	"historia" text NOT NULL,
	"datos" jsonb NOT NULL,
	"huella" text NOT NULL,
	"estado" "estado_render" DEFAULT 'en_cola' NOT NULL,
	"progreso" real DEFAULT 0 NOT NULL,
	"error" text,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	"terminado" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "personajes" ADD CONSTRAINT "personajes_sesion_id_sesiones_id_fk" FOREIGN KEY ("sesion_id") REFERENCES "public"."sesiones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "renders" ADD CONSTRAINT "renders_sesion_id_sesiones_id_fk" FOREIGN KEY ("sesion_id") REFERENCES "public"."sesiones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "renders_sesion_huella" ON "renders" USING btree ("sesion_id","huella");--> statement-breakpoint
CREATE UNIQUE INDEX "renders_uno_activo" ON "renders" USING btree ("sesion_id") WHERE "renders"."estado" in ('en_cola', 'procesando');