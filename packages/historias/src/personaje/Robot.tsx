import React from 'react';
import type {Aspecto} from '@arx/personaje';
import {mezcla, PANTALLA, texturaPantalla, type DatosCara} from './caraDibujada';
import {placa, Solido, type Vec} from './formas';
import {aro, caja, cono, disco, esfera, Material} from './piezas';

// Todas las piezas propias del estilo robot: placas pintadas sobre un esqueleto oscuro, con luces.

const LADOS = [-1, 1] as const;
const OSCURO = '#2a2635';
const ACERO = '#8f93a8';
const PI = Math.PI;

type G = Parameters<typeof Solido>[0]['g'];
const Pieza: React.FC<{g: G; color: string; p?: Vec; r?: Vec; e?: number | Vec; borde?: number; papel?: 'piel' | 'algodon' | 'luz'}> = ({color, papel = 'algodon', borde = 0.012, ...x}) => (
  <Solido borde={papel === 'luz' ? 0 : borde} {...x}>
    <Material estilo="robot" papel={papel} color={color} />
  </Solido>
);
const Tornillo: React.FC<{p: Vec; r?: Vec}> = ({p, r = [PI / 2, 0, 0]}) => <Pieza g={cono(0.02, 0.02, 0.018, 6)} color={ACERO} papel="piel" p={p} r={r} borde={0} />;
// Junta: dos discos con centro de metal
const Junta: React.FC<{radio: number; ancho: number; p?: Vec; luz?: string}> = ({radio, ancho, p, luz}) => (
  <group position={p} rotation={[0, 0, PI / 2]}>
    <Pieza g={cono(radio, radio, ancho, 24)} color={OSCURO} />
    <Pieza g={cono(radio * 0.62, radio * 0.62, ancho + 0.03, 24)} color={ACERO} papel="piel" borde={0.006} />
    {luz ? LADOS.map((l) => <Pieza key={l} g={aro(radio * 0.8, 0.011)} color={luz} papel="luz" p={[0, l * (ancho / 2 + 0.004), 0]} r={[PI / 2, 0, 0]} />) : null}
  </group>
);

export const CabezaRobot: React.FC<{metal: string; luz: string; d: DatosCara; conCara: boolean; antena: boolean}> = ({metal, luz, d, conCara, antena}) => (
  <>
    <Pieza g={placa(1.0, 0.82, 0.62, 0.13)} color={metal} papel="piel" p={[0, 0, -0.1]} borde={0.016} />
    {/* Marco de la pantalla */}
    <Pieza g={placa(1.02, 0.84, 0.2, 0.15)} color={metal} papel="piel" p={[0, 0, 0.29]} borde={0.016} />
    <Pieza g={placa(0.92, 0.7, 0.08, 0.11)} color={OSCURO} p={[0, 0.0, 0.385]} borde={0.006} />
    {conCara ? (
      <mesh position={[0, 0, 0.429]} scale={[PANTALLA.ancho, PANTALLA.alto, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={texturaPantalla(d)} toneMapped={false} />
      </mesh>
    ) : null}
    {[[-0.44, 0.34], [0.44, 0.34], [-0.44, -0.34], [0.44, -0.34]].map(([x, y]) => (
      <Tornillo key={`${x}${y}`} p={[x, y, 0.392]} />
    ))}
    {/* Barbilla con rejilla */}
    <Pieza g={placa(0.42, 0.1, 0.2, 0.04, 1, 0.75)} color={OSCURO} p={[0, -0.43, 0.24]} />
    {[-0.12, -0.06, 0, 0.06, 0.12].map((x) => (
      <Pieza key={x} g={caja(0.022, 0.05, 0.02, 0.005)} color={ACERO} papel="piel" p={[x, -0.425, 0.343]} borde={0} />
    ))}
    {/* Orejas */}
    {LADOS.map((l) => (
      <group key={l} position={[l * 0.535, 0, -0.08]} rotation={[0, 0, PI / 2]}>
        <Pieza g={cono(0.17, 0.19, 0.09, 24)} color={OSCURO} />
        <Pieza g={cono(0.12, 0.12, 0.13, 24)} color={metal} papel="piel" borde={0.008} />
        <Pieza g={aro(0.145, 0.013)} color={luz} papel="luz" p={[0, -l * 0.05, 0]} r={[PI / 2, 0, 0]} />
      </group>
    ))}
    {antena ? (
      <group position={[0.56, 0.12, -0.1]} rotation={[-0.12, 0, -0.14]}>
        <Pieza g={cono(0.012, 0.03, 0.44, 10)} color={ACERO} papel="piel" p={[0, 0.2, 0]} borde={0.008} />
        <Pieza g={esfera(0.042)} color={luz} papel="luz" p={[0, 0.44, 0]} />
      </group>
    ) : null}
    {/* Nuca con ranuras */}
    <Pieza g={placa(0.6, 0.46, 0.08, 0.08)} color={OSCURO} p={[0, 0, -0.42]} />
    {[-0.1, 0, 0.1].map((y) => (
      <Pieza key={y} g={caja(0.4, 0.03, 0.03, 0.008)} color={luz} papel="luz" p={[0, y, -0.462]} />
    ))}
  </>
);

export const TorsoRobot: React.FC<{color: string; metal: string; luz: string; libre: boolean; frame: number}> = ({color, metal, luz, libre, frame}) => {
  const pulso = 1 + Math.sin(frame / 12) * 0.07;
  return (
    <>
      {/* Cuello de anillos */}
      {[0.5, 0.56, 0.62].map((y, i) => (
        <Pieza key={y} g={cono(0.17, 0.17, 0.045, 24)} color={i % 2 ? ACERO : OSCURO} papel="piel" p={[0, y, 0]} borde={0.008} />
      ))}
      {/* Pecho: más ancho arriba */}
      <Pieza g={placa(1.0, 0.62, 0.52, 0.12, 1, 0.82)} color={color} p={[0, 0.17, -0.02]} borde={0.016} />
      <Pieza g={placa(0.56, 0.1, 0.36, 0.03)} color={mezcla(color, '#ffffff', 0.2)} p={[0, 0.47, 0]} />
      {/* Espalda */}
      <Pieza g={placa(0.56, 0.46, 0.12, 0.08)} color={OSCURO} p={[0, 0.18, -0.29]} />
      {libre ? (
        <>
          {/* Pectorales y núcleo */}
          {LADOS.map((l) => (
            <group key={l}>
              <Pieza g={placa(0.36, 0.34, 0.09, 0.07, 1, 0.78)} color={mezcla(color, '#ffffff', 0.12)} p={[l * 0.25, 0.23, 0.25]} r={[0, l * 0.14, l * 0.06]} />
              <Pieza g={caja(0.17, 0.025, 0.02, 0.006)} color={luz} papel="luz" p={[l * 0.27, 0.34, 0.302]} r={[0, l * 0.14, l * 0.06]} />
              {[0, 1, 2].map((i) => (
                <Pieza key={i} g={caja(0.12, 0.018, 0.02, 0.005)} color={OSCURO} p={[l * 0.27, 0.19 - i * 0.04, 0.3]} r={[0, l * 0.14, l * 0.06]} borde={0} />
              ))}
            </group>
          ))}
          <group position={[0, 0.1, 0.27]}>
            <Pieza g={cono(0.13, 0.15, 0.09, 8)} color={OSCURO} r={[PI / 2, 0, 0]} />
            <Pieza g={aro(0.105, 0.018)} color={ACERO} papel="piel" p={[0, 0, 0.05]} borde={0} />
            <mesh geometry={disco()} position={[0, 0, 0.052]} scale={0.082 * pulso}>
              <Material estilo="robot" papel="luz" color={luz} />
            </mesh>
            <mesh geometry={disco()} position={[0, 0, 0.055]} scale={0.04}>
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
          {/* Cintura de segmentos con pistones */}
          {[-0.19, -0.27, -0.35].map((y, i) => (
            <Pieza key={y} g={placa(0.56 - i * 0.03, 0.07, 0.4, 0.03)} color={i % 2 ? ACERO : OSCURO} papel="piel" p={[0, y, 0]} borde={0.008} />
          ))}
          {LADOS.map((l) => (
            <Pieza key={l} g={cono(0.028, 0.028, 0.3, 12)} color={ACERO} papel="piel" p={[l * 0.34, -0.25, 0.08]} r={[0, 0, l * 0.12]} borde={0.008} />
          ))}
        </>
      ) : (
        <Pieza g={placa(0.86, 0.42, 0.52, 0.06, 1, 0.94)} color={color} p={[0, -0.26, 0.0]} />
      )}
      <Pieza g={placa(0.66, 0.17, 0.46, 0.05, 1, 0.72)} color={metal} papel="piel" p={[0, -0.56, 0]} />
    </>
  );
};

export const HombroRobot: React.FC<{color: string; luz: string; lado: -1 | 1}> = ({color, luz, lado}) => (
  <>
    <Pieza g={esfera(0.16)} color={OSCURO} p={[lado * -0.03, 0, 0]} borde={0.01} />
    <Pieza g={cono(0.085, 0.1, 0.36, 16)} color={OSCURO} p={[0, -0.24, 0]} />
    <Pieza g={placa(0.22, 0.24, 0.27, 0.05)} color={color} p={[lado * 0.02, -0.25, 0]} />
    {/* Hombrera en dos capas */}
    <Pieza g={placa(0.42, 0.24, 0.46, 0.09, 0.72, 1)} color={color} p={[lado * 0.07, 0.07, 0]} r={[0, 0, lado * -0.22]} borde={0.015} />
    <Pieza g={placa(0.34, 0.08, 0.4, 0.03)} color={mezcla(color, '#ffffff', 0.2)} p={[lado * 0.1, 0.2, 0]} r={[0, 0, lado * -0.22]} />
    <Pieza g={caja(0.2, 0.022, 0.02, 0.006)} color={luz} papel="luz" p={[lado * 0.09, 0.03, 0.236]} r={[0, 0, lado * -0.22]} />
  </>
);

export const AntebrazoRobot: React.FC<{color: string; metal: string; luz: string; lado: -1 | 1; cierra?: boolean}> = ({color, metal, luz, lado, cierra}) => (
  <>
    <Junta radio={0.115} ancho={0.23} luz={luz} />
    <Pieza g={placa(0.3, 0.38, 0.32, 0.07, 0.84, 1)} color={color} p={[0, -0.27, 0]} borde={0.015} />
    <Pieza g={placa(0.08, 0.3, 0.2, 0.03)} color={mezcla(color, '#ffffff', 0.18)} p={[lado * 0.165, -0.26, 0]} />
    <Pieza g={caja(0.016, 0.2, 0.03, 0.006)} color={luz} papel="luz" p={[lado * 0.21, -0.26, 0]} />
    <Pieza g={cono(0.09, 0.09, 0.07, 20)} color={ACERO} papel="piel" p={[0, -0.49, 0]} borde={0.008} />
    {/* Mano: tres dedos de dos segmentos y pulgar */}
    <group position={[0, -0.57, 0]} rotation={[0, lado * -1.2, 0]}>
      <Pieza g={placa(0.21, 0.14, 0.12, 0.035)} color={metal} papel="piel" />
      {[-0.07, 0, 0.07].map((x) => (
        <group key={x} position={[x, -0.075, 0]} rotation={[cierra ? -1.1 : -0.2, 0, x]}>
          <Pieza g={placa(0.056, 0.09, 0.066, 0.014)} color={OSCURO} p={[0, -0.03, 0]} borde={0.007} />
          <group position={[0, -0.075, 0]} rotation={[cierra ? -1.0 : -0.35, 0, 0]}>
            <Pieza g={placa(0.05, 0.085, 0.058, 0.014, 1, 0.75)} color={metal} papel="piel" p={[0, -0.03, 0]} borde={0.007} />
          </group>
        </group>
      ))}
      <group position={[lado * 0.115, 0, -0.01]} rotation={[-0.3, 0, lado * 0.6]}>
        <Pieza g={placa(0.056, 0.12, 0.062, 0.014, 1, 0.8)} color={metal} papel="piel" p={[0, -0.05, 0]} borde={0.007} />
      </group>
    </group>
  </>
);

export const PiernaRobot: React.FC<{pantalon: Aspecto['pantalon']; color: string; metal: string; luz: string; lado: -1 | 1}> = ({pantalon, color, metal, luz, lado}) => {
  const muslo = pantalon === 'falda' ? metal : color;
  const espinilla = pantalon === 'falda' || pantalon === 'corto' ? metal : color;
  return (
    <>
      <Pieza g={esfera(0.14)} color={OSCURO} p={[0, 0.0, 0]} borde={0.01} />
      <Pieza g={placa(0.34, 0.46, 0.36, 0.07, 1, 0.84)} color={muslo} papel={muslo === metal ? 'piel' : 'algodon'} p={[0, -0.27, 0]} borde={0.015} />
      <Junta radio={0.13} ancho={0.27} p={[0, -0.57, 0]} luz={luz} />
      <Pieza g={placa(0.2, 0.18, 0.08, 0.05)} color={mezcla(espinilla, '#ffffff', 0.18)} p={[0, -0.56, 0.15]} />
      {/* Pantorrilla que se abre hacia abajo */}
      <Pieza g={placa(0.4, 0.42, 0.42, 0.08, 0.76, 1)} color={espinilla} papel={espinilla === metal ? 'piel' : 'algodon'} p={[0, -0.84, -0.01]} borde={0.015} />
      <Pieza g={caja(0.04, 0.24, 0.02, 0.008)} color={luz} papel="luz" p={[0, -0.86, 0.206]} />
      {pantalon === 'cargo' ? <Pieza g={placa(0.1, 0.28, 0.26, 0.04)} color={mezcla(color, '#ffffff', 0.12)} p={[lado * 0.21, -0.3, 0]} /> : null}
      {pantalon === 'rasgado'
        ? [[0.09, -0.2, 0.5], [-0.07, -0.33, -0.4], [0.1, -0.78, 0.6]].map(([x, y, r]) => (
            <Pieza key={y} g={caja(0.17, 0.028, 0.02, 0.006)} color={ACERO} papel="piel" p={[x * lado, y, y < -0.7 ? 0.2 : 0.178]} r={[0, 0, r]} borde={0.012} />
          ))
        : null}
    </>
  );
};

export const PieRobot: React.FC<{metal: string}> = ({metal}) => (
  <>
    <Pieza g={cono(0.1, 0.1, 0.1, 20)} color={OSCURO} p={[0, 0.06, 0]} />
    <Pieza g={placa(0.4, 0.13, 0.3, 0.04, 0.86, 1)} color={metal} papel="piel" p={[0, -0.02, -0.05]} />
    <Pieza g={placa(0.4, 0.12, 0.26, 0.05, 0.8, 1)} color={metal} papel="piel" p={[0, -0.03, 0.24]} />
    <Pieza g={placa(0.44, 0.05, 0.66, 0.02)} color={OSCURO} p={[0, -0.1, 0.07]} />
  </>
);
