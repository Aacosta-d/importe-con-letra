import { describe, expect, it } from 'vitest';
import { amountToWords, importeConLetra, numberToWords, numeroALetras } from '../src/index.js';

describe('importeConLetra con idioma "en": tabla de casos', () => {
  const casos: Array<[number | string | bigint, string]> = [
    [0, 'ZERO PESOS 00/100 M.N.'],
    [1, 'ONE PESO 00/100 M.N.'],
    [2, 'TWO PESOS 00/100 M.N.'],
    [13, 'THIRTEEN PESOS 00/100 M.N.'],
    [19, 'NINETEEN PESOS 00/100 M.N.'],
    [20, 'TWENTY PESOS 00/100 M.N.'],
    [21, 'TWENTY-ONE PESOS 00/100 M.N.'],
    [45, 'FORTY-FIVE PESOS 00/100 M.N.'],
    [99, 'NINETY-NINE PESOS 00/100 M.N.'],
    [100, 'ONE HUNDRED PESOS 00/100 M.N.'],
    [101, 'ONE HUNDRED ONE PESOS 00/100 M.N.'],
    [115, 'ONE HUNDRED FIFTEEN PESOS 00/100 M.N.'],
    [999, 'NINE HUNDRED NINETY-NINE PESOS 00/100 M.N.'],
    [1000, 'ONE THOUSAND PESOS 00/100 M.N.'],
    [1001, 'ONE THOUSAND ONE PESOS 00/100 M.N.'],
    [1234.5, 'ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS 50/100 M.N.'],
    [21000, 'TWENTY-ONE THOUSAND PESOS 00/100 M.N.'],
    [100000, 'ONE HUNDRED THOUSAND PESOS 00/100 M.N.'],
    [1000000, 'ONE MILLION PESOS 00/100 M.N.'],
    [1000001, 'ONE MILLION ONE PESOS 00/100 M.N.'],
    [2000000, 'TWO MILLION PESOS 00/100 M.N.'],
    [1e9, 'ONE BILLION PESOS 00/100 M.N.'],
    [1e12, 'ONE TRILLION PESOS 00/100 M.N.'],
    ['1000000000000000', 'ONE QUADRILLION PESOS 00/100 M.N.'],
    ['1000000000000000000', 'ONE QUINTILLION PESOS 00/100 M.N.'],
    ['1000000000000000000000', 'ONE SEXTILLION PESOS 00/100 M.N.'],
    [
      '999999999999999999999',
      'NINE HUNDRED NINETY-NINE QUINTILLION NINE HUNDRED NINETY-NINE QUADRILLION NINE HUNDRED NINETY-NINE TRILLION NINE HUNDRED NINETY-NINE BILLION NINE HUNDRED NINETY-NINE MILLION NINE HUNDRED NINETY-NINE THOUSAND NINE HUNDRED NINETY-NINE PESOS 00/100 M.N.',
    ],
    [
      999999999999999999999999n,
      'NINE HUNDRED NINETY-NINE SEXTILLION NINE HUNDRED NINETY-NINE QUINTILLION NINE HUNDRED NINETY-NINE QUADRILLION NINE HUNDRED NINETY-NINE TRILLION NINE HUNDRED NINETY-NINE BILLION NINE HUNDRED NINETY-NINE MILLION NINE HUNDRED NINETY-NINE THOUSAND NINE HUNDRED NINETY-NINE PESOS 00/100 M.N.',
    ],
    [1000000000, 'ONE BILLION PESOS 00/100 M.N.'],
    ['1,000,100', 'ONE MILLION ONE HUNDRED PESOS 00/100 M.N.'],
    [0.01, 'ZERO PESOS 01/100 M.N.'],
    [1.005, 'ONE PESO 01/100 M.N.'],
    [0.1 + 0.2, 'ZERO PESOS 30/100 M.N.'],
    [2.999, 'THREE PESOS 00/100 M.N.'],
    ['$1,234.50', 'ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS 50/100 M.N.'],
  ];
  it.each(casos)('%s', (monto, esperado) => {
    expect(importeConLetra(monto, { idioma: 'en' })).toBe(esperado);
    expect(amountToWords(monto)).toBe(esperado);
  });
});

describe('inglés: opciones', () => {
  it('monedas', () => {
    expect(amountToWords(1, { currency: 'USD' })).toBe('ONE DOLLAR 00/100 USD');
    expect(amountToWords(2500.75, { currency: 'USD' })).toBe('TWO THOUSAND FIVE HUNDRED DOLLARS 75/100 USD');
    expect(importeConLetra(2, { idioma: 'en', moneda: 'USD' })).toBe('TWO DOLLARS 00/100 USD');
  });
  it('moneda personalizada: único singular/plural y por idioma', () => {
    const euro = { singular: 'euro', plural: 'euros', suffix: 'EUR' };
    expect(amountToWords(1, { currency: euro })).toBe('ONE EURO 00/100 EUR');
    expect(amountToWords(3, { currency: euro, language: 'es' })).toBe('TRES EUROS 00/100 EUR');
    const bi = { singular: { es: 'libra', en: 'pound' }, plural: { es: 'libras', en: 'pounds' } };
    expect(amountToWords(2, { currency: bi })).toBe('TWO POUNDS 00/100');
    expect(amountToWords(2, { currency: bi, language: 'es' })).toBe('DOS LIBRAS 00/100');
    expect(importeConLetra(1, { idioma: 'en', moneda: { singular: { en: 'pound' }, plural: { en: 'pounds' }, sufijo: 'GBP' } })).toBe('ONE POUND 00/100 GBP');
    expect(() => amountToWords(1, { currency: { singular: { es: 'libra' }, plural: 'libras' } })).toThrow(TypeError);
  });
  it('centavos en palabras', () => {
    expect(amountToWords(1234.5, { cents: 'words' })).toBe('ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS AND FIFTY CENTS M.N.');
    expect(amountToWords(5.01, { cents: 'words' })).toBe('FIVE PESOS AND ONE CENT M.N.');
    expect(amountToWords(5, { cents: 'words' })).toBe('FIVE PESOS M.N.');
    expect(amountToWords(5.25, { cents: 'words', uppercase: false })).toBe('five pesos and twenty-five cents M.N.');
    const c = { singular: 'euro', plural: 'euros', centSingular: 'cent', centPlural: 'cents' };
    expect(amountToWords(2.02, { currency: c, cents: 'words' })).toBe('TWO EUROS AND TWO CENTS');
  });
  it('mayúsculas y minúsculas', () => {
    expect(amountToWords(21.5, { uppercase: false })).toBe('twenty-one pesos 50/100 M.N.');
    expect(importeConLetra(21.5, { idioma: 'en', mayusculas: false })).toBe('twenty-one pesos 50/100 M.N.');
  });
  it('sufijo', () => {
    expect(amountToWords(5, { suffix: false })).toBe('FIVE PESOS 00/100');
    expect(amountToWords(5, { suffix: 'MXN' })).toBe('FIVE PESOS 00/100 MXN');
  });
  it('negativos', () => {
    expect(amountToWords(-5, { negatives: 'minus' })).toBe('MINUS FIVE PESOS 00/100 M.N.');
    expect(amountToWords('-0.004')).toBe('ZERO PESOS 00/100 M.N.');
    expect(importeConLetra(-1, { idioma: 'en', negativos: 'menos' })).toBe('MINUS ONE PESO 00/100 M.N.');
  });
  it('oneThousand, apocope y gender se ignoran en inglés', () => {
    expect(amountToWords(1000, { oneThousand: true })).toBe('ONE THOUSAND PESOS 00/100 M.N.');
    expect(importeConLetra(1000, { idioma: 'en', unMil: true })).toBe('ONE THOUSAND PESOS 00/100 M.N.');
    expect(numberToWords(21, { apocope: true, gender: 'feminine', oneThousand: true })).toBe('twenty-one');
    expect(numeroALetras(21, { idioma: 'en', apocope: true, genero: 'femenino' })).toBe('twenty-one');
    expect(amountToWords(1, { currency: { singular: 'peseta', plural: 'pesetas', gender: 'feminine' } })).toBe('ONE PESETA 00/100');
  });
});

describe('numberToWords y numeroALetras con idioma', () => {
  it('inglés', () => {
    expect(numberToWords(0)).toBe('zero');
    expect(numberToWords(1234)).toBe('one thousand two hundred thirty-four');
    expect(numberToWords(1000000)).toBe('one million');
    expect(numberToWords(-5)).toBe('minus five');
    expect(numberToWords(1234.9)).toBe('one thousand two hundred thirty-four');
    expect(numberToWords(10n ** 21n)).toBe('one sextillion');
    expect(numberToWords(42, { uppercase: true })).toBe('FORTY-TWO');
    expect(numeroALetras(42, { idioma: 'en' })).toBe('forty-two');
  });
  it('español mediante el alias', () => {
    expect(numberToWords(21, { language: 'es' })).toBe('veintiuno');
    expect(numberToWords(21, { language: 'es', apocope: true })).toBe('veintiún');
    expect(numberToWords(500, { language: 'es', gender: 'feminine' })).toBe('quinientas');
    expect(numberToWords(1000, { language: 'es', oneThousand: true })).toBe('un mil');
    expect(numberToWords(-5, { language: 'es' })).toBe('menos cinco');
    expect(numeroALetras(5, { mayusculas: true })).toBe('CINCO');
  });
});

describe('alias amountToWords en español', () => {
  it('equivale a importeConLetra', () => {
    expect(amountToWords(1234.5, { language: 'es' })).toBe(importeConLetra(1234.5));
    expect(amountToWords(1000, { language: 'es', oneThousand: true })).toBe('UN MIL PESOS 00/100 M.N.');
    expect(amountToWords(1000000, { language: 'es' })).toBe('UN MILLÓN DE PESOS 00/100 M.N.');
    expect(amountToWords(5.01, { language: 'es', cents: 'words', uppercase: false })).toBe('cinco pesos con un centavo M.N.');
    expect(amountToWords(-5, { language: 'es', negatives: 'minus' })).toBe('MENOS CINCO PESOS 00/100 M.N.');
    expect(amountToWords(1, { language: 'es', currency: { singular: 'peseta', plural: 'pesetas', gender: 'feminine' } })).toBe('UNA PESETA 00/100');
  });
  it('idioma en español con función en español por defecto', () => {
    expect(importeConLetra(1, { idioma: 'es' })).toBe('UN PESO 00/100 M.N.');
  });
});

describe('errores bilingües', () => {
  it('inglés: mismos tipos, mensaje en inglés', () => {
    expect(() => amountToWords(NaN)).toThrow(TypeError);
    expect(() => amountToWords(NaN)).toThrow(/finite/);
    expect(() => amountToWords('abc')).toThrow(/Invalid amount/);
    expect(() => amountToWords(null as never)).toThrow(/null/);
    expect(() => amountToWords(-5)).toThrow(RangeError);
    expect(() => amountToWords(-5)).toThrow(/negatives: "minus"/);
    expect(() => amountToWords('1000000000000000000000000')).toThrow(RangeError);
    expect(() => amountToWords('1000000000000000000000000')).toThrow(/out of range/);
    expect(() => amountToWords(Number.MAX_SAFE_INTEGER + 2)).toThrow(/MAX_SAFE_INTEGER/);
    expect(() => amountToWords('1e999999999')).toThrow(RangeError);
    expect(() => amountToWords(1, { currency: 'EUR' as never })).toThrow(/Unknown currency/);
    expect(() => amountToWords(1, { currency: {} as never })).toThrow(/custom currency/);
    expect(() => amountToWords(1, { currency: { singular: 'a', plural: 'b', gender: 'x' as never } })).toThrow(/currency\.gender/);
    expect(() => amountToWords(1, { cents: 'numerico' as never })).toThrow(/"cents"/);
    expect(() => amountToWords(1, { negatives: 'menos' as never })).toThrow(/"negatives"/);
    expect(() => amountToWords(1, { uppercase: 'no' as never })).toThrow(/boolean/);
    expect(() => amountToWords(1, { suffix: 3 as never })).toThrow(/boolean or a string/);
    expect(() => amountToWords(1, 5 as never)).toThrow(/Options must be an object/);
    expect(() => amountToWords(1, { language: 'fr' as never })).toThrow(TypeError);
    expect(() => numberToWords(NaN)).toThrow(/finite/);
    expect(() => numberToWords('5' as never)).toThrow(/Expected a number or bigint/);
    expect(() => numberToWords(1e20)).toThrow(RangeError);
    expect(() => numberToWords(10n ** 24n)).toThrow(/out of range/);
  });
  it('mensaje según la opción de idioma', () => {
    expect(() => importeConLetra(NaN, { idioma: 'en' })).toThrow(/finite number/);
    expect(() => importeConLetra(-5, { idioma: 'en' })).toThrow(/negativos: "menos"/);
    expect(() => amountToWords(NaN, { language: 'es' })).toThrow(/finito/);
    expect(() => numberToWords(NaN, { language: 'es' })).toThrow(/finito/);
    expect(() => numeroALetras(NaN)).toThrow(/finito/);
    expect(() => importeConLetra(1, { idioma: 'fr' as never })).toThrow(TypeError);
  });
});

describe('claves de opciones desconocidas', () => {
  it('sugiere la equivalente de la otra API', () => {
    expect(() => amountToWords(5, { moneda: 'USD' } as never)).toThrow(TypeError);
    expect(() => amountToWords(5, { moneda: 'USD' } as never)).toThrow('Unknown option "moneda". Did you mean "currency"?');
    expect(() => importeConLetra(5, { currency: 'USD' } as never)).toThrow('Opción desconocida "currency". ¿Quisiste decir "moneda"?');
    expect(() => numberToWords(5, { genero: 'femenino' } as never)).toThrow('Did you mean "gender"?');
    expect(() => numeroALetras(5, { gender: 'feminine' } as never)).toThrow('¿Quisiste decir "genero"?');
  });
  it('sin equivalente, solo avisa', () => {
    expect(() => amountToWords(5, { foo: 1 } as never)).toThrow('Unknown option "foo".');
    expect(() => importeConLetra(5, { foo: 1 } as never)).toThrow('Opción desconocida "foo".');
    expect(() => importeConLetra(5, { apocope: true } as never)).toThrow(/desconocida "apocope"/);
  });
  it('el mensaje sigue la opción de idioma', () => {
    expect(() => importeConLetra(5, { idioma: 'en', currency: 'USD' } as never)).toThrow('Unknown option "currency". Did you mean "moneda"?');
  });
});

describe('nombres de moneda por idioma', () => {
  it('falta el idioma activo en singular, plural o centavos', () => {
    expect(() => amountToWords(1, { currency: { singular: { es: 'libra' }, plural: 'pounds' } })).toThrow('The custom currency has no English name for "singular"');
    expect(() => amountToWords(1, { currency: { singular: 'pound', plural: { es: 'libras' } } })).toThrow(/for "plural"/);
    expect(() => amountToWords(1, { currency: { singular: 'a', plural: 'b', centSingular: { es: 'x' } } })).toThrow(/for "centSingular"/);
    expect(() => amountToWords(1, { currency: { singular: 'a', plural: 'b', centPlural: { es: 'x' } } })).toThrow(TypeError);
    expect(() => importeConLetra(1, { moneda: { singular: { en: 'a' }, plural: 'b' } })).toThrow('La moneda personalizada no tiene nombre en español para "singular"');
    expect(() => importeConLetra(1, { moneda: { singular: 'a', plural: 'b', centavoPlural: { en: 'x' } } })).toThrow(/centavoPlural/);
  });
});
