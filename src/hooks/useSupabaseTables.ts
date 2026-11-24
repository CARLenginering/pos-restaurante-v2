import { useState, useEffect, useRef } from 'react'
import type { Table } from '@/types'
import { supabase } from '@/lib'
import { makeTables } from '@/constants'

export function useSupabaseTables(tenantId: string, initialCount: number, isPro: boolean) {
  const [tables, setTables] = useState<Table[]>([])
  const isInitialLoad = useRef(true)

  // 1. Cargar mesas
  useEffect(() => {
    let isMounted = true

    async function loadTables() {
      if (!isPro) {
        // 👈 MODO FREE: Cargar de LocalStorage
        const local = localStorage.getItem('pos-restaurante:tables')
        if (local) {
          setTables(JSON.parse(local))
        } else {
          const newTables = makeTables(initialCount)
          setTables(newTables)
          localStorage.setItem('pos-restaurante:tables', JSON.stringify(newTables))
        }
        return
      }

      // 👈 MODO PRO: Cargar de Supabase
      if (!tenantId) return
      const { data, error } = await supabase
        .from('tables')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('number', { ascending: true })

      if (error) {
        console.error('Error cargando mesas:', error)
        return
      }

      if (isMounted) {
        if (data && data.length > 0) {
          setTables(data.map(t => ({
            id: t.number,
            name: t.name || '',
            status: t.status,
            order: t.order_data || [],
          })))
        } else {
          const newTables = makeTables(initialCount)
          setTables(newTables)
          const payload = newTables.map(t => ({
            tenant_id: tenantId,
            number: t.id,
            name: t.name,
            status: t.status,
            order_data: t.order,
          }))
          await supabase.from('tables').insert(payload)
        }
      }
    }

    loadTables()
    return () => { isMounted = false }
  }, [tenantId, initialCount, isPro])

  // 2. Guardar
  const saveTables = async (newTables: Table[]) => {
    if (!isPro) {
      // 👈 MODO FREE: Guardar en LocalStorage
      localStorage.setItem('pos-restaurante:tables', JSON.stringify(newTables))
      return
    }

    // 👈 MODO PRO: Guardar en Supabase
    if (!tenantId) return
    const payload = newTables.map(t => ({
      tenant_id: tenantId,
      number: t.id,
      name: t.name,
      status: t.status,
      order_data: t.order,
    }))
    await supabase.from('tables').upsert(payload, { onConflict: 'tenant_id, number' })
  }

  // 3. Envolver
  const updateTables = (newTables: Table[] | ((prev: Table[]) => Table[])) => {
    setTables(prev => {
      const next = typeof newTables === 'function' ? newTables(prev) : newTables
      if (!isInitialLoad.current) {
        saveTables(next)
      }
      return next
    })
  }

  useEffect(() => {
    const timer = setTimeout(() => { isInitialLoad.current = false }, 1000)
    return () => clearTimeout(timer)
  }, [])

  return { tables, updateTables }
}