import { useState, type ReactNode } from 'react'
import type { Sale, Expense } from '@/types'
import { generateExcelTSV } from '@/lib/csv'
// Asegúrate de importar también downloadTsv o downloadCsv desde '@/lib'
import { downloadCsv } from '@/lib'
import {
  formatCurrency,
  getTranslations,
  translatePaymentMethod,
  generateStatsPdf,
  downloadPdf,
} from '@/lib'
import { Button, PanelHeader, ConfirmDialog } from '@/components'

interface EstadisticasSectionProps {
  sales: Sale[]
  expenses: Expense[]
  currency: string
  locale: string
  language: string
  payMethods: string[]
  businessName: string
  onCloseRegister: () => void
}

export function EstadisticasSection({
  sales,
  expenses,
  currency,
  locale,
  language,
  payMethods,
  businessName,
  onCloseRegister,
}: EstadisticasSectionProps) {
  const [confirmClose, setConfirmClose] = useState(false)
  
  // Estados de los acordeones
  const [showSales, setShowSales] = useState(false)
  const [showExpenses, setShowExpenses] = useState(false)
  const [showProducts, setShowProducts] = useState(false)
  const [showHourlyChart, setShowHourlyChart] = useState(false)
  const [showPdfModal, setShowPdfModal] = useState(false)
  const [pdfOptions, setPdfOptions] = useState({
    sales: true,
    products: true,
    hourly: true,
  })
  const t = getTranslations(language)

  const totalVentas = sales.reduce((s, v) => s + v.total, 0)
  const totalEgresos = expenses.reduce((s, e) => s + e.amount, 0)
  const ganancias = totalVentas - totalEgresos
    // Calcular fechas de inicio y fin
  // Juntamos ventas y egresos, y ordenamos por timestamp
  const allTimestamps = [
    ...sales.map(s => s.timestamp),
    ...expenses.map(e => e.timestamp)
  ]

  // Si hay movimientos, sacamos el primero y el último
  // (Los timestamps tienen formato "DD/MM/YY, HH:mm", por lo que se pueden comparar directamente)
  const sortedDates = allTimestamps.sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
  
  let dateRangeText = t.stats.noMovements
  if (sortedDates.length > 0) {
    const firstDate = sortedDates[0].split(',')[0] // Solo la fecha sin la hora
    const lastDate = sortedDates[sortedDates.length - 1].split(',')[0]
    
    if (firstDate === lastDate) {
      dateRangeText = `${t.stats.subtitleRange} (${firstDate})`
    } else {
      dateRangeText = `${t.stats.subtitleRange} ${t.stats.fromDate} ${firstDate} ${t.stats.toDate} ${lastDate}`
    }
  }

  const salesByMethod = groupByMethod(sales)
  const expensesByMethod = groupByMethod(expenses)
  const allMethods = [
    ...new Set([
      ...payMethods,
      ...Object.keys(salesByMethod),
      ...Object.keys(expensesByMethod),
    ]),
  ]

  // Ventas por producto
  const productSales = sales.reduce<Record<string, number>>((acc, sale) => {
    if (sale.lines) {
      sale.lines.forEach(line => {
        acc[line.name] = (acc[line.name] || 0) + line.subtotal
      })
    }
    return acc
  }, {})
  const sortedProducts = Object.entries(productSales).sort((a, b) => b[1] - a[1])

  // Ventas por hora
    // Agrupar ventas por hora
  const salesByHour = sales.reduce<Record<number, number>>((acc, sale) => {
    // Buscamos el formato "HH:mm" o "H:mm"
    const match = sale.timestamp.match(/(\d{1,2}):\d{2}/)
    if (match) {
      let hour = parseInt(match[1], 10)
      // Si el timestamp incluye AM/PM, ajustamos la hora a formato 24h
      const isPM = sale.timestamp.toLowerCase().includes('p. m.') || sale.timestamp.toLowerCase().includes('pm')
      const isAM = sale.timestamp.toLowerCase().includes('a. m.') || sale.timestamp.toLowerCase().includes('am')
      
      if (isPM && hour < 12) hour += 12
      if (isAM && hour === 12) hour = 0
      
      acc[hour] = (acc[hour] || 0) + sale.total
    }
    return acc
  }, {})
  const activeHours = Object.keys(salesByHour).map(Number)
  const minHour = activeHours.length > 0 ? Math.min(...activeHours) : 8
  const maxHour = activeHours.length > 0 ? Math.max(...activeHours) : 18
  const maxSaleAmount = Math.max(...Object.values(salesByHour), 1)

  const exportPdf = () => {
    const doc = generateStatsPdf(sales, expenses, payMethods, {
      title: t.stats.title,
      subtitle: t.stats.subtitle,
      businessName,
      generatedOn: t.stats.date,
      dateRange: dateRangeText,
      includeSalesTable: pdfOptions.sales,
      includeProducts: pdfOptions.products,
      includeHourlyChart: pdfOptions.hourly,
      sections: {
        summary: t.stats.title,
        byMethod: t.stats.byPaymentMethod,
        sales: t.stats.salesMade,
        expenses: t.stats.expensesRegistered,
        products: 'Ventas por producto', // Podrías usar el diccionario
        hourly: 'Ventas por hora',
      },
      kpi: {
        totalSales: t.stats.totalSales,
        totalExpenses: t.stats.totalExpenses,
        netProfit: t.stats.netProfit,
      },
      method: {
        name: t.stats.method,
        income: t.stats.income,
        expenses: t.stats.expenses,
        balance: t.stats.balance,
      },
      sale: {
        date: t.stats.date,
        table: t.stats.table,
        subtotal: t.stats.subtotal,
        tax: t.stats.tax,
        tip: t.stats.tip,
        total: t.stats.total,
        method: t.stats.method,
      },
      expense: {
        date: t.stats.date,
        type: t.expenses.type,
        name: t.expenses.name,
        provider: t.expenses.provider,
        amount: t.expenses.amount,
        method: t.expenses.method,
      },
      typeLabels: { expense: t.expenses.expense, refund: t.expenses.refund },
      currency,
      locale,
    })
    downloadPdf(doc, `estadisticas-${new Date().toISOString().slice(0, 10)}.pdf`)
  }
  const exportExcel = () => {
    // Preparamos los datos consolidados
    const totalEgresos = expenses.reduce((s, e) => s + e.amount, 0)
    const ganancias = totalVentas - totalEgresos

    const methodData = allMethods.map(m => {
      const inc = salesByMethod[m] ?? 0
      const exp = expensesByMethod[m] ?? 0
      return { method: m, income: inc, expenses: exp, balance: inc - exp }
    })

    const productsData = Object.entries(productSales)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)

    const headers = {
      title: t.stats.title,
      summary: 'Resumen General',
      method: t.stats.byPaymentMethod,
      income: t.stats.income,
      expenses: t.stats.expensesRegistered,
      balance: t.stats.balance,
      sales: t.stats.salesMade,
      date: t.stats.date,
      table: t.stats.table,
      subtotal: t.stats.subtotal,
      tax: t.stats.tax,
      tip: t.stats.tip,
      total: t.stats.total,
      paymentMethod: t.stats.method,
      products: 'Ventas por producto',
      productName: 'Producto',
      productTotal: 'Total Vendido',
      expenseType: t.expenses.type,
      expenseName: t.expenses.name,
      provider: t.expenses.provider,
      amount: t.expenses.amount,
    }

    const tsv = generateExcelTSV({
      dateRange: dateRangeText,
      totalSales: totalVentas,
      totalExpenses: totalEgresos,
      netProfit: ganancias,
      methodData,
      salesData: [...sales].reverse(),
      productsData,
      expensesData: [...expenses].reverse(),
      currency,
      locale
    }, headers)

    // Descargar el archivo
    
  downloadCsv(`reporte-${new Date().toISOString().slice(0, 10)}.csv`, tsv)
}
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <PanelHeader
        tone="blue-dark"
        eyebrow={t.stats.title}
        title={dateRangeText} // 👈 AQUÍ REEMPLAZAMOS LA VARIABLE
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              onClick={() => setShowPdfModal(true)}
              disabled={sales.length === 0 && expenses.length === 0}
              style={{
                color: 'var(--panel-blue-text-light)',
                borderColor: 'rgba(255,255,255,0.25)',
              }}
            >
              {t.stats.exportPdf}
            </Button>
                        <Button
              variant="secondary"
              onClick={exportExcel}
              disabled={sales.length === 0 && expenses.length === 0}
              style={{
                color: 'var(--panel-blue-text-light)',
                borderColor: 'rgba(255,255,255,0.25)',
              }}
            >
              Exportar Excel
            </Button>
            <Button
              variant="danger"
              onClick={() => setConfirmClose(true)}
              disabled={sales.length === 0 && expenses.length === 0}
            >
              {t.stats.closeRegister}
            </Button>
          </div>
        }
      />

      {/* 🔥 CONTENEDOR ÚNICO CON SCROLL 🔥 */}
      <div className="scroll-hide" style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        
        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
          <KpiCard label={t.stats.totalSales} value={formatCurrency(totalVentas, currency, locale)} color="var(--green)" subtitle={`${sales.length} ${t.stats.transactions}`} />
          <KpiCard label={t.stats.totalExpenses} value={formatCurrency(totalEgresos, currency, locale)} color="var(--red)" subtitle={`${expenses.length} ${t.stats.records}`} />
          <KpiCard label={t.stats.netProfit} value={formatCurrency(ganancias, currency, locale)} color={ganancias >= 0 ? 'var(--green)' : 'var(--red)'} />
        </div>

        {/* Acumulado por método */}
        <SectionBlock title={t.stats.byPaymentMethod}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '10px 16px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', gap: 12, fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'center' }}>
            <div>{t.stats.method}</div>
            <div>{t.stats.income}</div>
            <div>{t.stats.expenses}</div>
            <div>{t.stats.balance}</div>
          </div>
          {allMethods.map((m, i) => {
            const inc = salesByMethod[m] ?? 0
            const exp = expensesByMethod[m] ?? 0
            const bal = inc - exp
            return (
              <div key={m} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', padding: '12px 16px', borderBottom: i === allMethods.length - 1 ? 'none' : '1px solid var(--bg)', gap: 12 }}>
                <span style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 500, textAlign: 'left' }}>{translatePaymentMethod(m, language)}</span>
                <span className="num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)', textAlign: 'right' }}>{formatCurrency(inc, currency, locale)}</span>
                <span className="num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)', textAlign: 'right' }}>{formatCurrency(exp, currency, locale)}</span>
                <span className="num" style={{ fontSize: 13, fontWeight: 700, color: bal >= 0 ? 'var(--green)' : 'var(--red)', textAlign: 'right' }}>{formatCurrency(bal, currency, locale)}</span>
              </div>
            )
          })}
        </SectionBlock>

        {/* Desplegable: Ventas Realizadas */}
        <div style={{ marginBottom: 16 }}>
          <AccordionButton title={t.stats.salesMade} isOpen={showSales} onClick={() => setShowSales(!showSales)} />
          {showSales && (
            <div style={{ marginTop: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              {sales.length === 0 ? (
                <EmptyMessage>{t.stats.noSales}</EmptyMessage>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', padding: '10px 16px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', gap: 12, fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'center' }}>
                    <div>{t.stats.table}</div>
                    <div>{t.stats.method}</div>
                    <div>{t.stats.date}</div>
                    <div>{t.stats.subtotal}</div>
                    <div>{t.stats.tax}</div>
                    <div>{t.stats.tip}</div>
                    <div>{t.stats.total}</div>
                  </div>
                  {[...sales].reverse().map((s, i) => (
                    <div key={s.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', alignItems: 'center', padding: '10px 16px', borderBottom: i === sales.length - 1 ? 'none' : '1px solid var(--bg)', gap: 12 }}>
                      <span style={{ fontSize: 13, color: 'var(--dark)', fontWeight: 500, textAlign: 'left' }}>{s.tableLabel}</span>
                      <span style={{ fontSize: 12, color: 'var(--mid)', textAlign: 'left' }}>{translatePaymentMethod(s.method, language)}</span>
                      <span style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'left' }}>{s.timestamp}</span>
                      <span className="num" style={{ fontSize: 13, color: 'var(--mid)', textAlign: 'right' }}>{formatCurrency(s.subtotal, currency, locale)}</span>
                      <span className="num" style={{ fontSize: 13, color: 'var(--amber)', textAlign: 'right' }}>{formatCurrency(s.taxAmount, currency, locale)}</span>
                      <span className="num" style={{ fontSize: 13, color: 'var(--mid)', textAlign: 'right' }}>{formatCurrency(s.tipAmount, currency, locale)}</span>
                      <span className="num" style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)', textAlign: 'right' }}>{formatCurrency(s.total, currency, locale)}</span>
                    </div>
                  ))}
                  {/* Fila TOTAL ventas */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', alignItems: 'center', padding: '12px 16px', background: 'var(--bg)', gap: 12, borderTop: '2px solid var(--border)', fontSize: 13, fontWeight: 700, color: 'var(--dark)' }}>
                    <span />
                    <span />
                    <span style={{ textAlign: 'left' }}>TOTAL</span>
                    <span className="num" style={{ textAlign: 'right' }}>{formatCurrency(sales.reduce((a, x) => a + x.subtotal, 0), currency, locale)}</span>
                    <span className="num" style={{ textAlign: 'right', color: 'var(--amber)' }}>{formatCurrency(sales.reduce((a, x) => a + x.taxAmount, 0), currency, locale)}</span>
                    <span className="num" style={{ textAlign: 'right' }}>{formatCurrency(sales.reduce((a, x) => a + x.tipAmount, 0), currency, locale)}</span>
                    <span className="num" style={{ textAlign: 'right', color: 'var(--green)' }}>{formatCurrency(totalVentas, currency, locale)}</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Desplegable: Balance por producto */}
        <div style={{ marginBottom: 16 }}>
          <AccordionButton title="Balance de ventas por producto" isOpen={showProducts} onClick={() => setShowProducts(!showProducts)} />
          {showProducts && (
            <div style={{ marginTop: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              {sortedProducts.length === 0 ? (
                <EmptyMessage>Sin ventas registradas.</EmptyMessage>
              ) : (
                <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                  {sortedProducts.map(([name, total], i) => (
                    <div key={name} style={{ display: 'grid', gridTemplateColumns: '1fr 140px', alignItems: 'center', padding: '10px 16px', borderBottom: i === sortedProducts.length - 1 ? 'none' : '1px solid var(--bg)' }}>
                      <span style={{ fontSize: 13, color: 'var(--dark)', fontWeight: 500 }}>{name}</span>
                      <span className="num" style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)', textAlign: 'right' }}>{formatCurrency(total, currency, locale)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desplegable: Ventas por hora */}
        <div style={{ marginBottom: 16 }}>
          <AccordionButton title="Ventas por hora (Curva del día)" isOpen={showHourlyChart} onClick={() => setShowHourlyChart(!showHourlyChart)} />
          {showHourlyChart && (
            <div style={{ marginTop: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '24px 16px' }}>
              {sales.length === 0 ? (
                <EmptyMessage>Sin ventas registradas.</EmptyMessage>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 200, borderBottom: '1px solid var(--border)', paddingBottom: 8, position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 8, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none', zIndex: 0 }}>
                      <div style={{ borderTop: '1px dashed var(--bg)', width: '100%' }} />
                      <div style={{ borderTop: '1px dashed var(--bg)', width: '100%' }} />
                      <div style={{ borderTop: '1px dashed var(--bg)', width: '100%' }} />
                    </div>
                                        {Array.from({ length: maxHour - minHour + 1 }).map((_, i) => {
                      const hour = minHour + i
                      const amount = salesByHour[hour] || 0
                      const heightPercent = (amount / maxSaleAmount) * 100
                      
                      return (
                        <div key={hour} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', zIndex: 1, gap: 4 }} title={`${String(hour).padStart(2, '0')}:00 - ${formatCurrency(amount, currency, locale)}`}>
                          
                          {/* Etiqueta con el valor exacto */}
                          {amount > 0 && (
                            <span className="num" style={{ fontSize: 9, color: 'var(--muted)', marginBottom: 2, fontWeight: 600, whiteSpace: 'nowrap' }}>
                              {formatCurrency(amount, currency, locale)}
                            </span>
                          )}
                          
                          {/* Barra con el nuevo color */}
                          <div
                            style={{
                              width: '100%',
                              maxWidth: 40,
                              height: `${heightPercent}%`,
                              minHeight: amount > 0 ? 4 : 0,
                              background: amount > 0 ? '#55b17b' : 'transparent',
                              transition: 'height 300ms',
                            }}
                          />
                        </div>
                      )
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {Array.from({ length: maxHour - minHour + 1 }).map((_, i) => (
                      <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: 'var(--muted)', fontWeight: 500 }}>{String(minHour + i).padStart(2, '0')}:00</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desplegable: Egresos */}
        <div style={{ marginBottom: 16 }}>
          <AccordionButton title={t.stats.expensesRegistered} isOpen={showExpenses} onClick={() => setShowExpenses(!showExpenses)} />
          {showExpenses && (
            <div style={{ marginTop: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              {expenses.length === 0 ? (
                <EmptyMessage>{t.stats.noExpenses}</EmptyMessage>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: '10px 16px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', gap: 12, fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'center' }}>
                    <div>{t.expenses.type}</div>
                    <div>{t.expenses.name}</div>
                    <div>{t.expenses.method}</div>
                    <div>{t.stats.date}</div>
                    <div>{t.expenses.amount}</div>
                  </div>
                  {[...expenses].reverse().map((e, i) => {
                    const isGasto = e.type === 'gasto'
                    return (
                      <div key={e.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', alignItems: 'center', padding: '10px 16px', borderBottom: i === expenses.length - 1 ? 'none' : '1px solid var(--bg)', gap: 12 }}>
                        <div style={{ textAlign: 'left' }}>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 10, background: isGasto ? 'var(--red-dim)' : 'var(--amber-dim)', color: isGasto ? 'var(--red)' : 'var(--amber)' }}>
                            {isGasto ? t.expenses.expense : t.expenses.refund}
                          </span>
                        </div>
                        <span style={{ fontSize: 13, color: 'var(--dark)', fontWeight: 500, textAlign: 'left' }}>{e.name}</span>
                        <span style={{ fontSize: 12, color: 'var(--mid)', textAlign: 'left' }}>{translatePaymentMethod(e.method, language)}</span>
                        <span style={{ fontSize: 11, color: 'var(--muted)', textAlign: 'left' }}>{e.timestamp}</span>
                        <span className="num" style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)', textAlign: 'right' }}>{formatCurrency(e.amount, currency, locale)}</span>
                      </div>
                    )
                  })}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', alignItems: 'center', padding: '12px 16px', background: 'var(--bg)', gap: 12, borderTop: '2px solid var(--border)', fontSize: 13, fontWeight: 700, color: 'var(--dark)' }}>
                    <span />
                    <span />
                    <span />
                    <span style={{ textAlign: 'left' }}>TOTAL</span>
                    <span className="num" style={{ textAlign: 'right', color: 'var(--red)' }}>{formatCurrency(totalEgresos, currency, locale)}</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

      </div>
            {/* ── Modal de opciones de PDF ───────────────────────────────── */}
      {showPdfModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(44,31,20,0.5)',
            zIndex: 1500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: 24,
              width: 400,
              boxShadow: '0 12px 40px rgba(44,31,20,0.3)',
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--dark)', marginBottom: 8 }}>
              Opciones del informe
            </div>
            <div style={{ fontSize: 12, color: 'var(--mid)', marginBottom: 20 }}>
              Selecciona qué información deseas incluir en el PDF:
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={pdfOptions.sales}
                  onChange={e => setPdfOptions({ ...pdfOptions, sales: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: 'var(--accent)' }}
                />
                <span style={{ fontSize: 13, color: 'var(--dark)' }}>Incluir tabla de Ventas Realizadas</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={pdfOptions.products}
                  onChange={e => setPdfOptions({ ...pdfOptions, products: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: 'var(--accent)' }}
                />
                <span style={{ fontSize: 13, color: 'var(--dark)' }}>Incluir Balance por Producto</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={pdfOptions.hourly}
                  onChange={e => setPdfOptions({ ...pdfOptions, hourly: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: 'var(--accent)' }}
                />
                <span style={{ fontSize: 13, color: 'var(--dark)' }}>Incluir Gráfico de Ventas por Hora</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setShowPdfModal(false)}>
                Cancelar
              </Button>
              <Button onClick={exportPdf}>
                Generar PDF
              </Button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirmClose}
        title={t.stats.closeRegister}
        message={t.stats.closeRegisterWarning}
        confirmLabel={t.stats.closeRegister}
        cancelLabel={t.actions.cancel}
        tone="danger"
        onConfirm={() => {
          onCloseRegister()
          setConfirmClose(false)
        }}
        onCancel={() => setConfirmClose(false)}
      />
    </div>
  )
}

/* ─── Sub-componentes ────────────────────────────────────────────────── */

function AccordionButton({ title, isOpen, onClick }: { title: string; isOpen: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit' }}>
      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--dark)' }}>{title}</span>
      <span style={{ fontSize: 12, color: 'var(--muted)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}>▼</span>
    </button>
  )
}

function groupByMethod(items: (Sale | Expense)[]): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, item) => {
    const value = 'total' in item ? item.total : item.amount
    acc[item.method] = (acc[item.method] ?? 0) + value
    return acc
  }, {})
}

function KpiCard({ label, value, color, subtitle }: { label: string; value: string; color: string; subtitle?: string }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '18px 20px' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>{label}</div>
      <div className="num" style={{ fontSize: 22, fontWeight: 700, color, letterSpacing: '-0.02em' }}>{value}</div>
      {subtitle && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{subtitle}</div>}
    </div>
  )
}

function SectionBlock({ title, children, last = false }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ marginBottom: last ? 0 : 28 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 12 }}>{title}</div>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>{children}</div>
    </div>
  )
}

function EmptyMessage({ children }: { children: ReactNode }) {
  return (
    <div style={{ color: 'var(--muted)', fontSize: 13, padding: '20px 16px' }}>{children}</div>
  )
}