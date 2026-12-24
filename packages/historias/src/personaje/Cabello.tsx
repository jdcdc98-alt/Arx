import React from 'react';
import type {Aspecto, Estilo} from '@arx/personaje';
import {Bloque, caja, Casco, Forma, Mechon, MEDIDAS, type Vec} from './piezas';
import {tono} from '../tresd/utiles3d';
import {CabelloAnime} from './Anime';

const PI = Math.PI;

export const Cabello: React.FC<{estilo: Estilo; pelo: Aspecto['pelo']; color: string; detalle: string; tapado?: boolean}> = (props) =>
  props.estilo === 'anime' ? <CabelloAnime {...props} tapado={props.tapado ?? false} /> : <CabelloPiezas {...props} />;

const CabelloPiezas: typeof Cabello = ({estilo, pelo, color, detalle, tapado = false}) => {
  const [a, h, f] = MEDIDAS[estilo].cabeza;
  const x = a / 2;
  const y = h / 2;
  const z = f / 2;
  const c = {estilo, color};
  const oscuro = tono(color, -0.05);

  // El mechón diagonal de la plantilla original.
  const flecoCorto =
    estilo === 'bloques' ? (
      <mesh geometry={caja(0.6, 0.14, 0.12, 0.06)} position={[0.08, 0.2, 0.43]} rotation={[0, 0, -0.12]}>
        <meshPhysicalMaterial color={color} roughness={0.45} sheen={0.8} />
      </mesh>
    ) : (
      <Bloque {...c} papel="pelo" t={[a * 0.55, 0.1, 0.1]} p={[0.08, y - 0.02, z + 0.02]} />
    );

  const flecoLargo = [-0.34, -0.17, 0, 0.17, 0.34].map((px, i) => (
    <Mechon
      key={px}
      {...c}
      color={i % 2 ? oscuro : color}
      p={[px * a, y * 0.8, z]}
      r={[PI, 0, 0.16]}
      t={[0.23, [0.22, 0.25, 0.19, 0.27, 0.5][i], 0.11]}
    />
  ));

  if (pelo === 'rapado') {
    return estilo === 'bloques' ? (
      <Forma {...c} papel="pelo" g={caja(0.95, 0.22, 0.91, 0.1)} p={[0, 0.375, 0]} contorno={0.03} />
    ) : (
      <Bloque {...c} papel="pelo" t={[a * 0.7, 0.05, f * 0.7]} p={[0, y + 0.01, 0]} />
    );
  }

  return (
    <>
      {pelo === 'mohicano' ? null : <Casco {...c} />}
      {pelo === 'corto' ? flecoCorto : null}
      {pelo === 'flequillo' ? (
        <>
          {flecoLargo}
          {[-1, 1].map((l) => (
            <Mechon key={l} {...c} color={oscuro} p={[l * x * 1.02, y * 0.7, z * 0.45]} r={[PI, 0, l * 0.04]} t={[0.13, 0.62, 0.26]} />
          ))}
        </>
      ) : null}
      {pelo === 'melena' ? (
        <>
          {flecoCorto}
          {[-0.36, -0.12, 0.12, 0.36].map((px, i) => (
            <Mechon key={px} {...c} color={i % 2 ? oscuro : color} p={[px * a, y * 0.75, -z * 0.98]} r={[PI + 0.08, 0, -px * 0.25]} t={[0.29, 1.3 + (i % 2) * 0.12, 0.2]} />
          ))}
          {[-1, 1].map((l) => (
            <Mechon key={l} {...c} p={[l * x * 1.03, y * 0.75, 0.02]} r={[PI, 0, -l * 0.05]} t={[0.16, 1.05, 0.34]} />
          ))}
        </>
      ) : null}
      {pelo === 'coleta' ? (
        <>
          {flecoCorto}
          {/* De lado y alta, para que se note de frente */}
          <Bloque estilo={estilo} color="#17121f" t={[0.16, 0.2, 0.2]} p={[x * 0.98, y * 0.85, -z * 0.3]} r={[0, 0, 0.5]} />
          <Mechon {...c} p={[x * 1.02, y * 0.9, -z * 0.3]} r={[-0.1, 0, -2.2]} t={[0.3, 0.7, 0.28]} />
          <Mechon {...c} color={oscuro} p={[x * 1.1, y * 0.85, -z * 0.34]} r={[-0.1, 0, -2.75]} t={[0.27, 1.05, 0.24]} />
        </>
      ) : null}
      {pelo === 'bob' ? (
        <>
          <Bloque {...c} papel="pelo" t={[a * 1.0, 0.2, 0.13]} radio={0.05} p={[0, y * 0.52, z + 0.02]} />
          {[-1, 1].map((l) => (
            <Bloque key={l} {...c} papel="pelo" color={oscuro} t={[0.17, 0.86, f * 0.72]} radio={0.07} p={[l * (x + 0.03), -0.03, -0.06]} />
          ))}
          <Bloque {...c} papel="pelo" t={[a * 1.04, 0.92, 0.18]} radio={0.07} p={[0, -0.04, -z - 0.02]} />
        </>
      ) : null}
      {pelo === 'ondas' ? (
        <>
          {flecoCorto}
          {[-0.4, -0.13, 0.13, 0.4].flatMap((px, k) =>
            [0, 1, 2, 3].map((i) => (
              <Bloque key={`${k}${i}`} {...c} papel="pelo" color={(i + k) % 2 ? oscuro : color} t={[0.3, 0.42, 0.22]} radio={0.1} p={[px * a + (i % 2 ? 0.05 : -0.05), y * 0.35 - i * 0.36, -z - 0.04]} r={[0, 0, i % 2 ? 0.2 : -0.2]} />
            )),
          )}
          {[-1, 1].flatMap((l) =>
            [0, 1, 2, 3].map((i) => (
              <Bloque key={`${l}${i}`} {...c} papel="pelo" color={i % 2 ? oscuro : color} t={[0.17, 0.4, 0.34]} radio={0.08} p={[l * (x + 0.05 + (i % 2) * 0.05), y * 0.3 - i * 0.32, 0.04]} r={[i % 2 ? 0.18 : -0.18, 0, 0]} />
            )),
          )}
        </>
      ) : null}
      {pelo === 'trenzas' ? (
        <>
          {flecoCorto}
          {[-1, 1].map((l) => (
            <group key={l} position={[l * (x + 0.1), -0.16, 0.1]}>
              {Array.from({length: 7}, (_, i) => (
                <Bloque key={i} {...c} papel="pelo" color={i % 2 ? oscuro : color} t={[0.22 - i * 0.01, 0.16, 0.2 - i * 0.008]} radio={0.06} p={[(i % 2 ? 0.025 : -0.025) * l, -i * 0.14, 0]} r={[0, 0, l * (i % 2 ? 0.45 : -0.45)]} />
              ))}
              <Bloque estilo={estilo} color={detalle} t={[0.17, 0.08, 0.17]} p={[0, -1.0, 0]} />
              <Mechon {...c} p={[0, -1.02, 0]} r={[PI, 0, 0]} t={[0.15, 0.2, 0.13]} />
            </group>
          ))}
        </>
      ) : null}
      {pelo === 'puntas'
        ? (
            [
              [-0.36, 0.55, 0.3, 0.55, 0.55],
              [-0.12, 0.8, 0.36, 0.5, 0.2],
              [0.14, 0.8, 0.36, 0.55, -0.2],
              [0.38, 0.55, 0.3, 0.5, -0.6],
              [-0.42, 0.5, -0.1, 0.55, 0.9],
              [-0.16, 0.9, -0.05, 0.62, 0.25],
              [0.16, 0.9, -0.05, 0.66, -0.25],
              [0.42, 0.5, -0.1, 0.5, -0.95],
              [-0.22, 0.6, -0.4, 0.55, 0.4],
              [0.22, 0.6, -0.4, 0.55, -0.4],
            ] as number[][]
          ).map(([px, py, pz, alto, giro], i) => (
            <Mechon key={i} {...c} color={i % 3 === 1 ? oscuro : color} p={[px * a, py * y, pz * f]} r={[pz * 1.1, 0, giro]} t={[0.27, alto * (tapado ? 0.5 : 0.9), 0.25]} />
          ))
        : null}
      {pelo === 'mohicano'
        ? [0.4, 0.2, 0, -0.2, -0.4].map((pz, i) => (
            <Mechon key={pz} {...c} color={i % 2 ? oscuro : color} p={[0, y * (0.82 - Math.abs(pz) * 0.4), pz * f]} r={[pz * 1.3 - 0.12, 0, 0]} t={[0.2, tapado ? 0.2 : [0.42, 0.56, 0.62, 0.55, 0.45][i], 0.24]} />
          ))
        : null}
      {pelo === 'rizos'
        ? Array.from({length: 22}, (_, i) => {
            // Espiral pareja sobre la mitad de arriba y la nuca
            const alt = 1 - (i / 21) * 0.95;
            const ang = i * 2.4;
            const rad = Math.sqrt(1 - alt * alt);
            const frente = Math.cos(ang) * rad > 0.55 && alt < 0.5;
            const pos: Vec = [Math.sin(ang) * rad * x * 1.04, alt * y * 1.0 + 0.1, Math.cos(ang) * rad * z * 1.0];
            const r = 0.19 + (i % 3) * 0.02;
            return frente ? null : estilo === 'robot' ? (
              <Bloque key={i} {...c} papel="pelo" color={i % 2 ? oscuro : color} t={[r * 1.5, r * 1.5, r * 1.5]} p={pos} r={[ang, ang * 0.7, 0]} />
            ) : (
              <Forma key={i} {...c} papel="pelo" color={i % 2 ? oscuro : color} g={caja(1.7, 1.7, 1.7, 0.6)} e={r} p={pos} r={[0, ang, 0]} contorno={0.07} />
            );
          })
        : null}
    </>
  );
};
