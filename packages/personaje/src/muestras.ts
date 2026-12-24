import {CATALOGO, COLORES, ESTILOS, RANURAS, type Ranura} from './catalogo';
import {DISENO_INICIAL, type Diseno} from './esquema';

// Movimientos para ver al personaje en el creador. En el video, la historia decide cómo se mueve.
export const MOVIMIENTOS = [
  {id: 'quieto', nombre: 'Quieto'},
  {id: 'saluda', nombre: 'Saluda'},
  {id: 'camina', nombre: 'Camina'},
  {id: 'corre', nombre: 'Corre'},
  {id: 'habla', nombre: 'Habla'},
  {id: 'asusta', nombre: 'Se asusta'},
] as const;
export type Movimiento = (typeof MOVIMIENTOS)[number]['id'];

// Personajes hechos con el creador: salen en la portada y sirven como punto de partida.
// Si cambias uno, corre `npm run fichas -- portada`.
type Muestra = {id: string; nombre: string; movimiento: Movimiento; giro: number; diseno: Diseno};
const muestra = (id: string, nombre: string, movimiento: Movimiento, giro: number, diseno: Partial<Diseno>): Muestra => ({id, nombre, movimiento, giro, diseno: {...DISENO_INICIAL, ...diseno}});

export const MUESTRAS: readonly Muestra[] = [
  muestra('velira', 'Velira', 'saluda', 0.2, {estilo: 'anime', pelo: 'bob', ojos: 'felinos', prenda: 'abrigo', pantalon: 'falda', cabeza: 'corona', cuello: 'gargantilla', colorPiel: '#ffe0c7', colorPelo: '#c22a3f', colorOjos: '#ff1a3c', colorCamisa: '#2a1b33', colorPantalon: '#17121f', colorDetalle: '#c9a24a'}),
  muestra('voltio', 'Voltio', 'quieto', -0.35, {estilo: 'robot', pelo: 'mohicano', ojos: 'felinos', prenda: 'camiseta', colorPiel: '#b9c2d6', colorPelo: '#ff2bd6', colorOjos: '#00e5ff', colorCamisa: '#2f3a5f', colorPantalon: '#1f2a44', colorDetalle: '#00e5ff'}),
  muestra('bruno', 'Bruno', 'habla', 0.3, {estilo: 'bloques', pelo: 'rizos', ojos: 'clasicos', prenda: 'traje', cara: 'lentes', cuello: 'ninguno', colorPiel: '#9a6240', colorPelo: '#1b1030', colorOjos: '#2f7d5b', colorCamisa: '#0f7c8c', colorPantalon: '#17121f', colorDetalle: '#ffe600'}),
  muestra('lirio', 'Lirio', 'quieto', -0.3, {estilo: 'anime', pelo: 'ondas', ojos: 'estrella', prenda: 'sudadera', pantalon: 'corto', cara: 'pecas', cabeza: 'mono', colorPiel: '#f2c49b', colorPelo: '#ff2bd6', colorOjos: '#8a2be2', colorCamisa: '#efe6f3', colorPantalon: '#2b1640', colorDetalle: '#ff2bd6'}),
  muestra('oxido', 'Óxido', 'saluda', 0.3, {estilo: 'robot', pelo: 'rapado', ojos: 'brillo', prenda: 'chamarra', pantalon: 'cargo', cabeza: 'cuernos', colorPiel: '#8a5a3c', colorPelo: '#3b1f0e', colorOjos: '#ffb347', colorCamisa: '#5b2a1e', colorPantalon: '#26402f', colorDetalle: '#ffb347'}),
  muestra('cuervo', 'Cuervo', 'camina', 0.55, {estilo: 'anime', pelo: 'puntas', ojos: 'cansados', prenda: 'chamarra', pantalon: 'rasgado', cuello: 'gargantilla', espalda: 'guitarra', cara: 'vendita', colorPiel: '#dba176', colorPelo: '#1b1030', colorOjos: '#39ff88', colorCamisa: '#17121f', colorPantalon: '#4a4f63', colorDetalle: '#39ff88'}),
  muestra('nana', 'Nana', 'asusta', 0, {estilo: 'bloques', pelo: 'trenzas', ojos: 'redondos', prenda: 'sudadera', pantalon: 'falda', cara: 'pecas', espalda: 'mochila', colorPiel: '#c98a5e', colorPelo: '#7a4421', colorOjos: '#2f6bff', colorCamisa: '#d9a441', colorPantalon: '#5b2a1e', colorDetalle: '#ff2bd6'}),
  muestra('umbral', 'Umbral', 'quieto', 0.35, {estilo: 'robot', pelo: 'flequillo', ojos: 'vacios', prenda: 'exilio', cabeza: 'aureola', cuello: 'cadena', espalda: 'alas', colorPiel: '#4a4f63', colorPelo: '#efe6f3', colorOjos: '#ff1a3c', colorCamisa: '#4a2f7d', colorPantalon: '#2b2240', colorDetalle: '#ff2bd6'}),
];
export const buscarMuestra = (id: string | undefined) => MUESTRAS.find((m) => m.id === id);

// Personaje al azar. Conserva el nombre. Los accesorios salen la mitad de las veces, para que no se amontonen.
export const alAzar = (actual: Diseno, azar: () => number = Math.random): Diseno => {
  const uno = <T>(lista: readonly T[]) => lista[Math.floor(azar() * lista.length)];
  const nuevo: Record<string, string> = {nombre: actual.nombre, estilo: uno(ESTILOS).id};
  for (const r of RANURAS) {
    const opciones: readonly {id: string}[] = CATALOGO[r as Ranura];
    nuevo[r] = opciones[0].id === 'ninguno' && azar() < 0.5 ? 'ninguno' : uno(opciones).id;
  }
  for (const [campo, colores] of Object.entries(COLORES)) nuevo[campo] = uno(colores);
  return nuevo as Diseno;
};
