import 'server-only';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {cookies} from 'next/headers';
import {and, asc, desc, eq, inArray} from 'drizzle-orm';
import {abrirBase, personajes, renders, sesiones, type BaseDatos, type Render} from '@arx/db';
import {aPersonaje, buscarHistoria, esquemaDiseno, type Diseno, type Historia} from '@arx/personaje';
import {LectorSimulado, RenderLocal, revisarTextos, type LectorDeFoto, type Renderizador} from '@arx/servicios';

// Todo lo que depende del entorno se elige aquí. Para pasar a la nube se cambian estas piezas.
const RAIZ = process.env.ARX_RAIZ ?? path.resolve(process.cwd(), '../..');
const DATOS = process.env.ARX_DATOS ?? path.join(RAIZ, '.datos');
export const lectorDeFoto: LectorDeFoto = new LectorSimulado();
const renderizador: Renderizador = new RenderLocal(RAIZ);

// Súbelo cuando cambie la escena del adelanto, para no reutilizar videos viejos.
const VERSION_ADELANTO = 1;

// "globalThis" sobrevive a las recargas de Next en desarrollo.
const global = globalThis as typeof globalThis & {arx?: {db?: Promise<BaseDatos>; cola?: Promise<void>}};
const estado = (global.arx ??= {});

export const base = () => {
  estado.db ??= abrirBase(path.join(DATOS, 'postgres'), path.join(RAIZ, 'packages/db/migraciones'))
    .then(async (db) => {
      // Lo que quedó a medias si se cerró el programa vuelve a la cola.
      await db.update(renders).set({estado: 'en_cola', progreso: 0}).where(eq(renders.estado, 'procesando'));
      setTimeout(atenderCola, 0);
      return db;
    })
    .catch((e) => {
      estado.db = undefined;
      throw e;
    });
  return estado.db;
};

// ---------- Sesión local (después será la cuenta) ----------
const COOKIE = 'arx_sesion';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const esId = (t: string) => UUID.test(t);

export const sesionActual = async () => {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id || !esId(id)) return null;
  const [s] = await (await base()).select().from(sesiones).where(eq(sesiones.id, id));
  return s?.id ?? null;
};

export const sesionONueva = async () => {
  const actual = await sesionActual();
  if (actual) return actual;
  const [s] = await (await base()).insert(sesiones).values({}).returning();
  (await cookies()).set(COOKIE, s.id, {httpOnly: true, sameSite: 'lax', secure: process.env.ARX_HTTPS === '1', path: '/', maxAge: 60 * 60 * 24 * 90});
  return s.id;
};

// ---------- Personaje ----------
export const personajeGuardado = async (): Promise<Diseno | null> => {
  const sesionId = await sesionActual();
  if (!sesionId) return null;
  const [p] = await (await base()).select().from(personajes).where(eq(personajes.sesionId, sesionId));
  const leido = esquemaDiseno.safeParse(p?.diseno);
  return leido.success ? leido.data : null;
};

export const guardarPersonaje = async (diseno: Diseno) => {
  const sesionId = await sesionONueva();
  const actualizado = new Date();
  await (await base()).insert(personajes).values({sesionId, diseno}).onConflictDoUpdate({target: personajes.sesionId, set: {diseno, actualizado}});
};

export const avisoDeNombre = (nombre: string) => {
  const r = revisarTextos({nombre});
  return r.permitido ? null : `“${r.termino}” es un nombre famoso o un personaje con dueño. Ponle un nombre tuyo.`;
};

// ---------- Adelantos ----------
export const rutaVideo = (id: string) => path.join(DATOS, 'videos', `${id}.mp4`);

export const adelantoPropio = async (id: string): Promise<Render | null> => {
  const sesionId = await sesionActual();
  if (!sesionId || !esId(id)) return null;
  const [r] = await (await base()).select().from(renders).where(and(eq(renders.id, id), eq(renders.sesionId, sesionId)));
  return r ?? null;
};

export const pedirAdelanto = async (historia: Historia, diseno: Diseno): Promise<{id: string; ocupado: boolean}> => {
  const sesionId = await sesionONueva();
  const db = await base();
  // Lo que no va aquí (Lumi, diálogos) sale de los valores por defecto de la plantilla.
  const datos = {protagonista: aPersonaje(diseno)};
  const huella = createHash('sha256').update(JSON.stringify([VERSION_ADELANTO, historia.id, datos])).digest('hex');

  const [igual] = await db
    .select()
    .from(renders)
    .where(and(eq(renders.sesionId, sesionId), eq(renders.huella, huella), inArray(renders.estado, ['listo', 'en_cola', 'procesando'])))
    .orderBy(desc(renders.creado))
    .limit(1);
  if (igual) return {id: igual.id, ocupado: false};

  const [nuevo] = await db.insert(renders).values({sesionId, historia: historia.id, datos, huella}).onConflictDoNothing().returning();
  if (nuevo) {
    atenderCola();
    return {id: nuevo.id, ocupado: false};
  }
  const [activo] = await db.select().from(renders).where(and(eq(renders.sesionId, sesionId), inArray(renders.estado, ['en_cola', 'procesando'])));
  if (!activo) return pedirAdelanto(historia, diseno); // terminó justo en medio
  return {id: activo.id, ocupado: true};
};

// Un render a la vez: cada uno ya usa varios núcleos.
function atenderCola() {
  estado.cola ??= vaciarCola()
    .catch((e) => console.error('[adelantos] la cola se detuvo:', e))
    .finally(() => (estado.cola = undefined));
}

async function vaciarCola() {
  const db = await base();
  for (;;) {
    const [r] = await db.select().from(renders).where(eq(renders.estado, 'en_cola')).orderBy(asc(renders.creado)).limit(1);
    if (!r) return;
    const cambiar = (c: Partial<Render>) => db.update(renders).set(c).where(eq(renders.id, r.id));
    try {
      await cambiar({estado: 'procesando'});
      const historia = buscarHistoria(r.historia);
      if (!historia) throw new Error(`No existe la historia ${r.historia}`);
      // Los avances se guardan en orden y todos antes de marcar el final.
      let avances: Promise<unknown> = Promise.resolve();
      await renderizador.renderizar(
        {id: r.id, composicion: historia.composicionAdelanto, inputProps: r.datos as Record<string, unknown>, salida: rutaVideo(r.id), escala: 0.5},
        (progreso) => (avances = avances.then(() => cambiar({progreso})).catch(() => {})),
      );
      await avances;
      await cambiar({estado: 'listo', progreso: 1, terminado: new Date()});
    } catch (e) {
      console.error(`[adelantos] falló ${r.id}:`, e);
      await cambiar({estado: 'fallido', error: String(e).slice(0, 2000), terminado: new Date()});
    }
  }
}
