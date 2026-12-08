import { useState, useEffect, useRef } from 'react'
import type { MenuItem } from '@/types'
import { supabase } from '@/lib'

export function useSupabaseMenu(tenantId: string, isPro: boolean) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const isInitialLoad = useRef(true)

  // 1. Carga inicial (Local o Nube)
  useEffect(() => {
    let isMounted = true

    async function loadMenu() {
      if (!isPro) {
        const local = localStorage.getItem('pos-restaurante:menuItems')
        setMenuItems(local ? JSON.parse(local) : [])
        return
      }

      if (!tenantId) return
      
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('category', { ascending: true })

      if (error) {
        console.error('Error cargando menú:', error)
        return
      }

      if (isMounted) {
        if (data && data.length > 0) {
          const cloudItems = data.map(item => ({
            id: item.id,
            name: item.name,
            category: item.category || 'General',
            price: Number(item.price),
            photo: item.photo || '',
            available: item.available,
          }))
          setMenuItems(cloudItems)
          localStorage.setItem('pos-restaurante:menuItems', JSON.stringify(cloudItems))
        } else {
          const local = localStorage.getItem('pos-restaurante:menuItems')
          const localItems = local ? JSON.parse(local) : []
          
          if (localItems.length > 0) {
            setMenuItems(localItems)
            const payload = localItems.map((item: MenuItem) => ({
              id: item.id,
              tenant_id: tenantId,
              name: item.name,
              category: item.category || 'General',
              price: item.price,
              photo: item.photo,
              available: item.available,
            }))
            await supabase.from('menu_items').insert(payload)
          } else {
            setMenuItems([])
          }
        }
      }
    }

    loadMenu()
    return () => { isMounted = false }
  }, [tenantId, isPro])

  // 2. Guardado (Sincronización)
  const saveMenu = async (newItems: MenuItem[]) => {
    localStorage.setItem('pos-restaurante:menuItems', JSON.stringify(newItems))
    localStorage.setItem('pos-restaurante:menuPendingSync', 'true')

    if (!isPro || !tenantId || !navigator.onLine) return

    const payload = newItems.map(item => ({
      id: item.id,
      tenant_id: tenantId,
      name: item.name,
      category: item.category || 'General',
      price: item.price,
      photo: item.photo,
      available: item.available,
    }))
    
    try {
      const { error: upsertError } = await supabase.from('menu_items').upsert(payload, { onConflict: 'id' })
      if (upsertError) throw upsertError

      const { data: cloudItems } = await supabase.from('menu_items').select('id').eq('tenant_id', tenantId)
      if (cloudItems && cloudItems.length > 0) {
        const currentIds = newItems.map(i => i.id)
        const idsToDelete = cloudItems.map(c => c.id).filter(id => !currentIds.includes(id))
        if (idsToDelete.length > 0) {
          await supabase.from('menu_items').delete().in('id', idsToDelete)
        }
      }
      localStorage.removeItem('pos-restaurante:menuPendingSync')
    } catch (err) {
      console.warn('Error al sincronizar menú:', err)
    }
  }

  // 3. Wrapper para actualizar
  const updateMenu = (newItems: MenuItem[] | ((prev: MenuItem[]) => MenuItem[])) => {
    setMenuItems(prev => {
      const next = typeof newItems === 'function' ? newItems(prev) : newItems
      if (!isInitialLoad.current) {
        saveMenu(next)
      }
      return next
    })
  }

  useEffect(() => {
    const timer = setTimeout(() => { isInitialLoad.current = false }, 1000)
    return () => clearTimeout(timer)
  }, [])

  // 4. TIEMPO REAL (Suscripción persistente)
  useEffect(() => {
    if (!isPro || !tenantId) return

    const channelName = `menu_realtime_${tenantId}`

    // Creamos el canal UNA SOLA VEZ
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        (payload) => {
          console.log('🔥 Evento Realtime recibido:', payload.eventType)
          
          if (payload.eventType === 'INSERT') {
            const newItem = payload.new as any
            if (newItem.tenant_id === tenantId) {
              setMenuItems(prev => {
                if (prev.some(i => i.id === newItem.id)) return prev
                return [...prev, {
                  id: newItem.id, name: newItem.name, category: newItem.category || 'General',
                  price: Number(newItem.price), photo: newItem.photo || '', available: newItem.available,
                }]
              })
            }
          } 
          else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as any
            if (updated.tenant_id === tenantId) {
              setMenuItems(prev => prev.map(item => 
                item.id === updated.id 
                  ? { ...item, name: updated.name, category: updated.category || 'General', price: Number(updated.price), available: updated.available }
                  : item
              ))
            }
          } 
          else if (payload.eventType === 'DELETE') {
            const deleted = payload.old as any
            if (deleted.tenant_id === tenantId) {
              setMenuItems(prev => prev.filter(item => item.id !== deleted.id))
            }
          }
        }
      )
      .subscribe((status) => {
        console.log(`📡 Estado del canal (${channelName}):`, status)
      })

    // 👇 LA CLAVE: Cuando la pestaña vuelve a estar visible, 
    // en lugar de reconectar el canal, pedimos los datos frescos a Supabase
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        console.log('👁️ Pestaña visible. Actualizando datos...')
        
        const { data } = await supabase
          .from('menu_items').select('*').eq('tenant_id', tenantId).order('category')

        if (data) {
          setMenuItems(data.map(item => ({
            id: item.id, name: item.name, category: item.category || 'General',
            price: Number(item.price), photo: item.photo || '', available: item.available,
          })))
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      supabase.removeChannel(channel)
    }
  }, [tenantId, isPro])

  // 5. Retorno final (SIEMPRE AL FINAL)
  return { menuItems, updateMenu }
}