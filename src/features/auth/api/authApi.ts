import type { HttpClient } from '@/shared/api'
import type { AuthResponse, Credentials, ProfileUpdate, User } from '../model/types'

/** Data-access layer of the auth feature: only knows REST endpoints, no UI, no state. */
export interface AuthApi {
  login(credentials: Credentials): Promise<AuthResponse>
  me(signal?: AbortSignal): Promise<User>
  updateProfile(update: ProfileUpdate): Promise<User>
}

export function createAuthApi(http: HttpClient): AuthApi {
  return {
    login: (credentials) => http.post<AuthResponse>('/auth/login', credentials),
    me: (signal) => http.get<User>('/auth/me', { signal }),
    updateProfile: (update) => http.patch<User>('/users/me', update),
  }
}
