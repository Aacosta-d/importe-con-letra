import { describe, expect, it } from 'vitest';
import { importeConLetra, numeroALetras, MONEDAS } from '../src/index.js';

describe('importeConLetra: tabla de casos (MXN por defecto)', () => {
  const casos: Array<[number | string, string]> = [
    [0, 'CERO PESOS 00/100 M.N.'],
    [1, 'UN PESO 00/100 M.N.'],
    [2, 'DOS PESOS 00/100 M.N.'],
    [10, 'DIEZ PESOS 00/100 M.N.'],
    [11, 'ONCE PESOS 00/100 M.N.'],
    [15, 'QUINCE PESOS 00/100 M.N.'],
    [16, 'DIECISÉIS PESOS 00/100 M.N.'],
    [20, 'VEINTE PESOS 00/100 M.N.'],
    [21, 'VEINTIÚN PESOS 00/100 M.N.'],
    [22, 'VEINTIDÓS PESOS 00/100 M.N.'],
    [23, 'VEINTITRÉS PESOS 00/100 M.N.'],
    [26, 'VEINTISÉIS PESOS 00/100 M.N.'],
    [29, 'VEINTINUEVE PESOS 00/100 M.N.'],
    [30, 'TREINTA PESOS 00/100 M.N.'],
    [31, 'TREINTA Y UN PESOS 00/100 M.N.'],
    [45, 'CUARENTA Y CINCO PESOS 00/100 M.N.'],
    [99, 'NOVENTA Y NUEVE PESOS 00/100 M.N.'],
    [100, 'CIEN PESOS 00/100 M.N.'],
    [101, 'CIENTO UN PESOS 00/100 M.N.'],
    [111, 'CIENTO ONCE PESOS 00/100 M.N.'],
    [121, 'CIENTO VEINTIÚN PESOS 00/100 M.N.'],
    [200, 'DOSCIENTOS PESOS 00/100 M.N.'],
    [500, 'QUINIENTOS PESOS 00/100 M.N.'],
    [700, 'SETECIENTOS PESOS 00/100 M.N.'],
    [900, 'NOVECIENTOS PESOS 00/100 M.N.'],
    [999, 'NOVECIENTOS NOVENTA Y NUEVE PESOS 00/100 M.N.'],
    [1000, 'MIL PESOS 00/100 M.N.'],
    [1001, 'MIL UN PESOS 00/100 M.N.'],
    [1021, 'MIL VEINTIÚN PESOS 00/100 M.N.'],
    [1100, 'MIL CIEN PESOS 00/100 M.N.'],
    [1234.5, 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'],
    [2000, 'DOS MIL PESOS 00/100 M.N.'],
    [2001, 'DOS MIL UN PESOS 00/100 M.N.'],
    [21000, 'VEINTIÚN MIL PESOS 00/100 M.N.'],
    [21001, 'VEINTIÚN MIL UN PESOS 00/100 M.N.'],
    [100000, 'CIEN MIL PESOS 00/100 M.N.'],
    [101000, 'CIENTO UN MIL PESOS 00/100 M.N.'],
    [999999, 'NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE PESOS 00/100 M.N.'],
    [1000000, 'UN MILLÓN DE PESOS 00/100 M.N.'],
    [1000001, 'UN MILLÓN UN PESOS 00/100 M.N.'],
    [1500000, 'UN MILLÓN QUINIENTOS MIL PESOS 00/100 M.N.'],
    [2000000, 'DOS MILLONES DE PESOS 00/100 M.N.'],
    [2000000.5, 'DOS MILLONES DE PESOS 50/100 M.N.'],
    [21000000, 'VEINTIÚN MILLONES DE PESOS 00/100 M.N.'],
    [101000000, 'CIENTO UN MILLONES DE PESOS 00/100 M.N.'],
    [1000000000, 'MIL MILLONES DE PESOS 00/100 M.N.'],
    [1000001000, 'MIL MILLONES MIL PESOS 00/100 M.N.'],
    [2500000000, 'DOS MIL QUINIENTOS MILLONES DE PESOS 00/100 M.N.'],
    [999999999999, 'NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE MILLONES NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE PESOS 00/100 M.N.'],
    ['1000000000000', 'UN BILLÓN DE PESOS 00/100 M.N.'],
    ['2000000000000', 'DOS BILLONES DE PESOS 00/100 M.N.'],
    ['1000000000001', 'UN BILLÓN UN PESOS 00/100 M.N.'],
    ['1000000000000000000', 'UN TRILLÓN DE PESOS 00/100 M.N.'],
    ['999999999999999999999999.99', 'NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE TRILLONES NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE BILLONES NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE MILLONES NOVECIENTOS NOVENTA Y NUEVE MIL NOVECIENTOS NOVENTA Y NUEVE PESOS 99/100 M.N.'],
    [0.5, 'CERO PESOS 50/100 M.N.'],
    [0.01, 'CERO PESOS 01/100 M.N.'],
    [0.99, 'CERO PESOS 99/100 M.N.'],
    [1.01, 'UN PESO 01/100 M.N.'],
    [1.99, 'UN PESO 99/100 M.N.'],
    [12345.67, 'DOCE MIL TRESCIENTOS CUARENTA Y CINCO PESOS 67/100 M.N.'],
  ];
  it.each(casos)('%s', (entrada, esperado) => {
    expect(importeConLetra(entrada)).toEqual(esperado);
  });

  it('"UN PESO" singular solo cuando el entero es exactamente 1', () => {
    expect(importeConLetra(1)).toBe('UN PESO 00/100 M.N.');
    expect(importeConLetra(1.5)).toBe('UN PESO 50/100 M.N.');
    expect(importeConLetra(0)).toBe('CERO PESOS 00/100 M.N.');
    expect(importeConLetra(21)).toBe('VEINTIÚN PESOS 00/100 M.N.');
  });
});

describe('redondeo de centavos sin errores de coma flotante', () => {
  it.each<[number | string, string]>([
    [0.1 + 0.2, 'CERO PESOS 30/100 M.N.'],
    [1.005, 'UN PESO 01/100 M.N.'],
    [1.004, 'UN PESO 00/100 M.N.'],
    [1.995, 'DOS PESOS 00/100 M.N.'],
    [2.675, 'DOS PESOS 68/100 M.N.'],
    [8.345, 'OCHO PESOS 35/100 M.N.'],
    [0.285, 'CERO PESOS 29/100 M.N.'],
    [1.255, 'UN PESO 26/100 M.N.'],
    [4.35, 'CUATRO PESOS 35/100 M.N.'],
    [1.1, 'UN PESO 10/100 M.N.'],
    [0.07, 'CERO PESOS 07/100 M.N.'],
    [19.99, 'DIECINUEVE PESOS 99/100 M.N.'],
    [99.999, 'CIEN PESOS 00/100 M.N.'],
    [0.004, 'CERO PESOS 00/100 M.N.'],
    [1e-7, 'CERO PESOS 00/100 M.N.'],
    ['1e3', 'MIL PESOS 00/100 M.N.'],
    ['1.5e3', 'MIL QUINIENTOS PESOS 00/100 M.N.'],
    ['1.23456e2', 'CIENTO VEINTITRÉS PESOS 46/100 M.N.'],
    ['1.5E-1', 'CERO PESOS 15/100 M.N.'],
    ['123456789012345678.995', 'CIENTO VEINTITRÉS MIL CUATROCIENTOS CINCUENTA Y SEIS BILLONES SETECIENTOS OCHENTA Y NUEVE MIL DOCE MILLONES TRESCIENTOS CUARENTA Y CINCO MIL SEISCIENTOS SETENTA Y NUEVE PESOS 00/100 M.N.'],
  ])('%s', (entrada, esperado) => {
    expect(importeConLetra(entrada)).toEqual(esperado);
  });

  it('redondea hacia arriba pasando al siguiente entero en strings largos', () => {
    expect(importeConLetra('999999.995')).toBe('UN MILLÓN DE PESOS 00/100 M.N.');
  });
});

describe('strings con formato', () => {
  it.each<[string, string]>([
    ['$1,234.50', 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'],
    ['1,234.50', 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'],
    ['  $ 1,234.5  ', 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'],
    ['1234', 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 00/100 M.N.'],
    ['.5', 'CERO PESOS 50/100 M.N.'],
    ['5.', 'CINCO PESOS 00/100 M.N.'],
    ['+10', 'DIEZ PESOS 00/100 M.N.'],
    ['1,000,000', 'UN MILLÓN DE PESOS 00/100 M.N.'],
    ['0.10', 'CERO PESOS 10/100 M.N.'],
  ])('%s', (entrada, esperado) => {
    expect(importeConLetra(entrada)).toBe(esperado);
  });

  it.each(['', '   ', 'abc', '$', '.', '1,23', '12,34,56', '01,234', '0,123', '12,3456', '1,2345', '1234,567', ',123', '1.2.3', '1 000', '--5', '$$5', '+-5', '5e', '1,234,5'])(
    'rechaza "%s" con TypeError',
    (entrada) => {
      expect(() => importeConLetra(entrada)).toThrow(TypeError);
    },
  );
});

describe('errores', () => {
  it.each([NaN, Infinity, -Infinity])('%s lanza TypeError', (n) => {
    expect(() => importeConLetra(n)).toThrow(TypeError);
    expect(() => importeConLetra(n)).toThrow(/finito/);
    expect(() => numeroALetras(n)).toThrow(TypeError);
  });

  it('tipos no soportados lanzan TypeError', () => {
    expect(() => importeConLetra(null as never)).toThrow(/null/);
    expect(() => importeConLetra(undefined as never)).toThrow(TypeError);
    expect(() => importeConLetra({} as never)).toThrow(TypeError);
    expect(() => numeroALetras('5' as never)).toThrow(TypeError);
  });

  it('montos fuera de rango lanzan RangeError', () => {
    expect(() => importeConLetra('1000000000000000000000000')).toThrow(RangeError);
    expect(() => importeConLetra('999999999999999999999999.995')).toThrow(RangeError);
    expect(() => importeConLetra(Number.MAX_SAFE_INTEGER + 2)).toThrow(RangeError);
    expect(() => importeConLetra(1e300)).toThrow(RangeError);
    expect(() => numeroALetras(10n ** 24n)).toThrow(RangeError);
    expect(() => numeroALetras(1e20)).toThrow(RangeError);
  });

  it('el máximo soportado funciona', () => {
    const r = importeConLetra('999999999999999999999999.99');
    expect(r).toMatch(/^NOVECIENTOS NOVENTA Y NUEVE MIL .* TRILLONES .* PESOS 99\/100 M\.N\.$/);
  });

  it('bigint como monto', () => {
    expect(importeConLetra(5n)).toBe('CINCO PESOS 00/100 M.N.');
  });
});

describe('negativos', () => {
  it('error por defecto', () => {
    expect(() => importeConLetra(-5)).toThrow(RangeError);
    expect(() => importeConLetra('-$5.00')).toThrow(/negativo/);
    expect(() => importeConLetra('$-5')).toThrow(RangeError);
  });
  it('opción menos', () => {
    expect(importeConLetra(-5, { negativos: 'menos' })).toBe('MENOS CINCO PESOS 00/100 M.N.');
    expect(importeConLetra(-1, { negativos: 'menos' })).toBe('MENOS UN PESO 00/100 M.N.');
    expect(importeConLetra('-1,234.50', { negativos: 'menos' })).toBe('MENOS MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.');
  });
  it('-0 y redondeos a cero no son negativos', () => {
    expect(importeConLetra(-0)).toBe('CERO PESOS 00/100 M.N.');
    expect(importeConLetra(-0.004)).toBe('CERO PESOS 00/100 M.N.');
    expect(importeConLetra('-0.00')).toBe('CERO PESOS 00/100 M.N.');
  });
});

describe('opciones', () => {
  it('unMil', () => {
    expect(importeConLetra(1000, { unMil: true })).toBe('UN MIL PESOS 00/100 M.N.');
    expect(importeConLetra(1234.5, { unMil: true })).toBe('UN MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.');
    expect(importeConLetra(2000, { unMil: true })).toBe('DOS MIL PESOS 00/100 M.N.');
    expect(importeConLetra(1001000000, { unMil: true })).toBe('UN MIL UN MILLONES DE PESOS 00/100 M.N.');
    expect(importeConLetra(1e9, { unMil: true })).toBe('UN MIL MILLONES DE PESOS 00/100 M.N.');
  });

  it('mayúsculas false', () => {
    expect(importeConLetra(1234.5, { mayusculas: false })).toBe('mil doscientos treinta y cuatro pesos 50/100 M.N.');
    expect(importeConLetra(1e6, { mayusculas: false })).toBe('un millón de pesos 00/100 M.N.');
  });

  it('centavos en letra', () => {
    expect(importeConLetra(1234.5, { centavos: 'letra' })).toBe('MIL DOSCIENTOS TREINTA Y CUATRO PESOS CON CINCUENTA CENTAVOS M.N.');
    expect(importeConLetra(1.01, { centavos: 'letra' })).toBe('UN PESO CON UN CENTAVO M.N.');
    expect(importeConLetra(1.21, { centavos: 'letra' })).toBe('UN PESO CON VEINTIÚN CENTAVOS M.N.');
    expect(importeConLetra(3, { centavos: 'letra' })).toBe('TRES PESOS M.N.');
    expect(importeConLetra(201, { centavos: 'letra' })).toBe('DOSCIENTOS UN PESOS M.N.');
    expect(importeConLetra(3.5, { centavos: 'letra', mayusculas: false })).toBe('tres pesos con cincuenta centavos M.N.');
  });

  it('sufijo', () => {
    expect(importeConLetra(5, { sufijo: false })).toBe('CINCO PESOS 00/100');
    expect(importeConLetra(5, { sufijo: 'MXN' })).toBe('CINCO PESOS 00/100 MXN');
    expect(importeConLetra(5, { sufijo: true })).toBe('CINCO PESOS 00/100 M.N.');
    expect(importeConLetra(5, { sufijo: false, centavos: 'letra' })).toBe('CINCO PESOS');
  });

  it('USD', () => {
    expect(importeConLetra(1234.5, { moneda: 'USD' })).toBe('MIL DOSCIENTOS TREINTA Y CUATRO DÓLARES 50/100 USD');
    expect(importeConLetra(1, { moneda: 'USD' })).toBe('UN DÓLAR 00/100 USD');
    expect(importeConLetra(1e6, { moneda: 'USD' })).toBe('UN MILLÓN DE DÓLARES 00/100 USD');
    expect(importeConLetra(21, { moneda: MONEDAS.USD, sufijo: false })).toBe('VEINTIÚN DÓLARES 00/100');
    expect(importeConLetra(2.02, { moneda: 'USD', centavos: 'letra', mayusculas: false })).toBe('dos dólares con dos centavos USD');
  });

  it('moneda personalizada', () => {
    const euro = { singular: 'euro', plural: 'euros', sufijo: 'EUR' };
    expect(importeConLetra(1, { moneda: euro })).toBe('UN EURO 00/100 EUR');
    expect(importeConLetra(2e6, { moneda: euro })).toBe('DOS MILLONES DE EUROS 00/100 EUR');
    const peseta = { singular: 'peseta', plural: 'pesetas', centavoSingular: 'céntimo', centavoPlural: 'céntimos', genero: 'femenino' as const };
    expect(importeConLetra(201.21, { moneda: peseta, centavos: 'letra' })).toBe('DOSCIENTAS UNA PESETAS CON VEINTIÚN CÉNTIMOS');
    expect(importeConLetra(1, { moneda: peseta })).toBe('UNA PESETA 00/100');
    expect(importeConLetra(200000, { moneda: peseta })).toBe('DOSCIENTAS MIL PESETAS 00/100');
    expect(importeConLetra(200e6, { moneda: peseta })).toBe('DOSCIENTOS MILLONES DE PESETAS 00/100');
    expect(importeConLetra(3, { moneda: { singular: 'x', plural: 'xs' } })).toBe('TRES XS 00/100');
  });

  it('moneda inválida', () => {
    expect(() => importeConLetra(1, { moneda: 'EUR' as never })).toThrow(TypeError);
    expect(() => importeConLetra(1, { moneda: {} as never })).toThrow(TypeError);
  });
});

describe('numeroALetras', () => {
  it.each<[number | bigint, string]>([
    [0, 'cero'],
    [1, 'uno'],
    [21, 'veintiuno'],
    [31, 'treinta y uno'],
    [101, 'ciento uno'],
    [100, 'cien'],
    [1000, 'mil'],
    [1234, 'mil doscientos treinta y cuatro'],
    [21000, 'veintiún mil'],
    [1000000, 'un millón'],
    [3000000, 'tres millones'],
    [1000000000, 'mil millones'],
    [1e12, 'un billón'],
    [16, 'dieciséis'],
    [22, 'veintidós'],
    [23, 'veintitrés'],
    [26, 'veintiséis'],
    [1234.99, 'mil doscientos treinta y cuatro'],
    [-5, 'menos cinco'],
    [-0.5, 'cero'],
    [12345678901234567890n, 'doce trillones trescientos cuarenta y cinco mil seiscientos setenta y ocho billones novecientos un mil doscientos treinta y cuatro millones quinientos sesenta y siete mil ochocientos noventa'],
  ])('%s', (n, esperado) => {
    expect(numeroALetras(n)).toBe(esperado);
  });

  it('apócope y género', () => {
    expect(numeroALetras(21, { apocope: true })).toBe('veintiún');
    expect(numeroALetras(1, { apocope: true })).toBe('un');
    expect(numeroALetras(1, { genero: 'femenino' })).toBe('una');
    expect(numeroALetras(21, { genero: 'femenino' })).toBe('veintiuna');
    expect(numeroALetras(500, { genero: 'femenino' })).toBe('quinientas');
    expect(numeroALetras(101, { genero: 'femenino' })).toBe('ciento una');
    expect(numeroALetras(1000, { unMil: true })).toBe('un mil');
  });

  it('cubre todas las decenas y centenas sin tildes erróneas', () => {
    for (let i = 0; i < 1000; i++) {
      const t = numeroALetras(i);
      expect(t).toMatch(/^[a-záéíóúñ ]+$/);
      expect(t).not.toMatch(/ {2}|^ | $/);
      expect(t).not.toMatch(/\bun mil\b/);
    }
  });
});

describe('endurecimiento', () => {
  it('exponentes absurdos fallan rápido con RangeError', () => {
    const t = Date.now();
    expect(() => importeConLetra('1e300000000')).toThrow(RangeError);
    expect(() => importeConLetra('1e999999999')).toThrow(RangeError);
    expect(() => importeConLetra('1e-999999999')).toThrow(RangeError);
    expect(Date.now() - t).toBeLessThan(200);
  });

  it('moneda por nombre hereda de Object.prototype: TypeError', () => {
    for (const m of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(() => importeConLetra(1, { moneda: m as never })).toThrow(/Moneda desconocida/);
    }
    expect(() => importeConLetra(1, { moneda: { singular: 'a', plural: 'b', genero: 'x' as never } })).toThrow(TypeError);
  });

  it('opciones null o undefined equivalen a {}', () => {
    expect(importeConLetra(1, null)).toBe('UN PESO 00/100 M.N.');
    expect(importeConLetra(1, undefined)).toBe('UN PESO 00/100 M.N.');
    expect(() => importeConLetra(1, 5 as never)).toThrow(TypeError);
  });

  it('valores de opciones no válidos lanzan TypeError', () => {
    expect(() => importeConLetra(1, { negativos: 'si' as never })).toThrow(/negativos/);
    expect(() => importeConLetra(1, { centavos: 'words' as never })).toThrow(/centavos/);
    expect(() => importeConLetra(1, { mayusculas: 'no' as never })).toThrow(TypeError);
    expect(() => importeConLetra(1, { unMil: 1 as never })).toThrow(TypeError);
    expect(() => importeConLetra(1, { sufijo: 3 as never })).toThrow(TypeError);
  });

  it('bigint es un monto válido', () => {
    expect(importeConLetra(5n)).toBe('CINCO PESOS 00/100 M.N.');
    expect(importeConLetra(-5n, { negativos: 'menos' })).toBe('MENOS CINCO PESOS 00/100 M.N.');
  });

  it('separadores: coma = miles, punto = decimal', () => {
    expect(importeConLetra('1,234')).toBe('MIL DOSCIENTOS TREINTA Y CUATRO PESOS 00/100 M.N.');
    expect(importeConLetra('999,999.99')).toMatch(/^NOVECIENTOS .* 99\/100/);
    expect(importeConLetra('1.234')).toBe('UN PESO 23/100 M.N.');
  });
});
