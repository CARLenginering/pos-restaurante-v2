import type { InputHTMLAttributes, ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  suffix?: ReactNode  // ej. "%" o "$"
}

export function Input({ label, suffix, style, ...rest }: InputProps) {
  const input: React.CSSProperties = {
    width: '100%',
    height: 36,
    borderRadius: 6,
    border: '1px solid var(--border)',
    padding: suffix ? '0 28px 0 10px' : '0 10px',
    fontSize: 13,
    color: 'var(--dark)',
    fontFamily: 'inherit',
    background: 'var(--surface)',
    outline: 'none',
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: 5,
    display: 'block',
  }

  return (
    <div style={{ width: '100%' }}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={{ position: 'relative' }}>
        <input {...rest} style={{ ...input, ...style }} />
        {suffix && (
          <span
            style={{
              position: 'absolute',
              right: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 12,
              color: 'var(--muted)',
              pointerEvents: 'none',
            }}
          >
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}