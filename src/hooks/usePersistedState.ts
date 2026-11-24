import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'

const STORAGE_PREFIX = 'pos-restaurante:'

export function usePersistedState<T>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const storageKey = STORAGE_PREFIX + key

  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw === null) return initial
      return JSON.parse(raw) as T
    } catch {
      return initial
    }
  })

  const isFirstRender = useRef(true)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // ignorar
    }
  }, [storageKey, state])

  return [state, setState]
}

export function clearPersistedState(): void {
  try {
    const keys = Object.keys(window.localStorage)
    keys
      .filter(k => k.startsWith(STORAGE_PREFIX))
      .forEach(k => window.localStorage.removeItem(k))
  } catch {
    // ignorar
  }
}