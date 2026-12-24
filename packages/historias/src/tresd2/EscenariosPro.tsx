import React, {useMemo} from 'react';
import {random, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {useCajaRedonda} from '../tresd/utiles3d';
import {Halo, Malla} from './base';
import {textura, type TipoTextura} from './texturas';

type Vec = [number, number, number];

// Foco de luz que apunta a un punto.
export const Foco: React.FC<{posicion: Vec; apunta: Vec; color: string; intensidad: number; angulo?: number; sombras?: boolean; distancia?: number}> = ({
  posicion,
  apunta,
  color,
  intensidad,
  angulo = 0.5,
  sombras = false,
  distancia = 14,
}) => {
  const objetivo = useMemo(() => new THREE.Object3D(), []);
  objetivo.position.set(...apunta);
  objetivo.updateMatrixWorld();
  return (
    <>
      <primitive object={objetivo} />
      <spotLight
        position={posicion}
        target={objetivo}
        angle={angulo}
        penumbra={0.6}
        intensity={intensidad}
        distance={distancia}
        decay={1.6}
        color={color}
        castShadow={sombras}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.002}
      />
    </>
  );
};

// Material con textura (color + relieve).
export const Tex: React.FC<{tipo: TipoTextura; color: string; rep?: number; rugosidad?: number; relieve?: number; lado?: THREE.Side}> = ({
  tipo,
  color,
  rep = 1,
  rugosidad = 0.85,
  relieve = 1,
  lado,
}) => {
  const t = textura(tipo, color, rep);
  return <meshStandardMaterial map={t.mapa} bumpMap={t.relieve} bumpScale={relieve} roughness={rugosidad} side={lado} />;
};

export const Cielo: React.FC<{luna?: Vec | null}> = ({luna = [8, 20, -36]}) => {
  const frame = useCurrentFrame();
  const estrellas = useMemo(() => {
    const pos = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      pos[i * 3] = (random(`s2x${i}`) - 0.5) * 120;
      pos[i * 3 + 1] = 5 + random(`s2y${i}`) * 60;
      pos[i * 3 + 2] = -45 - random(`s2z${i}`) * 15;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const caja = useCajaRedonda(3.2, 3.2, 0.4, 0.5);
  return (
    <>
      <points geometry={estrellas}>
        <pointsMaterial color="#ffffff" size={0.2} transparent opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 20))} fog={false} />
      </points>
      {luna ? (
        <>
          <mesh geometry={caja} position={luna}>
            <meshStandardMaterial color="#f4ecff" emissive="#f4ecff" emissiveIntensity={1.8} fog={false} />
          </mesh>
          <Halo posicion={luna} color="#b9a6ff" tam={16} fuerza={0.55} />
        </>
      ) : null}
    </>
  );
};

// Partículas de polvo flotando.
export const Polvo: React.FC<{centro: Vec; tam: Vec; color?: string; cantidad?: number; subir?: number}> = ({
  centro,
  tam,
  color = '#e8dcff',
  cantidad = 160,
  subir = 0.004,
}) => {
  const frame = useCurrentFrame();
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(cantidad * 3);
  for (let i = 0; i < cantidad; i++) {
    const y0 = random(`py${i}${color}`) * tam[1];
    pos[i * 3] = centro[0] + (random(`px${i}${color}`) - 0.5) * tam[0] + Math.sin(frame / 40 + i) * 0.15;
    pos[i * 3 + 1] = centro[1] - tam[1] / 2 + ((y0 + frame * subir * (0.5 + random(`pv${i}`))) % tam[1]);
    pos[i * 3 + 2] = centro[2] + (random(`pz${i}${color}`) - 0.5) * tam[2];
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial color={color} size={0.05} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
};

export const Arbol: React.FC<{posicion: Vec; escala?: number; semilla?: number}> = ({posicion, escala = 1, semilla = 0}) => {
  const frame = useCurrentFrame();
  const ramas = [
    {y: 3.2, r: 0.7, l: 2.2, g: 0.3},
    {y: 4.1, r: -0.8, l: 1.9, g: -0.5},
    {y: 5.0, r: 0.5, l: 1.5, g: 1.2},
    {y: 5.6, r: -0.4, l: 1.3, g: 2.4},
  ];
  return (
    <group position={posicion} scale={escala} rotation={[0, semilla, Math.sin(frame / 60 + semilla) * 0.01]}>
      <mesh position={[0, 3, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 6, 10]} />
        <Tex tipo="tablas" color="#2a1a22" rep={1} />
      </mesh>
      {ramas.map((b, i) => (
        <group key={i} position={[0, b.y, 0]} rotation={[0, b.g, b.r]}>
          <mesh position={[0, b.l / 2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.14, b.l, 8]} />
            <meshStandardMaterial color="#24151d" roughness={0.9} />
          </mesh>
          <mesh position={[0.2, b.l * 0.85, 0]} rotation={[0, 0, -0.9]}>
            <cylinderGeometry args={[0.02, 0.05, b.l * 0.45, 6]} />
            <meshStandardMaterial color="#24151d" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const SueloCalle: React.FC<{neon: string}> = ({neon}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6]} receiveShadow>
      <planeGeometry args={[80, 12]} />
      <meshStandardMaterial {...{}} color="#ffffff" map={textura('asfalto', '#221a30', 10).mapa} bumpMap={textura('asfalto', '#221a30', 10).relieve} roughness={0.35} metalness={0.15} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -10]} receiveShadow>
      <planeGeometry args={[80, 20]} />
      <Tex tipo="piedra" color="#3a2c4e" rep={12} rugosidad={0.7} />
    </mesh>
    <mesh position={[0, 0.06, 0]}>
      <boxGeometry args={[80, 0.1, 0.22]} />
      <meshStandardMaterial color="#4a3b60" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.12, 0.1]}>
      <boxGeometry args={[80, 0.02, 0.04]} />
      <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={2} />
    </mesh>
    {new Array(12).fill(0).map((_, i) => (
      <mesh key={i} position={[-20 + i * 3.6, 0.01, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.8, 0.18]} />
        <meshStandardMaterial color="#c9b98a" roughness={0.5} />
      </mesh>
    ))}
  </>
);

export const CiudadPro: React.FC<{neon: string}> = ({neon}) => {
  const frame = useCurrentFrame();
  const edificios = [
    {x: -10, w: 4.8, h: 10, z: -14},
    {x: -5, w: 3.8, h: 14, z: -16},
    {x: -0.6, w: 4, h: 9, z: -13},
    {x: 3.6, w: 3.6, h: 12.5, z: -15},
    {x: 8, w: 4.8, h: 10.5, z: -14},
  ];
  return (
    <>
      {edificios.map((b, i) => {
        const filas = Math.floor((b.h - 1) / 1.5);
        const cols = Math.floor(b.w / 1.1);
        const borde = i % 2 ? neon : '#00e5ff';
        return (
          <group key={i} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]} receiveShadow>
              <boxGeometry args={[b.w, b.h, 3]} />
              <Tex tipo="piedra" color={i % 2 ? '#1a0d30' : '#1e1038'} rep={3} />
            </mesh>
            <mesh position={[0, b.h + 0.05, 1.5]}>
              <boxGeometry args={[b.w + 0.05, 0.12, 0.12]} />
              <meshStandardMaterial color={borde} emissive={borde} emissiveIntensity={3} />
            </mesh>
            {new Array(filas).fill(0).map((_, f) =>
              new Array(cols).fill(0).map((__, c) => {
                const id = `${i}-${f}-${c}`;
                const encendida = random(`w2${id}`) > 0.45;
                const apaga = random(`q2${id}`) > 0.92 && Math.sin(frame / 3 + f) > 0.6;
                const color = random(`k2${id}`) > 0.5 ? '#ffd76a' : '#b98cff';
                return (
                  <mesh key={id} position={[-b.w / 2 + 0.6 + c * 1.1, 1.2 + f * 1.5, 1.51]}>
                    <planeGeometry args={[0.5, 0.75]} />
                    <meshStandardMaterial color={encendida && !apaga ? color : '#0a0418'} emissive={color} emissiveIntensity={encendida && !apaga ? 1.5 : 0} />
                  </mesh>
                );
              }),
            )}
          </group>
        );
      })}
    </>
  );
};

export const FarolaPro: React.FC<{posicion: Vec; neon: string}> = ({posicion, neon}) => {
  const frame = useCurrentFrame();
  const luz = frame % 120 > 112 ? 0.25 : 1;
  const cabeza = useCajaRedonda(0.7, 0.45, 0.7, 0.14);
  return (
    <group position={posicion}>
      <mesh position={[0, 2.4, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 4.8, 14]} />
        <meshStandardMaterial color="#251836" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh geometry={cabeza} position={[0, 4.95, 0]}>
        <meshStandardMaterial color="#fff3c4" emissive="#fff3c4" emissiveIntensity={2.4 * luz} />
      </mesh>
      <Halo posicion={[0, 4.95, 0]} color="#ffe2a8" tam={3.5} fuerza={0.8 * luz} />
      <mesh position={[0, 5.22, 0]}>
        <boxGeometry args={[0.8, 0.06, 0.8]} />
        <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={2} />
      </mesh>
      <pointLight position={[0, 4.6, 0.6]} color="#ffe2a8" intensity={40 * luz} distance={14} decay={1.6} />
    </group>
  );
};

// Casa por fuera (frente). "puerta" de 0 a 1.
export const CasaExteriorPro: React.FC<{neon: string; puerta: number; posicion?: Vec}> = ({neon, puerta, posicion = [0, 0, -3]}) => {
  const frame = useCurrentFrame();
  const brillo = Math.sin(frame / 5) > 0.85 ? 0.2 : 1;
  const farol = 0.8 + Math.sin(frame / 3) * 0.1 + (frame % 47 < 3 ? -0.5 : 0);
  return (
    <group position={posicion}>
      <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[9, 6.4, 5]} />
        <Tex tipo="tablas" color="#3a2550" rep={2} />
      </mesh>
      {/* Techo de dos aguas */}
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 2.45, 7.75, 0]} rotation={[0, 0, l * -0.62]} castShadow>
          <boxGeometry args={[6.1, 0.3, 5.8]} />
          <Tex tipo="tablas" color="#1c1030" rep={3} />
        </mesh>
      ))}
      <mesh position={[0, 7.6, 2.4]}>
        <boxGeometry args={[7.4, 2.4, 0.2]} />
        <Tex tipo="tablas" color="#2c1b40" rep={1} />
      </mesh>
      <mesh position={[2.6, 9.5, -0.5]} castShadow>
        <boxGeometry args={[0.9, 2.2, 0.9]} />
        <Tex tipo="piedra" color="#2a1d36" rep={1} />
      </mesh>
      {/* Ventana redonda del ático */}
      <mesh position={[0, 7.5, 2.52]}>
        <circleGeometry args={[0.55, 24]} />
        <meshStandardMaterial color="#8a2be2" emissive="#8a2be2" emissiveIntensity={0.6 + 0.4 * Math.sin(frame / 9)} />
      </mesh>
      {/* Ventanas */}
      {[-2.9, 2.9].map((vx, i) => (
        <group key={vx} position={[vx, 3.9, 2.52]}>
          <mesh>
            <planeGeometry args={[1.5, 1.7]} />
            <meshStandardMaterial color={i === 0 ? '#39ff88' : '#0a0418'} emissive="#39ff88" emissiveIntensity={i === 0 ? 1.4 * brillo : 0} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.1, 1.7, 0.06]} />
            <meshStandardMaterial color="#120826" />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.5, 0.1, 0.06]} />
            <meshStandardMaterial color="#120826" />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[1.8, 2.0, 0.04]} />
            <meshStandardMaterial color="#1a0f26" />
          </mesh>
        </group>
      ))}
      <pointLight position={[-2.9, 3.9, 3.5]} color="#39ff88" intensity={10 * brillo} distance={7} />
      {/* Porche */}
      <mesh position={[0, 0.2, 3.3]} receiveShadow castShadow>
        <boxGeometry args={[4.4, 0.4, 1.6]} />
        <Tex tipo="madera" color="#4a2c1c" rep={1} />
      </mesh>
      <mesh position={[0, 0.1, 4.3]} receiveShadow>
        <boxGeometry args={[2.4, 0.2, 0.5]} />
        <Tex tipo="madera" color="#3e2416" rep={1} />
      </mesh>
      {[-2, 2].map((px) => (
        <mesh key={px} position={[px, 1.9, 3.95]} castShadow>
          <boxGeometry args={[0.18, 3.4, 0.18]} />
          <Tex tipo="madera" color="#3e2416" rep={1} />
        </mesh>
      ))}
      <mesh position={[0, 3.6, 3.6]} castShadow>
        <boxGeometry args={[4.6, 0.2, 1.4]} />
        <Tex tipo="tablas" color="#24143a" rep={1} />
      </mesh>
      {/* Farol del porche */}
      <mesh position={[1.4, 3.0, 2.75]}>
        <boxGeometry args={[0.25, 0.4, 0.25]} />
        <meshStandardMaterial color="#ffb347" emissive="#ffb347" emissiveIntensity={2.5 * farol} />
      </mesh>
      <Halo posicion={[1.4, 3.0, 2.85]} color="#ffb347" tam={2.2} fuerza={0.7 * farol} />
      <pointLight position={[1.4, 3.0, 3.3]} color="#ffb347" intensity={14 * farol} distance={7} />
      {/* Hueco y puerta */}
      <mesh position={[0, 1.95, 2.505]}>
        <planeGeometry args={[1.7, 3]} />
        <meshBasicMaterial color="#030008" />
      </mesh>
      <group position={[-0.8, 1.95, 2.58]} rotation={[0, -puerta * 1.3, 0]}>
        <mesh position={[0.8, 0, 0]} castShadow>
          <boxGeometry args={[1.6, 2.95, 0.12]} />
          <Tex tipo="tablas" color="#4a2818" rep={1} />
        </mesh>
        <mesh position={[1.35, -0.1, 0.09]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      {/* Reja */}
      {new Array(18).fill(0).map((_, i) => {
        const px = -9 + i * 1.06;
        if (Math.abs(px) < 1.6) {
          return null;
        }
        return (
          <mesh key={i} position={[px, 0.7, 7]} rotation={[0, 0, (random(`rj${i}`) - 0.5) * 0.15]} castShadow>
            <boxGeometry args={[0.12, 1.4, 0.12]} />
            <meshStandardMaterial color="#120a1c" metalness={0.6} roughness={0.4} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.3, 7]}>
        <boxGeometry args={[19, 0.08, 0.08]} />
        <meshStandardMaterial color="#120a1c" metalness={0.6} roughness={0.4} />
      </mesh>
      <Arbol posicion={[-7, 0, 1]} escala={1.15} semilla={0.4} />
      <Arbol posicion={[7.2, 0, 0]} escala={0.95} semilla={2.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 6]} receiveShadow>
        <planeGeometry args={[60, 30]} />
        <Tex tipo="asfalto" color="#1d1529" rep={14} rugosidad={0.9} />
      </mesh>
      <mesh position={[0, 0.02, 5.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 3.8]} />
        <Tex tipo="piedra" color="#3a2c4e" rep={1} />
      </mesh>
      <mesh position={[0, 0.05, 7.05]}>
        <boxGeometry args={[30, 0.02, 0.05]} />
        <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
};

// Lámpara que cuelga del techo (se mece). "encendida" 0 a 1.
export const LamparaColgante: React.FC<{posicion: Vec; largo?: number; encendida: number; color?: string; sombras?: boolean}> = ({
  posicion,
  largo = 1.6,
  encendida,
  color = '#ffe6c8',
  sombras = true,
}) => {
  const frame = useCurrentFrame();
  const vaiven = Math.sin(frame / 22) * 0.08 * (encendida > 0.5 ? 1.6 : 1);
  return (
    <group position={posicion} rotation={[Math.sin(frame / 31) * 0.03, 0, vaiven]}>
      <mesh position={[0, -largo / 2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, largo, 6]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, -largo - 0.15, 0]} castShadow>
        <coneGeometry args={[0.55, 0.45, 20, 1, true]} />
        <meshStandardMaterial color="#2e1f3d" side={THREE.DoubleSide} metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, -largo - 0.3, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.05 + encendida * 3} />
      </mesh>
      {encendida > 0.05 ? <Halo posicion={[0, -largo - 0.35, 0]} color={color} tam={3.2} fuerza={encendida * 0.85} /> : null}
      <pointLight
        position={[0, -largo - 0.45, 0]}
        intensity={encendida * 45}
        distance={14}
        decay={1.5}
        color={color}
        castShadow={sombras && encendida > 0.5}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.002}
      />
    </group>
  );
};

// La sala de la casa (donde está el gato). Puerta en la pared izquierda.
export const SalaPro: React.FC<{neon: string; encendido: number; lampara?: number}> = ({neon, encendido, lampara = encendido}) => {
  const frame = useCurrentFrame();
  const caja = useCajaRedonda(1.4, 1.2, 1.2, 0.08);
  const sillon = useCajaRedonda(1.8, 1.0, 1.4, 0.25);
  const respaldo = useCajaRedonda(1.8, 1.4, 0.4, 0.2);
  const brazoS = useCajaRedonda(0.35, 0.9, 1.4, 0.15);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.25]} receiveShadow>
        <planeGeometry args={[10, 9]} />
        <Tex tipo="madera" color="#3a2418" rep={3} rugosidad={0.6} />
      </mesh>
      {/* Alfombra */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.01, 0.4]} receiveShadow>
        <planeGeometry args={[4.2, 3]} />
        <Tex tipo="algodon" color="#4a1a3a" rep={3} />
      </mesh>
      {/* Pared del fondo con ventana */}
      <mesh position={[0, 3.25, -3.5]} receiveShadow>
        <planeGeometry args={[10, 6.5]} />
        <Tex tipo="papelTapiz" color="#3b2456" rep={3} />
      </mesh>
      <mesh position={[0, 0.2, -3.48]}>
        <boxGeometry args={[10, 0.4, 0.06]} />
        <Tex tipo="madera" color="#24140c" rep={2} />
      </mesh>
      <group position={[-2.6, 3.6, -3.47]}>
        <mesh>
          <planeGeometry args={[1.6, 2.1]} />
          <meshStandardMaterial color="#3e5cff" emissive="#4a5dff" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.08, 2.1, 0.05]} />
          <meshStandardMaterial color="#1a0f26" />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[1.6, 0.08, 0.05]} />
          <meshStandardMaterial color="#1a0f26" />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <boxGeometry args={[1.85, 2.35, 0.04]} />
          <Tex tipo="madera" color="#24140c" rep={1} />
        </mesh>
      </group>
      {/* Rayo de luna por la ventana */}
      <mesh position={[-2.2, 2.1, -1.6]} rotation={[-0.75, 0, 0.12]}>
        <cylinderGeometry args={[0.7, 1.3, 4.6, 16, 1, true]} />
        <meshBasicMaterial color="#6f7dff" transparent opacity={0.07 * (1 - encendido * 0.7)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Foco posicion={[-2.6, 4.6, -4.5]} apunta={[-1.6, 0, 0.5]} color="#6f7dff" intensidad={70} />
      <pointLight position={[-5.6, 2.2, 0.05]} intensity={10} distance={7} color="#5a6cff" />
      {/* Paredes laterales: la izquierda tiene la puerta */}
      <mesh position={[-5, 3.25, -2.2]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[2.6, 6.5]} />
        <Tex tipo="papelTapiz" color="#35204e" rep={1} />
      </mesh>
      <mesh position={[-5, 3.25, 3.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.0, 6.5]} />
        <Tex tipo="papelTapiz" color="#35204e" rep={1} />
      </mesh>
      <mesh position={[-5, 4.8, 0.05]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.9, 3.4]} />
        <Tex tipo="papelTapiz" color="#35204e" rep={1} />
      </mesh>
      {/* Luz de luna que entra por la puerta */}
      <mesh position={[-5.6, 1.55, 0.05]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.9, 3.1]} />
        <meshStandardMaterial color="#2d3cff" emissive="#3a4cff" emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[5, 3.25, 0.25]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[9, 6.5]} />
        <Tex tipo="papelTapiz" color="#35204e" rep={3} />
      </mesh>
      <mesh position={[0, 6.5, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 9]} />
        <Tex tipo="tablas" color="#1c1028" rep={2} />
      </mesh>
      {/* Cuadro */}
      <group position={[1.8, 4.1, -3.45]} rotation={[0, 0, -0.1]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 1.9, 0.1]} />
          <meshStandardMaterial color="#7a5520" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.15, 1.55]} />
          <meshStandardMaterial color="#1a0f2b" />
        </mesh>
        <mesh position={[0, 0.1, 0.07]}>
          <circleGeometry args={[0.3, 20]} />
          <meshStandardMaterial color="#2e1d45" />
        </mesh>
      </group>
      {/* Sillón viejo */}
      <group position={[3.4, 0, -2.4]} rotation={[0, -0.5, 0]}>
        <Malla geometria={sillon} posicion={[0, 0.6, 0]} contorno={0.02}>
          <Tex tipo="algodon" color="#5a1838" rep={2} />
        </Malla>
        <Malla geometria={respaldo} posicion={[0, 1.4, -0.55]} contorno={0.02}>
          <Tex tipo="algodon" color="#5a1838" rep={2} />
        </Malla>
        {[-1, 1].map((l) => (
          <Malla key={l} geometria={brazoS} posicion={[l * 0.95, 0.95, 0]} contorno={0.02}>
            <Tex tipo="algodon" color="#4a1230" rep={2} />
          </Malla>
        ))}
      </group>
      {/* Caja donde se sienta el gato */}
      <Malla geometria={caja} posicion={[1.9, 0.6, -0.6]} contorno={0.02}>
        <Tex tipo="madera" color="#7a4f26" rep={1} />
      </Malla>
      {/* Guirnalda */}
      {new Array(11).fill(0).map((_, i) => {
        const color = i % 2 ? neon : '#00e5ff';
        const pos: Vec = [-4.5 + i * 0.9, 6.0 - Math.sin((i / 10) * Math.PI) * 0.6, -3.3];
        return (
          <group key={i}>
            <mesh position={pos}>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.1 + encendido * 2} />
            </mesh>
            {encendido > 0.3 ? <Halo posicion={pos} color={color} tam={0.9} fuerza={encendido * 0.7} /> : null}
          </group>
        );
      })}
      {/* Telarañas */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[4.6 - i * 0.05, 6.1 - i * 0.12, -3.1]} rotation={[0, 0, 0.6 + i * 0.25]}>
          <boxGeometry args={[1.4 - i * 0.2, 0.01, 0.01]} />
          <meshBasicMaterial color="#cbbce3" transparent opacity={0.4} />
        </mesh>
      ))}
      <LamparaColgante posicion={[0.3, 6.5, 0.2]} encendida={lampara} />
      <ambientLight intensity={0.1 + encendido * 0.22} color="#b9a6ff" />
      <pointLight position={[-3.5, 5.5, -2.5]} intensity={encendido * 10} distance={9} color={neon} />
      <pointLight position={[3.5, 5.5, -2.5]} intensity={encendido * 10} distance={9} color="#00e5ff" />
      <Polvo centro={[-1.5, 2.5, -1]} tam={[4, 4, 3]} cantidad={140} />
      {frame < 0 ? null : null}
    </>
  );
};

// Ático: techo inclinado, ventana redonda, baúl y rasguños rojos en la pared.
export const AticoPro: React.FC<{detalles: string; brilloRasgunos: number}> = ({detalles, brilloRasgunos}) => {
  const frame = useCurrentFrame();
  const baul = useCajaRedonda(1.6, 0.9, 0.9, 0.1);
  const tapa = useCajaRedonda(1.65, 0.3, 0.95, 0.12);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 8]} />
        <Tex tipo="madera" color="#33200f" rep={3} rugosidad={0.7} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 2.6, 2.6, -0.5]} rotation={[0, 0, l * 0.9]} receiveShadow>
          <boxGeometry args={[0.2, 7.2, 9]} />
          <Tex tipo="tablas" color="#2a1830" rep={2} />
        </mesh>
      ))}
      {/* Vigas */}
      {[-2.5, 0, 2.5].map((vz) => (
        <mesh key={vz} position={[0, 4.4, vz]} castShadow>
          <boxGeometry args={[6, 0.25, 0.25]} />
          <Tex tipo="madera" color="#2b190c" rep={1} />
        </mesh>
      ))}
      <mesh position={[0, 3, -4]}>
        <planeGeometry args={[8, 6]} />
        <Tex tipo="tablas" color="#2c1a36" rep={2} />
      </mesh>
      <mesh position={[0, 3.1, -3.98]}>
        <circleGeometry args={[0.6, 24]} />
        <meshStandardMaterial color="#8a2be2" emissive="#8a2be2" emissiveIntensity={0.9} />
      </mesh>
      <Halo posicion={[0, 3.1, -3.9]} color="#a65cff" tam={3} fuerza={0.5} />
      <Foco posicion={[0, 3.1, -4.5]} apunta={[0, 0, 0]} color="#a65cff" intensidad={18} angulo={0.6} distancia={10} />
      {/* Baúl y cajas */}
      <group position={[1.3, 0, -1.8]} rotation={[0, -0.3, 0]}>
        <Malla geometria={baul} posicion={[0, 0.45, 0]} contorno={0.02}>
          <Tex tipo="madera" color="#5a3418" rep={1} />
        </Malla>
        <Malla geometria={tapa} posicion={[0, 1.0, 0]} contorno={0.02}>
          <Tex tipo="madera" color="#4a2a12" rep={1} />
        </Malla>
        <mesh position={[0, 0.8, 0.48]}>
          <boxGeometry args={[0.2, 0.25, 0.04]} />
          <meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>
      {[
        [-1.6, 0.4, -2.2, 0.8],
        [-1.9, 1.1, -2.3, 0.6],
        [-0.9, 0.3, -2.6, 0.6],
      ].map(([bx, by, bz, s], i) => (
        <mesh key={i} position={[bx, by, bz]} rotation={[0, i, 0]} castShadow receiveShadow>
          <boxGeometry args={[s, s, s]} />
          <Tex tipo="tablas" color="#6b4a2a" rep={1} />
        </mesh>
      ))}
      {/* Rasguños gigantes en la pared derecha */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[2.1 - i * 0.05, 2.1 + i * 0.05, -0.6 + i * 0.35]} rotation={[0.5, -0.65, 0.9]}>
          <boxGeometry args={[0.06, 1.8, 0.04]} />
          <meshStandardMaterial color={detalles} emissive={detalles} emissiveIntensity={brilloRasgunos * (0.8 + 0.2 * Math.sin(frame / 4 + i))} />
        </mesh>
      ))}
      {brilloRasgunos > 0.1 ? <pointLight position={[1.6, 2.4, 0]} intensity={brilloRasgunos * 6} distance={4} color={detalles} /> : null}
      <LamparaColgante posicion={[-0.4, 4.6, 0.4]} largo={0.9} encendida={0.55 + (frame % 53 < 3 ? -0.4 : 0)} color="#ffd59a" />
      <ambientLight intensity={0.06} color="#b9a6ff" />
      <Polvo centro={[0, 2, -1]} tam={[4, 3, 4]} cantidad={180} />
    </>
  );
};

// Sótano: paredes de piedra, tubos, una caldera y el cristal del poder.
export const SotanoPro: React.FC<{colorPoder: string; brilloCristal: number; cristalVisible?: boolean}> = ({
  colorPoder,
  brilloCristal,
  cristalVisible = true,
}) => {
  const frame = useCurrentFrame();
  const pedestal = useCajaRedonda(0.9, 1.1, 0.9, 0.1);
  const fuego = 0.8 + Math.sin(frame / 2.5) * 0.15 + Math.sin(frame / 7) * 0.1;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 9]} />
        <Tex tipo="piedra" color="#2a2230" rep={4} rugosidad={0.8} />
      </mesh>
      <mesh position={[0, 2.5, -3.6]} receiveShadow>
        <planeGeometry args={[10, 5]} />
        <Tex tipo="piedra" color="#30263a" rep={3} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * 4.8, 2.5, 0]} rotation={[0, -l * Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[9, 5]} />
          <Tex tipo="piedra" color="#2c2236" rep={3} />
        </mesh>
      ))}
      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 9]} />
        <Tex tipo="tablas" color="#1a1020" rep={2} />
      </mesh>
      {/* Tubos */}
      {[-3.2, -3.0].map((tz, i) => (
        <mesh key={tz} position={[0, 4.4 - i * 0.35, tz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 10, 12]} />
          <meshStandardMaterial color="#5a4a62" metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      {/* Caldera */}
      <group position={[-3.2, 0, -2.4]}>
        <mesh position={[0, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.9, 0.9, 2.6, 20]} />
          <meshStandardMaterial color="#3a3040" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.8, 0.91]}>
          <planeGeometry args={[0.7, 0.4]} />
          <meshStandardMaterial color="#ff7a1a" emissive="#ff6a00" emissiveIntensity={2.5 * fuego} />
        </mesh>
        <pointLight position={[0, 0.9, 1.6]} intensity={14 * fuego} distance={6} color="#ff7a1a" />
      </group>
      {/* Repisas con frascos */}
      <group position={[3.6, 0, -3.1]}>
        {[1, 2, 3].map((r) => (
          <mesh key={r} position={[0, r * 0.9, 0]}>
            <boxGeometry args={[2, 0.08, 0.6]} />
            <Tex tipo="madera" color="#3e2416" rep={1} />
          </mesh>
        ))}
        {new Array(9).fill(0).map((_, i) => (
          <mesh key={i} position={[-0.75 + (i % 3) * 0.75, 1.15 + Math.floor(i / 3) * 0.9, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.4, 12]} />
            <meshPhysicalMaterial color={['#39ff88', '#8a2be2', '#00e5ff'][i % 3]} transparent opacity={0.6} roughness={0.1} transmission={0.4} emissive={['#39ff88', '#8a2be2', '#00e5ff'][i % 3]} emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      {/* Pedestal y cristal del poder */}
      <Malla geometria={pedestal} posicion={[0.6, 0.55, -1.4]} contorno={0.02}>
        <Tex tipo="piedra" color="#4a3d55" rep={1} />
      </Malla>
      {cristalVisible ? (
        <group position={[0.6, 1.75 + Math.sin(frame / 12) * 0.1, -1.4]} rotation={[0, frame / 25, 0]}>
          <mesh scale={[0.45, 0.75, 0.45]} castShadow>
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial color={colorPoder} emissive={colorPoder} emissiveIntensity={0.6 + brilloCristal * 2.5} roughness={0.1} clearcoat={1} />
          </mesh>
          <mesh scale={[0.52, 0.85, 0.52]}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#05010a" side={THREE.BackSide} />
          </mesh>
        </group>
      ) : null}
      <Halo posicion={[0.6, 1.75, -1.4]} color={colorPoder} tam={2 + brilloCristal * 4} fuerza={0.35 + brilloCristal * 0.6} />
      <pointLight position={[0.6, 1.9, -0.8]} intensity={8 + brilloCristal * 40} distance={9} color={colorPoder} />
      <ambientLight intensity={0.05} color="#b9a6ff" />
      <Polvo centro={[0.6, 2, -1.4]} tam={[3, 3, 3]} color={colorPoder} cantidad={90} subir={0.012} />
    </>
  );
};

// Patio trasero: parte de atrás de la casa con su puerta, y el bosque oscuro.
export const PatioPro: React.FC<{neon: string; aura: string; puertaLuz: number; sinLuces?: boolean}> = ({neon, aura, puertaLuz, sinLuces = false}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <Tex tipo="pelaje" color="#1a1a24" rep={20} rugosidad={0.95} />
      </mesh>
      {/* Pared trasera de la casa (detrás de la cámara en las tomas del bosque) */}
      <group position={[0, 0, 6]}>
        <mesh position={[0, 3.2, 0.5]} receiveShadow castShadow>
          <boxGeometry args={[10, 6.4, 1]} />
          <Tex tipo="tablas" color="#33204a" rep={2} />
        </mesh>
        <mesh position={[0, 1.5, -0.01]}>
          <planeGeometry args={[1.6, 3]} />
          <meshStandardMaterial color="#ffcc88" emissive="#ffb060" emissiveIntensity={1.4 * puertaLuz} />
        </mesh>
        <pointLight position={[0, 2, -1]} intensity={20 * puertaLuz} distance={9} color="#ffb060" />
        {[-3, 3].map((vx) => (
          <mesh key={vx} position={[vx, 3.8, -0.01]}>
            <planeGeometry args={[1.3, 1.5]} />
            <meshStandardMaterial color="#0a0418" emissive="#ffb060" emissiveIntensity={0.3 * puertaLuz} />
          </mesh>
        ))}
      </group>
      {/* Reja trasera */}
      {new Array(26).fill(0).map((_, i) => (
        <mesh key={i} position={[-13 + i * 1.04, 0.8, -4.5]} rotation={[0, 0, (random(`rt${i}`) - 0.5) * 0.25]} castShadow>
          <boxGeometry args={[0.14, 1.6 + random(`rh${i}`) * 0.3, 0.12]} />
          <Tex tipo="madera" color="#2a1a14" rep={1} />
        </mesh>
      ))}
      {/* Bosque */}
      {new Array(14).fill(0).map((_, i) => (
        <Arbol
          key={i}
          posicion={[-16 + i * 2.5 + (random(`ab${i}`) - 0.5) * 1.5, 0, -10 - random(`az${i}`) * 9]}
          escala={1 + random(`ae${i}`) * 0.6}
          semilla={i * 1.3}
        />
      ))}
      {/* Niebla morada a ras del suelo */}
      {new Array(7).fill(0).map((_, i) => (
        <Halo
          key={i}
          posicion={[-9 + i * 3 + Math.sin(frame / 50 + i) * 0.8, 0.6, -7 - (i % 3)]}
          color={aura}
          tam={7}
          fuerza={0.18}
        />
      ))}
      {sinLuces ? null : (
        <>
          <hemisphereLight args={['#5a3cff', '#0a0a14', 0.35]} />
          <directionalLight position={[3, 6, 10]} intensity={0.55} color="#b39cff" />
          <directionalLight position={[-5, 8, -10]} intensity={0.9} color="#9d8cff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-2} />
        </>
      )}
      <mesh position={[0, 0.03, -4.4]}>
        <boxGeometry args={[30, 0.02, 0.05]} />
        <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={0.8} />
      </mesh>
    </>
  );
};
