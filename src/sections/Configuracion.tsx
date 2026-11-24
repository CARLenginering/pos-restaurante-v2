import { useState, useRef, type ReactNode } from 'react'
import type { Config, Tax, SecuritySettings, PrinterConfig } from '@/types'
import { CURRENCIES, ID_TYPES } from '@/constants'
import { uid, getTranslations } from '@/lib'
import { toast } from '@/components'
import {
  Button,
  Input,
  Select,
  PanelHeader,
  PinInput,
  IconCheck,
  IconClose,
  IconLock,
  IconWarning,
  IconTrash,
} from '@/components'
import { PrinterModal } from '@/components/PrinterModal'

interface ConfiguracionSectionProps {
  config: Config
  onSave: (config: Config) => void
  onReset: () => void
}

const cloneConfig = (c: Config): Config => JSON.parse(JSON.stringify(c))

const MAX_LOGO_SIZE_BYTES = 200 * 1024 // 200 KB

export function ConfiguracionSection({
  config,
  onSave,
  onReset,
}: ConfiguracionSectionProps) {
  const [form, setForm] = useState<Config>(() => cloneConfig(config))
  const [saved, setSaved] = useState(false)
  const [pinDraft, setPinDraft] = useState('')
  const [pinConfirm, setPinConfirm] = useState('')
  const [pinError, setPinError] = useState('')
  const [logoError, setLogoError] = useState('')
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [resetWord, setResetWord] = useState('')
  const [editingPrinter, setEditingPrinter] = useState<
    { type: 'kitchen' | 'cashier'; initial: PrinterConfig | null } | null
  >(null)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const t = getTranslations(form.language)

  const handleSave = () => {
    // Validar PIN si la seguridad está activada y el usuario escribió uno nuevo
    if (form.security.enabled) {
      const hasExistingPin = form.security.pin.length === 4
      const userIsChangingPin = pinDraft.length > 0 || pinConfirm.length > 0

      if (userIsChangingPin || !hasExistingPin) {
        if (pinDraft.length !== 4) {
          setPinError(t.config.securityPinLength)
          return
        }
        if (pinDraft !== pinConfirm) {
          setPinError(t.config.securityPinMismatch)
          return
        }
      }
    }

    const finalForm: Config = {
      ...form,
      security: {
        ...form.security,
        pin: form.security.enabled ? pinDraft || form.security.pin : '',
      },
    }

    onSave(finalForm)
    setPinDraft('')
    setPinConfirm('')
    setPinError('')
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  /* ─── Impuestos ─────────────────────────────────────────────────── */

  const addTax = () =>
    setForm(f => ({
      ...f,
      taxes: [...f.taxes, { id: uid(), name: '', rate: 0 }],
    }))

  const removeTax = (id: string) =>
    setForm(f => ({ ...f, taxes: f.taxes.filter(t => t.id !== id) }))

  const updateTax = (id: string, key: keyof Tax, value: string | number) =>
    setForm(f => ({
      ...f,
      taxes: f.taxes.map(t => (t.id === id ? { ...t, [key]: value } : t)),
    }))

  /* ─── Métodos de pago ───────────────────────────────────────────── */

  const toggleMethod = (method: string) =>
    setForm(f => ({
      ...f,
      paymentMethods: f.paymentMethods.includes(method)
        ? f.paymentMethods.filter(m => m !== method)
        : [...f.paymentMethods, method],
    }))

  /* ─── Seguridad ─────────────────────────────────────────────────── */

  const updateSecurity = <K extends keyof SecuritySettings>(
    key: K,
    value: SecuritySettings[K],
  ) =>
    setForm(f => ({
      ...f,
      security: { ...f.security, [key]: value },
    }))

  /* ─── Logo ──────────────────────────────────────────────────────── */

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const okType = file.type.startsWith('image/')
    if (!okType) {
      setLogoError('El archivo debe ser una imagen')
      return
    }
    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setLogoError('El logo es muy grande (máx. 200 KB)')
      return
    }

    const reader = new FileReader()
    reader.onload = ev => {
      const dataUri = ev.target?.result
      if (typeof dataUri === 'string') {
        setForm(f => ({ ...f, logo: dataUri }))
        setLogoError('')
      }
    }
    reader.onerror = () => setLogoError('Error al leer el archivo')
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    setForm(f => ({ ...f, logo: '' }))
    setLogoError('')
  }

  /* ─── Reset ─────────────────────────────────────────────────────── */

  const resetConfirmWord =
    form.language === 'en' ? 'DELETE' : form.language === 'pt' ? 'APAGAR' : 'BORRAR'

  const handleResetConfirmed = () => {
    if (resetWord.trim() !== resetConfirmWord) return
    setResetDialogOpen(false)
    setResetWord('')
    onReset()
  }

  /* ─── Helpers ───────────────────────────────────────────────────── */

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

  /* ─── Render ────────────────────────────────────────────────────── */

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <PanelHeader tone="blue" eyebrow={t.config.title} title={t.config.subtitle} />

      <div
        className="scroll-hide"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '32px 0',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 640,
            padding: '0 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {/* ── Información del negocio ───────────────────────────── */}
          <section>
            <SectionTitle>{t.config.businessInfo}</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input
                label={t.config.businessName}
                value={form.businessName}
                onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))}
              />
              <Input
                label={t.config.tableCount}
                type="number"
                min={1}
                max={50}
                value={form.tableCount}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    tableCount: Math.max(1, parseInt(e.target.value) || 1),
                  }))
                }
              />
              <Select
                label={t.config.currency}
                value={form.currency}
                onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </Select>
              <Select
                label={t.config.language}
                value={form.language}
                onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
              >
                <option value="es">Español</option>
                <option value="en">English</option>
                <option value="pt">Português</option>
              </Select>
            </div>

            {/* Logo */}
            <div style={{ marginTop: 16 }}>
              {label(t.config.logo)}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {form.logo ? (
                  <img
                    src={form.logo}
                    alt="Logo"
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 8,
                      objectFit: 'contain',
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      padding: 4,
                    }}
                    onError={e => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 8,
                      background: 'var(--bg)',
                      border: '1px dashed var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--muted)',
                      fontSize: 10,
                    }}
                  >
                    Sin logo
                  </div>
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => logoInputRef.current?.click()}
                >
                  {t.config.logoUpload}
                </Button>

                {form.logo && (
                  <Button variant="ghost" size="sm" onClick={removeLogo}>
                    {t.config.logoRemove}
                  </Button>
                )}

                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleLogoChange}
                  style={{ display: 'none' }}
                />
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                {t.config.logoHint}
              </div>
              {logoError && (
                <div style={{ fontSize: 11, color: 'var(--red)', marginTop: 4 }}>
                  {logoError}
                </div>
              )}
            </div>
          </section>

          {/* ── Datos fiscales ────────────────────────────────────── */}
          <section>
            <SectionTitle>{t.config.fiscalData}</SectionTitle>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Tipo de identificación */}
              <div>
                {label(t.config.idType)}
                <select
                  value={form.idType}
                  onChange={e => setForm(f => ({ ...f, idType: e.target.value }))}
                  style={{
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
                  }}
                >
                  {ID_TYPES.map(idt => (
                    <option key={idt.code} value={idt.code}>
                      {idt.label}
                      {idt.hint ? ` — ${idt.hint}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Número de identificación */}
              <Input
                label={t.config.idNumber}
                value={form.idNumber}
                onChange={e => setForm(f => ({ ...f, idNumber: e.target.value }))}
                placeholder="123456789-0"
              />

              {/* Si elige OTRO, mostrar input para nombre personalizado */}
              {form.idType === 'OTRO' && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <Input
                    label={t.config.idTypeCustom}
                    value={form.idTypeCustom}
                    onChange={e => setForm(f => ({ ...f, idTypeCustom: e.target.value }))}
                    placeholder="Ej. Cédula de Ciudadanía, Pasaporte..."
                  />
                </div>
              )}
            </div>
                        {/* Opciones de Moneda */}
            <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Select
                label="Decimales en los precios"
                value={String(form.currencyDecimals)}
                onChange={e => setForm(f => ({ ...f, currencyDecimals: parseInt(e.target.value) }))}
              >
                <option value="0">Sin decimales (ej. $10.000)</option>
                <option value="2">Con decimales (ej. $10.000,00)</option>
              </Select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
              <Input
                label={t.config.address}
                value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                placeholder="Calle 123 # 45-67"
              />
              <Input
                label={t.config.city}
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                placeholder="Bogotá"
              />
            </div>
          </section>

          {/* ── Información de contacto ───────────────────────────── */}
          <section>
            <SectionTitle>{t.config.contactTitle}</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Input
                label={t.config.phone}
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="(601) 123-4567"
              />
              <Input
                label={t.config.whatsapp}
                value={form.whatsapp}
                onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))}
                placeholder="+57 300 123 4567"
              />
              <Input
                label={t.config.line}
                value={form.line}
                onChange={e => setForm(f => ({ ...f, line: e.target.value }))}
                placeholder="ID de Line"
              />
              <Input
                label={t.config.telegram}
                value={form.telegram}
                onChange={e => setForm(f => ({ ...f, telegram: e.target.value }))}
                placeholder="@usuario"
              />
              <Input
                label={t.config.email}
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="contacto@restaurante.com"
              />
              <Input
                label={t.config.web}
                value={form.web}
                onChange={e => setForm(f => ({ ...f, web: e.target.value }))}
                placeholder="www.restaurante.com"
              />
            </div>
          </section>

          {/* ── Impuestos ─────────────────────────────────────────── */}
          <section>
            <SectionTitle>{t.config.taxes}</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
              {form.taxes.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--muted)', padding: '10px 0' }}>
                  {t.config.noTaxes}
                </div>
              )}
              {form.taxes.map(tax => (
                <div key={tax.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <Input
                      placeholder={t.config.taxName}
                      value={tax.name}
                      onChange={e => updateTax(tax.id, 'name', e.target.value)}
                    />
                  </div>
                  <div style={{ width: 110 }}>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      placeholder={t.config.taxRate}
                      suffix="%"
                      value={tax.rate}
                      onChange={e =>
                        updateTax(tax.id, 'rate', parseFloat(e.target.value) || 0)
                      }
                    />
                  </div>
                  <RemoveButton onClick={() => removeTax(tax.id)} />
                </div>
              ))}
            </div>
            <Button variant="secondary" size="sm" onClick={addTax}>
              {t.config.addTax}
            </Button>
          </section>

          {/* ── Propina ───────────────────────────────────────────── */}
          <section>
            <SectionTitle>{t.config.tip}</SectionTitle>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 160 }}>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  suffix="%"
                  value={form.tipRate}
                  onChange={e =>
                    setForm(f => ({ ...f, tipRate: parseFloat(e.target.value) || 0 }))
                  }
                />
              </div>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                {t.config.tipHint}
              </span>
            </div>
          </section>

          {/* ── Métodos de pago ──────────────────────────────────── */}
          <section>
            <SectionTitle>{t.config.paymentMethods}</SectionTitle>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {['Efectivo', 'Tarjeta', 'Transferencia'].map(m => {
                const active = form.paymentMethods.includes(m)
                return (
                  <button
                    key={m}
                    onClick={() => toggleMethod(m)}
                    style={{
                      padding: '7px 18px',
                      borderRadius: 6,
                      border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                      background: active ? 'var(--accent-dim)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--mid)',
                      fontSize: 13,
                      fontWeight: 500,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
          </section>

          {/* ── Seguridad ────────────────────────────────────────── */}
          <section>
            <SectionTitle>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <IconLock size={14} color="var(--dark)" />
                {t.config.security}
              </span>
            </SectionTitle>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                border: '1px solid var(--border)',
                borderRadius: 8,
                background: form.security.enabled ? 'var(--accent-dim)' : 'var(--bg)',
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: form.security.enabled ? 'var(--accent)' : 'var(--mid)',
                }}
              >
                {t.config.securityEnable}
              </span>
              <ToggleSwitch
                checked={form.security.enabled}
                onChange={v => {
                  updateSecurity('enabled', v)
                  if (!v) {
                    setPinDraft('')
                    setPinConfirm('')
                    setPinError('')
                  }
                }}
              />
            </div>

            {form.security.enabled && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                  <div>
                    {label(t.config.securityPin)}
                    <PinInput
                      value={pinDraft}
                      onChange={v => {
                        setPinDraft(v)
                        setPinError('')
                      }}
                    />
                  </div>
                  <div>
                    {label(t.config.securityConfirmPin)}
                    <PinInput
                      value={pinConfirm}
                      onChange={v => {
                        setPinConfirm(v)
                        setPinError('')
                      }}
                    />
                  </div>
                </div>

                {form.security.pin && pinDraft === '' && (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--green)',
                      marginBottom: 16,
                      padding: '8px 12px',
                      background: 'var(--green-dim)',
                      borderRadius: 6,
                    }}
                  >
                    ✓ PIN configurado. Deja vacío para mantenerlo.
                  </div>
                )}

                {pinError && (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--red)',
                      marginBottom: 16,
                      padding: '8px 12px',
                      background: 'var(--red-dim)',
                      borderRadius: 6,
                    }}
                  >
                    {pinError}
                  </div>
                )}

                <div style={{ marginTop: 8 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      marginBottom: 10,
                    }}
                  >
                    {t.config.securityWhere}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <CheckItem
                      label={t.config.securityProtectOnStart}
                      checked={form.security.protectOnStart}
                      onChange={v => updateSecurity('protectOnStart', v)}
                    />
                    <CheckItem
                      label={t.config.securityProtectExpenses}
                      checked={form.security.protectExpenses}
                      onChange={v => updateSecurity('protectExpenses', v)}
                    />
                    <CheckItem
                      label={t.config.securityProtectStats}
                      checked={form.security.protectStats}
                      onChange={v => updateSecurity('protectStats', v)}
                    />
                    <CheckItem
                      label={t.config.securityProtectSettings}
                      checked={form.security.protectSettings}
                      onChange={v => updateSecurity('protectSettings', v)}
                    />
                  </div>
                </div>
              </>
            )}
          </section>

          {/* ── Impresoras ────────────────────────────────────────── */}
          <section>
            <SectionTitle>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span>🖨️</span>
                {t.config.printers}
              </span>
            </SectionTitle>

           

            {/* Impresora de Cocina */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--dark)', marginBottom: 2 }}>
                {t.config.printerKitchen}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
                {t.config.printerKitchenHint}
              </div>
              <PrinterCard
                printer={form.printerKitchen}
                t={t}
                onEdit={() => {
                  setEditingPrinter({ type: 'kitchen', initial: form.printerKitchen })
                }}
              />
            </div>

            {/* Impresora de Caja */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--dark)', marginBottom: 2 }}>
                {t.config.printerCashier}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
                {t.config.printerCashierHint}
              </div>
              <PrinterCard
                printer={form.printerCashier}
                t={t}
                onEdit={() => {
                  setEditingPrinter({ type: 'cashier', initial: form.printerCashier })
                }}
              />
            </div>
          </section>

          {/* ── Botón guardar ─────────────────────────────────────── */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Button onClick={handleSave}>{t.actions.saveConfig}</Button>
            {saved && (
              <span
                style={{
                  fontSize: 12,
                  color: 'var(--green)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <IconCheck color="var(--green)" />
                {t.actions.saved}
              </span>
            )}
          </div>

          {/* ── Zona peligrosa ────────────────────────────────────── */}
          <section
            style={{
              marginTop: 12,
              padding: 20,
              border: '1px solid var(--red)',
              borderRadius: 10,
              background: 'var(--red-dim)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
              }}
            >
              <IconWarning size={16} color="var(--red)" />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: 'var(--red)',
                }}
              >
                {t.config.dangerZone}
              </span>
            </div>
            <div
              style={{
                fontSize: 12,
                color: 'var(--mid)',
                marginBottom: 16,
                lineHeight: 1.5,
              }}
            >
              {t.config.dangerZoneDesc}
            </div>

            <Button
              variant="danger"
              onClick={() => setResetDialogOpen(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <IconTrash size={13} color="#fff" />
              {t.config.deleteAllData}
            </Button>
          </section>
        </div>
      </div>

      {/* ── Modal de confirmación de borrado ─────────────────────── */}
      {resetDialogOpen && (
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
              border: '1px solid var(--red)',
              borderRadius: 12,
              padding: 28,
              width: 440,
              maxWidth: '90vw',
              boxShadow: '0 12px 40px rgba(44,31,20,0.3)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <IconWarning size={20} color="var(--red)" />
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: 'var(--dark)',
                }}
              >
                {t.config.deleteAllData}
              </span>
            </div>

            <div
              style={{
                fontSize: 13,
                color: 'var(--mid)',
                lineHeight: 1.5,
                marginBottom: 20,
              }}
            >
              {t.config.deleteAllDataWarning}
            </div>

            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: 6,
              }}
            >
              {t.config.typeToConfirm}
            </div>

            <input
              type="text"
              value={resetWord}
              onChange={e => setResetWord(e.target.value)}
              placeholder={resetConfirmWord}
              autoFocus
              style={{
                width: '100%',
                height: 40,
                borderRadius: 6,
                border: `1px solid ${
                  resetWord && resetWord.trim() !== resetConfirmWord
                    ? 'var(--red)'
                    : 'var(--border)'
                }`,
                padding: '0 12px',
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: '0.1em',
                fontFamily: 'inherit',
                color: 'var(--dark)',
                background: '#fff',
                outline: 'none',
                textAlign: 'center',
                marginBottom: 8,
              }}
            />

            {resetWord && resetWord.trim() !== resetConfirmWord && (
              <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 12 }}>
                {t.config.wrongWord}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 12 }}>
              <Button
                variant="secondary"
                onClick={() => {
                  setResetDialogOpen(false)
                  setResetWord('')
                }}
              >
                {t.actions.cancel}
              </Button>
              <Button
                variant="danger"
                onClick={handleResetConfirmed}
                disabled={resetWord.trim() !== resetConfirmWord}
              >
                {t.config.deleteAllData}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal de impresora ────────────────────────────────────── */}
      {editingPrinter && (
        <PrinterModal
          open={true}
          initial={editingPrinter.initial}
          language={form.language}          
          onSave={printer => {
            if (editingPrinter.type === 'kitchen') {
              setForm(f => ({ ...f, printerKitchen: printer }))
            } else {
              setForm(f => ({ ...f, printerCashier: printer }))
            }
            setEditingPrinter(null)
          }}
          onCancel={() => setEditingPrinter(null)}
        />
      )}
    </div>
  )
}

/* ─── Sub-componentes ────────────────────────────────────────────────── */

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontSize: 14,
        fontWeight: 700,
        color: 'var(--dark)',
        marginBottom: 16,
        paddingBottom: 8,
        borderBottom: '1px solid var(--border)',
      }}
    >
      {children}
    </div>
  )
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Eliminar"
      style={{
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        color: 'var(--muted)',
        padding: '8px 6px',
        display: 'flex',
        alignItems: 'center',
        transition: 'color 120ms',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.color = 'var(--red)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.color = 'var(--muted)'
      }}
    >
      <IconClose />
    </button>
  )
}

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      style={{
        width: 36,
        height: 20,
        borderRadius: 10,
        border: 'none',
        background: checked ? 'var(--accent)' : 'var(--border-strong)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 150ms',
        padding: 0,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          left: checked ? 18 : 2,
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 150ms',
          boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  )
}

function CheckItem({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 14px',
        border: `1px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
        background: checked ? 'var(--accent-dim)' : 'transparent',
        borderRadius: 6,
        cursor: 'pointer',
        fontFamily: 'inherit',
        textAlign: 'left',
        width: '100%',
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: 4,
          border: `1.5px solid ${checked ? 'var(--accent)' : 'var(--border-strong)'}`,
          background: checked ? 'var(--accent)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'background 120ms, border-color 120ms',
        }}
      >
        {checked && <IconCheck size={12} color="#fff" />}
      </div>
      <span
        style={{
          fontSize: 13,
          color: checked ? 'var(--accent)' : 'var(--mid)',
          fontWeight: 500,
        }}
      >
        {label}
      </span>
    </button>
  )
}

/* ─── Tarjeta de impresora ──────────────────────────────────────────── */

interface PrinterCardProps {
  printer: PrinterConfig | null
  t: ReturnType<typeof getTranslations>
  onEdit: () => void
}

function PrinterCard({ printer, t, onEdit }: PrinterCardProps) {
  if (!printer) {
    return (
      <div
        style={{
          padding: '12px 16px',
          border: '1px dashed var(--border)',
          borderRadius: 8,
          background: 'var(--bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          {t.config.printerNone}
        </span>
        <Button variant="secondary" size="sm" onClick={onEdit}>
          {t.config.printerAdd}
        </Button>
      </div>
    )
  }

  const transportLabel =
    printer.transport === 'bluetooth'
      ? t.config.transportBluetooth
      : printer.transport === 'usb'
        ? t.config.transportUSB
        : printer.transport === 'network'
          ? t.config.transportNetwork
          : t.config.transportMock

   const handleTest = async () => {
    try {
      const { createTransport } = await import('@/lib/printer/transports')
      const transport = createTransport(printer.transport, printer.address)
      const testBytes = new TextEncoder().encode(
        '\x1b@' +
          'PRUEBA DE IMPRESORA\n\n' +
          printer.name +
          '\n' +
          transportLabel +
          ': ' +
          printer.address +
          '\n\n\n',
      )
      
      const result = await transport.send(testBytes)
      
      if (!result.success) {
        toast(result.error || t.config.printError, 'error')
      } else {
        toast(t.config.printSuccess, 'success')
      }
    } catch (err) {
      console.error(err)
      toast(t.config.printError, 'error')
    }
  }

  return (
    <div
      style={{
        padding: '12px 16px',
        border: '1px solid var(--border)',
        borderRadius: 8,
        background: 'var(--surface)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--dark)' }}>
          {printer.name}
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
          {transportLabel} · {printer.address || '—'} · {printer.paperWidth}
        </div>
      </div>
      <Button variant="ghost" size="sm" onClick={handleTest}>
        {t.config.printerTest}
      </Button>
      <Button variant="secondary" size="sm" onClick={onEdit}>
        {t.actions.edit}
      </Button>
    </div>
  )
}