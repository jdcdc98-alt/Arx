import React from 'react';
import {Composition, Still} from 'remotion';
import {Historia} from './Historia';
import {Miniatura} from './Miniatura';
import {Historia3D} from './tresd/Historia3D';
import {Miniatura3D} from './tresd/Miniatura3D';
import {aPersonaje, buscarMuestra, DISENO_INICIAL, FICHAS, MUESTRAS} from '@arx/personaje';
import {Adelanto, DURACION_ADELANTO} from './Adelanto';
import {Escaparate, Fichas, Galeria} from './Escaparate';
import {DURACION_PORTADA, Portada} from './Portada';
import {HistoriaCompleta} from './tresd2/HistoriaCompleta';
import {MiniaturaCompleta} from './tresd2/MiniaturaCompleta';
import {esquemaCompleto, propsCompletasPorDefecto} from './tresd2/esquemaCompleto';
import {DURACION_P1, duracionP2} from './tresd2/tiempos';
import {esquemaHistoria, propsPorDefecto} from './esquema';
import {DURACION_TOTAL, FPS} from './utilidades';
import './fuentes';

const velira = buscarMuestra('velira')!;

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
    <Composition
      id="AdelantoEjemplo"
      component={Adelanto}
      durationInFrames={DURACION_ADELANTO}
      fps={FPS}
      width={1080}
      height={1920}
      schema={esquemaCompleto}
      defaultProps={{...propsCompletasPorDefecto, protagonista: aPersonaje({...velira.diseno, nombre: velira.nombre})}}
    />
    <Composition id="PortadaAncha" component={Portada} durationInFrames={DURACION_PORTADA} fps={FPS} width={1600} height={900} />
    <Composition id="PortadaAlta" component={Portada} durationInFrames={DURACION_PORTADA} fps={FPS} width={900} height={1125} />
    <Composition id="Galeria" component={Galeria} durationInFrames={MUESTRAS.length} fps={FPS} width={600} height={800} defaultProps={{ids: MUESTRAS.map((m) => m.id)}} />
    <Composition id="Fichas" component={Fichas} durationInFrames={FICHAS.length} fps={FPS} width={240} height={240} />
  </>
);
