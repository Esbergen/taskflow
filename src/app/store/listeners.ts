import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { dashboardInvalidated } from '@/features/dashboard'
import { fetchNotifications } from '@/features/notifications'
import { changeTaskStatus, createTask } from '@/features/projects'
import type { AppDispatch } from '@/shared/model'

/**
 * Cross-feature communication (mediator). Features never import each other:
 * the app layer listens to one feature's events and triggers reactions in others.
 */
export const listenerMiddleware = createListenerMiddleware()
const startAppListening = listenerMiddleware.startListening.withTypes<unknown, AppDispatch>()

// A task was created or changed in "projects" ->
//   "dashboard" analytics become stale, "notifications" re-sync (the bell badge updates).
startAppListening({
  matcher: isAnyOf(changeTaskStatus.fulfilled, createTask.fulfilled),
  effect: (_action, api) => {
    api.dispatch(dashboardInvalidated())
    void api.dispatch(fetchNotifications({ force: true }))
  },
})
