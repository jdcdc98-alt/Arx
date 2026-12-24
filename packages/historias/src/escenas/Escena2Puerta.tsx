import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {CasaAbandonada, CieloNoche, Niebla, Suelo} from '../componentes/Fondos';
import {PersonajeBloque} from '../componentes/PersonajeBloque';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Escena, Onomatopeya} from '../componentes/Escena';
import {rellenar} from '../utilidades';
import {FUENTE_TITULO} from '../fuentes';

// Escena 2: frente a la casa. La puerta se abre sola.
export const Escena2Puerta: React.FC<{props: PropsHistoria}> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, amigo: a, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.ruido, props), inicio: 95, fin: 172, hablante: 'protagonista'},
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.niega, props), inicio: 177, fin: 266, hablante: 'amigo'},
  ];
  const puerta = interpolate(frame, [40, 90], [0, 0.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Escena zoomDesde={1} zoomHasta={1.1} origen="50% 70%">
      <CieloNoche neon={neon} />
      <CasaAbandonada neon={neon} puerta={puerta} />
      <Suelo neon={neon} />
      <Niebla />
      <PersonajeBloque
        personaje={p}
        x={50}
        y={1650}
        colorNeon={neon}
        temblando={frame > 45}
        hablando={estaHablando(lineas, 'protagonista', frame)}
        mirada={1}
      />
      <PersonajeBloque
        personaje={a}
        x={730}
        y={1650}
        colorNeon={neon}
        hablando={estaHablando(lineas, 'amigo', frame)}
        mirada={-1}
        semilla={3}
      />
      <Onomatopeya texto="CRIIIC" inicio={42} fin={92} x={540} y={900} color="#39ff88" fuente={FUENTE_TITULO} />
      <Dialogos lineas={lineas} />
    </Escena>
  );
};
