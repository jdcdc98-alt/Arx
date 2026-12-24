import React from 'react';
import type {Aspecto, Estilo} from '@arx/personaje';
import {tono} from '../tresd/utiles3d';
import {aro, Bloque, caja, cono, esfera, Forma, Material, Mechon, MEDIDAS, tuboAbierto} from './piezas';

const PI = Math.PI;
const LADOS = [-1, 1] as const;

export const mangaLarga = (prenda: Aspecto['prenda']) => prenda !== 'camiseta';

// Lo que va sobre el torso. Se dibuja dentro de un grupo centrado en el pecho.
export const DetallesPrenda: React.FC<{estilo: Estilo; prenda: Aspecto['prenda']; color: string; detalle: string}> = ({estilo, prenda, color, detalle}) => {
  const [a, , f] = MEDIDAS[estilo].torso;
  const z = f / 2;
  const claro = tono(color, 0.1);
  const oscuro = tono(color, -0.1);
  const base = {estilo, papel: 'algodon' as const};

  const faldon = (alto: number) => (
    <group scale={[1, 1, f / a + 0.12]}>
      {/* Abierto por delante para que se vean las piernas */}
      <mesh geometry={tuboAbierto(a * 0.52, a * 0.7, alto)} position={[0, -0.46 - alto / 2, 0]} castShadow>
        <Material estilo={estilo} papel="algodon" color={color} doble />
      </mesh>
    </group>
  );
  const solapas = LADOS.map((l) => (
    <Bloque key={l} {...base} color={claro} t={[0.13, 0.42, 0.05]} p={[l * 0.13, 0.27, z + 0.015]} r={[0, 0, l * 0.32]} />
  ));

  if (prenda === 'sudadera') {
    return (
      <>
        <Bloque {...base} color={oscuro} t={[a * 0.62, 0.26, 0.08]} p={[0, -0.24, z + 0.02]} radio={0.04} />
        <Forma {...base} color={claro} g={aro(0.26, 0.085)} p={[0, 0.47, -0.04]} r={[PI / 2 - 0.25, 0, 0]} e={[(a / 0.92) * 1.1, 1, 1]} contorno={0.02} />
        <Forma {...base} color={claro} g={esfera(0.3)} p={[0, 0.33, -z - 0.04]} e={[(a / 0.92) * 1.05, 0.95, 0.5]} contorno={0.04} />
        {LADOS.map((l) => (
          <React.Fragment key={l}>
            <Forma estilo={estilo} color={detalle} g={cono(0.014, 0.014, 0.3, 8)} p={[l * 0.09, 0.24, z + 0.03]} />
            <Forma estilo={estilo} color={detalle} g={esfera(0.026)} p={[l * 0.09, 0.08, z + 0.03]} />
          </React.Fragment>
        ))}
      </>
    );
  }
  if (prenda === 'chamarra') {
    return (
      <>
        {/* Playera de abajo, del color de detalle */}
        <Bloque {...base} color={detalle} t={[a * 0.26, 0.86, 0.05]} p={[0, 0.02, z + 0.002]} contorno={0} />
        {LADOS.map((l) => (
          <React.Fragment key={l}>
            <Bloque estilo={estilo} color={claro} t={[0.14, 0.26, 0.06]} p={[l * a * 0.2, 0.36, z + 0.02]} r={[0, 0, l * 0.4]} />
            <Bloque estilo={estilo} color="#c9a24a" t={[0.022, 0.8, 0.03]} p={[l * a * 0.145, -0.02, z + 0.025]} contorno={0} />
            <Bloque estilo={estilo} color={oscuro} t={[a * 0.2, 0.035, 0.03]} p={[l * a * 0.31, -0.16, z + 0.01]} r={[0, 0, -l * 0.3]} contorno={0} />
          </React.Fragment>
        ))}
        <Bloque {...base} color={oscuro} t={[a * 1.02, 0.12, f * 1.04]} p={[0, -0.42, 0]} />
      </>
    );
  }
  if (prenda === 'traje') {
    return (
      <>
        {/* Camisa blanca en V, solapas y botón */}
        <Bloque {...base} color="#f1ecf7" t={[a * 0.3, 0.6, 0.04]} p={[0, 0.16, z + 0.004]} contorno={0} />
        {LADOS.map((l) => (
          <React.Fragment key={l}>
            <Bloque {...base} color={oscuro} t={[0.13, 0.62, 0.05]} p={[l * a * 0.17, 0.17, z + 0.022]} r={[0, 0, l * -0.2]} />
            <Bloque {...base} color="#f1ecf7" t={[0.13, 0.09, 0.05]} p={[l * 0.075, 0.43, z + 0.03]} r={[0, 0, l * 0.5]} contorno={0.02} />
            <Bloque {...base} color={color} t={[a * 0.36, 0.42, 0.05]} p={[l * a * 0.18, -0.3, z + 0.004]} contorno={0} />
          </React.Fragment>
        ))}
        <Bloque estilo={estilo} color={detalle} t={[0.12, 0.045, 0.03]} p={[-a * 0.3, 0.2, z + 0.03]} r={[0, 0, 0.08]} contorno={0} />
        {[-0.18, -0.3].map((y) => (
          <Forma key={y} estilo={estilo} color={detalle} g={esfera(0.026)} p={[0.02, y, z + 0.035]} e={[1, 1, 0.5]} />
        ))}
        {faldon(0.22)}
      </>
    );
  }
  if (prenda === 'abrigo') {
    return (
      <>
        {faldon(0.72)}
        {solapas}
        {[0.02, -0.16, -0.34].map((y) =>
          LADOS.map((l) => <Forma key={`${y}${l}`} estilo={estilo} color={detalle} g={esfera(0.032)} p={[l * 0.1, y, z + 0.01]} e={[1, 1, 0.6]} />),
        )}
      </>
    );
  }
  if (prenda === 'exilio') {
    return (
      <>
        {faldon(0.5)}
        {/* Bajo rasgado, más largo de un lado */}
        {[-0.95, -0.72, -0.45, -0.15, 0.15, 0.45, 0.72, 0.95].map((k, i) => {
          const ang = PI + k * 2.35;
          return (
            <Mechon
              key={k}
              estilo={estilo}
              papel="algodon"
              color={i % 2 ? oscuro : color}
              p={[Math.sin(ang) * a * 0.6, -0.86, Math.cos(ang) * (z + 0.2)]}
              r={[PI, -ang, 0]}
              t={[0.25, 0.3 + (i / 7) * 0.26 + (i % 2) * 0.1, 0.05]}
            />
          );
        })}
        {/* Cuello alto */}
        {LADOS.map((l) => (
          <Bloque key={l} {...base} color={oscuro} t={[0.1, 0.36, f * 0.8]} p={[l * a * 0.36, 0.58, -0.05]} r={[0, 0, -l * 0.28]} />
        ))}
        {/* Arnés en cruz, con el anillo de luz */}
        {LADOS.map((l) => (
          <Bloque key={l} estilo={estilo} color="#0f0b16" t={[0.085, 1.0, 0.03]} p={[0, -0.02, z + 0.012]} r={[0, 0, l * 0.62]} contorno={0} />
        ))}
        <Forma estilo={estilo} papel="luz" color={detalle} g={aro(0.085, 0.02)} p={[0, -0.02, z + 0.04]} />
        {LADOS.map((l) =>
          [0, 1].map((i) => (
            <Forma key={`${l}${i}`} estilo={estilo} color="#8c8798" g={cono(0.004, 0.055, 0.2, 10)} p={[l * (a / 2 - 0.03 + i * 0.1), 0.5 - i * 0.05, 0]} r={[0, 0, -l * (0.35 + i * 0.35)]} contorno={0.05} />
          )),
        )}
      </>
    );
  }
  return null;
};

// Parte de abajo que va en la cadera (no se mueve con cada pierna).
export const Falda: React.FC<{estilo: Estilo; color: string}> = ({estilo, color}) => {
  const [a, , f] = MEDIDAS[estilo].torso;
  return (
    <group position={[0, 0.98, 0]} scale={[1, 1, f / a + 0.22]}>
      <Forma estilo={estilo} papel="mezclilla" color={color} g={cono(a * 0.5, a * 0.78, 0.55, estilo === 'robot' ? 10 : 32, true)} contorno={0} doble />
      <Forma estilo={estilo} papel="mezclilla" color={tono(color, 0.1)} g={cono(a * 0.77, a * 0.785, 0.05, estilo === 'robot' ? 10 : 32, true)} p={[0, -0.25, 0]} doble />
    </group>
  );
};

// Una pierna de bloques, dibujada desde la cadera hacia abajo.
export const PiernaVestida: React.FC<{estilo: Estilo; pantalon: Aspecto['pantalon']; color: string; piel: string; lado: -1 | 1}> = ({estilo, pantalon, color, piel, lado}) => {
  const [a, h, f, r] = MEDIDAS[estilo].pierna;
  const tela = pantalon === 'largo' || pantalon === 'cargo' || pantalon === 'rasgado';
  return (
    <>
      <Forma estilo={estilo} papel={tela ? 'mezclilla' : 'piel'} color={tela ? color : piel} g={caja(a, h, f, r)} p={[0, -0.6, 0]} e={tela ? 1 : [0.86, 1, 0.86]} contorno={0.035} />
      {pantalon === 'corto' ? <Bloque estilo={estilo} papel="mezclilla" color={color} t={[a * 1.1, 0.62, f * 1.1]} radio={0.12} p={[0, -0.28, 0]} /> : null}
      {pantalon === 'cargo' ? (
        <>
          <Bloque estilo={estilo} papel="mezclilla" color={tono(color, 0.05)} t={[0.09, 0.3, f * 0.7]} p={[lado * a * 0.52, -0.62, 0]} />
          <Bloque estilo={estilo} color={tono(color, -0.07)} t={[0.11, 0.07, f * 0.74]} p={[lado * a * 0.53, -0.5, 0]} contorno={0} />
        </>
      ) : null}
{pantalon === 'rasgado'
        ? [[-0.55, 0.26, 0.13], [-0.24, 0.18, 0.08], [-0.84, 0.16, 0.07]].map(([y, ancho, alto], i) => (
            <group key={y} position={[lado * (i % 2 ? 0.05 : -0.03), y, f / 2 + 0.002]} rotation={[0, 0, lado * (i % 2 ? -0.12 : 0.12)]}>
              <Bloque estilo={estilo} papel="piel" color={piel} t={[ancho, alto, 0.03]} radio={0.014} contorno={0.03} />
              {[-0.22, 0.22].map((k) => (
                <Bloque key={k} estilo={estilo} color={tono(color, 0.4)} t={[ancho * 1.02, 0.012, 0.012]} radio={0.004} p={[0, k * alto, 0.018]} r={[0, 0, k * 0.4]} contorno={0} />
              ))}
            </group>
          ))
        : null}
    </>
  );
};
