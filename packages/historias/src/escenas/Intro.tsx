import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {CieloNoche, Ciudad, Suelo} from '../componentes/Fondos';
import {PersonajeBloque} from '../componentes/PersonajeBloque';
import {Escena} from '../componentes/Escena';
import {FUENTE_TEXTO, FUENTE_TITULO} from '../fuentes';

export const Intro: React.FC<{props: PropsHistoria}> = ({props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const neon = props.colorNeon;
  const entrada = spring({frame, fps, config: {damping: 10}});
  const parpadeo = frame > 18 && frame < 24 && frame % 2 ? 0.25 : 1;
  const sub = interpolate(frame, [25, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const Etiqueta: React.FC<{texto: string; x: number; color: string}> = ({texto, x, color}) => (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: 1690,
        width: 320,
        textAlign: 'center',
        fontFamily: FUENTE_TEXTO,
        fontWeight: 900,
        fontSize: 54,
        color: '#ffffff',
        textShadow: `0 0 20px ${color}, 0 4px 0 #0b0614`,
        opacity: sub,
      }}
    >
      {texto}
    </div>
  );

  return (
    <Escena zoomDesde={1.08} zoomHasta={1}>
      <CieloNoche neon={neon} />
      <Ciudad neon={neon} />
      <Suelo neon={neon} />
      <AbsoluteFill style={{alignItems: 'center', top: 470}}>
        <div
          style={{
            fontFamily: FUENTE_TITULO,
            fontSize: 112,
            lineHeight: 1.05,
            textAlign: 'center',
            color: '#ffffff',
            padding: '0 60px',
            transform: `scale(${entrada})`,
            opacity: parpadeo,
            textShadow: `0 0 20px ${neon}, 0 0 60px ${neon}, 0 8px 0 #0b0614`,
          }}
        >
          {props.titulo}
        </div>
        <div
          style={{
            marginTop: 30,
            fontFamily: FUENTE_TEXTO,
            fontWeight: 900,
            fontSize: 60,
            color: '#0b0614',
            background: '#00e5ff',
            padding: '6px 34px',
            borderRadius: 16,
            opacity: sub,
            boxShadow: '0 0 30px #00e5ff',
          }}
        >
          {props.subtitulo}
        </div>
      </AbsoluteFill>
      <PersonajeBloque personaje={props.protagonista} x={170} y={1650} colorNeon={neon} mirada={1} />
      <PersonajeBloque
        personaje={props.amigo}
        x={590}
        y={1650}
        colorNeon={neon}
        mirada={-1}
        saludando
        semilla={3}
      />
      <Etiqueta texto={props.protagonista.nombre} x={170} color={props.protagonista.colorCamisa} />
      <Etiqueta texto={props.amigo.nombre} x={590} color={props.amigo.colorCamisa} />
    </Escena>
  );
};
