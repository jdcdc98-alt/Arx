import {random} from 'remotion';
import * as THREE from 'three';

// Texturas hechas con código (sin descargar nada): tela, mezclilla, piel, madera, papel tapiz...
// Cada una trae su imagen de color ("mapa") y una de relieve ("relieve") para que la luz marque la textura.

export type TipoTextura =
  | 'algodon'
  | 'mezclilla'
  | 'piel'
  | 'madera'
  | 'papelTapiz'
  | 'tablas'
  | 'piedra'
  | 'asfalto'
  | 'pelaje';

type Par = {mapa: THREE.CanvasTexture; relieve: THREE.CanvasTexture};
const cache = new Map<string, Par>();
const MAXIMO = 80;

const lienzo = (n = 512) => {
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  return {c, ctx, n};
};

const rgb = (hex: string, cambio = 0) => {
  const col = new THREE.Color(hex);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255 + cambio)));
  return `rgb(${f(col.r)},${f(col.g)},${f(col.b)})`;
};

const ruido = (ctx: CanvasRenderingContext2D, n: number, semilla: string, cantidad: number, fuerza: number, tam = 2) => {
  for (let i = 0; i < cantidad; i++) {
    const v = random(`${semilla}${i}`);
    ctx.fillStyle = v > 0.5 ? `rgba(255,255,255,${fuerza * (v - 0.5)})` : `rgba(0,0,0,${fuerza * (0.5 - v)})`;
    ctx.fillRect(random(`${semilla}x${i}`) * n, random(`${semilla}y${i}`) * n, tam, tam);
  }
};

const dibujar = (tipo: TipoTextura, color: string, gris: boolean) => {
  const {c, ctx, n} = lienzo();
  const base = gris ? '#808080' : rgb(color);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, n, n);
  const claro = gris ? 'rgba(255,255,255,0.35)' : rgb(color, 14);
  const oscuro = gris ? 'rgba(0,0,0,0.35)' : rgb(color, -16);

  switch (tipo) {
    case 'algodon': {
      // Tejido de punto: filas de pequeñas "v"
      for (let y = 0; y < n; y += 8) {
        for (let x = 0; x < n; x += 8) {
          ctx.fillStyle = (x / 8 + y / 8) % 2 ? claro : oscuro;
          ctx.fillRect(x, y, 4, 7);
          ctx.fillRect(x + 4, y + 1, 4, 7);
        }
      }
      ruido(ctx, n, `alg${tipo}`, 6000, 0.25, 2);
      break;
    }
    case 'mezclilla': {
      // Sarga en diagonal
      ctx.lineWidth = 3;
      for (let i = -n; i < n * 2; i += 7) {
        ctx.strokeStyle = random(`mz${i}`) > 0.5 ? claro : oscuro;
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + n, n);
        ctx.stroke();
      }
      ruido(ctx, n, 'mz', 9000, 0.35, 2);
      break;
    }
    case 'piel': {
      // Piel suave: manchitas muy leves
      for (let i = 0; i < 260; i++) {
        const r = 6 + random(`pr${i}`) * 26;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        const v = random(`pv${i}`) > 0.5;
        g.addColorStop(0, v ? 'rgba(255,220,220,0.07)' : 'rgba(120,40,40,0.06)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.translate(random(`px${i}`) * n, random(`py${i}`) * n);
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
      ruido(ctx, n, 'pp', 4000, 0.08, 1);
      break;
    }
    case 'madera':
    case 'tablas': {
      // Tablas con vetas
      const ancho = tipo === 'madera' ? 64 : 85;
      for (let x = 0; x < n; x += ancho) {
        const cambio = (random(`tb${x}`) - 0.5) * 22;
        ctx.fillStyle = gris ? `rgb(${128 + cambio},${128 + cambio},${128 + cambio})` : rgb(color, cambio);
        ctx.fillRect(x, 0, ancho, n);
        for (let k = 0; k < 14; k++) {
          ctx.strokeStyle = gris ? 'rgba(0,0,0,0.25)' : rgb(color, -22);
          ctx.lineWidth = 1 + random(`vw${x}${k}`) * 2;
          ctx.beginPath();
          const vx = x + random(`vx${x}${k}`) * ancho;
          ctx.moveTo(vx, 0);
          for (let y = 0; y < n; y += 32) {
            ctx.lineTo(vx + Math.sin(y / 40 + k) * 4, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(x, 0, 3, n);
        if (tipo === 'madera') {
          const corte = random(`tc${x}`) * n;
          ctx.fillRect(x, corte, ancho, 3);
        }
      }
      ruido(ctx, n, `md${tipo}`, 5000, 0.25, 2);
      break;
    }
    case 'papelTapiz': {
      // Papel tapiz gótico: rombos y flores de lis simplificadas
      ctx.strokeStyle = gris ? 'rgba(255,255,255,0.4)' : rgb(color, 18);
      ctx.fillStyle = gris ? 'rgba(255,255,255,0.4)' : rgb(color, 12);
      ctx.lineWidth = 3;
      for (let y = 0; y <= n; y += 128) {
        for (let x = 0; x <= n; x += 128) {
          ctx.beginPath();
          ctx.moveTo(x, y - 60);
          ctx.lineTo(x + 40, y);
          ctx.lineTo(x, y + 60);
          ctx.lineTo(x - 40, y);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y - 10, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(x - 3, y - 4, 6, 26);
          ctx.beginPath();
          ctx.arc(x - 14, y + 4, 7, 0, Math.PI * 2);
          ctx.arc(x + 14, y + 4, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ruido(ctx, n, 'pt', 7000, 0.2, 2);
      // Manchas de humedad
      for (let i = 0; i < 12; i++) {
        const r = 30 + random(`hm${i}`) * 70;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, 'rgba(0,0,0,0.25)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.translate(random(`hx${i}`) * n, random(`hy${i}`) * n);
        ctx.fillStyle = g;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
      break;
    }
    case 'piedra': {
      // Baldosas de acera
      for (let y = 0; y < n; y += 128) {
        for (let x = 0; x < n; x += 128) {
          const cambio = (random(`pd${x}${y}`) - 0.5) * 20;
          ctx.fillStyle = gris ? `rgb(${128 + cambio},${128 + cambio},${128 + cambio})` : rgb(color, cambio);
          ctx.fillRect(x + 3, y + 3, 122, 122);
        }
      }
      ruido(ctx, n, 'pd', 12000, 0.3, 2);
      break;
    }
    case 'asfalto': {
      ruido(ctx, n, 'as', 30000, 0.35, 2);
      ruido(ctx, n, 'as2', 3000, 0.5, 3);
      break;
    }
    case 'pelaje': {
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 9000; i++) {
        const x = random(`fx${i}`) * n;
        const y = random(`fy${i}`) * n;
        ctx.strokeStyle = random(`fv${i}`) > 0.5 ? claro : oscuro;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (random(`fa${i}`) - 0.5) * 4, y + 6);
        ctx.stroke();
      }
      break;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  if (!gris) {
    t.colorSpace = THREE.SRGBColorSpace;
  }
  return t;
};

export const textura = (tipo: TipoTextura, color: string, repetir = 1): Par => {
  const clave = `${tipo}-${color}-${repetir}`;
  const guardada = cache.get(clave);
  if (guardada) {
    cache.delete(clave);
    cache.set(clave, guardada);
    return guardada;
  }
  const mapa = dibujar(tipo, color, false);
  const relieve = dibujar(tipo, color, true);
  mapa.repeat.set(repetir, repetir);
  relieve.repeat.set(repetir, repetir);
  const par = {mapa, relieve};
  cache.set(clave, par);
  // En el creador se prueban muchos colores: se sueltan las texturas que llevan más tiempo sin usarse.
  if (cache.size > MAXIMO) {
    const [vieja, texturas] = cache.entries().next().value as [string, Par];
    cache.delete(vieja);
    texturas.mapa.dispose();
    texturas.relieve.dispose();
  }
  return par;
};

// Brillo redondo (para que las luces "brillen" como neón).
let halo: THREE.CanvasTexture | null = null;
export const texturaHalo = () => {
  if (halo) {
    return halo;
  }
  const {c, ctx, n} = lienzo(128);
  const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, n, n);
  halo = new THREE.CanvasTexture(c);
  return halo;
};
