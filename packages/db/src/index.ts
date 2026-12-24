import {PGlite} from '@electric-sql/pglite';
import {drizzle, type PgliteDatabase} from 'drizzle-orm/pglite';
import {migrate} from 'drizzle-orm/pglite/migrator';
import {mkdir} from 'node:fs/promises';
import * as esquema from './esquema';

export * from './esquema';
export type BaseDatos = PgliteDatabase<typeof esquema>;

// Postgres dentro del propio proceso, guardado en una carpeta. En la nube se cambia solo esta función.
export const abrirBase = async (carpeta: string | undefined, migraciones: string): Promise<BaseDatos> => {
  if (carpeta) await mkdir(carpeta, {recursive: true});
  const db = drizzle(new PGlite(carpeta), {schema: esquema});
  await migrate(db, {migrationsFolder: migraciones});
  return db;
};
