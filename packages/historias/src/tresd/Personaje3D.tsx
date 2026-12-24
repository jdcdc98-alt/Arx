import React from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Personaje} from '../esquema';
import {tono, useCajaRedonda, usePlanoRedondo, useTexturaImagen} from './utiles3d';

// Personaje 3D de bloques redondeados. Mide unas 3.3 unidades de alto.
// Los pies están en y = 0. Mira hacia la cámara (eje +z) si giro = 0.

type Props = {
  personaje: Personaje;
  x: number;
  z?: number;
  giro?: number; // radianes, gira el cuerpo
  hablando?: boolean;
  caminando?: boolean;
  temblando?: boolean;
  saltando?: number; // 0 a 1
  saludando?: boolean;
  linterna?: boolean;
  semilla?: number;
};

const Ropa: React.FC<{color: string; rugosidad?: number}> = ({color, rugosidad = 0.7}) => (
  <meshStandardMaterial color={color} roughness={rugosidad} metalness={0.05} />
);

export const Personaje3D: React.FC<Props> = ({
  personaje,
  x,
  z = 0,
  giro = 0,
  hablando = false,
  caminando = false,
  temblando = false,
  saltando = 0,
  saludando = false,
  linterna = false,
  semilla = 0,
}) => {
  const frame = useCurrentFrame() + semilla * 37;

  const cabeza = useCajaRedonda(0.92, 0.92, 0.88, 0.24);
  const pelo = useCajaRedonda(0.98, 0.32, 0.9, 0.15);
  const torso = useCajaRedonda(0.92, 1.0, 0.56, 0.26);
  const brazo = useCajaRedonda(0.36, 1.05, 0.38, 0.17);
  const pierna = useCajaRedonda(0.42, 1.2, 0.44, 0.2);
  const ojo = useCajaRedonda(0.14, 0.18, 0.06, 0.05);
  const boca = useCajaRedonda(0.26, 0.1, 0.05, 0.04);
  const placaCara = usePlanoRedondo(0.74, 0.74, 0.2);
  const textura = useTexturaImagen(personaje.imagen);

  const paso = caminando ? Math.sin(frame / 4) * 0.55 : 0;
  const respiracion = Math.sin(frame / 18) * 0.025;
  const rebote = caminando ? Math.abs(Math.sin(frame / 4)) * 0.08 : 0;
  const temblor = temblando ? Math.sin(frame * 2.3) * 0.05 : 0;
  const salto = Math.sin(Math.min(1, Math.max(0, saltando)) * Math.PI) * 1.1;
  const parpadeo = frame % 95 < 4 ? 0.15 : 1;
  const bocaAbierta = hablando ? 0.8 + Math.abs(Math.sin(frame / 2.2)) * 1.8 : temblando ? 1.2 : 0.7;

  const brazoIzq = caminando ? -paso : temblando ? Math.sin(frame * 2) * 0.15 : respiracion * 4;
  const brazoDer = saludando
    ? -2.6 + Math.sin(frame / 3) * 0.35
    : linterna
      ? -1.35
      : caminando
        ? paso
        : temblando
          ? -Math.sin(frame * 2) * 0.15
          : -respiracion * 4;

  const usaImagen = personaje.imagen.trim() !== '';
  const completo = usaImagen && personaje.modoImagen === 'completo';
  const cara = usaImagen && personaje.modoImagen === 'cara';
  const camisaOscura = tono(personaje.colorCamisa, -0.12);

  if (completo) {
    // La imagen reemplaza al personaje: un cartel de pie que se mueve y recibe luz.
    const img = textura?.image as {width?: number; height?: number} | undefined;
    const proporcion = img?.width && img?.height ? img.width / img.height : 0.5;
    const alto = 3.4;
    return (
      <group position={[x + temblor, salto + rebote, z]} rotation={[0, giro * 0.3, paso * 0.08]}>
        {textura ? (
          <mesh position={[0, alto / 2, 0]} castShadow>
            <planeGeometry args={[alto * proporcion, alto]} />
            <meshStandardMaterial map={textura} transparent alphaTest={0.1} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        ) : null}
      </group>
    );
  }

  return (
    <group position={[x + temblor, salto + rebote, z]} rotation={[0, giro, 0]}>
      {/* Piernas */}
      <group position={[-0.23, 1.2, 0]} rotation={[paso, 0, 0]}>
        <mesh geometry={pierna} position={[0, -0.6, 0]} castShadow>
          <Ropa color={personaje.colorPantalon} />
        </mesh>
        <mesh position={[0, -1.14, 0.06]} castShadow>
          <boxGeometry args={[0.44, 0.14, 0.56]} />
          <Ropa color="#16101f" rugosidad={0.5} />
        </mesh>
      </group>
      <group position={[0.23, 1.2, 0]} rotation={[-paso, 0, 0]}>
        <mesh geometry={pierna} position={[0, -0.6, 0]} castShadow>
          <Ropa color={tono(personaje.colorPantalon, -0.05)} />
        </mesh>
        <mesh position={[0, -1.14, 0.06]} castShadow>
          <boxGeometry args={[0.44, 0.14, 0.56]} />
          <Ropa color="#16101f" rugosidad={0.5} />
        </mesh>
      </group>
      {/* Cuerpo */}
      <mesh geometry={torso} position={[0, 1.7 + respiracion, 0]} castShadow receiveShadow>
        <Ropa color={personaje.colorCamisa} />
      </mesh>
      {/* Brazos: giran desde el hombro */}
      <group position={[-0.66, 2.1 + respiracion, 0]} rotation={[brazoIzq, 0, 0.06]}>
        <mesh geometry={brazo} position={[0, -0.45, 0]} castShadow>
          <Ropa color={camisaOscura} />
        </mesh>
        <mesh position={[0, -0.9, 0]} castShadow>
          <sphereGeometry args={[0.17, 16, 16]} />
          <Ropa color={personaje.colorPiel} rugosidad={0.55} />
        </mesh>
      </group>
      <group position={[0.66, 2.1 + respiracion, 0]} rotation={[brazoDer, 0, -0.06]}>
        <mesh geometry={brazo} position={[0, -0.45, 0]} castShadow>
          <Ropa color={camisaOscura} />
        </mesh>
        <mesh position={[0, -0.9, 0]} castShadow>
          <sphereGeometry args={[0.17, 16, 16]} />
          <Ropa color={personaje.colorPiel} rugosidad={0.55} />
        </mesh>
        {linterna ? (
          <group position={[0, -1.05, 0.05]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.35, 16]} />
              <meshStandardMaterial color="#2a2a35" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.04, 16]} />
              <meshStandardMaterial color="#fff6c2" emissive="#fff6c2" emissiveIntensity={3} />
            </mesh>
          </group>
        ) : null}
      </group>
      {/* Cabeza */}
      <group position={[0, 2.72 + respiracion * 1.5, 0]} rotation={[0, 0, temblando ? temblor * 0.6 : 0]}>
        <mesh geometry={cabeza} castShadow receiveShadow>
          <meshStandardMaterial color={personaje.colorPiel} roughness={0.55} />
        </mesh>
        {cara ? (
          textura ? (
            <mesh geometry={placaCara} position={[0, 0, 0.452]} scale={hablando ? 1 + Math.abs(Math.sin(frame / 2.2)) * 0.03 : 1}>
              <meshStandardMaterial map={textura} roughness={0.6} />
            </mesh>
          ) : null
        ) : (
          <>
            <mesh geometry={pelo} position={[0, 0.36, 0]} castShadow>
              <meshStandardMaterial color={personaje.colorPelo} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.2, 0.43]}>
              <boxGeometry args={[0.56, 0.08, 0.05]} />
              <meshStandardMaterial color={personaje.colorPelo} roughness={0.6} />
            </mesh>
            {[-0.19, 0.19].map((ox) => (
              <group key={ox} position={[ox, 0.02, 0.45]} scale={[1, parpadeo, 1]}>
                <mesh geometry={ojo}>
                  <meshStandardMaterial color="#140b22" roughness={0.2} />
                </mesh>
                <mesh position={[-0.03, 0.04, 0.035]}>
                  <sphereGeometry args={[0.025, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}
            {[-0.26, 0.26].map((ox) => (
              <mesh key={ox} position={[ox, -0.15, 0.442]}>
                <circleGeometry args={[0.07, 20]} />
                <meshStandardMaterial color="#ff7aa8" transparent opacity={0.45} />
              </mesh>
            ))}
            <mesh geometry={boca} position={[0, -0.24, 0.45]} scale={[temblando ? 1.2 : 1, bocaAbierta, 1]}>
              <meshStandardMaterial color="#4a1426" roughness={0.4} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
};
