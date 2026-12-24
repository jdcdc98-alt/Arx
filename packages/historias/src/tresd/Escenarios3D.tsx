import React, {useMemo} from 'react';
import {random, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {useCajaRedonda} from './utiles3d';

// Escenarios 3D, estilo neón gótico. Todo con formas simples redondeadas.

export const Cielo3D: React.FC<{luna?: boolean}> = ({luna = true}) => {
  const frame = useCurrentFrame();
  const estrellas = useMemo(() => {
    const pos = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      pos[i * 3] = (random(`sx${i}`) - 0.5) * 90;
      pos[i * 3 + 1] = 4 + random(`sy${i}`) * 45;
      pos[i * 3 + 2] = -35 - random(`sz${i}`) * 10;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const caja = useCajaRedonda(3, 3, 0.4, 0.35);
  return (
    <>
      <points geometry={estrellas}>
        <pointsMaterial color="#ffffff" size={0.18} sizeAttenuation transparent opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 20))} fog={false} />
      </points>
      {luna ? (
        <mesh geometry={caja} position={[7, 19, -34]} rotation={[0, 0, 0.1]}>
          <meshStandardMaterial color="#f4ecff" emissive="#f4ecff" emissiveIntensity={1.6} fog={false} />
        </mesh>
      ) : null}
    </>
  );
};

export const Suelo3D: React.FC<{neon: string; color?: string; borde?: boolean}> = ({neon, color = '#1a1030', borde = true}) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
    {borde ? (
      <>
        <mesh position={[0, 0.02, -1.6]}>
          <boxGeometry args={[40, 0.04, 0.06]} />
          <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={2.5} />
        </mesh>
        {new Array(10).fill(0).map((_, i) => (
          <mesh key={i} position={[-14 + i * 3.2, 0.01, 4.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.6, 0.18]} />
            <meshStandardMaterial color="#3a2760" />
          </mesh>
        ))}
      </>
    ) : null}
  </>
);

export const Ciudad3D: React.FC<{neon: string}> = ({neon}) => {
  const frame = useCurrentFrame();
  const edificios = [
    {x: -9, w: 4.5, h: 9, z: -11},
    {x: -4.6, w: 3.6, h: 13, z: -13},
    {x: -0.8, w: 3.8, h: 8, z: -10},
    {x: 3.2, w: 3.4, h: 11.5, z: -12},
    {x: 7.4, w: 4.6, h: 9.5, z: -11},
  ];
  return (
    <>
      {edificios.map((b, i) => {
        const filas = Math.floor((b.h - 1) / 1.5);
        const cols = Math.floor(b.w / 1.1);
        const borde = i % 2 ? neon : '#00e5ff';
        return (
          <group key={i} position={[b.x, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[b.w, b.h, 3]} />
              <meshStandardMaterial color={i % 2 ? '#140829' : '#190b34'} roughness={0.9} />
            </mesh>
            <mesh position={[0, b.h + 0.05, 1.5]}>
              <boxGeometry args={[b.w + 0.05, 0.12, 0.12]} />
              <meshStandardMaterial color={borde} emissive={borde} emissiveIntensity={3} />
            </mesh>
            {new Array(filas).fill(0).map((_, f) =>
              new Array(cols).fill(0).map((__, c) => {
                const id = `${i}-${f}-${c}`;
                const encendida = random(`w${id}`) > 0.4;
                const apaga = random(`q${id}`) > 0.92 && Math.sin(frame / 3 + f) > 0.6;
                const color = random(`k${id}`) > 0.5 ? '#ffd76a' : '#b98cff';
                return (
                  <mesh key={id} position={[-b.w / 2 + 0.6 + c * 1.1, 1.2 + f * 1.5, 1.51]}>
                    <planeGeometry args={[0.5, 0.75]} />
                    <meshStandardMaterial
                      color={encendida && !apaga ? color : '#0a0418'}
                      emissive={color}
                      emissiveIntensity={encendida && !apaga ? 1.4 : 0}
                    />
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

export const Farola3D: React.FC<{x: number; z: number; neon: string; sombras?: boolean}> = ({x, z, neon, sombras = true}) => {
  const frame = useCurrentFrame();
  const luz = frame % 120 > 112 ? 0.25 : 1;
  const cabeza = useCajaRedonda(0.7, 0.45, 0.7, 0.12);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.4, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 4.8, 12]} />
        <meshStandardMaterial color="#251836" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh geometry={cabeza} position={[0, 4.95, 0]}>
        <meshStandardMaterial color="#fff3c4" emissive="#fff3c4" emissiveIntensity={2.2 * luz} />
      </mesh>
      <mesh position={[0, 5.2, 0]}>
        <boxGeometry args={[0.8, 0.06, 0.8]} />
        <meshStandardMaterial color={neon} emissive={neon} emissiveIntensity={2} />
      </mesh>
      <pointLight
        position={[0, 4.6, 0.6]}
        color="#ffe2a8"
        intensity={38 * luz}
        distance={14}
        decay={1.6}
        castShadow={sombras}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.002}
      />
    </group>
  );
};

// Letrero con texto dibujado en un lienzo.
const useLetrero = (texto: string, color: string) =>
  useMemo(() => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 512;
    lienzo.height = 128;
    const ctx = lienzo.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#120826';
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = color;
      ctx.font = '900 72px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.fillText(texto, 256, 68);
    }
    const t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [texto, color]);

// Casa abandonada. "puerta" va de 0 (cerrada) a 1 (abierta).
export const Casa3D: React.FC<{neon: string; puerta: number}> = ({neon, puerta}) => {
  const frame = useCurrentFrame();
  const brillo = Math.sin(frame / 5) > 0.85 ? 0.2 : 1;
  const letrero = useLetrero('NO ENTRAR', neon);
  return (
    <group position={[0, 0, -3]}>
      {/* Paredes */}
      <mesh position={[0, 3, 0]} castShadow receiveShadow>
        <boxGeometry args={[8, 6, 4]} />
        <meshStandardMaterial color="#2a1940" roughness={0.95} />
      </mesh>
      {/* Tablas horizontales */}
      {new Array(8).fill(0).map((_, i) => (
        <mesh key={i} position={[0, 0.4 + i * 0.75, 2.01]}>
          <boxGeometry args={[8, 0.06, 0.04]} />
          <meshStandardMaterial color="#1c0f2c" />
        </mesh>
      ))}
      {/* Techo escalonado */}
      {[
        [9, 0.9, 6.45],
        [7.2, 0.9, 7.35],
        [5.2, 0.9, 8.25],
        [3, 0.9, 9.15],
      ].map(([w, h, y], i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[w, h, 4.6]} />
          <meshStandardMaterial color={i % 2 ? '#24153d' : '#1f1235'} roughness={0.9} />
        </mesh>
      ))}
      {/* Ventanas */}
      {[-2.7, 2.7].map((vx, i) => (
        <group key={vx} position={[vx, 3.9, 2.02]}>
          <mesh>
            <planeGeometry args={[1.5, 1.7]} />
            <meshStandardMaterial
              color={i === 0 ? '#39ff88' : '#0a0418'}
              emissive="#39ff88"
              emissiveIntensity={i === 0 ? 1.3 * brillo : 0}
            />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.12, 1.7, 0.05]} />
            <meshStandardMaterial color="#120826" />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[1.5, 0.12, 0.05]} />
            <meshStandardMaterial color="#120826" />
          </mesh>
        </group>
      ))}
      <pointLight position={[-2.7, 3.9, 3]} color="#39ff88" intensity={8 * brillo} distance={7} />
      {/* Hueco y puerta (gira desde la bisagra izquierda) */}
      <mesh position={[0, 1.5, 2.005]}>
        <planeGeometry args={[1.7, 3]} />
        <meshBasicMaterial color="#030008" />
      </mesh>
      <group position={[-0.8, 1.5, 2.08]} rotation={[0, -puerta * 1.25, 0]}>
        <mesh position={[0.8, 0, 0]} castShadow>
          <boxGeometry args={[1.6, 2.95, 0.12]} />
          <meshStandardMaterial color="#3b2014" roughness={0.8} />
        </mesh>
        <mesh position={[1.35, -0.1, 0.09]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#c9a24a" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
      {/* Letrero */}
      <mesh position={[0, 3.55, 2.12]} rotation={[0, 0, -0.06]}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshStandardMaterial map={letrero} emissiveMap={letrero} emissive="#ffffff" emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
};

// Cuarto por dentro. "encendido" va de 0 (a oscuras) a 1 (con luz).
export const Cuarto3D: React.FC<{neon: string; encendido: number}> = ({neon, encendido}) => {
  const caja = useCajaRedonda(1.4, 1.2, 1.2, 0.08);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#2a1a2e" roughness={0.8} />
      </mesh>
      {new Array(7).fill(0).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6 + i * 2, 0.005, 0]}>
          <planeGeometry args={[0.04, 14]} />
          <meshStandardMaterial color="#1a0f1e" />
        </mesh>
      ))}
      {/* Paredes */}
      <mesh position={[0, 4.5, -3.5]} receiveShadow>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#3a2552" roughness={0.95} />
      </mesh>
      {new Array(7).fill(0).map((_, i) => (
        <mesh key={i} position={[-6 + i * 2, 4.5, -3.49]}>
          <planeGeometry args={[0.9, 9]} />
          <meshStandardMaterial color="#33204a" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[-5, 4.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#301e46" />
      </mesh>
      <mesh position={[5, 4.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 9]} />
        <meshStandardMaterial color="#301e46" />
      </mesh>
      {/* Cuadro torcido */}
      <group position={[-2.4, 4.2, -3.45]} rotation={[0, 0, -0.12]}>
        <mesh castShadow>
          <boxGeometry args={[1.6, 2, 0.1]} />
          <meshStandardMaterial color="#6b4a1f" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[1.25, 1.65]} />
          <meshStandardMaterial color="#1a0f2b" />
        </mesh>
      </group>
      {/* Caja vieja donde se sienta el gato */}
      <mesh geometry={caja} position={[1.9, 0.6, -0.6]} castShadow receiveShadow>
        <meshStandardMaterial color="#6a4420" roughness={0.85} />
      </mesh>
      {/* Guirnalda de luces neón */}
      {new Array(11).fill(0).map((_, i) => {
        const color = i % 2 ? neon : '#00e5ff';
        return (
          <mesh key={i} position={[-4.5 + i * 0.9, 6.3 - Math.sin((i / 10) * Math.PI) * 0.6, -3.3]}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.1 + encendido * 1.4} />
          </mesh>
        );
      })}
      {/* Luces del cuarto */}
      <ambientLight intensity={0.04 + encendido * 0.35} color="#b9a6ff" />
      <pointLight position={[0, 6.5, 2]} intensity={encendido * 55} distance={16} decay={1.5} color="#ffe6c8" castShadow={encendido > 0.5} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />
      <pointLight position={[-3.5, 5.5, -2.5]} intensity={encendido * 14} distance={9} color={neon} />
      <pointLight position={[3.5, 5.5, -2.5]} intensity={encendido * 14} distance={9} color="#00e5ff" />
    </>
  );
};

// Linterna: una luz en forma de cono que apunta a "objetivo".
export const Linterna3D: React.FC<{desde: [number, number, number]; hacia: [number, number, number]}> = ({desde, hacia}) => {
  const objetivo = useMemo(() => new THREE.Object3D(), []);
  objetivo.position.set(...hacia);
  objetivo.updateMatrixWorld();
  return (
    <>
      <primitive object={objetivo} />
      <spotLight
        position={desde}
        target={objetivo}
        angle={0.32}
        penumbra={0.55}
        intensity={140}
        distance={18}
        decay={1.6}
        color="#fff3c8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.002}
      />
    </>
  );
};
