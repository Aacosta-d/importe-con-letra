/** Conversión de enteros a palabras en español (escala larga). */

export type Genero = 'masculino' | 'femenino';

export interface OpcionesPalabras {
  /** Género del sustantivo que sigue: afecta "uno/una" y "doscientos/doscientas". */
  genero?: Genero;
  /** Apocopa la unidad final ("un peso", "veintiún pesos") en vez de "uno"/"veintiuno". */
  apocope?: boolean;
  /** Dice "un mil" en lugar de "mil". */
  unMil?: boolean;
}

/** Límite exclusivo: 10^24 (hasta "novecientos noventa y nueve mil ... trillones"). */
export const LIMITE = 10n ** 24n;

const UNIDADES = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete',
  'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés',
  'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
];
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CENTENAS = [
  '', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos',
  'seiscientos', 'setecientos', 'ochocientos', 'novecientos',
];

/** Forma de "uno" según se necesite: sola, apocopada o femenina. */
type FormaUno = 'uno' | 'un' | 'una';

function ajustarUno(palabra: string, forma: FormaUno): string {
  if (forma === 'uno' || !palabra.endsWith('uno')) return palabra;
  const base = palabra.slice(0, -'uno'.length);
  // "veintiuno" -> "veintiún" / "veintiuna"; "treinta y uno" -> "treinta y un"
  if (palabra === 'veintiuno') return forma === 'un' ? 'veintiún' : 'veintiuna';
  return base + (forma === 'un' ? 'un' : 'una');
}

/** 1..999 */
function centenas(n: number, forma: FormaUno, femenino: boolean): string {
  if (n === 100) return 'cien';
  const c = Math.floor(n / 100);
  const resto = n % 100;
  const partes: string[] = [];
  if (c > 0) {
    let w = CENTENAS[c] as string;
    if (femenino && c !== 1) w = w.replace(/ientos$/, 'ientas');
    partes.push(w);
  }
  if (resto > 0) partes.push(decenas(resto, forma));
  return partes.join(' ');
}

/** 1..99 */
function decenas(n: number, forma: FormaUno): string {
  if (n < 30) return ajustarUno(UNIDADES[n] as string, forma);
  const d = Math.floor(n / 10);
  const u = n % 10;
  const base = DECENAS[d] as string;
  return u === 0 ? base : `${base} y ${ajustarUno(UNIDADES[u] as string, forma)}`;
}

/** 1..999999 */
function bloque(n: number, forma: FormaUno, femenino: boolean, unMil: boolean): string {
  const miles = Math.floor(n / 1000);
  const resto = n % 1000;
  const partes: string[] = [];
  if (miles > 0) {
    if (miles === 1) partes.push(unMil ? 'un mil' : 'mil');
    else partes.push(`${centenas(miles, 'un', femenino)} mil`);
  }
  if (resto > 0) partes.push(centenas(resto, forma, femenino));
  return partes.join(' ');
}

const ESCALAS: Array<[string, string]> = [
  ['', ''],
  ['millón', 'millones'],
  ['billón', 'billones'],
  ['trillón', 'trillones'],
];

/**
 * Entero (0 <= n < 10^24) a palabras, sin signo.
 * Devuelve también si el número termina en una escala ("millón"),
 * que es cuando el español pide "de" antes del sustantivo.
 */
export function enteroAPalabras(
  n: bigint,
  { genero = 'masculino', apocope = false, unMil = false }: OpcionesPalabras = {},
): string {
  if (n < 0n || n >= LIMITE) throw new RangeError('El número está fuera de rango (máximo 999 999 ... trillones, < 10^24).');
  if (n === 0n) return 'cero';
  const femenino = genero === 'femenino';
  const formaFinal: FormaUno = femenino ? 'una' : apocope ? 'un' : 'uno';
  const MILLON = 1000000n;
  const grupos: number[] = [];
  let resto = n;
  while (resto > 0n) {
    grupos.push(Number(resto % MILLON));
    resto /= MILLON;
  }
  const partes: string[] = [];
  for (let i = grupos.length - 1; i >= 0; i--) {
    const g = grupos[i] as number;
    if (g === 0) continue;
    if (i === 0) {
      partes.push(bloque(g, formaFinal, femenino, unMil));
    } else {
      const [sing, plur] = ESCALAS[i] as [string, string];
      // Antes de "millón" siempre masculino y apocopado: "un millón", "doscientos millones".
      const texto = g === 1 ? 'un' : bloque(g, 'un', false, unMil);
      partes.push(`${texto} ${g === 1 ? sing : plur}`);
    }
  }
  return partes.join(' ');
}

/** True si el entero termina en una escala (millón, billón...) y no tiene resto: "un millón de ...". */
export function terminaEnEscala(n: bigint): boolean {
  return n >= 1000000n && n % 1000000n === 0n;
}
