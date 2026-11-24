import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Sale, Expense } from '@/types'

export interface PdfHeaders {
  title: string
  subtitle: string
  businessName: string
  generatedOn: string
  dateRange?: string
  
  includeSalesTable?: boolean
  includeProducts?: boolean
  includeHourlyChart?: boolean
  
  sections: {
    summary: string
    byMethod: string
    sales: string
    expenses: string
    products?: string
    hourly?: string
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
  currency: string
  locale: string
}

export const generateStatsPdf = (
  sales: Sale[],
  expenses: Expense[],
  payMethods: string[],
  h: PdfHeaders,
): jsPDF => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 15
  let y = margin

  /* ─── Encabezado ───────────────────────────────────────────── */

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(44, 31, 20)
  doc.text(h.businessName, pageWidth / 2, y + 6, { align: 'center' })

  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(107, 82, 68)
  y += 12
  doc.text(h.subtitle, pageWidth / 2, y, { align: 'center' })

  y += 6
  doc.setFontSize(9)
  doc.setTextColor(158, 138, 124)
  doc.text(`${h.generatedOn}: ${new Date().toLocaleString(h.locale)}`, pageWidth / 2, y, { align: 'center' })

  // Rango de fechas del informe
  if (h.dateRange) {
    y += 5
    doc.setTextColor(44, 31, 20)
    doc.setFontSize(10)
    doc.text(h.dateRange, pageWidth / 2, y, { align: 'center' })
  }

  y += 4
  doc.setDrawColor(221, 213, 202)
  doc.line(margin, y, pageWidth - margin, y)
  y += 8

  /* ─── KPIs ─────────────────────────────────────────────────── */

  const totalVentas = sales.reduce((s, v) => s + v.total, 0)
  const totalEgresos = expenses.reduce((s, e) => s + e.amount, 0)
  const ganancias = totalVentas - totalEgresos

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(44, 31, 20)
  doc.text(h.title, margin, y)
  y += 3

  autoTable(doc, {
    startY: y,
    body: [
      [h.kpi.totalSales, formatMoney(totalVentas, h)],
      [h.kpi.totalExpenses, formatMoney(totalEgresos, h)],
      [h.kpi.netProfit, formatMoney(ganancias, h)],
    ],
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 2 },
    columnStyles: {
      0: { textColor: [107, 82, 68], fontStyle: 'normal' },
      1: { textColor: [44, 31, 20], fontStyle: 'bold', halign: 'right' },
    },
    margin: { left: margin, right: margin },
  })

  y = (doc as any).lastAutoTable.finalY + 10

  /* ─── Acumulado por método ─────────────────────────────────── */

  const salesByMethod: Record<string, number> = {}
  sales.forEach(s => { salesByMethod[s.method] = (salesByMethod[s.method] ?? 0) + s.total })
  const expensesByMethod: Record<string, number> = {}
  expenses.forEach(e => { expensesByMethod[e.method] = (expensesByMethod[e.method] ?? 0) + e.amount })
  const allMethods = [...new Set([...payMethods, ...Object.keys(salesByMethod), ...Object.keys(expensesByMethod)])]

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(h.sections.byMethod, margin, y)
  y += 3

  autoTable(doc, {
    startY: y,
    head: [[h.method.name, h.method.income, h.method.expenses, h.method.balance]],
    body: allMethods.map(m => {
      const inc = salesByMethod[m] ?? 0
      const exp = expensesByMethod[m] ?? 0
      return [m, formatMoney(inc, h), formatMoney(exp, h), formatMoney(inc - exp, h)]
    }),
    theme: 'striped',
    headStyles: { fillColor: [36, 53, 82], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right', fontStyle: 'bold' } },
    margin: { left: margin, right: margin },
  })

  y = (doc as any).lastAutoTable.finalY + 10

  /* ─── Ventas Realizadas ────────────────────────────────────── */
  
  if (h.includeSalesTable) {
    if (y > 240) { doc.addPage(); y = margin }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text(h.sections.sales, margin, y)
    y += 3

    const salesRows = [...sales].reverse().map(s => [
      s.timestamp, s.tableLabel, formatMoney(s.subtotal, h), formatMoney(s.taxAmount, h), formatMoney(s.tipAmount, h), formatMoney(s.total, h), s.method
    ])
    salesRows.push(['', 'TOTAL', formatMoney(sales.reduce((a, x) => a + x.subtotal, 0), h), formatMoney(sales.reduce((a, x) => a + x.taxAmount, 0), h), formatMoney(sales.reduce((a, x) => a + x.tipAmount, 0), h), formatMoney(totalVentas, h), ''])

    autoTable(doc, {
      startY: y,
      head: [[h.sale.date, h.sale.table, h.sale.subtotal, h.sale.tax, h.sale.tip, h.sale.total, h.sale.method]],
      body: salesRows,
      theme: 'striped',
      headStyles: { fillColor: [58, 87, 64], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right', fontStyle: 'bold' } },
      didParseCell: data => {
        if (data.row.index === salesRows.length - 1) {
          data.cell.styles.fontStyle = 'bold'
          data.cell.styles.fillColor = [242, 237, 230]
        }
      },
      margin: { left: margin, right: margin },
    })
    y = (doc as any).lastAutoTable.finalY + 10
  }

  /* ─── Balance por Producto ─────────────────────────────────── */
  
  if (h.includeProducts) {
    if (y > 240) { doc.addPage(); y = margin }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text(h.sections.products || 'Ventas por producto', margin, y)
    y += 3

    const productSales: Record<string, number> = {}
    sales.forEach(s => {
      if (s.lines) s.lines.forEach(l => { productSales[l.name] = (productSales[l.name] || 0) + l.subtotal })
    })
    const sortedProducts = Object.entries(productSales).sort((a, b) => b[1] - a[1])

    autoTable(doc, {
      startY: y,
      head: [['Producto', 'Total vendido']],
      body: sortedProducts.map(([name, total]) => [name, formatMoney(total, h)]),
      theme: 'striped',
      headStyles: { fillColor: [184, 88, 51], textColor: 255, fontStyle: 'bold', fontSize: 9 },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
      margin: { left: margin, right: margin },
    })
    y = (doc as any).lastAutoTable.finalY + 10
  }

  /* ─── Ventas por Hora (Gráfico) ────────────────────────────── */
  
  if (h.includeHourlyChart) {
    if (y > 220) { doc.addPage(); y = margin }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text(h.sections.hourly || 'Ventas por hora', margin, y)
    y += 10

    const salesByHour: Record<number, number> = {}
    sales.forEach(s => {
      const match = s.timestamp.match(/(\d{1,2}):\d{2}/)
      if (match) {
        let hour = parseInt(match[1], 10)
        const isPM = s.timestamp.toLowerCase().includes('p. m.') || s.timestamp.toLowerCase().includes('pm')
        if (isPM && hour < 12) hour += 12
        salesByHour[hour] = (salesByHour[hour] || 0) + s.total
      }
    })

    const activeHours = Object.keys(salesByHour).map(Number)
    const minHour = activeHours.length > 0 ? Math.min(...activeHours) : 8
    const maxHour = activeHours.length > 0 ? Math.max(...activeHours) : 18
    const maxAmount = Math.max(...Object.values(salesByHour), 1)

    // Dibujar gráfico manualmente
    const chartHeight = 40
    const chartWidth = pageWidth - margin * 2
    const numBars = maxHour - minHour + 1
    const barWidth = (chartWidth / numBars) * 0.7 // Dejamos espacio entre barras
    const spacing = (chartWidth / numBars)

    // Eje X (línea base)
    doc.setDrawColor(200, 200, 200)
    doc.line(margin, y + chartHeight, pageWidth - margin, y + chartHeight)

    for (let i = 0; i < numBars; i++) {
      const hour = minHour + i
      const amount = salesByHour[hour] || 0
      const barH = (amount / maxAmount) * chartHeight
      
      const x = margin + (i * spacing) + (spacing - barWidth) / 2
      const barY = y + chartHeight - barH

      // Color de la barra (el mismo verde que en la app)
      doc.setFillColor(29, 167, 86) // #1DA756
      if (barH > 0) doc.rect(x, barY, barWidth, barH, 'F')

      // Etiqueta de la hora
      doc.setFontSize(7)
      doc.setTextColor(158, 138, 124)
      doc.text(`${hour}`, x + barWidth / 2, y + chartHeight + 4, { align: 'center' })
    }
    y += chartHeight + 15
  }

  /* ─── Egresos ──────────────────────────────────────────────── */
  
  if (y > 240) { doc.addPage(); y = margin }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(h.sections.expenses, margin, y)
  y += 3

  const expenseRows = [...expenses].reverse().map(e => [
    e.timestamp, e.type === 'gasto' ? h.typeLabels.expense : h.typeLabels.refund, e.name, e.provider, formatMoney(e.amount, h), e.method
  ])
  expenseRows.push(['', 'TOTAL', '', '', formatMoney(totalEgresos, h), ''])

  autoTable(doc, {
    startY: y,
    head: [[h.expense.date, h.expense.type, h.expense.name, h.expense.provider, h.expense.amount, h.expense.method]],
    body: expenseRows,
    theme: 'striped',
    headStyles: { fillColor: [92, 51, 32], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2 },
    columnStyles: { 4: { halign: 'right', fontStyle: 'bold' } },
    didParseCell: data => {
      if (data.row.index === expenseRows.length - 1) {
        data.cell.styles.fontStyle = 'bold'
        data.cell.styles.fillColor = [242, 237, 230]
      }
    },
    margin: { left: margin, right: margin },
  })

  /* ─── Paginación ───────────────────────────────────────────── */

  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(158, 138, 124)
    doc.text(`${i} / ${pageCount}`, pageWidth - margin, doc.internal.pageSize.getHeight() - 8, { align: 'right' })
  }

  return doc
}

/* ─── Helpers ──────────────────────────────────────────────────────── */

const formatMoney = (amount: number, h: PdfHeaders): string => {
  try {
    return new Intl.NumberFormat(h.locale, { style: 'currency', currency: h.currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)
  } catch {
    return `${h.currency} ${amount.toFixed(2)}`
  }
}

export const downloadPdf = (doc: jsPDF, filename: string): void => {
  doc.save(filename)
}