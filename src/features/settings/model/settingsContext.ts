import { createContext } from 'react'

export type Theme = 'light' | 'dark'

export interface SettingsContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  /** Developer option: the mock API answers with HTTP 500 to demonstrate error states. */
  simulateApiErrors: boolean
  setSimulateApiErrors: (value: boolean) => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)
