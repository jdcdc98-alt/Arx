import React from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Entorno, type Camara} from './base';

const MoverCamara: React.FC<{cam: Camara}> = ({cam}) => {
  const camara = useThree((s) => s.camera);
  camara.position.set(...cam.posicion);
  camara.lookAt(new THREE.Vector3(...cam.mira));
  camara.updateMatrixWorld();
  return null;
};

// Escena 3D mejorada: mundo 3D + textos encima. "filtro" cambia el color de la imagen 3D
// (por ejemplo a negativo blanco y negro), sin tocar lo que va encima (el rayo del poder).
export const EscenaPro: React.FC<{
  children: React.ReactNode;
  encima?: React.ReactNode;
  camara: (frame: number) => Camara;
  fondo?: string;
  niebla?: [number, number];
  entorno?: number;
  filtro?: string;
  fundido?: boolean;
}> = ({children, encima, camara, fondo = '#0b0420', niebla = [16, 50], entorno = 0.22, filtro, fundido = true}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const opacidad =
    !fundido || durationInFrames < 20
      ? 1
      : interpolate(frame, [0, 6, durationInFrames - 6, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cam = camara(frame);
  return (
    <AbsoluteFill style={{backgroundColor: '#05010f'}}>
      <AbsoluteFill style={{opacity: opacidad}}>
        <AbsoluteFill style={{filter: filtro}}>
          <ThreeCanvas
            width={width}
            height={height}
            shadows
            // Al exportar más chico (adelantos a 540x960) se dibujan solo los píxeles que salen.
            dpr={typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio)}
            gl={{antialias: true, preserveDrawingBuffer: true}}
            camera={{fov: 40, near: 0.1, far: 250, position: cam.posicion}}
          >
            <color attach="background" args={[fondo]} />
            <fog attach="fog" args={[fondo, niebla[0], niebla[1]]} />
            <Entorno intensidad={entorno} />
            <MoverCamara cam={cam} />
            {children}
          </ThreeCanvas>
        </AbsoluteFill>
        {encima}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
