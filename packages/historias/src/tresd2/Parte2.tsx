import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Onomatopeya} from '../componentes/Escena';
import {FUENTE_TITULO} from '../fuentes';
import {Gato3D} from '../tresd/Gato3D';
import {entre, enMano, Halo, porTomas, sacudir, type Camara} from './base';
import {AticoPro, PatioPro, SalaPro, SotanoPro} from './EscenariosPro';
import {EscenaPro} from './EscenaPro';
import {HudPoder, proyectar, RayoYDragon} from './Efectos';
import {rellenar2, type PropsCompletas} from './esquemaCompleto';
import {Monstruo} from './Monstruo';
import {AereaPro, Pastilla, Titulo} from './Parte1';
import {PersonajePro} from './PersonajePro';

type P = {p: PropsCompletas};
type Vec = [number, number, number];

const linea = (p: PropsCompletas, quien: 'protagonista' | 'amigo', texto: string, inicio: number, fin: number): Linea => ({
  quien: p[quien].nombre,
  color: p[quien].colorCamisa,
  texto: rellenar2(texto, p),
  inicio,
  fin,
  hablante: quien,
});

const lineaMonstruo = (p: PropsCompletas, texto: string, inicio: number, fin: number): Linea => ({
  quien: p.monstruo.nombre,
  color: p.monstruo.colorDetalles,
  texto: rellenar2(texto, p),
  inicio,
  fin,
  hablante: 'gato',
});

// ---------- TÍTULO DE LA PARTE 2 (la cámara vuelve a entrar a la casa) ----------
export const TituloParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entrada = spring({frame: frame - 5, fps, config: {damping: 10}});
  return (
    <AereaPro
      p={p}
      direccion="acercar"
      textoArriba={
        <AbsoluteFill style={{alignItems: 'center', top: 300}}>
          <Titulo texto={rellenar2(p.parte2.titulo, p)} neon={p.monstruo.colorAura} escala={entrada} tam={140} />
          <Pastilla texto={rellenar2(p.titulo, p)} color={p.colorNeon} opacidad={interpolate(frame, [20, 35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </AbsoluteFill>
      }
    />
  );
};

// ---------- SALA: pasos arriba ----------
export const SalaParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const lineas = [linea(p, 'amigo', p.parte2.pasos, 32, 110), linea(p, 'protagonista', p.parte2.noSubir, 115, 205)];
  const camara = porTomas([
    {desde: 0, hasta: 32, cam: (t, f) => sacudir({posicion: [0.2, 1.3, 4.2], mira: [0.3, 5.6, -0.4]}, f, frame % 15 < 4 ? 0.04 : 0)},
    {desde: 32, hasta: 110, cam: (t, f) => enMano({posicion: entre([1.7, 3.0, 4.2], [1.5, 2.95, 3.6], t), mira: [0.8, 2.8, 0.6]}, f)},
    {desde: 110, hasta: 210, cam: (t, f) => enMano({posicion: entre([-0.6, 3.0, 4.4], [-0.9, 2.9, 3.2], t), mira: [-1.2, 2.8, 0.6]}, f, 1.2)},
  ]);
  return (
    <EscenaPro
      fondo="#140a22"
      niebla={[16, 34]}
      camara={camara}
      encima={
        <>
          <Onomatopeya texto="TUM... TUM..." inicio={2} fin={32} x={540} y={760} color={p.monstruo.colorDetalles} fuente={FUENTE_TITULO} tamano={110} giro={-4} />
          <Dialogos lineas={lineas} />
        </>
      }
    >
      <SalaPro neon={p.colorNeon} encendido={frame % 15 < 3 ? 0.4 : 1} />
      <Gato3D x={1.9} y={1.2} z={-0.6} giro={-0.5} />
      <PersonajePro personaje={p.protagonista} x={-1.2} z={0.6} giro={0.35} mirar={0.2} temblando={frame > 110} hablando={estaHablando(lineas, 'protagonista', frame)} />
      <PersonajePro personaje={p.amigo} x={0.8} z={0.6} giro={-0.3} mirar={-0.2} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </EscenaPro>
  );
};

// ---------- ÁTICO: rasguños gigantes ----------
export const AticoParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const lineas = [linea(p, 'protagonista', p.parte2.rasgunos, 42, 120), linea(p, 'amigo', p.parte2.grande, 126, 205)];
  const brillo = interpolate(frame, [30, 60], [0.2, 1.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const camara = porTomas([
    {desde: 0, hasta: 42, cam: (t, f) => enMano({posicion: entre([-2.4, 3.3, 4.8], [-2.0, 3.1, 4.2], t), mira: [0.4, 1.8, -1]}, f, 0.6)},
    {desde: 42, hasta: 120, cam: (t, f) => enMano({posicion: entre([0.2, 2.8, 3.6], [0.6, 2.5, 2.8], t), mira: [1.9, 2.2, -0.3]}, f)},
    {desde: 120, hasta: 210, cam: (t, f) => enMano({posicion: entre([-1.0, 2.9, 5.6], [-1.0, 2.8, 5.0], t), mira: [-1.1, 2.5, 1.2]}, f, 1.1)},
  ]);
  return (
    <EscenaPro fondo="#0d0618" niebla={[10, 26]} camara={camara} encima={<Dialogos lineas={lineas} />}>
      <AticoPro detalles={p.monstruo.colorDetalles} brilloRasgunos={brillo} />
      <PersonajePro personaje={p.protagonista} x={-0.6} z={1.0} giro={0.9} mirar={0.2} temblando={frame > 60} hablando={estaHablando(lineas, 'protagonista', frame)} />
      <PersonajePro personaje={p.amigo} x={-1.7} z={1.6} giro={0.7} mirar={0.2} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </EscenaPro>
  );
};

// ---------- SÓTANO: el cristal del poder ----------
export const SotanoParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const conPoder = p.poder.desbloqueado;
  const lineas = [linea(p, 'amigo', p.parte2.cristal, 32, 108), linea(p, 'protagonista', p.parte2.tocar, 160, 250)];
  const tCamina = interpolate(frame, [108, 150], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const kai: Vec = entre([-2.2, 0, 1.6], [-0.15, 0, -0.85], tCamina);
  const absorbido = conPoder ? interpolate(frame, [150, 175], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const brilloCristal = interpolate(frame, [30, 150], [0.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (1 - absorbido);
  const destello = conPoder ? interpolate(frame, [150, 153, 165], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const aviso = spring({frame: frame - 172, fps, config: {damping: 10}});
  const orbita = (t: number): Vec => {
    const a = 0.3 + t * 0.7;
    return [0.6 + Math.sin(a) * 3.6, 2.3, -1.4 + Math.cos(a) * 3.6];
  };
  const camara = porTomas([
    {desde: 0, hasta: 32, cam: (t, f) => enMano({posicion: entre([-2.2, 4.3, 3.6], [-1.6, 2.8, 3.2], t), mira: [0.6, 1.5, -1.4]}, f)},
    {desde: 32, hasta: 108, cam: (t, f) => enMano({posicion: orbita(t), mira: [0.6, 1.75, -1.4]}, f, 0.6)},
    {desde: 108, hasta: 150, cam: (t, f) => enMano({posicion: [-0.4, 2.7, 3.9], mira: [kai[0], 2.2, kai[2]]}, f)},
    {desde: 150, hasta: 270, cam: (t, f) => enMano({posicion: entre([1.9, 1.5, 3.2], [2.3, 1.8, 3.9], t), mira: [-0.3, 2.3, -0.85]}, f, 0.8)},
  ]);
  return (
    <EscenaPro
      fondo="#08040e"
      niebla={[9, 24]}
      camara={camara}
      encima={
        <>
          <Dialogos lineas={lineas} />
          {conPoder && frame >= 172 ? (
            <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 300}}>
              <div style={{transform: `scale(${aviso})`, textAlign: 'center'}}>
                <Pastilla texto="PODER DESBLOQUEADO" color={p.poder.color} opacidad={1} />
                <Titulo texto={p.poder.nombre} neon={p.poder.color} tam={92} />
              </div>
            </AbsoluteFill>
          ) : null}
          <AbsoluteFill style={{background: p.poder.color, opacity: destello * 0.8, mixBlendMode: 'screen'}} />
        </>
      }
    >
      <SotanoPro colorPoder={p.poder.color} brilloCristal={brilloCristal} cristalVisible={absorbido < 0.95} />
      <PersonajePro
        personaje={p.protagonista}
        x={kai[0]}
        z={kai[2]}
        giro={frame < 108 ? 0.5 : 2.2}
        caminando={frame >= 108 && frame < 150}
        saludando={frame >= 140 && frame < 160}
        hablando={estaHablando(lineas, 'protagonista', frame)}
      />
      {absorbido > 0 ? (
        <>
          <Halo posicion={[kai[0], 2.0, kai[2]]} color={p.poder.color} tam={3 + absorbido * 2} fuerza={0.5 * absorbido} />
          <pointLight position={[kai[0] + 0.6, 1.2, kai[2] + 1.2]} intensity={7 * absorbido} distance={4} color={p.poder.color} />
        </>
      ) : null}
      <PersonajePro personaje={p.amigo} x={-2.4} z={-0.4} giro={0.9} mirar={0.3} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </EscenaPro>
  );
};

// ---------- PATIO TRASERO: el monstruo ----------
const monstruoEn: Vec = [0, 0, -9];
export const PatioParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const m = p.monstruo;
  const lineas = [
    linea(p, 'protagonista', p.parte2.loVes, 150, 228),
    linea(p, 'amigo', p.parte2.respuesta, 234, 300),
    lineaMonstruo(p, p.parte2.monstruoHabla, 305, 372),
  ];
  const tSale = interpolate(frame, [0, 60], [0, 1], {extrapolateRight: 'clamp'});
  const kaiZ = 5.3 + (2.6 - 5.3) * tSale;
  const aparicion = interpolate(frame, [120, 230], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const alas = interpolate(frame, [200, 260], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rugido = interpolate(frame, [360, 370, 390], [0, 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ojos = interpolate(frame, [100, 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const camara = porTomas([
    {desde: 0, hasta: 60, cam: (t, f) => enMano({posicion: [1.6, 2.3, -1.2], mira: [0, 2.2, 5.5]}, f)},
    {desde: 60, hasta: 110, cam: (t, f) => enMano({posicion: [1.3, 1.1, 3.7], mira: [0.6, 0.9, -3]}, f)},
    {desde: 110, hasta: 150, cam: (t, f) => enMano({posicion: entre([0, 2.0, 4.0], [0, 2.1, 3.2], t), mira: [0, 3.0, -9]}, f, 0.7)},
    {desde: 150, hasta: 230, cam: (t, f) => enMano({posicion: entre([2.9, 1.4, 5.6], [2.6, 1.2, 5.3], t), mira: [-0.4, 4.6, -9]}, f, 0.8)},
    {desde: 230, hasta: 300, cam: (t, f) => enMano({posicion: entre([1.1, 2.9, -1.4], [1.1, 2.85, -1.0], t), mira: [1.1, 2.6, 2.8]}, f, 1.3)},
    {
      desde: 300,
      hasta: 390,
      cam: (t, f) => {
        const c: Camara = {posicion: entre([0.9, 2.4, 0.6], [0.5, 2.9, -0.8], t), mira: [0, 7.0, -9]};
        return f > 362 ? sacudir(c, f, 0.12) : enMano(c, f);
      },
    },
  ]);
  return (
    <EscenaPro
      fondo="#07040f"
      niebla={[14, 40]}
      entorno={0.12}
      camara={camara}
      encima={
        <>
          <Onomatopeya texto="FSSST" inicio={64} fin={106} x={720} y={1200} color="#39ff88" fuente={FUENTE_TITULO} tamano={110} giro={6} />
          <Onomatopeya texto="GRRAAAH" inicio={362} fin={390} x={540} y={1450} color={m.colorDetalles} fuente={FUENTE_TITULO} tamano={170} />
          <Dialogos lineas={lineas} />
        </>
      }
    >
      <PatioPro neon={p.colorNeon} aura={m.colorAura} puertaLuz={1} />
      <Monstruo posicion={monstruoEn} escala={1.15} colorCuerpo={m.colorCuerpo} colorDetalles={m.colorDetalles} colorAura={m.colorAura} aparicion={Math.max(aparicion, 0.001)} alas={alas} rugido={rugido} ojos={ojos} aura={0.4 + aparicion * 0.8} />
      {/* Ojos rojos que se ven en lo oscuro antes de que salga */}
      {aparicion < 0.3 ? (
        <>
          <Halo posicion={[-0.25, 2.4, -8.4]} color={m.colorDetalles} tam={1.1} fuerza={ojos} />
          <Halo posicion={[0.25, 2.4, -8.4]} color={m.colorDetalles} tam={1.1} fuerza={ojos} />
        </>
      ) : null}
      <Gato3D x={0.8} z={kaiZ - 1.0} giro={Math.PI} brilloOjos={1.5} />
      <PersonajePro personaje={p.protagonista} x={-1.2} z={kaiZ} giro={Math.PI} caminando={frame < 60} temblando={frame > 150} asustado={frame > 362} hablando={estaHablando(lineas, 'protagonista', frame)} mirar={frame > 150 && frame < 230 ? 0.25 : 0} />
      <PersonajePro personaje={p.amigo} x={1.2} z={kaiZ + 0.2} giro={Math.PI} caminando={frame < 60} temblando={frame > 150} asustado={frame > 362} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </EscenaPro>
  );
};

// ---------- FINAL ESPECIAL: Sobrecarga Final (solo si el poder está desbloqueado) ----------
const Chispas: React.FC<{centro: Vec; color: string; t: number; hacia?: boolean}> = ({centro, color, t, hacia = true}) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const n = 160;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = random(`ca${i}`) * Math.PI * 2;
    const b = (random(`cb${i}`) - 0.5) * Math.PI;
    const r0 = 1 + random(`cr${i}`) * 4;
    const fase = (t + random(`cf${i}`)) % 1;
    const r = hacia ? r0 * (1 - fase) : r0 * fase * 2;
    pos[i * 3] = centro[0] + Math.cos(a) * Math.cos(b) * r;
    pos[i * 3 + 1] = centro[1] + Math.sin(b) * r;
    pos[i * 3 + 2] = centro[2] + Math.sin(a) * Math.cos(b) * r;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial color={color} size={0.09} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
};

export const EspecialParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const m = p.monstruo;
  const amarillo = p.poder.color;
  const kai: Vec = [-0.4, 0, 1.6];
  const lineas = [linea(p, 'protagonista', p.parte2.victoria, 235, 322)];
  const carga = interpolate(frame, [0, 100], [0, 1], {extrapolateRight: 'clamp'});
  const oscuro = frame < 100 ? 1 - carga * 0.75 : frame < 140 ? 0.25 : interpolate(frame, [140, 200], [0.25, 1], {extrapolateRight: 'clamp'});
  const negativo = frame >= 100 && frame < 140;
  const golpe = interpolate(frame, [140, 175], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const desaparece = interpolate(frame, [200, 290], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const destello = interpolate(frame, [140, 143, 156], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const camLiberacion: Camara = {posicion: [kai[0] + 1.0, 1.5, 5.4], mira: [-0.3, 4.4, -9]};
  const camara = porTomas([
    {
      desde: 0,
      hasta: 100,
      cam: (t, f) => {
        const a = 2.3 - t * 1.0;
        return sacudir({posicion: [kai[0] + Math.sin(a) * 6.2, 2.4, kai[2] + Math.cos(a) * 6.2], mira: [kai[0], 2.4, kai[2]]}, f, t * 0.03);
      },
    },
    {desde: 100, hasta: 140, cam: () => camLiberacion},
    {desde: 140, hasta: 200, cam: (t, f) => sacudir({posicion: entre([0.9, 2.4, 0.4], [0.6, 2.8, 1.4], t), mira: [0, 6.6, -9]}, f, 0.14 * (1 - t))},
    {desde: 200, hasta: 330, cam: (t, f) => enMano({posicion: entre([0.5, 2.9, -2.6], [0.5, 2.9, -1.9], t), mira: [0.3, 2.5, 2.0]}, f)},
  ]);
  const mano: Vec = [kai[0] + 0.2, 2.6, kai[2] - 0.6];
  const pecho: Vec = [monstruoEn[0], monstruoEn[1] + 4.6 * 1.15, monstruoEn[2] + 0.5];
  const desde2D = proyectar(camLiberacion, mano, width, height);
  const hasta2D = proyectar(camLiberacion, pecho, width, height);

  return (
    <EscenaPro
      fondo="#07040f"
      niebla={[14, 40]}
      entorno={0.12 * oscuro}
      camara={camara}
      filtro={negativo ? 'invert(1) grayscale(1) contrast(1.3)' : undefined}
      encima={
        <>
          <HudPoder frame={frame} inicio={0} fin={100} nombre={p.poder.nombre} color={amarillo} />
          <RayoYDragon frame={frame} inicio={100} fin={140} desde={desde2D} hasta={hasta2D} color={amarillo} />
          <Onomatopeya texto="¡BOOM!" inicio={142} fin={185} x={540} y={900} color={amarillo} fuente={FUENTE_TITULO} tamano={200} />
          <Dialogos lineas={lineas} />
          <AbsoluteFill style={{background: '#ffffff', opacity: destello}} />
        </>
      }
    >
      <group>
        <PatioLuces oscuro={oscuro} neon={p.colorNeon} aura={m.colorAura} />
      </group>
      <Monstruo
        posicion={monstruoEn}
        escala={1.15}
        colorCuerpo={m.colorCuerpo}
        colorDetalles={m.colorDetalles}
        colorAura={m.colorAura}
        aparicion={frame < 200 ? 1 : desaparece}
        alas={1}
        rugido={frame < 140 ? 0.4 : 0}
        golpe={golpe}
        aura={(frame < 140 ? 1.2 : 1.6 * (1 - golpe * 0.6)) * (frame < 200 ? 1 : desaparece)}
      />
      {frame >= 140 && frame < 230 ? <Chispas centro={pecho} color={m.colorDetalles} t={(frame - 140) / 40} hacia={false} /> : null}
      {frame < 100 ? <Chispas centro={[kai[0], 2.2, kai[2]]} color={amarillo} t={frame / 30} /> : null}
      <Halo posicion={[kai[0], 2.2, kai[2]]} color={amarillo} tam={2 + carga * 5} fuerza={frame < 140 ? 0.3 + carga * 0.6 : 0.3} />
      <pointLight position={[kai[0], 2.6, kai[2] - 1]} intensity={frame < 140 ? carga * 40 : 8} distance={8} color={amarillo} />
      <PersonajePro personaje={p.protagonista} x={kai[0]} z={kai[2]} giro={frame < 200 ? Math.PI : Math.PI * 0.9} saludando={frame >= 90 && frame < 145} asustado={frame < 90} hablando={estaHablando(lineas, 'protagonista', frame)} temblando={frame < 100} />
      <PersonajePro personaje={p.amigo} x={3.3} z={-0.6} giro={Math.PI} asustado={frame < 200} mirar={0.3} semilla={3} />
      <Gato3D x={1.0} z={0.6} giro={Math.PI} brilloOjos={1.5} />
    </EscenaPro>
  );
};

// Luces del patio con un control para oscurecer (el poder "se come" la luz).
const PatioLuces: React.FC<{oscuro: number; neon: string; aura: string}> = ({oscuro, neon, aura}) => (
  <group>
    <PatioSinLuces neon={neon} aura={aura} />
    <hemisphereLight args={['#5a3cff', '#0a0a14', 0.35 * oscuro]} />
    <directionalLight position={[-5, 8, -10]} intensity={0.9 * oscuro} color="#9d8cff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <directionalLight position={[3, 6, 10]} intensity={0.55 * oscuro} color="#b39cff" />
  </group>
);
const PatioSinLuces: React.FC<{neon: string; aura: string}> = ({neon, aura}) => <PatioPro neon={neon} aura={aura} puertaLuz={0.6} sinLuces />;

// ---------- CIERRE: Continuará ----------
export const FinalParte2: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entrada = spring({frame: frame - 10, fps, config: {damping: 11}});
  const seguir = interpolate(frame, [40, 55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AereaPro
      p={p}
      direccion="alejar"
      textoArriba={
        <AbsoluteFill style={{alignItems: 'center', top: 300}}>
          <Titulo texto={rellenar2(p.parte2.textoFinal, p)} neon={p.monstruo.colorAura} escala={entrada} tam={120} />
          <Pastilla texto={rellenar2(p.parte2.textoSeguir, p)} color={p.poder.color} opacidad={seguir} />
        </AbsoluteFill>
      }
    />
  );
};
