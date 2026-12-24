import {describe, expect, it} from 'vitest';
import {revisarTextos} from './filtro';

const pasa = (nombre: string) => revisarTextos({nombre}).permitido;

describe('filtro de nombres', () => {
  it.each(['Naruto', 'NARUTO', 'n4rut0', 'N a r u t o', 'N.A.R.U.T.O', 'Naaarutooo', 'xXNarutoXx', 'Naruto99', 'Nаruto', 'Náruto', 'Goku', 'g0ku', 'Goku7', 'Super Goku', 'Son Goku', 'Roblox', 'R0bl0x', 'rob lox', 'Spider-Man', 'spiderman', 'Hombre Araña', 'Bad Bunny', 'BadBunny', 'Messi', 'Mbappe', 'CR7', 'Sonic', 'Pikachu', 'Hulk'])(
    'bloquea %s',
    (n) => expect(pasa(n)).toBe(false),
  );
  it.each(['Kai', 'Lumi', 'Mario', 'Luigi', 'Elsa', 'Leo', 'Levi', 'Ana', 'Iván', 'Ñandú', 'Selena', 'Donald', 'Thoreau', 'Joaquín', 'Vega', 'Goyo', 'Messina', 'Max 3', 'José-Luis', 'Dani', 'Cristiano', 'Nikel', 'Kiko', 'Ariana', '777', 'Zorobabel'])(
    'deja pasar %s',
    (n) => expect(pasa(n)).toBe(true),
  );
  it('revisa también los diálogos y dice cuál falló', () => {
    expect(revisarTextos({nombre: 'Kai', reto: 'Soy más fuerte que Vegeta'})).toEqual({permitido: false, termino: 'Vegeta', campo: 'reto'});
  });
  it('no junta palabras inocentes', () => {
    expect(pasa('Tengo kufiya y son icónicos')).toBe(true);
  });
});
