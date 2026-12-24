import React from 'react';
import {AbsoluteFill, Series} from 'remotion';
import type {PropsHistoria} from './esquema';
import {TIEMPOS} from './utilidades';
import {Intro} from './escenas/Intro';
import {Escena1Calle} from './escenas/Escena1Calle';
import {Escena2Puerta} from './escenas/Escena2Puerta';
import {Escena3Oscuro} from './escenas/Escena3Oscuro';
import {Escena4Sorpresa} from './escenas/Escena4Sorpresa';
import {Final} from './escenas/Final';

// La historia completa: las escenas una detrás de otra.
export const Historia: React.FC<PropsHistoria> = (props) => (
  <AbsoluteFill style={{backgroundColor: '#05010f'}}>
    <Series>
      <Series.Sequence durationInFrames={TIEMPOS.intro} name="Intro">
        <Intro props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.calle} name="1 - Calle">
        <Escena1Calle props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.puerta} name="2 - Puerta">
        <Escena2Puerta props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.oscuro} name="3 - A oscuras">
        <Escena3Oscuro props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.sorpresa} name="4 - Sorpresa">
        <Escena4Sorpresa props={props} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={TIEMPOS.final} name="Final">
        <Final props={props} />
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
