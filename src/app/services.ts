import { createAuthApi } from '@/features/auth'
import { createDashboardApi } from '@/features/dashboard'
import { createNotificationsApi } from '@/features/notifications'
import { createProjectsApi } from '@/features/projects'
import { createHttpClient, localTokenStorage } from '@/shared/api'
import { env } from '@/shared/config'

/**
 * Composition root (dependency injection). Concrete implementations are created ONCE here
 * and injected into every thunk via `extraArgument`. Features only know the interfaces.
 */
const http = createHttpClient({
  baseUrl: env.apiUrl,
  getToken: () => localTokenStorage.get(),
})

export const services = {
  tokenStorage: localTokenStorage,
  authApi: createAuthApi(http),
  projectsApi: createProjectsApi(http),
  dashboardApi: createDashboardApi(http),
  notificationsApi: createNotificationsApi(http),
}

export type AppServices = typeof services
