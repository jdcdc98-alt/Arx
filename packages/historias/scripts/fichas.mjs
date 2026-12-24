// Genera las miniaturas del creador (apps/web/public/fichas) y los personajes de la portada.
// Uso: npm run fichas            (todo)
//      npm run fichas -- anime   (solo un estilo: bloques, anime, robot o portada)
import {renderFrames, renderStill, selectComposition} from '@remotion/renderer';
import {mkdir, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import {FICHAS} from '../../personaje/src/catalogo.ts';
import {empaquetar, opcionesNavegador, RAIZ} from './comun.mjs';

const destino = path.resolve(RAIZ, '../../apps/web/public');
const pedido = process.argv[2];
const indices = FICHAS.map((f, i) => ({...f, i})).filter((f) => !pedido || f.estilo === pedido);
const serveUrl = await empaquetar();
const comunes = {serveUrl, imageFormat: 'png', ...opcionesNavegador, logLevel: 'error'};

if (indices.length) {
  const temporal = path.join(tmpdir(), `arx-fichas-${process.pid}`);
  await mkdir(temporal, {recursive: true});
  const composition = await selectComposition({serveUrl, id: 'Fichas', ...opcionesNavegador});
  await renderFrames({...comunes, composition, inputProps: {}, outputDir: temporal, concurrency: null, frameRange: [indices[0].i, indices.at(-1).i], onStart: () => {}, onFrameUpdate: () => {}});
  const cuadros = (await readdir(temporal)).filter((f) => f.endsWith('.png')).sort();
  await Promise.all(
    indices.map(async ({estilo, ranura, opcion}, i) => {
      await mkdir(path.join(destino, 'fichas', estilo), {recursive: true});
      await sharp(path.join(temporal, cuadros[i])).webp({quality: 82}).toFile(path.join(destino, 'fichas', estilo, `${ranura}-${opcion}.webp`));
    }),
  );
  await rm(temporal, {recursive: true});
  console.log(`${cuadros.length} miniaturas`);
}

if (!pedido || pedido === 'portada') {
  const base = {pelo: 'flequillo', ojos: 'felinos', prenda: 'exilio', pantalon: 'largo', cabeza: 'aureola', cara: 'lagrimas', cuello: 'cadena', espalda: 'alas', colorPiel: '#f2c49b', colorPelo: '#efe6f3', colorOjos: '#ff1a3c', colorCamisa: '#4a2f7d', colorPantalon: '#2b2240', colorDetalle: '#ff2bd6', nombre: 'Caído'};
  const portada = [
    {archivo: 'bloques', giro: 0.35, diseno: {...base, estilo: 'bloques'}},
    {archivo: 'anime', giro: 0, diseno: {...base, estilo: 'anime'}},
    {archivo: 'robot', giro: -0.35, diseno: {...base, estilo: 'robot', colorPiel: '#b9c2d6'}},
  ];
  await mkdir(path.join(destino, 'portada'), {recursive: true});
  await Promise.all(
    portada.map(async ({archivo, ...props}) => {
      const inputProps = {...props, encuadre: {y: 2.2, alto: 5.2}};
      const composition = await selectComposition({serveUrl, id: 'Escaparate', inputProps, ...opcionesNavegador});
      const {buffer} = await renderStill({...comunes, composition, inputProps, frame: 12});
      await sharp(buffer).webp({quality: 86}).toFile(path.join(destino, 'portada', `${archivo}.webp`));
    }),
  );
  // Personajes de muestra: en la galería de la portada y como punto de partida en el creador.
  await mkdir(path.join(destino, 'galeria'), {recursive: true});
  const galeria = await selectComposition({serveUrl, id: 'Galeria', ...opcionesNavegador});
  await renderFrames({
    ...comunes, composition: galeria, inputProps: {}, outputDir: null, concurrency: null, onStart: () => {}, onFrameUpdate: () => {},
    onFrameBuffer: async (buffer, i) => {
      const {defaultProps} = galeria;
      await sharp(buffer).webp({quality: 84}).toFile(path.join(destino, 'galeria', `${defaultProps.ids[i]}.webp`));
    },
  });
  // Portada de la historia: la casa, antes de que se abra la puerta.
  const composition = await selectComposition({serveUrl, id: 'HistoriaCompleta3D', ...opcionesNavegador});
  const {buffer} = await renderStill({...comunes, composition, inputProps: {}, frame: 385});
  await mkdir(path.join(destino, 'historias'), {recursive: true});
  await sharp(buffer).resize(640).webp({quality: 82}).toFile(path.join(destino, 'historias', 'reto-medianoche.webp'));
  console.log('portada lista');
}
await rm(serveUrl, {recursive: true, force: true});
