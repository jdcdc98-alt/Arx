import React from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Personaje} from '../esquema';
import {ASPECTO_CLASICO} from '@arx/personaje';
import {AccesorioCabeza, AccesorioCara, AccesorioCuello, AccesorioEspalda} from '../personaje/Accesorios';
import {Cabello} from '../personaje/Cabello';
import {AntebrazoAnime, CabezaAnime, HombroAnime, PiernaAnime, TorsoAnime, ZapatoAnime} from '../personaje/Anime';
import type {DatosCara} from '../personaje/caraDibujada';
import {caja, Material, MEDIDAS} from '../personaje/piezas';
import {DetallesPrenda, Falda, mangaLarga, PiernaVestida} from '../personaje/Prendas';
import {AntebrazoRobot, CabezaRobot, HombroRobot, PieRobot, PiernaRobot, TorsoRobot} from '../personaje/Robot';
import {RostroBloques} from '../personaje/Rostro';
import {tono, usePlanoRedondo, useTexturaImagen} from '../tresd/utiles3d';
import {Malla} from './base';

// Personaje 3D mejorado: piel suave, ropa con tela, contorno, y más movimiento
// (respira, mueve los hombros, voltea la cabeza, camina con peso y hace gestos al hablar).

export type PropsPersonajePro = {
  personaje: Personaje;
  x: number;
  z?: number;
  y?: number;
  giro?: number; // hacia dónde mira el cuerpo (radianes)
  mirar?: number; // giro extra de la cabeza (radianes)
  hablando?: boolean;
  caminando?: boolean;
  corriendo?: boolean;
  temblando?: boolean;
  asustado?: boolean; // brazos arriba
  saltando?: number; // 0 a 1
  saludando?: boolean;
  linterna?: boolean;
  semilla?: number;
};

export const PersonajePro: React.FC<PropsPersonajePro> = ({
  personaje,
  x,
  z = 0,
  y = 0,
  giro = 0,
  mirar = 0,
  hablando = false,
  caminando = false,
  corriendo = false,
  temblando = false,
  asustado = false,
  saltando = 0,
  saludando = false,
  linterna = false,
  semilla = 0,
}) => {
  const frame = useCurrentFrame() + semilla * 37;

  const aspecto = personaje.aspecto ?? ASPECTO_CLASICO;
  const {estilo} = aspecto;
  const m = MEDIDAS[estilo];
  const placaCara = usePlanoRedondo(0.72, 0.72, 0.22);
  const texturaImg = useTexturaImagen(personaje.imagen);

  const ritmo = corriendo ? 2.6 : 4;
  const amplitud = corriendo ? 0.85 : 0.55;
  const movi = caminando || corriendo;
  const ciclo = frame / ritmo;
  const paso = movi ? Math.sin(ciclo) * amplitud : 0;
  // Caminar con peso: el cuerpo baja en cada paso, se balancea de lado y se inclina adelante
  const rebote = movi ? Math.abs(Math.cos(ciclo)) * (corriendo ? 0.16 : 0.1) : 0;
  const balanceo = movi ? Math.sin(ciclo) * 0.06 : Math.sin(frame / 45) * 0.025; // de lado
  const inclinacion = corriendo ? 0.22 : movi ? 0.06 : 0;
  const respira = Math.sin(frame / 16);
  const temblor = temblando ? Math.sin(frame * 2.3) * 0.05 : 0;
  const salto = Math.sin(Math.min(1, Math.max(0, saltando)) * Math.PI) * 1.1;
  const parpadeo = frame % 95 < 4 ? 0.12 : 1;
  const habla = hablando ? Math.abs(Math.sin(frame / 2.2)) : 0;
  const bocaAbierta = hablando ? 0.8 + habla * 1.8 : temblando || asustado ? 1.5 : 0.7;
  // Cabeza: voltea, asiente al hablar y mira un poco alrededor
  const cabezaY = mirar + (movi ? -paso * 0.1 : Math.sin(frame / 60) * 0.08);
  const cabezaX = hablando ? Math.sin(frame / 5) * 0.06 : asustado ? -0.12 : Math.sin(frame / 50) * 0.03;
  const hombros = respira * 0.015;

  const gesto = hablando ? Math.sin(frame / 7) : 0;
  const brazoIzq = asustado
    ? -2.6 + Math.sin(frame * 1.8) * 0.12
    : movi
      ? -paso * 1.1
      : temblando
        ? Math.sin(frame * 2) * 0.15
        : respira * 0.05 - gesto * 0.25;
  const brazoDer = asustado
    ? -2.6 - Math.sin(frame * 1.8) * 0.12
    : saludando
      ? -2.6 + Math.sin(frame / 3) * 0.35
      : linterna
        ? -1.35 + Math.sin(frame / 20) * 0.05
        : movi
          ? paso * 1.1
          : temblando
            ? -Math.sin(frame * 2) * 0.15
            : -respira * 0.05 - 0.35 * Math.max(0, gesto);
  const codoIzq = movi ? -0.35 - Math.max(0, paso) * 0.4 : hablando ? -0.5 : -0.12;
  const codoDer = linterna ? -0.2 : movi ? -0.35 - Math.max(0, -paso) * 0.4 : hablando ? -0.7 * Math.max(0, gesto) - 0.15 : -0.12;

  const usaImagen = personaje.imagen.trim() !== '';
  const completo = usaImagen && personaje.modoImagen === 'completo';
  const cara = usaImagen && personaje.modoImagen === 'cara';
  // En anime y robot los colores son planos: aclarar u oscurecer con "tono" volvería negros los oscuros.
  const clasico = estilo === 'bloques';
  const camisaOscura = clasico ? tono(personaje.colorCamisa, -0.08) : `#${new THREE.Color(personaje.colorCamisa).multiplyScalar(0.78).getHexString()}`;

  if (completo) {
    const img = texturaImg?.image as {width?: number; height?: number} | undefined;
    const proporcion = img?.width && img?.height ? img.width / img.height : 0.5;
    const alto = 3.4;
    return (
      <group position={[x + temblor, y + salto + rebote, z]} rotation={[0, giro * 0.3, paso * 0.08 + balanceo]}>
        {texturaImg ? (
          <mesh position={[0, alto / 2, 0]} castShadow scale={[1, 1 + respira * 0.01, 1]}>
            <planeGeometry args={[alto * proporcion, alto]} />
            <meshStandardMaterial map={texturaImg} transparent alphaTest={0.1} side={THREE.DoubleSide} roughness={0.7} />
          </mesh>
        ) : null}
      </group>
    );
  }

  const larga = mangaLarga(aspecto.prenda);
  const luz = aspecto.colorDetalle;
  const metal = personaje.colorPiel;
  const datosCara: DatosCara = {
    ojos: aspecto.ojos,
    cara: aspecto.cara,
    colorOjos: aspecto.colorOjos,
    colorPelo: personaje.colorPelo,
    colorDetalle: aspecto.colorDetalle,
    cerrados: parpadeo < 1,
    boca: temblando || asustado ? (hablando || asustado ? 2 : 'miedo') : hablando ? (Math.min(3, Math.round(habla * 3)) as 0 | 1 | 2 | 3) : 0,
    asustado,
  };

  // Funciones y no componentes: así React no los vuelve a montar en cada fotograma.
  const brazo = (lado: -1 | 1, giroHombro: number, codo: number) => (
    <group position={[lado * m.hombro, (estilo === 'anime' ? 2.02 : 2.1) + hombros, 0]} rotation={[giroHombro, 0, lado * (clasico ? -0.07 : 0.07)]}>
      {estilo === 'anime' ? (
        <HombroAnime color={camisaOscura} piel={personaje.colorPiel} larga={larga} />
      ) : estilo === 'robot' ? (
        <HombroRobot color={personaje.colorCamisa} luz={luz} lado={lado} />
      ) : (
        <Malla geometria={caja(...m.manga)} posicion={[0, -0.22, 0]} contorno={0.04}>
          <Material estilo={estilo} papel="algodon" color={camisaOscura} />
        </Malla>
      )}
      <group position={[0, -0.46, 0]} rotation={[codo, 0, 0]}>
        {estilo === 'anime' ? (
          <AntebrazoAnime color={camisaOscura} piel={personaje.colorPiel} larga={larga} lado={lado} cierra={linterna && lado === 1} />
        ) : estilo === 'robot' ? (
          <AntebrazoRobot color={larga ? personaje.colorCamisa : metal} metal={metal} luz={luz} lado={lado} cierra={linterna && lado === 1} />
        ) : (
          <>
            <Malla geometria={caja(...m.antebrazo)} posicion={[0, -0.26, 0]} escala={larga ? [1.1, 1, 1.1] : undefined} contorno={0.04}>
              {larga ? <Material estilo={estilo} papel="algodon" color={camisaOscura} /> : <Material estilo={estilo} papel="piel" color={personaje.colorPiel} />}
            </Malla>
            <mesh position={[0, -0.58, 0]} castShadow>
              <sphereGeometry args={[m.mano, 20, 20]} />
              <Material estilo={estilo} papel="piel" color={personaje.colorPiel} />
            </mesh>
          </>
        )}
        {linterna && lado === 1 ? (
          <group position={[0, -0.72, 0.05]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.35, 16]} />
              <meshStandardMaterial color="#2a2a35" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.04, 16]} />
              <meshStandardMaterial color="#fff6c2" emissive="#fff6c2" emissiveIntensity={3} />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );

  const pierna = (lado: -1 | 1, giroCadera: number) => (
    <group position={[lado * m.cadera, 1.2, 0]} rotation={[giroCadera, 0, 0]}>
      {estilo === 'anime' ? (
        <>
          <PiernaAnime pantalon={aspecto.pantalon} color={personaje.colorPantalon} piel={personaje.colorPiel} lado={lado} />
          <group rotation={[-giroCadera * 0.6, 0, 0]} position={[0, -1.1, 0]}>
            <ZapatoAnime detalle={luz} />
          </group>
        </>
      ) : estilo === 'robot' ? (
        <>
          <PiernaRobot pantalon={aspecto.pantalon} color={personaje.colorPantalon} metal={metal} luz={luz} lado={lado} />
          <group rotation={[-giroCadera * 0.6, 0, 0]} position={[0, -1.08, 0]}>
            <PieRobot metal={metal} />
          </group>
        </>
      ) : (
        <>
          <PiernaVestida estilo={estilo} pantalon={aspecto.pantalon} color={lado < 0 ? personaje.colorPantalon : tono(personaje.colorPantalon, -0.03)} piel={personaje.colorPiel} lado={lado} />
          <group rotation={[-giroCadera * 0.6, 0, 0]} position={[0, -1.12, 0]}>
            <Malla geometria={caja(0.44, 0.2, 0.6, 0.09)} posicion={[0, 0, 0.07]} contorno={0.04}>
              <meshPhysicalMaterial color="#1a1324" roughness={0.45} clearcoat={0.6} clearcoatRoughness={0.3} />
            </Malla>
            <mesh geometry={caja(0.46, 0.06, 0.62, 0.03)} position={[0, -0.11, 0.07]}>
              <meshStandardMaterial color="#efeaf5" roughness={0.6} />
            </mesh>
          </group>
        </>
      )}
    </group>
  );

  const anchoCuerpo = m.torso[0] / 0.92;
  const fondoCuerpo = m.torso[2] / 0.56;
  const tapado = aspecto.cabeza === 'gorro';

  return (
    <group position={[x + temblor, y + salto + rebote, z]} rotation={[0, giro, 0]}>
      <group rotation={[inclinacion, 0, balanceo]}>
        {pierna(-1, paso)}
        {pierna(1, -paso)}
        {aspecto.pantalon === 'falda' ? <Falda estilo={estilo} color={personaje.colorPantalon} /> : null}
        {/* Cuerpo: respira (se ensancha un poquito) */}
        {estilo === 'bloques' ? (
        <Malla
          geometria={caja(...m.torso)}
          posicion={[0, 1.7 + hombros, 0]}
          escala={[1 + respira * 0.012, 1 + respira * 0.018, 1 + respira * 0.02]}
          contorno={0.03}
        >
          <Material estilo={estilo} papel="algodon" color={personaje.colorCamisa} />
        </Malla>
        ) : (
          <group position={[0, 1.7 + hombros, 0]} scale={[1 + respira * 0.008, 1 + respira * 0.012, 1 + respira * 0.014]}>
            {estilo === 'anime' ? (
              <TorsoAnime color={personaje.colorCamisa} piel={personaje.colorPiel} />
            ) : (
              <TorsoRobot color={personaje.colorCamisa} metal={metal} luz={luz} libre={aspecto.prenda === 'camiseta'} frame={frame} />
            )}
          </group>
        )}
        <group position={[0, 1.7 + hombros, 0]}>
          <DetallesPrenda estilo={estilo} prenda={aspecto.prenda} color={personaje.colorCamisa} detalle={aspecto.colorDetalle} />
          <AccesorioCuello estilo={estilo} tipo={aspecto.cuello} detalle={aspecto.colorDetalle} />
          <AccesorioEspalda estilo={estilo} tipo={aspecto.espalda} detalle={aspecto.colorDetalle} frame={frame} movi={movi} />
        </group>
        {clasico ? (
        <mesh geometry={caja(0.6, 0.12, 0.42, 0.05)} position={[0, 2.2 + hombros, 0]} scale={[anchoCuerpo, 1, fondoCuerpo]}>
          <meshPhysicalMaterial color={tono(personaje.colorCamisa, 0.12)} roughness={0.8} sheen={0.5} />
        </mesh>
        ) : null}
        {estilo === 'robot' ? null : (
          <>
        <mesh geometry={caja(0.95, 0.12, 0.6, 0.05)} position={[0, 1.24, 0]} scale={[anchoCuerpo, 1, fondoCuerpo]}>
          <meshPhysicalMaterial color="#1c1428" roughness={0.35} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 1.24, 0.305 * fondoCuerpo]}>
          <boxGeometry args={[0.16, 0.1, 0.02]} />
          <meshStandardMaterial color="#c9a24a" metalness={0.9} roughness={0.25} />
        </mesh>
          </>
        )}
        {brazo(-1, brazoIzq, codoIzq)}
        {brazo(1, brazoDer, codoDer)}
        {/* Cabeza */}
        <group position={[0, 2.72 + hombros * 1.4, 0]} rotation={[cabezaX, cabezaY, temblando ? temblor * 0.6 : balanceo * -0.5]}>
          {estilo === 'anime' ? (
            <CabezaAnime piel={personaje.colorPiel} d={datosCara} conCara={!cara} />
          ) : estilo === 'robot' ? (
            <CabezaRobot metal={metal} luz={luz} d={datosCara} conCara={!cara} antena={aspecto.cabeza === 'ninguno'} />
          ) : (
            <Malla geometria={caja(...m.cabeza)} contorno={0.03}>
              <Material estilo={estilo} papel="piel" color={personaje.colorPiel} />
            </Malla>
          )}
          {cara ? (
            texturaImg ? (
              <mesh geometry={placaCara} position={[0, 0, 0.452]} scale={hablando ? 1 + habla * 0.03 : 1}>
                <meshPhysicalMaterial map={texturaImg} roughness={0.55} clearcoat={0.2} />
              </mesh>
            ) : null
          ) : (
            <>
              <Cabello estilo={estilo} pelo={aspecto.pelo} color={personaje.colorPelo} detalle={aspecto.colorDetalle} tapado={tapado} />
              {clasico ? (
                <RostroBloques
                  ojos={aspecto.ojos}
                  colorOjos={aspecto.colorOjos}
                  colorPelo={personaje.colorPelo}
                  colorPiel={personaje.colorPiel}
                  g={{parpadeo, habla, bocaAbierta, hablando, miedo: temblando || asustado, asustado}}
                />
              ) : null}
            </>
          )}
          <AccesorioCabeza estilo={estilo} tipo={aspecto.cabeza} detalle={aspecto.colorDetalle} frame={frame} />
          <AccesorioCara estilo={estilo} tipo={aspecto.cara} detalle={aspecto.colorDetalle} />
        </group>
      </group>
    </group>
  );
};
