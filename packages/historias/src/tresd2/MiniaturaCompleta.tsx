import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {PropsCompletas} from './esquemaCompleto';
import {AereaPro, Pastilla, Titulo} from './Parte1';

// Portada: la casa cortada con el monstruo detrás.
export const MiniaturaCompleta: React.FC<PropsCompletas> = (p) => (
  <AereaPro
    p={p}
    tFijo={0.82}
    textoArriba={
      <AbsoluteFill style={{alignItems: 'center', top: 170}}>
        <Titulo texto={p.titulo} neon={p.monstruo.colorAura} tam={118} />
        <Pastilla texto="Parte 1 y 2" color={p.colorNeon} opacidad={1} />
      </AbsoluteFill>
    }
  />
);
