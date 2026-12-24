import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {PropsHistoria} from '../esquema';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Onomatopeya} from '../componentes/Escena';
import {FUENTE_TEXTO, FUENTE_TITULO} from '../fuentes';
import {rellenar} from '../utilidades';
import {Escena3D, mezclar} from './Escena3D';
import {Personaje3D} from './Personaje3D';
import {Gato3D} from './Gato3D';
import {Casa3D, Cielo3D, Ciudad3D, Cuarto3D, Farola3D, Linterna3D, Suelo3D} from './Escenarios3D';

type P = {props: PropsHistoria};

// Luz principal de frente (para que se vean bien las caras y los colores),
// luz de relleno suave y una luz de neón por detrás que marca el borde.
const LucesNoche: React.FC<{neon: string; principal?: number}> = ({neon, principal = 1.9}) => (
  <>
    <hemisphereLight args={['#8f7bff', '#1a0f2e', 0.5]} />
    <directionalLight
      position={[-4, 7, 10]}
      intensity={principal}
      color="#fff1e6"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-8}
      shadow-camera-right={8}
      shadow-camera-top={8}
      shadow-camera-bottom={-4}
      shadow-bias={-0.001}
    />
    <directionalLight position={[5, 6, -8]} intensity={1.2} color={neon} />
  </>
);

const Titulo: React.FC<{texto: string; neon: string; escala: number; opacidad?: number; tamano?: number}> = ({
  texto,
  neon,
  escala,
  opacidad = 1,
  tamano = 112,
}) => (
  <div
    style={{
      fontFamily: FUENTE_TITULO,
      fontSize: tamano,
      lineHeight: 1.05,
      textAlign: 'center',
      color: '#ffffff',
      padding: '0 60px',
      transform: `scale(${escala})`,
      opacity: opacidad,
      textShadow: `0 0 20px ${neon}, 0 0 60px ${neon}, 0 8px 0 #0b0614`,
    }}
  >
    {texto}
  </div>
);

const Pastilla: React.FC<{texto: string; color: string; opacidad: number}> = ({texto, color, opacidad}) => (
  <div
    style={{
      marginTop: 30,
      fontFamily: FUENTE_TEXTO,
      fontWeight: 900,
      fontSize: 60,
      color: '#0b0614',
      background: color,
      padding: '6px 34px',
      borderRadius: 16,
      opacity: opacidad,
      boxShadow: `0 0 30px ${color}`,
    }}
  >
    {texto}
  </div>
);

export {LucesNoche};

export const Intro3D: React.FC<P> = ({props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const neon = props.colorNeon;
  const entrada = spring({frame, fps, config: {damping: 10}});
  const parpadeo = frame > 18 && frame < 24 && frame % 2 ? 0.25 : 1;
  const sub = interpolate(frame, [25, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Escena3D
      camara={(f) => ({posicion: mezclar(f, [0, 90], [0, 7, 16], [0, 3.2, 12.5]), mira: [0, 2.4, 0]})}
      encima={
        <AbsoluteFill style={{alignItems: 'center', top: 380}}>
          <Titulo texto={props.titulo} neon={neon} escala={entrada} opacidad={parpadeo} />
          <Pastilla texto={props.subtitulo} color="#00e5ff" opacidad={sub} />
        </AbsoluteFill>
      }
    >
      <LucesNoche neon={neon} />
      <Cielo3D />
      <Ciudad3D neon={neon} />
      <Suelo3D neon={neon} />
      <Farola3D x={0} z={-2.5} neon={neon} sombras={false} />
      <Personaje3D personaje={props.protagonista} x={-1.25} giro={0.25} />
      <Personaje3D personaje={props.amigo} x={1.25} giro={-0.25} saludando semilla={3} />
    </Escena3D>
  );
};

export const Calle3D: React.FC<P> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, amigo: a, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.reto, props), inicio: 60, fin: 150, hablante: 'amigo'},
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.acepta, props), inicio: 155, fin: 262, hablante: 'protagonista'},
  ];
  const xKai = interpolate(frame, [0, 55], [-6, -1.25], {extrapolateRight: 'clamp'});
  const giroKai = interpolate(frame, [48, 62], [Math.PI / 2, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Escena3D
      camara={(f) => ({posicion: mezclar(f, [0, 270], [0.4, 3, 12.8], [-0.2, 2.8, 11.2]), mira: [0, 2.3, 0]})}
      encima={<Dialogos lineas={lineas} />}
    >
      <LucesNoche neon={neon} />
      <Cielo3D />
      <Ciudad3D neon={neon} />
      <Suelo3D neon={neon} />
      <Farola3D x={0.2} z={-2.5} neon={neon} sombras={false} />
      <Personaje3D
        personaje={p}
        x={xKai}
        giro={giroKai}
        caminando={frame < 55}
        hablando={estaHablando(lineas, 'protagonista', frame)}
      />
      <Personaje3D personaje={a} x={1.25} giro={-0.35} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </Escena3D>
  );
};

export const Puerta3D: React.FC<P> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, amigo: a, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.ruido, props), inicio: 95, fin: 172, hablante: 'protagonista'},
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.niega, props), inicio: 177, fin: 266, hablante: 'amigo'},
  ];
  const puerta = interpolate(frame, [40, 90], [0, 0.45], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Escena3D
      camara={(f) => ({posicion: mezclar(f, [0, 270], [0, 3.2, 14.5], [0, 2.8, 12.2]), mira: [0, 2.5, 0]})}
      encima={
        <>
          <Onomatopeya texto="CRIIIC" inicio={42} fin={92} x={540} y={900} color="#39ff88" fuente={FUENTE_TITULO} />
          <Dialogos lineas={lineas} />
        </>
      }
    >
      <LucesNoche neon={neon} principal={1.5} />
      <Cielo3D />
      <Suelo3D neon={neon} />
      <Casa3D neon={neon} puerta={puerta} />
      <Personaje3D personaje={p} x={-1.75} z={0.8} giro={0.3} temblando={frame > 45} hablando={estaHablando(lineas, 'protagonista', frame)} />
      <Personaje3D personaje={a} x={1.75} z={0.8} giro={-0.3} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </Escena3D>
  );
};

export const Oscuro3D: React.FC<P> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.mirando, props), inicio: 150, fin: 262, hablante: 'protagonista'},
  ];
  const hacia = mezclar(frame, [0, 90], [-2.5, 0.3, -2.8], [1.0, 2.5, -3.4]);
  const vuelta = mezclar(frame, [90, 150], [0, 0, 0], [-1.8, -1.6, 1.8]);
  const objetivo: [number, number, number] = [hacia[0] + vuelta[0], hacia[1] + vuelta[1], hacia[2] + vuelta[2]];
  const sacudida = frame > 268 ? Math.sin(frame * 3) * 0.08 : 0;
  const brillo = interpolate(frame, [115, 135], [0, 2.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Escena3D
      fondo="#030108"
      niebla={[8, 22]}
      camara={(f) => {
        const pos = mezclar(f, [0, 320], [0, 3.0, 12.5], [0.45, 2.6, 10]);
        return {posicion: [pos[0] + sacudida, pos[1] + sacudida / 2, pos[2]], mira: [0.35, 2.0, -0.4]};
      }}
      encima={
        <>
          <Onomatopeya texto="¡AAAH!" inicio={266} fin={330} x={540} y={1000} color={neon} fuente={FUENTE_TITULO} tamano={190} />
          <Dialogos lineas={lineas} />
        </>
      }
    >
      <Cuarto3D neon={neon} encendido={0} />
      <Personaje3D personaje={p} x={-1.05} z={0.6} giro={0.5} linterna temblando={frame > 135} hablando={estaHablando(lineas, 'protagonista', frame)} />
      <Linterna3D desde={[-0.2, 2.0, 1.4]} hacia={objetivo} />
      {/* Un poco de luz de luna por la ventana para ver la silueta */}
      <directionalLight position={[-3, 6, 8]} intensity={0.8} color="#6f5cff" />
      <pointLight position={[-1.6, 3.6, 2.2]} intensity={2.5} distance={4} color="#8f7bff" />
      <Gato3D x={2.0} y={1.2} z={-0.6} brilloOjos={brillo} giro={-0.5} />
    </Escena3D>
  );
};

export const Sorpresa3D: React.FC<P> = ({props}) => {
  const frame = useCurrentFrame();
  const {protagonista: p, amigo: a, colorNeon: neon, dialogos: d} = props;
  const lineas: Linea[] = [
    {quien: p.nombre, color: p.colorCamisa, texto: rellenar(d.sorpresa, props), inicio: 30, fin: 110, hablante: 'protagonista'},
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.remate, props), inicio: 118, fin: 198, hablante: 'amigo'},
    {quien: a.nombre, color: a.colorCamisa, texto: rellenar(d.misterio, props), inicio: 215, fin: 298, hablante: 'amigo'},
  ];
  const destello = interpolate(frame, [0, 10], [1, 0], {extrapolateRight: 'clamp'});
  const encendido = frame >= 200 && frame < 216 && Math.floor(frame / 3) % 2 === 0 ? 0.08 : 1;
  const xLumi = interpolate(frame, [88, 125], [-6.5, 0.05], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const giroLumi = interpolate(frame, [118, 132], [Math.PI / 2, -0.2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const salto = interpolate(frame, [0, 22], [0, 1], {extrapolateRight: 'clamp'});
  const asustados = frame >= 200;
  return (
    <Escena3D
      fondo="#140a22"
      niebla={[14, 30]}
      camara={(f) => ({posicion: mezclar(f, [0, 300], [0.3, 3.1, 14.2], [0.2, 2.9, 12.8]), mira: [0.15, 2.3, 0]})}
      encima={
        <>
          <Onomatopeya texto="MIAU" inicio={12} fin={60} x={850} y={1060} color="#39ff88" fuente={FUENTE_TITULO} tamano={110} giro={8} />
          <Dialogos lineas={lineas} />
          <AbsoluteFill style={{background: '#ffffff', opacity: destello}} />
        </>
      }
    >
      <Cuarto3D neon={neon} encendido={encendido} />
      <Gato3D x={2.0} y={1.2} z={-0.6} brilloOjos={1.4} giro={-0.5} />
      <Personaje3D
        personaje={p}
        x={-1.75}
        z={0.4}
        giro={asustados ? 0.1 : 0.45}
        saltando={salto < 1 ? salto : 0}
        temblando={asustados}
        hablando={estaHablando(lineas, 'protagonista', frame)}
      />
      <Personaje3D
        personaje={a}
        x={xLumi}
        z={0.6}
        giro={asustados ? 0 : giroLumi}
        caminando={frame >= 88 && frame < 125}
        temblando={asustados}
        hablando={estaHablando(lineas, 'amigo', frame)}
        semilla={3}
      />
    </Escena3D>
  );
};

export const Final3D: React.FC<P> = ({props}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const neon = props.colorNeon;
  const entrada = spring({frame, fps, config: {damping: 11}});
  const seguir = interpolate(frame, [30, 45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const parpadeo = Math.sin(frame / 2.5) > 0.92 ? 0.4 : 1;
  return (
    <Escena3D
      camara={(f) => {
        const ang = interpolate(f, [0, 120], [-0.25, 0.15]);
        return {posicion: [Math.sin(ang) * 12.5, 3.2, Math.cos(ang) * 12.5], mira: [0.2, 2.5, 0]};
      }}
      encima={
        <AbsoluteFill style={{alignItems: 'center', top: 360}}>
          <Titulo texto={rellenar(props.textoFinal, props)} neon={neon} escala={entrada} opacidad={parpadeo} tamano={108} />
          <Pastilla texto={rellenar(props.textoSeguir, props)} color="#39ff88" opacidad={seguir} />
        </AbsoluteFill>
      }
    >
      <LucesNoche neon={neon} />
      <Cielo3D />
      <Suelo3D neon={neon} />
      <Farola3D x={0.3} z={-2.2} neon={neon} sombras={false} />
      <Personaje3D personaje={props.protagonista} x={-1.4} giro={0.2} temblando />
      <Personaje3D personaje={props.amigo} x={0.4} giro={0} temblando semilla={3} />
      <Gato3D x={2.0} z={0.4} giro={-0.6} brilloOjos={2} />
    </Escena3D>
  );
};
