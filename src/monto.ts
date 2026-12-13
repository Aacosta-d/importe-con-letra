/** Lectura de montos a centavos enteros, sin pasar por aritmética de coma flotante. */

export interface MontoNormalizado {
  negativo: boolean;
  /** Parte entera, ya redondeada. */
  enteros: bigint;
  /** Centavos, 0..99. */
  centavos: number;
}

const FORMATO = /^([+-])?\s*\$?\s*([+-])?\s*([1-9]\d{0,2}(?:,\d{3})+|\d*)(?:\.(\d*))?$/;

const MAX_EXPONENTE = 30;

/** Expande notación científica ("1e-7", "1.5e+3") a decimal plano. */
function expandirExponente(texto: string): string {
  const m = /^([+-]?)(\d*)\.?(\d*)e([+-]?\d+)$/i.exec(texto);
  if (!m) return texto;
  const [, signo = '', ent = '', frac = '', exp = '0'] = m;
  const digitos = ent + frac;
  if (!(Math.abs(Number(exp)) <= MAX_EXPONENTE)) {
    throw new RangeError(`Exponente fuera de rango en "${texto.slice(0, 40)}": usa |exponente| <= ${MAX_EXPONENTE}.`);
  }
  const punto = ent.length + Number(exp);
  if (punto <= 0) return `${signo}0.${'0'.repeat(-punto)}${digitos}`;
  if (punto >= digitos.length) return `${signo}${digitos}${'0'.repeat(punto - digitos.length)}`;
  return `${signo}${digitos.slice(0, punto)}.${digitos.slice(punto)}`;
}

export function normalizarMonto(monto: unknown): MontoNormalizado {
  let texto: string;
  if (typeof monto === 'number') {
    if (!Number.isFinite(monto)) {
      throw new TypeError(`El monto debe ser un número finito, se recibió ${monto}.`);
    }
    if (Math.abs(monto) > Number.MAX_SAFE_INTEGER) {
      throw new RangeError('El monto supera Number.MAX_SAFE_INTEGER y perdería precisión. Pásalo como string.');
    }
    texto = expandirExponente(String(monto));
  } else if (typeof monto === 'bigint') {
    texto = monto.toString();
  } else if (typeof monto === 'string') {
    texto = expandirExponente(monto.trim());
  } else {
    throw new TypeError(`El monto debe ser number, string o bigint, se recibió ${monto === null ? 'null' : typeof monto}.`);
  }

  const m = FORMATO.exec(texto);
  const digitosEnteros = m?.[3]?.replace(/,/g, '') ?? '';
  const frac = m?.[4] ?? '';
  if (!m || (digitosEnteros === '' && frac === '')) {
    throw new TypeError(`Monto no válido: "${String(monto)}". Usa formatos como 1234.5, "1,234.50" o "$1,234.50".`);
  }
  if (m[1] && m[2]) throw new TypeError(`Monto no válido: "${String(monto)}" (doble signo).`);

  const negativoBruto = m[1] === '-' || m[2] === '-';
  // Redondeo half-up (hacia fuera de cero) sobre la representación decimal.
  const fracPad = (frac + '000').slice(0, 3);
  let centavosTotales = BigInt((digitosEnteros || '0') + fracPad.slice(0, 2));
  if (Number(fracPad[2]) >= 5) centavosTotales += 1n;

  return {
    negativo: negativoBruto && centavosTotales !== 0n,
    enteros: centavosTotales / 100n,
    centavos: Number(centavosTotales % 100n),
  };
}
