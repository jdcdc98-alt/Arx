import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Dialogos, estaHablando, type Linea} from '../componentes/Dialogo';
import {Onomatopeya} from '../componentes/Escena';
import {FUENTE_TEXTO, FUENTE_TITULO} from '../fuentes';
import {Gato3D} from '../tresd/Gato3D';
import {entre, enMano, porTomas, sacudir} from './base';
import {CasaCorte} from './CasaCorte';
import {Cielo, CasaExteriorPro, CiudadPro, FarolaPro, Foco, SalaPro, SueloCalle} from './EscenariosPro';
import {EscenaPro} from './EscenaPro';
import {rellenar2, type PropsCompletas} from './esquemaCompleto';
import {Monstruo} from './Monstruo';
import {PersonajePro} from './PersonajePro';

type P = {p: PropsCompletas};
type Vec = [number, number, number];

export const Titulo: React.FC<{texto: string; neon: string; escala?: number; opacidad?: number; tam?: number}> = ({
  texto,
  neon,
  escala = 1,
  opacidad = 1,
  tam = 112,
}) => (
  <div
    style={{
      fontFamily: FUENTE_TITULO,
      fontSize: tam,
      lineHeight: 1.05,
      textAlign: 'center',
      color: '#ffffff',
      padding: '0 60px',
      transform: `scale(${escala})`,
      opacity: opacidad,
      textShadow: `0 0 20px ${neon}, 0 0 60px ${neon}, 0 8px 0 #0b0614`,
    }}
  >
    {texto}
  </div>
);

export const Pastilla: React.FC<{texto: string; color: string; opacidad: number}> = ({texto, color, opacidad}) => (
  <div
    style={{
      marginTop: 30,
      fontFamily: FUENTE_TEXTO,
      fontWeight: 900,
      fontSize: 58,
      color: '#0b0614',
      background: color,
      padding: '6px 34px',
      borderRadius: 16,
      opacity: opacidad,
      boxShadow: `0 0 30px ${color}`,
    }}
  >
    {texto}
  </div>
);

export const LucesNochePro: React.FC<{neon: string; principal?: number}> = ({neon, principal = 1.7}) => (
  <>
    <hemisphereLight args={['#8f7bff', '#1a0f2e', 0.45]} />
    <directionalLight
      position={[-4, 7, 10]}
      intensity={principal}
      color="#fff1e6"
      castShadow
      shadow-mapSize-width={1536}
      shadow-mapSize-height={1536}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={10}
      shadow-camera-bottom={-4}
      shadow-bias={-0.001}
      shadow-normalBias={0.02}
    />
    <directionalLight position={[5, 6, -8]} intensity={1.4} color={neon} />
  </>
);

const linea = (p: PropsCompletas, quien: 'protagonista' | 'amigo', texto: string, inicio: number, fin: number): Linea => ({
  quien: p[quien].nombre,
  color: p[quien].colorCamisa,
  texto: rellenar2(texto, p),
  inicio,
  fin,
  hablante: quien,
});

// ---------- INTRO ----------
export const IntroPro: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const neon = p.colorNeon;
  const entrada = spring({frame, fps, config: {damping: 10}});
  const sub = interpolate(frame, [25, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <EscenaPro
      camara={(f) => enMano({posicion: entre([0, 9, 18], [0, 3.2, 12.5], f / 90), mira: entre([0, 4, 0], [0, 2.5, 0], f / 90)}, f, 0.5)}
      encima={
        <AbsoluteFill style={{alignItems: 'center', top: 380}}>
          <Titulo texto={p.titulo} neon={neon} escala={entrada} opacidad={frame > 18 && frame < 24 && frame % 2 ? 0.25 : 1} />
          <Pastilla texto={p.subtitulo} color="#00e5ff" opacidad={sub} />
        </AbsoluteFill>
      }
    >
      <LucesNochePro neon={neon} />
      <Cielo />
      <CiudadPro neon={neon} />
      <SueloCalle neon={neon} />
      <FarolaPro posicion={[0, 0, -2.5]} neon={neon} />
      <PersonajePro personaje={p.protagonista} x={-1.25} giro={0.25} mirar={0.3} />
      <PersonajePro personaje={p.amigo} x={1.25} giro={-0.25} saludando semilla={3} />
    </EscenaPro>
  );
};

// ---------- 1. CALLE ----------
export const CallePro: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const neon = p.colorNeon;
  const lineas = [linea(p, 'amigo', p.dialogos.reto, 60, 150), linea(p, 'protagonista', p.dialogos.acepta, 155, 262)];
  const xKai = interpolate(frame, [0, 58], [-6.5, -1.25], {extrapolateRight: 'clamp'});
  const giroKai = interpolate(frame, [50, 64], [Math.PI / 2, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const camara = porTomas([
    {desde: 0, hasta: 58, cam: (t, f) => ({posicion: [xKai + 2.4, 1.9, 7.2], mira: [xKai + 0.8, 2.0, 0]})},
    {desde: 58, hasta: 155, cam: (t, f) => enMano({posicion: entre([-2.7, 3.1, 3.8], [-2.3, 3.0, 3.1], t), mira: [1.1, 2.7, 0]}, f)},
    {desde: 155, hasta: 232, cam: (t, f) => enMano({posicion: entre([2.7, 3.1, 3.8], [2.3, 3.0, 3.1], t), mira: [-1.1, 2.7, 0]}, f)},
    {desde: 232, hasta: 270, cam: (t, f) => ({posicion: entre([0, 3, 9], [0, 5.2, 14], t), mira: [0, 2.5, 0]})},
  ]);
  return (
    <EscenaPro camara={camara} encima={<Dialogos lineas={lineas} />}>
      <LucesNochePro neon={neon} />
      <Cielo />
      <CiudadPro neon={neon} />
      <SueloCalle neon={neon} />
      <FarolaPro posicion={[0.2, 0, -2.5]} neon={neon} />
      <PersonajePro
        personaje={p.protagonista}
        x={xKai}
        giro={giroKai}
        mirar={frame > 64 ? 0.25 : 0}
        caminando={frame < 58}
        hablando={estaHablando(lineas, 'protagonista', frame)}
      />
      <PersonajePro personaje={p.amigo} x={1.25} giro={-0.35} mirar={frame < 40 ? -0.5 : -0.2} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </EscenaPro>
  );
};

// ---------- 2. PUERTA (termina con él entrando) ----------
export const PuertaPro: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const neon = p.colorNeon;
  const lineas = [linea(p, 'protagonista', p.dialogos.ruido, 95, 172), linea(p, 'amigo', p.dialogos.niega, 177, 262)];
  const puerta = interpolate(frame, [40, 90], [0, 0.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tEntra = interpolate(frame, [262, 300], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const kai: Vec = entre([-1.8, 0, 2.4], [-0.1, 0, -0.1], tEntra);
  const giroKai = frame < 262 ? 0.3 : interpolate(frame, [262, 270], [0.3, Math.PI * 0.85], {extrapolateRight: 'clamp'});
  const camara = porTomas([
    {desde: 0, hasta: 95, cam: (t) => ({posicion: entre([0, 1.5, 16], [0, 2.1, 12.8], t), mira: [0, 4.4, -3]})},
    {desde: 95, hasta: 177, cam: (t, f) => enMano({posicion: entre([-1.25, 3.0, 5.8], [-1.35, 2.95, 5.2], t), mira: [-1.8, 2.75, 2.4]}, f, 1.4)},
    {desde: 177, hasta: 262, cam: (t, f) => enMano({posicion: entre([1.25, 3.0, 5.8], [1.35, 2.95, 5.2], t), mira: [1.8, 2.75, 2.4]}, f)},
    {desde: 262, hasta: 300, cam: (t, f) => enMano({posicion: [kai[0] * 0.5 - 0.6, 3.3, kai[2] + 6.4], mira: [0, 2.4, -1.2]}, f, 0.8)},
  ]);
  return (
    <EscenaPro
      camara={camara}
      encima={
        <>
          <Onomatopeya texto="CRIIIC" inicio={42} fin={92} x={540} y={900} color="#39ff88" fuente={FUENTE_TITULO} />
          <Dialogos lineas={lineas} />
        </>
      }
    >
      <LucesNochePro neon={neon} principal={1.3} />
      <Cielo />
      <CasaExteriorPro neon={neon} puerta={puerta} />
      <PersonajePro
        personaje={p.protagonista}
        x={kai[0]}
        z={kai[2]}
        giro={giroKai}
        caminando={frame >= 262}
        temblando={frame > 45 && frame < 262}
        hablando={estaHablando(lineas, 'protagonista', frame)}
        mirar={frame < 262 ? 0.2 : 0}
      />
      <PersonajePro personaje={p.amigo} x={1.8} z={2.4} giro={-0.3} mirar={-0.2} hablando={estaHablando(lineas, 'amigo', frame)} semilla={3} />
    </EscenaPro>
  );
};

// ---------- 3. A OSCURAS (primera toma: él entrando; luego la sala completa) ----------
export const OscuroPro: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const neon = p.colorNeon;
  const lineas = [linea(p, 'protagonista', p.dialogos.mirando, 150, 262)];
  const xKai = interpolate(frame, [0, 75, 80, 130], [-6.2, -3.4, -3.4, -1.6], {extrapolateRight: 'clamp'});
  const caminando = (frame < 75) || (frame >= 80 && frame < 130);
  const giroKai = frame < 140 ? Math.PI / 2 : interpolate(frame, [140, 160], [Math.PI / 2, 0.9], {extrapolateRight: 'clamp'});
  const kaiZ = 0.05;
  // Linterna: primero hacia adelante, luego barre el cuarto, al final cerca del gato
  const objetivo: Vec =
    frame < 80
      ? [xKai + 4, 1.0, 0]
      : entre(entre([1, 0.5, 1.5], [-0.5, 3.5, -3.4], (frame - 80) / 60), [1.2, 0.9, -0.2], (frame - 140) / 120);
  const desdeLuz: Vec = [xKai + 0.5, 2.0, kaiZ + 0.3];
  const brillo = interpolate(frame, [115, 135], [0, 2.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbita = (t: number): Vec => {
    const a = 0.6 + t * 0.6;
    return [-1.6 + Math.sin(a) * 3.2, 3.0, kaiZ + Math.cos(a) * 3.2];
  };
  const camara = porTomas([
    {desde: 0, hasta: 80, cam: (t, f) => enMano({posicion: [-1.0, 2.4, 3.4], mira: entre([-5, 2.1, 0.05], [-3.6, 2.2, 0.05], t)}, f)},
    {desde: 80, hasta: 150, cam: (t, f) => enMano({posicion: entre([0.6, 5.9, 8.2], [0.1, 5.2, 7.2], t), mira: [0.2, 2.2, -1]}, f, 0.6)},
    {desde: 150, hasta: 262, cam: (t, f) => enMano({posicion: orbita(t), mira: [-1.6, 2.7, kaiZ]}, f, 1.2)},
    {
      desde: 262,
      hasta: 330,
      cam: (t, f) => {
        const c = {posicion: entre([-2.4, 2.9, 1.3], [0.6, 1.9, 0.2], t * 1.4), mira: [1.9, 1.5, -0.6] as Vec};
        return f > 266 ? sacudir(c, f, 0.07) : c;
      },
    },
  ]);
  return (
    <EscenaPro
      fondo="#030108"
      niebla={[9, 24]}
      entorno={0.05}
      camara={camara}
      encima={
        <>
          <Onomatopeya texto="¡AAAH!" inicio={266} fin={330} x={540} y={1000} color={neon} fuente={FUENTE_TITULO} tamano={190} />
          <Dialogos lineas={lineas} />
        </>
      }
    >
      <SalaPro neon={neon} encendido={0} />
      <hemisphereLight args={['#4a5dff', '#0a0614', 0.35]} />
      <PersonajePro personaje={p.protagonista} x={xKai} z={kaiZ} giro={giroKai} linterna caminando={caminando} temblando={frame > 135} hablando={estaHablando(lineas, 'protagonista', frame)} mirar={frame > 160 ? 0.3 : 0} />
      <Foco posicion={desdeLuz} apunta={objetivo} color="#fff3c8" intensidad={150} angulo={0.33} sombras distancia={18} />
      <pointLight position={[xKai - 0.4, 3.4, 1.6]} intensity={3} distance={4} color="#8f7bff" />
      <Gato3D x={1.9} y={1.2} z={-0.6} brilloOjos={brillo} giro={-0.5} />
    </EscenaPro>
  );
};

// ---------- 4. SORPRESA (se prende la lámpara) ----------
export const SorpresaPro: React.FC<P> = ({p}) => {
  const frame = useCurrentFrame();
  const neon = p.colorNeon;
  const lineas = [
    linea(p, 'protagonista', p.dialogos.sorpresa, 30, 110),
    linea(p, 'amigo', p.dialogos.remate, 118, 198),
    linea(p, 'amigo', p.dialogos.misterio, 215, 298),
  ];
  const destello = interpolate(frame, [0, 10], [1, 0], {extrapolateRight: 'clamp'});
  const encendido = frame >= 200 && frame < 216 && Math.floor(frame / 3) % 2 === 0 ? 0.06 : 1;
  const xLumi = interpolate(frame, [88, 125], [-6.4, -0.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const giroLumi = interpolate(frame, [118, 132], [Math.PI / 2, -0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const salto = interpolate(frame, [0, 22], [0, 1], {extrapolateRight: 'clamp'});
  const asustados = frame >= 200;
  const camara = porTomas([
    {desde: 0, hasta: 12, cam: () => ({posicion: [0, 4.8, 9], mira: [0.2, 2.4, -0.5]})},
    {desde: 12, hasta: 55, cam: (t, f) => enMano({posicion: entre([1.0, 2.1, 1.9], [1.15, 2.0, 1.4], t), mira: [1.85, 1.6, -0.6]}, f)},
    {desde: 55, hasta: 112, cam: (t, f) => enMano({posicion: entre([-0.9, 3.0, 4.0], [-1.0, 2.95, 3.4], t), mira: [-1.6, 2.65, 0.4]}, f)},
    {desde: 112, hasta: 200, cam: (t, f) => enMano({posicion: entre([0.3, 3.2, 9.6], [0.0, 3.0, 8.3], t), mira: [-0.5, 2.3, 0]}, f, 0.6)},
    {desde: 200, hasta: 216, cam: () => ({posicion: [0.9, 3.4, 3.2], mira: [0.3, 4.6, 0.2]})},
    {desde: 216, hasta: 300, cam: (t, f) => enMano({posicion: entre([-0.6, 3.0, 7.2], [-0.75, 2.9, 5.3], t), mira: [-0.85, 2.7, 0.45]}, f, 1.2)},
  ]);
  return (
    <EscenaPro
      fondo="#140a22"
      niebla={[16, 34]}
      camara={camara}
      encima={
        <>
          <Onomatopeya texto="MIAU" inicio={14} fin={55} x={760} y={1150} color="#39ff88" fuente={FUENTE_TITULO} tamano={120} giro={8} />
          <Dialogos lineas={lineas} />
          <AbsoluteFill style={{background: '#ffffff', opacity: destello}} />
        </>
      }
    >
      <SalaPro neon={neon} encendido={encendido} />
      <Gato3D x={1.9} y={1.2} z={-0.6} brilloOjos={1.4} giro={-0.5} />
      <PersonajePro
        personaje={p.protagonista}
        x={-1.6}
        z={0.4}
        giro={asustados ? 0.1 : 0.45}
        mirar={frame < 112 ? 0.3 : -0.2}
        saltando={salto < 1 ? salto : 0}
        temblando={asustados}
        asustado={frame < 20}
        hablando={estaHablando(lineas, 'protagonista', frame)}
      />
      <PersonajePro
        personaje={p.amigo}
        x={xLumi}
        z={0.6}
        giro={asustados ? 0 : giroLumi}
        mirar={asustados ? 0 : -0.25}
        caminando={frame >= 88 && frame < 125}
        temblando={asustados}
        hablando={estaHablando(lineas, 'amigo', frame)}
        semilla={3}
      />
    </EscenaPro>
  );
};

// ---------- TOMA AÉREA: "Quédate para la parte 2" ----------
export const AereaPro: React.FC<P & {direccion?: 'alejar' | 'acercar'; textoArriba?: React.ReactNode; tFijo?: number}> = ({p, direccion = 'alejar', textoArriba, tFijo}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const neon = p.colorNeon;
  const t = tFijo ?? (direccion === 'alejar' ? frame / (durationInFrames * 0.8) : 1 - frame / durationInFrames);
  const cerca = {posicion: [0, 2.3, 9.5] as Vec, mira: [0, 2.0, 0] as Vec};
  const lejos = {posicion: [2.5, 14, 33] as Vec, mira: [0, 7, -6] as Vec};
  const cam = {posicion: entre(cerca.posicion, lejos.posicion, t), mira: entre(cerca.mira, lejos.mira, t)};
  const aparicion = direccion === 'alejar' ? interpolate(frame, [50, 170], [0.75, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : interpolate(frame, [0, 80], [1, 0.7], {extrapolateRight: 'clamp'});
  const entrada = spring({frame: frame - 60, fps, config: {damping: 11}});
  const seguir = interpolate(frame, [95, 110], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <EscenaPro
      fondo="#0b0420"
      niebla={[40, 110]}
      camara={(f) => enMano(cam, f, 0.4)}
      encima={
        textoArriba ?? (
          <AbsoluteFill style={{alignItems: 'center', top: 230}}>
            {frame >= 60 ? <Titulo texto={rellenar2(p.textoFinal, p)} neon={neon} escala={entrada} tam={100} /> : null}
            <Pastilla texto={rellenar2(p.textoSeguir, p)} color="#39ff88" opacidad={seguir} />
          </AbsoluteFill>
        )
      }
    >
      <hemisphereLight args={['#8f7bff', '#1a0f2e', 0.8]} />
      {/* Luces que dibujan al monstruo al fondo */}
      <pointLight position={[4.5, 18, -25]} intensity={320} distance={34} color={p.monstruo.colorAura} />
      <pointLight position={[7, 14, -8]} intensity={120} distance={24} color="#c8b6ff" />
      <pointLight position={[0, 3, -9]} intensity={60} distance={14} color={p.monstruo.colorDetalles} />
      <directionalLight position={[-6, 14, 18]} intensity={1.6} color="#fff1e6" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={16} shadow-camera-bottom={-6} shadow-bias={-0.001} />
      <Cielo luna={[-14, 26, -40]} />
      <CasaCorte neon={neon} colorPoder={p.poder.color} protagonista={p.protagonista} amigo={p.amigo} />
      <Monstruo
        posicion={[4.5, 0, -17]}
        escala={2.7}
        giro={-0.25}
        colorCuerpo={p.monstruo.colorCuerpo}
        colorDetalles={p.monstruo.colorDetalles}
        colorAura={p.monstruo.colorAura}
        aparicion={aparicion}
        alas={1}
        aura={1.3}
      />
    </EscenaPro>
  );
};
