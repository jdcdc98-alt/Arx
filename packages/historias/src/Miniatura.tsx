import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {PropsHistoria} from './esquema';
import {CasaAbandonada, CieloNoche, Niebla, Suelo} from './componentes/Fondos';
import {PersonajeBloque} from './componentes/PersonajeBloque';
import {FUENTE_TITULO} from './fuentes';

// Imagen de portada (para la página o para la miniatura del video).
export const Miniatura: React.FC<PropsHistoria> = (props) => (
  <AbsoluteFill>
    <CieloNoche neon={props.colorNeon} luna={false} />
    <CasaAbandonada neon={props.colorNeon} puerta={0.3} />
    <Suelo neon={props.colorNeon} />
    <Niebla />
    <PersonajeBloque personaje={props.protagonista} x={50} y={1650} colorNeon={props.colorNeon} temblando mirada={1} />
    <PersonajeBloque personaje={props.amigo} x={730} y={1650} colorNeon={props.colorNeon} mirada={-1} semilla={3} />
    <AbsoluteFill style={{alignItems: 'center', top: 150}}>
      <div
        style={{
          fontFamily: FUENTE_TITULO,
          fontSize: 120,
          lineHeight: 1.05,
          textAlign: 'center',
          padding: '0 50px',
          color: '#ffffff',
          textShadow: `0 0 24px ${props.colorNeon}, 0 0 70px ${props.colorNeon}, 0 8px 0 #0b0614`,
        }}
      >
        {props.titulo}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
