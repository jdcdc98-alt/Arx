import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// Envuelve cada escena: aparece y desaparece suave y hace un zoom lento de cámara.
export const Escena: React.FC<{
  children: React.ReactNode;
  zoomDesde?: number;
  zoomHasta?: number;
  origen?: string;
}> = ({children, zoomDesde = 1, zoomHasta = 1.06, origen = '50% 65%'}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const opacidad = interpolate(frame, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoom = interpolate(frame, [0, durationInFrames], [zoomDesde, zoomHasta]);
  return (
    <AbsoluteFill style={{opacity: opacidad, backgroundColor: '#05010f'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: origen}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// Texto de efecto de sonido ("CRIIIC", "AAAH").
export const Onomatopeya: React.FC<{
  texto: string;
  inicio: number;
  fin: number;
  x: number;
  y: number;
  color: string;
  fuente: string;
  tamano?: number;
  giro?: number;
}> = ({texto, inicio, fin, x, y, color, fuente, tamano = 150, giro = -8}) => {
  const frame = useCurrentFrame();
  if (frame < inicio || frame >= fin) {
    return null;
  }
  const local = frame - inicio;
  const escala = interpolate(local, [0, 5, 10], [0.3, 1.15, 1], {extrapolateRight: 'clamp'});
  const temblor = Math.sin(local * 3) * 5;
  return (
    <div
      style={{
        position: 'absolute',
        left: x + temblor,
        top: y,
        transform: `translate(-50%, -50%) rotate(${giro}deg) scale(${escala})`,
        fontFamily: fuente,
        fontSize: tamano,
        color,
        WebkitTextStroke: '5px #0b0614',
        paintOrder: 'stroke fill',
        textShadow: `0 0 40px ${color}`,
        whiteSpace: 'nowrap',
      }}
    >
      {texto}
    </div>
  );
};
