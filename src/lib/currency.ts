/** Philippine Peso — all rental prices in the app are stored and shown in PHP. */

const LOCALE = 'en-PH'
const CURRENCY = 'PHP'

export function formatPhp(amount: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}
