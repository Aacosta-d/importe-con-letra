import { enteroAPalabras, LIMITE, terminaEnEscala, type Genero, type OpcionesPalabras } from './palabras.js';
import { enteroAPalabrasEn } from './ingles.js';
import { normalizarMonto } from './monto.js';
import { MENSAJES, type Idioma, type Mensajes } from './mensajes.js';

export type { Genero, Idioma };

/** Texto único o por idioma: `"peso"` o `{ es: "peso", en: "peso" }`. */
export type NombreLocalizado = string | { es?: string; en?: string };

export interface Moneda {
  singular: NombreLocalizado;
  plural: NombreLocalizado;
  /** Por defecto "centavo" (en inglés, "cent"). */
  centavoSingular?: NombreLocalizado;
  /** Por defecto "centavos" (en inglés, "cents"). */
  centavoPlural?: NombreLocalizado;
  /** Texto final, por ejemplo "M.N." o "USD". Vacío u omitido: sin sufijo. */
  sufijo?: string;
  /** Género del nombre de la moneda ("una peseta"). Por defecto masculino. Solo aplica en español. */
  genero?: Genero;
}

export const MONEDAS = {
  MXN: { singular: 'peso', plural: 'pesos', sufijo: 'M.N.' },
  USD: { singular: 'dólar', plural: 'dólares', sufijo: 'USD' },
} as const satisfies Record<string, Moneda>;

/** Nombres de las monedas predefinidas cuando la salida es en inglés. */
const NOMBRES_EN: Record<keyof typeof MONEDAS, { singular: string; plural: string }> = {
  MXN: { singular: 'peso', plural: 'pesos' },
  USD: { singular: 'dollar', plural: 'dollars' },
};

export interface OpcionesImporte {
  /** Idioma de la salida: "es" (default) o "en". */
  idioma?: Idioma;
  /** "MXN" (default), "USD" o un objeto con la moneda. */
  moneda?: keyof typeof MONEDAS | Moneda;
  /** Salida en mayúsculas. Default true. El sufijo se deja tal cual. */
  mayusculas?: boolean;
  /** "numerico": "50/100" (default). "letra": "CON CINCUENTA CENTAVOS" (sin centavos no agrega nada). */
  centavos?: 'numerico' | 'letra';
  /** false omite el sufijo ("M.N."); un string lo reemplaza. Default true. */
  sufijo?: boolean | string;
  /** "UN MIL" en lugar de "MIL". Default false. Solo aplica en español. */
  unMil?: boolean;
  /** "error" (default) lanza RangeError; "menos" antepone "MENOS". */
  negativos?: 'error' | 'menos';
}

export type OpcionesNumero = Pick<OpcionesPalabras, 'genero' | 'apocope' | 'unMil'> & {
  /** Idioma de la salida: "es" (default) o "en". */
  idioma?: Idioma;
  /** Salida en mayúsculas. Default false. */
  mayusculas?: boolean;
};

// ---- API en inglés: tipos ----

export interface Currency {
  singular: NombreLocalizado;
  plural: NombreLocalizado;
  /** Default "cent" (Spanish: "centavo"). */
  centSingular?: NombreLocalizado;
  /** Default "cents" (Spanish: "centavos"). */
  centPlural?: NombreLocalizado;
  /** Trailing text such as "M.N." or "USD". Empty or omitted: no suffix. */
  suffix?: string;
  /** Grammatical gender of the currency name. Spanish output only. Default masculine. */
  gender?: 'masculine' | 'feminine';
}

export interface AmountOptions {
  /** Output language: "en" (default) or "es". */
  language?: Idioma;
  /** "MXN" (default), "USD" or a custom currency object. */
  currency?: keyof typeof MONEDAS | Currency;
  /** Uppercase output. Default true. The suffix is left as is. */
  uppercase?: boolean;
  /** "fraction": "50/100" (default). "words": "AND FIFTY CENTS" (nothing is added for zero cents). */
  cents?: 'fraction' | 'words';
  /** false drops the suffix ("M.N."); a string replaces it. Default true. */
  suffix?: boolean | string;
  /** Spanish only: "UN MIL" instead of "MIL". Default false. Ignored in English. */
  oneThousand?: boolean;
  /** "error" (default) throws RangeError; "minus" prepends "MINUS". */
  negatives?: 'error' | 'minus';
}

export interface NumberOptions {
  /** Output language: "en" (default) or "es". */
  language?: Idioma;
  /** Uppercase output. Default false. */
  uppercase?: boolean;
  /** Spanish only: "un mil" instead of "mil". */
  oneThousand?: boolean;
  /** Spanish only: "veintiún" instead of "veintiuno". */
  apocope?: boolean;
  /** Spanish only: "una", "quinientas". Default masculine. */
  gender?: 'masculine' | 'feminine';
}

// ---- Núcleo común ----

interface Resuelto {
  lang: Idioma;
  moneda: { singular: string; plural: string; centSingular: string; centPlural: string; sufijo: string; genero: Genero };
  mayusculas: boolean;
  centavos: 'numerico' | 'letra';
  sufijo: boolean | string;
  unMil: boolean;
  negativos: 'error' | 'menos';
  negHint: string;
}

/** Nombres públicos de las opciones y de los valores, por API. */
interface Spec {
  lang: Idioma;
  moneda: string;
  idioma: string;
  mayusculas: string;
  centavos: string;
  sufijo: string;
  unMil: string;
  negativos: string;
  genero: string;
  centavosValores: readonly [string, string];
  negativosValores: readonly [string, string];
  generoValores: readonly [string, string];
  campos: { singular: string; plural: string; centSingular: string; centPlural: string; sufijo: string; genero: string };
}

const SPEC_ES: Spec = {
  lang: 'es', moneda: 'moneda', idioma: 'idioma', mayusculas: 'mayusculas', centavos: 'centavos', sufijo: 'sufijo', unMil: 'unMil',
  negativos: 'negativos', genero: 'genero',
  centavosValores: ['numerico', 'letra'], negativosValores: ['error', 'menos'], generoValores: ['masculino', 'femenino'],
  campos: { singular: 'singular', plural: 'plural', centSingular: 'centavoSingular', centPlural: 'centavoPlural', sufijo: 'sufijo', genero: 'genero' },
};

const SPEC_EN: Spec = {
  lang: 'en', moneda: 'currency', idioma: 'language', mayusculas: 'uppercase', centavos: 'cents', sufijo: 'suffix', unMil: 'oneThousand',
  negativos: 'negatives', genero: 'gender',
  centavosValores: ['fraction', 'words'], negativosValores: ['error', 'minus'], generoValores: ['masculine', 'feminine'],
  campos: { singular: 'singular', plural: 'plural', centSingular: 'centSingular', centPlural: 'centPlural', sufijo: 'suffix', genero: 'gender' },
};

type Clase = 'importe' | 'numero';

/** Claves públicas válidas por clase de función, en el mismo orden para las dos APIs. */
function claves(spec: Spec, clase: Clase): string[] {
  return clase === 'importe'
    ? [spec.idioma, spec.moneda, spec.mayusculas, spec.centavos, spec.sufijo, spec.unMil, spec.negativos]
    : [spec.idioma, spec.mayusculas, spec.unMil, 'apocope', spec.genero];
}

function validarClaves(o: Record<string, unknown>, spec: Spec, clase: Clase, msg: Mensajes): void {
  const propias = claves(spec, clase);
  const otra = claves(spec === SPEC_ES ? SPEC_EN : SPEC_ES, clase);
  for (const k of Object.keys(o)) {
    if (propias.includes(k)) continue;
    const i = otra.indexOf(k);
    throw new TypeError(msg.unknownOption(k, i >= 0 ? propias[i] : undefined));
  }
}

const comillas = (vals: readonly unknown[]): string => vals.map((v) => `"${String(v)}"`).join(', ');

/** Lee el idioma antes que nada: los demás errores salen en ese idioma. */
function leerIdioma(o: Record<string, unknown>, spec: Spec): Idioma {
  const l = o[spec.idioma];
  if (l === undefined) return spec.lang;
  if (l !== 'es' && l !== 'en') {
    throw new TypeError(MENSAJES[spec.lang].optionInvalid(spec.idioma, l, comillas(['es', 'en'])));
  }
  return l;
}

function leerObjeto(opciones: unknown, spec: Spec): Record<string, unknown> {
  if (opciones === null || opciones === undefined) return {};
  if (typeof opciones !== 'object') throw new TypeError(MENSAJES[spec.lang].optionsObject);
  return opciones as Record<string, unknown>;
}

function enumerada(o: Record<string, unknown>, nombre: string, validos: readonly string[], msg: Mensajes): string | undefined {
  const v = o[nombre];
  if (v === undefined) return undefined;
  if (!validos.includes(v as string)) throw new TypeError(msg.optionInvalid(nombre, v, comillas(validos)));
  return v as string;
}

function booleana(o: Record<string, unknown>, nombre: string, msg: Mensajes): boolean | undefined {
  const v = o[nombre];
  if (v === undefined) return undefined;
  if (typeof v !== 'boolean') throw new TypeError(msg.optionBoolean(nombre));
  return v;
}

function nombreLocal(v: unknown, lang: Idioma, campo: string, requerido: boolean, hint: string, msg: Mensajes): string | undefined {
  if (v === undefined) {
    if (requerido) throw new TypeError(msg.customCurrency(hint));
    return undefined;
  }
  if (typeof v === 'string') return v;
  if (v && typeof v === 'object') {
    const t = (v as Record<string, unknown>)[lang];
    if (typeof t === 'string') return t;
    throw new TypeError(msg.missingName(campo));
  }
  throw new TypeError(msg.customCurrency(hint));
}

function resolverMoneda(m: unknown, monedaKey: string, lang: Idioma, spec: Spec, msg: Mensajes): Resuelto['moneda'] {
  const c = spec.campos;
  const hint = `{ ${c.singular}, ${c.plural} }`;
  const porDefecto = {
    centSingular: lang === 'en' ? 'cent' : 'centavo',
    centPlural: lang === 'en' ? 'cents' : 'centavos',
  };
  if (m === undefined) m = 'MXN';
  if (typeof m === 'string') {
    if (!Object.hasOwn(MONEDAS, m)) throw new TypeError(msg.unknownCurrency(m, hint));
    const k = m as keyof typeof MONEDAS;
    const nombres = lang === 'en' ? NOMBRES_EN[k] : MONEDAS[k];
    return { ...nombres, ...porDefecto, sufijo: MONEDAS[k].sufijo, genero: 'masculino' };
  }
  const o = m as Record<string, unknown> | null;
  if (!o || typeof o !== 'object') throw new TypeError(msg.customCurrency(hint));
  const singular = nombreLocal(o[c.singular], lang, c.singular, true, hint, msg) as string;
  const plural = nombreLocal(o[c.plural], lang, c.plural, true, hint, msg) as string;
  const centSingular = nombreLocal(o[c.centSingular], lang, c.centSingular, false, hint, msg) ?? porDefecto.centSingular;
  const centPlural = nombreLocal(o[c.centPlural], lang, c.centPlural, false, hint, msg) ?? porDefecto.centPlural;
  const g = o[c.genero];
  if (g !== undefined && !spec.generoValores.includes(g as string)) {
    throw new TypeError(msg.badGender(`${monedaKey}.${c.genero}`, g, comillas(spec.generoValores)));
  }
  return {
    singular,
    plural,
    centSingular,
    centPlural,
    sufijo: typeof o[c.sufijo] === 'string' ? (o[c.sufijo] as string) : '',
    genero: g === spec.generoValores[1] ? 'femenino' : 'masculino',
  };
}

function resolverOpciones(opciones: unknown, monedaKey: string, spec: Spec): Resuelto {
  const o = leerObjeto(opciones, spec);
  const lang = leerIdioma(o, spec);
  const msg = MENSAJES[lang];
  validarClaves(o, spec, 'importe', msg);
  const cent = enumerada(o, spec.centavos, spec.centavosValores, msg);
  const neg = enumerada(o, spec.negativos, spec.negativosValores, msg);
  const mayusculas = booleana(o, spec.mayusculas, msg);
  const unMil = booleana(o, spec.unMil, msg);
  const sufijo = o[spec.sufijo];
  if (sufijo !== undefined && typeof sufijo !== 'boolean' && typeof sufijo !== 'string') {
    throw new TypeError(msg.optionBoolOrString(spec.sufijo));
  }
  return {
    lang,
    moneda: resolverMoneda(o[monedaKey], monedaKey, lang, spec, msg),
    mayusculas: mayusculas ?? true,
    centavos: cent === spec.centavosValores[1] ? 'letra' : 'numerico',
    sufijo: sufijo ?? true,
    unMil: unMil ?? false,
    negativos: neg === spec.negativosValores[1] ? 'menos' : 'error',
    negHint: `{ ${spec.negativos}: "${spec.negativosValores[1]}" }`,
  };
}

function convertirImporte(monto: unknown, r: Resuelto): string {
  const en = r.lang === 'en';
  const msg = MENSAJES[r.lang];
  const { negativo, enteros, centavos } = normalizarMonto(monto, r.lang);

  if (enteros >= LIMITE) throw new RangeError(msg.amountOutOfRange);
  if (negativo && r.negativos !== 'menos') throw new RangeError(msg.amountNegative(r.negHint));

  const { moneda } = r;
  const palabras = en ? enteroAPalabrasEn(enteros) : enteroAPalabras(enteros, { genero: moneda.genero, apocope: true, unMil: r.unMil });
  const plural = !en && terminaEnEscala(enteros) ? `de ${moneda.plural}` : moneda.plural;
  const nombre = enteros === 1n ? moneda.singular : plural;

  let texto = `${negativo ? (en ? 'minus' : 'menos') + ' ' : ''}${palabras} ${nombre}`;
  if (r.centavos === 'letra') {
    if (centavos > 0) {
      const letras = en ? enteroAPalabrasEn(BigInt(centavos)) : enteroAPalabras(BigInt(centavos), { apocope: true });
      texto += ` ${en ? 'and' : 'con'} ${letras} ${centavos === 1 ? moneda.centSingular : moneda.centPlural}`;
    }
  } else {
    texto += ` ${String(centavos).padStart(2, '0')}/100`;
  }
  if (r.mayusculas) texto = texto.toUpperCase();

  const sfx = r.sufijo === false ? '' : typeof r.sufijo === 'string' ? r.sufijo : moneda.sufijo;
  return sfx ? `${texto} ${sfx}` : texto;
}

function convertirNumero(n: unknown, o: unknown, spec: Spec): string {
  const obj = leerObjeto(o, spec);
  const lang = leerIdioma(obj, spec);
  const msg = MENSAJES[lang];
  validarClaves(obj, spec, 'numero', msg);
  const mayusculas = booleana(obj, spec.mayusculas, msg) ?? false;
  const unMil = booleana(obj, spec.unMil, msg);
  const apocope = booleana(obj, 'apocope', msg);
  const gen = enumerada(obj, spec.genero, spec.generoValores, msg);

  let valor: bigint;
  if (typeof n === 'bigint') {
    valor = n;
  } else if (typeof n === 'number') {
    if (!Number.isFinite(n)) throw new TypeError(msg.numberNotFinite(n));
    if (Math.abs(n) > Number.MAX_SAFE_INTEGER) throw new RangeError(msg.numberUnsafe);
    valor = BigInt(Math.trunc(n));
  } else {
    throw new TypeError(msg.numberType(typeof n));
  }
  const abs = valor < 0n ? -valor : valor;
  if (abs >= LIMITE) throw new RangeError(msg.numberOutOfRange);
  const palabras = lang === 'en'
    ? enteroAPalabrasEn(abs)
    : enteroAPalabras(abs, { genero: gen === spec.generoValores[1] ? 'femenino' : 'masculino', apocope, unMil });
  const texto = valor < 0n ? `${lang === 'en' ? 'minus' : 'menos'} ${palabras}` : palabras;
  return mayusculas ? texto.toUpperCase() : texto;
}

// ---- API pública ----

/**
 * Importe con letra: "UN MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N."
 * Con `{ idioma: 'en' }`: "ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS 50/100 M.N."
 */
export function importeConLetra(monto: number | string | bigint, opciones: OpcionesImporte | null = {}): string {
  return convertirImporte(monto, resolverOpciones(opciones, 'moneda', SPEC_ES));
}

/**
 * Parte entera en palabras, sin sustantivo: "mil doscientos treinta y cuatro", "veintiuno".
 * Acepta negativos ("menos cinco"). Los decimales de un number se truncan.
 */
export function numeroALetras(n: number | bigint, opciones: OpcionesNumero = {}): string {
  return convertirNumero(n, opciones, SPEC_ES);
}

/**
 * English alias of `importeConLetra`: "ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS 50/100 M.N."
 */
export function amountToWords(amount: number | string | bigint, options: AmountOptions | null = {}): string {
  return convertirImporte(amount, resolverOpciones(options, 'currency', SPEC_EN));
}

/**
 * English alias of `numeroALetras`: integer part in words, no currency noun.
 * Negative numbers read "minus five". The decimals of a number are truncated.
 */
export function numberToWords(n: number | bigint, options: NumberOptions = {}): string {
  return convertirNumero(n, options, SPEC_EN);
}
