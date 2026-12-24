import React from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

type Vec = [number, number, number];

// Mueve la cámara en cada fotograma.
const Camara: React.FC<{posicion: Vec; mira: Vec}> = ({posicion, mira}) => {
  const camara = useThree((s) => s.camera);
  camara.position.set(...posicion);
  camara.lookAt(new THREE.Vector3(...mira));
  camara.updateMatrixWorld();
  return null;
};

// Una escena 3D: el mundo en 3D detrás y los textos (subtítulos, títulos) encima.
export const Escena3D: React.FC<{
  children: React.ReactNode; // lo que va dentro del mundo 3D
  encima?: React.ReactNode; // textos que van por encima
  camara: (frame: number) => {posicion: Vec; mira: Vec};
  fondo?: string;
  niebla?: [number, number];
}> = ({children, encima, camara, fondo = '#0b0420', niebla = [14, 45]}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  // Aparece y desaparece suave (una imagen fija, como la portada, no lo necesita).
  const opacidad =
    durationInFrames < 20
      ? 1
      : interpolate(frame, [0, 8, durationInFrames - 8, durationInFrames], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const {posicion, mira} = camara(frame);
  return (
    <AbsoluteFill style={{backgroundColor: '#05010f'}}>
      <AbsoluteFill style={{opacity: opacidad}}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows
          gl={{antialias: true, preserveDrawingBuffer: true}}
          camera={{fov: 40, near: 0.1, far: 200, position: posicion}}
        >
          <color attach="background" args={[fondo]} />
          <fog attach="fog" args={[fondo, niebla[0], niebla[1]]} />
          <Camara posicion={posicion} mira={mira} />
          {children}
        </ThreeCanvas>
        {encima}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Ayuda para mover la cámara entre dos puntos durante la escena.
export const mezclar = (frame: number, rango: [number, number], a: Vec, b: Vec): Vec => {
  const t = interpolate(frame, rango, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const suave = t * t * (3 - 2 * t);
  return [a[0] + (b[0] - a[0]) * suave, a[1] + (b[1] - a[1]) * suave, a[2] + (b[2] - a[2]) * suave];
};
