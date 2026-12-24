import type {} from '@react-three/fiber';
import {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {resolverImagen} from '../utilidades';

// Caja con esquinas redondeadas (para que nada se vea "recortado").
export const useCajaRedonda = (ancho: number, alto: number, fondo: number, radio: number) =>
  useMemo(() => new RoundedBoxGeometry(ancho, alto, fondo, 4, radio), [ancho, alto, fondo, radio]);

// Rectángulo plano con esquinas redondeadas, con coordenadas de textura de 0 a 1.
export const usePlanoRedondo = (ancho: number, alto: number, radio: number) =>
  useMemo(() => {
    const x = -ancho / 2;
    const y = -alto / 2;
    const forma = new THREE.Shape();
    forma.moveTo(x + radio, y);
    forma.lineTo(x + ancho - radio, y);
    forma.quadraticCurveTo(x + ancho, y, x + ancho, y + radio);
    forma.lineTo(x + ancho, y + alto - radio);
    forma.quadraticCurveTo(x + ancho, y + alto, x + ancho - radio, y + alto);
    forma.lineTo(x + radio, y + alto);
    forma.quadraticCurveTo(x, y + alto, x, y + alto - radio);
    forma.lineTo(x, y + radio);
    forma.quadraticCurveTo(x, y, x + radio, y);
    const geo = new THREE.ShapeGeometry(forma, 12);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) - x) / ancho, (pos.getY(i) - y) / alto);
    }
    uv.needsUpdate = true;
    return geo;
  }, [ancho, alto, radio]);

// Carga la imagen que subió el cliente como textura 3D.
// Remotion espera a que termine de cargar antes de dibujar el fotograma.
export const useTexturaImagen = (src: string): THREE.Texture | null => {
  const url = src.trim() === '' ? null : resolverImagen(src.trim());
  const [textura, setTextura] = useState<THREE.Texture | null>(null);
  const [espera] = useState(() => (url ? delayRender(`Cargando imagen ${url}`) : null));
  useEffect(() => {
    if (!url || espera === null) {
      return;
    }
    const cargador = new THREE.TextureLoader();
    cargador.setCrossOrigin('anonymous');
    cargador.load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        setTextura(t);
        continueRender(espera);
      },
      undefined,
      (e) => cancelRender(new Error(`No se pudo cargar la imagen ${url}: ${String(e)}`)),
    );
  }, [url, espera]);
  return textura;
};

// Aclara u oscurece un color (para dar volumen con dos tonos).
export const tono = (hex: string, cantidad: number) => {
  const c = new THREE.Color(hex);
  const hsl = {h: 0, s: 0, l: 0};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + cantidad)));
  return `#${c.getHexString()}`;
};
