/** Runtime configuration read from Vite environment variables (.env files). */
export const env = {
  /** Base URL of the REST API. Point it to a real backend (e.g. Spring Boot) via VITE_API_URL. */
  apiUrl: import.meta.env.VITE_API_URL ?? '/api',
  /** Mock Service Worker intercepts API calls unless VITE_USE_MOCKS=false. */
  useMocks: import.meta.env.VITE_USE_MOCKS !== 'false',
} as const

/** Single place for every localStorage key used by the application. */
export const STORAGE_KEYS = {
  token: 'taskflow.token',
  theme: 'taskflow.theme',
  simulateApiErrors: 'taskflow.simulateApiErrors',
} as const
