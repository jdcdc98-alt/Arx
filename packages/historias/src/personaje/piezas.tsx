import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Estilo} from '@arx/personaje';
import {tono} from '../tresd/utiles3d';
import {Malla} from '../tresd2/base';
import {textura} from '../tresd2/texturas';

// Piezas básicas del personaje. Cada una sabe verse en los tres estilos,
// así cada prenda se define una vez y sale en bloques, anime y robot.

export type Vec = [number, number, number];

// Medidas del cuerpo. El esqueleto (alturas de hombros, cadera y cabeza) es el mismo en los tres,
// por eso las animaciones de las escenas funcionan con cualquiera.
type Medidas = {
  cabeza: [number, number, number, number]; // ancho, alto, fondo, radio
  torso: [number, number, number, number];
  hombro: number;
  manga: [number, number, number, number];
  antebrazo: [number, number, number, number];
  mano: number;
  cadera: number;
  pierna: [number, number, number, number];
};

export const MEDIDAS: Record<Estilo, Medidas> = {
  bloques: {
    cabeza: [0.92, 0.92, 0.88, 0.26],
    torso: [0.92, 1.0, 0.56, 0.26],
    hombro: 0.66,
    manga: [0.38, 0.5, 0.4, 0.18],
    antebrazo: [0.32, 0.55, 0.34, 0.15],
    mano: 0.17,
    cadera: 0.23,
    pierna: [0.42, 1.2, 0.44, 0.2],
  },
  anime: {
    cabeza: [1.0, 1.04, 0.92, 0.45],
    torso: [0.74, 1.0, 0.44, 0.2],
    hombro: 0.48,
    manga: [0.27, 0.52, 0.28, 0.13],
    antebrazo: [0.21, 0.55, 0.22, 0.1],
    mano: 0.125,
    cadera: 0.18,
    pierna: [0.3, 1.2, 0.32, 0.14],
  },
  robot: {
    cabeza: [1.02, 0.84, 0.86, 0.1],
    torso: [0.98, 0.98, 0.6, 0.09],
    hombro: 0.7,
    manga: [0.36, 0.42, 0.38, 0.06],
    antebrazo: [0.3, 0.46, 0.32, 0.05],
    mano: 0.15,
    cadera: 0.25,
    pierna: [0.36, 1.16, 0.38, 0.06],
  },
};

// Las geometrías se guardan por medidas: nada se vuelve a construir en cada fotograma.
const geometrias = new Map<string, THREE.BufferGeometry>();
const guardar = (clave: string, crear: () => THREE.BufferGeometry) => {
  let g = geometrias.get(clave);
  if (!g) {
    g = crear();
    geometrias.set(clave, g);
  }
  return g;
};
export const caja = (a: number, h: number, f: number, r: number) =>
  guardar(`c${a}/${h}/${f}/${r}`, () => new RoundedBoxGeometry(a, h, f, 4, Math.min(r, a / 2.01, h / 2.01, f / 2.01)));
export const cono = (arriba: number, abajo: number, alto: number, lados = 24, abierto = false) =>
  guardar(`k${arriba}/${abajo}/${alto}/${lados}/${abierto}`, () => new THREE.CylinderGeometry(arriba, abajo, alto, lados, 1, abierto));
// Tubo con una abertura al frente (faldón de los abrigos).
export const tuboAbierto = (arriba: number, abajo: number, alto: number) =>
  guardar(`t${arriba}/${abajo}/${alto}`, () => new THREE.CylinderGeometry(arriba, abajo, alto, 32, 1, true, 0.42, Math.PI * 2 - 0.84));
export const esfera = (r = 1) => guardar(`e${r}`, () => new THREE.SphereGeometry(r, 24, 20));
export const aro = (r: number, grosor: number, arco = Math.PI * 2) =>
  guardar(`a${r}/${grosor}/${arco}`, () => new THREE.TorusGeometry(r, grosor, 12, 40, arco));
export const disco = () => guardar('disco', () => new THREE.CircleGeometry(1, 28));
// Media esfera un poco más grande que la cabeza: la base del pelo en estilo anime.
const casco = () => guardar('casco', () => new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56));

// Sombras en tres tonos planos para el estilo anime.
let rampa: THREE.DataTexture | null = null;
const rampaAnime = () => {
  if (!rampa) {
    rampa = new THREE.DataTexture(new Uint8Array([135, 195, 255]), 3, 1, THREE.RedFormat);
    rampa.minFilter = THREE.NearestFilter;
    rampa.magFilter = THREE.NearestFilter;
    rampa.needsUpdate = true;
  }
  return rampa;
};

export type Papel = 'piel' | 'algodon' | 'mezclilla' | 'pelo' | 'cuero' | 'luz';

export const Material: React.FC<{estilo: Estilo; papel: Papel; color: string; brillo?: string; doble?: boolean}> = ({
  estilo,
  papel,
  color,
  brillo,
  doble,
}) => {
  const side = doble ? THREE.DoubleSide : THREE.FrontSide;
  if (papel === 'luz') {
    return <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.5} roughness={0.4} side={side} />;
  }
  if (estilo === 'anime') {
    return <meshToonMaterial color={color} gradientMap={rampaAnime()} side={side} />;
  }
  if (estilo === 'robot') {
    const metal = papel === 'piel' ? 0.65 : papel === 'pelo' ? 0.75 : 0.35;
    return <meshPhysicalMaterial color={color} metalness={metal} roughness={0.34} clearcoat={0.7} clearcoatRoughness={0.25} side={side} />;
  }
  if (papel === 'piel') {
    const t = textura('piel', color, 1);
    return (
      <meshPhysicalMaterial
        color="#ffffff"
        map={t.mapa}
        bumpMap={t.relieve}
        bumpScale={0.4}
        roughness={0.5}
        clearcoat={0.25}
        clearcoatRoughness={0.55}
        sheen={0.25}
        sheenColor="#ffd6c9"
      />
    );
  }
  if (papel === 'pelo') {
    return <meshPhysicalMaterial color={color} roughness={0.45} sheen={0.8} sheenColor={tono(color, 0.3)} side={side} />;
  }
  if (papel === 'cuero') {
    return <meshPhysicalMaterial color={color} roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.35} side={side} />;
  }
  const t = textura(papel, color, 2);
  return (
    <meshPhysicalMaterial
      color="#ffffff"
      map={t.mapa}
      bumpMap={t.relieve}
      bumpScale={papel === 'algodon' ? 1.2 : 1.6}
      roughness={0.88}
      sheen={0.6}
      sheenRoughness={0.6}
      sheenColor={brillo ?? (papel === 'mezclilla' ? '#8aa0d0' : tono(color, 0.25))}
      side={side}
    />
  );
};

type PropsPieza = {
  estilo: Estilo;
  papel?: Papel;
  color: string;
  p?: Vec;
  r?: Vec;
  e?: number | Vec;
  contorno?: number;
};

// Bloque: caja redondeada, casi recta en robot.
export const Bloque: React.FC<PropsPieza & {t: Vec; radio?: number}> = ({estilo, papel = 'cuero', color, p, r, e, contorno = 0.035, t, radio = 0.06}) => (
  <Malla geometria={caja(...t, estilo === 'robot' ? Math.min(radio, 0.025) : radio)} posicion={p} rotacion={r} escala={e} contorno={contorno}>
    <Material estilo={estilo} papel={papel} color={color} />
  </Malla>
);

export const Forma: React.FC<PropsPieza & {g: THREE.BufferGeometry; doble?: boolean}> = ({g, estilo, papel = 'cuero', color, p, r, e, contorno = 0, doble}) => (
  <Malla geometria={g} posicion={p} rotacion={r} escala={e} contorno={contorno}>
    <Material estilo={estilo} papel={papel} color={color} doble={doble} />
  </Malla>
);

// Mechón o pluma: nace en su posición y crece hacia +Y. Bloque, punta o aleta según el estilo.
export const Mechon: React.FC<PropsPieza & {t: Vec}> = ({estilo, papel = 'pelo', color, p, r, t: [a, h, f], contorno = 0.05}) => (
  <group position={p} rotation={r}>
    {estilo === 'anime' ? (
      <Malla geometria={cono(0.02, 0.5, 1, 14)} posicion={[0, h / 2, 0]} escala={[a * 1.25, h * 1.12, f * 1.25]} contorno={contorno}>
        <Material estilo={estilo} papel={papel} color={color} />
      </Malla>
    ) : estilo === 'robot' ? (
      <Malla geometria={cono(0.28, 0.6, 1, 4)} posicion={[0, h / 2, 0]} rotacion={[0, Math.PI / 4, 0]} escala={[a, h, a]} contorno={contorno}>
        <Material estilo={estilo} papel={papel} color={color} />
      </Malla>
    ) : (
      <Malla geometria={caja(a, h, f, Math.min(a, f) * 0.35)} posicion={[0, h / 2, 0]} contorno={contorno}>
        <Material estilo={estilo} papel={papel} color={color} />
      </Malla>
    )}
  </group>
);

export const Casco: React.FC<{estilo: Estilo; color: string; bajo?: number}> = ({estilo, color, bajo = 1}) => {
  const [a, h, f] = MEDIDAS[estilo].cabeza;
  if (estilo === 'anime') {
    return (
      <Malla geometria={casco()} posicion={[0, 0.03, -0.03]} rotacion={[-0.42, 0, 0]} escala={[a * 0.545, h * 0.56 * bajo, f * 0.57]} contorno={0.03}>
        <Material estilo={estilo} papel="pelo" color={color} doble />
      </Malla>
    );
  }
  if (estilo === 'robot') {
    return <Bloque estilo={estilo} papel="pelo" color={color} t={[a * 0.9, 0.14, f * 0.9]} p={[0, h / 2 + 0.05, 0]} />;
  }
  return (
    <Malla geometria={caja(0.98, 0.34, 0.9, 0.16)} posicion={[0, 0.36, -0.02]} contorno={0.04}>
      <Material estilo={estilo} papel="pelo" color={color} />
    </Malla>
  );
};
