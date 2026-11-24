/**
 * Formatea un monto como moneda usando Intl.
 * @param amount - número a formatear
 * @param currency - código ISO 4217 (USD, EUR, COP, etc.)
 * @param locale - locale BCP 47 (es-CO, en-US, pt-BR, etc.)
 */
export const formatCurrency = (
  amount: number,
  currency: string,
  locale = 'es-CO',
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

/**
 * Convierte el código de idioma de config en un locale BCP 47.
 */
export const localeFromLanguage = (language: string): string => {
  switch (language) {
    case 'en': return 'en-US'
    case 'pt': return 'pt-BR'
    case 'es':
    default:   return 'es-CO'
  }
}

/**
 * Timestamp legible en formato local.
 */
export const nowStr = (locale = 'es-CO'): string =>
  new Date().toLocaleString(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  })