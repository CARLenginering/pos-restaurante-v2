/**
 * Genera un ID único.
 * Usa crypto.randomUUID() si está disponible (navegadores modernos y Android).
 * Fallback a Math.random() para entornos muy antiguos.
 */
export const uid = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2, 11)
}