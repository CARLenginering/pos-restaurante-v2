import { useEffect, useState } from 'react'

/**
 * Reloj reactivo que se actualiza cada `intervalMs` milisegundos.
 * Por defecto 30s — suficiente para mostrar la hora HH:mm en la topbar
 * sin causar renders innecesarios.
 *
 * @param intervalMs - intervalo de actualización en ms (default: 30000)
 * @returns Date actual
 */
export function useClock(intervalMs = 30_000): Date {
  const [time, setTime] = useState<Date>(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setTime(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])

  return time
}

/**
 * Formatea un Date a "HH:mm" 24h.
 */
export const formatTime = (date: Date, locale = 'es-CO'): string =>
  date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

/**
 * Formatea un Date a "lun, 13 sep" (día, número, mes corto).
 */
export const formatDate = (date: Date, locale = 'es-CO'): string =>
  date.toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })