import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {Cuarto, Linterna} from '../componentes/Fondos';
import {PersonajeBloque} from '../componentes/PersonajeBloque';
import {Gato} from '../componentes/Gato';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Escena, Onomatopeya} from '../componentes/Escena';
import {rellenar} from '../utilidades';
import {FUENTE_TITULO} from '../fuentes';

// Escena 3: adentro, a oscuras. Unos ojos brillan en la esquina.
export const Escena3Oscuro: React.FC<{props: PropsHistoria}> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.mirando, props), inicio: 150, fin: 262, hablante: 'protagonista'},
  ];
  const luzX = interpolate(frame, [0, 90, 150, 330], [300, 620, 470, 520], {extrapolateRight: 'clamp'});
  const luzY = interpolate(frame, [0, 90, 150], [1200, 1100, 1250], {extrapolateRight: 'clamp'});
  const ojos = interpolate(frame, [120, 135], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tamanoOjos = interpolate(frame, [135, 300], [1, 1.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sacudida = frame > 268 ? Math.sin(frame * 3) * 14 : 0;

  return (
    <Escena zoomDesde={1} zoomHasta={1.18} origen="70% 70%">
      <AbsoluteFill style={{transform: `translate(${sacudida}px, ${-sacudida / 2}px)`}}>
        <Cuarto neon={neon} encendido={0} />
        <PersonajeBloque
          personaje={p}
          x={110}
          y={1650}
          colorNeon={neon}
          linterna
          temblando={frame > 135}
          hablando={estaHablando(lineas, 'protagonista', frame)}
          mirada={1}
        />
        <Linterna x={luzX} y={luzY} />
        <AbsoluteFill style={{opacity: ojos}}>
          <Gato x={710} y={1430} soloOjos ojosBrillantes tamanoOjos={tamanoOjos} />
        </AbsoluteFill>
        <Onomatopeya texto="¡AAAH!" inicio={266} fin={330} x={540} y={1000} color={neon} fuente={FUENTE_TITULO} tamano={190} />
        <Dialogos lineas={lineas} />
      </AbsoluteFill>
    </Escena>
  );
};
