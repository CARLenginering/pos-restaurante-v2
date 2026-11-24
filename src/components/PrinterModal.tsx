import { useEffect, useState, type ReactNode } from 'react'
import type { PrinterConfig, PrinterTransport, PaperWidth } from '@/types'
import { uid, getTranslations } from '@/lib'
import { Button, Input } from './ui'
import { IconClose } from './icons'

interface PrinterModalProps {
  open: boolean
  initial: PrinterConfig | null
  language: string
  onSave: (printer: PrinterConfig) => void
  onCancel: () => void
}

interface SystemPrinter {
  name: string
  displayName: string
  description: string
  status: number
}

const TRANSPORTS: { value: PrinterTransport; key: 'transportBluetooth' | 'transportUSB' | 'transportNetwork' | 'transportMock' }[] = [
  { value: 'bluetooth', key: 'transportBluetooth' },
  { value: 'usb', key: 'transportUSB' },
  { value: 'network', key: 'transportNetwork' },
  { value: 'mock', key: 'transportMock' },
]

const getPlaceholder = (transport: PrinterTransport): string => {
  switch (transport) {
    case 'bluetooth': return 'AA:BB:CC:DD:EE:FF'
    case 'network': return '192.168.1.100:9100'
    case 'usb': return 'Nombre en el sistema (ej. POS-58)'
    case 'mock': return 'mock'
  }
}

export function PrinterModal({
  open,
  initial,
  language,
  onSave,
  onCancel,
}: PrinterModalProps) {
  const t = getTranslations(language)
  const [form, setForm] = useState<PrinterConfig>(() => initial ?? {
    id: uid(),
    name: '',
    transport: 'usb',
    address: '',
    paperWidth: '58mm',
    enabled: true,
  })

  // Detección de impresoras del sistema
  const [systemPrinters, setSystemPrinters] = useState<SystemPrinter[]>([])
  const [loadingPrinters, setLoadingPrinters] = useState(false)
  const [detectionError, setDetectionError] = useState('')

  const isElectron = typeof window !== 'undefined' && window.electronAPI?.isElectron
  const canDetect = isElectron && (form.transport === 'usb' || form.transport === 'network')

  // Detectar impresoras al abrir el modal o cambiar transporte
  useEffect(() => {
    if (!open || !canDetect) return

    setLoadingPrinters(true)
    setDetectionError('')

    window.electronAPI!
      .getPrinters()
      .then(printers => {
        setSystemPrinters(printers)
        if (printers.length === 0) {
          setDetectionError('No se detectaron impresoras en el sistema')
        }
      })
      .catch(err => {
        console.error('Error al detectar impresoras:', err)
        setDetectionError('Error al detectar impresoras')
      })
      .finally(() => setLoadingPrinters(false))
  }, [open, canDetect])

  if (!open) return null

  const handleSave = () => {
    if (!form.name.trim()) return
    if (!form.address.trim()) return
    onSave({ ...form, name: form.name.trim(), address: form.address.trim() })
  }

  const label = (txt: string): ReactNode => (
    <label
      style={{
        fontSize: 11,
        fontWeight: 600,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        marginBottom: 5,
        display: 'block',
      }}
    >
      {txt}
    </label>
  )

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
    outline: 'none',
    appearance: 'none',
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(44,31,20,0.5)',
        zIndex: 1500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 24,
          width: 480,
          maxWidth: '90vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 12px 40px rgba(44,31,20,0.3)',
          position: 'relative',
        }}
      >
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
        >
          <IconClose />
        </button>

        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: 'var(--dark)',
            marginBottom: 20,
          }}
        >
          {initial ? t.config.printerEdit : t.config.printerAdd}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Nombre */}
          <Input
            label={t.config.printerName}
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Ej. Impresora de Cocina"
          />

          {/* Transporte */}
          <div>
            {label(t.config.printerTransport)}
            <select
              value={form.transport}
              onChange={e => {
                setForm(f => ({
                  ...f,
                  transport: e.target.value as PrinterTransport,
                  address: '',
                }))
                setDetectionError('')
              }}
              style={selectStyle}
            >
              {TRANSPORTS.map(tr => (
                <option key={tr.value} value={tr.value}>
                  {t.config[tr.key]}
                </option>
              ))}
            </select>
          </div>

          {/* Dirección: SELECT si estamos en Electron y es USB/Red, INPUT si no */}
          {canDetect ? (
            <div>
              {label(t.config.printerAddress)}
              {loadingPrinters ? (
                <div
                  style={{
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 10px',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    fontSize: 12,
                    color: 'var(--muted)',
                    background: 'var(--bg)',
                  }}
                >
                  Detectando impresoras...
                </div>
              ) : systemPrinters.length > 0 ? (
                <select
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  style={selectStyle}
                >
                  <option value="">— Selecciona una impresora —</option>
                  {systemPrinters.map(p => (
                    <option key={p.name} value={p.name}>
                      {p.displayName}
                    </option>
                  ))}
                </select>
              ) : (
                <div>
                  <div
                    style={{
                      padding: '10px 14px',
                      border: '1px solid var(--amber)',
                      borderRadius: 6,
                      fontSize: 12,
                      color: 'var(--amber)',
                      background: 'var(--amber-dim)',
                      marginBottom: 8,
                    }}
                  >
                    {detectionError || 'No se detectaron impresoras'}
                  </div>
                  <Input
                    value={form.address}
                    onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    placeholder={getPlaceholder(form.transport)}
                  />
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                    Ingresa el nombre manualmente si tu impresora no aparece en la lista.
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              <Input
                label={t.config.printerAddress}
                value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                placeholder={getPlaceholder(form.transport)}
              />
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                {t.config.printerAddressHint}
              </div>
            </div>
          )}

          {/* Ancho de papel */}
          <div>
            {label(t.config.printerPaperWidth)}
            <div style={{ display: 'flex', gap: 8 }}>
              {(['58mm', '80mm'] as const).map((pw: PaperWidth) => {
                const active = form.paperWidth === pw
                return (
                  <button
                    key={pw}
                    onClick={() => setForm(f => ({ ...f, paperWidth: pw }))}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 6,
                      border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                      background: active ? 'var(--accent-dim)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--mid)',
                      fontSize: 12,
                      fontWeight: 500,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    {pw === '58mm' ? t.config.paper58 : t.config.paper80}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            justifyContent: 'flex-end',
            marginTop: 24,
          }}
        >
          <Button variant="secondary" onClick={onCancel}>
            {t.actions.cancel}
          </Button>
          <Button onClick={handleSave} disabled={!form.name || !form.address}>
            {t.actions.save}
          </Button>
        </div>
      </div>
    </div>
  )
}