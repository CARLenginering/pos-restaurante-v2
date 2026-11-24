import { useEffect, useState } from 'react'

export type ToastTone = 'success' | 'error' | 'info'

interface ToastState {
  id: number
  message: string
  tone: ToastTone
}

const listeners: ((t: ToastState) => void)[] = []

export const toast = (message: string, tone: ToastTone = 'info') => {
  const t: ToastState = { id: Date.now(), message, tone }
  listeners.forEach(l => l(t))
}

export function Toaster() {
  const [current, setCurrent] = useState<ToastState | null>(null)

  useEffect(() => {
    const listener = (t: ToastState) => setCurrent(t)
    listeners.push(listener)
    return () => {
      const i = listeners.indexOf(listener)
      if (i >= 0) listeners.splice(i, 1)
    }
  }, [])

  useEffect(() => {
    if (!current) return
    const timer = window.setTimeout(() => setCurrent(null), 2600)
    return () => window.clearTimeout(timer)
  }, [current])

  if (!current) return null

  const colors = {
    success: { bg: 'var(--green-dim)', border: 'var(--green)', text: 'var(--green)' },
    error: { bg: 'var(--red-dim)', border: 'var(--red)', text: 'var(--red)' },
    info: { bg: 'var(--accent-dim)', border: 'var(--accent)', text: 'var(--accent)' },
  }[current.tone]

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
        padding: '10px 18px',
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        fontFamily: 'inherit',
        boxShadow: '0 4px 16px rgba(44,31,20,0.15)',
        pointerEvents: 'none',
      }}
    >
      {current.message}
    </div>
  )
}