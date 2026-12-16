import type { HttpClient } from '@/shared/api'
import type { DashboardStats } from '../model/types'

/** Aggregated analytics are computed by the backend; the client only renders them. */
export interface DashboardApi {
  getStats(signal?: AbortSignal): Promise<DashboardStats>
}

export function createDashboardApi(http: HttpClient): DashboardApi {
  return {
    getStats: (signal) => http.get<DashboardStats>('/dashboard/stats', { signal }),
  }
}
