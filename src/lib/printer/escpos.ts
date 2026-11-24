import { PAPER_CHARS, type PaperWidth } from './types'

/**
 * Comandos ESC/POS
 * Referencia: https://reference.epson-biz.com/modules/ref_escpos/
 */
export const ESC = 0x1b
export const GS = 0x1d
export const LF = 0x0a
export const CR = 0x0d

/**
 * Builder de comandos ESC/POS
 */
export class EscPosBuilder {
  private bytes: number[] = []
  private charsPerLine: number
  private currentAlignment: 'left' | 'center' | 'right' = 'left'
  private boldActive = false
  private underlineActive = false
  private doubleHeightActive = false

  constructor(paperWidth: PaperWidth = '58mm') {
    this.charsPerLine = PAPER_CHARS[paperWidth]
    this.init()
  }

  /**
   * Inicializa la impresora
   */
  // En la clase EscPosBuilder:

  private init() {
    // 1. Reset
    this.bytes.push(ESC, 0x40) 
    // 2. Fuente A (la más legible y estándar)
    this.bytes.push(ESC, 0x4D, 0x00) 
    // 3. Página de códigos CP1252 (Español)
    this.bytes.push(ESC, 0x74, 0x10) 
    // 4. Espaciado de línea (24/180 pulgadas para que no se vea muy separado)
    this.bytes.push(ESC, 0x33, 0x18) 
  }

  header(text: string): this {
    this.alignCenter()
    this.bold(true)
    // Usamos GS ! 01 (Solo doble altura) que es más seguro que doble ancho
    this.bytes.push(GS, 0x21, 0x01)
    
    // Centrado manual para asegurar que quede en el medio de los 42 caracteres
    const padding = Math.max(0, Math.floor((42 - text.length) / 2))
    this.line(' '.repeat(padding) + text.toUpperCase())
    
    this.bytes.push(GS, 0x21, 0x00) // Volver a tamaño normal
    this.bold(false)
    this.alignLeft()
    return this
  }

  /**
   * Añade bytes crudos
   */
  private push(...values: number[]) {
    this.bytes.push(...values)
  }

  /**
   * Añade texto codificado
   */
    private pushText(text: string) {
    // Reemplazamos caracteres que rompen la impresora o se ven mal
    const cleanText = text
      .replace(/⚠/g, '!') // Reemplazar emoji de advertencia
      .replace(/·/g, '-') // Punto medio por guion
      
    for (let i = 0; i < cleanText.length; i++) {
      const code = cleanText.charCodeAt(i)
      // Solo enviamos caracteres imprimibles estándar (hasta 255)
      this.bytes.push(code > 255 ? 63 : code) // 63 es el signo '?'
    }
  }

  /* ─── Estilos ──────────────────────────────────────────────────── */

  /** Activa/desactiva negrita */
  bold(enabled = true): this {
    if (this.boldActive !== enabled) {
      this.push(ESC, 0x45, enabled ? 1 : 0) // ESC E
      this.boldActive = enabled
    }
    return this
  }

  /** Activa/desactiva subrayado */
  underline(enabled = true): this {
    if (this.underlineActive !== enabled) {
      this.push(ESC, 0x2d, enabled ? 1 : 0) // ESC -
      this.underlineActive = enabled
    }
    return this
  }

  /** Activa/desactiva doble altura/ancho */
  doubleSize(enabled = true): this {
    if (this.doubleHeightActive !== enabled) {
      // GS ! n  → n=0 normal, n=0x11 doble ancho + doble alto
      this.push(GS, 0x21, enabled ? 0x11 : 0x00)
      this.doubleHeightActive = enabled
    }
    return this
  }
  /**
   * Activa solo la doble altura (sin doble ancho)
   * Útil para destacar textos sin que se desborden de la línea.
   */
  doubleHeight(enabled = true): this {
    this.push(GS, 0x21, enabled ? 0x01 : 0x00)
    return this
  }
  /* ─── Alineación ───────────────────────────────────────────────── */

  alignLeft(): this {
    if (this.currentAlignment !== 'left') {
      this.push(ESC, 0x61, 0) // ESC a 0
      this.currentAlignment = 'left'
    }
    return this
  }

  alignCenter(): this {
    if (this.currentAlignment !== 'center') {
      this.push(ESC, 0x61, 1) // ESC a 1
      this.currentAlignment = 'center'
    }
    return this
  }

  alignRight(): this {
    if (this.currentAlignment !== 'right') {
      this.push(ESC, 0x61, 2) // ESC a 2
      this.currentAlignment = 'right'
    }
    return this
  }

  /* ─── Texto ────────────────────────────────────────────────────── */

  text(content: string): this {
    this.pushText(content)
    return this
  }

  /** Línea completa con salto de línea */
  line(content = ''): this {
    this.text(content)
    this.push(LF)
    return this
  }

  /** Línea vacía */
  blank(lines = 1): this {
    for (let i = 0; i < lines; i++) {
      this.push(LF)
    }
    return this
  }

  /**
   * Línea con separador horizontal
   */
  separator(char = '='): this {
    this.line(char.repeat(this.charsPerLine))
    return this
  }

  separatorDash(): this {
    return this.separator('-')
  }

  /* ─── Utilidades de layout ─────────────────────────────────────── */

  /**
   * Alinea a izquierda y derecha en la misma línea
   * Ej: "Subtotal"             "$54.000"
   */
  twoColumns(left: string, right: string): this {
    const space = this.charsPerLine - left.length - right.length
    if (space > 0) {
      this.line(left + ' '.repeat(space) + right)
    } else {
      // Si no cabe, parte en 2 líneas
      this.line(left)
      this.alignRight().line(right).alignLeft()
    }
    return this
  }

  /**
   * Trunca o paddea texto a un ancho específico
   */
  private fit(text: string, width: number, align: 'left' | 'right' = 'left'): string {
    if (text.length > width) {
      return text.slice(0, width - 1) + '…'
    }
    const pad = width - text.length
    return align === 'left' ? text + ' '.repeat(pad) : ' '.repeat(pad) + text
  }

  /**
   * 3 columnas: cantidad, producto, precio
   * Ej: "2  Pizza Margarita   $30.000"
   */
  threeColumns(qty: string, product: string, price: string): this {
    const qtyWidth = 4
    const priceWidth = 10
    const productWidth = this.charsPerLine - qtyWidth - priceWidth

    this.line(
      this.fit(qty, qtyWidth) +
      this.fit(product, productWidth) +
      this.fit(price, priceWidth, 'right')
    )
    return this
  }

  /* ─── Acciones ─────────────────────────────────────────────────── */

  /** Corta el papel */
  cut(): this {
    this.blank(2)
    this.push(GS, 0x56, 0x42, 0x00) // GS V B 0 (corte parcial)
    return this
  }

  /** Abre el cajón de dinero (opcional, si está conectado a la impresora) */
  openCashDrawer(): this {
    this.push(ESC, 0x70, 0x00, 0x19, 0xfa) // ESC p 0 25 250
    return this
  }

  /* ─── Output ───────────────────────────────────────────────────── */

  /** Devuelve el buffer como Uint8Array */
  toBytes(): Uint8Array {
    // Reset estilos al final
    this.bold(false).underline(false).doubleSize(false).alignLeft()
    return new Uint8Array(this.bytes)
  }

  /** Devuelve el buffer como string (útil para debug) */
  toDebugString(): string {
    return Array.from(this.toBytes())
      .map(b => (b >= 32 && b <= 126 ? String.fromCharCode(b) : `[${b.toString(16)}]`))
      .join('')
  }
}