import React from 'react';
import {AbsoluteFill, Series} from 'remotion';
import type {PropsCompletas} from './esquemaCompleto';
import {T1, T2} from './tiempos';
import {AereaPro, CallePro, IntroPro, OscuroPro, PuertaPro, SorpresaPro} from './Parte1';
import {AticoParte2, EspecialParte2, FinalParte2, PatioParte2, SalaParte2, SotanoParte2, TituloParte2} from './Parte2';

// Parte 1 y parte 2 juntas, en 3D mejorado.
// El final especial (con el poder) solo aparece si poder.desbloqueado es verdadero.
export const HistoriaCompleta: React.FC<PropsCompletas> = (p) => (
  <AbsoluteFill style={{backgroundColor: '#05010f'}}>
    <Series>
      <Series.Sequence durationInFrames={T1.intro} name="P1 Intro">
        <IntroPro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T1.calle} name="P1 Calle">
        <CallePro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T1.puerta} name="P1 Puerta (él entra)">
        <PuertaPro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T1.oscuro} name="P1 A oscuras">
        <OscuroPro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T1.sorpresa} name="P1 Sorpresa">
        <SorpresaPro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T1.aerea} name="P1 Toma aérea">
        <AereaPro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T2.titulo} name="P2 Título">
        <TituloParte2 p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T2.sala} name="P2 Sala">
        <SalaParte2 p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T2.atico} name="P2 Ático">
        <AticoParte2 p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T2.sotano} name="P2 Sótano">
        <SotanoParte2 p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T2.patio} name="P2 Patio">
        <PatioParte2 p={p} />
      </Series.Sequence>
      {p.poder.desbloqueado ? (
        <Series.Sequence durationInFrames={T2.especial} name="P2 Final especial">
          <EspecialParte2 p={p} />
        </Series.Sequence>
      ) : null}
      <Series.Sequence durationInFrames={T2.final} name="P2 Continuará">
        <FinalParte2 p={p} />
      </Series.Sequence>
    </Series>
  </AbsoluteFill>
);
