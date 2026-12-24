import sharp from 'sharp';
import type {Diseno} from '@arx/personaje';

export type LecturaFoto = {
  sugerencia: Partial<Diseno>;
  // Los campos que salieron de la foto, para que el cliente sepa qué revisar.
  leidos: (keyof Diseno)[];
  simulada: boolean;
};

// La IA que mira la foto vive detrás de esta interfaz. La foto llega en memoria y nunca se guarda.
export interface LectorDeFoto {
  leer(foto: Buffer): Promise<LecturaFoto>;
}

export class FotoNoValida extends Error {}

const hex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

// Versión de prueba: no reconoce a nadie. Solo mide colores en tres zonas (arriba pelo, centro piel, abajo ropa).
export class LectorSimulado implements LectorDeFoto {
  async leer(foto: Buffer): Promise<LecturaFoto> {
    let datos: Buffer;
    const N = 60;
    try {
      const imagen = sharp(foto, {limitInputPixels: 50_000_000});
      const {format} = await imagen.metadata();
      if (!format || !['jpeg', 'png', 'webp', 'heif'].includes(format)) throw new Error(format);
      datos = await imagen.rotate().resize(N, N, {fit: 'cover'}).removeAlpha().toColourspace('srgb').raw().toBuffer();
    } catch {
      throw new FotoNoValida('No pudimos abrir esa imagen. Prueba con una foto JPG, PNG o WebP.');
    }
    // Mediana de cada canal: aguanta fondos y sombras mejor que el promedio.
    const zona = (x0: number, x1: number, y0: number, y1: number) => {
      const canales: number[][] = [[], [], []];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let c = 0; c < 3; c++) canales[c].push(datos[(y * N + x) * 3 + c]);
      const [r, g, b] = canales.map((v) => v.sort((a, z) => a - z)[v.length >> 1]);
      return hex(r, g, b);
    };
    return {
      sugerencia: {colorPelo: zona(22, 38, 6, 13), colorPiel: zona(24, 36, 24, 34), colorCamisa: zona(18, 42, 50, 59)},
      leidos: ['colorPelo', 'colorPiel', 'colorCamisa'],
      simulada: true,
    };
  }
}
