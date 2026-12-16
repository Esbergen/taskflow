import { STORAGE_KEYS } from '@/shared/config'

/** Abstraction over where the auth token lives (injected into thunks - easy to fake in tests). */
export interface TokenStorage {
  get(): string | null
  set(token: string): void
  clear(): void
}

export const localTokenStorage: TokenStorage = {
  get: () => localStorage.getItem(STORAGE_KEYS.token),
  set: (token) => localStorage.setItem(STORAGE_KEYS.token, token),
  clear: () => localStorage.removeItem(STORAGE_KEYS.token),
}
