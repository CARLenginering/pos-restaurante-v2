/**
 * Genera un UUID v4 válido (compatible con Supabase)
 * Funciona en todos los entornos (Electron, Android, Navegador, Localhost)
 */
export const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * Mantenemos uid() por compatibilidad con códigos antiguos
 */
export const uid = (): string => {
  return generateUUID()
}