import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {aPersonaje, buscarMuestra} from '@arx/personaje';
import {extruir} from './personaje/formas';
import {Halo} from './tresd2/base';
import {EscenaPro} from './tresd2/EscenaPro';
import {Arbol, CasaExteriorPro, Cielo, Polvo, SueloCalle} from './tresd2/EscenariosPro';
import {LucesNochePro} from './tresd2/Parte1';
import {PersonajePro} from './tresd2/PersonajePro';

export const DURACION_PORTADA = 240;
const NEON = '#ff2bd6';
const HIERRO = '#0d0814';

// Reja de hierro con puntas de lanza y arcos, a los lados del camino.
const Reja: React.FC<{x: number; z: number; tramos: number}> = ({x, z, tramos}) => (
  <group position={[x, 0, z]}>
    {[0.35, 1.55].map((y) => (
      <mesh key={y} position={[(tramos * 0.42) / 2 - 0.21, y, 0]} castShadow>
        <boxGeometry args={[tramos * 0.42, 0.06, 0.05]} />
        <meshStandardMaterial color={HIERRO} roughness={0.4} metalness={0.6} />
      </mesh>
    ))}
    {Array.from({length: tramos}, (_, i) => (
      <group key={i} position={[i * 0.42, 0, 0]}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 1.9, 8]} />
          <meshStandardMaterial color={HIERRO} roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 2.02, 0]} scale={[1, 1, 0.45]} castShadow>
          <coneGeometry args={[0.075, 0.28, 4]} />
          <meshStandardMaterial color={HIERRO} roughness={0.4} metalness={0.6} />
        </mesh>
      </group>
    ))}
  </group>
);

// Ventana ojival encendida, con su cruz de plomo.
const OJIVA = (a: number, h: number) => {
  const s = new THREE.Shape();
  s.moveTo(-a, 0);
  s.lineTo(a, 0);
  s.lineTo(a, h * 0.58);
  s.quadraticCurveTo(a * 0.92, h * 0.86, 0, h);
  s.quadraticCurveTo(-a * 0.92, h * 0.86, -a, h * 0.58);
  s.closePath();
  return new THREE.ShapeGeometry(s, 16);
};
const Ventanal: React.FC<{p: [number, number, number]; a: number; h: number; color: string; luz: number}> = ({p, a, h, color, luz}) => {
  const [marco, vidrio] = useMemo(() => [OJIVA(a + 0.12, h + 0.24), OJIVA(a, h)], [a, h]);
  return (
    <group position={p}>
      <mesh geometry={marco} position={[0, -0.12, 0]}>
        <meshStandardMaterial color="#0d0814" />
      </mesh>
      <mesh geometry={vidrio} position={[0, 0, 0.02]}>
        <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(luz)} fog={false} />
      </mesh>
      {[-a / 3, a / 3].map((x) => (
        <mesh key={x} position={[x, h * 0.45, 0.05]}>
          <boxGeometry args={[0.05, h * 0.94, 0.03]} />
          <meshBasicMaterial color="#0d0814" />
        </mesh>
      ))}
      {[0.28, 0.56].map((y) => (
        <mesh key={y} position={[0, h * y, 0.05]}>
          <boxGeometry args={[a * 2, 0.05, 0.03]} />
          <meshBasicMaterial color="#0d0814" />
        </mesh>
      ))}
      <pointLight position={[0, h / 2, 1.4]} color={color} intensity={16 * luz} distance={9} />
    </group>
  );
};

const ALA: [number, number][] = [[0, 0.06], [0.28, 0.2], [0.62, 0.12], [0.5, -0.02], [0.4, -0.12], [0.28, -0.04], [0.16, -0.14], [0, -0.07]];
const Murcielago: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const v = 0.028 + random(`v${i}`) * 0.02;
  const batir = Math.sin(f * 0.75 + i * 2) * 0.75;
  return (
    <group position={[-7 + random(`x${i}`) * 9 + f * v, 7.4 + random(`y${i}`) * 3.4 + Math.sin(f / 14 + i) * 0.4, -1.5 - random(`z${i}`) * 3]} rotation={[0.35, -0.3, 0]} scale={0.62}>
      {[1, -1].map((l) => (
        <group key={l} scale={[l, 1, 1]}>
          <mesh geometry={extruir('murcielago', ALA, 0.02)} rotation={[0, batir, 0]}>
            <meshBasicMaterial color="#05020a" side={2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// Video de la portada de la página. La luz falla al final y vuelve al principio, así el corte no se nota.
export const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const ancho = width > height;
  const [ella, robot, el] = useMemo(() => ['velira', 'voltio', 'cuervo'].map((id) => aPersonaje(buscarMuestra(id)!.diseno)), []);
  const t = f / DURACION_PORTADA;
  const luna: [number, number, number] = ancho ? [-13.6, 18.6, -36] : [-9.5, 21, -36];
  const parpadeo = (a: number, b: number) => (f >= a && f < b ? 0.55 : 0);
  const apagon = Math.max(
    interpolate(f, [0, 10], [1, 0], {extrapolateRight: 'clamp'}),
    interpolate(f, [DURACION_PORTADA - 9, DURACION_PORTADA - 1], [0, 1], {extrapolateLeft: 'clamp'}),
    parpadeo(14, 17),
    parpadeo(DURACION_PORTADA - 26, DURACION_PORTADA - 23),
    parpadeo(DURACION_PORTADA - 17, DURACION_PORTADA - 12),
  );
  return (
    <AbsoluteFill>
      <EscenaPro
        fundido={false}
        niebla={[13, 42]}
        camara={() =>
          ancho
            ? {posicion: [-1.2 + t * 0.9, 2.1 + t * 0.15, 12.4 - t * 1.6], mira: [-2.7, 2.9, 0]}
            : {posicion: [0.5 - t * 0.6, 2.0, 14.2 - t * 1.6], mira: [0, 2.7, 0]}
        }
      >
        <LucesNochePro neon={NEON} principal={1.35} />
        <directionalLight position={[6, 5, 3]} intensity={0.9} color="#7b5cff" />
        <pointLight position={[0, 0.7, 3.2]} color={NEON} intensity={9} distance={7} />
        <Cielo luna={null} />
        <mesh position={[luna[0], luna[1], luna[2] + 1.5]}>
          <circleGeometry args={[2.1, 48]} />
          {/* Delante del halo, para que no la corte */}
          <meshBasicMaterial color="#f1e6ff" fog={false} />
        </mesh>
        <Halo posicion={luna} color="#b9a6ff" tam={17} fuerza={0.6} />
        <SueloCalle neon={NEON} />
        <CasaExteriorPro neon={NEON} puerta={0} posicion={[0.4, 0, -9]} />
        <Ventanal p={[-2.5, 2.7, -6.38]} a={0.72} h={2.5} color="#ff3fc8" luz={Math.sin(f / 5) > 0.93 ? 0.35 : 1} />
        <Ventanal p={[3.3, 2.7, -6.38]} a={0.72} h={2.5} color="#8a4bff" luz={0.8 + Math.sin(f / 17) * 0.12} />
        <pointLight position={[0.4, 8, -2]} color="#9a7bff" intensity={70} distance={16} />
        <Arbol posicion={[-6.8, 0, -4.2]} escala={1.25} semilla={0.6} />
        <Arbol posicion={[7.4, 0, -4.6]} escala={1.35} semilla={2.4} />
        <Reja x={-9.8} z={-1.2} tramos={17} />
        <Reja x={3.35} z={-1.2} tramos={17} />
        {Array.from({length: 7}, (_, i) => (
          <Murcielago key={i} i={i} />
        ))}
        <Polvo centro={[0, 2.5, 3]} tam={[14, 5, 6]} color="#ff9be6" cantidad={130} />
        <PersonajePro personaje={robot} x={-1.75} z={0.1} giro={0.3} mirar={Math.sin(t * Math.PI * 2) * 0.25} semilla={2} />
        <PersonajePro personaje={ella} x={0} z={1.3} giro={-0.08} mirar={-0.1} saludando={f > 60 && f < 170} semilla={1} />
        <PersonajePro personaje={el} x={1.8} z={0.2} giro={-0.35} mirar={0.3 - Math.sin(t * Math.PI) * 0.5} linterna semilla={4} />
      </EscenaPro>
      <AbsoluteFill style={{background: 'radial-gradient(75% 75% at 60% 50%, transparent 45%, rgba(6,3,12,0.7))'}} />
      <AbsoluteFill style={{backgroundColor: '#0a0610', opacity: apagon}} />
    </AbsoluteFill>
  );
};
