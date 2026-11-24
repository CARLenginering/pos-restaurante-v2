import type { ReactNode, CSSProperties } from 'react'

/**
 * Color semántico del header de panel.
 * Mapea a las variables CSS definidas en tokens.css.
 */
export type PanelTone = 'brown' | 'green' | 'blue' | 'blue-dark'

const TONE_MAP: Record<PanelTone, { bg: string; border: string; text: string; textLight: string; textDim: string }> = {
  brown:      { bg: 'var(--panel-brown)',       border: 'var(--panel-brown-border)',       text: 'var(--panel-brown-text)',       textLight: 'var(--panel-brown-text-light)',       textDim: 'var(--panel-brown-text-dim)' },
  green:      { bg: 'var(--panel-green)',       border: 'var(--panel-green-border)',       text: 'var(--panel-green-text)',       textLight: 'var(--panel-green-text-light)',       textDim: 'var(--panel-green-text-dim)' },
  blue:       { bg: 'var(--panel-blue)',        border: 'var(--panel-blue-border)',        text: 'var(--panel-blue-text)',        textLight: 'var(--panel-blue-text-light)',        textDim: 'var(--panel-blue-text-dim, #C0D0E8)' },
  'blue-dark':{ bg: 'var(--panel-blue-dark)',   border: 'var(--panel-blue-dark-border)',   text: 'var(--panel-blue-text)',        textLight: 'var(--panel-blue-text-light)',        textDim: 'var(--panel-blue-text-dim, #C0D0E8)' },
}

const HEADER_HEIGHT = 58

interface PanelHeaderProps {
  tone?: PanelTone
  /** Texto superior pequeño (uppercase) */
  eyebrow?: string
  /** Texto principal */
  title?: string
  /** Contenido a la derecha */
  action?: ReactNode
  /** Contenido extra debajo del título (ej. leyenda de mesas) */
  children?: ReactNode
  style?: CSSProperties
}

export function PanelHeader({
  tone = 'brown',
  eyebrow,
  title,
  action,
  children,
  style,
}: PanelHeaderProps) {
  const colors = TONE_MAP[tone]

  return (
    <div
      style={{
        height: children ? 'auto' : HEADER_HEIGHT,
        minHeight: HEADER_HEIGHT,
        padding: '10px 20px',
        flexShrink: 0,
        background: colors.bg,
        borderBottom: `1px solid ${colors.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: action || children ? 'space-between' : 'flex-start',
        gap: 12,
        ...style,
      }}
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {eyebrow && (
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: colors.text,
              textTransform: 'uppercase',
              letterSpacing: '0.09em',
            }}
          >
            {eyebrow}
          </div>
        )}
        {title && (
          <div style={{ fontSize: 13, fontWeight: 500, color: colors.textLight, marginTop: eyebrow ? 2 : 0 }}>
            {title}
          </div>
        )}
        {children}
      </div>
      {action}
    </div>
  )
}