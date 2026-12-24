import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useCajaRedonda} from './utiles3d';

// Gatito 3D redondeado. Sus ojos brillan solos en la oscuridad.
export const Gato3D: React.FC<{x: number; y?: number; z?: number; escala?: number; brilloOjos?: number; giro?: number}> = ({
  x,
  y = 0,
  z = 0,
  escala = 1,
  brilloOjos = 1.5,
  giro = 0,
}) => {
  const frame = useCurrentFrame();
  const cuerpo = useCajaRedonda(1.0, 0.6, 0.6, 0.25);
  const cabeza = useCajaRedonda(0.7, 0.62, 0.6, 0.22);
  const oreja = useCajaRedonda(0.2, 0.24, 0.12, 0.05);
  const cola = useCajaRedonda(0.14, 0.8, 0.14, 0.06);
  const pata = useCajaRedonda(0.18, 0.3, 0.2, 0.08);
  const parpadeo = frame % 70 < 4 ? 0.15 : 1;
  const color = '#2c2340';
  return (
    <group position={[x, y, z]} scale={escala} rotation={[0, giro, 0]}>
      <mesh geometry={cuerpo} position={[0.15, 0.45, -0.1]} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {[-0.2, 0.45].map((px) => (
        <mesh key={px} geometry={pata} position={[px, 0.15, 0.05]} castShadow>
          <meshStandardMaterial color="#231b33" roughness={0.8} />
        </mesh>
      ))}
      <group position={[0.62, 0.6, -0.3]} rotation={[0, 0, -0.5 + Math.sin(frame / 6) * 0.35]}>
        <mesh geometry={cola} position={[0, 0.4, 0]} castShadow>
          <meshStandardMaterial color="#231b33" roughness={0.8} />
        </mesh>
      </group>
      <group position={[-0.3, 0.92, 0.05]} rotation={[0, 0.25, Math.sin(frame / 25) * 0.08]}>
        <mesh geometry={cabeza} castShadow>
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
        {[-0.2, 0.2].map((ox) => (
          <group key={ox} position={[ox, 0.36, 0]}>
            <mesh geometry={oreja} castShadow>
              <meshStandardMaterial color={color} roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.01, 0.065]}>
              <planeGeometry args={[0.1, 0.13]} />
              <meshStandardMaterial color="#ff7ad9" />
            </mesh>
          </group>
        ))}
        {[-0.15, 0.15].map((ox) => (
          <mesh key={ox} position={[ox, 0.04, 0.305]} scale={[1, parpadeo, 1]}>
            <boxGeometry args={[0.12, 0.13, 0.02]} />
            <meshStandardMaterial color="#39ff88" emissive="#39ff88" emissiveIntensity={brilloOjos} />
          </mesh>
        ))}
        <mesh position={[0, -0.1, 0.31]}>
          <boxGeometry args={[0.07, 0.05, 0.02]} />
          <meshStandardMaterial color="#ff7ad9" />
        </mesh>
      </group>
    </group>
  );
};
