import { useEffect, useState } from 'react'
import { LoginScreen } from '@/components'
import type { UserRole } from '@/types'
import developerLogo from '@/assets/developer-logo.png'
import { printKitchenTicket, printCustomerBill } from '@/lib/printer'
import { useSupabaseTables } from '@/hooks/useSupabaseTables'
import { useSupabaseSales } from '@/hooks/useSupabaseSales'
import { useSupabaseMenu } from '@/hooks/useSupabaseMenu'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useSupabaseProviders } from '@/hooks/useSupabaseProviders'
import type {
  Config,
  Expense,
  MenuItem,
  OrderItem,
  Provider,
  Sale,
  Section,
  
} from '@/types'
import {
  DEFAULT_CONFIG,
  makeTables,
  tableLabel,
} from '@/constants'
import { usePersistedState, useClock, formatTime, formatDate, clearPersistedState } from '@/hooks'
import {
  localeFromLanguage,
  nowStr,
  orderTotal,
  calculateTaxBreakdown,
  getTranslations,
  addItemToOrder,
  changeItemQty,
  generateUUID,
  removeItemFromOrder,
  supabase,
} from '@/lib'
import {
  NavDropdown,
  OrderMenuPanel,
  PinDialog,
  Toaster,
  toast,
  IconLogOut,
} from '@/components'
import { ConfiguracionSection } from '@/sections/Configuracion'
import { MenuManageSection } from '@/sections/MenuManage'
import { EgresosSection } from '@/sections/Egresos'
import { EstadisticasSection } from '@/sections/Estadisticas'
import { PrincipalSection } from '@/sections/Principal'
import { CloudStatus } from '@/components'

/** Qué sección requiere qué permiso de seguridad */
const SECTION_PERMISSION: Record<Section, keyof Config['security'] | null> = {
  Principal: null,
  'Menú': null,
  Egresos: 'protectExpenses',
  'Estadísticas': 'protectStats',
  'Configuración': 'protectSettings',
}
 export default function App() {
  const [config, setConfig] = usePersistedState<Config>('config', DEFAULT_CONFIG)
  const isPro = true
  const { menuItems, updateMenu: setMenuItems } = useSupabaseMenu(config.tenantId, isPro)
  const { tables, updateTables: setTables, } = useSupabaseTables(config.tenantId, config.tableCount,isPro)
  const { sales, expenses, addSale, addExpense, clearSales, clearExpenses } = useSupabaseSales(config.tenantId, isPro)
  const { providers, updateProviders: setProviders } = useSupabaseProviders(config.tenantId, isPro)

  const [section, setSection] = useState<Section>('Principal')
  
  // 👇 1. ESTADO DEL ROL (Limpio y bien cerrado)
  const [currentRole, setCurrentRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem('pos-restaurante:role')
    return saved as UserRole | null
  })

  // 👇 2. FUNCIÓN DE LOGIN
  const handleLogin = (role: UserRole) => {
    localStorage.setItem('pos-restaurante:role', role)
    setCurrentRole(role)
  }
    const handleLogout = () => {
    localStorage.removeItem('pos-restaurante:role')
    setCurrentRole(null)
    // Opcional: recargar la página para limpiar todo el estado
    window.location.reload() 
  }

  // 👇 3. LÓGICA DE PERMISOS
  const allowedSections: Section[] = 
    currentRole === 'waiter' 
      ? ['Principal', 'Menú']
      : currentRole === 'cashier'
        ? ['Principal', 'Estadísticas','Egresos'] 
      : currentRole === 'admin' 
        ? ['Principal', 'Menú', 'Egresos', 'Estadísticas'] 
        : ['Principal', 'Menú', 'Egresos', 'Estadísticas', 'Configuración'] // owner

  const [selectedId, setSelectedId] = useState<number>(1)
  const [registerMode, setRegisterMode] = useState(false)
  const [registerOrder, setRegisterOrder] = useState<OrderItem[]>([])
  const [showOrderMenu, setShowOrderMenu] = useState(false)
  const [paid, setPaid] = useState<number | null>(null)
  
  /** Si la app arranca bloqueada, no muestra nada hasta meter el PIN */
  const [appUnlocked, setAppUnlocked] = useState(!config.security.protectOnStart)
  const [pendingSection, setPendingSection] = useState<Section | null>(null)

  const now = useClock()
  const locale = localeFromLanguage(config.language)
  const t = getTranslations(config.language)

  // ... (el resto de tus useEffect y lógica sigue igual) ...

  /* ─── Migración y sincronización ──────────────────────────────────── */
  useEffect(() => {
    const testConnection = async () => {
      const { data, error } = await supabase.from('tenants').select('*')
      if (error) {
        console.error('❌ Error de conexión a Supabase:', error)
      } else {
        console.log('✅ Conexión exitosa a Supabase. Restaurantes:', data)
      }
    }
    testConnection()
  }, [])
  useEffect(() => {
    if (tables.length > 0 && !tables.find(tb => tb.id === selectedId)) {
      setSelectedId(tables[0]!.id)
    }
  }, [tables, selectedId])

  useEffect(() => {
    setTables(prev => {
      let needsUpdate = false
      const migrated = prev.map(tb => {
        if (typeof tb.name !== 'string') {
          needsUpdate = true
          return { ...tb, name: '' }
        }
        return tb
      })
      return needsUpdate ? migrated : prev
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setTables(prev => {
      if (config.tableCount > prev.length) {
        const extras = makeTables(config.tableCount - prev.length).map(tb => ({
          ...tb,
          id: prev.length + tb.id,
        }))
        return [...prev, ...extras]
      }
      if (config.tableCount < prev.length) {
        return prev.slice(0, config.tableCount)
      }
      return prev
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.tableCount])
// Dentro del componente App:
const isOnline = useOnlineStatus()
useEffect(() => {
  // Si estamos online, somos Pro, y hay algo pendiente...
  if (isOnline && isPro) {
    const hasPendingMenu = localStorage.getItem('pos-restaurante:menuPendingSync')
    
    if (hasPendingMenu === 'true') {
      console.log('🔄 Detectados cambios pendientes en el menú. Sincronizando...')
      // Forzamos un guardado (esto subirá el menú actual del localStorage)
      setMenuItems(menuItems) 
    }
  }
}, [isOnline, isPro, menuItems, setMenuItems])
useEffect(() => {
  const syncPendingData = async () => {
    if (!isPro || !isOnline) return

    // Sincronizar ventas locales
    const localSales = JSON.parse(localStorage.getItem('pos-restaurante:sales') || '[]')
    if (localSales.length > 0) {
      console.log('Sincronizando ventas pendientes...')
      const payload = localSales.map((s: Sale) => ({
        id: s.id,
        tenant_id: config.tenantId,
        table_label: s.tableLabel,
        subtotal: s.subtotal,
        tax_amount: s.taxAmount,
        tip_amount: s.tipAmount,
        total: s.total,
        method: s.method,
        lines: s.lines || [],
      }))
      await supabase.from('sales').upsert(payload, { onConflict: 'id' })
    }
  }

  syncPendingData()
}, [isOnline, isPro, config.tenantId])

  

  /* ─── Derivados ───────────────────────────────────────────────────── */

  const selected = tables.find(tb => tb.id === selectedId) ?? null
  const activeOrder: OrderItem[] = registerMode ? registerOrder : selected?.order ?? []

  const target = registerMode
    ? t.principal.register
    : selected
      ? tableLabel(selected)
      : '—'

  /* ─── Mutadores ───────────────────────────────────────────────────── */

  const mutateActiveOrder = (transform: (order: OrderItem[]) => OrderItem[]) => {
    if (registerMode) {
      setRegisterOrder(transform)
      return
    }
    if (!selectedId) return
    setTables(prev =>
      prev.map(tb => {
        if (tb.id !== selectedId) return tb
        const order = transform(tb.order)
        return {
          ...tb,
          order,
          status: order.length > 0 ? 'occupied' : 'available',
        }
      }),
    )
  }

  const addItem = (item: MenuItem) =>
    mutateActiveOrder(order => addItemToOrder(order, item))

  const changeQty = (itemId: string, delta: number) =>
    mutateActiveOrder(order => changeItemQty(order, itemId, delta))
    const changeNotes = (itemId: string, notes: string) => {
    if (registerMode) {
      setRegisterOrder(prev =>
        prev.map(item =>
          item.menuItem.id === itemId ? { ...item, notes } : item,
        ),
      )
    } else if (selectedId) {
      setTables(prev =>
        prev.map(tb => {
          if (tb.id !== selectedId) return tb
          return {
            ...tb,
            order: tb.order.map(item =>
              item.menuItem.id === itemId ? { ...item, notes } : item,
            ),
          }
        }),
      )
    }
  }
  const removeItem = (itemId: string) =>
    mutateActiveOrder(order => removeItemFromOrder(order, itemId))

  const requestBill = () => {
    if (registerMode || !selectedId) return
    setTables(prev =>
      prev.map(tb => (tb.id === selectedId ? { ...tb, status: 'paying' } : tb)),
    )
  }

  const handleRenameTable = (id: number, name: string) => {
    setTables(prev => prev.map(tb => (tb.id === id ? { ...tb, name } : tb)))
  }

  /* ─── Pago ────────────────────────────────────────────────────────── */
  // Genera un UUID v4 compatible con Supabase (funciona en Windows, Android y red local)

  const pay = (method: string, tipEnabled: boolean, tipRate: number) => {
    if (activeOrder.length === 0) return

    const subtotal = orderTotal(activeOrder)
    const breakdown = calculateTaxBreakdown(subtotal, config.taxes)
    const effectiveTipRate = tipEnabled ? tipRate : 0
    const tipAmount = breakdown.base * (effectiveTipRate / 100)
    const total = breakdown.total + tipAmount

    const sale: Sale = {
      id: generateUUID(),
      tableLabel: target,
      subtotal,
      taxAmount: breakdown.taxAmount,
      tipAmount,
      total,
      method,
      timestamp: nowStr(locale),
      lines: activeOrder.map(item => ({
        name: item.menuItem.name,
        qty: item.qty,
        subtotal: item.menuItem.price * item.qty,
      })),
    }

    addSale(sale)
    setPaid(total)

    // 🔥 ABRIR CAJÓN SI ES EFECTIVO
    if (method === 'Efectivo' && config.printerCashier) {
      if (window.electronAPI) {
        window.electronAPI.openDrawer(config.printerCashier.address)
      }
    }

    window.setTimeout(() => {
      if (registerMode) {
        setRegisterOrder([])
      } else if (selectedId) {
        setTables(prev =>
          prev.map(tb =>
            tb.id === selectedId ? { ...tb, status: 'available', order: [] } : tb,
          ),
        )
      }
      setPaid(null)
    }, 2400)
  }

  /* ─── Config y resets ─────────────────────────────────────────────── */

  const handleSaveConfig = (next: Config) => {
    setConfig(next)
    toast(t.actions.saved, 'success')
  }

  const handleResetAll = () => {
    clearPersistedState()
    window.location.reload()
  }

  /* ─── Egresos ─────────────────────────────────────────────────────── */

     const handleAddExpense = (expense: Expense, newProvider?: Provider) => {
    // 1. Forzamos a que el egreso tenga un UUID válido para Supabase
    const validExpense = { 
      ...expense, 
      id: generateUUID() 
    }

    addExpense(validExpense)

    // 2. Si hay un proveedor nuevo, también le forzamos un UUID
    if (newProvider) {
      const validProvider = {
        ...newProvider,
        id: generateUUID()
      }
      setProviders([...providers, validProvider])
    }
    
    toast(t.actions.saved, 'success')
  }

    const handleCloseRegister = () => {
    clearSales()
    clearExpenses()
    toast(t.stats.closeRegister, 'success')
    
    // Abrir cajón al cerrar caja
    if (config.printerCashier) {
      window.electronAPI?.openDrawer(config.printerCashier.address)
    }
  }
  const handlePrintKitchenOrder = (orderToPrint: OrderItem[]) => {
  if (!config.printerKitchen) {
    toast('No hay impresora de cocina configurada', 'error')
    return
  }

  // Construir el ticket
  const ticket = {
    tableLabel: target,
    waiterName: 'Admin', // O el nombre del mesero si lo tienes
    orderNumber: '001', // Puedes generar un número único
    timestamp: nowStr(locale),
    items: orderToPrint,
  }

  // Llamar a la función de impresión
  printKitchenTicket(ticket, config.printerKitchen)
    .then(() => toast('Comanda enviada a cocina', 'success'))
    .catch(err => {
      console.error(err)
      toast('Error al imprimir comanda', 'error')
    })
}
  const handleOpenDrawer = () => {
    if (!config.printerCashier) {
      toast('No hay impresora de caja configurada', 'error')
      return
    }
    if (window.electronAPI) {
      window.electronAPI.openDrawer(config.printerCashier.address)
    } else {
      console.log('[Mock] Abriendo cajón de dinero')
      toast('Cajón abierto (simulación)', 'info')
    }
  }
  const handlePrintCustomerBill = async (
    billType: 'single' | 'copy',
    customer?: { name?: string; id?: string; email?: string },
    tipRate: number = 0,
    tipAmount: number = 0
  ) => {
    if (!config.printerCashier) {
      toast('No hay impresora de caja configurada', 'error')
      return
    }

    const subtotalProductos = orderTotal(activeOrder)
    const breakdown = calculateTaxBreakdown(subtotalProductos, config.taxes)
    const totalFinal = breakdown.total + tipAmount

    const bill = {
      business: {
        name: config.businessName,
        idType: config.idType,
        idNumber: config.idNumber,
        address: config.address,
        city: config.city,
        phone: config.phone,
        whatsapp: config.whatsapp,
        line: config.line,
        telegram: config.telegram,
        email: config.email,
        web: config.web,
      },
      tableLabel: target,
      waiterName: 'Admin',
      orderNumber: '001',
      timestamp: nowStr(locale),
      items: activeOrder,
      subtotal: breakdown.total,
      base: breakdown.base,
      taxes: breakdown.taxes,
      tipRate: tipRate,
      tipAmount: tipAmount,
      total: totalFinal,
      
      // 🔥 AQUÍ PASAMOS LOS DATOS DEL CLIENTE
      customerName: customer?.name || '',
      customerId: customer?.id || '',
      customerEmail: customer?.email || '',

      currency: config.currency,
      locale: locale,
      isCopy: billType === 'copy',
    }

    try {
      await printCustomerBill(bill, config, config.printerCashier)
      toast(billType === 'copy' ? 'Copia enviada' : 'Factura enviada', 'success')
    } catch (err) {
      console.error(err)
      toast('Error al imprimir factura', 'error')
    }
  }

const handleConfirmItemsPrinted = (itemIds: string[]) => {
  // Marcar los ítems como impresos en el pedido activo
  if (registerMode) {
    setRegisterOrder(prev =>
      prev.map(item =>
        itemIds.includes(item.menuItem.id)
          ? { ...item, printed: true }
          : item,
      ),
    )
  } else if (selectedId) {
    setTables(prev =>
      prev.map(tb => {
        if (tb.id !== selectedId) return tb
        return {
          ...tb,
          order: tb.order.map(item =>
            itemIds.includes(item.menuItem.id)
              ? { ...item, printed: true }
              : item,
          ),
        }
      }),
    )
  }
}
  /* ─── Navegación con PIN ──────────────────────────────────────────── */

  /**
   * Devuelve true si la sección requiere PIN
   */
  const sectionNeedsPin = (s: Section): boolean => {
    if (!config.security.enabled) return false
    const perm = SECTION_PERMISSION[s]
    if (!perm) return false
    return Boolean(config.security[perm])
  }

  const handleSectionChange = (next: Section) => {
    if (!allowedSections.includes(next)) {
    toast('No tienes permiso para acceder a esta sección', 'error')
    return
  }
    if (sectionNeedsPin(next)) {
      setPendingSection(next)
      return
    }
    setSection(next)
  }

  const handlePinSuccess = () => {
    if (pendingSection) {
      setSection(pendingSection)
      setPendingSection(null)
    }
  }

  /* ─── Render ──────────────────────────────────────────────────────── */
  /* Pantalla de Login */
  if (!currentRole) {
    return <LoginScreen onLogin={handleLogin} businessName={config.businessName} />
  }

  /* Pantalla de bloqueo inicial (PIN) */
  if (!appUnlocked) {
    // ... el resto del código de bloqueo
  }
  /* Pantalla de bloqueo inicial */
  if (!appUnlocked) {
    return (
      <>
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        />
        <PinDialog
          open
          title={t.pin.title}
          description={t.pin.enter}
          correctPin={config.security.pin}
          unlockLabel={t.pin.unlock}
          wrongLabel={t.pin.wrong}
          attemptsLeftLabel={t.pin.attemptsLeft}
          blockedForLabel={t.pin.blockedFor}
          secondsLabel={t.pin.seconds}
          onSuccess={() => setAppUnlocked(true)}
          onCancel={() => {
            /* No se puede cancelar la pantalla inicial */
          }}
        />
      </>
    )
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TopBar
        section={section}
        onSectionChange={handleSectionChange}
        businessName={config.businessName}
        logo={config.logo}
        timeStr={formatTime(now, locale)}
        dateStr={formatDate(now, locale)}
        language={config.language}
        isPro={isPro} 
        allowedSections={allowedSections}
        onLogout={handleLogout}
      />

      {section === 'Principal' && (
        <PrincipalSection
          tables={tables}
          selectedId={selectedId}
          registerMode={registerMode}
          config={config}
          locale={locale}
          activeOrder={activeOrder}
          onSelectTable={setSelectedId}
          onToggleRegisterMode={setRegisterMode}
          onOpenMenu={() => setShowOrderMenu(true)}
          onRequestBill={requestBill}
          onChangeQty={changeQty}
          onRemoveItem={removeItem}
          onPay={pay}
          onRenameTable={handleRenameTable}
          paid={paid}
          onPrintKitchenOrder={handlePrintKitchenOrder}
          onPrintCustomerBill={handlePrintCustomerBill}
          onConfirmItemsPrinted={handleConfirmItemsPrinted}
          onChangeNotes={changeNotes}
          onOpenDrawer={handleOpenDrawer}
          currentRole={currentRole}
        />
      )}

      {section === 'Configuración' && (
        <ConfiguracionSection
          config={config}
          onSave={handleSaveConfig}
          onReset={handleResetAll}
        />
      )}

      {section === 'Menú' && (
        <MenuManageSection
          items={menuItems}
          currency={config.currency}
          locale={locale}
          language={config.language}
          onChange={setMenuItems}
        />
      )}

      {section === 'Egresos' && (
        <EgresosSection
          expenses={expenses}
          providers={providers}
          currency={config.currency}
          locale={locale}
          language={config.language}
          payMethods={config.paymentMethods}
          onAdd={handleAddExpense}
        />
      )}

      {section === 'Estadísticas' && (
        <EstadisticasSection
          sales={sales}
          expenses={expenses}
          currency={config.currency}
          locale={locale}
          language={config.language}
          payMethods={config.paymentMethods}
          businessName={config.businessName}
          onCloseRegister={handleCloseRegister}
        />
      )}

      {showOrderMenu && (
        <OrderMenuPanel
          target={target}
          menuItems={menuItems}
          currency={config.currency}
          locale={locale}
          onAdd={addItem}
          onClose={() => setShowOrderMenu(false)}
        />
      )}

      {/* Diálogo de PIN para secciones protegidas */}
      <PinDialog
        open={pendingSection !== null}
        title={t.pin.title}
        description={t.pin.enter}
        correctPin={config.security.pin}
        unlockLabel={t.pin.unlock}
        wrongLabel={t.pin.wrong}
        attemptsLeftLabel={t.pin.attemptsLeft}
        blockedForLabel={t.pin.blockedFor}
        secondsLabel={t.pin.seconds}
        onSuccess={handlePinSuccess}
        onCancel={() => setPendingSection(null)}
      />

      <Toaster />
    </div>
  )
}

/* ─── Topbar ─────────────────────────────────────────────────────────── */

function TopBar({
  section,
  onSectionChange,
  businessName,
  logo,
  timeStr,
  dateStr,
  language,
  isPro,
  allowedSections,
  onLogout,
}: {
  section: Section
  onSectionChange: (s: Section) => void
  businessName: string
  logo: string
  timeStr: string
  dateStr: string
  language: string
  isPro: boolean
  allowedSections: Section[]
  onLogout: () => void
}) {
  const HEADER_H = 64 // altura del header

  return (
    <div
      style={{
        height: HEADER_H,
        background: 'var(--topbar-bg)',
        borderBottom: `1px solid var(--topbar-border)`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: 16,
        flexShrink: 0,
      }}
    >
      <NavDropdown section={section} onChange={onSectionChange} language={language} allowedSections={allowedSections}/>

      {/* Centro: logo + nombre */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 14,
          minWidth: 0,
        }}
      >
      {logo && (
  <div
    style={{
      height: HEADER_H - 8,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'transparent',    // ← explícito
    }}
  >
    <img
      src={logo}
      alt="Logo"
      style={{
        height: '100%',
        width: 'auto',
        maxWidth: 140,
        objectFit: 'contain',
        display: 'block',
        background: 'transparent',  // ← explícito
        border: 'none',              // ← sin bordes
      }}
      onError={e => {
        e.currentTarget.parentElement!.style.display = 'none'
      }}
    />
  </div>
)}

        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: 'var(--topbar-text)',
            letterSpacing: '0.02em',
            fontFamily: "'Playfair Display', 'Inter', serif",
            textAlign: 'center',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
        >
          {businessName}
        </div>
      </div>
      <CloudStatus isPro={isPro} />
      {/* Derecha: hora + fecha */}
       
      <div
        className="num"
        style={{
          fontSize: 12,
          color: 'var(--topbar-text-dim)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          flexShrink: 0,
        }}
      >
        <span style={{ fontWeight: 600, color: 'var(--topbar-text)' }}>{timeStr}</span>
        <span style={{ color: 'var(--topbar-divider)' }}>·</span>
        <span>{dateStr}</span>
      </div>

            {/* Separador antes del sello */}
      <div
        style={{
          width: 1,
          height: 32,
          background: 'var(--topbar-divider)',
          flexShrink: 0,
        }}
      />
            {/* 👇 BOTÓN DE CERRAR SESIÓN */}
      <button
        onClick={onLogout}
        title="Cerrar sesión y cambiar de rol"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid var(--topbar-divider)',
          borderRadius: 6,
          padding: '0 10px',
          height: 32,
          color: 'var(--topbar-text-dim)',
          cursor: 'pointer',
          fontFamily: 'inherit',
          fontSize: 12,
          fontWeight: 500,
          transition: 'all 120ms',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.12)'
          e.currentTarget.style.color = 'var(--topbar-text)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
          e.currentTarget.style.color = 'var(--topbar-text-dim)'
        }}
      >
        <IconLogOut size={14} />
        Salir
      </button>

       {/* Separador antes del sello */}
      <div
        style={{
          width: 1,
          height: 32,
          background: 'var(--topbar-divider)',
          flexShrink: 0,
        }}
      />
      {/* Sello de la empresa desarrolladora */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
        title="Desarrollado por Carl Apps"
      >
        <img
          src={developerLogo}
          alt="Carl Apps"
          style={{
            height: HEADER_H - 8,
            width: 'auto',
            maxWidth: 200,
            objectFit: 'contain',
            display: 'block',
          }}
          onError={e => {
            e.currentTarget.parentElement!.style.display = 'none'
          }}
        />
      </div>
    </div>
  )
}