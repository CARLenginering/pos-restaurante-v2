import { useEffect, useRef, useState } from 'react'
import type { Config, OrderItem, Table, UserRole } from '@/types'
import { STATUS_META, tableLabel } from '@/constants'
import {
  formatCurrency,
  orderTotal,
  calculateTaxBreakdown,
  getTranslations,
  translatePaymentMethod,
} from '@/lib'
import {
  Button,
  PanelHeader,
  TableGraphic,
  IconEdit,
  IconCheckSmall,
  IconClose,
} from '@/components'

interface PrincipalSectionProps {
  tables: Table[]
  selectedId: number
  registerMode: boolean
  config: Config
  locale: string
  activeOrder: OrderItem[]
  onSelectTable: (id: number) => void
  onToggleRegisterMode: (mode: boolean) => void
  onOpenMenu: () => void
  onRequestBill: () => void
  onChangeQty: (itemId: string, delta: number) => void
  onRemoveItem: (itemId: string) => void
  onPay: (method: string, tipEnabled: boolean, tipRate: number) => void
  onRenameTable: (id: number, name: string) => void
  paid: number | null
  onPrintKitchenOrder: (orderToPrint: OrderItem[]) => void
    onPrintCustomerBill: (
    billType: 'single' | 'copy',
    customer?: { name?: string; id?: string; email?: string },
    tipRate?: number,
    tipAmount?: number
  ) => void
  onConfirmItemsPrinted: (itemIds: string[]) => void
  onChangeNotes: (itemId: string, notes: string) => void
  onOpenDrawer: () => void
  currentRole: UserRole | null
}

export function PrincipalSection({
  tables,
  selectedId,
  registerMode,
  config,
  locale,
  activeOrder,
  onSelectTable,
  onToggleRegisterMode,
  onOpenMenu,
  onRequestBill,
  onChangeQty,
  onRemoveItem,
  onPay,
  onRenameTable,
  onPrintKitchenOrder,
  onPrintCustomerBill,
  onConfirmItemsPrinted,
  paid,
  onChangeNotes,
  onOpenDrawer,
  currentRole,
}: PrincipalSectionProps) {
  const selected = tables.find(tb => tb.id === selectedId) ?? null
  const cur = config.currency
  const target = registerMode
    ? 'Pedido en caja'
    : selected
      ? tableLabel(selected)
      : '—'
  const t = getTranslations(config.language)

  const subtotal = orderTotal(activeOrder)
  const breakdown = calculateTaxBreakdown(subtotal, config.taxes)

  return (
    <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
      {!registerMode && (
        <TablesRail
          tables={tables}
          selectedId={selectedId}
          currency={cur}
          locale={locale}
          title={t.principal.tablesMap}
          t={t}
          onSelect={onSelectTable}
        />
      )}

      <OrderCenter
        registerMode={registerMode}
        selected={selected}
        activeOrder={activeOrder}
        currency={cur}
        locale={locale}
        t={t}
        onToggleRegisterMode={onToggleRegisterMode}
        onOpenMenu={onOpenMenu}
        onRequestBill={onRequestBill}
        onChangeQty={onChangeQty}
        onRemoveItem={onRemoveItem}
        onRenameTable={onRenameTable}
        onPrintKitchenOrder={onPrintKitchenOrder}
        onPrintCustomerBill={onPrintCustomerBill}
        onConfirmItemsPrinted={onConfirmItemsPrinted}
        onChangeNotes={onChangeNotes}
        currentRole={currentRole}
      />

      <CashRail
        currentRole={currentRole}
        config={config}
        locale={locale}
        target={target}
        activeOrder={activeOrder}
        breakdown={breakdown}
        paid={paid}
        t={t}
        onPay={onPay}
        onPrintCustomerBill={onPrintCustomerBill}
        onOpenDrawer={onOpenDrawer}
      />
    </div>
  )
}

/* ─── Tabla de mesas ─────────────────────────────────────────────────── */

function TablesRail({
  tables,
  selectedId,
  currency,
  locale,
  title,
  t,
  onSelect,
}: {
  tables: Table[]
  selectedId: number
  currency: string
  locale: string
  title: string
  t: ReturnType<typeof getTranslations>
  onSelect: (id: number) => void
}) {
  return (
    <div
      style={{
        width: 240,
        flexShrink: 0,
        borderRight: '1px solid var(--border)',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <PanelHeader tone="brown" eyebrow={title}>
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          {(['available', 'occupied', 'paying'] as const).map(key => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: STATUS_META[key].color,
                }}
              />
              <span style={{ fontSize: 10, color: 'var(--panel-brown-text-dim)' }}>
                {t.status[key]}
              </span>
            </div>
          ))}
        </div>
      </PanelHeader>

      <div
        className="scroll-hide"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 14,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 8,
          alignContent: 'start',
        }}
      >
        {tables.map(tb => {
          const active = selectedId === tb.id
          const meta = STATUS_META[tb.status]
          const total = orderTotal(tb.order)

          return (
            <button
              key={tb.id}
              onClick={() => onSelect(tb.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '8px 4px 4px',
                borderRadius: 8,
                border: 'none',
                outline: 'none',
                background: active ? meta.bg : 'transparent',
                cursor: 'pointer',
                boxShadow: active ? `0 0 0 2px ${meta.color}` : 'none',
                transition: 'box-shadow 150ms, background 150ms',
              }}
            >
              <TableGraphic
                status={tb.status}
                id={tb.id}
                label={tb.name.trim() || undefined}
                itemCount={tb.order.length}
              />
              {tb.order.length > 0 && (
                <div
                  className="num"
                  style={{
                    fontSize: 10,
                    color: meta.color,
                    marginTop: 2,
                    fontWeight: 600,
                  }}
                >
                  {formatCurrency(total, currency, locale)}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Pedido central ─────────────────────────────────────────────────── */

interface OrderCenterProps {
  registerMode: boolean
  selected: Table | null
  activeOrder: OrderItem[]
  currency: string
  locale: string
  t: ReturnType<typeof getTranslations>
  onToggleRegisterMode: (mode: boolean) => void
  onOpenMenu: () => void
  onRequestBill: () => void
  onChangeQty: (itemId: string, delta: number) => void
  onRemoveItem: (itemId: string) => void
  onRenameTable: (id: number, name: string) => void
  onPrintKitchenOrder: (orderToPrint: OrderItem[]) => void
    onPrintCustomerBill: (
    billType: 'single' | 'copy',
    customer?: { name?: string; id?: string; email?: string },
    tipRate?: number,
    tipAmount?: number
  ) => void
  onConfirmItemsPrinted: (itemIds: string[]) => void
  onChangeNotes: (itemId: string, notes: string) => void
  currentRole: UserRole | null
}

function OrderCenter({
  registerMode,
  selected,
  activeOrder,
  currency,
  locale,
  t,
  onToggleRegisterMode,
  onOpenMenu,
  onRequestBill,
  onChangeQty,
  onRemoveItem,
  onRenameTable,
  onPrintKitchenOrder,
  onPrintCustomerBill,
  onConfirmItemsPrinted,
  onChangeNotes,
}: OrderCenterProps) {
  const canAddItems = registerMode || selected !== null

  /* ─── Estado para renombrar mesa ─────────────────────────────── */
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  /* ─── Estado para impresión ──────────────────────────────────── */
  const [showReprintConfirm, setShowReprintConfirm] = useState(false)

  useEffect(() => {
    if (selected) setDraftName(selected.name)
    setIsEditing(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id])

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const startEditing = () => {
    if (!selected) return
    setDraftName(selected.name)
    setIsEditing(true)
  }

  const saveRename = () => {
    if (!selected) return
    onRenameTable(selected.id, draftName.trim())
    setIsEditing(false)
  }

  const cancelRename = () => {
    if (selected) setDraftName(selected.name)
    setIsEditing(false)
  }

  /* ─── Handler: Enviar a cocina ───────────────────────────────── */
  const handleSendToKitchen = () => {
    const unprintedItems = activeOrder.filter(i => !i.printed)
    if (unprintedItems.length > 0) {
      // Hay ítems nuevos → imprimir solo esos
      onPrintKitchenOrder(unprintedItems)
      onConfirmItemsPrinted(unprintedItems.map(i => i.menuItem.id))
    } else {
      // Todos impresos → preguntar si reimprimir
      setShowReprintConfirm(true)
    }
  }

  const handleConfirmReprint = () => {
    onPrintKitchenOrder(activeOrder)
    setShowReprintConfirm(false)
  }
  
  /* ─── Render ──────────────────────────────────────────────────── */

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <PanelHeader
        tone="green"
        action={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {/* Toggle Mesas / Caja */}
            <div
              style={{
                display: 'flex',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 6,
                overflow: 'hidden',
              }}
            >
              {[
                { key: false, label: t.principal.orders },
                { key: true, label: t.principal.register },
              ].map(({ key, label }) => {
                const active = registerMode === key
                return (
                  <button
                    key={String(key)}
                    onClick={() => onToggleRegisterMode(key)}
                    style={{
                      padding: '5px 14px',
                      fontSize: 12,
                      fontWeight: 500,
                      fontFamily: 'inherit',
                      border: 'none',
                      cursor: 'pointer',
                      background: active ? 'var(--accent)' : 'transparent',
                      color: active ? '#fff' : 'var(--panel-green-text-dim)',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            {/* Botón Enviar a Cocina */}
            {canAddItems && activeOrder.length > 0 && (
              <Button
                variant="ghost"
                onClick={handleSendToKitchen}
                style={{
                  color: 'var(--panel-green-text-dim)',
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
              >
                🖨️ Enviar a Cocina
              </Button>
            )}

            {/* Botón Pedir Cuenta (cambia estado) */}
            {!registerMode && selected && selected.status !== 'paying' && selected.order.length > 0 && (
              <Button
                variant="ghost"
                onClick={onRequestBill}
                style={{
                  color: 'var(--panel-green-text-dim)',
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
              >
                {t.actions.requestBill}
              </Button>
            )}

            {/* Botones de Imprimir Factura (cuando ya está en paying) */}
            {!registerMode && selected && selected.status === 'paying' && (
              <>
                <Button
                  variant="ghost"
                  onClick={() => onPrintCustomerBill('single')}
                  style={{
                    background: 'var(--green)',
                    color: '#fff',
                    border: '1px solid var(--green)',
                  }}
                >
                  🖨️ Imprimir Factura
                </Button>
               
              </>
            )}

            {/* Agregar ítem */}
            {canAddItems && <Button onClick={onOpenMenu}>{t.actions.addItem}</Button>}
          </div>
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {!registerMode && selected && isEditing ? (
            <>
              <input
                ref={inputRef}
                value={draftName}
                onChange={e => setDraftName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') saveRename()
                  if (e.key === 'Escape') cancelRename()
                }}
                onBlur={saveRename}
                placeholder={`Mesa ${selected.id}`}
                maxLength={20}
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--dark)',
                  background: '#fff',
                  border: '1px solid var(--accent)',
                  borderRadius: 6,
                  padding: '4px 10px',
                  fontFamily: 'inherit',
                  outline: 'none',
                  width: 160,
                }}
              />
              <button
                onClick={saveRename}
                aria-label="Guardar nombre"
                style={{
                  background: 'var(--green)',
                  border: 'none',
                  borderRadius: 4,
                  padding: 6,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#fff',
                }}
              >
                <IconCheckSmall size={12} color="#fff" />
              </button>
              <button
                onClick={cancelRename}
                aria-label="Cancelar"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: 4,
                  padding: 5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--panel-green-text-light)',
                }}
              >
                <IconClose size={12} />
              </button>
            </>
          ) : (
            <>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--panel-green-text-light)',
                }}
              >
                {registerMode
                  ? t.principal.register
                  : selected
                    ? tableLabel(selected)
                    : '—'}
              </span>

              {!registerMode && selected && (
                <>
                  <button
                    onClick={startEditing}
                    aria-label="Renombrar mesa"
                    title="Renombrar mesa"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 4,
                      borderRadius: 4,
                      display: 'flex',
                      alignItems: 'center',
                      color: 'var(--panel-green-text-dim)',
                      transition: 'color 120ms, background 120ms',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = 'var(--panel-green-text-light)'
                      e.currentTarget.style.background = 'rgba(255,255,255,0.1)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.color = 'var(--panel-green-text-dim)'
                      e.currentTarget.style.background = 'transparent'
                    }}
                  >
                    <IconEdit size={13} />
                  </button>

                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 20,
                      background: 'rgba(255,255,255,0.12)',
                      color: 'var(--panel-green-text-light)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {t.status[selected.status]}
                  </span>
                </>
              )}
            </>
          )}
        </div>
      </PanelHeader>

      {activeOrder.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 110px 100px 28px',
            padding: '8px 24px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg)',
          }}
        >
          {[t.principal.product, t.principal.quantity, t.principal.total, ''].map(
            (h, i) => (
              <div
                key={i}
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: 'var(--muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  textAlign: h === t.principal.total ? 'right' : 'left',
                }}
              >
                {h}
              </div>
            ),
          )}
        </div>
      )}

      <div
        className="scroll-hide"
        style={{ flex: 1, overflowY: 'auto', background: 'var(--surface)' }}
      >
        {activeOrder.length === 0 ? (
          <EmptyOrder canAddItems={canAddItems} t={t} />
        ) : (
          activeOrder.map((item, idx) => (
            <OrderItemRow
              key={item.menuItem.id}
              item={item}
              currency={currency}
              locale={locale}
              isLast={idx === activeOrder.length - 1}
              onChangeQty={onChangeQty}
              onRemove={onRemoveItem}
              onChangeNotes={onChangeNotes}
            />
          ))
        )}
      </div>

      {/* Modal de confirmación de reimpresión */}
      {showReprintConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(44,31,20,0.55)',
            zIndex: 1600,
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
              width: 380,
              boxShadow: '0 12px 40px rgba(44,31,20,0.3)',
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--dark)',
                marginBottom: 10,
              }}
            >
              ¿Reimprimir comanda?
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--mid)',
                marginBottom: 20,
                lineHeight: 1.5,
              }}
            >
              Todos los ítems ya fueron enviados a cocina. ¿Deseas imprimir la comanda completa nuevamente?
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setShowReprintConfirm(false)}>
                {t.actions.cancel}
              </Button>
              <Button onClick={handleConfirmReprint}>
                Reimprimir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EmptyOrder({
  canAddItems,
  t,
}: {
  canAddItems: boolean
  t: ReturnType<typeof getTranslations>
}) {
  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <rect x="8" y="10" width="20" height="18" rx="3" stroke="var(--border-strong)" strokeWidth="1.5" />
        <path d="M12 18h12M12 22h7" stroke="var(--border-strong)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M18 5v5" stroke="var(--border-strong)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)' }}>
        {canAddItems ? t.principal.noItems : t.principal.selectTable}
      </div>
      {canAddItems && (
        <div style={{ fontSize: 12, color: 'var(--muted)', opacity: 0.6 }}>
          {t.principal.useAddItem}
        </div>
      )}
    </div>
  )
}

function OrderItemRow({
  item,
  currency,
  locale,
  isLast,
  onChangeQty,
  onRemove,
  onChangeNotes,
}: {
  item: OrderItem
  currency: string
  locale: string
  isLast: boolean
  onChangeQty: (itemId: string, delta: number) => void
  onRemove: (itemId: string) => void
  onChangeNotes: (itemId: string, notes: string) => void
}) {
  const [isEditingNotes, setIsEditingNotes] = useState(false)
  const [draftNotes, setDraftNotes] = useState(item.notes ?? '')
  const notesInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditingNotes && notesInputRef.current) {
      notesInputRef.current.focus()
    }
  }, [isEditingNotes])

  const startEditNotes = () => {
    setDraftNotes(item.notes ?? '')
    setIsEditingNotes(true)
  }

  const saveNotes = () => {
    onChangeNotes(item.menuItem.id, draftNotes.trim())
    setIsEditingNotes(false)
  }

  const cancelNotes = () => {
    setDraftNotes(item.notes ?? '')
    setIsEditingNotes(false)
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 110px 100px 28px',
        alignItems: 'center',
        padding: '0 24px',
        minHeight: 54,
        borderBottom: isLast ? 'none' : '1px solid var(--bg)',
        transition: 'background 120ms',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'var(--bg)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent'
      }}
    >
      {/* Nombre del producto + notas */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--dark)' }}>
          {item.menuItem.name}
        </div>
        <div className="num" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>
          {formatCurrency(item.menuItem.price, currency, locale)} c/u
        </div>

        {/* Notas */}
        {isEditingNotes ? (
          <div style={{ marginTop: 6, display: 'flex', gap: 4, alignItems: 'center' }}>
            <input
              ref={notesInputRef}
              type="text"
              value={draftNotes}
              onChange={e => setDraftNotes(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') saveNotes()
                if (e.key === 'Escape') cancelNotes()
              }}
              onBlur={saveNotes}
              placeholder="Ej. sin cebolla, término medio..."
              maxLength={80}
              style={{
                flex: 1,
                height: 26,
                borderRadius: 4,
                border: '1px solid var(--accent)',
                padding: '0 8px',
                fontSize: 11,
                fontFamily: 'inherit',
                color: 'var(--dark)',
                background: '#fff',
                outline: 'none',
              }}
            />
            <button
              onClick={cancelNotes}
              aria-label="Cancelar nota"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--muted)',
                padding: 2,
                display: 'flex',
              }}
            >
              <IconClose size={11} />
            </button>
          </div>
        ) : (
          <button
            onClick={startEditNotes}
            style={{
              marginTop: 4,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 6px',
              borderRadius: 4,
              background: item.notes ? 'var(--amber-dim)' : 'transparent',
              border: item.notes ? '1px solid var(--amber)' : '1px dashed var(--border)',
              color: item.notes ? 'var(--amber)' : 'var(--muted)',
              fontSize: 10,
              fontFamily: 'inherit',
              cursor: 'pointer',
              fontWeight: 500,
              textAlign: 'left',
              maxWidth: '100%',
            }}
            title={item.notes ? 'Editar nota' : 'Agregar nota'}
          >
            <span>📝</span>
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {item.notes || 'Agregar nota'}
            </span>
          </button>
        )}
      </div>

      {/* Cantidad */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <QtyButton label="−" onClick={() => onChangeQty(item.menuItem.id, -1)} />
        <span
          className="num"
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--dark)',
            width: 20,
            textAlign: 'center',
          }}
        >
          {item.qty}
        </span>
        <QtyButton label="+" onClick={() => onChangeQty(item.menuItem.id, 1)} />
      </div>

      {/* Total */}
      <div
        className="num"
        style={{ fontSize: 13, fontWeight: 600, color: 'var(--dark)', textAlign: 'right' }}
      >
        {formatCurrency(item.menuItem.price * item.qty, currency, locale)}
      </div>

      {/* Eliminar */}
      <button
        onClick={() => onRemove(item.menuItem.id)}
        aria-label="Eliminar ítem"
        style={{
          width: 20,
          height: 20,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--border-strong)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 8,
          transition: 'color 120ms',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = 'var(--red)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = 'var(--border-strong)'
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}

function QtyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label === '+' ? 'Incrementar' : 'Decrementar'}
      style={{
        width: 24,
        height: 24,
        borderRadius: 4,
        border: '1px solid var(--border)',
        background: 'none',
        color: 'var(--mid)',
        fontSize: 14,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'border-color 120ms, background 120ms',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--border-strong)'
        e.currentTarget.style.background = 'var(--bg)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.background = 'none'
      }}
    >
      {label}
    </button>
  )
}

/* ─── Caja registradora ──────────────────────────────────────────────── */

function CashRail({
  config,
  locale,
  target,
  activeOrder,
  breakdown,
  paid,
  t,
  onPay,
  onPrintCustomerBill,
  onOpenDrawer,
  currentRole,
}: {
  config: Config
  locale: string
  target: string
  activeOrder: OrderItem[]
  breakdown: ReturnType<typeof calculateTaxBreakdown>
  paid: number | null
  t: ReturnType<typeof getTranslations>
  onPay: (method: string, tipEnabled: boolean, tipRate: number) => void
  onPrintCustomerBill: (
    billType: 'single' | 'copy',
    customer?: { name?: string; id?: string; email?: string },
    tipRate?: number,
    tipAmount?: number
  ) => void
  onOpenDrawer: () => void
  currentRole: UserRole | null
}) {
  const cur = config.currency
  const [tipEnabled, setTipEnabled] = useState(config.tipRate > 0)
  const [tipRate, setTipRate] = useState(config.tipRate || 10)

  // Estados para los datos del cliente
  const [showCustomerData, setShowCustomerData] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')

  useEffect(() => {
    setTipEnabled(config.tipRate > 0)
    setTipRate(config.tipRate || 10)
    setShowCustomerData(false)
    setCustomerName('')
    setCustomerId('')
    setCustomerEmail('')
  }, [config.tipRate, target])

  const effectiveTipRate = tipEnabled ? tipRate : 0
  const tipAmount = breakdown.base * (effectiveTipRate / 100)
  const total = breakdown.total + tipAmount

  return (
    <div
      style={{
        width: 320,
        flexShrink: 0,
        borderLeft: '1px solid var(--border)',
        background: 'var(--surface)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <PanelHeader tone="blue" eyebrow={t.principal.cashRegister} title={target} />

      {/* BLOQUE DESPLAZABLE: Ítems, desglose, propina, cliente */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Lista de Ítems */}
        <div style={{ padding: '16px 20px' }}>
          {activeOrder.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--border-strong)', textAlign: 'center' }}>
              {t.principal.noItemsInBill}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeOrder.map(item => (
                <div key={item.menuItem.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <div
                    style={{
                      width: 18, height: 18, borderRadius: 4, border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, fontWeight: 600, color: 'var(--mid)', flexShrink: 0,
                    }}
                  >
                    {item.qty}
                  </div>
                  <div style={{ flex: 1, fontSize: 12, color: 'var(--dark)', fontWeight: 500 }}>
                    {item.menuItem.name}
                  </div>
                  <div className="num" style={{ fontSize: 12, fontWeight: 600, color: 'var(--dark)', flexShrink: 0 }}>
                    {formatCurrency(item.menuItem.price * item.qty, cur, locale)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ height: 1, background: 'var(--border)', margin: '0 20px' }} />

        {/* Desglose (Base, Impuestos, Subtotal) */}
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 5 }}>
          <LineItem label={t.principal.taxBase} value={formatCurrency(breakdown.base, cur, locale)} />
          {breakdown.taxes.map(tx => (
            <LineItem key={tx.id} label={`${tx.name} ${tx.rate}%`} value={formatCurrency(tx.amount, cur, locale)} />
          ))}
          <LineItem label={t.principal.subtotal} value={formatCurrency(breakdown.total, cur, locale)} />
        </div>

        {/* Propina */}
        <div style={{ padding: '0 20px 16px 20px' }}>
          <div
            style={{
              padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)',
              background: tipEnabled ? 'var(--accent-dim)' : 'var(--bg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: tipEnabled ? 'var(--accent)' : 'var(--mid)' }}>
                {tipEnabled ? t.principal.tipOn : t.principal.tipOff}
              </span>
              <ToggleSwitch
                checked={tipEnabled}
                onChange={v => { setTipEnabled(v); if (v && tipRate === 0) setTipRate(config.tipRate || 10) }}
                label={t.principal.addTip}
              />
            </div>
            {tipEnabled && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ position: 'relative', width: 70 }}>
                  <input
                    type="number" min={0} max={100} step={0.5} value={tipRate}
                    onChange={e => setTipRate(parseFloat(e.target.value) || 0)}
                    style={{
                      width: '100%', height: 28, borderRadius: 4, border: '1px solid var(--border)',
                      padding: '0 20px 0 8px', fontSize: 12, fontFamily: 'inherit',
                      color: 'var(--dark)', background: 'var(--surface)', outline: 'none', textAlign: 'right',
                    }}
                  />
                  <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: 'var(--muted)' }}>%</span>
                </div>
                <span className="num" style={{ fontSize: 12, color: 'var(--mid)', marginLeft: 'auto', fontWeight: 600 }}>
                  {formatCurrency(tipAmount, cur, locale)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Datos del cliente (Acordeón) */}
        <div style={{ padding: '0 20px 16px 20px' }}>
          <div
            style={{
              background: 'var(--bg)',
              borderRadius: 8,
              border: '1px solid var(--border)',
              overflow: 'hidden',
            }}
          >
            <button
              onClick={() => setShowCustomerData(!showCustomerData)}
              style={{
                width: '100%',
                padding: '10px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Datos del cliente (opcional)
              </span>
              <span style={{ fontSize: 12, color: 'var(--muted)', transform: showCustomerData ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}>
                ▼
              </span>
            </button>

            {showCustomerData && (
              <div style={{ padding: '0 12px 12px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <input
                  type="text" placeholder="Nombre del cliente" value={customerName} onChange={e => setCustomerName(e.target.value)}
                  style={{ width: '100%', height: 28, borderRadius: 4, border: '1px solid var(--border)', padding: '0 8px', fontSize: 11, fontFamily: 'inherit' }}
                />
                <input
                  type="text" placeholder="Identificación / NIT" value={customerId} onChange={e => setCustomerId(e.target.value)}
                  style={{ width: '100%', height: 28, borderRadius: 4, border: '1px solid var(--border)', padding: '0 8px', fontSize: 11, fontFamily: 'inherit' }}
                />
                <input
                  type="email" placeholder="Correo electrónico" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)}
                  style={{ width: '100%', height: 28, borderRadius: 4, border: '1px solid var(--border)', padding: '0 8px', fontSize: 11, fontFamily: 'inherit' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Botón de Imprimir Factura (Único) */}
        <div style={{ padding: '0 20px 16px 20px' }}>
          {activeOrder.length > 0 && (
            <button
              onClick={() => onPrintCustomerBill('single', { name: customerName, id: customerId, email: customerEmail }, tipRate, tipAmount)}
              style={{ width: '100%', height: 32, borderRadius: 6, background: 'var(--green)', color: '#fff', border: 'none', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              🖨️ Imprimir Factura
            </button>
          )}
        </div>
      </div>

            {/* FOOTER FIJO: Total y Botones de Pago (incluyendo No Sale) */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          padding: '16px 20px',
          background: 'var(--surface)',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--dark)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            {t.principal.total}
          </span>
          <span className="num" style={{ fontSize: 22, fontWeight: 700, color: 'var(--dark)', letterSpacing: '-0.02em' }}>
            {formatCurrency(total, cur, locale)}
          </span>
        </div>

        {paid !== null ? (
          <div style={{ background: 'var(--green-dim)', border: '1px solid var(--green)', borderRadius: 6, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="var(--green)" strokeWidth="1.2" />
              <path d="M4.5 7l2 2 3-3" stroke="var(--green)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="num" style={{ fontSize: 12, fontWeight: 500, color: 'var(--green)' }}>
              {t.principal.paymentRegistered} — {formatCurrency(paid, cur, locale)}
            </span>
          </div>
        ) : currentRole === 'waiter' ? (
          <div
            style={{
              padding: '16px',
              textAlign: 'center',
              background: 'var(--bg)',
              borderRadius: 6,
              border: '1px dashed var(--border)',
              color: 'var(--muted)',
              fontSize: 13,
            }}
          >
            Solo el cajero puede procesar el pago.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 2 }}>
              {t.principal.paymentMethod}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {config.paymentMethods.map(method => {
                const enabled = activeOrder.length > 0
                return (
                  <button
                    key={method}
                    onClick={() => enabled && onPay(method, tipEnabled, tipRate)}
                    disabled={!enabled}
                    style={{
                      height: 36, borderRadius: 6, border: `1px solid ${enabled ? 'var(--border)' : 'var(--bg)'}`,
                      background: 'transparent', fontFamily: 'inherit', fontSize: 11, fontWeight: 500,
                      color: enabled ? 'var(--dark)' : 'var(--border-strong)',
                      cursor: enabled ? 'pointer' : 'not-allowed',
                      transition: 'border-color 120ms, color 120ms, background 120ms',
                    }}
                    onMouseEnter={e => {
                      if (enabled) {
                        e.currentTarget.style.borderColor = 'var(--accent)'
                        e.currentTarget.style.color = 'var(--accent)'
                        e.currentTarget.style.background = 'var(--accent-dim)'
                      }
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = enabled ? 'var(--border)' : 'var(--bg)'
                      e.currentTarget.style.color = enabled ? 'var(--dark)' : 'var(--border-strong)'
                      e.currentTarget.style.background = 'transparent'
                    }}
                  >
                    {translatePaymentMethod(method, config.language)}
                  </button>
                )
              })}

              <button
                onClick={onOpenDrawer}
                style={{
                  height: 36, borderRadius: 6, border: '1px solid var(--border)',
                  background: 'transparent', fontFamily: 'inherit', fontSize: 11, fontWeight: 500,
                  color: 'var(--dark)', cursor: 'pointer',
                  transition: 'border-color 120ms, color 120ms, background 120ms',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--accent)'
                  e.currentTarget.style.color = 'var(--accent)'
                  e.currentTarget.style.background = 'var(--accent-dim)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.style.color = 'var(--dark)'
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                No Sale
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
function LineItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</span>
      <span className="num" style={{ fontSize: 12, color: 'var(--mid)', fontWeight: 500 }}>
        {value}
      </span>
    </div>
  )
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      style={{
        width: 36,
        height: 20,
        borderRadius: 10,
        border: 'none',
        background: checked ? 'var(--accent)' : 'var(--border-strong)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 150ms',
        padding: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          left: checked ? 18 : 2,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 150ms',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  )
}