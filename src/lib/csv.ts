import type { Sale, Expense } from '@/types'



export const toCsv = (rows: (string | number)[][]): string => {
  return rows
    .map(row =>
      row
        .map(cell => {
          const str = String(cell ?? '')
          // Limpiamos saltos de línea y tabulaciones
          const clean = str.replace(/\r?\n/g, ' ').replace(/\t/g, ' ')
          // Si tiene comas o comillas, lo envolvemos
          if (clean.includes(',') || clean.includes('"')) {
            return `"${clean.replace(/"/g, '""')}"`
          }
          return clean
        })
        .join(',') // 👈 Usamos coma
    )
    .join('\n')
}
export const salesToCsv = (
  sales: Sale[],
  headers: {
    date: string
    table: string
    subtotal: string
    tax: string
    tip: string
    total: string
    method: string
  },
): string => {
  const rows: (string | number)[][] = [
    [
      headers.date,
      headers.table,
      headers.subtotal,
      headers.tax,
      headers.tip,
      headers.total,
      headers.method,
    ],
    ...sales.map(s => [
      s.timestamp,
      s.tableLabel,
      s.subtotal.toFixed(2),
      s.taxAmount.toFixed(2),
      s.tipAmount.toFixed(2),
      s.total.toFixed(2),
      s.method,
    ]),
  ]
  return toCsv(rows)
}

export const expensesToCsv = (
  expenses: Expense[],
  headers: {
    date: string
    type: string
    name: string
    provider: string
    amount: string
    method: string
  },
): string => {
  const rows: (string | number)[][] = [
    [
      headers.date,
      headers.type,
      headers.name,
      headers.provider,
      headers.amount,
      headers.method,
    ],
    ...expenses.map(e => [
      e.timestamp,
      e.type === 'gasto' ? headers.type : 'refund',
      e.name,
      e.provider,
      e.amount.toFixed(2),
      e.method,
    ]),
  ]
  return toCsv(rows)
}

export const downloadCsv = (filename: string, content: string): void => {
  // BOM UTF-8 para que Excel lea las tildes
  const blob = new Blob(['\uFEFF' + content], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/* ─── CSV unificado de estadísticas ──────────────────────────────────── */

export interface StatsCsvHeaders {
  section: {
    summary: string
    byMethod: string
    sales: string
    expenses: string
  }
  kpi: {
    totalSales: string
    totalExpenses: string
    netProfit: string
  }
  method: {
    name: string
    income: string
    expenses: string
    balance: string
  }
  sale: {
    date: string
    table: string
    subtotal: string
    tax: string
    tip: string
    total: string
    method: string
  }
  expense: {
    date: string
    type: string
    name: string
    provider: string
    amount: string
    method: string
  }
  typeLabels: { expense: string; refund: string }
}

export const statsToCsv = (
  sales: Sale[],
  expenses: Expense[],
  payMethods: string[],
  h: StatsCsvHeaders,
): string => {
  const rows: (string | number)[][] = []

  const totalVentas = sales.reduce((s, v) => s + v.total, 0)
  const totalEgresos = expenses.reduce((s, e) => s + e.amount, 0)
  const ganancias = totalVentas - totalEgresos

  /* ── Bloque 1: Resumen ───────────────────────────────────────── */
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([h.section.summary.toUpperCase()])
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([])
  rows.push([h.kpi.totalSales, totalVentas.toFixed(2)])
  rows.push([h.kpi.totalExpenses, totalEgresos.toFixed(2)])
  rows.push([h.kpi.netProfit, ganancias.toFixed(2)])
  rows.push([])
  rows.push([])

  /* ── Bloque 2: Acumulado por método ──────────────────────────── */
  const salesByMethod: Record<string, number> = {}
  sales.forEach(s => {
    salesByMethod[s.method] = (salesByMethod[s.method] ?? 0) + s.total
  })
  const expensesByMethod: Record<string, number> = {}
  expenses.forEach(e => {
    expensesByMethod[e.method] = (expensesByMethod[e.method] ?? 0) + e.amount
  })
  const allMethods = [
    ...new Set([
      ...payMethods,
      ...Object.keys(salesByMethod),
      ...Object.keys(expensesByMethod),
    ]),
  ]

  rows.push(['═══════════════════════════════════════════════'])
  rows.push([h.section.byMethod.toUpperCase()])
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([])
  rows.push([h.method.name, h.method.income, h.method.expenses, h.method.balance])
  allMethods.forEach(m => {
    const inc = salesByMethod[m] ?? 0
    const exp = expensesByMethod[m] ?? 0
    rows.push([m, inc.toFixed(2), exp.toFixed(2), (inc - exp).toFixed(2)])
  })
  rows.push([])
  rows.push([])

  /* ── Bloque 3: Ventas ────────────────────────────────────────── */
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([h.section.sales.toUpperCase()])
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([])
  rows.push([
    h.sale.date,
    h.sale.table,
    h.sale.subtotal,
    h.sale.tax,
    h.sale.tip,
    h.sale.total,
    h.sale.method,
  ])
  ;[...sales].reverse().forEach(s => {
    rows.push([
      s.timestamp,
      s.tableLabel,
      s.subtotal.toFixed(2),
      s.taxAmount.toFixed(2),
      s.tipAmount.toFixed(2),
      s.total.toFixed(2),
      s.method,
    ])
  })
  rows.push([
    '',
    'TOTAL',
    sales.reduce((a, x) => a + x.subtotal, 0).toFixed(2),
    sales.reduce((a, x) => a + x.taxAmount, 0).toFixed(2),
    sales.reduce((a, x) => a + x.tipAmount, 0).toFixed(2),
    totalVentas.toFixed(2),
    '',
  ])
  rows.push([])
  rows.push([])

  /* ── Bloque 4: Egresos ───────────────────────────────────────── */
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([h.section.expenses.toUpperCase()])
  rows.push(['═══════════════════════════════════════════════'])
  rows.push([])
  rows.push([
    h.expense.date,
    h.expense.type,
    h.expense.name,
    h.expense.provider,
    h.expense.amount,
    h.expense.method,
  ])
  ;[...expenses].reverse().forEach(e => {
    rows.push([
      e.timestamp,
      e.type === 'gasto' ? h.typeLabels.expense : h.typeLabels.refund,
      e.name,
      e.provider,
      e.amount.toFixed(2),
      e.method,
    ])
  })
  rows.push([
    '',
    'TOTAL',
    '',
    '',
    totalEgresos.toFixed(2),
    '',
  ])
  rows.push([])

  return toCsv(rows)
}
export interface ExcelExportData {
  dateRange: string
  totalSales: number
  totalExpenses: number
  netProfit: number
  methodData: { method: string; income: number; expenses: number; balance: number }[]
  salesData: any[]
  productsData: { name: string; total: number }[]
  expensesData: any[]
  currency: string
  locale: string
}

export const generateExcelTSV = (data: ExcelExportData, headers: {
  title: string
  summary: string
  method: string
  income: string
  expenses: string
  balance: string
  sales: string
  date: string
  table: string
  subtotal: string
  tax: string
  tip: string
  total: string
  paymentMethod: string
  products: string
  productName: string
  productTotal: string
  expenseType: string
  expenseName: string
  provider: string
  amount: string
}): string => {
  const rows: (string | number)[][] = []
  
  const formatMoney = (val: number) => {
    return new Intl.NumberFormat(data.locale, {
      style: 'currency',
      currency: data.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val)
  }

  // 1. Encabezado
  rows.push([headers.title])
  rows.push([data.dateRange])
  rows.push([])

  // 2. Resumen
  rows.push([headers.summary])
  rows.push([headers.total, formatMoney(data.totalSales)])
  rows.push([headers.expenses, formatMoney(data.totalExpenses)])
  rows.push([headers.balance, formatMoney(data.netProfit)])
  rows.push([])
  rows.push([])

  // 3. Métodos de pago
  rows.push([headers.method])
  rows.push([headers.paymentMethod, headers.income, headers.expenses, headers.balance])
  data.methodData.forEach(m => {
    rows.push([m.method, formatMoney(m.income), formatMoney(m.expenses), formatMoney(m.balance)])
  })
  rows.push([])
  rows.push([])

  // 4. Ventas Realizadas
  rows.push([headers.sales])
  rows.push([headers.date, headers.table, headers.subtotal, headers.tax, headers.tip, headers.total, headers.paymentMethod])
  data.salesData.forEach(s => {
    rows.push([
      s.timestamp,
      s.tableLabel,
      formatMoney(s.subtotal),
      formatMoney(s.taxAmount),
      formatMoney(s.tipAmount),
      formatMoney(s.total),
      s.method
    ])
  })
  rows.push([])
  rows.push([])

  // 5. Balance por producto
  rows.push([headers.products])
  rows.push([headers.productName, headers.productTotal])
  data.productsData.forEach(p => {
    rows.push([p.name, formatMoney(p.total)])
  })
  rows.push([])
  rows.push([])

  // 6. Egresos
  rows.push([headers.expenses])
  rows.push([headers.date, headers.expenseType, headers.expenseName, headers.provider, headers.amount, headers.paymentMethod])
  data.expensesData.forEach(e => {
    rows.push([
      e.timestamp,
      e.type === 'gasto' ? 'Gasto' : 'Devolución',
      e.name,
      e.provider,
      formatMoney(e.amount),
      e.method
    ])
  })

  // Convertir a TSV
  return toCsv(rows)
}