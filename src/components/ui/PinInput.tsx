interface PinInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  autoFocus?: boolean
}

export function PinInput({
  value,
  onChange,
  placeholder = '••••',
  disabled = false,
  autoFocus = false,
}: PinInputProps) {
  return (
    <input
      type="password"
      inputMode="numeric"
      autoComplete="off"
      maxLength={4}
      autoFocus={autoFocus}
      disabled={disabled}
      value={value}
      onChange={e => {
        const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4)
        onChange(cleaned)
      }}
      placeholder={placeholder}
      style={{
        width: '100%',
        height: 40,
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: '0.3em',
        textAlign: 'center',
        fontFamily: 'JetBrains Mono, monospace',
        color: 'var(--dark)',
        background: disabled ? 'var(--bg)' : '#fff',
        border: '1px solid var(--border)',
        borderRadius: 8,
        outline: 'none',
        paddingLeft: '0.3em',
      }}
      onFocus={e => {
        e.currentTarget.style.borderColor = 'var(--accent)'
      }}
      onBlur={e => {
        e.currentTarget.style.borderColor = 'var(--border)'
      }}
    />
  )
}