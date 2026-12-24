// Genera los videos de la página de inicio (apps/web/public/videos). Tarda unos minutos.
// Uso: npm run videos            (todos)
//      npm run videos -- ejemplo (solo uno: ancha, alta o ejemplo)
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {mkdir, rm} from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {empaquetar, opcionesNavegador, RAIZ} from './comun.mjs';

const destino = path.resolve(RAIZ, '../../apps/web/public/videos');
const VIDEOS = [
  {archivo: 'ancha', id: 'PortadaAncha', cartel: 120, scale: 0.8, crf: 27},
  {archivo: 'alta', id: 'PortadaAlta', cartel: 120, scale: 0.8, crf: 27},
  // Un adelanto igual al que recibe el cliente, con su marca de agua.
  {archivo: 'ejemplo', id: 'AdelantoEjemplo', cartel: 200, scale: 0.5, crf: 27},
];
const pedido = process.argv[2];
await mkdir(destino, {recursive: true});
const serveUrl = await empaquetar();
for (const {archivo, id, cartel, scale, crf} of VIDEOS.filter((v) => !pedido || v.archivo === pedido)) {
  const comunes = {serveUrl, inputProps: {}, ...opcionesNavegador, logLevel: 'error'};
  const composition = await selectComposition({...comunes, id});
  await renderMedia({...comunes, composition, codec: 'h264', imageFormat: 'jpeg', scale, crf, x264Preset: 'slow', muted: true, concurrency: Number(process.env.ARX_CONCURRENCIA) || null, outputLocation: path.join(destino, `${archivo}.mp4`)});
  const {buffer} = await renderStill({...comunes, composition, frame: cartel, scale, imageFormat: 'png'});
  await sharp(buffer).webp({quality: 80}).toFile(path.join(destino, `${archivo}.webp`));
  console.log(`${archivo} listo`);
}
await rm(serveUrl, {recursive: true, force: true});
