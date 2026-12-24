import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {Cuarto} from '../componentes/Fondos';
import {PersonajeBloque} from '../componentes/PersonajeBloque';
import {Gato} from '../componentes/Gato';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Escena, Onomatopeya} from '../componentes/Escena';
import {rellenar} from '../utilidades';
import {FUENTE_TITULO} from '../fuentes';

// Escena 4: se prende la luz. Era un gato... ¿pero quién prendió la luz?
export const Escena4Sorpresa: React.FC<{props: PropsHistoria}> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, amigo: a, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.sorpresa, props), inicio: 30, fin: 110, hablante: 'protagonista'},
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.remate, props), inicio: 118, fin: 198, hablante: 'amigo'},
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.misterio, props), inicio: 215, fin: 298, hablante: 'amigo'},
  ];
  const destello = interpolate(frame, [0, 10], [1, 0], {extrapolateRight: 'clamp'});
  // La luz parpadea antes de la última pregunta
  const parpadeo = frame >= 200 && frame < 216 && Math.floor(frame / 3) % 2 === 0 ? 0.1 : 1;
  const xLumi = interpolate(frame, [88, 125], [-380, 370], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const salto = interpolate(frame, [0, 22], [0, 1], {extrapolateRight: 'clamp'});
  const asustados = frame >= 200;

  return (
    <Escena zoomDesde={1.04} zoomHasta={1}>
      <Cuarto neon={neon} encendido={parpadeo} />
      <Gato x={710} y={1430} />
      <PersonajeBloque
        personaje={p}
        x={40}
        y={1650}
        colorNeon={neon}
        saltando={salto < 1 ? salto : 0}
        temblando={asustados}
        hablando={estaHablando(lineas, 'protagonista', frame)}
        mirada={1}
      />
      <PersonajeBloque
        personaje={a}
        x={xLumi}
        y={1650}
        colorNeon={neon}
        caminando={frame >= 88 && frame < 125}
        temblando={asustados}
        hablando={estaHablando(lineas, 'amigo', frame)}
        mirada={asustados ? 0 : -1}
        semilla={3}
      />
      <Onomatopeya texto="MIAU" inicio={12} fin={60} x={850} y={1060} color="#39ff88" fuente={FUENTE_TITULO} tamano={110} giro={8} />
      <Dialogos lineas={lineas} />
      <AbsoluteFill style={{background: '#ffffff', opacity: destello}} />
    </Escena>
  );
};
