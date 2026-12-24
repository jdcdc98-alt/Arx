// Historias que ofrece la página. "composicion" es el id dentro de packages/historias/src/Root.tsx.
export const HISTORIAS = [
  {
    id: 'reto-medianoche',
    titulo: 'El reto de medianoche',
    resumen: 'Lumi te reta a entrar a la casa abandonada. Algo ya encendió la luz.',
    duracion: '1 min 45 s',
    composicionAdelanto: 'AdelantoReto',
    segundosAdelanto: 12,
  },
] as const;

export type Historia = (typeof HISTORIAS)[number];
export const buscarHistoria = (id: string) => HISTORIAS.find((h) => h.id === id);
