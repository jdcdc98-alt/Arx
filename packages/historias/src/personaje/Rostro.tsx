import React from 'react';
import type {Aspecto} from '@arx/personaje';
import {tono} from '../tresd/utiles3d';
import {ESTRELLA, extruir} from './formas';
import {caja, esfera, Material} from './piezas';

export type Gesto = {parpadeo: number; habla: number; bocaAbierta: number; hablando: boolean; miedo: boolean; asustado: boolean};
type Props = {ojos: Aspecto['ojos']; colorOjos: string; colorPelo: string; colorPiel: string; g: Gesto};

// Cara del estilo bloques. Las de anime y robot están en caraDibujada.ts.
const LADOS = [-1, 1] as const;

const Ceja: React.FC<{lado: -1 | 1; x: number; y: number; z: number; color: string; g: Gesto; ancho?: number}> = ({lado, x, y, z, color, g, ancho = 1}) => (
  <mesh
    geometry={caja(0.18, 0.04, 0.03, 0.015)}
    position={[lado * x, y + (g.miedo ? 0.04 : 0) + (g.hablando ? g.habla * 0.015 : 0), z]}
    rotation={[0, 0, (lado < 0 ? 1 : -1) * (g.miedo ? -0.25 : 0.08)]}
    scale={[ancho, 1, 1]}
  >
    <meshStandardMaterial color={color} />
  </mesh>
);

export const RostroBloques: React.FC<Props> = ({ojos, colorOjos, colorPelo, colorPiel, g}) => (
  <>
    {LADOS.map((l) => (
      <group key={l}>
        <group position={[l * 0.19, 0.02, 0.45]} rotation={[0, 0, ojos === 'felinos' ? l * 0.35 : 0]} scale={[1, g.parpadeo * (g.asustado ? 1.25 : 1), 1]}>
          <mesh
            geometry={ojos === 'redondos' ? esfera(0.1) : ojos === 'estrella' ? extruir('estrella', ESTRELLA, 0.3) : caja(0.14, 0.19, 0.06, 0.06)}
            scale={ojos === 'redondos' ? [1, 1, 0.35] : ojos === 'estrella' ? [0.125, 0.125, 0.1] : ojos === 'felinos' ? [1.35, 0.6, 1] : ojos === 'brillo' ? [1.1, 1.05, 1] : 1}
          >
            {ojos === 'vacios' ? (
              <meshStandardMaterial color="#ffffff" emissive={colorOjos} emissiveIntensity={0.55} />
            ) : ojos === 'brillo' || ojos === 'estrella' ? (
              <meshStandardMaterial color={colorOjos} emissive={colorOjos} emissiveIntensity={1.4} />
            ) : (
              <meshPhysicalMaterial color={colorOjos} roughness={0.1} clearcoat={1} />
            )}
          </mesh>
          {ojos === 'felinos' ? (
            <mesh geometry={caja(0.03, 0.1, 0.02, 0.008)} position={[0, 0, 0.03]}>
              <meshBasicMaterial color="#08040f" />
            </mesh>
          ) : null}
          {ojos === 'cansados' ? (
            <mesh geometry={caja(0.18, 0.1, 0.05, 0.02)} position={[0, 0.062, 0.02]}>
              <Material estilo="bloques" papel="piel" color={tono(colorPiel, -0.04)} />
            </mesh>
          ) : null}
          {ojos === 'vacios' || ojos === 'estrella' ? null : (
          <mesh position={ojos === 'cansados' ? [-0.03, -0.015, 0.035] : ojos === 'felinos' ? [-0.05, 0.02, 0.03] : [-0.03, 0.045, 0.035]} scale={ojos === 'felinos' ? 0.6 : 1}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          )}
        </group>
        <Ceja lado={l} x={0.19} y={0.18} z={0.45} color={tono(colorPelo, -0.05)} g={g} />
        <mesh position={[l * 0.26, -0.15, 0.442]}>
          <circleGeometry args={[0.07, 20]} />
          <meshStandardMaterial color="#ff7aa8" transparent opacity={0.4} />
        </mesh>
      </group>
    ))}
    <mesh geometry={caja(0.26, 0.1, 0.05, 0.045)} position={[0, -0.24, 0.45]} scale={[g.miedo ? 1.15 : 1, g.bocaAbierta, 1]}>
      <meshStandardMaterial color="#4a1426" roughness={0.4} />
    </mesh>
  </>
);
