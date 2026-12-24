import sharp from 'sharp';
import {expect, it} from 'vitest';
import {FotoNoValida, LectorSimulado} from './foto';

it('lee los colores de pelo, piel y ropa', async () => {
  const franja = (alto: number, background: string) => ({create: {width: 300, height: alto, channels: 3 as const, background}});
  const foto = await sharp(franja(300, '#c98a5e'))
    .composite([
      {input: await sharp(franja(80, '#3b1f0e')).png().toBuffer(), top: 0, left: 0},
      {input: await sharp(franja(80, '#0f7c8c')).png().toBuffer(), top: 220, left: 0},
    ])
    .png()
    .toBuffer();
  const {sugerencia, simulada} = await new LectorSimulado().leer(foto);
  expect(simulada).toBe(true);
  expect(sugerencia).toEqual({colorPelo: '#3b1f0e', colorPiel: '#c98a5e', colorCamisa: '#0f7c8c'});
});

it('rechaza lo que no es una foto', async () => {
  await expect(new LectorSimulado().leer(Buffer.from('hola'))).rejects.toBeInstanceOf(FotoNoValida);
  await expect(new LectorSimulado().leer(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'))).rejects.toBeInstanceOf(FotoNoValida);
});
