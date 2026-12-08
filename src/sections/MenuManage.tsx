import { useState, useRef, type ReactNode, type Dispatch, type SetStateAction } from 'react'
import type { MenuItem } from '@/types'
import { formatCurrency,getTranslations, generateUUID } from '@/lib'
import {
  Button,
  Input,
  PanelHeader,
  IconImage,
  IconCheck,
  IconX,
  IconClose,
  IconEye,    // 👈 NUEVO
  IconEyeOff
} from '@/components'

interface MenuManageSectionProps {
  items: MenuItem[]
  currency: string
  locale: string
  language: string
  onChange: (items: MenuItem[]) => void
}

type ItemForm = Omit<MenuItem, 'id'>

const BLANK_ITEM: ItemForm = {
  name: '',
  category: '',
  price: 0,
  photo: '',
  available: true,
}

const MAX_IMAGE_SIZE_BYTES = 800 * 1024 // 800 KB

export function MenuManageSection({
  items,
  currency,
  locale,
  language,
  onChange,
}: MenuManageSectionProps) {
  const [editing, setEditing] = useState<MenuItem | null>(null)
  const [form, setForm] = useState<ItemForm>(BLANK_ITEM)
  const [isNew, setIsNew] = useState(false)
  const [imageError, setImageError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const t = getTranslations(language)

  // Aseguramos que si un producto no tiene categoría (por datos viejos), aparezca en "General"
const categories = [...new Set(items.map(i => i.category || 'General'))]

  const openNew = () => {
    setForm(BLANK_ITEM)
    setEditing({ id: generateUUID(), ...BLANK_ITEM })
    setIsNew(true)
    setImageError('')
  }

  const openEdit = (item: MenuItem) => {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      photo: item.photo,
      available: item.available,
    })
    setIsNew(false)
    setImageError('')
  }

  const cancel = () => {
    setEditing(null)
    setIsNew(false)
    setForm(BLANK_ITEM)
    setImageError('')
  }

    const save = () => {
    if (!editing) return
    if (!form.name.trim()) return

    // 👇 Si no hay categoría, le ponemos "General" por defecto
    const finalForm = {
      ...form,
      category: form.category.trim() || 'General'
    }

    const next = isNew
      ? [...items, { ...editing, ...finalForm }]
      : items.map(i => (i.id === editing.id ? { ...i, ...finalForm } : i))

    onChange(next)
    cancel()
  }

  const remove = (id: string) => onChange(items.filter(i => i.id !== id))

  const toggleAvailability = (id: string) =>
    onChange(items.map(i => (i.id === id ? { ...i, available: !i.available } : i)))

  /* ─── Carga de imagen como data URI ─────────────────────────────── */

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImageError('El archivo debe ser una imagen')
      return
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError('La imagen es muy grande (máx. 800 KB)')
      return
    }

    const reader = new FileReader()
    reader.onload = ev => {
      const dataUri = ev.target?.result
      if (typeof dataUri === 'string') {
        setForm(f => ({ ...f, photo: dataUri }))
        setImageError('')
      }
    }
    reader.onerror = () => setImageError('Error al leer la imagen')
    reader.readAsDataURL(file)
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <PanelHeader
        tone="green"
        eyebrow={t.menu.title}
        title={`${items.length} ${t.menu.productsRegistered}`}
        action={
          <Button
            onClick={openNew}
            style={{
              background: 'rgba(255,255,255,0.15)',
              color: 'var(--panel-green-text-light)',
              border: '1px solid rgba(255,255,255,0.2)',
            }}
          >
            {t.menu.newProduct}
          </Button>
        }
      />

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Lista */}
        <div
          className="scroll-hide"
          style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}
        >
          {categories.length === 0 && (
            <div
              style={{
                textAlign: 'center',
                padding: '60px 0',
                color: 'var(--muted)',
                fontSize: 13,
              }}
            >
              {t.menu.empty}
            </div>
          )}

          {categories.map(cat => (
            <div key={cat} style={{ marginBottom: 24 }}>
              <CategoryLabel>{cat}</CategoryLabel>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {items
                  .filter(i => i.category === cat)
                  .map(item => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      currency={currency}
                      locale={locale}
                      editLabel={t.actions.edit}
                      onToggle={() => toggleAvailability(item.id)}
                      onEdit={() => openEdit(item)}
                      onRemove={() => remove(item.id)}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>

        {/* Panel edición */}
        {editing && (
          <EditPanel
            form={form}
            setForm={setForm}
            isNew={isNew}
            categories={categories}
            imageError={imageError}
            fileInputRef={fileInputRef}
            labels={{
              newProduct: t.menu.newProduct,
              editProduct: t.menu.editProduct,
              productName: t.menu.productName,
              category: t.menu.category,
              price: t.menu.price,
              photoUrl: t.menu.photoUrl,
              photoUpload: t.menu.photoUpload,
              photoHint: t.menu.photoHint,
              availability: t.menu.availability,
              available: t.menu.available,
              unavailable: t.menu.unavailable,
              save: t.actions.save,
              cancel: t.actions.cancel,
            }}
            onSave={save}
            onCancel={cancel}
            onFileChange={handleFileChange}
          />
        )}
      </div>
    </div>
  )
}

function CategoryLabel({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        color: 'var(--muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  )
}

/* ─── Fila de item ───────────────────────────────────────────────────── */

interface ItemRowProps {
  item: MenuItem
  currency: string
  locale: string
  editLabel: string
  onToggle: () => void
  onEdit: () => void
  onRemove: () => void
}

function ItemRow({
  item,
  currency,
  locale,
  editLabel,
  onToggle,
  onEdit,
  onRemove,
}: ItemRowProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        borderRadius: 6,
        border: '1px solid var(--border)',
        background: item.available ? 'var(--surface)' : '#FBF5F5',
      }}
    >
      {item.photo ? (
        <img
          src={item.photo}
          alt={item.name}
          style={{
            width: 36,
            height: 36,
            borderRadius: 5,
            objectFit: 'cover',
            flexShrink: 0,
          }}
          onError={e => {
            e.currentTarget.style.display = 'none'
          }}
        />
      ) : (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 5,
            background: 'var(--bg)',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconImage size={15} color="var(--border-strong)" />
        </div>
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: item.available ? 'var(--dark)' : 'var(--muted)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.name}
        </div>
      </div>

      <span
        className="num"
        style={{ fontSize: 13, fontWeight: 600, color: 'var(--mid)' }}
      >
        {formatCurrency(item.price, currency, locale)}
      </span>

            {/* Botón de Disponibilidad (Ojo) */}
      <button
        onClick={onToggle}
        title={item.available ? 'Ocultar de la carta' : 'Mostrar en la carta'}
        style={{
          width: 28,
          height: 28,
          borderRadius: 5,
          border: 'none',
          cursor: 'pointer',
          background: item.available ? 'var(--green-dim)' : 'var(--red-dim)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 150ms',
        }}
      >
        {item.available ? (
          <IconEye size={15} color="var(--green)" />
        ) : (
          <IconEyeOff size={15} color="var(--red)" />
        )}
      </button>

      <Button variant="secondary" size="sm" onClick={onEdit}>
        {editLabel}
      </Button>

      <button
        onClick={onRemove}
        aria-label="Eliminar"
        style={{
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          color: 'var(--muted)',
          padding: 6,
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
    </div>
  )
}

/* ─── Panel de edición ───────────────────────────────────────────────── */

interface EditPanelLabels {
  newProduct: string
  editProduct: string
  productName: string
  category: string
  price: string
  photoUrl: string
  photoUpload: string
  photoHint: string
  availability: string
  available: string
  unavailable: string
  save: string
  cancel: string
}

interface EditPanelProps {
  form: ItemForm
  setForm: Dispatch<SetStateAction<ItemForm>>
  isNew: boolean
  categories: string[]
  imageError: string
  fileInputRef: React.RefObject<HTMLInputElement | null>
  labels: EditPanelLabels
  onSave: () => void
  onCancel: () => void
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

function EditPanel({
  form,
  setForm,
  isNew,
  categories,
  imageError,
  fileInputRef,
  labels,
  onSave,
  onCancel,
  onFileChange,
}: EditPanelProps) {
  return (
    <div
      style={{
        width: 320,
        borderLeft: '1px solid var(--border)',
        background: 'var(--surface)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border)',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--dark)',
        }}
      >
        {isNew ? labels.newProduct : labels.editProduct}
      </div>

      <div
        className="scroll-hide"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <Input
          label={labels.productName}
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        />

        <div>
          <Input
            label={labels.category}
            list="menu-categories"
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            placeholder="ej. Entradas"
          />
          <datalist id="menu-categories">
            {categories.map(c => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <Input
          label={labels.price}
          type="number"
          min={0}
          step={0.01}
          value={form.price}
          onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
        />

        {/* Imagen: URL + Upload */}
        <div>
          <Input
            label={labels.photoUrl}
            value={form.photo.startsWith('data:') ? '' : form.photo}
            onChange={e => setForm(f => ({ ...f, photo: e.target.value }))}
            placeholder="https://..."
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 8,
            }}
          >
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              {labels.photoUpload}
            </Button>
            <span style={{ fontSize: 11, color: 'var(--muted)' }}>
              {labels.photoHint}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              style={{ display: 'none' }}
            />
          </div>

          {imageError && (
            <div style={{ fontSize: 11, color: 'var(--red)', marginTop: 6 }}>
              {imageError}
            </div>
          )}

          {form.photo && (
            <img
              src={form.photo}
              alt="Preview"
              style={{
                marginTop: 10,
                width: '100%',
                height: 120,
                objectFit: 'cover',
                borderRadius: 6,
                border: '1px solid var(--border)',
              }}
              onError={e => {
                e.currentTarget.style.display = 'none'
              }}
            />
          )}
        </div>

        <div>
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
            {labels.availability}
          </label>
          <button
            onClick={() => setForm(f => ({ ...f, available: !f.available }))}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 14px',
              borderRadius: 6,
              border: `1px solid ${form.available ? 'var(--green)' : 'var(--red)'}`,
              background: form.available ? 'var(--green-dim)' : 'var(--red-dim)',
              color: form.available ? 'var(--green)' : 'var(--red)',
              fontSize: 13,
              fontWeight: 500,
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            {form.available ? (
              <>
                <IconCheck size={13} color="currentColor" /> {labels.available}
              </>
            ) : (
              <>
                <IconX size={13} color="currentColor" /> {labels.unavailable}
              </>
            )}
          </button>
        </div>
      </div>

      <div
        style={{
          padding: '14px 20px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          gap: 8,
        }}
      >
        <Button onClick={onSave} style={{ flex: 1 }}>
          {labels.save}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          {labels.cancel}
        </Button>
      </div>
    </div>
  )
}