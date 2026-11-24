import { EscPosBuilder } from './escpos'
import type { KitchenTicket, CustomerBill, PaperWidth } from './types'
import type { Config } from '@/types'

/* ─── Comanda de cocina ────────────────────────────────────────────── */

export const buildKitchenTicket = (
  ticket: KitchenTicket,
  paperWidth: PaperWidth = '80mm',
): Uint8Array => {
  const b = new EscPosBuilder(paperWidth)
  const maxChars = 40

  b.alignCenter()
  b.bold(true).doubleSize(true).line(ticket.tableLabel.toUpperCase())
  b.doubleSize(false).bold(false)

  b.line(`Mesero: ${ticket.waiterName}`)
  b.line(`Hora: ${ticket.timestamp}`)
  b.line('='.repeat(maxChars))

  b.alignLeft()

  for (const item of ticket.items) {
    b.bold(true).line(`${item.qty}x ${item.menuItem.name}`)
    b.bold(false)
    if (item.notes) {
      b.line(`   > ${item.notes}`)
    }
  }

  b.line('='.repeat(maxChars))
  b.alignCenter()
  b.line(ticket.timestamp)

  b.cut()
  return b.toBytes()
}

/* ─── Cuenta del cliente ───────────────────────────────────────────── */

export const buildCustomerBill = (
  bill: CustomerBill,
  config: Config,
  paperWidth: PaperWidth = '80mm',
): Uint8Array => {
  const b = new EscPosBuilder(paperWidth)
  const { business } = bill

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat(bill.locale, {
      minimumFractionDigits: config.currencyDecimals,
      maximumFractionDigits: config.currencyDecimals,
    }).format(amount)
  }

  const formatCurrencyTotal = (amount: number) => {
    const num = new Intl.NumberFormat(bill.locale, {
      minimumFractionDigits: config.currencyDecimals,
      maximumFractionDigits: config.currencyDecimals,
    }).format(amount)
    return `${bill.currency} ${num}` 
  }

  const maxChars = 40 

  const alignText = (left: string, right: string) => {
    const space = maxChars - left.length - right.length
    if (space > 0) {
      return left + ' '.repeat(space) + right
    }
    return left + ' ' + right
  }

  /* 1. Encabezado del negocio */
  b.alignCenter()
  
  const title = business.name.toUpperCase()
  
  // 🔥 ALGORITMO PARA CORTAR EL TÍTULO POR PALABRAS COMPLETAS
  // Consideramos que en doble tamaño solo caben ~20 caracteres por línea
  const maxTitleChars = 20
  const titleWords = title.split(' ')
  const titleLines: string[] = []
  let currentLine = ''

  titleWords.forEach(word => {
    // Si agregar la nueva palabra excede el límite, guardamos la línea y empezamos otra
    if ((currentLine + ' ' + word).trim().length > maxTitleChars) {
      if (currentLine) titleLines.push(currentLine.trim())
      currentLine = word
    } else {
      currentLine += (currentLine ? ' ' : '') + word
    }
  })
  if (currentLine) titleLines.push(currentLine.trim())

  // Imprimimos cada línea del título centrada y en doble tamaño
  b.bold(true).doubleSize(true)
  titleLines.forEach(line => {
    b.line(line)
  })
  b.doubleSize(false).bold(false)

  // El resto de la info del negocio...
  if (business.idNumber) b.line(`${business.idType}: ${business.idNumber}`)
  if (business.address) b.line(business.address)
  if (business.city) b.line(business.city)
  if (business.phone) b.line(`Tel: ${business.phone}`)

  b.line('='.repeat(maxChars))
  /* 2. Cliente */
  b.alignLeft()
  b.line(`Cliente: ${bill.customerName || 'Consumidor Final'}`)
  if (bill.customerId) b.line(`ID: ${bill.customerId}`)
  if (bill.customerEmail) b.line(`Email: ${bill.customerEmail}`)
  b.line('-'.repeat(maxChars))

  /* 3. Info pedido */
  b.line(`Mesa: ${bill.tableLabel}`)
  b.line(`Mesero: ${bill.waiterName}`)
  b.line(`Fecha: ${bill.timestamp}`)
  b.line('-'.repeat(maxChars))

  /* 4. Items */
  const colQty = 3
  const colPrice = 8
  const colTotal = 10
  const colProduct = maxChars - colQty - colPrice - colTotal

  b.bold(true)
  b.line(
    'CANT'.padEnd(colQty) +
    ' PRODUCTO'.padEnd(colProduct) +
    'PRECIO'.padStart(colPrice) +
    'TOTAL'.padStart(colTotal)
  )
  b.bold(false)
  b.line('-'.repeat(maxChars))

  for (const item of bill.items) {
    const unitPrice = item.menuItem.price
    const lineTotal = unitPrice * item.qty
    
    const name = item.menuItem.name
    const nameLines = []
    for (let i = 0; i < name.length; i += colProduct) {
      nameLines.push(name.substring(i, i + colProduct))
    }

    const qtyStr = String(item.qty).padEnd(colQty)
    const nameStr = nameLines[0].padEnd(colProduct)
    const priceStr = formatMoney(unitPrice).padStart(colPrice)
    const totalStr = formatMoney(lineTotal).padStart(colTotal)

    b.line(qtyStr + nameStr + priceStr + totalStr)

    for (let i = 1; i < nameLines.length; i++) {
      b.line(''.padEnd(colQty) + nameLines[i])
    }
  }

  /* 5. Totales (Orden solicitado) */
  b.line('-'.repeat(maxChars))
  
  // Base e impuestos
  b.line(alignText('Base gravable:', formatMoney(bill.base)))
  for (const tax of bill.taxes) {
    b.line(alignText(`${tax.name} ${tax.rate}%:`, formatMoney(tax.amount)))
  }

  // Subtotal destacado
  b.line('-'.repeat(maxChars))
  b.bold(true).doubleHeight(true)
  b.line(alignText('SUBTOTAL:', formatMoney(bill.subtotal)))
  b.doubleHeight(false).bold(false)

  // Propina
  if (bill.tipAmount > 0) {
    b.line(alignText(`Propina (${bill.tipRate}%):`, formatMoney(bill.tipAmount)))
  }

  b.line('='.repeat(maxChars))
  
  /* 6. Total GIGANTE */
  b.bold(true).doubleSize(true)
  b.alignCenter()
  b.line('TOTAL:')
  b.line(formatCurrencyTotal(bill.total))
  b.doubleSize(false).bold(false)
  
  b.line('='.repeat(maxChars))

  /* 7. Contacto */
  b.alignCenter()
  if (business.whatsapp) b.line(`WhatsApp: ${business.whatsapp}`)
  if (business.email) b.line(business.email)
  if (business.web) b.line(business.web)

  b.blank(1)
  b.line('¡Gracias por su visita!')

  if (bill.isCopy) {
    b.blank(1)
    b.bold(true).line('*** COPIA ***').bold(false)
  }

  b.cut()
  return b.toBytes()
}