import {expect, test} from 'vitest';
import {revisarTextos} from '../../servicios/src/filtro';
import {DISENO_INICIAL, esquemaDiseno} from './esquema';
import {alAzar, MUESTRAS} from './muestras';

test.each(MUESTRAS)('$nombre es un personaje válido y con nombre libre', ({nombre, diseno}) => {
  expect(esquemaDiseno.safeParse({...diseno, nombre}).success).toBe(true);
  expect(revisarTextos({nombre}).permitido).toBe(true);
});

test('al azar siempre da un personaje válido y conserva el nombre', () => {
  const base = {...DISENO_INICIAL, nombre: 'Kai'};
  const vistos = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const d = alAzar(base);
    expect(esquemaDiseno.parse(d).nombre).toBe('Kai');
    vistos.add(JSON.stringify(d));
  }
  expect(vistos.size).toBeGreaterThan(290);
  // Los extremos del azar no se salen de las listas
  expect(esquemaDiseno.safeParse(alAzar(base, () => 0)).success).toBe(true);
  expect(esquemaDiseno.safeParse(alAzar(base, () => 0.999999)).success).toBe(true);
});
