import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { IconClose } from '../icons'

interface PinDialogProps {
  open: boolean
  title: string
  description: string
  /** PIN correcto a comparar */
  correctPin: string
  /** Texto para el botón de desbloquear */
  unlockLabel: string
  /** Texto cuando el PIN es incorrecto */
  wrongLabel: string
  /** Texto para "Intentos restantes" */
  attemptsLeftLabel: string
  /** Texto para "Bloqueado por" */
  blockedForLabel: string
  /** Texto para "segundos" */
  secondsLabel: string
  /** Callback cuando el PIN es correcto */
  onSuccess: () => void
  /** Callback cuando se cierra sin desbloquear */
  onCancel: () => void
}

const MAX_ATTEMPTS = 3
const LOCK_DURATION_SECONDS = 30

export function PinDialog({
  open,
  title,
  description,
  correctPin,
  unlockLabel,
  wrongLabel,
  attemptsLeftLabel,
  blockedForLabel,
  secondsLabel,
  onSuccess,
  onCancel,
}: PinDialogProps) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  /* Reset al abrir */
  useEffect(() => {
    if (open) {
      setPin('')
      setError(false)
      setAttempts(0)
      setLockedUntil(null)
      setSecondsLeft(0)
      window.setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  /* Cuenta atrás cuando está bloqueado */
  useEffect(() => {
    if (!lockedUntil) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining === 0) {
        setLockedUntil(null)
        setAttempts(0)
        setPin('')
        setError(false)
        window.setTimeout(() => inputRef.current?.focus(), 50)
      }
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [lockedUntil])

  const isLocked = lockedUntil !== null

  const handleSubmit = () => {
    if (isLocked) return
    if (pin === correctPin) {
      onSuccess()
      return
    }
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)
    setError(true)
    setPin('')
    if (nextAttempts >= MAX_ATTEMPTS) {
      setLockedUntil(Date.now() + LOCK_DURATION_SECONDS * 1000)
      setSecondsLeft(LOCK_DURATION_SECONDS)
    }
    window.setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
    if (e.key === 'Escape') {
      onCancel()
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Solo dígitos, máximo 4
    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4)
    setPin(cleaned)
    setError(false)
    // Auto-submit cuando llegue a 4 dígitos
    if (cleaned.length === 4) {
      window.setTimeout(() => {
        if (cleaned === correctPin) {
          onSuccess()
        } else {
          const nextAttempts = attempts + 1
          setAttempts(nextAttempts)
          setError(true)
          setPin('')
          if (nextAttempts >= MAX_ATTEMPTS) {
            setLockedUntil(Date.now() + LOCK_DURATION_SECONDS * 1000)
            setSecondsLeft(LOCK_DURATION_SECONDS)
          }
          window.setTimeout(() => inputRef.current?.focus(), 50)
        }
      }, 150)
    }
  }

  if (!open) return null

  const attemptsRemaining = MAX_ATTEMPTS - attempts

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(44,31,20,0.55)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      aria-hidden="true"
    >
      <div
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 28,
          width: 360,
          maxWidth: '90vw',
          boxShadow: '0 12px 40px rgba(44,31,20,0.3)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        {/* Botón cerrar */}
        <button
          onClick={onCancel}
          aria-label="Cerrar"
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--muted)',
            padding: 6,
            borderRadius: 4,
            display: 'flex',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = 'var(--dark)'
            e.currentTarget.style.background = 'var(--bg)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = 'var(--muted)'
            e.currentTarget.style.background = 'none'
          }}
        >
          <IconClose />
        </button>

        {/* Ícono candado */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--accent-dim)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <rect
              x="4"
              y="10"
              width="16"
              height="11"
              rx="2"
              stroke="var(--accent)"
              strokeWidth="1.6"
            />
            <path
              d="M8 10V7a4 4 0 1 1 8 0v3"
              stroke="var(--accent)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="12" cy="15.5" r="1.5" fill="var(--accent)" />
          </svg>
        </div>

        {/* Título */}
        <div
          style={{
            fontSize: 17,
            fontWeight: 700,
            color: 'var(--dark)',
            marginBottom: 6,
            textAlign: 'center',
          }}
        >
          {title}
        </div>

        {/* Descripción */}
        <div
          style={{
            fontSize: 13,
            color: 'var(--mid)',
            marginBottom: 20,
            textAlign: 'center',
            lineHeight: 1.4,
          }}
        >
          {isLocked
            ? `${blockedForLabel} ${secondsLeft} ${secondsLabel}`
            : description}
        </div>

        {/* Input PIN */}
        <input
          ref={inputRef}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={pin}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={isLocked}
          placeholder="••••"
          maxLength={4}
          style={{
            width: 160,
            height: 60,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '0.4em',
            textAlign: 'center',
            fontFamily: 'JetBrains Mono, monospace',
            color: 'var(--dark)',
            background: isLocked ? 'var(--bg)' : '#fff',
            border: `2px solid ${
              error && !isLocked
                ? 'var(--red)'
                : isLocked
                  ? 'var(--border)'
                  : 'var(--accent)'
            }`,
            borderRadius: 10,
            outline: 'none',
            paddingLeft: '0.4em',
            transition: 'border-color 120ms',
          }}
        />

        {/* Mensaje de error o intentos */}
        <div
          style={{
            minHeight: 20,
            marginTop: 12,
            fontSize: 12,
            fontWeight: 500,
            color: error && !isLocked ? 'var(--red)' : 'var(--muted)',
            textAlign: 'center',
          }}
        >
          {error && !isLocked && (
            <>
              {wrongLabel}
              {attemptsRemaining > 0 && (
                <span style={{ display: 'block', fontSize: 11, marginTop: 2 }}>
                  {attemptsLeftLabel}: {attemptsRemaining}
                </span>
              )}
            </>
          )}
        </div>

        {/* Botón desbloquear */}
        <Button
          onClick={handleSubmit}
          disabled={pin.length !== 4 || isLocked}
          style={{ width: '100%', marginTop: 8 }}
        >
          {unlockLabel}
        </Button>
      </div>
    </div>
  )
}