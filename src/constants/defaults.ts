import type { Config, MenuItem, Provider, Table, TableStatus } from '@/types'

export const DEFAULT_CONFIG: Config = {
  tenantId: '6d30cb79-8e05-4ada-bad7-50a1c79c18e4',
  businessName: 'Mi Restaurante',
  logo: '',
  tableCount: 8,
  currency: 'USD',
  currencyDecimals: 0,
  language: 'es',
  taxes: [{ id: 'tax1', name: 'IVA', rate: 8 }],
  tipRate: 0,
  paymentMethods: ['Efectivo', 'Tarjeta', 'Transferencia'],
  security: {
    enabled: false,
    pin: '',
    protectOnStart: false,
    protectExpenses: false,
    protectStats: false,
    protectSettings: false,
  },

  /* ─── Datos fiscales (vacíos por defecto) ────────────────────── */
  idType: 'NIT',
  idTypeCustom: '',
  idNumber: '',
  address: '',
  city: '',
  phone: '',
  whatsapp: '',
  line: '',
  telegram: '',
  email: '',
  web: '',

  /* ─── Impresoras ─────────────────────────────────────────────── */
  
  printerKitchen: null,
  printerCashier: null,
}

export const DEFAULT_MENU: MenuItem[] = [
  { id: 'e1', name: 'Bruschetta al tomate',   category: 'Entradas',    price: 8.50,  photo: '', available: true },
  { id: 'e2', name: 'Tabla de quesos',         category: 'Entradas',    price: 14.00, photo: '', available: true },
  { id: 'e3', name: 'Calamares fritos',        category: 'Entradas',    price: 11.00, photo: '', available: true },
  { id: 'p1', name: 'Risotto de champiñones',  category: 'Principales', price: 18.00, photo: '', available: true },
  { id: 'p2', name: 'Pollo a la plancha',      category: 'Principales', price: 16.50, photo: '', available: true },
  { id: 'p3', name: 'Salmón al horno',         category: 'Principales', price: 22.00, photo: '', available: true },
  { id: 'p4', name: 'Pasta carbonara',         category: 'Principales', price: 15.00, photo: '', available: true },
  { id: 'b1', name: 'Café americano',          category: 'Bebidas',     price: 3.00,  photo: '', available: true },
  { id: 'b2', name: 'Cappuccino',              category: 'Bebidas',     price: 4.00,  photo: '', available: true },
  { id: 'b3', name: 'Vino tinto — copa',       category: 'Bebidas',     price: 7.00,  photo: '', available: true },
  { id: 'd1', name: 'Tiramisú',                category: 'Postres',     price: 8.00,  photo: '', available: true },
  { id: 'd2', name: 'Brownie con helado',      category: 'Postres',     price: 9.00,  photo: '', available: true },
]

export const STATUS_META: Record<TableStatus, { label: string; color: string; bg: string }> = {
  available: { label: 'Libre',     color: '#3A7554', bg: '#E6F2EC' },
  occupied:  { label: 'Ocupada',   color: '#9A6018', bg: '#FBF2E2' },
  paying:    { label: 'Por pagar', color: '#A83028', bg: '#FAE9E8' },
}

export const DEFAULT_PROVIDERS: Provider[] = []

export const makeTables = (n: number): Table[] =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    name: '',
    status: 'available' as TableStatus,
    order: [],
  }))

export const tableLabel = (table: Table): string => {
  const name = (table.name ?? '').trim()
  return name || `Mesa ${table.id}`
}
/* ─── Tipos de identificación fiscal ─────────────────────────────────── */

export interface IdTypeOption {
  code: string
  label: string
  hint?: string
}

export const ID_TYPES: IdTypeOption[] = [
  { code: 'BN',    label: 'BN',    hint: 'Business Number (Canadá)' },
  { code: 'CNPJ',  label: 'CNPJ',  hint: 'Cadastro Nacional da Pessoa Jurídica (Brasil)' },
  { code: 'CUIT',  label: 'CUIT',  hint: 'Clave Única de Identificación Tributaria (Argentina)' },
  { code: 'EIN',   label: 'EIN',   hint: 'Employer Identification Number (EEUU)' },
  { code: 'INN',   label: 'INN',   hint: 'ИНН (Rusia)' },
  { code: 'IVA',   label: 'IVA',   hint: 'Número de Identificación a efectos del IVA (UE)' },
  { code: 'NIF',   label: 'NIF',   hint: 'Número de Identificación Fiscal (España)' },
  { code: 'NIPC',  label: 'NIPC',  hint: 'Número de Identificação de Pessoa Coletiva (Portugal)' },
  { code: 'NIT',   label: 'NIT',   hint: 'Número de Identificación Tributaria (Colombia)' },
  { code: 'NITE',  label: 'NITE',  hint: 'Número de Identificación Tributaria Especial (Colombia)' },
  { code: 'RFC',   label: 'RFC',   hint: 'Registro Federal de Contribuyentes (México)' },
  { code: 'RIF',   label: 'RIF',   hint: 'Registro de Información Fiscal (Venezuela)' },
  { code: 'RNC',   label: 'RNC',   hint: 'Registro Nacional de Contribuyentes (Rep. Dominicana)' },
  { code: 'RUC',   label: 'RUC',   hint: 'Registro Único de Contribuyentes (Perú, Ecuador)' },
  { code: 'RUT',   label: 'RUT',   hint: 'Rol Único Tributario (Chile)' },
  { code: 'SIREN', label: 'SIREN', hint: "Système d'Identification du Répertoire des Entreprises (Francia)" },
  { code: 'SIRET', label: 'SIRET', hint: "Système d'Identification du Répertoire des Établissements (Francia)" },
  { code: 'TIN',   label: 'TIN',   hint: 'Taxpayer Identification Number (Internacional)' },
  { code: 'UTR',   label: 'UTR',   hint: 'Unique Taxpayer Reference (Reino Unido)' },
  { code: 'VIES',  label: 'VIES',  hint: 'VAT Information Exchange System (UE)' },
  { code: 'OTRO',  label: 'Otro',  hint: 'Personalizado' },
]