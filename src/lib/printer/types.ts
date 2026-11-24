import type { OrderItem } from '@/types'

/* ─── Re-exportar tipos desde @/types ────────────────────────────────── */

export type {
  PaperWidth,
  PrinterTransport,
  PrinterConfig,
} from '@/types'

import type { PaperWidth, PrinterTransport } from '@/types'

/* ─── Constantes ─────────────────────────────────────────────────────── */

/**
 * Caracteres por línea según el ancho de papel
 * 58mm → 32 chars, 80mm → 48 chars
 */
export const PAPER_CHARS: Record<PaperWidth, number> = {
  '58mm': 32,
  '80mm': 48,
}

/* ─── Configuración de impresoras ────────────────────────────────────── */

/**
 * Configuración de impresoras en Config (agrupadas)
 */
export interface PrinterSettings {
  kitchen: import('@/types').PrinterConfig | null
  cashier: import('@/types').PrinterConfig | null
}

/* ─── Datos fiscales del negocio ─────────────────────────────────────── */

/**
 * Datos fiscales del negocio para el ticket
 */
export interface BusinessInfo {
  name: string
  idType: string
  idNumber: string
  address: string
  city: string
  phone: string
  whatsapp: string
  line: string
  telegram: string
  email: string
  web: string
}

/* ─── Tickets ────────────────────────────────────────────────────────── */

/**
 * Datos de un ticket de comanda de cocina
 */
export interface KitchenTicket {
  tableLabel: string
  waiterName: string
  orderNumber: string
  timestamp: string
  items: OrderItem[]
  notes?: string
}

/**
 * Datos de una cuenta/factura
 */
export interface CustomerBill {
  business: BusinessInfo
  tableLabel: string
  waiterName: string
  orderNumber: string
  timestamp: string
  items: OrderItem[]
  subtotal: number
  base: number
  taxes: { id: string; name: string; rate: number; amount: number }[]
  tipRate: number
  tipAmount: number
  total: number
  currency: string
  locale: string
  isCopy?: boolean
}

/* ─── Resultado de impresión ─────────────────────────────────────────── */

/**
 * Resultado de una impresión
 */
export interface PrintResult {
  success: boolean
  error?: string
  transport: PrinterTransport
}
export interface CustomerBill {
  // ... otros campos
  customerName?: string
  customerId?: string
  customerEmail?: string
}