// Proceso aparte que genera un MP4. Lo lanza la página (packages/servicios/src/render.ts).
// Uso: node render.mjs pedido.json   ->  escribe una línea JSON por avance.
import {renderMedia, selectComposition} from '@remotion/renderer';
import {readFile, rename, rm} from 'node:fs/promises';
import {empaquetar, opcionesNavegador} from './comun.mjs';

const {composicion, inputProps, salida, escala} = JSON.parse(await readFile(process.argv[2], 'utf8'));
const avisar = (o) => process.stdout.write(`${JSON.stringify(o)}\n`);
const parcial = salida.replace(/\.mp4$/, '.parcial.mp4');
let serveUrl;
try {
  avisar({progreso: 0.02});
  serveUrl = await empaquetar();
  avisar({progreso: 0.05});
  const composition = await selectComposition({serveUrl, id: composicion, inputProps, ...opcionesNavegador, logLevel: 'error'});
  let ultimo = 0;
  await renderMedia({
    serveUrl,
    composition,
    inputProps,
    codec: 'h264',
    imageFormat: 'jpeg',
    scale: escala,
    muted: true,
    outputLocation: parcial,
    concurrency: Number(process.env.ARX_CONCURRENCIA) || null,
    ...opcionesNavegador,
    logLevel: 'error',
    onProgress: ({progress}) => {
      const progreso = Math.floor((0.05 + progress * 0.94) * 100) / 100;
      if (progreso > ultimo) avisar({progreso: (ultimo = progreso)});
    },
  });
  // El archivo final solo aparece cuando está completo.
  await rename(parcial, salida);
  avisar({listo: true});
} catch (e) {
  await rm(parcial, {force: true});
  avisar({error: e instanceof Error ? e.message : String(e)});
  process.exitCode = 1;
} finally {
  if (serveUrl) await rm(serveUrl, {recursive: true, force: true});
}
