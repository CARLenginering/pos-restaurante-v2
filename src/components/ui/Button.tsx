import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
}

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: { height: 28, padding: '0 10px', fontSize: 12 },
  md: { height: 36, padding: '0 16px', fontSize: 13 },
  lg: { height: 44, padding: '0 20px', fontSize: 14 },
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    fontWeight: 500,
  },
  secondary: {
    background: 'transparent',
    color: 'var(--mid)',
    border: '1px solid var(--border)',
    fontWeight: 500,
  },
  ghost: {
    background: 'transparent',
    color: 'var(--mid)',
    border: 'none',
    fontWeight: 500,
  },
  danger: {
    background: 'var(--red)',
    color: '#fff',
    border: 'none',
    fontWeight: 500,
  },
}

export function Button({
  variant = 'primary',
  size = 'md',
  style,
  children,
  ...rest
}: ButtonProps) {
  const base: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 6,
    fontFamily: 'inherit',
    cursor: rest.disabled ? 'not-allowed' : 'pointer',
    opacity: rest.disabled ? 0.5 : 1,
    transition: 'background 120ms, color 120ms, border-color 120ms, opacity 120ms',
  }

  return (
    <button
      {...rest}
      style={{ ...base, ...sizeStyles[size], ...variantStyles[variant], ...style }}
    >
      {children}
    </button>
  )
}