import React from 'react';
import {AbsoluteFill, Series} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {TIEMPOS} from '../utilidades';
import {Calle3D, Final3D, Intro3D, Oscuro3D, Puerta3D, Sorpresa3D} from './Escenas3D';

// La misma historia, en 3D. Usa los mismos datos que la versión 2D.
export const Historia3D: React.FC<PropsHistoria> = (props) => (
  <AbsoluteFill style={{backgroundColor: '#05010f'}}>
    <Series>
      <Series.Sequence durationInFrames={TIEMPOS.intro} name="Intro 3D">
        <Intro3D props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.calle} name="1 - Calle 3D">
        <Calle3D props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.puerta} name="2 - Puerta 3D">
        <Puerta3D props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.oscuro} name="3 - A oscuras 3D">
        <Oscuro3D props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.sorpresa} name="4 - Sorpresa 3D">
        <Sorpresa3D props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.final} name="Final 3D">
        <Final3D props={props} />
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
