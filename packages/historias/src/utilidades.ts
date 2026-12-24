import {staticFile} from 'remotion';
import type {PropsHistoria} from './esquema';

// Una imagen puede venir como URL (https://..., data:...) o como archivo de la carpeta public/.
export const resolverImagen = (src: string): string => {
  if (/^(https?:|data:|blob:)/.test(src)) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, ''));
};

// Cambia {protagonista} y {amigo} por los nombres reales.
export const rellenar = (texto: string, props: PropsHistoria): string =>
  texto
    .replace(/\{protagonista\}/g, props.protagonista.nombre)
    .replace(/\{amigo\}/g, props.amigo.nombre);

export const FPS = 30;

// Duración de cada parte, en fotogramas (30 = 1 segundo).
export const TIEMPOS = {
  intro: 90,
  calle: 270,
  puerta: 270,
  oscuro: 330,
  sorpresa: 300,
  final: 120,
} as const;

export const DURACION_TOTAL = Object.values(TIEMPOS).reduce((a, b) => a + b, 0);
