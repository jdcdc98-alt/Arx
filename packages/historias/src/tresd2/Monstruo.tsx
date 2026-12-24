import React, {useMemo} from 'react';
import {random, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Halo} from './base';

// Monstruo estilo anime (no de bloques): alto, con cuernos, alas, garras y cola.
// Cuerpo negro, detalles rojos que brillan y un aura morada de villano.
// Usa sombreado tipo caricatura y contorno negro, igual que los personajes.

type Vec = [number, number, number];

type Props = {
  posicion: Vec;
  escala?: number;
  giro?: number;
  colorCuerpo: string;
  colorDetalles: string;
  colorAura: string;
  aparicion?: number; // 0 escondido bajo tierra, 1 de pie
  alas?: number; // 0 plegadas, 1 abiertas
  rugido?: number; // 0 a 1
  golpe?: number; // 0 a 1 (retrocede por el poder)
  ojos?: number; // brillo de ojos 0 a 1
  aura?: number; // fuerza del aura
};

const useDegradado = () =>
  useMemo(() => {
    const datos = new Uint8Array([40, 110, 200, 255]);
    const t = new THREE.DataTexture(datos, 4, 1, THREE.RedFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);

// Pieza con contorno (versión simple para el monstruo).
const P: React.FC<{
  geo: THREE.BufferGeometry;
  pos?: Vec;
  rot?: Vec;
  esc?: Vec | number;
  mat: React.ReactNode;
  borde?: number;
}> = ({geo, pos, rot, esc, mat, borde = 0.05}) => (
  <group position={pos} rotation={rot} scale={esc}>
    <mesh geometry={geo} castShadow>
      {mat}
    </mesh>
    {borde > 0 ? (
      <mesh geometry={geo} scale={1 + borde}>
        <meshBasicMaterial color="#000000" side={THREE.BackSide} />
      </mesh>
    ) : null}
  </group>
);

// Cuerno curvo: varios conos que se van afinando sobre una curva.
const Cuerno: React.FC<{lado: 1 | -1; color: string; detalle: string}> = ({lado, color, detalle}) => {
  const tramos = 6;
  const piezas = [];
  for (let i = 0; i < tramos; i++) {
    const t = i / tramos;
    const r = 0.16 * (1 - t) + 0.02;
    piezas.push(
      <mesh key={i} position={[lado * (0.1 + t * 0.5 + t * t * 0.4), t * 0.9 - t * t * 0.15, -t * t * 0.5]} rotation={[-t * 0.9, 0, -lado * (0.6 - t * 0.9)]}>
        <cylinderGeometry args={[r * 0.8, r, 0.26, 10]} />
        <meshToonMaterial color={i >= tramos - 2 ? detalle : color} emissive={i >= tramos - 2 ? detalle : '#000000'} emissiveIntensity={i >= tramos - 2 ? 1.2 : 0} />
      </mesh>,
    );
  }
  return <group>{piezas}</group>;
};

// Ala de murciélago: huesos + membrana.
const Ala: React.FC<{lado: 1 | -1; abierta: number; color: string; detalle: string; aleteo: number}> = ({lado, abierta, color, detalle, aleteo}) => {
  const membrana = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(2.6, 1.6);
    s.quadraticCurveTo(2.4, 0.6, 3.2, 0.1);
    s.quadraticCurveTo(2.4, -0.1, 2.5, -0.9);
    s.quadraticCurveTo(1.8, -0.6, 1.6, -1.6);
    s.quadraticCurveTo(1.0, -0.9, 0.3, -1.2);
    s.lineTo(0, 0);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  const bordeGeo = useMemo(() => {
    const pts = [
      [2.6, 1.6],
      [3.2, 0.1],
      [2.5, -0.9],
      [1.6, -1.6],
      [0.3, -1.2],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0.01));
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);
  const giro = (1 - abierta) * 1.3 + aleteo;
  return (
    <group rotation={[0, lado * -giro, 0]} scale={[lado, 1, 1]}>
      <group rotation={[0, 0, 0.25]}>
        <mesh geometry={membrana}>
          <meshToonMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.94} />
        </mesh>
        <line>
          <primitive object={bordeGeo} attach="geometry" />
          <lineBasicMaterial color={detalle} />
        </line>
        {[
          [2.6, 1.6],
          [3.2, 0.1],
          [2.5, -0.9],
          [1.6, -1.6],
        ].map(([x, y], i) => {
          const largo = Math.hypot(x, y);
          return (
            <mesh key={i} position={[x / 2, y / 2, 0.02]} rotation={[0, 0, Math.atan2(y, x) - Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.07, largo, 8]} />
              <meshToonMaterial color="#1a0d12" />
            </mesh>
          );
        })}
        <mesh position={[2.6, 1.6, 0]} rotation={[0, 0, -0.6]}>
          <coneGeometry args={[0.07, 0.35, 8]} />
          <meshToonMaterial color={detalle} emissive={detalle} emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
};

const Garras: React.FC<{detalle: string; abiertas?: number}> = ({detalle, abiertas = 1}) => (
  <group>
    {[-0.12, -0.04, 0.04, 0.12].map((gx, i) => (
      <mesh key={i} position={[gx * 1.5, -0.32, 0.1]} rotation={[0.5 * abiertas, 0, gx * 2]}>
        <coneGeometry args={[0.05, 0.5, 8]} />
        <meshToonMaterial color={detalle} emissive={detalle} emissiveIntensity={0.9} />
      </mesh>
    ))}
  </group>
);

export const Monstruo: React.FC<Props> = ({
  posicion,
  escala = 1,
  giro = 0,
  colorCuerpo,
  colorDetalles,
  colorAura,
  aparicion = 1,
  alas = 1,
  rugido = 0,
  golpe = 0,
  ojos = 1,
  aura = 1,
}) => {
  const frame = useCurrentFrame();
  const grad = useDegradado();
  const esfera = useMemo(() => new THREE.SphereGeometry(1, 28, 20), []);
  const capsula = useMemo(() => new THREE.CapsuleGeometry(0.3, 1.2, 8, 16), []);
  const respira = Math.sin(frame / 14);
  const aleteo = Math.sin(frame / 9) * 0.12 * alas;
  const subida = (1 - aparicion) * -9;
  const pulso = 0.75 + 0.25 * Math.sin(frame / 5);

  // Negro con un toque morado para que la luz marque la forma.
  const tonoCuerpo = `#${new THREE.Color(colorCuerpo).lerp(new THREE.Color('#3a2a4a'), 0.16).getHexString()}`;
  const tonoPiel = `#${new THREE.Color(colorCuerpo).lerp(new THREE.Color('#4a1a30'), 0.3).getHexString()}`;
  const cuerpo = <meshToonMaterial color={tonoCuerpo} gradientMap={grad} />;
  const piel2 = <meshToonMaterial color={tonoPiel} gradientMap={grad} />;
  const rojo = (fuerza = 1) => <meshToonMaterial color={colorDetalles} emissive={colorDetalles} emissiveIntensity={fuerza * pulso} />;

  const brazoRot = -0.3 - rugido * 0.9 + Math.sin(frame / 20) * 0.08;
  const cabezaRot = -rugido * 0.45 + golpe * -0.4;

  const particulas = useMemo(() => new THREE.BufferGeometry(), []);
  const n = 90;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const ang = random(`ma${i}`) * Math.PI * 2;
    const rad = 1.5 + random(`mr${i}`) * 2.5;
    pos[i * 3] = Math.cos(ang) * rad;
    pos[i * 3 + 1] = ((random(`mh${i}`) * 9 + frame * 0.04 * (0.5 + random(`ms${i}`))) % 9);
    pos[i * 3 + 2] = Math.sin(ang) * rad * 0.6 - 0.5;
  }
  particulas.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  return (
    <group position={[posicion[0], posicion[1] + subida * escala, posicion[2] - golpe * 2]} scale={escala} rotation={[golpe * -0.25, giro, 0]}>
      {/* Aura morada */}
      <group>
        {[0, 1, 2, 3].map((i) => (
          <Halo key={i} posicion={[0, 3 + i * 1.2, -0.8]} color={colorAura} tam={(7 + i) * (0.9 + 0.1 * Math.sin(frame / 8 + i))} fuerza={Math.min(0.75, 0.35 * aura)} />
        ))}
        <points geometry={particulas}>
          <pointsMaterial color={colorAura} size={0.12} transparent opacity={0.9 * aura} blending={THREE.AdditiveBlending} depthWrite={false} />
        </points>
        <pointLight position={[0, 4, 1.5]} color={colorAura} intensity={10 * aura} distance={14} />
        {/* Luz de contorno por detrás y relleno suave por delante */}
        <pointLight position={[0, 6.5, -2.2]} color={colorAura} intensity={60} distance={9} />
        <pointLight position={[1.5, 5, 4]} color="#c8b6ff" intensity={9} distance={10} />
        <pointLight position={[0, 1, 2]} color={colorDetalles} intensity={10} distance={6} />
      </group>

      {/* Piernas (estilo bestia, inclinadas) */}
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 0.45, 3.1, 0]}>
          <P geo={capsula} pos={[0, -0.75, 0.2]} rot={[-0.4, 0, l * 0.08]} esc={[1.15, 1.2, 1.15]} mat={cuerpo} />
          <P geo={capsula} pos={[0, -2.1, 0.0]} rot={[0.35, 0, 0]} esc={[0.8, 1.15, 0.8]} mat={piel2} />
          <group position={[0, -3.0, 0.3]}>
            <P geo={esfera} esc={[0.35, 0.15, 0.5]} mat={cuerpo} />
            <group position={[0, 0.25, 0.25]} rotation={[-1.1, 0, 0]}>
              <Garras detalle={colorDetalles} />
            </group>
          </group>
          <mesh position={[0, -1.45, 0.38]} rotation={[0.2, 0, 0]}>
            <torusGeometry args={[0.26, 0.03, 8, 24]} />
            {rojo(1)}
          </mesh>
        </group>
      ))}

      {/* Cola */}
      {new Array(8).fill(0).map((_, i) => {
        const t = i / 8;
        return (
          <mesh key={i} position={[Math.sin(frame / 15 + t * 3) * t * 0.8, 2.3 - t * 1.6, -0.6 - t * 2.2]} scale={0.32 * (1 - t * 0.75)}>
            <sphereGeometry args={[1, 16, 12]} />
            {i === 7 ? rojo(1.2) : cuerpo}
          </mesh>
        );
      })}

      {/* Torso */}
      <group position={[0, 0, 0]} scale={[1 + respira * 0.015, 1 + respira * 0.02, 1 + respira * 0.02]}>
        <P geo={esfera} pos={[0, 3.05, 0]} esc={[0.62, 0.42, 0.45]} mat={cuerpo} />
        <P geo={esfera} pos={[0, 3.75, 0.05]} esc={[0.5, 0.62, 0.4]} mat={piel2} />
        <P geo={esfera} pos={[0, 4.75, 0]} esc={[1.05, 0.82, 0.62]} mat={cuerpo} />
        {/* Marcas rojas en el pecho (forma de V) y núcleo brillante */}
        {[-1, 1].map((l) => (
          <mesh key={l} position={[l * 0.34, 4.5, 0.55]} rotation={[0.3, 0, l * 0.6]}>
            <boxGeometry args={[0.06, 0.95, 0.04]} />
            {rojo(1.4)}
          </mesh>
        ))}
        <mesh position={[0, 4.1, 0.52]}>
          <sphereGeometry args={[0.13, 16, 16]} />
          {rojo(2.2)}
        </mesh>
        <Halo posicion={[0, 4.1, 0.65]} color={colorDetalles} tam={1.2} fuerza={0.6 * pulso} />
        {[-1, 0, 1].map((k) => (
          <mesh key={k} position={[0, 3.6 + k * 0.22, 0.4]}>
            <boxGeometry args={[0.36 - Math.abs(k) * 0.08, 0.03, 0.03]} />
            {rojo(0.9)}
          </mesh>
        ))}
      </group>

      {/* Alas */}
      <group position={[0, 4.9, -0.55]}>
        <group position={[0.45, 0, 0]}>
          <Ala lado={1} abierta={alas} color="#14080c" detalle={colorDetalles} aleteo={aleteo} />
        </group>
        <group position={[-0.45, 0, 0]}>
          <Ala lado={-1} abierta={alas} color="#14080c" detalle={colorDetalles} aleteo={aleteo} />
        </group>
      </group>

      {/* Brazos largos con garras */}
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 1.12, 5.15, 0]} rotation={[brazoRot, 0, l * (0.35 + rugido * 0.5)]}>
          <P geo={esfera} esc={[0.38, 0.36, 0.36]} mat={cuerpo} />
          <mesh position={[l * 0.15, -0.35, 0.35]} rotation={[0.3, 0, -l * 0.5]}>
            <coneGeometry args={[0.12, 0.5, 8]} />
            {rojo(1)}
          </mesh>
          <P geo={capsula} pos={[0, -1.0, 0]} esc={[0.8, 1.05, 0.8]} mat={cuerpo} />
          <group position={[0, -1.95, 0]} rotation={[-0.5 - rugido * 0.4, 0, 0]}>
            <P geo={capsula} pos={[0, -0.9, 0]} esc={[0.68, 1.05, 0.68]} mat={piel2} />
            <mesh position={[0, -0.45, 0]}>
              <torusGeometry args={[0.27, 0.03, 8, 20]} />
              {rojo(1.2)}
            </mesh>
            <group position={[0, -1.9, 0]}>
              <P geo={esfera} esc={[0.24, 0.28, 0.18]} mat={cuerpo} />
              <Garras detalle={colorDetalles} abiertas={0.6 + rugido * 0.6} />
            </group>
          </group>
        </group>
      ))}

      {/* Cuello y cabeza */}
      <P geo={capsula} pos={[0, 5.6, 0.12]} esc={[0.85, 0.42, 0.85]} mat={piel2} />
      <group position={[0, 6.2, 0.3]} rotation={[cabezaRot, Math.sin(frame / 40) * 0.12, Math.sin(frame / 33) * 0.05]}>
        <P geo={esfera} esc={[0.48, 0.56, 0.5]} mat={cuerpo} />
        {/* Hocico y mandíbula */}
        <P geo={esfera} pos={[0, -0.32, 0.38]} esc={[0.4, 0.26, 0.38]} mat={piel2} />
        <group position={[0, -0.45, 0.35]} rotation={[0.15 + rugido * 0.55, 0, 0]}>
          <P geo={esfera} pos={[0, -0.08, 0.05]} esc={[0.36, 0.14, 0.34]} mat={cuerpo} />
          {[-0.18, -0.06, 0.06, 0.18].map((dx) => (
            <mesh key={dx} position={[dx, 0.04, 0.32]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.035, 0.14, 6]} />
              <meshToonMaterial color="#f5eef2" />
            </mesh>
          ))}
        </group>
        <mesh position={[0, -0.38, 0.62]} scale={[1, 0.3 + rugido * 2.2, 1]}>
          <boxGeometry args={[0.42, 0.05, 0.05]} />
          {rojo(2)}
        </mesh>
        {/* Ojos rasgados rojos */}
        {[-1, 1].map((l) => (
          <group key={l}>
            <mesh position={[l * 0.19, 0.08, 0.45]} rotation={[0, l * 0.35, l * -0.4]}>
              <boxGeometry args={[0.26, 0.07, 0.04]} />
              <meshBasicMaterial color={colorDetalles} />
            </mesh>
            <Halo posicion={[l * 0.19, 0.08, 0.52]} color={colorDetalles} tam={0.9} fuerza={ojos * 0.9} />
            <mesh position={[l * 0.19, 0.19, 0.45]} rotation={[0, 0, l * -0.5]}>
              <boxGeometry args={[0.3, 0.05, 0.05]} />
              <meshToonMaterial color="#000000" />
            </mesh>
          </group>
        ))}
        {/* Cuernos */}
        {[-1, 1].map((l) => (
          <group key={l} position={[l * 0.26, 0.38, -0.05]} scale={1.9}>
            <Cuerno lado={l as 1 | -1} color="#1c0f14" detalle={colorDetalles} />
          </group>
        ))}
        {/* Melena de púas */}
        {new Array(7).fill(0).map((_, i) => (
          <mesh key={i} position={[(i - 3) * 0.12, 0.3 - Math.abs(i - 3) * 0.06, -0.55]} rotation={[-2.2, 0, (i - 3) * 0.2]}>
            <coneGeometry args={[0.1, 0.7, 8]} />
            {i % 2 ? rojo(0.8) : cuerpo}
          </mesh>
        ))}
      </group>
    </group>
  );
};
