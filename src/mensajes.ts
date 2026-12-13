/** Mensajes de error en español e inglés. */

export type Idioma = 'es' | 'en';

export interface Mensajes {
  optionsObject: string;
  optionInvalid(nombre: string, valor: unknown, validos: string): string;
  optionBoolean(nombre: string): string;
  optionBoolOrString(nombre: string): string;
  unknownCurrency(valor: string, hint: string): string;
  customCurrency(hint: string): string;
  missingName(campo: string): string;
  unknownOption(nombre: string, sugerencia?: string): string;
  badGender(campo: string, valor: unknown, validos: string): string;
  amountNotFinite(valor: number): string;
  amountUnsafe: string;
  amountType(tipo: string): string;
  amountInvalid(valor: string): string;
  amountDoubleSign(valor: string): string;
  exponent(texto: string, max: number): string;
  amountOutOfRange: string;
  amountNegative(hint: string): string;
  numberNotFinite(valor: number): string;
  numberUnsafe: string;
  numberType(tipo: string): string;
  numberOutOfRange: string;
}

const es: Mensajes = {
  optionsObject: 'Las opciones deben ser un objeto.',
  optionInvalid: (n, v, vals) => `Opción "${n}" no válida: ${String(v)}. Valores: ${vals}.`,
  optionBoolean: (n) => `Opción "${n}" debe ser boolean.`,
  optionBoolOrString: (n) => `Opción "${n}" debe ser boolean o string.`,
  unknownCurrency: (m, hint) => `Moneda desconocida: "${m}". Usa "MXN", "USD" o un objeto ${hint}.`,
  customCurrency: (hint) => `La moneda personalizada necesita ${hint}.`,
  missingName: (c) => `La moneda personalizada no tiene nombre en español para "${c}".`,
  unknownOption: (n, s) => `Opción desconocida "${n}".${s ? ` ¿Quisiste decir "${s}"?` : ''}`,
  badGender: (campo, v, vals) => `${campo} no válido: ${String(v)}. Usa ${vals}.`,
  amountNotFinite: (v) => `El monto debe ser un número finito, se recibió ${v}.`,
  amountUnsafe: 'El monto supera Number.MAX_SAFE_INTEGER y perdería precisión. Pásalo como string.',
  amountType: (t) => `El monto debe ser number, string o bigint, se recibió ${t}.`,
  amountInvalid: (v) => `Monto no válido: "${v}". Usa formatos como 1234.5, "1,234.50" o "$1,234.50".`,
  amountDoubleSign: (v) => `Monto no válido: "${v}" (doble signo).`,
  exponent: (t, max) => `Exponente fuera de rango en "${t}": usa |exponente| <= ${max}.`,
  amountOutOfRange: 'El monto está fuera de rango (debe ser menor a 10^24).',
  amountNegative: (hint) => `El monto es negativo. Usa ${hint} si quieres permitirlo.`,
  numberNotFinite: (v) => `Se esperaba un número finito, se recibió ${v}.`,
  numberUnsafe: 'El número supera Number.MAX_SAFE_INTEGER. Pásalo como bigint.',
  numberType: (t) => `Se esperaba number o bigint, se recibió ${t}.`,
  numberOutOfRange: 'El número está fuera de rango (debe ser menor a 10^24).',
};

const en: Mensajes = {
  optionsObject: 'Options must be an object.',
  optionInvalid: (n, v, vals) => `Invalid option "${n}": ${String(v)}. Values: ${vals}.`,
  optionBoolean: (n) => `Option "${n}" must be a boolean.`,
  optionBoolOrString: (n) => `Option "${n}" must be a boolean or a string.`,
  unknownCurrency: (m, hint) => `Unknown currency: "${m}". Use "MXN", "USD" or an object ${hint}.`,
  customCurrency: (hint) => `A custom currency needs ${hint}.`,
  missingName: (c) => `The custom currency has no English name for "${c}".`,
  unknownOption: (n, s) => `Unknown option "${n}".${s ? ` Did you mean "${s}"?` : ''}`,
  badGender: (campo, v, vals) => `Invalid ${campo}: ${String(v)}. Use ${vals}.`,
  amountNotFinite: (v) => `The amount must be a finite number, received ${v}.`,
  amountUnsafe: 'The amount exceeds Number.MAX_SAFE_INTEGER and would lose precision. Pass it as a string.',
  amountType: (t) => `The amount must be a number, string or bigint, received ${t}.`,
  amountInvalid: (v) => `Invalid amount: "${v}". Use formats like 1234.5, "1,234.50" or "$1,234.50".`,
  amountDoubleSign: (v) => `Invalid amount: "${v}" (double sign).`,
  exponent: (t, max) => `Exponent out of range in "${t}": use |exponent| <= ${max}.`,
  amountOutOfRange: 'The amount is out of range (must be less than 10^24).',
  amountNegative: (hint) => `The amount is negative. Use ${hint} to allow it.`,
  numberNotFinite: (v) => `Expected a finite number, received ${v}.`,
  numberUnsafe: 'The number exceeds Number.MAX_SAFE_INTEGER. Pass it as a bigint.',
  numberType: (t) => `Expected a number or bigint, received ${t}.`,
  numberOutOfRange: 'The number is out of range (must be less than 10^24).',
};

export const MENSAJES: Record<Idioma, Mensajes> = { es, en };
