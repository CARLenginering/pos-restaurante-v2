import type { SelectHTMLAttributes, ReactNode } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  children: ReactNode
}

export function Select({ label, children, style, ...rest }: SelectProps) {
  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: 5,
    display: 'block',
  }

  const selectStyle: React.CSSProperties = {
    width: '100%',
    height: 36,
    borderRadius: 6,
    border: '1px solid var(--border)',
    padding: '0 10px',
    fontSize: 13,
    color: 'var(--dark)',
    fontFamily: 'inherit',
    background: 'var(--surface)',
    appearance: 'none',
    outline: 'none',
  }

  return (
    <div style={{ width: '100%' }}>
      {label && <label style={labelStyle}>{label}</label>}
      <select {...rest} style={{ ...selectStyle, ...style }}>
        {children}
      </select>
    </div>
  )
}