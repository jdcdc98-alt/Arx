import React from 'react';
import {AbsoluteFill, Series} from 'remotion';
import {FUENTE_TITULO} from './fuentes';
import type {PropsCompletas} from './tresd2/esquemaCompleto';
import {CallePro, IntroPro} from './tresd2/Parte1';
import {T1} from './tresd2/tiempos';

export const DURACION_ADELANTO = T1.intro + T1.calle; // 12 segundos

// La marca va grabada en cada cuadro y cruza al personaje, para que no se pueda recortar.
const MarcaDeAgua: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <div
      style={{
        position: 'absolute',
        inset: '-20% -60%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-evenly',
        transform: 'rotate(-24deg)',
        fontFamily: FUENTE_TITULO,
        fontSize: 74,
        color: 'rgba(255,255,255,0.26)',
        textShadow: '0 0 3px rgba(0,0,0,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      {Array.from({length: 7}, (_, i) => (
        <div key={i} style={{marginLeft: i % 2 ? -260 : 0}}>
          {'ARX · ADELANTO  '.repeat(6)}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// Adelanto gratis: siempre la misma escena (título y calle) con el personaje del cliente.
export const Adelanto: React.FC<PropsCompletas> = (p) => (
  <AbsoluteFill style={{backgroundColor: '#05010f'}}>
    <Series>
      <Series.Sequence durationInFrames={T1.intro} name="Intro">
        <IntroPro p={p} />
      </Series.Sequence>
      <Series.Sequence durationInFrames={T1.calle} name="Calle">
        <CallePro p={p} />
      </Series.Sequence>
    </Series>
    <MarcaDeAgua />
  </AbsoluteFill>
);
