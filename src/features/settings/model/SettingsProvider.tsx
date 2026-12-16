import { useCallback, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { STORAGE_KEYS } from '@/shared/config'
import { useLocalStorage } from '@/shared/hooks'
import { SettingsContext } from './settingsContext'
import type { SettingsContextValue, Theme } from './settingsContext'

/**
 * Context API for client-only UI preferences: they change rarely, are not shared with the
 * server and have no async lifecycle, so Redux would be unnecessary overhead here.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<Theme>(STORAGE_KEYS.theme, 'light')
  const [simulateApiErrors, setSimulateApiErrors] = useLocalStorage<boolean>(
    STORAGE_KEYS.simulateApiErrors,
    false,
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = useCallback(
    () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
    [setTheme],
  )

  // Memoized value: consumers re-render only when a setting really changes.
  const value = useMemo<SettingsContextValue>(
    () => ({ theme, setTheme, toggleTheme, simulateApiErrors, setSimulateApiErrors }),
    [theme, setTheme, toggleTheme, simulateApiErrors, setSimulateApiErrors],
  )

  // React 19: the context object itself is used as the provider.
  return <SettingsContext value={value}>{children}</SettingsContext>
}
