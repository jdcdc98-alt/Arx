import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {CieloNoche, Ciudad, Farola, Suelo} from '../componentes/Fondos';
import {PersonajeBloque} from '../componentes/PersonajeBloque';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Escena} from '../componentes/Escena';
import {rellenar} from '../utilidades';

// Escena 1: en la calle. El amigo lanza el reto.
export const Escena1Calle: React.FC<{props: PropsHistoria}> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, amigo: a, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.reto, props), inicio: 60, fin: 150, hablante: 'amigo'},
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.acepta, props), inicio: 155, fin: 262, hablante: 'protagonista'},
  ];
  const xKai = interpolate(frame, [0, 55], [-380, 150], {extrapolateRight: 'clamp'});
  return (
    <Escena>
      <CieloNoche neon={neon} />
      <Ciudad neon={neon} />
      <Farola x={500} neon={neon} />
      <Suelo neon={neon} />
      <PersonajeBloque
        personaje={p}
        x={xKai}
        y={1650}
        colorNeon={neon}
        caminando={frame < 55}
        hablando={estaHablando(lineas, 'protagonista', frame)}
        mirada={1}
      />
      <PersonajeBloque
        personaje={a}
        x={620}
        y={1650}
        colorNeon={neon}
        hablando={estaHablando(lineas, 'amigo', frame)}
        mirada={-1}
        semilla={3}
      />
      <Dialogos lineas={lineas} />
    </Escena>
  );
};
