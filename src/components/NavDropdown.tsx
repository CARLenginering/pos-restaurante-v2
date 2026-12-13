import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Section } from '@/types'
import { getTranslations } from '@/lib'
import {
  IconChevronDown,
  IconGrid,
  IconArrowDown,
  IconChart,
  IconMenu,
  IconSettings,
  IconPosLogo,
} from './icons'

const SECTION_ICONS: Record<Section, ReactNode> = {
  Principal: <IconGrid />,
  Egresos: <IconArrowDown />,
  'Estadísticas': <IconChart />,
  'Menú': <IconMenu />,
  'Configuración': <IconSettings />,
}

const SECTIONS: Section[] = ['Principal', 'Egresos', 'Estadísticas', 'Menú', 'Configuración']

export function NavDropdown({
  section,
  onChange,
  language,
  allowedSections, // 👈 NUEVA PROP
}: {
  section: Section
  onChange: (s: Section) => void
  language: string
  allowedSections: Section[] // 👈 NUEVO TIPO
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const t = getTranslations(language)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // 👇 Filtramos las secciones que el usuario tiene permitido ver
  const visibleSections = SECTIONS.filter(s => allowedSections.includes(s))

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 12px',
          height: 36,
          borderRadius: 6,
          border: '1px solid var(--topbar-divider)',
          background: open ? '#3A1A08' : 'rgba(255,255,255,0.06)',
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <IconPosLogo size={11} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--topbar-text)' }}>POS</span>
        <span style={{ fontSize: 12, color: 'var(--topbar-text-dim)' }}>
          {t.sections[section] ?? section}
        </span>
        <span
          style={{
            color: 'var(--topbar-text-dim)',
            display: 'flex',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 150ms',
          }}
        >
          <IconChevronDown />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            zIndex: 200,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: 4,
            minWidth: 200,
            boxShadow: '0 4px 16px rgba(44,31,20,0.12)',
          }}
        >
          {/* 👇 Usamos visibleSections en lugar de SECTIONS */}
          {visibleSections.map(s => {
            const active = s === section
            return (
              <button
                key={s}
                role="menuitem"
                onClick={() => {
                  onChange(s)
                  setOpen(false)
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 5,
                  border: 'none',
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  textAlign: 'left',
                  background: active ? 'var(--accent-dim)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--mid)',
                }}
              >
                <span style={{ opacity: active ? 1 : 0.6, display: 'flex' }}>
                  {SECTION_ICONS[s]}
                </span>
                <span style={{ fontSize: 13, fontWeight: active ? 600 : 400 }}>
                  {t.sections[s] ?? s}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}