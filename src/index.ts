import { enteroAPalabras, LIMITE, terminaEnEscala, type Genero, type OpcionesPalabras } from './palabras.js';
import { normalizarMonto } from './monto.js';

export type { Genero };

export interface Moneda {
  singular: string;
  plural: string;
  /** Por defecto "centavo". */
  centavoSingular?: string;
  /** Por defecto "centavos". */
  centavoPlural?: string;
  /** Texto final, por ejemplo "M.N." o "USD". Vacío u omitido: sin sufijo. */
  sufijo?: string;
  /** Género del nombre de la moneda ("una peseta"). Por defecto masculino. */
  genero?: Genero;
}

export const MONEDAS = {
  MXN: { singular: 'peso', plural: 'pesos', sufijo: 'M.N.' },
  USD: { singular: 'dólar', plural: 'dólares', sufijo: 'USD' },
} as const satisfies Record<string, Moneda>;

export interface OpcionesImporte {
  /** "MXN" (default), "USD" o un objeto con la moneda. */
  moneda?: keyof typeof MONEDAS | Moneda;
  /** Salida en mayúsculas. Default true. El sufijo se deja tal cual. */
  mayusculas?: boolean;
  /** "numerico": "50/100" (default). "letra": "CON CINCUENTA CENTAVOS" (sin centavos no agrega nada). */
  centavos?: 'numerico' | 'letra';
  /** false omite el sufijo ("M.N."); un string lo reemplaza. Default true. */
  sufijo?: boolean | string;
  /** "UN MIL" en lugar de "MIL". Default false. */
  unMil?: boolean;
  /** "error" (default) lanza RangeError; "menos" antepone "MENOS". */
  negativos?: 'error' | 'menos';
}

function resolverMoneda(m: OpcionesImporte['moneda']): Moneda {
  if (m === undefined) return MONEDAS.MXN;
  if (typeof m === 'string') {
    const preset = Object.hasOwn(MONEDAS, m) ? (MONEDAS as Record<string, Moneda>)[m] : undefined;
    if (!preset) throw new TypeError(`Moneda desconocida: "${m}". Usa "MXN", "USD" o un objeto { singular, plural }.`);
    return preset;
  }
  if (!m || typeof m.singular !== 'string' || typeof m.plural !== 'string') {
    throw new TypeError('La moneda personalizada necesita { singular, plural }.');
  }
  if (m.genero !== undefined && m.genero !== 'masculino' && m.genero !== 'femenino') {
    throw new TypeError(`moneda.genero no válido: ${String(m.genero)}. Usa "masculino" o "femenino".`);
  }
  return m;
}

function validarOpciones(o: OpcionesImporte): void {
  if (typeof o !== 'object') throw new TypeError('Las opciones deben ser un objeto.');
  const enumeradas: Array<[string, unknown, unknown[]]> = [
    ['centavos', o.centavos, ['numerico', 'letra']],
    ['negativos', o.negativos, ['error', 'menos']],
  ];
  for (const [nombre, valor, validos] of enumeradas) {
    if (valor !== undefined && !validos.includes(valor)) {
      throw new TypeError(`Opción "${nombre}" no válida: ${String(valor)}. Valores: ${validos.map((v) => `"${String(v)}"`).join(', ')}.`);
    }
  }
  for (const nombre of ['mayusculas', 'unMil'] as const) {
    if (o[nombre] !== undefined && typeof o[nombre] !== 'boolean') {
      throw new TypeError(`Opción "${nombre}" debe ser boolean.`);
    }
  }
  if (o.sufijo !== undefined && typeof o.sufijo !== 'boolean' && typeof o.sufijo !== 'string') {
    throw new TypeError('Opción "sufijo" debe ser boolean o string.');
  }
}

/**
 * Importe con letra: "UN MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N."
 */
export function importeConLetra(monto: number | string | bigint, opciones: OpcionesImporte | null = {}): string {
  const { mayusculas = true, centavos: formato = 'numerico', sufijo = true, unMil = false, negativos = 'error' } = opciones ?? {};
  validarOpciones(opciones ?? {});
  const moneda = resolverMoneda((opciones ?? {}).moneda);
  const { negativo, enteros, centavos } = normalizarMonto(monto);

  if (enteros >= LIMITE) throw new RangeError('El monto está fuera de rango (debe ser menor a 10^24).');
  if (negativo && negativos !== 'menos') {
    throw new RangeError('El monto es negativo. Usa { negativos: "menos" } si quieres permitirlo.');
  }

  const genero = moneda.genero ?? 'masculino';
  const palabras = enteroAPalabras(enteros, { genero, apocope: true, unMil });
  const nombre = enteros === 1n ? moneda.singular : (terminaEnEscala(enteros) ? 'de ' : '') + moneda.plural;

  let texto = `${negativo ? 'menos ' : ''}${palabras} ${nombre}`;
  if (formato === 'letra') {
    const cs = moneda.centavoSingular ?? 'centavo';
    const cp = moneda.centavoPlural ?? 'centavos';
    const letras = enteroAPalabras(BigInt(centavos), { apocope: true });
    if (centavos > 0) texto += ` con ${letras} ${centavos === 1 ? cs : cp}`;
  } else {
    texto += ` ${String(centavos).padStart(2, '0')}/100`;
  }
  if (mayusculas) texto = texto.toUpperCase();

  const sfx = sufijo === false ? '' : typeof sufijo === 'string' ? sufijo : (moneda.sufijo ?? '');
  return sfx ? `${texto} ${sfx}` : texto;
}

/**
 * Parte entera en palabras, sin sustantivo: "mil doscientos treinta y cuatro", "veintiuno".
 * Acepta negativos ("menos cinco"). Los decimales de un number se truncan.
 */
export function numeroALetras(
  n: number | bigint,
  opciones: Pick<OpcionesPalabras, 'genero' | 'apocope' | 'unMil'> = {},
): string {
  let valor: bigint;
  if (typeof n === 'bigint') {
    valor = n;
  } else if (typeof n === 'number') {
    if (!Number.isFinite(n)) throw new TypeError(`Se esperaba un número finito, se recibió ${n}.`);
    if (Math.abs(n) > Number.MAX_SAFE_INTEGER) {
      throw new RangeError('El número supera Number.MAX_SAFE_INTEGER. Pásalo como bigint.');
    }
    valor = BigInt(Math.trunc(n));
  } else {
    throw new TypeError(`Se esperaba number o bigint, se recibió ${typeof n}.`);
  }
  const abs = valor < 0n ? -valor : valor;
  const texto = enteroAPalabras(abs, opciones);
  return valor < 0n ? `menos ${texto}` : texto;
}
