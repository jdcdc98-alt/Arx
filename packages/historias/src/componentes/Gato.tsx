import React from 'react';
import {useCurrentFrame} from 'remotion';

// Gatito de bloques (el "monstruo" de la historia).
export const Gato: React.FC<{
  x: number;
  y: number;
  escala?: number;
  ojosBrillantes?: boolean;
  soloOjos?: boolean; // en la oscuridad solo se ven los ojos
  tamanoOjos?: number;
}> = ({x, y, escala = 1.4, ojosBrillantes = false, soloOjos = false, tamanoOjos = 1}) => {
  const frame = useCurrentFrame();
  const cola = Math.sin(frame / 6) * 14;
  const parpadeo = frame % 70 < 4 ? 0.15 : 1;
  const ancho = 200 * escala;
  const alto = 170 * escala;
  return (
    <div style={{position: 'absolute', left: x, top: y - alto, width: ancho, height: alto}}>
      <svg viewBox="0 0 200 170" width={ancho} height={alto} style={{overflow: 'visible'}}>
        {soloOjos ? null : (
        <>
        <g transform={`rotate(${cola}, 160, 120)`}>
          <rect x={155} y={40} width={18} height={85} fill="#1c1626" />
        </g>
        <rect x={60} y={90} width={110} height={70} fill="#241c31" />
        <rect x={70} y={150} width={22} height={20} fill="#1c1626" />
        <rect x={135} y={150} width={22} height={20} fill="#1c1626" />
        <rect x={20} y={40} width={90} height={80} fill="#2c2340" />
        <rect x={20} y={20} width={24} height={24} fill="#2c2340" />
        <rect x={86} y={20} width={24} height={24} fill="#2c2340" />
        <rect x={26} y={26} width={12} height={14} fill="#ff7ad9" />
        <rect x={92} y={26} width={12} height={14} fill="#ff7ad9" />
        </>
        )}
        <g transform={`translate(65, 70) scale(${tamanoOjos}) translate(-65, -70)`}>
        <rect
          x={36}
          y={62 + 8 * (1 - parpadeo)}
          width={16}
          height={16 * parpadeo}
          fill="#39ff88"
          style={{filter: ojosBrillantes ? 'drop-shadow(0 0 8px #39ff88)' : undefined}}
        />
        <rect
          x={78}
          y={62 + 8 * (1 - parpadeo)}
          width={16}
          height={16 * parpadeo}
          fill="#39ff88"
          style={{filter: ojosBrillantes ? 'drop-shadow(0 0 8px #39ff88)' : undefined}}
        />
        </g>
        {soloOjos ? null : <rect x={60} y={88} width={10} height={8} fill="#ff7ad9" />}
      </svg>
    </div>
  );
};
