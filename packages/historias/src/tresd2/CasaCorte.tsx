import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Personaje} from '../esquema';
import {useCajaRedonda} from '../tresd/utiles3d';
import {Gato3D} from '../tresd/Gato3D';
import {Halo, Malla} from './base';
import {Arbol, LamparaColgante, Tex} from './EscenariosPro';
import {PersonajePro} from './PersonajePro';

// La casa "cortada" como casa de muñecas, para la toma aérea:
// se ven el ático, la habitación, la sala y el sótano.

type Vec = [number, number, number];

const Muro: React.FC<{pos: Vec; tam: Vec; color: string; tipo?: 'papelTapiz' | 'piedra' | 'tablas'; rep?: number}> = ({
  pos,
  tam,
  color,
  tipo = 'papelTapiz',
  rep = 2,
}) => (
  <mesh position={pos} receiveShadow castShadow>
    <boxGeometry args={tam} />
    <Tex tipo={tipo} color={color} rep={rep} />
  </mesh>
);

export const CasaCorte: React.FC<{
  neon: string;
  colorPoder: string;
  protagonista: Personaje;
  amigo: Personaje;
}> = ({neon, colorPoder, protagonista, amigo}) => {
  const frame = useCurrentFrame();
  const sofa = useCajaRedonda(2.6, 0.8, 1.1, 0.25);
  const respaldo = useCajaRedonda(2.6, 1.1, 0.35, 0.15);
  const colchon = useCajaRedonda(2.2, 0.4, 3.0, 0.15);
  const almohada = useCajaRedonda(0.9, 0.25, 0.5, 0.12);
  const baul = useCajaRedonda(1.4, 0.8, 0.8, 0.1);
  const trianguloAtico = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-5, 0);
    s.lineTo(5, 0);
    s.lineTo(0, 3.6);
    s.lineTo(-5, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  const fuego = 0.8 + Math.sin(frame / 2.5) * 0.15;

  return (
    <group>
      {/* Tierra cortada alrededor del sótano */}
      <Muro pos={[-17.5, -1.8, -13]} tam={[25, 3.6, 33]} color="#2a1a12" tipo="piedra" rep={6} />
      <Muro pos={[17.5, -1.8, -13]} tam={[25, 3.6, 33]} color="#2a1a12" tipo="piedra" rep={6} />
      <Muro pos={[0, -1.8, -18.25]} tam={[10, 3.6, 22.5]} color="#2a1a12" tipo="piedra" rep={4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -13]} receiveShadow>
        <planeGeometry args={[60, 33]} />
        <Tex tipo="pelaje" color="#1c1a28" rep={16} />
      </mesh>
      <mesh position={[0, -3.7, 0]} receiveShadow>
        <boxGeometry args={[10, 0.2, 7]} />
        <Tex tipo="piedra" color="#2a2230" rep={2} />
      </mesh>

      {/* --- SÓTANO --- */}
      <Muro pos={[0, -1.8, -3.6]} tam={[10, 3.6, 0.2]} color="#30263a" tipo="piedra" />
      <Muro pos={[-5.1, -1.8, 0]} tam={[0.2, 3.6, 7.2]} color="#2c2236" tipo="piedra" />
      <Muro pos={[5.1, -1.8, 0]} tam={[0.2, 3.6, 7.2]} color="#2c2236" tipo="piedra" />
      <mesh position={[-3.2, -2.5, -2.5]}>
        <cylinderGeometry args={[0.7, 0.7, 2.2, 16]} />
        <meshStandardMaterial color="#3a3040" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[-3.2, -2.9, -1.79]}>
        <planeGeometry args={[0.6, 0.35]} />
        <meshStandardMaterial color="#ff7a1a" emissive="#ff6a00" emissiveIntensity={2.5 * fuego} />
      </mesh>
      <pointLight position={[-3.2, -2.6, -0.8]} intensity={10 * fuego} distance={5} color="#ff7a1a" />
      <mesh position={[1.5, -2.5 + Math.sin(frame / 12) * 0.08, -1.5]} rotation={[0, frame / 25, 0]} scale={[0.3, 0.5, 0.3]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={colorPoder} emissive={colorPoder} emissiveIntensity={2} />
      </mesh>
      <Halo posicion={[1.5, -2.5, -1.4]} color={colorPoder} tam={2.5} fuerza={0.7} />
      <pointLight position={[1.5, -2.4, -0.6]} intensity={14} distance={6} color={colorPoder} />

      {/* Losa entre sótano y sala */}
      <Muro pos={[0, -0.1, 0]} tam={[10.4, 0.2, 7.2]} color="#1c1220" tipo="tablas" />

      {/* --- SALA --- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[10, 7]} />
        <Tex tipo="madera" color="#3a2418" rep={3} />
      </mesh>
      <Muro pos={[0, 2.1, -3.6]} tam={[10, 4.2, 0.2]} color="#3b2456" />
      <Muro pos={[-5.1, 2.1, 0]} tam={[0.2, 4.2, 7.2]} color="#33204a" tipo="tablas" />
      <Muro pos={[5.1, 2.1, 0]} tam={[0.2, 4.2, 7.2]} color="#33204a" tipo="tablas" />
      <group position={[-2.6, 0, -2.6]}>
        <Malla geometria={sofa} posicion={[0, 0.45, 0]} contorno={0.02}>
          <Tex tipo="algodon" color="#5a1838" rep={2} />
        </Malla>
        <Malla geometria={respaldo} posicion={[0, 1.1, -0.4]} contorno={0.02}>
          <Tex tipo="algodon" color="#5a1838" rep={2} />
        </Malla>
      </group>
      <mesh position={[2.4, 0.5, -1.2]} castShadow>
        <boxGeometry args={[1.2, 1, 1]} />
        <Tex tipo="madera" color="#7a4f26" rep={1} />
      </mesh>
      <Gato3D x={2.5} y={1.0} z={-1.2} escala={0.8} giro={-0.5} />
      <LamparaColgante posicion={[0, 4.1, 0]} largo={1.1} encendida={1} sombras={false} />
      <PersonajePro personaje={protagonista} x={-1.0} z={0.8} giro={0.3} mirar={0.4} temblando />
      <PersonajePro personaje={amigo} x={0.6} z={0.9} giro={-0.2} temblando semilla={3} />

      {/* Losa entre sala y habitación */}
      <Muro pos={[0, 4.3, 0]} tam={[10.4, 0.2, 7.2]} color="#1c1220" tipo="tablas" />

      {/* --- HABITACIÓN --- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 4.41, 0]} receiveShadow>
        <planeGeometry args={[10, 7]} />
        <Tex tipo="madera" color="#2e2030" rep={3} />
      </mesh>
      <Muro pos={[0, 6.3, -3.6]} tam={[10, 3.8, 0.2]} color="#24304a" />
      <Muro pos={[-5.1, 6.3, 0]} tam={[0.2, 3.8, 7.2]} color="#33204a" tipo="tablas" />
      <Muro pos={[5.1, 6.3, 0]} tam={[0.2, 3.8, 7.2]} color="#33204a" tipo="tablas" />
      <group position={[2.4, 4.4, -1.6]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[2.4, 0.5, 3.2]} />
          <Tex tipo="madera" color="#3e2416" rep={1} />
        </mesh>
        <Malla geometria={colchon} posicion={[0, 0.72, 0]} contorno={0.02}>
          <Tex tipo="algodon" color="#5a4a7a" rep={2} />
        </Malla>
        <Malla geometria={almohada} posicion={[0, 1.02, -1.1]} contorno={0.03}>
          <meshPhysicalMaterial color="#efe6ff" roughness={0.9} sheen={0.5} />
        </Malla>
        <mesh position={[0, 1.4, -1.65]}>
          <boxGeometry args={[2.4, 1.6, 0.15]} />
          <Tex tipo="madera" color="#3e2416" rep={1} />
        </mesh>
      </group>
      <mesh position={[-3.6, 6.0, -3.0]} castShadow>
        <boxGeometry args={[1.6, 3.0, 1]} />
        <Tex tipo="tablas" color="#4a2c1c" rep={1} />
      </mesh>
      <mesh position={[-0.6, 6.6, -3.48]}>
        <planeGeometry args={[1.4, 1.4]} />
        <meshStandardMaterial color="#3e5cff" emissive="#4a5dff" emissiveIntensity={0.7} />
      </mesh>
      <pointLight position={[0, 7.4, 1]} intensity={6} distance={7} color="#8f9cff" />

      {/* Losa entre habitación y ático */}
      <Muro pos={[0, 8.3, 0]} tam={[10.4, 0.2, 7.2]} color="#1c1220" tipo="tablas" />

      {/* --- ÁTICO --- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 8.41, 0]} receiveShadow>
        <planeGeometry args={[10, 7]} />
        <Tex tipo="madera" color="#33200f" rep={3} />
      </mesh>
      <mesh geometry={trianguloAtico} position={[0, 8.4, -3.55]}>
        <Tex tipo="tablas" color="#2c1a36" rep={2} />
      </mesh>
      <mesh position={[0, 9.7, -3.5]}>
        <circleGeometry args={[0.5, 24]} />
        <meshStandardMaterial color="#8a2be2" emissive="#8a2be2" emissiveIntensity={1} />
      </mesh>
      <Halo posicion={[0, 9.7, -3.4]} color="#a65cff" tam={2.4} fuerza={0.5} />
      <Malla geometria={baul} posicion={[1.8, 8.8, -1.6]} contorno={0.02}>
        <Tex tipo="madera" color="#5a3418" rep={1} />
      </Malla>
      <mesh position={[-2, 8.7, -2]} castShadow>
        <boxGeometry args={[0.8, 0.6, 0.8]} />
        <Tex tipo="tablas" color="#6b4a2a" rep={1} />
      </mesh>
      <pointLight position={[0, 10, 1]} intensity={5} distance={6} color="#ffd59a" />

      {/* Techo (por fuera) */}
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 2.62, 10.25, 0]} rotation={[0, 0, l * -0.62]} castShadow>
          <boxGeometry args={[6.5, 0.3, 7.6]} />
          <Tex tipo="tablas" color="#1c1030" rep={3} />
        </mesh>
      ))}
      <mesh position={[2.8, 11.6, -1]} castShadow>
        <boxGeometry args={[0.9, 2.2, 0.9]} />
        <Tex tipo="piedra" color="#2a1d36" rep={1} />
      </mesh>
      {/* Bordes de neón del corte */}
      {[-0.1, 4.3, 8.3].map((yy) => (
        <mesh key={yy} position={[0, yy, 3.62]}>
          <boxGeometry args={[10.4, 0.05, 0.05]} />
          <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={1.6} />
        </mesh>
      ))}
      {[-5.2, 5.2].map((xx) => (
        <mesh key={xx} position={[xx, 4, 3.62]}>
          <boxGeometry args={[0.05, 15.4, 0.05]} />
          <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={1.6} />
        </mesh>
      ))}
      <Arbol posicion={[-9, 0, -2]} escala={1.6} semilla={0.4} />
      <Arbol posicion={[9.5, 0, -1]} escala={1.4} semilla={2.1} />
      <Arbol posicion={[-12, 0, -9]} escala={1.8} semilla={4} />
      <Arbol posicion={[12, 0, -10]} escala={1.7} semilla={5.5} />
    </group>
  );
};
