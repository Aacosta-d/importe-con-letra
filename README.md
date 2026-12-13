# importe-con-letra

Convierte un importe a texto en pesos mexicanos, con el formato que se usa en facturas, recibos y PDFs de CFDI:

```
1234.5  →  MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.
```

TypeScript, sin dependencias, ESM y CJS, Node 20 o superior. Alternativa mantenida a `numero-a-letras`.

## Instalación

```bash
npm install importe-con-letra
```

## Uso

```ts
import { importeConLetra, numeroALetras } from 'importe-con-letra';

importeConLetra(1234.5);        // 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'
importeConLetra('$1,234.50');   // igual que el anterior
importeConLetra(1);             // 'UN PESO 00/100 M.N.'
importeConLetra(0);             // 'CERO PESOS 00/100 M.N.'
importeConLetra(21);            // 'VEINTIÚN PESOS 00/100 M.N.'
importeConLetra(1000000);       // 'UN MILLÓN DE PESOS 00/100 M.N.'
importeConLetra(0.1 + 0.2);     // 'CERO PESOS 30/100 M.N.'

numeroALetras(1234);            // 'mil doscientos treinta y cuatro'
numeroALetras(21);              // 'veintiuno'
```

CommonJS:

```js
const { importeConLetra } = require('importe-con-letra');
```

## API

### `importeConLetra(monto, opciones?)`

`monto` es un `number`, un `string` o un `bigint`. Los strings pueden traer `$`, comas de miles y signo: `"$1,234.50"`, `"-1,000"`. Devuelve el importe con letra.

Separadores: el punto es el decimal y la coma es el separador de miles. La coma solo vale con agrupación correcta: de 1 a 3 dígitos iniciales sin cero a la izquierda y luego grupos de 3 (`1,234` sí; `01,234`, `1,23` y `12,3456` lanzan `TypeError`). `"1.234"` es 1.234, es decir, `UN PESO 23/100`. El formato europeo (`1.234,50`) no está soportado.

`opciones` puede ser `null` o `undefined`. Un valor no válido en `centavos`, `negativos`, `mayusculas`, `unMil` o `sufijo` lanza `TypeError`.

| Opción | Valores | Default | Efecto |
| --- | --- | --- | --- |
| `moneda` | `"MXN"`, `"USD"` o un objeto | `"MXN"` | Moneda. Ver abajo. |
| `mayusculas` | `boolean` | `true` | `false` devuelve las palabras en minúsculas. El sufijo no cambia. |
| `centavos` | `"numerico"`, `"letra"` | `"numerico"` | `50/100` o `CON CINCUENTA CENTAVOS`. Con 0 centavos no agrega nada: `DOSCIENTOS UN PESOS M.N.`. |
| `sufijo` | `boolean`, `string` | `true` | `false` quita `M.N.`; un string lo reemplaza. |
| `unMil` | `boolean` | `false` | `UN MIL` en lugar de `MIL`. |
| `negativos` | `"error"`, `"menos"` | `"error"` | Un monto negativo lanza `RangeError`, o se antepone `MENOS`. |

```ts
importeConLetra(2500.75, { moneda: 'USD' });
// 'DOS MIL QUINIENTOS DÓLARES 75/100 USD'

importeConLetra(99.01, { centavos: 'letra', mayusculas: false });
// 'noventa y nueve pesos con un centavo M.N.'

importeConLetra(1234.5, { unMil: true });
// 'UN MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'

importeConLetra(5, { sufijo: false });
// 'CINCO PESOS 00/100'

importeConLetra(-5, { negativos: 'menos' });
// 'MENOS CINCO PESOS 00/100 M.N.'
```

Moneda personalizada:

```ts
importeConLetra(1, {
  moneda: { singular: 'euro', plural: 'euros', sufijo: 'EUR' },
});
// 'UN EURO 00/100 EUR'
```

Campos de la moneda: `singular`, `plural`, `centavoSingular` (default `centavo`), `centavoPlural` (default `centavos`), `sufijo` y `genero` (`"masculino"` por defecto; `"femenino"` da `UNA PESETA`, `DOSCIENTAS MIL PESETAS`).

### `numeroALetras(n, opciones?)`

Solo la parte entera, en minúsculas y sin sustantivo. Acepta `number` o `bigint`. Los decimales de un `number` se truncan. Opciones: `apocope` (`veintiún`), `genero` (`"femenino"` da `una`, `quinientas`) y `unMil`.

### Reglas que aplica

- `UN PESO`, `CERO PESOS`, `CIEN` y `CIENTO UN`.
- `UN`/`VEINTIÚN` delante de un sustantivo; `uno`/`veintiuno` en `numeroALetras` sin sustantivo.
- `DIECISÉIS`, `VEINTIDÓS`, `VEINTITRÉS` y `VEINTISÉIS`, con tilde.
- `UN MILLÓN DE PESOS` cuando el entero termina en millón, billón o trillón y no tiene resto. `DOS MILLONES UN PESOS` si lo tiene.
- Escala larga: `MIL MILLONES` = 10^9, `UN BILLÓN` = 10^12, `UN TRILLÓN` = 10^18. El máximo es 999 999 999 999 999 999 999 999 (menor a 10^24).
- Un monto que redondea a 0 (por ejemplo `-0.004`) da `CERO PESOS` sin signo.
- Los centavos se redondean a 2 decimales con el valor decimal tal como se escribe, sin aritmética de coma flotante: `1.005` da `01/100` y `0.1 + 0.2` da `30/100`. El redondeo es medio hacia arriba.

### Errores

- `NaN`, `Infinity`, strings que no son un monto, `null` y otros tipos: `TypeError`.
- Negativos sin `negativos: "menos"`, montos de 10^24 o más, `number` mayores que `Number.MAX_SAFE_INTEGER` y strings con notación científica de exponente mayor a 30 en valor absoluto: `RangeError`. Para montos enormes pasa un string.

## "MIL" o "UN MIL"

Por defecto `1000` es `MIL PESOS`, la forma habitual en español. Algunos sistemas de facturación y la librería `numero-a-letras` escriben `UN MIL`; por eso existe `{ unMil: true }`. Aplica a cualquier "mil" que quede solo, también en `UN MIL MILLONES`. No cambia `DOS MIL` ni `VEINTIÚN MIL`.

## CFDI

La salida usa el formato habitual del campo de importe con letra de facturas y recibos: palabras en mayúsculas, centavos como `NN/100` y el sufijo `M.N.`. Si tu PDF lleva otro formato, ajústalo con las opciones.

## Migrar desde `numero-a-letras`

```js
// Antes
const { NumerosALetras } = require('numero-a-letras');
NumerosALetras(1234.5);
// 'Un Mil Doscientos Treinta y Cuatro Pesos 50/100 M.N.'

// Después
const { importeConLetra } = require('importe-con-letra');
importeConLetra(1234.5, { mayusculas: false, unMil: true });
```

`NumerosALetras` devuelve Title Case y sin tildes. Para acercarte a esa salida, pasa la cadena por tu propia función de capitalización; `importeConLetra` solo devuelve mayúsculas o minúsculas.

Diferencias de comportamiento, comparadas manualmente con `numero-a-letras@1.0.6`:

| Entrada | `numero-a-letras` | `importe-con-letra` |
| --- | --- | --- |
| `1000` | `Un Mil Pesos 00/100 M.N.` | `MIL PESOS 00/100 M.N.` (`UN MIL` con `unMil: true`) |
| `21` | `Veintiun Pesos ...` | `VEINTIÚN PESOS ...` |
| `16`, `22`, `23` | `Dieciseis`, `Veintidos`, `Veintitres` | `DIECISÉIS`, `VEINTIDÓS`, `VEINTITRÉS` |
| `1000000000` | `Millones de Pesos ...` (error) | `MIL MILLONES DE PESOS ...` |
| `1000000000000` | `Millones de Pesos ...` (error) | `UN BILLÓN DE PESOS ...` |
| `-5` | `Novecientos Noventa y Nueve Mil ... Cinco Pesos` (error) | `RangeError`, o `MENOS CINCO PESOS` con `negativos: "menos"` |
| `"$1,234"` | `Pesos` (error) | `MIL DOSCIENTOS TREINTA Y CUATRO PESOS 00/100 M.N.` |
| `1.005` | `Un Peso 00/100 M.N.` | `UN PESO 01/100 M.N.` |
| `NaN` | `Pesos` (error) | `TypeError` |

La función vieja acepta un segundo argumento con `plural`, `singular`, `centPlural` y `centSingular`. Aquí eso es `moneda: { singular, plural, centavoSingular, centavoPlural }`.

## English

`importe-con-letra` turns a monetary amount into Spanish words in the format used on Mexican invoices (CFDI) and receipts: `importeConLetra(1234.5)` returns `MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.`. It has no runtime dependencies, ships ESM, CJS and type declarations, and needs Node 20 or later. Cents are rounded from the decimal string, so there are no floating-point errors. Supports MXN, USD and custom currencies, the long numeric scale (billón = 10^12), and `numeroALetras(n)` for plain integers. It is a maintained replacement for `numero-a-letras`.

## Desarrollo

```bash
npm install
npm test
npm run build
```

## Licencia

MIT
