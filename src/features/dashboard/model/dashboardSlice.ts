import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import type { FetchOptions, RequestStatus } from '@/shared/model'
import type { DashboardApi } from '../api/dashboardApi'
import type { DashboardStats } from './types'

export interface DashboardState {
  stats: DashboardStats | null
  status: RequestStatus
  error: string | null
  requestId: string | null
  /** set when other features change data that the analytics depend on */
  stale: boolean
}

export interface DashboardRootState {
  dashboard: DashboardState
}

interface DashboardThunkConfig {
  state: DashboardRootState
  extra: { dashboardApi: DashboardApi }
  rejectValue: string
}

const initialState: DashboardState = {
  stats: null,
  status: 'idle',
  error: null,
  requestId: null,
  stale: false,
}

export const fetchDashboardStats = createAsyncThunk<
  DashboardStats,
  FetchOptions | undefined,
  DashboardThunkConfig
>(
  'dashboard/fetchStats',
  async (_, { extra, signal, rejectWithValue }) => {
    try {
      return await extra.dashboardApi.getStats(signal)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  {
    condition: (options, { getState }) => {
      const { status, stale } = getState().dashboard
      return Boolean(options?.force) || stale || status !== 'succeeded'
    },
  },
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    /** Cache invalidation: the next visit of the dashboard refetches the stats. */
    dashboardInvalidated: (state) => {
      state.stale = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.status = 'succeeded'
        state.stats = action.payload
        state.stale = false
        state.requestId = null
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.requestId = null
        if (action.meta.aborted) {
          state.status = 'idle'
          return
        }
        state.status = 'failed'
        state.error = action.payload ?? action.error.message ?? 'Failed to load analytics'
      })
  },
})

export const { dashboardInvalidated } = dashboardSlice.actions
export const dashboardReducer = dashboardSlice.reducer
export const selectDashboard = (state: DashboardRootState) => state.dashboard
