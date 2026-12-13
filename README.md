# importe-con-letra

[Leer en español](README.es.md)

Turns a monetary amount into words, in English or Spanish, in the format used on invoices, checks and Mexican CFDI receipts:

```
1234.5  ->  ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS 50/100 M.N.
1234.5  ->  MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.   (language: 'es')
```

TypeScript, no runtime dependencies, ESM and CJS, Node 20 or later. A maintained alternative to `numero-a-letras`.

## Install

```bash
npm install importe-con-letra
```

## Usage

```ts
import { amountToWords, numberToWords } from 'importe-con-letra';

amountToWords(1234.5);        // 'ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS 50/100 M.N.'
amountToWords('$1,234.50');   // same as above
amountToWords(1);             // 'ONE PESO 00/100 M.N.'
amountToWords(21);            // 'TWENTY-ONE PESOS 00/100 M.N.'
amountToWords(1000000);       // 'ONE MILLION PESOS 00/100 M.N.'
amountToWords(0.1 + 0.2);     // 'ZERO PESOS 30/100 M.N.'
amountToWords(2500.75, { currency: 'USD' });
// 'TWO THOUSAND FIVE HUNDRED DOLLARS 75/100 USD'

numberToWords(1234);          // 'one thousand two hundred thirty-four'
numberToWords(-5);            // 'minus five'
```

Spanish output from the same functions:

```ts
amountToWords(1234.5, { language: 'es' });   // 'MIL DOSCIENTOS TREINTA Y CUATRO PESOS 50/100 M.N.'
numberToWords(21, { language: 'es' });       // 'veintiuno'
```

CommonJS:

```js
const { amountToWords } = require('importe-con-letra');
```

## API

The library has two pairs of functions. Both do the same thing; they differ in option names and in the default language.

| Function | Default language | Options |
| --- | --- | --- |
| `amountToWords(amount, options?)` | English | English names (`language`, `currency`, ...) |
| `numberToWords(n, options?)` | English | English names |
| `importeConLetra(monto, opciones?)` | Spanish | Spanish names (`idioma`, `moneda`, ...); see [README.es.md](README.es.md) |
| `numeroALetras(n, opciones?)` | Spanish | Spanish names |

Everything below uses the English names. The Spanish functions accept `idioma: 'en'` and return the same English text.

### `amountToWords(amount, options?)`

`amount` is a `number`, a `string` or a `bigint`. Strings may include `$`, thousands commas and a sign: `"$1,234.50"`, `"-1,000"`. `options` may be `null` or `undefined`. An invalid option value throws `TypeError`.

| Option | Values | Default | Effect |
| --- | --- | --- | --- |
| `language` | `"en"`, `"es"` | `"en"` | Language of the output and of error messages. |
| `currency` | `"MXN"`, `"USD"` or an object | `"MXN"` | Currency. See below. |
| `uppercase` | `boolean` | `true` | `false` returns lowercase words. The suffix is left as is. |
| `cents` | `"fraction"`, `"words"` | `"fraction"` | `50/100` or `AND FIFTY CENTS`. With zero cents nothing is added: `FIVE PESOS M.N.`. |
| `suffix` | `boolean`, `string` | `true` | `false` drops `M.N.`; a string replaces it. |
| `negatives` | `"error"`, `"minus"` | `"error"` | A negative amount throws `RangeError`, or `MINUS` is prepended. |
| `oneThousand` | `boolean` | `false` | Spanish only: `UN MIL` instead of `MIL`. Ignored in English. |

```ts
amountToWords(1234.5, { cents: 'words' });
// 'ONE THOUSAND TWO HUNDRED THIRTY-FOUR PESOS AND FIFTY CENTS M.N.'

amountToWords(5.01, { cents: 'words', uppercase: false });
// 'five pesos and one cent M.N.'

amountToWords(5, { suffix: false });
// 'FIVE PESOS 00/100'

amountToWords(-5, { negatives: 'minus' });
// 'MINUS FIVE PESOS 00/100 M.N.'
```

Custom currency:

```ts
amountToWords(1, { currency: { singular: 'euro', plural: 'euros', suffix: 'EUR' } });
// 'ONE EURO 00/100 EUR'

// Different names per language
const pound = {
  singular: { en: 'pound', es: 'libra' },
  plural: { en: 'pounds', es: 'libras' },
};
amountToWords(2, { currency: pound });                    // 'TWO POUNDS 00/100'
amountToWords(2, { currency: pound, language: 'es' });    // 'DOS LIBRAS 00/100'
```

Currency fields: `singular`, `plural`, `centSingular` (default `cent`; `centavo` in Spanish), `centPlural` (default `cents`; `centavos`), `suffix` and `gender` (`"masculine"` by default; `"feminine"` gives `UNA PESETA` in Spanish and has no effect in English). `singular` and `plural` can be a string or an `{ en, es }` object; if the object lacks the active language, the call throws `TypeError`. Built-in names: MXN is `peso`/`pesos`, USD is `dollar`/`dollars` (`dólar`/`dólares` in Spanish).

### `numberToWords(n, options?)`

The integer part only, with no currency noun. Accepts `number` or `bigint`; decimals of a `number` are truncated. Lowercase by default.

| Option | Default | Effect |
| --- | --- | --- |
| `language` | `"en"` | `"en"` or `"es"`. |
| `uppercase` | `false` | Uppercase output. |
| `oneThousand` | `false` | Spanish only: `un mil`. |
| `apocope` | `false` | Spanish only: `veintiún` instead of `veintiuno`. |
| `gender` | `"masculine"` | Spanish only: `"feminine"` gives `una`, `quinientas`. |

### English rules

- Short scale: `BILLION` = 10^9, `TRILLION` = 10^12, up to `SEXTILLION` = 10^21. The maximum is 999 999 999 999 999 999 999 999 (below 10^24).
- Hyphen in 21 to 99 (`TWENTY-ONE`), no `AND` after hundred (`ONE HUNDRED ONE`), no `OF` after million (`ONE MILLION PESOS`).
- Singular for exactly one (`ONE PESO`, `ONE DOLLAR`, `ONE CENT`); plural otherwise, including zero.
- An amount that rounds to zero (for example `-0.004`) gives `ZERO PESOS` with no sign.
- Cents are rounded to two decimals from the decimal text itself, not through floating-point math: `1.005` gives `01/100` and `0.1 + 0.2` gives `30/100`. Rounding is half up.
- The suffix follows the currency (`M.N.`, `USD`), in both languages.

### Separators

The dot is the decimal separator and the comma is the thousands separator. A comma is accepted only in proper grouping: 1 to 3 leading digits without a leading zero, then groups of 3 (`1,234` works; `01,234`, `1,23` and `12,3456` throw `TypeError`). `"1.234"` is 1.234, that is, `ONE PESO 23/100`. European format (`1.234,50`) is not supported.

### Errors

Messages come in the language of the call: English for `amountToWords` and `numberToWords`, Spanish for the Spanish functions, or whatever `language`/`idioma` says.

- `NaN`, `Infinity`, strings that are not an amount, `null` and other types: `TypeError`.
- Negative amounts without `negatives: "minus"`, amounts of 10^24 or more, a `number` above `Number.MAX_SAFE_INTEGER`, and scientific notation with an exponent above 30 in absolute value: `RangeError`. For huge amounts pass a string.
- An unknown option key (the message suggests the equivalent when it is the other API's name: `Unknown option "moneda". Did you mean "currency"?`), invalid option values, an unknown currency name, or a malformed currency object, including an `{ en, es }` name without the active language: `TypeError`.

```ts
amountToWords(-5);
// RangeError: The amount is negative. Use { negatives: "minus" } to allow it.
```

### Spanish rules

The Spanish output follows these rules; they apply when `language: 'es'`.

- `UN PESO`, `CERO PESOS`, `CIEN`, `CIENTO UN`; `UN`/`VEINTIÚN` before a noun, `uno`/`veintiuno` in `numberToWords`.
- Accents: `DIECISÉIS`, `VEINTIDÓS`, `VEINTITRÉS`, `VEINTISÉIS`.
- `UN MILLÓN DE PESOS` when the integer ends in a million, billón or trillón with no remainder; `DOS MILLONES UN PESOS` otherwise.
- Long scale: `MIL MILLONES` = 10^9, `UN BILLÓN` = 10^12, `UN TRILLÓN` = 10^18.
- `1000` is `MIL PESOS` by default. Some billing systems write `UN MIL`; use `oneThousand: true`. It affects any lone "mil", including `UN MIL MILLONES`, but not `DOS MIL` or `VEINTIÚN MIL`.
- Cents in words: `CON CINCUENTA CENTAVOS`.

## CFDI

The default output matches the usual amount-in-words field on Mexican invoices and receipts: uppercase words, cents as `NN/100` and the `M.N.` suffix. For Spanish CFDI use `language: 'es'` or the Spanish functions. If your PDF uses another layout, adjust it with the options.

## Migrating from `numero-a-letras`

```js
// Before
const { NumerosALetras } = require('numero-a-letras');
NumerosALetras(1234.5);
// 'Un Mil Doscientos Treinta y Cuatro Pesos 50/100 M.N.'

// After
const { importeConLetra } = require('importe-con-letra');
importeConLetra(1234.5, { mayusculas: false, unMil: true });
```

`NumerosALetras` returns Title Case without accents. To get close to that, run the result through your own capitalization function; `importe-con-letra` only returns uppercase or lowercase.

Behavior differences, compared by hand with `numero-a-letras@1.0.6`:

| Input | `numero-a-letras` | `importe-con-letra` |
| --- | --- | --- |
| `1000` | `Un Mil Pesos 00/100 M.N.` | `MIL PESOS 00/100 M.N.` (`UN MIL` with `unMil: true`) |
| `21` | `Veintiun Pesos ...` (missing accent) | `VEINTIÚN PESOS ...` |
| `16`, `22`, `23` | `Dieciseis`, `Veintidos`, `Veintitres` (missing accents) | `DIECISÉIS`, `VEINTIDÓS`, `VEINTITRÉS` |
| `1000000000` | `Millones de Pesos ...` (wrong output) | `MIL MILLONES DE PESOS ...` |
| `1000000000000` | `Millones de Pesos ...` (wrong output) | `UN BILLÓN DE PESOS ...` |
| `-5` | `Novecientos Noventa y Nueve Mil ... Cinco Pesos` (wrong output) | `RangeError`, or `MENOS CINCO PESOS` with `negativos: "menos"` |
| `"$1,234"` | `Pesos` (wrong output) | `MIL DOSCIENTOS TREINTA Y CUATRO PESOS 00/100 M.N.` |
| `1.005` | `Un Peso 00/100 M.N.` (rounds down) | `UN PESO 01/100 M.N.` (rounds half up) |
| `NaN` | `Pesos` (wrong output) | `TypeError` |

The old function takes a second argument with `plural`, `singular`, `centPlural` and `centSingular`. Here that is `moneda: { singular, plural, centavoSingular, centavoPlural }`, or `currency: { singular, plural, centSingular, centPlural }` in the English API.

## Development

```bash
npm install
npm test
npm run build
```

## License

MIT
