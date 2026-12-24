import {z} from 'zod';
import {CATALOGO, ESTILOS, type Ranura} from './catalogo';

const color = z.string().regex(/^#[0-9a-f]{6}$/i, 'Color no válido');
const una = <R extends Ranura>(r: R) => {
  type Id = (typeof CATALOGO)[R][number]['id'];
  return z.enum(CATALOGO[r].map((o) => o.id) as [Id, ...Id[]]);
};

// La parte del personaje que la plantilla original no tenía.
export const esquemaAspecto = z.object({
  estilo: z.enum(ESTILOS.map((e) => e.id) as [(typeof ESTILOS)[number]['id'], ...(typeof ESTILOS)[number]['id'][]]),
  pelo: una('pelo'),
  ojos: una('ojos'),
  prenda: una('prenda'),
  pantalon: una('pantalon'),
  cabeza: una('cabeza'),
  cara: una('cara'),
  cuello: una('cuello'),
  espalda: una('espalda'),
  colorOjos: color,
  colorDetalle: color,
});
export type Aspecto = z.infer<typeof esquemaAspecto>;
export type Estilo = Aspecto['estilo'];

// Sin "aspecto", el personaje se ve exactamente como en la plantilla original.
export const ASPECTO_CLASICO: Aspecto = {
  estilo: 'bloques',
  pelo: 'corto',
  ojos: 'clasicos',
  prenda: 'camiseta',
  pantalon: 'largo',
  cabeza: 'ninguno',
  cara: 'ninguno',
  cuello: 'ninguno',
  espalda: 'ninguno',
  colorOjos: '#140b22',
  colorDetalle: '#ff2bd6',
};

// Lo que el cliente arma en el creador.
export const esquemaDiseno = esquemaAspecto.extend({
  nombre: z
    .string()
    .trim()
    .min(1, 'Ponle un nombre a tu personaje.')
    .max(14, 'El nombre puede tener hasta 14 letras.')
    .regex(/^[\p{L}\p{M}\p{N} .'-]+$/u, 'Usa solo letras, números, espacios, puntos o guiones.'),
  colorPiel: color,
  colorPelo: color,
  colorCamisa: color,
  colorPantalon: color,
});
export type Diseno = z.infer<typeof esquemaDiseno>;

export const DISENO_INICIAL: Diseno = {
  ...ASPECTO_CLASICO,
  nombre: '',
  pelo: 'flequillo',
  prenda: 'sudadera',
  colorPiel: '#f2c49b',
  colorPelo: '#1b1030',
  colorOjos: '#8a2be2',
  colorCamisa: '#7b2cff',
  colorPantalon: '#1f2a44',
};

// Del creador a los datos que entiende la plantilla. La foto nunca entra al video.
export const aPersonaje = ({nombre, colorPiel, colorPelo, colorCamisa, colorPantalon, ...aspecto}: Diseno) => ({
  nombre,
  imagen: '',
  modoImagen: 'cara' as const,
  colorPiel,
  colorPelo,
  colorCamisa,
  colorPantalon,
  aspecto,
});
