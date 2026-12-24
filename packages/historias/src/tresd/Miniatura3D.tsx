import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {FUENTE_TITULO} from '../fuentes';
import {Escena3D} from './Escena3D';
import {LucesNoche} from './Escenas3D';
import {Personaje3D} from './Personaje3D';
import {Casa3D, Cielo3D, Suelo3D} from './Escenarios3D';

// Portada en 3D.
export const Miniatura3D: React.FC<PropsHistoria> = (props) => (
  <Escena3D
    camara={() => ({posicion: [0.6, 3, 14], mira: [0, 3.0, 0]})}
    encima={
      <AbsoluteFill style={{alignItems: 'center', top: 140}}>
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
    }
  >
    <LucesNoche neon={props.colorNeon} principal={1.5} />
    <Cielo3D luna={false} />
    <Suelo3D neon={props.colorNeon} />
    <Casa3D neon={props.colorNeon} puerta={0.35} />
    <Personaje3D personaje={props.protagonista} x={-1.75} z={0.8} giro={0.3} temblando />
    <Personaje3D personaje={props.amigo} x={1.75} z={0.8} giro={-0.3} semilla={3} />
  </Escena3D>
);
