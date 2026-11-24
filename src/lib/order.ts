import type { OrderItem, MenuItem, Tax } from '@/types'

/**
 * Suma el total de un pedido (precios finales con impuestos incluidos).
 */
export const orderTotal = (order: OrderItem[]): number =>
  order.reduce((sum, item) => sum + item.menuItem.price * item.qty, 0)

export interface TaxLine {
  id: string
  name: string
  rate: number
  amount: number
}

export interface TaxBreakdown {
  /** Precio final con impuestos incluidos */
  total: number
  /** Base gravable (total / (1 + rate/100)) */
  base: number
  /** Desglose de impuestos */
  taxes: TaxLine[]
  /** Suma total de impuestos */
  taxAmount: number
}

/**
 * Dado un precio final (con impuestos incluidos) y una lista de tasas,
 * calcula la base gravable y el desglose.
 *
 * Ejemplo: price = 10000, taxes = [{name:'IVA', rate:19}]
 *   → base = 8403.36, taxes = [{name:'IVA', rate:19, amount:1596.64}]
 *
 * Si hay múltiples tasas, se suman y el desglose se reparte proporcionalmente.
 */
export const calculateTaxBreakdown = (
  priceWithTax: number,
  taxes: Tax[],
): TaxBreakdown => {
  const totalRate = taxes.reduce((s, t) => s + t.rate, 0)
  const base =
    totalRate > 0 ? priceWithTax / (1 + totalRate / 100) : priceWithTax
  const taxAmount = priceWithTax - base

  const lines: TaxLine[] = taxes.map(t => ({
    id: t.id,
    name: t.name,
    rate: t.rate,
    amount: totalRate > 0 ? (t.rate / totalRate) * taxAmount : 0,
  }))

  return { total: priceWithTax, base, taxes: lines, taxAmount }
}

/**
 * Agrega un item al pedido, incrementando cantidad si ya existe.
 */
export const addItemToOrder = (
  order: OrderItem[],
  item: MenuItem,
): OrderItem[] => {
  const existing = order.find(o => o.menuItem.id === item.id)
  if (existing) {
    return order.map(o =>
      o.menuItem.id === item.id ? { ...o, qty: o.qty + 1 } : o,
    )
  }
  return [...order, { menuItem: item, qty: 1 }]
}

/**
 * Cambia la cantidad de un item. Si la cantidad llega a 0, se elimina.
 */
export const changeItemQty = (
  order: OrderItem[],
  itemId: string,
  delta: number,
): OrderItem[] =>
  order
    .map(o => (o.menuItem.id === itemId ? { ...o, qty: o.qty + delta } : o))
    .filter(o => o.qty > 0)

/**
 * Elimina un item completamente del pedido.
 */
export const removeItemFromOrder = (
  order: OrderItem[],
  itemId: string,
): OrderItem[] => order.filter(o => o.menuItem.id !== itemId)