import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import * as THREE from 'three';
import {FUENTE_TEXTO, FUENTE_TITULO} from '../fuentes';
import type {Camara} from './base';

type Vec = [number, number, number];

// Convierte un punto 3D a su posición en la pantalla (para dibujar el rayo encima).
export const proyectar = (cam: Camara, punto: Vec, ancho: number, alto: number): [number, number] => {
  const c = new THREE.PerspectiveCamera(40, ancho / alto, 0.1, 200);
  c.position.set(...cam.posicion);
  c.lookAt(new THREE.Vector3(...cam.mira));
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...punto).project(c);
  return [((v.x + 1) / 2) * ancho, ((1 - v.y) / 2) * alto];
};

// Pantalla tipo videojuego mientras carga el poder: barras y números que suben.
export const HudPoder: React.FC<{frame: number; inicio: number; fin: number; nombre: string; color: string}> = ({
  frame,
  inicio,
  fin,
  nombre,
  color,
}) => {
  if (frame < inicio || frame >= fin) {
    return null;
  }
  const t = interpolate(frame, [inicio, fin - 10], [0, 1], {extrapolateRight: 'clamp'});
  const aparece = interpolate(frame, [inicio, inicio + 8], [0, 1], {extrapolateRight: 'clamp'});
  const numero = Math.floor(t * t * 9999);
  const letras = Math.floor(interpolate(frame, [inicio + 5, inicio + 35], [0, nombre.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const barras = [
    {n: 'ENERGÍA', v: t},
    {n: 'POTENCIA', v: Math.min(1, t * 1.25)},
    {n: 'ENFOQUE', v: Math.min(1, t * 0.9 + Math.sin(frame / 3) * 0.03)},
  ];
  const parpadeo = t > 0.95 && frame % 4 < 2 ? 0.4 : 1;
  return (
    <AbsoluteFill style={{opacity: aparece * parpadeo, fontFamily: FUENTE_TEXTO, color: '#fff'}}>
      {/* Esquinas de mira */}
      {[
        {left: 60, top: 760, r: 0},
        {right: 60, top: 760, r: 90},
        {left: 60, bottom: 220, r: 270},
        {right: 60, bottom: 220, r: 180},
      ].map((e, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            ...e,
            width: 90,
            height: 90,
            borderTop: `8px solid ${color}`,
            borderLeft: `8px solid ${color}`,
            transform: `rotate(${e.r}deg)`,
            filter: `drop-shadow(0 0 12px ${color})`,
          }}
        />
      ))}
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: FUENTE_TITULO, fontSize: 96, color, textShadow: `0 0 30px ${color}, 0 6px 0 #0b0614`, letterSpacing: 2}}>
          {nombre.slice(0, letras).toUpperCase()}
        </div>
        <div style={{fontFamily: FUENTE_TITULO, fontSize: 150, color: '#ffffff', textShadow: `0 0 40px ${color}, 0 8px 0 #0b0614`}}>
          {numero.toString().padStart(4, '0')}
        </div>
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, bottom: 300}}>
        {barras.map((b) => (
          <div key={b.n} style={{marginBottom: 26}}>
            <div style={{fontWeight: 900, fontSize: 40, letterSpacing: 3, textShadow: '0 3px 0 #0b0614'}}>{b.n}</div>
            <div style={{height: 34, border: `4px solid ${color}`, borderRadius: 8, background: 'rgba(10,4,20,0.6)', boxShadow: `0 0 18px ${color}`}}>
              <div style={{width: `${Math.max(0, Math.min(1, b.v)) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${color}, #ffffff)`}} />
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Dragón hecho de líneas neón tipo circuito, que viaja a lo largo del rayo.
const puntosDragon = (): [number, number][] => {
  // Silueta de serpiente-dragón (en un cuadro de 0 a 1 de largo), cabeza a la derecha.
  const p: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    p.push([t * 0.8, Math.sin(t * Math.PI * 3) * 0.08 * (0.3 + t)]);
  }
  // Cabeza en ángulos (estilo circuito)
  p.push([0.86, 0.07], [0.95, 0.05], [1.0, 0.0], [0.94, -0.03], [0.98, -0.07], [0.88, -0.05], [0.8, 0.0]);
  return p;
};
const DRAGON = puntosDragon();

export const RayoYDragon: React.FC<{
  frame: number;
  inicio: number;
  fin: number;
  desde: [number, number];
  hasta: [number, number];
  color: string;
}> = ({frame, inicio, fin, desde, hasta, color}) => {
  if (frame < inicio || frame >= fin) {
    return null;
  }
  const local = frame - inicio;
  const largoTotal = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1]);
  const ang = Math.atan2(hasta[1] - desde[1], hasta[0] - desde[0]);
  const avance = interpolate(local, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const grosor = 26 + Math.sin(local * 1.7) * 8;
  const viaje = interpolate(local, [3, fin - inicio - 2], [0, 1], {extrapolateRight: 'clamp'});
  const escalaD = largoTotal * 0.55;
  const cx = desde[0] + (hasta[0] - desde[0]) * viaje * 0.75;
  const cy = desde[1] + (hasta[1] - desde[1]) * viaje * 0.75;
  const ruta = DRAGON.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x * escalaD},${y * escalaD}`).join(' ');
  const dibujo = interpolate(local, [0, 14], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" style={{position: 'absolute', overflow: 'visible'}}>
        <defs>
          <filter id="brillo">
            <feGaussianBlur stdDeviation="10" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Rayo */}
        <g filter="url(#brillo)">
          <line
            x1={desde[0]}
            y1={desde[1]}
            x2={desde[0] + (hasta[0] - desde[0]) * avance}
            y2={desde[1] + (hasta[1] - desde[1]) * avance}
            stroke={color}
            strokeWidth={grosor}
            strokeLinecap="round"
          />
          <line
            x1={desde[0]}
            y1={desde[1]}
            x2={desde[0] + (hasta[0] - desde[0]) * avance}
            y2={desde[1] + (hasta[1] - desde[1]) * avance}
            stroke="#ffffff"
            strokeWidth={grosor * 0.35}
            strokeLinecap="round"
          />
          {new Array(10).fill(0).map((_, i) => {
            const t = (i + 1) / 11;
            const off = (random(`ry${i}${Math.floor(local / 2)}`) - 0.5) * 70;
            return (
              <line
                key={i}
                x1={desde[0] + (hasta[0] - desde[0]) * t * avance}
                y1={desde[1] + (hasta[1] - desde[1]) * t * avance}
                x2={desde[0] + (hasta[0] - desde[0]) * t * avance + Math.cos(ang + Math.PI / 2) * off}
                y2={desde[1] + (hasta[1] - desde[1]) * t * avance + Math.sin(ang + Math.PI / 2) * off}
                stroke={color}
                strokeWidth={5}
              />
            );
          })}
        </g>
        {/* Dragón de circuitos */}
        <g transform={`translate(${cx}, ${cy}) rotate(${(ang * 180) / Math.PI})`} filter="url(#brillo)">
          <path d={ruta} fill="none" stroke={color} strokeWidth={10} strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={dibujo} />
          <path d={ruta} fill="none" stroke="#ffffff" strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={dibujo} transform="translate(0, 14)" opacity={0.8} />
          {DRAGON.filter((_, i) => i % 4 === 0).map(([x, y], i) => (
            <rect key={i} x={x * escalaD - 9} y={y * escalaD - 9} width={18} height={18} fill="#0b0614" stroke={color} strokeWidth={5} />
          ))}
          <circle cx={0.95 * escalaD} cy={0.02 * escalaD} r={9} fill="#ffffff" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
