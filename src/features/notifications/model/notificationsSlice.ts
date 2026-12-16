import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit'
import type { EntityState } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import type { FetchOptions, RequestStatus } from '@/shared/model'
import type { NotificationsApi } from '../api/notificationsApi'
import type { AppNotification } from './types'

export interface NotificationsState extends EntityState<AppNotification, string> {
  status: RequestStatus
  error: string | null
  requestId: string | null
}

export interface NotificationsRootState {
  notifications: NotificationsState
}

interface NotificationsThunkConfig {
  state: NotificationsRootState
  extra: { notificationsApi: NotificationsApi }
  rejectValue: string
}

const adapter = createEntityAdapter<AppNotification>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt), // newest first
})

const initialState: NotificationsState = adapter.getInitialState({
  status: 'idle',
  error: null,
  requestId: null,
})

export const fetchNotifications = createAsyncThunk<
  AppNotification[],
  FetchOptions | undefined,
  NotificationsThunkConfig
>(
  'notifications/fetchAll',
  async (_, { extra, signal, rejectWithValue }) => {
    try {
      return await extra.notificationsApi.getAll(signal)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  {
    condition: (options, { getState }) =>
      Boolean(options?.force) || getState().notifications.status !== 'succeeded',
  },
)

export const markNotificationRead = createAsyncThunk<AppNotification, string, NotificationsThunkConfig>(
  'notifications/markRead',
  async (id, { extra, rejectWithValue }) => {
    try {
      return await extra.notificationsApi.markRead(id)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

/** The ids are passed in so an optimistic update can be rolled back precisely. */
export const markAllNotificationsRead = createAsyncThunk<void, string[], NotificationsThunkConfig>(
  'notifications/markAllRead',
  async (_ids, { extra, rejectWithValue }) => {
    try {
      await extra.notificationsApi.markAllRead()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        adapter.setAll(state, action.payload)
        state.status = 'succeeded'
        state.requestId = null
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.requestId = null
        if (action.meta.aborted) {
          state.status = 'idle'
          return
        }
        state.status = 'failed'
        state.error = action.payload ?? action.error.message ?? 'Failed to load notifications'
      })
      // optimistic "mark as read" with rollback
      .addCase(markNotificationRead.pending, (state, action) => {
        adapter.updateOne(state, { id: action.meta.arg, changes: { read: true } })
      })
      .addCase(markNotificationRead.rejected, (state, action) => {
        adapter.updateOne(state, { id: action.meta.arg, changes: { read: false } })
        state.error = action.payload ?? 'Failed to update the notification'
      })
      .addCase(markAllNotificationsRead.pending, (state, action) => {
        adapter.updateMany(state, action.meta.arg.map((id) => ({ id, changes: { read: true } })))
      })
      .addCase(markAllNotificationsRead.rejected, (state, action) => {
        adapter.updateMany(state, action.meta.arg.map((id) => ({ id, changes: { read: false } })))
        state.error = action.payload ?? 'Failed to update notifications'
      })
  },
})

export const notificationsReducer = notificationsSlice.reducer

const adapterSelectors = adapter.getSelectors<NotificationsRootState>((state) => state.notifications)
export const selectAllNotifications = adapterSelectors.selectAll

export const selectUnreadIds = createSelector([selectAllNotifications], (items) =>
  items.filter((n) => !n.read).map((n) => n.id),
)

export const selectNotificationsMeta = (state: NotificationsRootState) => ({
  status: state.notifications.status,
  error: state.notifications.error,
})
