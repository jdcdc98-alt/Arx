import React from 'react';
import {Composition, Still} from 'remotion';
import {Historia} from './Historia';
import {Miniatura} from './Miniatura';
import {Historia3D} from './tresd/Historia3D';
import {Miniatura3D} from './tresd/Miniatura3D';
import {DISENO_INICIAL, FICHAS} from '@arx/personaje';
import {Adelanto, DURACION_ADELANTO} from './Adelanto';
import {Escaparate, Fichas} from './Escaparate';
import {HistoriaCompleta} from './tresd2/HistoriaCompleta';
import {MiniaturaCompleta} from './tresd2/MiniaturaCompleta';
import {esquemaCompleto, propsCompletasPorDefecto} from './tresd2/esquemaCompleto';
import {DURACION_P1, duracionP2} from './tresd2/tiempos';
import {esquemaHistoria, propsPorDefecto} from './esquema';
import {DURACION_TOTAL, FPS} from './utilidades';
import './fuentes';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="HistoriaReto"
      component={Historia}
      durationInFrames={DURACION_TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
      schema={esquemaHistoria}
      defaultProps={propsPorDefecto}
    />
    <Still
      id="Miniatura"
      component={Miniatura}
      width={1080}
      height={1920}
      schema={esquemaHistoria}
      defaultProps={propsPorDefecto}
    />
    {/* Versión 3D: mismos datos, mismo guion, personajes redondeados con luz y sombra */}
    <Composition
      id="HistoriaReto3D"
      component={Historia3D}
      durationInFrames={DURACION_TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
      schema={esquemaHistoria}
      defaultProps={propsPorDefecto}
    />
    <Still
      id="Miniatura3D"
      component={Miniatura3D}
      width={1080}
      height={1920}
      schema={esquemaHistoria}
      defaultProps={propsPorDefecto}
    />
    {/* Versión 3D mejorada: parte 1 + parte 2, monstruo y poder especial */}
    <Composition
      id="HistoriaCompleta3D"
      component={HistoriaCompleta}
      durationInFrames={DURACION_P1 + duracionP2(true)}
      fps={FPS}
      width={1080}
      height={1920}
      schema={esquemaCompleto}
      defaultProps={propsCompletasPorDefecto}
      calculateMetadata={({props}) => ({durationInFrames: DURACION_P1 + duracionP2(props.poder.desbloqueado)})}
    />
    <Still
      id="MiniaturaCompleta3D"
      component={MiniaturaCompleta}
      width={1080}
      height={1920}
      schema={esquemaCompleto}
      defaultProps={propsCompletasPorDefecto}
    />
    {/* Adelanto gratis de la página: 12 segundos con marca de agua */}
    <Composition
      id="AdelantoReto"
      component={Adelanto}
      durationInFrames={DURACION_ADELANTO}
      fps={FPS}
      width={1080}
      height={1920}
      schema={esquemaCompleto}
      defaultProps={propsCompletasPorDefecto}
    />
    {/* Piezas de la página: el personaje solo y las miniaturas del creador */}
    <Composition id="Escaparate" component={Escaparate} durationInFrames={300} fps={FPS} width={900} height={1200} defaultProps={{diseno: DISENO_INICIAL}} />
    <Composition id="Fichas" component={Fichas} durationInFrames={FICHAS.length} fps={FPS} width={240} height={240} />
  </>
);
