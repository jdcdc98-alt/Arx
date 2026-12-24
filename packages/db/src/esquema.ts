import {sql} from 'drizzle-orm';
import {index, jsonb, pgEnum, pgTable, real, text, timestamp, uniqueIndex, uuid} from 'drizzle-orm/pg-core';

// Tablas de la primera etapa. Usuarios, pagos, créditos, prendas compradas, votos y reportes
// llegan con sus pantallas; entonces "sesiones" se enlaza al usuario.

const creado = () => timestamp('creado', {withTimezone: true}).notNull().defaultNow();

export const sesiones = pgTable('sesiones', {
  id: uuid('id').primaryKey().defaultRandom(),
  creado: creado(),
});

export const personajes = pgTable('personajes', {
  id: uuid('id').primaryKey().defaultRandom(),
  sesionId: uuid('sesion_id').notNull().unique().references(() => sesiones.id, {onDelete: 'cascade'}),
  diseno: jsonb('diseno').notNull(),
  actualizado: timestamp('actualizado', {withTimezone: true}).notNull().defaultNow(),
});

export const estadoRender = pgEnum('estado_render', ['en_cola', 'procesando', 'listo', 'fallido']);

export const renders = pgTable(
  'renders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    sesionId: uuid('sesion_id').notNull().references(() => sesiones.id, {onDelete: 'cascade'}),
    historia: text('historia').notNull(),
    // Copia exacta de los datos con los que se hizo, y su huella para no repetir un video igual.
    datos: jsonb('datos').notNull(),
    huella: text('huella').notNull(),
    estado: estadoRender('estado').notNull().default('en_cola'),
    progreso: real('progreso').notNull().default(0),
    error: text('error'),
    creado: creado(),
    terminado: timestamp('terminado', {withTimezone: true}),
  },
  (t) => [
    index('renders_sesion_huella').on(t.sesionId, t.huella),
    // Un solo adelanto a la vez por persona, aunque toque el botón dos veces.
    uniqueIndex('renders_uno_activo').on(t.sesionId).where(sql`${t.estado} in ('en_cola', 'procesando')`),
  ],
);

export type Render = typeof renders.$inferSelect;
