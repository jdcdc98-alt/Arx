import React from 'react';
import * as THREE from 'three';

// Geometrías con forma (no cajas) para los estilos anime y robot. Todo se guarda por clave.

export type Vec = [number, number, number];
const guardadas = new Map<string, THREE.BufferGeometry>();
export const guardar = (clave: string, crear: () => THREE.BufferGeometry) => {
  let g = guardadas.get(clave);
  if (!g) {
    g = crear();
    guardadas.set(clave, g);
  }
  return g;
};

// ---------- Contorno: la misma forma, inflada hacia afuera ----------
const infladas = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>();
const inflar = (g: THREE.BufferGeometry, grosor: number) => {
  let porGrosor = infladas.get(g);
  if (!porGrosor) infladas.set(g, (porGrosor = new Map()));
  let r = porGrosor.get(grosor);
  if (!r) {
    r = new THREE.BufferGeometry();
    const p = g.attributes.position;
    // Los vértices que comparten lugar comparten normal, para que el contorno no se abra en las aristas.
    const suma = new Map<string, THREE.Vector3>();
    const clave = (i: number) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    const n = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      n.fromBufferAttribute(g.attributes.normal, i);
      const k = clave(i);
      const s = suma.get(k);
      if (s) s.add(n);
      else suma.set(k, n.clone());
    }
    const nuevo = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      n.copy(suma.get(clave(i))!).normalize();
      nuevo.set([p.getX(i) + n.x * grosor, p.getY(i) + n.y * grosor, p.getZ(i) + n.z * grosor], i * 3);
    }
    r.setAttribute('position', new THREE.BufferAttribute(nuevo, 3));
    if (g.index) r.setIndex(g.index);
    porGrosor.set(grosor, r);
  }
  return r;
};

export const Solido: React.FC<{g: THREE.BufferGeometry; p?: Vec; r?: Vec; e?: number | Vec; borde?: number; children: React.ReactNode}> = ({g, p, r, e, borde = 0.014, children}) => (
  <group position={p} rotation={r} scale={e}>
    <mesh geometry={g} castShadow receiveShadow>
      {children}
    </mesh>
    {borde > 0 ? (
      <mesh geometry={inflar(g, borde)}>
        <meshBasicMaterial color="#05010a" side={THREE.BackSide} />
      </mesh>
    ) : null}
  </group>
);

// ---------- Cuerpo por secciones: [altura, radio x, radio z, centro z] ----------
export type Seccion = readonly [number, number, number, number?];

const mezclar = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

const suavizar = (s: readonly Seccion[], pasos: number): number[][] => {
  const en = (i: number) => s[Math.max(0, Math.min(s.length - 1, i))];
  const r: number[][] = [];
  for (let i = 0; i < s.length - 1; i++)
    for (let k = 0; k < pasos; k++) {
      const t = k / pasos;
      r.push([0, 1, 2, 3].map((c) => {
        const v = mezclar(en(i - 1)[c] ?? 0, en(i)[c] ?? 0, en(i + 1)[c] ?? 0, en(i + 2)[c] ?? 0, t);
        return c === 1 || c === 2 ? Math.max(0.001, v) : v;
      }));
    }
  r.push([...s[s.length - 1].slice(0, 3), s[s.length - 1][3] ?? 0] as number[]);
  return r;
};

// "n" es qué tan cuadrada es la sección: 2 es un óvalo, 4 casi un rectángulo.
export const cuerpo = (s: readonly Seccion[], n = 2, lados = 28, pasos = 5) =>
  guardar(`q${JSON.stringify(s)}/${n}/${lados}/${pasos}`, () => {
    const anillos = suavizar(s, pasos);
    const pos: number[] = [];
    const idx: number[] = [];
    for (const [y, rx, rz, cz] of anillos)
      for (let j = 0; j < lados; j++) {
        const a = (j / lados) * Math.PI * 2;
        const c = Math.cos(a);
        const d = Math.sin(a);
        pos.push(rx * Math.sign(c) * Math.abs(c) ** (2 / n), y, cz + rz * Math.sign(d) * Math.abs(d) ** (2 / n));
      }
    const sube = anillos[anillos.length - 1][0] > anillos[0][0];
    const tri = (a: number, b: number, c: number) => (sube ? idx.push(a, b, c) : idx.push(a, c, b));
    for (let i = 0; i < anillos.length - 1; i++)
      for (let j = 0; j < lados; j++) {
        const k = (j + 1) % lados;
        const [a, b, c, d] = [i * lados + j, i * lados + k, (i + 1) * lados + j, (i + 1) * lados + k];
        tri(a, c, b);
        tri(b, c, d);
      }
    for (const [i, final] of [[0, false], [anillos.length - 1, true]] as const) {
      const centro = pos.length / 3;
      pos.push(0, anillos[i][0], anillos[i][3]);
      for (let j = 0; j < lados; j++) {
        const k = (j + 1) % lados;
        if (final) tri(i * lados + j, centro, i * lados + k);
        else tri(i * lados + j, i * lados + k, centro);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });

// ---------- Cabeza anime ----------
const CABEZA: readonly Seccion[] = [
  [-0.52, 0.03, 0.03, 0.19],
  [-0.5, 0.12, 0.12, 0.165],
  [-0.42, 0.25, 0.26, 0.095],
  [-0.3, 0.37, 0.37, 0.045],
  [-0.14, 0.445, 0.43, 0.012],
  [0.05, 0.48, 0.455, 0],
  [0.22, 0.48, 0.46, -0.01],
  [0.36, 0.41, 0.41, -0.015],
  [0.47, 0.25, 0.26, -0.02],
  [0.52, 0.03, 0.03, -0.02],
];
export const cabezaAnime = () => cuerpo(CABEZA, 2, 40, 6);

let perfil: number[][] | null = null;
// Qué tan adelante está la cara en un punto. Sirve para pegar cosas sobre ella.
export const superficieCara = (x: number, y: number) => {
  perfil ??= suavizar(CABEZA, 12);
  let i = perfil.findIndex((s) => s[0] >= y);
  if (i <= 0) i = 1;
  const [a, b] = [perfil[i - 1], perfil[i]];
  const t = (y - a[0]) / (b[0] - a[0] || 1);
  const [rx, rz, cz] = [1, 2, 3].map((c) => a[c] + (b[c] - a[c]) * t);
  const k = Math.min(0.995, Math.abs(x) / rx);
  return cz + rz * Math.sqrt(1 - k * k);
};

// Zona de la cara donde va el dibujo.
export const CARA = {x: 0.43, abajo: -0.47, arriba: 0.31};
export const parcheCara = () =>
  guardar('parche', () => {
    const [nx, ny] = [36, 32];
    const g = new THREE.PlaneGeometry(1, 1, nx, ny);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * 2 * CARA.x;
      const y = CARA.abajo + (p.getY(i) + 0.5) * (CARA.arriba - CARA.abajo);
      p.setXYZ(i, x, y, superficieCara(x, y) + 0.007);
    }
    g.computeVertexNormals();
    return g;
  });

// Tela pegada a la cara (cubrebocas).
export const telaCara = () =>
  guardar('tela', () => {
    const g = new THREE.PlaneGeometry(1, 1, 24, 14);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i) * 2, p.getY(i) + 0.5];
      const x = u * (0.2 + 0.19 * Math.sqrt(v));
      const y = -0.475 + v * (0.31 - 0.045 * u * u) + 0.02 * u * u;
      // El tabique y la barbilla empujan la tela al centro
      p.setXYZ(i, x, y, superficieCara(x, y) + 0.026 + 0.022 * (1 - u * u));
    }
    g.computeVertexNormals();
    return g;
  });

// Base del pelo anime: sigue el cráneo y termina en la línea del cabello.
export const cascoAnime = (sobre: (az: number, el: number) => Vec) =>
  guardar('cascoAnime', () => {
    const [A, E] = [48, 14];
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= A; i++) {
      const az = (i / A) * 360;
      const k = (1 - Math.cos((az * Math.PI) / 180)) / 2; // 0 al frente, 1 en la nuca
      const borde = 30 - 74 * k ** 0.8;
      for (let j = 0; j <= E; j++) pos.push(...sobre(az, borde + (j / E) * (90 - borde)));
    }
    for (let i = 0; i < A; i++)
      for (let j = 0; j < E; j++) {
        const [a, b, c, d] = [i * (E + 1) + j, (i + 1) * (E + 1) + j, i * (E + 1) + j + 1, (i + 1) * (E + 1) + j + 1];
        idx.push(a, b, c, b, d, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });

// ---------- Mechones curvos ----------
export type Mecha = {
  p: [Vec, Vec, Vec]; // raíz, control y punta
  ancho: number;
  grueso?: number;
  punta?: number; // 0 termina en pico, 1 termina recto
  onda?: number;
  claro?: number;
};
const CENTRO = new THREE.Vector3(0, 0, -0.03);

export const mechas = (clave: string, lista: () => Mecha[]) =>
  guardar(`m${clave}`, () => {
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const [L, S] = [14, 10];
    for (const {p, ancho, grueso = ancho * 0.42, punta = 0, onda = 0, claro = 1} of lista()) {
      const curva = new THREE.QuadraticBezierCurve3(...(p.map((v) => new THREE.Vector3(...v)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]));
      const inicio = pos.length / 3;
      for (let i = 0; i <= L; i++) {
        const t = i / L;
        const c = curva.getPoint(t);
        const tan = curva.getTangent(t);
        const fuera = c.clone().sub(CENTRO);
        fuera.y *= 0.35;
        fuera.addScaledVector(tan, -fuera.dot(tan)).normalize();
        if (!Number.isFinite(fuera.x) || fuera.lengthSq() < 0.5) fuera.set(0, 0, 1);
        const lado = tan.clone().cross(fuera).normalize();
        c.addScaledVector(lado, Math.sin(t * Math.PI * 3) * onda * t);
        // Nace angosto, se ensancha pronto y cierra en la punta
        const forma = (0.62 + 0.38 * Math.sin(Math.min(1, t / 0.45) * (Math.PI / 2))) * (punta + (1 - punta) * (1 - t ** 2.2)) * (i === L ? 0.02 : 1);
        for (let j = 0; j < S; j++) {
          const a = (j / S) * Math.PI * 2;
          const v = c.clone().addScaledVector(lado, Math.cos(a) * ancho * 0.5 * forma).addScaledVector(fuera, Math.sin(a) * grueso * 0.5 * forma);
          pos.push(v.x, v.y, v.z);
          // Raíz en sombra, banda de brillo y puntas un poco más claras
          const brillo = Math.exp(-(((t - 0.36) / 0.1) ** 2)) * 0.5;
          const f = (0.72 + 0.28 * Math.min(1, t * 3) + brillo + t * 0.12) * claro;
          col.push(f, f, f);
        }
      }
      for (let i = 0; i < L; i++)
        for (let j = 0; j < S; j++) {
          const k = (j + 1) % S;
          const [a, b, c, d] = [i * S + j, i * S + k, (i + 1) * S + j, (i + 1) * S + k].map((v) => v + inicio);
          idx.push(a, c, b, b, c, d);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });

// ---------- Placas de robot: caja con las esquinas cortadas ----------
// "arriba" y "abajo" angostan la placa para que no sea un rectángulo.
export const placa = (a: number, h: number, f: number, corte = 0.06, arriba = 1, abajo = 1) =>
  guardar(`p${a}/${h}/${f}/${corte}/${arriba}/${abajo}`, () => {
    const b = Math.min(0.022, f * 0.2);
    const [x, y] = [a / 2 - b, h / 2 - b];
    const c = Math.min(corte, x * 0.9, y * 0.9);
    const [u, d] = [x * arriba, x * abajo];
    const s = new THREE.Shape();
    s.moveTo(-d + c, -y);
    s.lineTo(d - c, -y);
    s.lineTo(d, -y + c);
    s.lineTo(u, y - c);
    s.lineTo(u - c, y);
    s.lineTo(-u + c, y);
    s.lineTo(-u, y - c);
    s.lineTo(-d, -y + c);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: f - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 1});
    g.translate(0, 0, -(f - 2 * b) / 2);
    return g;
  });

export const extruir = (clave: string, puntos: [number, number][], fondo: number) =>
  guardar(`x${clave}`, () => {
    const s = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(s, {depth: fondo, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1});
    g.translate(0, 0, -fondo / 2);
    return g;
  });

export const ESTRELLA = Array.from({length: 10}, (_, i): [number, number] => {
  const r = i % 2 ? 0.42 : 1;
  const a = Math.PI / 2 + (i * Math.PI) / 5;
  return [Math.cos(a) * r, Math.sin(a) * r];
});
