import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {esquemaHistoria, propsPorDefecto} from '../esquema';

// Datos de la historia completa (parte 1 + parte 2).
// Usa los mismos campos de la parte 1 y agrega los de la parte 2 y el monstruo.
export const esquemaCompleto = esquemaHistoria.extend({
  parte2: z.object({
    titulo: z.string().max(30),
    pasos: z.string().max(70),
    noSubir: z.string().max(70),
    rasgunos: z.string().max(70),
    grande: z.string().max(70),
    cristal: z.string().max(70),
    tocar: z.string().max(70),
    loVes: z.string().max(70),
    respuesta: z.string().max(70),
    monstruoHabla: z.string().max(70),
    victoria: z.string().max(70),
    textoFinal: z.string().max(40),
    textoSeguir: z.string().max(40),
  }),
  // Poder especial: se encuentra en el sótano y solo se usa en el final especial.
  poder: z.object({
    nombre: z.string().max(24),
    desbloqueado: z.boolean(),
    color: zColor(),
  }),
  monstruo: z.object({
    nombre: z.string().max(16),
    colorCuerpo: zColor(),
    colorDetalles: zColor(),
    colorAura: zColor(),
  }),
});

export type PropsCompletas = z.infer<typeof esquemaCompleto>;

export const propsCompletasPorDefecto: PropsCompletas = {
  ...propsPorDefecto,
  textoSeguir: 'Quédate para la parte 2',
  parte2: {
    titulo: 'Parte 2',
    pasos: '¿Escuchaste? Vino de arriba.',
    noSubir: 'Ni loco subo al ático.',
    rasgunos: '¿Eso son... rasguños?',
    grande: 'Son muy grandes para un gato.',
    cristal: '¿Qué es esa luz en el sótano?',
    tocar: 'Se siente... como electricidad.',
    loVes: '{amigo}... ¿tú también lo ves?',
    respuesta: 'Ya sé quién prendió la luz.',
    monstruoHabla: 'Por fin... alguien vino a jugar.',
    victoria: '¿Eso... lo hice yo?',
    textoFinal: 'Continuará...',
    textoSeguir: '¿Quieres la parte 3?',
  },
  poder: {
    nombre: 'Sobrecarga Final',
    desbloqueado: true,
    color: '#ffe600',
  },
  monstruo: {
    nombre: 'Umbra',
    colorCuerpo: '#0a0608',
    colorDetalles: '#ff1a3c',
    colorAura: '#8a2be2',
  },
};

export const rellenar2 = (texto: string, p: PropsCompletas) =>
  texto
    .replace(/\{protagonista\}/g, p.protagonista.nombre)
    .replace(/\{amigo\}/g, p.amigo.nombre)
    .replace(/\{monstruo\}/g, p.monstruo.nombre);
