/* ─── Configuración ──────────────────────────────────────────────────── */

export interface Tax {
  id: string
  name: string
  rate: number
}

export interface SecuritySettings {
  enabled: boolean
  pin: string
  protectOnStart: boolean
  protectExpenses: boolean
  protectStats: boolean
  protectSettings: boolean
}

/* ─── Impresoras ─────────────────────────────────────────────────────── */

export type PaperWidth = '58mm' | '80mm'

export type PrinterTransport = 'bluetooth' | 'usb' | 'network' | 'mock'

export interface PrinterConfig {
  id: string
  name: string
  transport: PrinterTransport
  address: string
  paperWidth: PaperWidth
  enabled: boolean
}

/* ─── Config ─────────────────────────────────────────────────────────── */

export interface Config {
  tenantId: string
  businessName: string
  logo: string
  tableCount: number
  currency: string
  currencyDecimals: number
  language: string
  taxes: Tax[]
  tipRate: number
  paymentMethods: string[]
  security: SecuritySettings

  /* ─── Datos fiscales ─────────────────────────────────────────── */
  idType: string
  idTypeCustom: string
  idNumber: string
  address: string
  city: string
  phone: string
  whatsapp: string
  line: string
  telegram: string
  email: string
  web: string

  /* ─── Impresoras ─────────────────────────────────────────────── */
 
  printerKitchen: PrinterConfig | null
  printerCashier: PrinterConfig | null
}

/* ─── Menú ────────────────────────────────────────────────────────────── */

export interface MenuItem {
  id: string
  name: string
  category: string
  price: number
  photo: string
  available: boolean
}

/* ─── Mesas y pedidos ────────────────────────────────────────────────── */

export type TableStatus = 'available' | 'occupied' | 'paying'

export interface OrderItem {
  menuItem: MenuItem
  qty: number
  printed?: boolean
  notes?: string
}

export interface Table {
  id: number
  name: string
  status: TableStatus
  order: OrderItem[]
}

/* ─── Ventas ──────────────────────────────────────────────────────────── */
export interface SaleLine {
  name: string
  qty: number
  subtotal: number
}
export interface Sale {
  id: string
  tableLabel: string
  subtotal: number
  taxAmount: number
  tipAmount: number
  total: number
  method: string
  timestamp: string
  lines?: SaleLine[]
}

/* ─── Egresos ─────────────────────────────────────────────────────────── */

export type ExpenseType = 'gasto' | 'devolucion'

export interface Expense {
  id: string
  type: ExpenseType
  name: string
  provider: string
  amount: number
  method: string
  timestamp: string
}

/* ─── Proveedores ─────────────────────────────────────────────────────── */

export interface Provider {
  id: string
  name: string
}

/* ─── Navegación ──────────────────────────────────────────────────────── */

export type Section =
  | 'Principal'
  | 'Egresos'
  | 'Estadísticas'
  | 'Menú'
  | 'Configuración'

export type UserRole = 'owner' | 'admin' | 'waiter' | 'cashier'