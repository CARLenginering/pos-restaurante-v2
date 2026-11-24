import { useState, type ReactNode } from 'react'
import type { Expense, ExpenseType, Provider } from '@/types'
import {
  formatCurrency,
  nowStr,
  uid,
  getTranslations,
  translatePaymentMethod,
} from '@/lib'
import { Button, Input, Select, PanelHeader } from '@/components'

interface EgresosSectionProps {
  expenses: Expense[]
  providers: Provider[]
  currency: string
  locale: string
  language: string
  payMethods: string[]
  onAdd: (expense: Expense, newProvider?: Provider) => void
}

interface FormState {
  type: ExpenseType
  name: string
  provider: string
  amount: string
  method: string
}

export function EgresosSection({
  expenses,
  providers,
  currency,
  locale,
  language,
  payMethods,
  onAdd,
}: EgresosSectionProps) {
  const [form, setForm] = useState<FormState>({
    type: 'gasto',
    name: '',
    provider: '',
    amount: '',
    method: payMethods[0] ?? 'Efectivo',
  })
  const t = getTranslations(language)

  const submit = () => {
    const amount = parseFloat(form.amount)
    if (!form.name.trim() || !Number.isFinite(amount) || amount <= 0) return

    const providerName = form.provider.trim()
    const existing = providers.find(
      p => p.name.toLowerCase() === providerName.toLowerCase(),
    )

    let newProvider: Provider | undefined
    if (providerName && !existing) {
      newProvider = { id: uid(), name: providerName }
    }

    onAdd(
      {
        id: uid(),
        type: form.type,
        name: form.name.trim(),
        provider: providerName,
        amount,
        method: form.method,
        timestamp: nowStr(locale),
      },
      newProvider,
    )

    setForm(f => ({ ...f, name: '', amount: '' }))
  }

  const totalGastos = expenses
    .filter(e => e.type === 'gasto')
    .reduce((s, e) => s + e.amount, 0)
  const totalDevoluciones = expenses
    .filter(e => e.type === 'devolucion')
    .reduce((s, e) => s + e.amount, 0)
  const totalEgresos = totalGastos + totalDevoluciones

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <PanelHeader
        tone="brown"
        eyebrow={t.expenses.title}
        title={t.expenses.subtitle}
      />

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Formulario */}
        <div
          className="scroll-hide"
          style={{
            width: 320,
            borderRight: '1px solid var(--border)',
            background: 'var(--surface)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            flexShrink: 0,
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--dark)',
              marginBottom: 4,
            }}
          >
            {t.expenses.register}
          </div>

          <div>
            <FieldLabel>{t.expenses.type}</FieldLabel>
            <div
              style={{
                display: 'flex',
                border: '1px solid var(--border)',
                borderRadius: 6,
                overflow: 'hidden',
              }}
            >
              {(['gasto', 'devolucion'] as const).map(tp => {
                const active = form.type === tp
                return (
                  <button
                    key={tp}
                    onClick={() => setForm(f => ({ ...f, type: tp }))}
                    style={{
                      flex: 1,
                      height: 34,
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: 12,
                      fontWeight: 500,
                      background: active ? 'var(--accent)' : 'transparent',
                      color: active ? '#fff' : 'var(--mid)',
                    }}
                  >
                    {tp === 'gasto' ? t.expenses.expense : t.expenses.refund}
                  </button>
                )
              })}
            </div>
          </div>

          <Input
            label={t.expenses.name}
            placeholder={t.expenses.namePlaceholder}
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />

          <div>
            <Input
              label={t.expenses.provider}
              list="providers-list"
              placeholder={t.expenses.providerPlaceholder}
              value={form.provider}
              onChange={e => setForm(f => ({ ...f, provider: e.target.value }))}
            />
            <datalist id="providers-list">
              {providers.map(p => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
          </div>

          <Input
            label={t.expenses.amount}
            type="number"
            min={0}
            step={0.01}
            placeholder="0.00"
            value={form.amount}
            onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
          />

          <Select
            label={t.expenses.method}
            value={form.method}
            onChange={e => setForm(f => ({ ...f, method: e.target.value }))}
          >
            {payMethods.map(m => (
              <option key={m} value={m}>
                {translatePaymentMethod(m, language)}
              </option>
            ))}
          </Select>

          <Button onClick={submit}>{t.expenses.register}</Button>
        </div>

        {/* Lista */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            className="scroll-hide"
            style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}
          >
            {expenses.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '60px 0',
                  color: 'var(--muted)',
                  fontSize: 13,
                }}
              >
                {t.expenses.empty}
              </div>
            ) : (
              <>
                {/* Header de la lista */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 12,
                    padding: '10px 14px',
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: '6px 6px 0 0',
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    textAlign: 'center',
                  }}
                >
                  <div>{t.expenses.type}</div>
                  <div>{t.expenses.name}</div>
                  <div>{t.expenses.method}</div>
                  <div>{t.stats.date}</div>
                  <div>{t.expenses.amount}</div>
                </div>

                {/* Filas */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0,
                    borderLeft: '1px solid var(--border)',
                    borderRight: '1px solid var(--border)',
                    borderBottom: '1px solid var(--border)',
                    borderRadius: '0 0 6px 6px',
                    overflow: 'hidden',
                  }}
                >
                  {[...expenses].reverse().map(e => (
                    <ExpenseRow
                      key={e.id}
                      expense={e}
                      currency={currency}
                      locale={locale}
                      language={language}
                      expenseLabel={t.expenses.expense}
                      refundLabel={t.expenses.refund}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Totales */}
          <div
            style={{
              borderTop: '1px solid var(--border)',
              padding: '14px 24px',
              background: 'var(--surface)',
              display: 'flex',
              gap: 24,
              flexShrink: 0,
            }}
          >
            <TotalBlock
              label={t.expenses.totalExpenses}
              value={totalGastos}
              color="var(--red)"
              currency={currency}
              locale={locale}
            />
            <TotalBlock
              label={t.expenses.totalRefunds}
              value={totalDevoluciones}
              color="var(--amber)"
              currency={currency}
              locale={locale}
            />
            <TotalBlock
              label={t.expenses.total}
              value={totalEgresos}
              color="var(--dark)"
              currency={currency}
              locale={locale}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Sub-componentes ────────────────────────────────────────────────── */

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        marginBottom: 5,
        display: 'block',
      }}
    >
      {children}
    </label>
  )
}

interface ExpenseRowProps {
  expense: Expense
  currency: string
  locale: string
  language: string
  expenseLabel: string
  refundLabel: string
}

function ExpenseRow({
  expense,
  currency,
  locale,
  language,
  expenseLabel,
  refundLabel,
}: ExpenseRowProps) {
  const isGasto = expense.type === 'gasto'

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
      }}
    >
      {/* Tipo */}
      <div style={{ textAlign: 'left' }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: '2px 7px',
            borderRadius: 10,
            background: isGasto ? 'var(--red-dim)' : 'var(--amber-dim)',
            color: isGasto ? 'var(--red)' : 'var(--amber)',
          }}
        >
          {isGasto ? expenseLabel : refundLabel}
        </span>
      </div>

      {/* Nombre + Proveedor */}
      <div style={{ minWidth: 0, textAlign: 'left' }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--dark)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {expense.name}
        </div>
        {expense.provider && (
          <div
            style={{
              fontSize: 11,
              color: 'var(--muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {expense.provider}
          </div>
        )}
      </div>

      {/* Método */}
      <span
        style={{
          fontSize: 12,
          color: 'var(--mid)',
          textAlign: 'left',
        }}
      >
        {translatePaymentMethod(expense.method, language)}
      </span>

      {/* Fecha */}
      <span
        style={{
          fontSize: 11,
          color: 'var(--muted)',
          textAlign: 'left',
        }}
      >
        {expense.timestamp}
      </span>

      {/* Monto */}
      <span
        className="num"
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--dark)',
          textAlign: 'right',
        }}
      >
        {formatCurrency(expense.amount, currency, locale)}
      </span>
    </div>
  )
}

function TotalBlock({
  label,
  value,
  color,
  currency,
  locale,
}: {
  label: string
  value: number
  color: string
  currency: string
  locale: string
}) {
  return (
    <div>
      <div
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: 'var(--muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
        }}
      >
        {label}
      </div>
      <div
        className="num"
        style={{
          fontSize: 18,
          fontWeight: 700,
          color,
          marginTop: 2,
        }}
      >
        {formatCurrency(value, currency, locale)}
      </div>
    </div>
  )
}