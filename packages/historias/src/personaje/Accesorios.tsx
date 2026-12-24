import React from 'react';
import {TorusGeometry} from 'three';
import type {Aspecto, Estilo} from '@arx/personaje';
import {tono} from '../tresd/utiles3d';
import {Halo} from '../tresd2/base';
import {extruir, Solido, superficieCara, telaCara} from './formas';
import {aro, Bloque, cono, esfera, Forma, Material, Mechon, MEDIDAS} from './piezas';

const PI = Math.PI;
const LADOS = [-1, 1] as const;
const NEGRO = '#17121f';

// ---------- Cabeza (dentro del grupo de la cabeza) ----------
export const AccesorioCabeza: React.FC<{estilo: Estilo; tipo: Aspecto['cabeza']; detalle: string; frame: number}> = ({estilo, tipo, detalle, frame}) => {
  const [a, h, f] = MEDIDAS[estilo].cabeza;
  const x = a / 2;
  const y = h / 2;
  const b = {estilo, color: detalle};
  if (tipo === 'gorro') {
    return estilo === 'anime' ? (
      <>
        <Forma {...b} papel="algodon" g={esfera()} e={[x * 1.2, y * 0.92, f * 0.6]} p={[0, y * 0.52, -0.04]} contorno={0.03} />
        <Forma {...b} papel="algodon" color={tono(detalle, -0.1)} g={aro(0.5, 0.085)} e={[x * 2.12, f * 1.1, 1.2]} p={[0, y * 0.5, -0.02]} r={[PI / 2 - 0.1, 0, 0]} contorno={0.02} />
      </>
    ) : (
      <>
        <Bloque {...b} papel="algodon" t={[a * 1.13, 0.42, f * 1.12]} radio={0.2} p={[0, y + 0.1, -0.01]} />
        <Bloque {...b} papel="algodon" color={tono(detalle, -0.1)} t={[a * 1.18, 0.18, f * 1.17]} radio={0.07} p={[0, y - 0.09, -0.01]} />
      </>
    );
  }
  if (tipo === 'audifonos') {
    return (
      <>
        <Forma estilo={estilo} color={NEGRO} g={aro(0.5, 0.05, PI)} e={[a * 1.16, h * 1.28, 1.4]} p={[0, 0, 0]} contorno={0.02} />
        {LADOS.map((l) => (
          <group key={l} position={[l * x * 1.13, -0.02, 0]}>
            <Forma estilo={estilo} color={NEGRO} g={cono(0.21, 0.21, 0.15, estilo === 'robot' ? 6 : 28)} r={[0, 0, PI / 2]} contorno={0.05} />
            <Forma estilo={estilo} papel="luz" color={detalle} g={aro(0.13, 0.022)} p={[l * 0.08, 0, 0]} r={[0, PI / 2, 0]} />
          </group>
        ))}
      </>
    );
  }
  if (tipo === 'mono') {
    return (
      <group position={[x * 0.62, y * 1.0 + (estilo === 'anime' ? 0.02 : 0.12), f * 0.22]} rotation={[0.1, 0.2, -0.35]}>
        {LADOS.map((l) => (
          <Mechon key={l} {...b} papel="algodon" t={[0.3, 0.34, 0.15]} p={[l * 0.36, 0, 0]} r={[0, 0, l * (PI / 2)]} />
        ))}
        <Bloque {...b} color={tono(detalle, -0.12)} t={[0.13, 0.17, 0.17]} />
      </group>
    );
  }
  if (tipo === 'cuernos') {
    return (
      <>
        {LADOS.map((l) => (
          <group key={l} position={[l * x * 0.62, y * 0.86, f * 0.18]} rotation={[0.15, 0, -l * 0.42]}>
            {[0, 1, 2].map((i) => (
              <Forma key={i} estilo={estilo} color={i === 2 ? detalle : NEGRO} g={cono(0.1 - (i + 1) * 0.032, 0.11 - i * 0.032, 0.2, estilo === 'robot' ? 6 : 16)} p={[l * i * i * -0.022, 0.12 + i * 0.17, 0]} r={[0, 0, l * i * 0.24]} contorno={0.06} />
            ))}
          </group>
        ))}
      </>
    );
  }
  if (tipo === 'corona') {
    return (
      <group position={[0, y + (estilo === 'anime' ? -0.02 : 0.16), -0.03]} rotation={[-0.08, 0, 0.06]} scale={[1, 1, f / a]}>
        <Forma {...b} g={cono(x * 0.76, x * 0.72, 0.13, estilo === 'robot' ? 8 : 32)} contorno={0.03} />
        {Array.from({length: 8}, (_, i) => {
          const g = (i / 8) * PI * 2;
          const alta = i % 2 === 0;
          return (
            <group key={i} position={[Math.sin(g) * x * 0.72, 0.05, Math.cos(g) * x * 0.72]} rotation={[0, g, 0]}>
              <Forma {...b} g={cono(0.008, 0.085, alta ? 0.3 : 0.19, 4)} p={[0, alta ? 0.15 : 0.1, 0]} r={[0.12, 0, 0]} contorno={0.06} />
              <Forma estilo={estilo} papel="luz" color={i % 2 ? '#ffffff' : tono(detalle, 0.15)} g={esfera(0.03)} p={[0, alta ? 0.32 : -0.05, alta ? 0.03 : 0.045]} />
            </group>
          );
        })}
      </group>
    );
  }
  if (tipo === 'aureola') {
    // Doce tramos: faltan dos y otro se está desprendiendo.
    const flota = Math.sin(frame / 24) * 0.025;
    const n = 12;
    const radio = 0.5;
    return (
      <group position={[0.03, y + 0.42 + flota, -0.05]} rotation={[0.24, 0, -0.16]}>
        {Array.from({length: n}, (_, i) => {
          if (i === 2 || i === 3) return null;
          const ang = (i / n) * PI * 2;
          const cae = i === 4;
          const pos: [number, number, number] = [Math.cos(ang) * radio * (cae ? 1.1 : 1), cae ? -0.09 : 0, Math.sin(ang) * radio];
          const r: [number, number, number] = [cae ? 0.5 : 0, -ang, cae ? 0.4 : 0];
          return estilo === 'anime' ? (
            <group key={i} position={pos} rotation={r}>
              <Forma {...b} papel="luz" g={cono(0.032, 0.032, 0.265, 10)} r={[PI / 2, 0, 0]} />
            </group>
          ) : (
            <group key={i} position={pos} rotation={r}>
              <Bloque {...b} papel="luz" t={estilo === 'robot' ? [0.05, 0.13, 0.2] : [0.1, 0.09, 0.23]} radio={0.025} contorno={0.08} />
              {estilo === 'robot' ? <Bloque estilo={estilo} color="#6f6a7d" t={[0.09, 0.05, 0.22]} p={[0.02, 0, 0]} contorno={0} /> : null}
            </group>
          );
        })}
        <Halo posicion={[0, 0, 0]} color={detalle} tam={1.9} fuerza={0.4} />
      </group>
    );
  }
  return null;
};

export const AccesorioCara: React.FC<{estilo: Estilo; tipo: Aspecto['cara']; detalle: string}> = ({estilo, tipo, detalle}) => {
  const [a, h, f] = MEDIDAS[estilo].cabeza;
  const z = f / 2 + 0.05;
  if (tipo === 'lentes') {
    const yo = estilo === 'anime' ? -0.055 : 0.03;
    return (
      <>
        {LADOS.map((l) => (
          <React.Fragment key={l}>
            <Forma estilo={estilo} color={detalle} g={estilo === 'anime' ? aro(0.18, 0.02) : aroCuadro} p={[l * 0.21, yo, z + 0.02]} r={estilo === 'anime' ? [0, 0, 0] : [0, 0, PI / 4]} />
            <Bloque estilo={estilo} color={detalle} t={[0.03, 0.03, f * 0.62]} p={[l * (a / 2 + 0.015), yo + 0.04, f * 0.2]} contorno={0} />
            <Bloque estilo={estilo} color={detalle} t={[a / 2 - 0.36, 0.03, 0.03]} p={[l * (0.36 + (a / 2 - 0.36) / 2), yo + 0.04, z]} contorno={0} />
          </React.Fragment>
        ))}
        <Bloque estilo={estilo} color={detalle} t={[0.1, 0.03, 0.03]} p={[0, yo + 0.03, z + 0.02]} contorno={0} />
      </>
    );
  }
  if (tipo === 'cubrebocas' && estilo === 'anime') {
    return (
      <>
        <Solido g={telaCara()} borde={0.01}>
          <Material estilo={estilo} papel="algodon" color="#2a2336" doble />
        </Solido>
        <Bloque estilo={estilo} papel="luz" color={detalle} t={[0.2, 0.018, 0.012]} radio={0.004} p={[0, -0.3, superficieCara(0, -0.3) + 0.052]} contorno={0} />
        {LADOS.map((l) => (
          <Bloque key={l} estilo={estilo} color="#2a2336" t={[0.02, 0.024, 0.34]} radio={0.006} p={[l * 0.435, -0.16, 0.12]} r={[0.12, l * -0.42, 0]} contorno={0} />
        ))}
      </>
    );
  }
  if (tipo === 'cubrebocas') {
    return (
      <>
        <Bloque estilo={estilo} papel="algodon" color={NEGRO} t={[a * 0.8, h * 0.34, 0.16]} radio={0.07} p={[0, -h * 0.3, f / 2]} />
        <Bloque estilo={estilo} papel="luz" color={detalle} t={[a * 0.3, 0.025, 0.02]} p={[0, -h * 0.28, f / 2 + 0.085]} contorno={0} />
        {LADOS.map((l) => (
          <Bloque key={l} estilo={estilo} color={NEGRO} t={[0.03, 0.04, f * 0.55]} p={[l * (a / 2 + 0.005), -h * 0.2, f * 0.18]} contorno={0} />
        ))}
      </>
    );
  }
  // En anime y robot estos detalles van dibujados en la cara (caraDibujada.ts).
  if (tipo === 'lagrimas' && estilo === 'bloques') {
    return (
      <>
        {LADOS.map((l) => (
          <group key={l} position={[l * 0.2, -0.08, 0.452]}>
            <Bloque estilo={estilo} color="#08050d" t={[0.045, l < 0 ? 0.24 : 0.15, 0.025]} radio={0.012} p={[0, l < 0 ? -0.1 : -0.055, 0]} contorno={0} />
            <Forma estilo={estilo} color="#08050d" g={esfera(0.038)} e={[1, 1.35, 0.4]} p={[0, l < 0 ? -0.23 : -0.14, 0]} />
          </group>
        ))}
      </>
    );
  }
  if (tipo === 'pecas' && estilo === 'bloques') {
    return (
      <>
        {LADOS.flatMap((l) =>
          [[0.2, -0.11], [0.26, -0.135], [0.32, -0.105], [0.23, -0.17]].map(([px, py]) => (
            <mesh key={`${l}${px}`} position={[l * px, py, 0.447]}>
              <circleGeometry args={[0.014, 10]} />
              <meshStandardMaterial color="#8a4a30" />
            </mesh>
          )),
        )}
      </>
    );
  }
  if (tipo === 'vendita' && estilo !== 'anime') {
    const robot = estilo === 'robot';
    return (
      <group position={robot ? [0.4, -0.31, f / 2] : [0.25, -0.17, 0.452]} rotation={[0, 0, 0.45]}>
        <Bloque estilo={estilo} papel="algodon" color={detalle} t={[0.24, 0.08, 0.025]} radio={0.012} contorno={0.03} />
        <Bloque estilo={estilo} color="#f3eef8" t={[0.08, 0.078, 0.03]} radio={0.01} contorno={0} />
      </group>
    );
  }
  return null;
};
const aroCuadro = new TorusGeometry(0.2, 0.022, 6, 4);

// ---------- Cuello y espalda (dentro de un grupo centrado en el pecho) ----------
export const AccesorioCuello: React.FC<{estilo: Estilo; tipo: Aspecto['cuello']; detalle: string}> = ({estilo, tipo, detalle}) => {
  const [a, , f] = MEDIDAS[estilo].torso;
  if (tipo === 'bufanda') {
    return (
      <>
        <Forma estilo={estilo} papel="algodon" color={detalle} g={aro(0.3, 0.115)} p={[0, 0.5, 0]} r={[PI / 2, 0, 0]} e={[a / 0.82, (f / 0.56) * 1.02, 1]} contorno={0.02} />
        <Bloque estilo={estilo} papel="algodon" color={tono(detalle, -0.07)} t={[0.2, 0.62, 0.08]} radio={0.035} p={[-0.15, 0.17, f / 2 + 0.07]} r={[0, 0, -0.08]} />
      </>
    );
  }
  if (tipo === 'corbata') {
    const y0 = estilo === 'anime' ? 0.36 : 0.42;
    return (
      <group position={[0, y0, f / 2 + 0.05]}>
        <Forma estilo={estilo} papel="algodon" color={tono(detalle, -0.08)} g={cono(0.075, 0.05, 0.1, 4)} r={[0, PI / 4, 0]} e={[1, 1, 0.55]} contorno={0.05} />
        <Forma estilo={estilo} papel="algodon" color={detalle} g={extruir('corbata', [[-0.04, 0], [0.04, 0], [0.085, -0.5], [0, -0.6], [-0.085, -0.5]], 0.02)} p={[0, -0.04, 0]} contorno={0.03} />
      </group>
    );
  }
  if (tipo === 'gargantilla') {
    // Alrededor del cuello, con picos y un aro al frente
    const [r, yo] = estilo === 'anime' ? [0.115, 0.5] : [0.24, 0.53];
    const sx = estilo === 'anime' ? 1 : a / 0.75;
    return (
      <group position={[0, yo, 0]} scale={[sx, 1, 1]}>
        <Forma estilo={estilo} color={NEGRO} g={cono(r + 0.012, r + 0.022, estilo === 'anime' ? 0.075 : 0.13, 28)} contorno={0.03} />
        {[-1.2, -0.75, 0.75, 1.2, 2, -2].map((g) => (
          <Forma key={g} estilo={estilo} color="#c9c5d6" g={cono(0.002, 0.024, 0.075, 8)} p={[Math.sin(g) * (r + 0.045), 0, Math.cos(g) * (r + 0.045)]} r={[PI / 2, 0, -g]} />
        ))}
        <Forma estilo={estilo} papel="luz" color={detalle} g={aro(0.05, 0.012)} p={[0, -0.05, r + 0.045]} />
      </group>
    );
  }
  if (tipo === 'cadena') {
    // Eslabones en curva por el pecho; el último cuelga suelto.
    const n = 11;
    return (
      <>
        {Array.from({length: n}, (_, i) => {
          const t = i / (n - 1);
          const suelto = i > n - 4;
          const k = i - (n - 4);
          const px = suelto ? a * 0.17 : -a * 0.33 + t * a * 0.72;
          const py = suelto ? 0.09 - k * 0.105 : 0.42 - Math.sin(t * PI * 0.94) * 0.36;
          const e: [number, number, number] = estilo === 'bloques' ? [1.15, 1.15, 1.3] : [1, 1, 1];
          return (
            <Forma key={i} estilo={estilo} papel="cuero" color="#9d98ab" g={estilo === 'robot' ? eslabonRobot : aro(0.055, 0.019)} e={e} p={[px, py, f / 2 + 0.05]} r={[0, i % 2 ? 1.1 : 0.15, suelto ? PI / 2 : 0.6 - t]} />
          );
        })}
        <Forma estilo={estilo} papel="luz" color={detalle} g={cono(0.005, 0.06, 0.16, estilo === 'anime' ? 14 : 4)} p={[a * 0.17, -0.38, f / 2 + 0.06]} r={[PI, 0, 0]} />
      </>
    );
  }
  return null;
};
const eslabonRobot = new TorusGeometry(0.062, 0.02, 4, 6);

export const AccesorioEspalda: React.FC<{estilo: Estilo; tipo: Aspecto['espalda']; detalle: string; frame: number; movi: boolean}> = ({estilo, tipo, detalle, frame, movi}) => {
  const [a, , f] = MEDIDAS[estilo].torso;
  const z = -f / 2;
  if (tipo === 'mochila') {
    return (
      <>
        <Bloque estilo={estilo} papel="algodon" color={detalle} t={[a * 0.78, 0.8, 0.32]} radio={0.12} p={[0, 0.02, z - 0.17]} />
        <Bloque estilo={estilo} papel="algodon" color={tono(detalle, -0.1)} t={[a * 0.56, 0.32, 0.12]} radio={0.05} p={[0, -0.16, z - 0.35]} />
        {LADOS.map((l) => (
          <Bloque key={l} estilo={estilo} color={NEGRO} t={[0.09, 0.78, 0.04]} radio={0.015} p={[l * a * 0.32, 0.08, f / 2 + 0.012]} contorno={0} />
        ))}
      </>
    );
  }
  if (tipo === 'capa') {
    const vuelo = (movi ? 0.32 : 0.1) + Math.sin(frame / (movi ? 5 : 22)) * 0.04;
    return (
      <group position={[0, 0.46, z - 0.04]} rotation={[vuelo, 0, 0]}>
        {[-0.38, -0.13, 0.13, 0.38].map((k, i) => (
          <Bloque key={k} estilo={estilo} papel="algodon" color={i % 2 ? tono(detalle, -0.08) : detalle} t={[a * 0.36, 1.55, 0.05]} radio={0.02} p={[k * a * 1.12, -0.76, 0]} r={[0, 0, k * 0.16]} contorno={0.02} />
        ))}
        <Bloque estilo={estilo} papel="algodon" color={tono(detalle, -0.1)} t={[a * 1.06, 0.14, 0.14]} radio={0.05} />
      </group>
    );
  }
  if (tipo === 'guitarra') {
    const ATAUD: [number, number][] = [[-0.2, -0.55], [0.2, -0.55], [0.34, 0.12], [0.18, 0.4], [-0.18, 0.4], [-0.34, 0.12]];
    return (
      <>
        <group position={[0, -0.02, z - 0.13]} rotation={[0, PI, 0.62]}>
          <Forma estilo={estilo} color={NEGRO} g={extruir('ataud', ATAUD, 0.1)} contorno={0.035} />
          <Forma estilo={estilo} color={detalle} g={extruir('ataud', ATAUD, 0.1)} e={[0.84, 0.86, 1.06]} />
          <Bloque estilo={estilo} color={NEGRO} t={[0.1, 1.05, 0.06]} radio={0.02} p={[0, 0.72, 0.045]} />
          <Forma estilo={estilo} color={detalle} g={extruir('pala', [[-0.05, 0], [0.05, 0], [0.13, 0.26], [0, 0.18], [-0.13, 0.26]], 0.05)} p={[0, 1.22, 0.04]} contorno={0.04} />
          {[-0.12, 0.02].map((py) => (
            <Bloque key={py} estilo={estilo} color="#c9c5d6" t={[0.2, 0.05, 0.03]} radio={0.01} p={[0, py, 0.075]} contorno={0.03} />
          ))}
          {[-0.024, -0.008, 0.008, 0.024].map((px) => (
            <Bloque key={px} estilo={estilo} papel="luz" color="#efe6f3" t={[0.004, 1.55, 0.004]} radio={0.001} p={[px, 0.46, 0.095]} contorno={0} />
          ))}
        </group>
        <Bloque estilo={estilo} color={NEGRO} t={[0.07, a * 1.18, 0.03]} radio={0.01} p={[0, 0.02, f / 2 + 0.02]} r={[0, 0, 0.75]} contorno={0} />
      </>
    );
  }
  if (tipo === 'alas') {
    const bate = Math.sin(frame / 20) * 0.05;
    const pluma = (l: -1 | 1, i: number, capa: number) => {
      // La derecha está rota: cae y le faltan plumas.
      const rota = l === 1;
      if (rota && capa === 0 && (i === 2 || i === 5)) return null;
      const n = capa === 0 ? 7 : 5;
      const t = i / (n - 1);
      const largo = (capa === 0 ? 1.32 - t * 0.62 : 0.74 - t * 0.26) * (rota ? 0.82 : 1);
      const ang = -l * (0.42 + t * 1.75 + (rota ? 0.75 : 0));
      const color = capa === 0 ? (i % 2 ? '#352950' : '#241b38') : tono(detalle, -0.12);
      return (
        <group key={`${capa}-${i}`} position={[l * (0.1 + t * 0.05), 0.02 - t * 0.12, -capa * 0.07 + i * 0.012]}>
          <Mechon estilo={estilo} papel={estilo === 'robot' ? 'piel' : 'algodon'} color={color} r={[0, 0, ang]} t={[0.23, largo, 0.06]} contorno={0.04} />
          {estilo === 'robot' && capa === 0 ? (
            <group rotation={[0, 0, ang]}>
              <Bloque estilo={estilo} papel="luz" color={detalle} t={[0.022, largo * 0.6, 0.02]} p={[0, largo * 0.45, 0.13]} contorno={0} />
            </group>
          ) : null}
        </group>
      );
    };
    return (
      <>
        {LADOS.map((l) => (
          <group key={l} position={[l * a * 0.16, 0.26, z - 0.1]} rotation={[0, l * (0.38 + bate), l * bate]}>
            {Array.from({length: 7}, (_, i) => pluma(l, i, 0))}
            {Array.from({length: 5}, (_, i) => pluma(l, i, 1))}
          </group>
        ))}
      </>
    );
  }
  return null;
};
