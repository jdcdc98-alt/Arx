import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Freeze, useCurrentFrame, useVideoConfig} from 'remotion';
import {aPersonaje, buscarMuestra, DISENO_INICIAL, FICHAS, type Diseno, type Movimiento, type Ranura} from '@arx/personaje';
import {Entorno} from './tresd2/base';
import {PersonajePro, type PropsPersonajePro} from './tresd2/PersonajePro';

const ACCIONES: Record<Movimiento, Partial<PropsPersonajePro>> = {
  quieto: {},
  saluda: {saludando: true},
  camina: {caminando: true},
  corre: {corriendo: true},
  habla: {hablando: true},
  asusta: {asustado: true},
};

type Encuadre = {y: number; alto: number; giro: number}; // centro y altura visible, en unidades de la escena

const Camara: React.FC<{y: number; d: number}> = ({y, d}) => {
  const camara = useThree((s) => s.camera);
  camara.position.set(0, y, d);
  camara.updateMatrixWorld();
  return null;
};

// El personaje solo, con fondo transparente. Es el mismo componente que sale en el video.
export const Escaparate: React.FC<{diseno: Diseno; giro?: number; encuadre?: Partial<Encuadre>; movimiento?: Movimiento}> = ({diseno, giro = 0, encuadre, movimiento = 'quieto'}) => {
  const {width, height} = useVideoConfig();
  const {y, alto} = {y: 1.85, alto: 4.7, ...encuadre};
  const personaje = useMemo(() => aPersonaje(diseno), [diseno]);
  const d = alto / 2 / Math.tan((30 * Math.PI) / 360);
  return (
    <AbsoluteFill>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={[1, 1.5]}
        gl={{antialias: true, preserveDrawingBuffer: true, alpha: true}}
        camera={{fov: 30, near: 0.1, far: 100, position: [0, y, d], rotation: [0, 0, 0]}}
      >
        <Camara y={y} d={d} />
        <Entorno intensidad={0.3} />
        <hemisphereLight args={['#b8a8ff', '#1a0f2e', 0.9]} />
        <directionalLight position={[-3, 6, 7]} intensity={2.1} color="#fff1e6" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.001} shadow-normalBias={0.02} />
        <directionalLight position={[5, 4, -5]} intensity={2.6} color="#ff2bd6" />
        <directionalLight position={[-5, 3, -5]} intensity={1.8} color="#7b5cff" />
        <PersonajePro personaje={personaje} x={0} giro={giro} {...ACCIONES[movimiento]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.4, 40]} />
          <shadowMaterial opacity={0.45} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const CABEZA: Encuadre = {y: 2.85, alto: 1.9, giro: -0.35};
const ENCUADRES: Record<Ranura, Encuadre> = {
  pelo: CABEZA,
  ojos: {y: 2.68, alto: 1.15, giro: -0.1},
  prenda: {y: 1.6, alto: 2.2, giro: -0.35},
  pantalon: {y: 0.75, alto: 2.0, giro: -0.4},
  cabeza: {y: 2.95, alto: 2.1, giro: -0.35},
  cara: {y: 2.68, alto: 1.3, giro: -0.25},
  cuello: {y: 2.0, alto: 1.5, giro: -0.25},
  espalda: {y: 1.85, alto: 3.5, giro: Math.PI - 0.5},
};

// Los personajes de muestra, uno por fotograma.
export const Galeria: React.FC<{ids: string[]}> = ({ids}) => {
  const m = buscarMuestra(ids[Math.min(useCurrentFrame(), ids.length - 1)])!;
  // "Quieto" en este cuadro no parpadea; con otros movimientos se ve el gesto a la mitad.
  return (
    <Freeze frame={m.movimiento === 'camina' ? 19 : 12}>
      <Escaparate diseno={m.diseno} giro={m.giro} movimiento={m.movimiento} encuadre={{y: 1.95, alto: 4.5}} />
    </Freeze>
  );
};

// Miniaturas del creador: cada fotograma es una opción del catálogo.
export const Fichas: React.FC = () => {
  const {estilo, ranura, opcion} = FICHAS[Math.min(useCurrentFrame(), FICHAS.length - 1)];
  const neutro: Diseno = {...DISENO_INICIAL, estilo, nombre: 'x', pelo: ranura === 'pelo' ? 'corto' : 'rapado', prenda: 'camiseta', colorPelo: '#6a3fb5', colorPiel: estilo === 'robot' ? '#b9c2d6' : '#f2c49b'};
  const e = ENCUADRES[ranura];
  return (
    <Freeze frame={12}>
      <Escaparate diseno={{...neutro, [ranura]: opcion} as Diseno} giro={e.giro} encuadre={e} />
    </Freeze>
  );
};
