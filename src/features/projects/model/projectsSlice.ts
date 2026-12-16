import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import type { FetchOptions, RequestStatus } from '@/shared/model'
import type { ProjectsApi } from '../api/projectsApi'
import { changeTaskStatus, createTask } from './tasksSlice'
import type { Project } from './types'

export interface ProjectsState {
  items: Project[]
  status: RequestStatus
  error: string | null
  requestId: string | null
}

export interface ProjectsRootState {
  projects: ProjectsState
}

interface ProjectsThunkConfig {
  state: ProjectsRootState
  extra: { projectsApi: ProjectsApi }
  rejectValue: string
}

const initialState: ProjectsState = { items: [], status: 'idle', error: null, requestId: null }

export const fetchProjects = createAsyncThunk<Project[], FetchOptions | undefined, ProjectsThunkConfig>(
  'projects/fetchAll',
  async (_, { extra, signal, rejectWithValue }) => {
    try {
      return await extra.projectsApi.getProjects(signal)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  // Cache: do not refetch what is already loaded unless forced.
  {
    condition: (options, { getState }) =>
      Boolean(options?.force) || getState().projects.status !== 'succeeded',
  },
)

function recalculateProgress(project: Project) {
  project.progress =
    project.taskCount === 0 ? 0 : Math.round((project.completedCount / project.taskCount) * 100)
}

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.requestId = action.meta.requestId
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return // stale response
        state.status = 'succeeded'
        state.items = action.payload
        state.requestId = null
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.requestId = null
        if (action.meta.aborted) {
          state.status = 'idle' // cancelled (component unmounted) - will be refetched next time
          return
        }
        state.status = 'failed'
        state.error = action.payload ?? action.error.message ?? 'Failed to load projects'
      })
      // Keep project counters in sync with task changes - pure, predictable updates.
      .addCase(changeTaskStatus.fulfilled, (state, action) => {
        const previous = action.meta.arg.task
        const project = state.items.find((p) => p.id === previous.projectId)
        const wasDone = previous.status === 'done'
        const isDone = action.payload.status === 'done'
        if (!project || wasDone === isDone) return
        project.completedCount += isDone ? 1 : -1
        recalculateProgress(project)
      })
      .addCase(createTask.fulfilled, (state, action) => {
        const project = state.items.find((p) => p.id === action.payload.projectId)
        if (!project) return
        project.taskCount += 1
        recalculateProgress(project)
      })
  },
})

export const projectsReducer = projectsSlice.reducer

export const selectProjectsState = (state: ProjectsRootState) => state.projects
