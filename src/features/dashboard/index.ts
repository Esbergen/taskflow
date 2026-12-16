// Public API of the dashboard (analytics + data visualization) feature.
export { createDashboardApi } from './api/dashboardApi'
export type { DashboardApi } from './api/dashboardApi'
export { dashboardInvalidated, dashboardReducer } from './model/dashboardSlice'
export type { DashboardRootState, DashboardState } from './model/dashboardSlice'
export type { DashboardStats } from './model/types'
export { DashboardPage } from './pages/DashboardPage'
