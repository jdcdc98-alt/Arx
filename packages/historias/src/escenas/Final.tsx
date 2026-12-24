import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {CieloNoche, Suelo} from '../componentes/Fondos';
import {PersonajeBloque} from '../componentes/PersonajeBloque';
import {Gato} from '../componentes/Gato';
import {Escena} from '../componentes/Escena';
import {FUENTE_TEXTO, FUENTE_TITULO} from '../fuentes';
import {rellenar} from '../utilidades';

// Cierre: la pregunta que deja con ganas de la parte 2.
export const Final: React.FC<{props: PropsHistoria}> = ({props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const neon = props.colorNeon;
  const entrada = spring({frame, fps, config: {damping: 11}});
  const seguir = interpolate(frame, [30, 45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const parpadeo = Math.sin(frame / 2.5) > 0.92 ? 0.4 : 1;
  return (
    <Escena zoomDesde={1} zoomHasta={1.04}>
      <CieloNoche neon={neon} />
      <Suelo neon={neon} />
      <AbsoluteFill style={{alignItems: 'center', top: 430}}>
        <div
          style={{
            fontFamily: FUENTE_TITULO,
            fontSize: 108,
            lineHeight: 1.08,
            textAlign: 'center',
            padding: '0 60px',
            color: '#ffffff',
            transform: `scale(${entrada})`,
            opacity: parpadeo,
            textShadow: `0 0 24px ${neon}, 0 0 70px ${neon}, 0 8px 0 #0b0614`,
          }}
        >
          {rellenar(props.textoFinal, props)}
        </div>
        <div
          style={{
            marginTop: 50,
            fontFamily: FUENTE_TEXTO,
            fontWeight: 900,
            fontSize: 58,
            color: '#0b0614',
            background: '#39ff88',
            padding: '8px 36px',
            borderRadius: 16,
            opacity: seguir,
            boxShadow: '0 0 30px #39ff88',
          }}
        >
          {rellenar(props.textoSeguir, props)}
        </div>
      </AbsoluteFill>
      <PersonajeBloque personaje={props.protagonista} x={90} y={1650} escala={1.3} colorNeon={neon} temblando mirada={1} />
      <PersonajeBloque personaje={props.amigo} x={360} y={1650} escala={1.3} colorNeon={neon} temblando mirada={1} semilla={3} />
      <Gato x={720} y={1650} escala={1.2} ojosBrillantes />
    </Escena>
  );
};
