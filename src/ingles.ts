/** Conversión de enteros a palabras en inglés (escala corta, estilo EE. UU.). */

import { LIMITE } from './palabras.js';

const UNITS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion'];

/** 1..999 */
function hundreds(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h > 0) parts.push(`${UNITS[h] as string} hundred`);
  if (rest > 0) {
    if (rest < 20) parts.push(UNITS[rest] as string);
    else {
      const u = rest % 10;
      parts.push(u === 0 ? (TENS[rest / 10] as string) : `${TENS[Math.floor(rest / 10)] as string}-${UNITS[u] as string}`);
    }
  }
  return parts.join(' ');
}

/** Entero (0 <= n < 10^24) a palabras en inglés, sin signo. */
export function enteroAPalabrasEn(n: bigint): string {
  if (n < 0n || n >= LIMITE) throw new RangeError('The number is out of range (must be less than 10^24).');
  if (n === 0n) return 'zero';
  const parts: string[] = [];
  const groups: number[] = [];
  for (let rest = n; rest > 0n; rest /= 1000n) groups.push(Number(rest % 1000n));
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i] as number;
    if (g === 0) continue;
    const scale = SCALES[i] as string;
    parts.push(scale ? `${hundreds(g)} ${scale}` : hundreds(g));
  }
  return parts.join(' ');
}
