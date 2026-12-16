import { useEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

/** useState that is persisted to localStorage as JSON. */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initialValue : (JSON.parse(raw) as T)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be full or disabled (private mode) - the app keeps working in memory.
    }
  }, [key, value])

  return [value, setValue] as const
}
