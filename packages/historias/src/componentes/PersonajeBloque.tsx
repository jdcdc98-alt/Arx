import React from 'react';
import {Img, useCurrentFrame} from 'remotion';
import type {Personaje} from '../esquema';
import {resolverImagen} from '../utilidades';

// Personaje de bloques dibujado con código (SVG). Mide 200 x 400 unidades.
// Si el cliente sube una imagen, va en la cabeza (modo "cara")
// o reemplaza al personaje entero (modo "completo").

type Props = {
  personaje: Personaje;
  x: number; // posición del borde izquierdo, en píxeles
  y: number; // posición de los pies (suelo), en píxeles
  escala?: number;
  hablando?: boolean;
  caminando?: boolean;
  temblando?: boolean;
  saltando?: number; // 0 a 1, cuánto salta
  saludando?: boolean;
  mirada?: -1 | 0 | 1; // -1 izquierda, 0 al frente, 1 derecha
  colorNeon?: string;
  linterna?: boolean;
  semilla?: number; // para que dos personajes no parpadeen igual
};

const ANCHO = 200;
const ALTO = 400;

export const PersonajeBloque: React.FC<Props> = ({
  personaje,
  x,
  y,
  escala = 1.6,
  hablando = false,
  caminando = false,
  temblando = false,
  saltando = 0,
  saludando = false,
  mirada = 0,
  colorNeon = '#ff2bd6',
  linterna = false,
  semilla = 0,
}) => {
  const frame = useCurrentFrame() + semilla * 37;

  const paso = caminando ? Math.sin(frame / 4) * 28 : 0;
  const respiracion = Math.sin(frame / 18) * 3;
  const rebote = caminando ? Math.abs(Math.sin(frame / 4)) * -10 : 0;
  const temblor = temblando ? Math.sin(frame * 2.3) * 6 : 0;
  const salto = -Math.sin(Math.min(1, Math.max(0, saltando)) * Math.PI) * 120;

  // Parpadeo cada ~3 segundos
  const parpadeo = frame % 95 < 4 ? 0.15 : 1;
  // Boca: se abre y cierra mientras habla
  const boca = hablando ? 6 + Math.abs(Math.sin(frame / 2.2)) * 14 : 6;

  const brazoIzq = caminando ? -paso : temblando ? Math.sin(frame * 2) * 8 : respiracion;
  const brazoDer = saludando
    ? -150 + Math.sin(frame / 3) * 20
    : linterna
      ? -75
      : caminando
        ? paso
        : temblando
          ? -Math.sin(frame * 2) * 8
          : -respiracion;

  const usaImagen = personaje.imagen.trim() !== '';
  const imagenCompleta = usaImagen && personaje.modoImagen === 'completo';
  const imagenCara = usaImagen && personaje.modoImagen === 'cara';

  const ancho = ANCHO * escala;
  const alto = ALTO * escala;
  const pulso = hablando ? 1 + Math.abs(Math.sin(frame / 2.2)) * 0.04 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x + temblor,
        top: y - alto + rebote + salto,
        width: ancho,
        height: alto,
        filter: `drop-shadow(0 0 ${18 * escala}px ${colorNeon}66)`,
      }}
    >
      {/* Sombra en el suelo */}
      <div
        style={{
          position: 'absolute',
          left: ancho * 0.15,
          bottom: -14 * escala - salto - rebote,
          width: ancho * 0.7,
          height: 18 * escala,
          borderRadius: '50%',
          background: 'rgba(0,0,0,0.45)',
          transform: `scale(${1 + salto / 600})`,
        }}
      />
      {imagenCompleta ? (
        <Img
          src={resolverImagen(personaje.imagen)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'bottom',
            transform: `scale(${pulso}) rotate(${paso / 6}deg)`,
            transformOrigin: 'bottom center',
          }}
        />
      ) : (
        <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} width={ancho} height={alto} style={{overflow: 'visible'}}>
          {/* Piernas */}
          <g transform={`rotate(${paso}, 75, 230)`}>
            <rect x={50} y={230} width={50} height={150} fill={personaje.colorPantalon} />
            <rect x={50} y={370} width={50} height={20} fill="#120a1c" />
          </g>
          <g transform={`rotate(${-paso}, 125, 230)`}>
            <rect x={100} y={230} width={50} height={150} fill={shade(personaje.colorPantalon, -12)} />
            <rect x={100} y={370} width={50} height={20} fill="#120a1c" />
          </g>
          {/* Brazo izquierdo */}
          <g transform={`rotate(${brazoIzq}, 27, 108)`}>
            <rect x={5} y={100} width={45} height={55} fill={shade(personaje.colorCamisa, -15)} />
            <rect x={5} y={155} width={45} height={80} fill={personaje.colorPiel} />
          </g>
          {/* Cuerpo */}
          <rect x={50} y={100} width={100} height={135} fill={personaje.colorCamisa} />
          <rect x={50} y={100} width={100} height={12} fill={shade(personaje.colorCamisa, 18)} />
          <rect x={50} y={222} width={100} height={13} fill="#120a1c" opacity={0.6} />
          {/* Brazo derecho */}
          <g transform={`rotate(${brazoDer}, 173, 108)`}>
            <rect x={150} y={100} width={45} height={55} fill={shade(personaje.colorCamisa, -15)} />
            <rect x={150} y={155} width={45} height={80} fill={personaje.colorPiel} />
            {linterna ? (
              <g>
                <rect x={155} y={228} width={35} height={45} fill="#2a2a35" />
                <rect x={152} y={268} width={41} height={12} fill="#fff6c2" />
              </g>
            ) : null}
          </g>
          {/* Cabeza */}
          <g transform={`translate(0, ${respiracion * 0.6})`}>
            <rect x={50} y={0} width={100} height={100} fill={personaje.colorPiel} />
            {imagenCara ? null : (
              <>
                <rect x={50} y={0} width={100} height={26} fill={personaje.colorPelo} />
                <rect x={50} y={26} width={14} height={22} fill={personaje.colorPelo} />
                <rect x={136} y={26} width={14} height={22} fill={personaje.colorPelo} />
                {/* Ojos */}
                <g transform={`translate(${mirada * 7}, 0)`}>
                  <rect
                    x={72}
                    y={42 + 9 * (1 - parpadeo)}
                    width={14}
                    height={18 * parpadeo}
                    fill="#140b22"
                  />
                  <rect
                    x={114}
                    y={42 + 9 * (1 - parpadeo)}
                    width={14}
                    height={18 * parpadeo}
                    fill="#140b22"
                  />
                  <rect x={75} y={45} width={5} height={5 * parpadeo} fill="#ffffff" />
                  <rect x={117} y={45} width={5} height={5 * parpadeo} fill="#ffffff" />
                </g>
                {/* Boca */}
                <rect
                  x={temblando ? 82 : 85}
                  y={74}
                  width={temblando ? 36 : 30}
                  height={temblando ? 8 + Math.abs(Math.sin(frame)) * 4 : boca}
                  fill="#3a1020"
                />
              </>
            )}
          </g>
        </svg>
      )}
      {imagenCara ? (
        <div
          style={{
            position: 'absolute',
            left: 50 * escala,
            top: respiracion * 0.6 * escala,
            width: 100 * escala,
            height: 100 * escala,
            overflow: 'hidden',
            outline: `${4 * escala}px solid ${personaje.colorPelo}`,
            transform: `scale(${pulso})`,
          }}
        >
          <Img
            src={resolverImagen(personaje.imagen)}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </div>
      ) : null}
    </div>
  );
};

// Aclara (positivo) u oscurece (negativo) un color #rrggbb.
export const shade = (hex: string, porcentaje: number): string => {
  const limpio = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(limpio)) {
    return hex;
  }
  const n = parseInt(limpio, 16);
  const ajustar = (c: number) =>
    Math.max(0, Math.min(255, Math.round(c + (porcentaje / 100) * 255)));
  const r = ajustar((n >> 16) & 255);
  const g = ajustar((n >> 8) & 255);
  const b = ajustar(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};
