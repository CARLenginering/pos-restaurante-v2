import type { PrintResult, PrinterTransport } from './types'

/* ─── Interfaz común ───────────────────────────────────────────────── */

export interface PrinterTransportAdapter {
  readonly type: PrinterTransport
  send(bytes: Uint8Array): Promise<PrintResult>
}

/* ─── Tipado global para Electron ──────────────────────────────────── */

declare global {
  interface Window {
    electronAPI?: {
      isElectron: boolean
      printRaw: (
        printerName: string,
        bytes: number[],
      ) => Promise<{ success: boolean; error?: string }>
      getPrinters: () => Promise<Array<{    // ← NUEVO
        name: string
        displayName: string
        description: string
        status: number
      }>>
      openDrawer: (printerName: string) => Promise<{ success: boolean; error?: string }>
    }
  }
}

/* ─── Mock: simulación para desarrollo ─────────────────────────────── */

/**
 * Transporte de prueba que solo registra en consola y muestra un preview.
 * Útil para desarrollo sin impresora física.
 */
export class MockTransport implements PrinterTransportAdapter {
  readonly type = 'mock' as const

  async send(bytes: Uint8Array): Promise<PrintResult> {
    console.log('[MockPrint] Enviando', bytes.length, 'bytes a la impresora')

    // Mostramos un preview en consola con el contenido legible
    const preview = this.renderPreview(bytes)
    console.log(preview)

    return { success: true, transport: 'mock' }
  }

  /**
   * Convierte los bytes a algo legible para debug
   */
  private renderPreview(bytes: Uint8Array): string {
    let result = ''
    let i = 0
    while (i < bytes.length) {
      const b = bytes[i]
      // Skip ESC/POS commands
      if (b === 0x1b && i + 1 < bytes.length) {
        const cmd = bytes[i + 1]
        if (cmd === 0x40) {
          i += 2
          continue
        } // ESC @
        if (cmd === 0x45) {
          i += 3
          continue
        } // ESC E n
        if (cmd === 0x61) {
          i += 3
          continue
        } // ESC a n
        if (cmd === 0x2d) {
          i += 3
          continue
        } // ESC -
        if (cmd === 0x70) {
          i += 5
          continue
        } // ESC p
      }
      if (b === 0x1d && i + 1 < bytes.length) {
        const cmd = bytes[i + 1]
        if (cmd === 0x56) {
          i += 4
          continue
        } // GS V
        if (cmd === 0x21) {
          i += 3
          continue
        } // GS !
      }
      if (b === 0x0a) {
        result += '\n'
        i++
        continue
      }
      if (b >= 32 && b <= 126) {
        result += String.fromCharCode(b)
        i++
        continue
      }
      i++
    }
    return result
  }
}

/* ─── Electron: impresión al sistema operativo ─────────────────────── */

/**
 * Transporte para la versión de escritorio (Windows).
 * Envía los bytes al proceso principal de Electron, que usa
 * node-thermal-printer para imprimir a una impresora instalada en Windows.
 */
export class ElectronTransport implements PrinterTransportAdapter {
  readonly type = 'usb' as const

  constructor(private printerName: string) {}

  async send(bytes: Uint8Array): Promise<PrintResult> {
    if (!window.electronAPI) {
      return { success: false, error: 'Electron API no disponible', transport: 'usb' }
    }

    try {
      const result = await window.electronAPI.printRaw(
        this.printerName,
        Array.from(bytes),
      )

      if (!result.success) {
        return { success: false, error: result.error || 'Error de impresión', transport: 'usb' }
      }
      return { success: true, transport: 'usb' }
    } catch (err: any) {
      // Atrapamos el error de 'indexOf' si viene de la interfaz
      console.error('Error en ElectronTransport:', err)
      return { 
        success: false, 
        error: 'La impresora no responde o está desconectada.', 
        transport: 'usb' 
      }
    }
  }
}

/* ─── Factory ──────────────────────────────────────────────────────── */

/**
 * Crea un transporte según el tipo.
 * 
 * Si la app corre en Electron (versión Windows), usa ElectronTransport
 * sin importar lo que diga la config, ya que Electron tiene acceso directo
 * al sistema operativo.
 * 
 * Si corre en navegador, usa Mock por ahora.
 */
export const createTransport = (
  type: PrinterTransport,
  address: string,
): PrinterTransportAdapter => {
  // Detectar si estamos en Electron
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
    return new ElectronTransport(address)
  }

  // En navegador: usar Mock por ahora (hasta integrar Capacitor para Android)
  switch (type) {
    case 'mock':
      return new MockTransport()

    case 'bluetooth':
      console.warn('[Printer] Bluetooth aún no implementado. Usando Mock.')
      return new MockTransport()

    case 'usb':
      console.warn('[Printer] USB aún no implementado en navegador. Usando Mock.')
      return new MockTransport()

    case 'network':
      console.warn('[Printer] Network aún no implementado en navegador. Usando Mock.')
      return new MockTransport()

    default:
      return new MockTransport()
  }
}