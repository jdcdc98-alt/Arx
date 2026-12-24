import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {esquemaAspecto} from '@arx/personaje';

// Todo lo que el cliente puede cambiar vive aquí.
// La página web solo tiene que mandar un objeto con esta forma.

export const esquemaPersonaje = z.object({
  nombre: z.string().min(1).max(14),
  // URL de la imagen que subió el cliente (https://...), o un archivo dentro de la carpeta public/.
  // Si se deja vacío, se dibuja la cara de bloques.
  imagen: z.string(),
  // "cara": la imagen va en la cabeza del personaje.
  // "completo": la imagen reemplaza al personaje entero.
  modoImagen: z.enum(['cara', 'completo']),
  colorPiel: zColor(),
  colorPelo: zColor(),
  colorCamisa: zColor(),
  colorPantalon: zColor(),
  // Estilo, pelo, ojos, ropa y accesorios (los usa la versión 3D completa). Sin esto se ve el personaje clásico.
  aspecto: esquemaAspecto.optional(),
});

export const esquemaHistoria = z.object({
  titulo: z.string().max(40),
  subtitulo: z.string().max(30),
  colorNeon: zColor(),
  protagonista: esquemaPersonaje,
  amigo: esquemaPersonaje,
  // Puedes escribir {protagonista} o {amigo} y se cambia por el nombre.
  dialogos: z.object({
    reto: z.string().max(70),
    acepta: z.string().max(70),
    ruido: z.string().max(70),
    niega: z.string().max(70),
    mirando: z.string().max(70),
    sorpresa: z.string().max(70),
    remate: z.string().max(70),
    misterio: z.string().max(70),
  }),
  textoFinal: z.string().max(60),
  textoSeguir: z.string().max(40),
});

export type Personaje = z.infer<typeof esquemaPersonaje>;
export type PropsHistoria = z.infer<typeof esquemaHistoria>;
export type ClaveDialogo = keyof PropsHistoria['dialogos'];

export const propsPorDefecto: PropsHistoria = {
  titulo: 'El reto de medianoche',
  subtitulo: 'Parte 1',
  colorNeon: '#ff2bd6',
  protagonista: {
    nombre: 'Kai',
    imagen: '',
    modoImagen: 'cara',
    colorPiel: '#f2c49b',
    colorPelo: '#1b1030',
    colorCamisa: '#7b2cff',
    colorPantalon: '#1f2a44',
  },
  amigo: {
    nombre: 'Lumi',
    imagen: '',
    modoImagen: 'cara',
    colorPiel: '#c98a5e',
    colorPelo: '#ff2bd6',
    colorCamisa: '#00e5ff',
    colorPantalon: '#2b1640',
  },
  dialogos: {
    reto: 'Te reto a entrar a la casa abandonada.',
    acepta: '¿A medianoche? Eso es fácil.',
    ruido: '...¿Escuchaste eso?',
    niega: 'Yo no escuché nada. Sigue, sigue.',
    mirando: '{amigo}... algo me está mirando.',
    sorpresa: '¿Un gato? ¿EN SERIO?',
    remate: 'Te dije que era fácil.',
    misterio: 'Oye... ¿y quién prendió la luz?',
  },
  textoFinal: '¿Quién prendió la luz?',
  textoSeguir: 'Parte 2 muy pronto',
};
