// Duración de cada escena de la historia completa, en fotogramas (30 = 1 segundo).
export const T1 = {
  intro: 90,
  calle: 270,
  puerta: 300,
  oscuro: 330,
  sorpresa: 300,
  aerea: 210, // toma aérea: "quédate para la parte 2"
} as const;

export const T2 = {
  titulo: 90,
  sala: 210,
  atico: 210,
  sotano: 270,
  patio: 390,
  especial: 330, // final especial con el poder (solo si está desbloqueado)
  final: 150,
} as const;

const suma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
export const DURACION_P1 = suma(T1);
export const duracionP2 = (conPoder: boolean) => suma(T2) - (conPoder ? 0 : T2.especial);
