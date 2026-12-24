import React, {useEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {texturaHalo} from './texturas';

type Vec = [number, number, number];

// Una pieza con contorno negro (estilo caricatura/anime) para que todo comparta el mismo trazo.
export const Malla: React.FC<{
  geometria: THREE.BufferGeometry;
  posicion?: Vec;
  rotacion?: Vec;
  escala?: number | Vec;
  contorno?: number; // grosor relativo del contorno (0 = sin contorno)
  sombra?: boolean;
  children: React.ReactNode; // el material
}> = ({geometria, posicion, rotacion, escala, contorno = 0.035, sombra = true, children}) => (
  <group position={posicion} rotation={rotacion} scale={escala}>
    <mesh geometry={geometria} castShadow={sombra} receiveShadow={sombra}>
      {children}
    </mesh>
    {contorno > 0 ? (
      <mesh geometry={geometria} scale={1 + contorno}>
        <meshBasicMaterial color="#05010a" side={THREE.BackSide} />
      </mesh>
    ) : null}
  </group>
);

// Brillo tipo neón alrededor de una luz.
export const Halo: React.FC<{posicion: Vec; color: string; tam?: number; fuerza?: number}> = ({
  posicion,
  color,
  tam = 1.5,
  fuerza = 1,
}) => (
  <sprite position={posicion} scale={[tam, tam, tam]}>
    <spriteMaterial
      map={texturaHalo()}
      color={color}
      transparent
      opacity={Math.max(0, Math.min(1, fuerza))}
      blending={THREE.AdditiveBlending}
      depthWrite={false}
      fog={false}
    />
  </sprite>
);

// Luz ambiental "de estudio" que da reflejos suaves a la piel y la ropa.
export const Entorno: React.FC<{intensidad?: number}> = ({intensidad = 0.25}) => {
  const {gl, scene} = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  scene.environmentIntensity = intensidad;
  return null;
};

// ---- Cámara por tomas ----
export type Camara = {posicion: Vec; mira: Vec};
export type Toma = {desde: number; hasta: number; cam: (t: number, f: number) => Camara};

const suave = (t: number) => t * t * (3 - 2 * t);
export const entre = (a: Vec, b: Vec, t: number): Vec => {
  const s = suave(Math.max(0, Math.min(1, t)));
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
};

// Movimiento de "cámara en mano": pequeño y natural.
export const enMano = (c: Camara, f: number, fuerza = 1): Camara => ({
  posicion: [
    c.posicion[0] + Math.sin(f / 23) * 0.04 * fuerza + Math.sin(f / 7.3) * 0.012 * fuerza,
    c.posicion[1] + Math.sin(f / 19 + 1) * 0.03 * fuerza,
    c.posicion[2],
  ],
  mira: [c.mira[0] + Math.sin(f / 29) * 0.03 * fuerza, c.mira[1] + Math.sin(f / 17) * 0.02 * fuerza, c.mira[2]],
});

export const sacudir = (c: Camara, f: number, fuerza: number): Camara => ({
  posicion: [c.posicion[0] + Math.sin(f * 3.1) * fuerza, c.posicion[1] + Math.cos(f * 2.7) * fuerza * 0.6, c.posicion[2]],
  mira: c.mira,
});

export const porTomas = (tomas: Toma[]) => (frame: number): Camara => {
  const toma = tomas.find((t) => frame >= t.desde && frame < t.hasta) ?? tomas[tomas.length - 1];
  const t = (frame - toma.desde) / Math.max(1, toma.hasta - toma.desde);
  return toma.cam(Math.max(0, Math.min(1, t)), frame);
};
