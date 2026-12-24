import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FUENTE_TEXTO} from '../fuentes';

// Una línea de diálogo: quién habla, en qué fotograma empieza y termina.
export type Linea = {
  quien: string; // nombre que se muestra
  color: string; // color de la etiqueta del nombre
  texto: string;
  inicio: number;
  fin: number;
  hablante?: 'protagonista' | 'amigo' | 'gato';
};

const CUADROS_POR_LETRA = 1.1;

export const duracionEscritura = (texto: string) => Math.ceil(texto.length * CUADROS_POR_LETRA);

// ¿Está hablando este personaje ahora mismo? (para mover la boca)
export const estaHablando = (lineas: Linea[], hablante: Linea['hablante'], frame: number) =>
  lineas.some(
    (l) => l.hablante === hablante && frame >= l.inicio && frame < l.inicio + duracionEscritura(l.texto) + 6,
  );

// Con ropa muy oscura, la etiqueta del nombre lleva letra blanca para que se lea.
const esMuyOscuro = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.1;
};

// Subtítulo grande estilo TikTok, con efecto de máquina de escribir.
export const Dialogos: React.FC<{lineas: Linea[]; top?: number}> = ({lineas, top = 360}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const linea = lineas.find((l) => frame >= l.inicio && frame < l.fin);
  if (!linea) {
    return null;
  }
  const local = frame - linea.inicio;
  const letras = Math.floor(local / CUADROS_POR_LETRA);
  const visible = linea.texto.slice(0, letras);
  const entrada = spring({frame: local, fps, config: {damping: 12, mass: 0.6}});
  const salida = interpolate(frame, [linea.fin - 6, linea.fin], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 70,
        right: 70,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: salida,
        transform: `scale(${0.85 + entrada * 0.15})`,
        fontFamily: FUENTE_TEXTO,
      }}
    >
      <div
        style={{
          background: linea.color,
          color: esMuyOscuro(linea.color) ? '#ffffff' : '#0b0614',
          fontWeight: 900,
          fontSize: 44,
          padding: '6px 26px',
          borderRadius: 14,
          marginBottom: 18,
          boxShadow: `0 0 24px ${linea.color}`,
          textTransform: 'uppercase',
          letterSpacing: 2,
        }}
      >
        {linea.quien}
      </div>
      <div
        style={{
          color: '#ffffff',
          fontWeight: 900,
          fontSize: 74,
          lineHeight: 1.12,
          textAlign: 'center',
          minHeight: 170,
          WebkitTextStroke: '3px #0b0614',
          paintOrder: 'stroke fill',
          textShadow: '0 6px 0 #0b0614, 0 0 30px rgba(0,0,0,0.8)',
        }}
      >
        {visible}
        {/* El resto del texto ocupa su espacio para que no salten las líneas */}
        <span style={{opacity: 0}}>{linea.texto.slice(letras)}</span>
      </div>
    </div>
  );
};
