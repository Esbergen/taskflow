import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { authReducer, loggedOut } from '@/features/auth'
import type { AuthRootState } from '@/features/auth'
import { dashboardReducer } from '@/features/dashboard'
import type { DashboardRootState } from '@/features/dashboard'
import { notificationsReducer } from '@/features/notifications'
import type { NotificationsRootState } from '@/features/notifications'
import { projectsReducer, tasksReducer } from '@/features/projects'
import type { ProjectsRootState, TasksRootState } from '@/features/projects'
import { services } from '../services'
import { listenerMiddleware } from './listeners'

const appReducer = combineReducers({
  auth: authReducer,
  projects: projectsReducer,
  tasks: tasksReducer,
  dashboard: dashboardReducer,
  notifications: notificationsReducer,
})

/** On logout every feature slice is reset, so no data of the previous user survives. */
const rootReducer: typeof appReducer = (state, action) =>
  appReducer(loggedOut.match(action) ? undefined : state, action)

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Dependency injection: thunks receive the services as their third argument.
      thunk: { extraArgument: services },
    }).prepend(listenerMiddleware.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppStore = typeof store

/**
 * Compile-time contract check: the composed state must contain every slice that the
 * features expect. If a reducer is renamed or forgotten, TypeScript fails the build.
 */
type FeatureStates = AuthRootState &
  ProjectsRootState &
  TasksRootState &
  DashboardRootState &
  NotificationsRootState
export type StoreSatisfiesFeatures = RootState extends FeatureStates ? true : never
const storeContractCheck: StoreSatisfiesFeatures = true
void storeContractCheck
