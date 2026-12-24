import * as THREE from 'three';
import type {Aspecto} from '@arx/personaje';
import {CARA, ESTRELLA} from './formas';

// Las caras de anime y robot se dibujan en una imagen y se pegan sobre la cabeza.
// Cada combinación (ojos, colores, parpadeo, boca) se dibuja una vez y se guarda.

export type Boca = 0 | 1 | 2 | 3 | 'miedo';
export type DatosCara = {
  ojos: Aspecto['ojos'];
  cara: Aspecto['cara'];
  colorOjos: string;
  colorPelo: string;
  colorDetalle: string;
  cerrados: boolean;
  boca: Boca;
  asustado: boolean;
};

const cache = new Map<string, THREE.CanvasTexture>();
const MAXIMO = 90;
const conCache = (clave: string, ancho: number, alto: number, dibujar: (c: CanvasRenderingContext2D) => void) => {
  let t = cache.get(clave);
  if (t) {
    cache.delete(clave);
  } else {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    dibujar(lienzo.getContext('2d') as CanvasRenderingContext2D);
    t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  }
  cache.set(clave, t);
  if (cache.size > MAXIMO) {
    const [vieja, textura] = cache.entries().next().value as [string, THREE.CanvasTexture];
    cache.delete(vieja);
    textura.dispose();
  }
  return t;
};

// Mezcla dos colores tal como se ven en pantalla.
export const mezcla = (a: string, b: string, t: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

const estrella = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath();
  ESTRELLA.forEach(([a, b], i) => (i ? c.lineTo(x + a * r, y + b * r) : c.moveTo(x + a * r, y + b * r)));
  c.closePath();
  c.fill();
};
const elipse = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
};

export const texturaCaraAnime = (d: DatosCara) =>
  conCache(`a${JSON.stringify(d)}`, 1024, Math.round((1024 * (CARA.arriba - CARA.abajo)) / (2 * CARA.x)), (c) => {
    const s = 1024 / (2 * CARA.x);
    // De aquí en adelante se dibuja en las mismas unidades que la cabeza, con Y hacia arriba.
    c.setTransform(s, 0, 0, -s, CARA.x * s, CARA.arriba * s);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const tinta = mezcla(d.colorPelo, '#120818', 0.82);
    const ceja = mezcla(d.colorPelo, '#120818', 0.35);

    // Rubor suave
    for (const l of [-1, 1]) {
      const g = c.createRadialGradient(l * 0.27, -0.22, 0, l * 0.27, -0.22, 0.09);
      g.addColorStop(0, 'rgba(255,90,130,0.42)');
      g.addColorStop(1, 'rgba(255,90,130,0)');
      c.fillStyle = g;
      c.fillRect(l * 0.27 - 0.1, -0.32, 0.2, 0.2);
    }

    for (const l of [-1, 1] as const) {
      c.save();
      c.translate(l * 0.205, -0.055);
      c.scale(l, 1); // +x siempre hacia afuera de la cara
      ojoAnime(c, d, l, tinta);
      // Ceja: trazo que se afina hacia afuera
      const [dentro, fuera] = d.asustado || d.boca === 'miedo' ? [0.225, 0.175] : d.ojos === 'felinos' ? [0.165, 0.225] : d.ojos === 'cansados' ? [0.2, 0.185] : [0.19, 0.2];
      c.fillStyle = ceja;
      c.beginPath();
      c.moveTo(-0.095, dentro - 0.011);
      c.quadraticCurveTo(0.02, Math.max(dentro, fuera) + 0.03, 0.115, fuera - 0.012);
      c.quadraticCurveTo(0.02, Math.max(dentro, fuera) + 0.062, -0.095, dentro + 0.017);
      c.closePath();
      c.fill();
      c.restore();
    }

    // Nariz
    c.fillStyle = 'rgba(120,40,50,0.5)';
    c.beginPath();
    c.moveTo(0.002, -0.19);
    c.lineTo(0.02, -0.222);
    c.lineTo(-0.004, -0.22);
    c.closePath();
    c.fill();

    // Boca
    c.strokeStyle = '#6d2234';
    c.lineWidth = 0.011;
    if (d.boca === 'miedo') {
      c.beginPath();
      c.moveTo(-0.07, -0.315);
      for (let i = 1; i <= 6; i++) c.lineTo(-0.07 + i * 0.0235, -0.315 + (i % 2 ? 0.014 : -0.008));
      c.stroke();
    } else if (d.boca === 0) {
      c.beginPath();
      c.moveTo(-0.05, -0.305);
      c.quadraticCurveTo(0, -0.327, 0.054, -0.298);
      c.stroke();
    } else {
      const h = [0, 0.035, 0.062, 0.09][d.boca];
      const forma = () => {
        c.beginPath();
        c.moveTo(-0.062, -0.29);
        c.quadraticCurveTo(0, -0.302, 0.062, -0.29);
        c.quadraticCurveTo(0.055, -0.29 - h * 1.35, 0, -0.29 - h * 1.35);
        c.quadraticCurveTo(-0.055, -0.29 - h * 1.35, -0.062, -0.29);
        c.closePath();
      };
      c.save();
      forma();
      c.fillStyle = '#7a1830';
      c.fill();
      c.clip();
      c.fillStyle = '#ff8296';
      elipse(c, 0, -0.3 - h * 1.25, 0.042, h * 0.62);
      c.fillStyle = '#ffffff';
      c.fillRect(-0.05, -0.309, 0.1, 0.02);
      c.restore();
      forma();
      c.stroke();
    }

    if (d.cara === 'pecas') {
      c.fillStyle = 'rgba(130,62,40,0.6)';
      for (const [x, y, r] of [[-0.14, -0.21, 6], [-0.18, -0.235, 7], [-0.22, -0.205, 5], [-0.255, -0.24, 6], [-0.1, -0.235, 5], [0.12, -0.212, 6], [0.165, -0.238, 7], [0.205, -0.208, 5], [0.245, -0.236, 6], [0.03, -0.2, 4], [-0.045, -0.212, 5]]) elipse(c, x, y, r / 1000, r / 1000);
    }
    if (d.cara === 'vendita') {
      c.save();
      c.translate(0.25, -0.25);
      c.rotate(0.35);
      c.fillStyle = d.colorDetalle;
      c.beginPath();
      c.roundRect(-0.075, -0.024, 0.15, 0.048, 0.022);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.fillRect(-0.026, -0.024, 0.052, 0.048);
      c.restore();
    }
    if (d.cara === 'lagrimas') {
      c.fillStyle = '#0b0612';
      for (const [x, largo] of [[-0.215, 0.24], [0.2, 0.15]]) {
        c.beginPath();
        c.moveTo(x - 0.02, -0.175);
        c.quadraticCurveTo(x - 0.008, -0.2 - largo * 0.5, x - 0.022, -0.17 - largo);
        c.quadraticCurveTo(x, -0.215 - largo, x + 0.022, -0.17 - largo);
        c.quadraticCurveTo(x + 0.008, -0.2 - largo * 0.5, x + 0.02, -0.175);
        c.closePath();
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,0.55)';
      elipse(c, -0.222, -0.395, 0.005, 0.012);
      elipse(c, 0.193, -0.305, 0.005, 0.012);
    }
  });

const ojoAnime = (c: CanvasRenderingContext2D, d: DatosCara, l: 1 | -1, tinta: string) => {
  const {ojos, colorOjos: color} = d;
  if (d.cerrados) {
    c.strokeStyle = tinta;
    c.lineWidth = 0.02;
    c.beginPath();
    c.moveTo(-0.095, -0.03);
    c.quadraticCurveTo(0.005, -0.085, 0.11, -0.02);
    c.stroke();
    c.lineWidth = 0.012;
    c.beginPath();
    c.moveTo(0.085, -0.04);
    c.lineTo(0.125, -0.055);
    c.stroke();
    return;
  }
  const grande = d.asustado ? 1.1 : 1;
  // arriba, abajo, esquina de adentro y de afuera
  const f = {
    clasicos: [0.128, -0.12, 0.0, 0.03],
    redondos: [0.14, -0.135, 0.0, 0.0],
    felinos: [0.1, -0.09, -0.035, 0.075],
    cansados: [0.06, -0.115, 0.01, 0.0],
    brillo: [0.132, -0.12, 0.0, 0.03],
    estrella: [0.138, -0.13, 0.0, 0.015],
    vacios: [0.12, -0.11, -0.01, 0.045],
  }[ojos];
  const [arriba, abajo] = [f[0] * grande, f[1] * grande];
  const ancho = ojos === 'redondos' ? 0.115 : 0.108;
  const parpado = () => {
    c.moveTo(-ancho, f[2] - 0.01);
    c.bezierCurveTo(-ancho * 0.8, arriba * 1.12, ancho * 0.55, arriba * 1.2, ancho, f[3] + 0.01);
  };
  const forma = () => {
    c.beginPath();
    parpado();
    c.bezierCurveTo(ancho * 0.98, abajo * 0.75, ancho * 0.45, abajo * 1.08, 0, abajo);
    c.bezierCurveTo(-ancho * 0.6, abajo * 0.98, -ancho * 0.9, abajo * 0.5, -ancho, f[2] - 0.01);
    c.closePath();
  };
  c.save();
  forma();
  c.clip();
  c.fillStyle = '#ffffff';
  c.fillRect(-0.2, -0.2, 0.4, 0.4);

  const [ix, iy] = [-0.006, -0.004];
  const [rx, ry] = [ojos === 'redondos' ? 0.083 : 0.076, 0.112 * grande];
  if (ojos === 'vacios') {
    const g = c.createRadialGradient(ix, iy, 0, ix, iy, 0.12);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, mezcla(color, '#ffffff', 0.6));
    g.addColorStop(1, color);
    c.fillStyle = g;
    c.fillRect(-0.2, -0.2, 0.4, 0.4);
  } else {
    // Iris: oscuro arriba, vivo abajo
    c.fillStyle = mezcla(color, '#0d0618', 0.72);
    elipse(c, ix, iy, rx, ry);
    const g = c.createLinearGradient(0, iy + ry, 0, iy - ry);
    g.addColorStop(0, mezcla(color, '#0d0618', 0.65));
    g.addColorStop(0.45, color);
    g.addColorStop(1, mezcla(color, '#ffffff', ojos === 'brillo' ? 0.75 : 0.5));
    c.fillStyle = g;
    elipse(c, ix, iy, rx * 0.88, ry * 0.92);
    // Media luna de luz
    c.fillStyle = mezcla(color, '#ffffff', 0.62);
    c.globalAlpha = 0.75;
    elipse(c, ix, iy - ry * 0.56, rx * 0.56, ry * 0.26);
    c.globalAlpha = 1;
    c.fillStyle = '#0a0512';
    if (ojos === 'felinos') elipse(c, ix, iy, rx * 0.17, ry * 0.78);
    else if (ojos === 'estrella') {
      c.fillStyle = '#fff6c8';
      estrella(c, ix, iy - 0.002, rx * 0.78);
    } else elipse(c, ix, iy + ry * 0.06, rx * 0.4, ry * 0.42);
    if (ojos === 'brillo') {
      c.strokeStyle = mezcla(color, '#ffffff', 0.8);
      c.lineWidth = 0.007;
      c.beginPath();
      c.ellipse(ix, iy, rx * 0.66, ry * 0.7, 0, 0, Math.PI * 2);
      c.stroke();
    }
  }
  // Sombra del párpado sobre el ojo
  const sombra = c.createLinearGradient(0, arriba * 0.95, 0, arriba * 0.95 - 0.07);
  sombra.addColorStop(0, 'rgba(40,16,70,0.55)');
  sombra.addColorStop(1, 'rgba(40,16,70,0)');
  c.fillStyle = sombra;
  c.fillRect(-0.2, -0.2, 0.4, 0.4);
  if (ojos !== 'vacios') {
    // Brillos: siempre del mismo lado en los dos ojos
    c.fillStyle = '#ffffff';
    elipse(c, ix - 0.03 * l, Math.min(iy + ry * 0.42, arriba * 0.62), 0.024, 0.03);
    elipse(c, ix + 0.032 * l, iy - ry * 0.45, 0.012, 0.014);
  }
  c.restore();

  // Pestaña superior: gruesa, con dos puntas hacia afuera
  c.fillStyle = tinta;
  c.beginPath();
  parpado();
  c.lineTo(ancho + 0.034, f[3] + 0.036);
  c.quadraticCurveTo(ancho + 0.012, f[3] + 0.034, ancho + 0.004, f[3] + 0.044);
  c.lineTo(ancho + 0.022, f[3] + 0.075);
  c.quadraticCurveTo(ancho - 0.01, f[3] + 0.062, ancho - 0.018, f[3] + 0.066);
  c.bezierCurveTo(ancho * 0.45, arriba * 1.2 + 0.034, -ancho * 0.75, arriba * 1.12 + 0.024, -ancho - 0.006, f[2] - 0.012);
  c.closePath();
  c.fill();
  // Pestaña inferior y pliegue
  c.strokeStyle = tinta;
  c.lineWidth = 0.007;
  c.beginPath();
  c.moveTo(ancho * 0.96, f[3] * 0.4 - 0.02);
  c.bezierCurveTo(ancho * 0.9, abajo * 0.8, ancho * 0.45, abajo * 1.06, 0.01, abajo * 1.01);
  c.stroke();
  c.globalAlpha = 0.5;
  c.lineWidth = 0.006;
  c.beginPath();
  c.moveTo(-ancho * 0.5, arriba + 0.045);
  c.quadraticCurveTo(ancho * 0.3, arriba + 0.062, ancho * 0.95, f[3] + 0.098);
  c.stroke();
  if (ojos === 'cansados') {
    c.beginPath();
    c.moveTo(-ancho * 0.55, abajo - 0.028);
    c.quadraticCurveTo(0, abajo - 0.048, ancho * 0.6, abajo - 0.02);
    c.stroke();
  }
  c.globalAlpha = 1;
};

const luminoso = (hex: string) => {
  const m = Math.max(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))) / 255;
  return m < 0.75 ? mezcla(hex, '#ffffff', Math.min(0.65, (0.75 - m) * 1.1)) : mezcla(hex, '#ffffff', 0.12);
};

// Pantalla del robot: luces con resplandor, líneas de barrido y un reflejo.
export const PANTALLA = {ancho: 0.84, alto: 0.6};
export const texturaPantalla = (d: DatosCara) =>
  conCache(`r${JSON.stringify(d)}`, 896, 640, (c) => {
    const g = c.createRadialGradient(448, 300, 40, 448, 320, 560);
    const luz = luminoso(d.colorOjos);
    g.addColorStop(0, mezcla('#0a0713', luz, 0.13));
    g.addColorStop(1, '#050309');
    c.fillStyle = g;
    c.fillRect(0, 0, 896, 640);
    c.shadowColor = luz;
    c.fillStyle = mezcla(luz, '#ffffff', 0.42);
    c.strokeStyle = c.fillStyle;
    const pintar = (f: () => void) => {
      for (const b of [70, 26]) {
        c.shadowBlur = b;
        f();
      }
    };
    for (const l of [-1, 1]) {
      c.save();
      c.translate(448 + l * 205, 255);
      const k = d.asustado ? 1.18 : 1;
      c.scale(l * k, d.cerrados ? 0.12 : k);
      pintar(() => {
        c.beginPath();
        if (d.ojos === 'redondos') c.arc(0, 0, 82, 0, 7);
        else if (d.ojos === 'felinos') {
          c.moveTo(-95, 48);
          c.lineTo(105, -58);
          c.lineTo(88, 22);
          c.quadraticCurveTo(0, 72, -95, 48);
        } else if (d.ojos === 'cansados') c.roundRect(-92, -8, 184, 56, 16);
        else if (d.ojos === 'vacios') {
          c.lineWidth = 16;
          c.roundRect(-72, -78, 144, 156, 34);
          c.stroke();
          return;
        } else if (d.ojos === 'brillo') {
          c.arc(0, 0, 84, 0, 7);
          c.arc(0, 0, 54, 0, 7, true);
          c.moveTo(26, 0);
          c.arc(0, 0, 26, 0, 7);
        } else if (d.ojos === 'estrella') {
          c.save();
          c.scale(1, -1);
          estrella(c, 0, 0, 104);
          c.restore();
          return;
        } else c.roundRect(-70, -82, 140, 164, 30);
        c.fill();
      });
      if (d.ojos === 'clasicos' || d.ojos === 'redondos') {
        // Un corte de luz para que no sea un bloque plano
        c.shadowBlur = 0;
        c.fillStyle = 'rgba(255,255,255,0.75)';
        c.beginPath();
        c.roundRect(l > 0 ? -44 : 14, -56, 30, 38, 10);
        c.fill();
        c.fillStyle = mezcla(luz, '#ffffff', 0.42);
      }
      c.restore();
    }
    // Boca: ecualizador
    const n = 9;
    for (let i = 0; i < n; i++) {
      const k = Math.abs(i - 4) / 4;
      const h = d.boca === 'miedo' ? 18 + (i % 2) * 46 : 16 + Number(d.boca) * 26 * (1 - k * 0.75) * (i % 2 ? 0.75 : 1);
      pintar(() => {
        c.beginPath();
        c.roundRect(448 + (i - 4) * 34 - 11, 470 - h / 2, 22, h, 7);
        c.fill();
      });
    }
    if (d.cara === 'pecas') {
      for (const l of [-1, 1]) for (const [x, y] of [[250, 390], [285, 412], [320, 390]]) c.fillRect(448 + l * x - 9, y - 9, 18, 18);
    }
    if (d.cara === 'lagrimas') {
      const t = luminoso(d.colorDetalle);
      c.shadowColor = t;
      c.fillStyle = mezcla(t, '#ffffff', 0.2);
      for (const [x, h] of [[-205, 210], [205, 130]])
        pintar(() => {
          c.beginPath();
          c.roundRect(448 + x - 11, 352, 22, h, 11);
          c.arc(448 + x, 352 + h, 21, 0, 7);
          c.fill();
        });
    }
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(0,0,0,0.2)';
    for (let y = 0; y < 640; y += 8) c.fillRect(0, y, 896, 3);
    c.fillStyle = 'rgba(255,255,255,0.055)';
    c.beginPath();
    c.moveTo(560, 0);
    c.lineTo(790, 0);
    c.lineTo(520, 640);
    c.lineTo(290, 640);
    c.fill();
  });
