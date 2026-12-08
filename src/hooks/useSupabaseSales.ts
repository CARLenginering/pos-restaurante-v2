import { useState, useEffect } from 'react'
import type { Sale, Expense } from '@/types'
import { supabase } from '@/lib'

export function useSupabaseSales(tenantId: string, isPro: boolean) {
  const [sales, setSales] = useState<Sale[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      if (!isPro) {
        const localSales = localStorage.getItem('pos-restaurante:sales')
        const localExpenses = localStorage.getItem('pos-restaurante:expenses')
        if (localSales) setSales(JSON.parse(localSales))
        if (localExpenses) setExpenses(JSON.parse(localExpenses))
        return
      }

      if (!tenantId) return
      
      const { data: salesData, error: salesError } = await supabase
        .from('sales').select('*').eq('tenant_id', tenantId).order('created_at', { ascending: true })

      const { data: expData, error: expError } = await supabase
        .from('expenses').select('*').eq('tenant_id', tenantId).order('created_at', { ascending: true })

      if (salesError) console.error('Error cargando ventas:', salesError)
      if (expError) console.error('Error cargando egresos:', expError)

      if (isMounted) {
        if (salesData) {
          setSales(salesData.map(s => ({
            id: s.id,
            tableLabel: s.table_label,
            subtotal: Number(s.subtotal),
            taxAmount: Number(s.tax_amount),
            tipAmount: Number(s.tip_amount),
            total: Number(s.total),
            method: s.method,
            timestamp: new Date(s.created_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }),
            lines: s.lines || [],
          })))
        }
        if (expData) {
          setExpenses(expData.map(e => ({
            id: e.id,
            type: e.type,
            name: e.name,
            provider: e.provider,
            amount: Number(e.amount),
            method: e.method,
            timestamp: new Date(e.created_at).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }),
          })))
        }
      }
    }

    loadData()
    return () => { isMounted = false }
  }, [tenantId, isPro])

  const addSale = async (sale: Sale) => {
    const newSales = [...sales, sale]
    setSales(newSales)
    localStorage.setItem('pos-restaurante:sales', JSON.stringify(newSales))
    
    if (isPro && navigator.onLine) {
      try {
        const { error } = await supabase.from('sales').insert({
          id: sale.id,
          tenant_id: tenantId,
          table_label: sale.tableLabel,
          subtotal: sale.subtotal,
          tax_amount: sale.taxAmount,
          tip_amount: sale.tipAmount,
          total: sale.total,
          method: sale.method,
          lines: sale.lines || [],
        })
        if (error) throw error
      } catch (err) {
        console.warn('Error al subir venta, se guardó local:', err)
      }
    }
  }

  const addExpense = async (expense: Expense) => {
    const newExpenses = [...expenses, expense]
    setExpenses(newExpenses)
    localStorage.setItem('pos-restaurante:expenses', JSON.stringify(newExpenses))
    
    if (isPro && navigator.onLine) {
      try {
        const { error } = await supabase.from('expenses').insert({
          id: expense.id,
          tenant_id: tenantId,
          type: expense.type,
          name: expense.name,
          provider: expense.provider,
          amount: expense.amount,
          method: expense.method,
        })
        if (error) throw error
      } catch (err) {
        console.warn('Error al subir egreso, se guardó local:', err)
      }
    }
  }

  const clearSales = async () => {
    setSales([])
    localStorage.setItem('pos-restaurante:sales', '[]')
    if (isPro && navigator.onLine) {
      await supabase.from('sales').delete().eq('tenant_id', tenantId)
    }
  }

  const clearExpenses = async () => {
    setExpenses([])
    localStorage.setItem('pos-restaurante:expenses', '[]')
    if (isPro && navigator.onLine) {
      await supabase.from('expenses').delete().eq('tenant_id', tenantId)
    }
  }

  return { sales, expenses, addSale, addExpense, clearSales, clearExpenses }
}