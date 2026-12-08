import { useState, useEffect } from 'react'
import type { Provider } from '@/types'
import { supabase } from '@/lib'
import { DEFAULT_PROVIDERS } from '@/constants'

export function useSupabaseProviders(tenantId: string, isPro: boolean) {
  const [providers, setProviders] = useState<Provider[]>([])

  useEffect(() => {
    let isMounted = true
    async function load() {
      if (!isPro) {
        const local = localStorage.getItem('pos-restaurante:providers')
        if (local) setProviders(JSON.parse(local))
        else setProviders(DEFAULT_PROVIDERS)
        return
      }
      if (!tenantId) return
      const { data, error } = await supabase.from('providers').select('*').eq('tenant_id', tenantId)
if (error) console.error('Error cargando proveedores:', error) // 👈 AÑADIR ESTA LÍNEA
      if (isMounted && data) setProviders(data)
    }
    load()
    return () => { isMounted = false }
  }, [tenantId, isPro])

     const updateProviders = async (newProviders: Provider[]) => {
    setProviders(newProviders)
    
    if (!isPro) {
      localStorage.setItem('pos-restaurante:providers', JSON.stringify(newProviders))
      return
    }
    
    if (tenantId && navigator.onLine) {
      const payload = newProviders.map(p => ({ id: p.id, tenant_id: tenantId, name: p.name }))
      
      try {
        await supabase.from('providers').upsert(payload, { onConflict: 'id' })
        
        // 👈 BORRADO SELECTIVO DE PROVEEDORES
        const { data: cloudProviders } = await supabase.from('providers').select('id').eq('tenant_id', tenantId)
        if (cloudProviders) {
          const currentIds = newProviders.map(p => p.id)
          const idsToDelete = cloudProviders.map(c => c.id).filter(id => !currentIds.includes(id))
          if (idsToDelete.length > 0) {
            await supabase.from('providers').delete().in('id', idsToDelete)
          }
        }
      } catch (err) {
        console.error('Error guardando proveedores:', err)
      }
    }
  }

  return { providers, updateProviders }
}