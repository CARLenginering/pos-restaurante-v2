import { useState } from 'react'
import type { MenuItem } from '@/types'
import { formatCurrency } from '@/lib'
import { PanelHeader } from './ui'
import { IconClose, IconImage } from './icons'

interface OrderMenuPanelProps {
  /** Título del destino, ej. "Mesa 3" o "Pedido en caja" */
  target: string
  menuItems: MenuItem[]
  currency: string
  locale: string
  onAdd: (item: MenuItem) => void
  onClose: () => void
}

export function OrderMenuPanel({
  target,
  menuItems,
  currency,
  locale,
  onAdd,
  onClose,
}: OrderMenuPanelProps) {
  // Solo mostramos items disponibles
  const availableItems = menuItems.filter(m => m.available)

  // Categorías únicas, en el orden en que aparecen
  const categories = [...new Set(availableItems.map(m => m.category))]

  const [activeCategory, setActiveCategory] = useState<string>(categories[0] ?? '')

  const items = availableItems.filter(m => m.category === activeCategory)

  return (
    <>
      {/* Overlay oscuro */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(44,31,20,0.22)',
          zIndex: 40,
        }}
        aria-hidden="true"
      />

      {/* Panel lateral */}
      <aside
        role="dialog"
        aria-label={`Agregar ítem a ${target}`}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          zIndex: 50,
          width: 360,
          maxWidth: '100vw',
          background: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <PanelHeader
          tone="brown"
          eyebrow="Carta"
          title={`Agregar a ${target}`}
          action={
            <button
              onClick={onClose}
              aria-label="Cerrar"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--panel-brown-text-dim)',
                padding: 6,
                borderRadius: 4,
                display: 'flex',
              }}
            >
              <IconClose />
            </button>
          }
        />

        {/* Tabs de categorías */}
        <div
          role="tablist"
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--border)',
            padding: '0 16px',
            background: 'var(--bg)',
            flexShrink: 0,
            overflowX: 'auto',
          }}
          className="scroll-hide"
        >
          {categories.map(cat => {
            const active = cat === activeCategory
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '10px 10px 9px',
                  fontSize: 12,
                  fontWeight: 500,
                  fontFamily: 'inherit',
                  whiteSpace: 'nowrap',
                  color: active ? 'var(--accent)' : 'var(--muted)',
                  borderBottom: `2px solid ${active ? 'var(--accent)' : 'transparent'}`,
                  marginBottom: -1,
                }}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Lista de items */}
        <div
          className="scroll-hide"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '10px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          {items.length === 0 && (
            <div
              style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: 'var(--muted)',
                fontSize: 12,
              }}
            >
              No hay productos disponibles en esta categoría.
            </div>
          )}
          {items.map(item => (
            <button
              key={item.id}
              onClick={() => onAdd(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                cursor: 'pointer',
                fontFamily: 'inherit',
                textAlign: 'left',
                transition: 'border-color 120ms, background 120ms',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--accent)'
                e.currentTarget.style.background = 'var(--accent-dim)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.background = 'var(--surface)'
              }}
            >
              {/* Thumbnail */}
              {item.photo ? (
                <img
                  src={item.photo}
                  alt={item.name}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 5,
                    objectFit: 'cover',
                    flexShrink: 0,
                    background: 'var(--bg)',
                  }}
                  onError={e => {
                    // Si la imagen falla, la ocultamos
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 5,
                    background: 'var(--bg)',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconImage size={16} color="var(--border-strong)" />
                </div>
              )}

              {/* Nombre + categoría */}
              <div style={{ flex: 1, minWidth: 0 }}>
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
                  {item.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>
                  {item.category}
                </div>
              </div>

              {/* Precio */}
              <span
                className="num"
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--accent)',
                  flexShrink: 0,
                }}
              >
                {formatCurrency(item.price, currency, locale)}
              </span>
            </button>
          ))}
        </div>
      </aside>
    </>
  )
}