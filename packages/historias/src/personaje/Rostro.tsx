import React from 'react';
import type {Aspecto, Estilo} from '@arx/personaje';
import {tono} from '../tresd/utiles3d';
import {aro, Bloque, caja, disco, esfera, Material, MEDIDAS} from './piezas';

export type Gesto = {parpadeo: number; habla: number; bocaAbierta: number; hablando: boolean; miedo: boolean; asustado: boolean};
type Props = {estilo: Estilo; ojos: Aspecto['ojos']; colorOjos: string; colorPelo: string; colorPiel: string; g: Gesto};

export const Rostro: React.FC<Props> = (p) => (p.estilo === 'anime' ? <RostroAnime {...p} /> : p.estilo === 'robot' ? <RostroRobot {...p} /> : <RostroBloques {...p} />);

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

const RostroBloques: React.FC<Props> = ({ojos, colorOjos, colorPelo, colorPiel, g}) => (
  <>
    {LADOS.map((l) => (
      <group key={l}>
        <group position={[l * 0.19, 0.02, 0.45]} rotation={[0, 0, ojos === 'felinos' ? l * 0.35 : 0]} scale={[1, g.parpadeo * (g.asustado ? 1.25 : 1), 1]}>
          <mesh
            geometry={ojos === 'redondos' ? esfera(0.1) : caja(0.14, 0.19, 0.06, 0.06)}
            scale={ojos === 'redondos' ? [1, 1, 0.35] : ojos === 'felinos' ? [1.35, 0.6, 1] : ojos === 'brillo' ? [1.1, 1.05, 1] : 1}
          >
            {ojos === 'brillo' ? (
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
          <mesh position={ojos === 'cansados' ? [-0.03, -0.015, 0.035] : ojos === 'felinos' ? [-0.05, 0.02, 0.03] : [-0.03, 0.045, 0.035]} scale={ojos === 'felinos' ? 0.6 : 1}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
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

// Ojos grandes por capas: blanco, iris, pupila, dos brillos y pestaña gruesa.
const RostroAnime: React.FC<Props> = ({ojos, colorOjos, colorPelo, colorPiel, g}) => {
  const alto = ojos === 'redondos' ? 0.17 : ojos === 'felinos' ? 0.125 : 0.18;
  const ancho = ojos === 'redondos' ? 0.155 : ojos === 'felinos' ? 0.15 : 0.13;
  const capa = (ex: number, ey: number, z: number, color: string, x = 0, y = 0) => (
    <mesh geometry={disco()} position={[x, y, z]} scale={[ex, ey, 1]}>
      <meshBasicMaterial color={color} />
    </mesh>
  );
  return (
    <>
      {LADOS.map((l) => (
        <group key={l}>
          <group position={[l * 0.21, -0.05, 0.455]} rotation={[0, l * 0.14, ojos === 'felinos' ? l * 0.2 : 0]}>
            <group scale={[1, g.parpadeo * (g.asustado ? 1.12 : 1), 1]}>
              {capa(ancho, alto, 0.004, '#fbf6ff')}
              {capa(ancho * 0.74, alto * 0.84, 0.008, tono(colorOjos, -0.08), 0, -0.008)}
              {capa(ancho * 0.6, alto * 0.5, 0.012, ojos === 'brillo' ? tono(colorOjos, 0.3) : tono(colorOjos, 0.14), 0, -alto * 0.32)}
              {capa(ancho * (ojos === 'felinos' ? 0.13 : 0.36), alto * (ojos === 'felinos' ? 0.72 : 0.42), 0.016, ojos === 'brillo' ? '#ffffff' : '#0a0512')}
              {capa(0.036, 0.046, 0.02, '#ffffff', -0.035, alto * 0.36)}
              {capa(0.018, 0.022, 0.02, '#ffffff', 0.04, -alto * 0.35)}
              {ojos === 'cansados' ? (
                <mesh geometry={caja(ancho * 2.1, alto * 0.92, 0.016, 0.006)} position={[0, alto * 0.58, 0.018]}>
                  <Material estilo="anime" papel="piel" color={tono(colorPiel, -0.03)} />
                </mesh>
              ) : null}
            </group>
            <mesh geometry={caja(0.3, 0.045, 0.03, 0.014)} position={[0, (ojos === 'cansados' ? alto * 0.12 : alto) * g.parpadeo, 0.02]} rotation={[0, 0, -l * 0.08]} scale={[ancho / 0.13, 1, 1]}>
              <meshBasicMaterial color="#0d0716" />
            </mesh>
          </group>
          <Ceja lado={l} x={0.21} y={0.22} z={0.475} color={tono(colorPelo, -0.05)} g={g} ancho={1.1} />
          <mesh geometry={disco()} position={[l * 0.29, -0.24, 0.42]} rotation={[0.2, l * 0.5, 0]} scale={[0.07, 0.035, 1]}>
            <meshBasicMaterial color="#ff6f9c" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
      <mesh geometry={disco()} position={[0, -0.33, 0.436]} rotation={[0.3, 0, 0]} scale={[g.miedo ? 0.075 : 0.06, 0.02 * g.bocaAbierta, 1]}>
        <meshBasicMaterial color="#6d1730" />
      </mesh>
    </>
  );
};

// Pantalla negra con ojos y boca de luz.
const RostroRobot: React.FC<Props> = ({estilo, ojos, colorOjos, g}) => {
  const [a, h, f] = MEDIDAS.robot.cabeza;
  // Un ojo oscuro no se vería en la pantalla: se sube su luz.
  const luz = tono(colorOjos, 0);
  const color = luminoso(luz);
  const z = f / 2 + 0.035;
  const mat = <meshStandardMaterial color={color} emissive={color} emissiveIntensity={ojos === 'brillo' ? 2.4 : 1.5} />;
  return (
    <>
      <Bloque estilo={estilo} color="#0a0711" t={[a * 0.86, h * 0.72, 0.06]} radio={0.02} p={[0, -0.02, f / 2]} contorno={0.03} />
      {LADOS.map((l) => (
        <group key={l} position={[l * 0.2, 0.05, z]} rotation={[0, 0, ojos === 'felinos' ? l * 0.35 : 0]} scale={[1, g.parpadeo * (g.asustado ? 1.25 : 1), 1]}>
          {ojos === 'redondos' ? (
            <mesh geometry={disco()} scale={0.1}>{mat}</mesh>
          ) : ojos === 'brillo' ? (
            <>
              <mesh geometry={aro(0.09, 0.022)}>{mat}</mesh>
              <mesh geometry={disco()} scale={0.035}>{mat}</mesh>
            </>
          ) : (
            <mesh geometry={caja(0.17, 0.17, 0.02, 0.008)} scale={ojos === 'felinos' ? [1.25, 0.42, 1] : ojos === 'cansados' ? [1.1, 0.4, 1] : 1} position={[0, ojos === 'cansados' ? -0.04 : 0, 0]}>
              {mat}
            </mesh>
          )}
        </group>
      ))}
      {[-2, -1, 0, 1, 2].map((i) => (
        <mesh key={i} geometry={caja(0.05, 0.04, 0.02, 0.006)} position={[i * 0.066, -0.2, z]} scale={[1, g.miedo ? 1 + (Math.abs(i) % 2) * 1.6 : 0.6 + (g.bocaAbierta - 0.6) * (1.2 - Math.abs(i) * 0.3), 1]}>
          {mat}
        </mesh>
      ))}
    </>
  );
};

const luminoso = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const claro = Math.max((n >> 16) & 255, (n >> 8) & 255, n & 255) / 255;
  return claro < 0.6 ? tono(hex, 0.6 - claro + 0.1) : hex;
};
