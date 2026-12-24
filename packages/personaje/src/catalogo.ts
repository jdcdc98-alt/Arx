// Todo lo que se puede elegir en el creador. Solo datos: lo usan la web, el servidor y el video.
// Para agregar una prenda: súmala aquí, dibújala en packages/historias/src/personaje y corre `npm run fichas`.

export type Opcion = {id: string; nombre: string; paquete?: 'angel-caido'};

export const ESTILOS = [
  {id: 'bloques', nombre: 'Bloques'},
  {id: 'anime', nombre: 'Anime'},
  {id: 'robot', nombre: 'Robot'},
] as const satisfies readonly Opcion[];

export const CATALOGO = {
  pelo: [
    {id: 'corto', nombre: 'Corto'},
    {id: 'flequillo', nombre: 'Flequillo'},
    {id: 'melena', nombre: 'Melena'},
    {id: 'coleta', nombre: 'Coleta'},
    {id: 'puntas', nombre: 'En puntas'},
    {id: 'mohicano', nombre: 'Mohicano'},
    {id: 'rizos', nombre: 'Rizos'},
    {id: 'rapado', nombre: 'Rapado'},
    {id: 'bob', nombre: 'Corte recto'},
    {id: 'ondas', nombre: 'Ondas largas'},
    {id: 'trenzas', nombre: 'Trenzas'},
  ],
  ojos: [
    {id: 'clasicos', nombre: 'Clásicos'},
    {id: 'redondos', nombre: 'Redondos'},
    {id: 'felinos', nombre: 'Felinos'},
    {id: 'cansados', nombre: 'Cansados'},
    {id: 'brillo', nombre: 'Con brillo'},
    {id: 'estrella', nombre: 'Estrella'},
    {id: 'vacios', nombre: 'Vacíos'},
  ],
  prenda: [
    {id: 'camiseta', nombre: 'Camiseta'},
    {id: 'sudadera', nombre: 'Sudadera'},
    {id: 'chamarra', nombre: 'Chamarra'},
    {id: 'abrigo', nombre: 'Abrigo largo'},
    {id: 'traje', nombre: 'Traje'},
    {id: 'exilio', nombre: 'Abrigo del exilio', paquete: 'angel-caido'},
  ],
  pantalon: [
    {id: 'largo', nombre: 'Largo'},
    {id: 'corto', nombre: 'Corto'},
    {id: 'falda', nombre: 'Falda'},
    {id: 'cargo', nombre: 'Cargo'},
    {id: 'rasgado', nombre: 'Rasgado'},
  ],
  cabeza: [
    {id: 'ninguno', nombre: 'Nada'},
    {id: 'gorro', nombre: 'Gorro'},
    {id: 'audifonos', nombre: 'Audífonos'},
    {id: 'mono', nombre: 'Moño'},
    {id: 'cuernos', nombre: 'Cuernos'},
    {id: 'corona', nombre: 'Corona'},
    {id: 'aureola', nombre: 'Aureola quebrada', paquete: 'angel-caido'},
  ],
  cara: [
    {id: 'ninguno', nombre: 'Nada'},
    {id: 'lentes', nombre: 'Lentes'},
    {id: 'cubrebocas', nombre: 'Cubrebocas'},
    {id: 'pecas', nombre: 'Pecas'},
    {id: 'vendita', nombre: 'Vendita'},
    {id: 'lagrimas', nombre: 'Lágrimas negras', paquete: 'angel-caido'},
  ],
  cuello: [
    {id: 'ninguno', nombre: 'Nada'},
    {id: 'bufanda', nombre: 'Bufanda'},
    {id: 'corbata', nombre: 'Corbata'},
    {id: 'gargantilla', nombre: 'Gargantilla'},
    {id: 'cadena', nombre: 'Cadena rota', paquete: 'angel-caido'},
  ],
  espalda: [
    {id: 'ninguno', nombre: 'Nada'},
    {id: 'mochila', nombre: 'Mochila'},
    {id: 'capa', nombre: 'Capa'},
    {id: 'guitarra', nombre: 'Guitarra ataúd'},
    {id: 'alas', nombre: 'Alas caídas', paquete: 'angel-caido'},
  ],
} as const satisfies Record<string, readonly Opcion[]>;

export type Ranura = keyof typeof CATALOGO;
export const RANURAS = Object.keys(CATALOGO) as Ranura[];

// Una miniatura por cada estilo y opción. El orden es el número de fotograma de la composición "Fichas".
export const FICHAS = ESTILOS.flatMap((e) =>
  RANURAS.flatMap((ranura) => CATALOGO[ranura].map((o) => ({estilo: e.id, ranura, opcion: o.id}))),
);

export const COLORES = {
  colorPiel: ['#ffe0c7', '#f2c49b', '#dba176', '#c98a5e', '#9a6240', '#6b4029', '#b9c2d6', '#8f7bff'],
  colorPelo: ['#1b1030', '#3b1f0e', '#7a4421', '#d9a441', '#efe6f3', '#c22a3f', '#ff2bd6', '#2f6bff'],
  colorOjos: ['#140b22', '#5a3217', '#2f7d5b', '#2f6bff', '#8a2be2', '#ff1a3c', '#ff2bd6', '#39ff88'],
  colorCamisa: ['#17121f', '#efe6f3', '#7b2cff', '#ff2bd6', '#c22a3f', '#0f7c8c', '#2f6bff', '#d9a441'],
  colorPantalon: ['#17121f', '#1f2a44', '#2b1640', '#4a4f63', '#5b2a1e', '#26402f', '#7b2cff', '#efe6f3'],
  colorDetalle: ['#ff2bd6', '#8a2be2', '#ff1a3c', '#00e5ff', '#39ff88', '#ffe600', '#efe6f3', '#c9a24a'],
} as const;
