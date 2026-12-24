import React from 'react';
import type {Aspecto} from '@arx/personaje';
import {mezcla, texturaCaraAnime, type DatosCara} from './caraDibujada';
import {cabezaAnime, cascoAnime, cuerpo, mechas, parcheCara, Solido, type Mecha, type Seccion, type Vec} from './formas';
import {caja, esfera, Material} from './piezas';

// Todas las piezas propias del estilo anime.

const LADOS = [-1, 1] as const;
const sombra = (c: string, t = 0.22) => mezcla(c, '#1a0b33', t);

const Toon: React.FC<{color: string; papel?: 'piel' | 'algodon' | 'pelo'}> = ({color, papel = 'algodon'}) => <Material estilo="anime" papel={papel} color={color} />;

// ---------- Cabeza ----------
export const CabezaAnime: React.FC<{piel: string; d: DatosCara; conCara: boolean}> = ({piel, d, conCara}) => (
  <>
    <Solido g={cabezaAnime()} borde={0.016}>
      <Toon color={piel} papel="piel" />
    </Solido>
    {LADOS.map((l) => (
      <group key={l} position={[l * 0.485, -0.07, -0.03]} rotation={[0, l * 0.35, l * -0.12]}>
        <Solido g={esfera()} e={[0.045, 0.1, 0.065]} borde={0.16}>
          <Toon color={piel} papel="piel" />
        </Solido>
        <mesh geometry={esfera()} scale={[0.02, 0.06, 0.035]} position={[l * 0.032, 0, 0.012]}>
          <meshBasicMaterial color={mezcla(piel, '#8a2a3a', 0.4)} />
        </mesh>
      </group>
    ))}
    {conCara ? (
      <mesh geometry={parcheCara()} renderOrder={1}>
        <meshBasicMaterial map={texturaCaraAnime(d)} transparent depthWrite={false} />
      </mesh>
    ) : null}
  </>
);

// ---------- Pelo ----------
const G = Math.PI / 180;
// Punto sobre la cabeza: giro desde el frente y altura, en grados. r > 1 se separa del cráneo.
const S = (az: number, el: number, r = 1): Vec => [
  Math.sin(az * G) * Math.cos(el * G) * 0.545 * r,
  0.02 + Math.sin(el * G) * 0.565 * r,
  -0.02 + Math.cos(az * G) * Math.cos(el * G) * 0.535 * r,
];
const m = (az0: number, el0: number, az1: number, el1: number, ancho: number, o: Partial<Mecha> & {cae?: number; sale?: number; r?: number} = {}): Mecha => {
  const {cae = 0, sale = 0, r = 1.1, ...resto} = o;
  const fin = S(az1, el1, r + sale);
  const medio = S(az0 * 0.35 + az1 * 0.65, (el0 + el1) / 2 + 8, 1.2 + sale * 0.4);
  return {p: [S(az0, el0, 0.98), [medio[0], medio[1] - cae * 0.25, medio[2]], [fin[0], fin[1] - cae, fin[2]]], ancho, ...resto};
};
const rango = (n: number, f: (i: number, t: number) => Mecha) => Array.from({length: n}, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));

const corona = () => rango(11, (i) => m(i * 32.7 + 12, 86, i * 32.7 + 22, 26 + (i % 2) * 8, 0.3, {claro: i % 2 ? 0.93 : 1}));
const nuca = (el: number, cae = 0, o: Partial<Mecha> = {}) => rango(9, (i, t) => m(95 + t * 170, 48, 98 + t * 164, el - (i % 2) * 7, 0.29, {cae, claro: i % 2 ? 0.88 : 0.96, ...o}));
const fleco = (alturas: number[], barrido = 9, ancho = 0.2) =>
  alturas.map((el, i) => {
    const az = -58 + (i / (alturas.length - 1)) * 116;
    return m(az * 0.55 + 6, 70, az - barrido, el, ancho, {claro: i % 2 ? 0.95 : 1.04, r: 1.09});
  });
const patillas = (el: number, cae = 0, o: Partial<Mecha> = {}) => LADOS.flatMap((l) => [m(l * 62, 45, l * 66, el, 0.17, {cae, ...o}), m(l * 84, 45, l * 86, el - 6, 0.2, {cae: cae * 1.05, claro: 0.92, ...o})]);

const PEINADOS: Partial<Record<Aspecto['pelo'], () => Mecha[]>> = {
  corto: () => [...corona(), ...nuca(-24), ...fleco([14, 20, 15, 21, 16, 22, 15]), ...patillas(-8)],
  flequillo: () => [...corona(), ...nuca(-32), ...fleco([6, 14, 8, 15, 11, 2, -6], 12, 0.22), ...patillas(-26), m(38, 72, 24, -14, 0.2, {r: 1.13, claro: 1.06})],
  melena: () => [...corona(), ...nuca(-34, 0.95, {ancho: 0.33, punta: 0.12}), ...fleco([12, 19, 14, 20, 15, 21, 13]), ...patillas(-20, 0.72, {punta: 0.1})],
  ondas: () => [...corona(), ...nuca(-34, 0.9, {ancho: 0.34, onda: 0.13, punta: 0.15}), ...fleco([4, 16, 24, 26, 24, 16, 4], 0, 0.22), ...patillas(-18, 0.75, {onda: 0.11, punta: 0.12, ancho: 0.21})],
  bob: () => [
    ...corona(),
    ...nuca(-36, 0.06, {ancho: 0.36, punta: 0.72}),
    ...rango(7, (i, t) => m((-56 + t * 112) * 0.6, 70, -56 + t * 112, 13, 0.235, {punta: 0.8, r: 1.08, claro: i % 2 ? 0.95 : 1.03})),
    ...LADOS.flatMap((l) => [m(l * 64, 48, l * 60, -36, 0.25, {punta: 0.6, r: 1.13}), m(l * 86, 48, l * 84, -36, 0.29, {punta: 0.65, r: 1.14, claro: 0.93})]),
  ],
  coleta: () => [
    ...corona(),
    ...nuca(2),
    ...fleco([12, 19, 14, 20, 15, 21, 13]),
    ...patillas(-24, 0.12, {ancho: 0.11}),
    ...rango(7, (i, t): Mecha => ({
      p: [[0.4, 0.4, -0.16], [0.86 + t * 0.16, 0.62 - t * 0.2, -0.26 + (i % 3) * 0.12], [0.66 + t * 0.24, -0.72 + (i % 3) * 0.17, -0.22 + (i % 3) * 0.14]],
      ancho: 0.27,
      claro: i % 2 ? 0.92 : 1.03,
    })),
  ],
  trenzas: () => [...corona(), ...nuca(-24), ...fleco([2, 14, 22, 25, 22, 14, 2], 0, 0.22), ...patillas(-22, 0.05, {ancho: 0.11})],
  puntas: () => [
    ...nuca(-26),
    ...patillas(-10),
    ...fleco([20, 27, 19, 28, 20, 26, 21], 10, 0.21),
    ...[[8, 52, 26, 62, 1.72], [-34, 50, -30, 58, 1.68], [48, 46, 62, 48, 1.66], [-72, 42, -74, 44, 1.62], [92, 40, 98, 36, 1.6], [-112, 38, -114, 34, 1.56], [138, 40, 142, 34, 1.62], [180, 42, 182, 36, 1.6], [-148, 40, -152, 30, 1.56], [10, 76, 60, 84, 1.8], [-60, 72, -80, 74, 1.72], [120, 70, 124, 66, 1.74], [-160, 70, -164, 62, 1.7]].map(
      ([a, e, a1, e1, r], i): Mecha => ({p: [S(a, e, 0.8), S((a + a1) / 2, (e + e1) / 2 - 8, 1.36), S(a1, e1, r)], ancho: 0.36, grueso: 0.24, claro: i % 2 ? 0.92 : 1.03}),
    ),
  ],
  mohicano: () =>
    [38, 58, 78, 98, 118, 138, 160].flatMap((e, i) =>
      LADOS.map((l): Mecha => {
        const raiz = S(0, e, 0.9);
        const punta = S(0, e + 13, [1.5, 1.72, 1.84, 1.84, 1.74, 1.6, 1.4][i]);
        return {p: [[l * 0.05, raiz[1], raiz[2]], [l * 0.11, (raiz[1] + punta[1]) / 2 + 0.05, (raiz[2] + punta[2]) / 2], [l * 0.03, punta[1], punta[2]]], ancho: 0.26, grueso: 0.17, claro: (i + (l > 0 ? 1 : 0)) % 2 ? 0.92 : 1.04};
      }),
    ),
};

export const CabelloAnime: React.FC<{pelo: Aspecto['pelo']; color: string; tapado: boolean; detalle: string}> = ({pelo, color, tapado, detalle}) => {
  const lista = PEINADOS[pelo];
  // Con gorro, las puntas quedan debajo
  const base = tapado && (pelo === 'puntas' || pelo === 'mohicano') ? 'corto' : pelo;
  return (
    <>
      <Solido g={cascoAnime(S)} borde={0.012}>
        <Material estilo="anime" papel="pelo" color={mezcla(color, '#1a0b33', lista && pelo !== 'mohicano' ? 0.28 : 0.1)} doble />
      </Solido>
      {lista ? (
        <Solido g={mechas(base, PEINADOS[base]!)} borde={0.011}>
          <Material estilo="anime" papel="pelo" color={color} porVertice />
        </Solido>
      ) : null}
      {pelo === 'rizos'
        ? Array.from({length: 46}, (_, i) => {
            const alt = 1 - (i / 45) * 1.25;
            const ang = i * 2.4;
            const rad = Math.sqrt(1 - alt * alt);
            if (Math.cos(ang) * rad > 0.5 && alt < 0.42) return null;
            return (
              <Solido key={i} g={esfera()} e={0.135 + (i % 3) * 0.018} p={[Math.sin(ang) * rad * 0.54, 0.05 + alt * 0.52, -0.03 + Math.cos(ang) * rad * 0.5]} borde={0.08}>
                <Toon color={i % 3 === 1 ? mezcla(color, '#ffffff', 0.12) : i % 3 ? mezcla(color, '#1a0b33', 0.16) : color} papel="pelo" />
              </Solido>
            );
          })
        : null}
      {pelo === 'coleta' ? (
        <Solido g={esfera()} e={[0.09, 0.11, 0.11]} p={[0.42, 0.42, -0.17]} borde={0.12}>
          <Toon color={detalle} />
        </Solido>
      ) : null}
      {pelo === 'trenzas'
        ? LADOS.map((l) => (
            <group key={l}>
              {Array.from({length: 8}, (_, i) => (
                <Solido key={i} g={esfera()} e={[0.125 - i * 0.006, 0.105, 0.105 - i * 0.004]} p={[l * (0.5 + Math.sin(i * 0.4) * 0.05 + (i % 2) * 0.03), -0.2 - i * 0.135, 0.08 + i * 0.012]} r={[0, 0, l * (i % 2 ? 0.7 : -0.7)]} borde={0.11}>
                  <Toon color={i % 2 ? mezcla(color, '#1a0b33', 0.15) : color} papel="pelo" />
                </Solido>
              ))}
              <Solido g={caja(0.13, 0.07, 0.13, 0.03)} p={[l * 0.515, -1.24, 0.17]}>
                <Toon color={detalle} />
              </Solido>
              <Solido g={mechas(`fin${l}`, () => [{p: [[0, 0, 0], [l * 0.06, -0.1, 0.02], [l * 0.01, -0.25, 0.02]], ancho: 0.15, grueso: 0.12}])} p={[l * 0.515, -1.25, 0.17]}>
                <Toon color={color} papel="pelo" />
              </Solido>
            </group>
          ))
        : null}
    </>
  );
};

// ---------- Cuerpo ----------
const TORSO: Seccion[] = [[-0.5, 0.29, 0.185], [-0.45, 0.305, 0.2], [-0.2, 0.272, 0.18], [0.08, 0.315, 0.205], [0.27, 0.355, 0.205], [0.37, 0.335, 0.18], [0.42, 0.2, 0.14], [0.44, 0.1, 0.1]];
const CUELLO: Seccion[] = [[0.38, 0.115, 0.11], [0.5, 0.093, 0.09], [0.74, 0.1, 0.095]];

export const TorsoAnime: React.FC<{color: string; piel: string}> = ({color, piel}) => (
  <>
    <Solido g={cuerpo(TORSO, 2.7)}>
      <Toon color={color} />
    </Solido>
    <Solido g={cuerpo(CUELLO)}>
      <Toon color={sombra(piel, 0.12)} papel="piel" />
    </Solido>
    {/* Cuello y bajo de la prenda */}
    <Solido g={cuerpo([[0.38, 0.17, 0.15], [0.43, 0.145, 0.135], [0.46, 0.125, 0.12]], 2)} borde={0.01}>
      <Toon color={mezcla(color, '#ffffff', 0.18)} />
    </Solido>
    {/* Pliegues */}
    {[[-0.2, -0.13, 0.5], [0.19, -0.2, -0.6], [-0.16, 0.13, -0.9], [0.17, 0.12, 0.9]].map(([x, y, r], i) => (
      <mesh key={i} geometry={caja(0.13, 0.012, 0.01, 0.005)} position={[x, y, 0.19]} rotation={[0, x * 0.9, r]}>
        <meshBasicMaterial color={sombra(color, 0.5)} />
      </mesh>
    ))}
  </>
);

const MANGA_CORTA: Seccion[] = [[0.06, 0.05, 0.05], [0.03, 0.1, 0.1], [-0.08, 0.13, 0.13], [-0.3, 0.128, 0.13], [-0.4, 0.14, 0.14], [-0.41, 0.12, 0.12]];
const MANGA: Seccion[] = [[0.06, 0.05, 0.05], [0.03, 0.1, 0.1], [-0.08, 0.128, 0.13], [-0.3, 0.115, 0.118], [-0.48, 0.105, 0.11], [-0.52, 0.06, 0.06]];
const BRAZO: Seccion[] = [[-0.3, 0.08, 0.08], [-0.48, 0.074, 0.078], [-0.52, 0.05, 0.05]];
const ANTEBRAZO: Seccion[] = [[0.03, 0.05, 0.05], [0, 0.076, 0.078], [-0.14, 0.082, 0.082], [-0.4, 0.056, 0.05], [-0.5, 0.05, 0.043]];
const PUNO: Seccion[] = [[0.03, 0.06, 0.06], [0, 0.104, 0.108], [-0.2, 0.11, 0.112], [-0.36, 0.13, 0.13], [-0.42, 0.115, 0.115]];

export const HombroAnime: React.FC<{color: string; piel: string; larga: boolean}> = ({color, piel, larga}) => (
  <>
    {larga ? null : (
      <Solido g={cuerpo(BRAZO)}>
        <Toon color={piel} papel="piel" />
      </Solido>
    )}
    <Solido g={cuerpo(larga ? MANGA : MANGA_CORTA)}>
      <Toon color={color} />
    </Solido>
  </>
);

export const AntebrazoAnime: React.FC<{color: string; piel: string; larga: boolean; lado: -1 | 1; cierra?: boolean}> = ({color, piel, larga, lado, cierra}) => {
  const doblar = cierra ? 1.3 : 0.28;
  return (
    <>
      <Solido g={cuerpo(ANTEBRAZO)}>
        <Toon color={piel} papel="piel" />
      </Solido>
      {larga ? (
        <>
          <Solido g={cuerpo(PUNO)}>
            <Toon color={color} />
          </Solido>
          <Solido g={cuerpo([[-0.41, 0.108, 0.108], [-0.43, 0.112, 0.112], [-0.47, 0.1, 0.1], [-0.48, 0.085, 0.085]])} borde={0.01}>
            <Toon color={mezcla(color, '#ffffff', 0.15)} />
          </Solido>
        </>
      ) : null}
      {/* Mano: la palma mira al cuerpo */}
      <group position={[0, -0.55, 0]} rotation={[0, lado * -1.2, 0]}>
        <Solido g={cuerpo([[0.07, 0.05, 0.036], [0.02, 0.074, 0.043], [-0.06, 0.08, 0.042], [-0.09, 0.06, 0.034]], 2.8)}>
          <Toon color={piel} papel="piel" />
        </Solido>
        {[-0.057, -0.019, 0.019, 0.057].map((x, i) => (
          <group key={x} position={[x, -0.075, 0]} rotation={[-doblar, 0, x * 0.9]}>
            <Solido g={DEDO()} e={[1, [0.86, 1, 0.97, 0.78][i], 1]} borde={0.009}>
              <Toon color={piel} papel="piel" />
            </Solido>
          </group>
        ))}
        <group position={[lado * 0.07, -0.005, -0.01]} rotation={[-0.35, 0, lado * 0.65]}>
          <Solido g={DEDO()} e={[1.15, 0.9, 1.15]} borde={0.009}>
            <Toon color={piel} papel="piel" />
          </Solido>
        </group>
      </group>
    </>
  );
};
const DEDO = () => cuerpo([[0.015, 0.012, 0.012], [0, 0.019, 0.02], [-0.07, 0.018, 0.019], [-0.105, 0.013, 0.014], [-0.115, 0.004, 0.004]], 2, 10, 3);

const PIERNA: Seccion[] = [[0.05, 0.1, 0.1], [-0.05, 0.15, 0.155], [-0.3, 0.13, 0.135], [-0.56, 0.095, 0.1], [-0.64, 0.092, 0.1, 0.005], [-0.8, 0.1, 0.11, -0.012], [-1.02, 0.064, 0.07, -0.01], [-1.12, 0.062, 0.068, -0.01]];
const PANTALON: Seccion[] = [[0.06, 0.1, 0.1], [-0.02, 0.158, 0.175], [-0.3, 0.147, 0.152], [-0.58, 0.122, 0.128], [-0.85, 0.122, 0.128], [-1.0, 0.13, 0.138], [-1.05, 0.12, 0.128]];
const CORTO: Seccion[] = [[0.06, 0.1, 0.1], [-0.02, 0.16, 0.177], [-0.3, 0.162, 0.17], [-0.48, 0.172, 0.18], [-0.5, 0.155, 0.16]];

export const PiernaAnime: React.FC<{pantalon: Aspecto['pantalon']; color: string; piel: string; lado: -1 | 1}> = ({pantalon, color, piel, lado}) => {
  const larga = pantalon === 'largo' || pantalon === 'cargo' || pantalon === 'rasgado';
  return (
    <>
      {larga ? (
        <>
          <Solido g={cuerpo(PANTALON, 2.2)}>
            <Toon color={color} />
          </Solido>
          <Solido g={cuerpo([[-0.98, 0.136, 0.144], [-1.0, 0.142, 0.15], [-1.06, 0.14, 0.148], [-1.07, 0.12, 0.13]], 2.2)} borde={0.01}>
            <Toon color={mezcla(color, '#ffffff', 0.13)} />
          </Solido>
          {[[-0.5, 0.35], [-0.56, -0.3], [-0.9, 0.25]].map(([y, r]) => (
            <mesh key={y} geometry={caja(0.12, 0.011, 0.01, 0.005)} position={[lado * -0.02, y, y < -0.8 ? 0.126 : 0.13]} rotation={[0, 0, r * lado]}>
              <meshBasicMaterial color={sombra(color, 0.55)} />
            </mesh>
          ))}
        </>
      ) : (
        <>
          <Solido g={cuerpo(PIERNA)}>
            <Toon color={piel} papel="piel" />
          </Solido>
          <Solido g={cuerpo([[-0.74, 0.108, 0.117, -0.01], [-0.77, 0.11, 0.119, -0.012], [-1.02, 0.074, 0.08, -0.01], [-1.12, 0.074, 0.08, -0.01]])} borde={0.01}>
            <Toon color="#efe9f5" />
          </Solido>
          <Solido g={cuerpo([[-0.785, 0.113, 0.122, -0.012], [-0.815, 0.112, 0.121, -0.012]])} borde={0}>
            <Toon color={color} />
          </Solido>
          {pantalon === 'corto' ? (
            <Solido g={cuerpo(CORTO, 2.3)}>
              <Toon color={color} />
            </Solido>
          ) : null}
        </>
      )}
      {pantalon === 'cargo' ? (
        <Solido g={caja(0.07, 0.24, 0.2, 0.03)} p={[lado * 0.135, -0.5, 0]}>
          <Toon color={mezcla(color, '#ffffff', 0.1)} />
        </Solido>
      ) : null}
      {pantalon === 'rasgado'
        ? [[-0.6, 0.15, 0.09], [-0.34, 0.1, 0.05]].map(([y, a, h], i) => (
            <group key={y} position={[lado * (i ? 0.04 : -0.01), y, i ? 0.142 : 0.122]} rotation={[i ? -0.06 : 0, 0, lado * 0.16]}>
              <Solido g={caja(a, h, 0.03, 0.012)} borde={0.01}>
                <Toon color={piel} papel="piel" />
              </Solido>
              {[-0.2, 0.2].map((k) => (
                <mesh key={k} geometry={caja(a * 1.04, 0.01, 0.01, 0.004)} position={[0, k * h, 0.02]} rotation={[0, 0, k * 0.4]}>
                  <meshBasicMaterial color={mezcla(color, '#ffffff', 0.7)} />
                </mesh>
              ))}
            </group>
          ))
        : null}
    </>
  );
};

// Tenis con suela, puntera y agujetas
export const ZapatoAnime: React.FC<{detalle: string}> = ({detalle}) => (
  <>
    <Solido g={cuerpo([[-0.1, 0.112, 0.225, 0.075], [-0.085, 0.12, 0.235, 0.075], [-0.045, 0.118, 0.232, 0.075], [-0.035, 0.108, 0.22, 0.075]], 2.4)} borde={0.012}>
      <Toon color="#f3eef8" />
    </Solido>
    <Solido g={cuerpo([[-0.045, 0.108, 0.218, 0.075], [0, 0.106, 0.2, 0.06], [0.05, 0.095, 0.145, 0.01], [0.11, 0.09, 0.108, -0.025], [0.16, 0.093, 0.1, -0.03], [0.165, 0.08, 0.088, -0.03]], 2.3)} borde={0.012}>
      <Toon color="#241a33" />
    </Solido>
    <Solido g={cuerpo([[-0.045, 0.098, 0.1, 0.2], [-0.01, 0.092, 0.09, 0.195], [0.012, 0.06, 0.06, 0.18]], 2.2)} borde={0}>
      <Toon color="#f3eef8" />
    </Solido>
    {[0, 1, 2].map((i) => (
      <mesh key={i} geometry={caja(0.085, 0.014, 0.02, 0.006)} position={[0, 0.042 + i * 0.03, 0.148 - i * 0.033]} rotation={[-0.75, 0, 0]}>
        <meshBasicMaterial color="#f3eef8" />
      </mesh>
    ))}
    {LADOS.map((l) => (
      <mesh key={l} geometry={caja(0.012, 0.03, 0.13, 0.005)} position={[l * 0.104, 0.012, 0.03]} rotation={[0.35, 0, 0]}>
        <meshBasicMaterial color={detalle} />
      </mesh>
    ))}
  </>
);
