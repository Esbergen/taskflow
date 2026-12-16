import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit'
import type { EntityState } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import type { RequestStatus } from '@/shared/model'
import type { ProjectsApi } from '../api/projectsApi'
import type { NewTaskInput, Task, TaskStatus } from './types'

interface ProjectTasksMeta {
  status: RequestStatus
  error: string | null
  /** id of the latest request: older (stale) responses are ignored -> no race conditions */
  requestId: string | null
}

export interface TasksState extends EntityState<Task, string> {
  byProject: Record<string, ProjectTasksMeta>
  /** tasks with a status change in flight (UI disables them, thunk refuses parallel updates) */
  updatingIds: Record<string, boolean>
  mutationError: string | null
  createStatus: RequestStatus
  createError: string | null
}

export interface TasksRootState {
  tasks: TasksState
}

interface TasksThunkConfig {
  state: TasksRootState
  extra: { projectsApi: ProjectsApi }
  rejectValue: string
}

/** Normalized storage: tasks are kept once, by id, and selected per project. */
const tasksAdapter = createEntityAdapter<Task>()

const IDLE_META: ProjectTasksMeta = { status: 'idle', error: null, requestId: null }

export const initialTasksState: TasksState = tasksAdapter.getInitialState({
  byProject: {},
  updatingIds: {},
  mutationError: null,
  createStatus: 'idle',
  createError: null,
})

export const fetchTasksByProject = createAsyncThunk<
  Task[],
  { projectId: string; force?: boolean },
  TasksThunkConfig
>(
  'tasks/fetchByProject',
  async ({ projectId }, { extra, signal, rejectWithValue }) => {
    try {
      return await extra.projectsApi.getTasks(projectId, signal)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  {
    condition: ({ projectId, force }, { getState }) =>
      Boolean(force) || getState().tasks.byProject[projectId]?.status !== 'succeeded',
  },
)

export const createTask = createAsyncThunk<
  Task,
  { projectId: string; input: NewTaskInput },
  TasksThunkConfig
>('tasks/create', async ({ projectId, input }, { extra, rejectWithValue }) => {
  try {
    return await extra.projectsApi.createTask(projectId, input)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

/** Optimistic update: the UI changes immediately and is rolled back if the server fails. */
export const changeTaskStatus = createAsyncThunk<
  Task,
  { task: Task; status: TaskStatus },
  TasksThunkConfig
>(
  'tasks/changeStatus',
  async ({ task, status }, { extra, rejectWithValue }) => {
    try {
      return await extra.projectsApi.updateTaskStatus(task.id, status)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  { condition: ({ task }, { getState }) => !getState().tasks.updatingIds[task.id] },
)

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: initialTasksState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasksByProject.pending, (state, action) => {
        state.byProject[action.meta.arg.projectId] = {
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
        }
      })
      .addCase(fetchTasksByProject.fulfilled, (state, action) => {
        const { projectId } = action.meta.arg
        if (state.byProject[projectId]?.requestId !== action.meta.requestId) return // stale response
        const oldIds = Object.values(state.entities)
          .filter((task) => task.projectId === projectId)
          .map((task) => task.id)
        tasksAdapter.removeMany(state, oldIds)
        tasksAdapter.upsertMany(state, action.payload)
        state.byProject[projectId] = { status: 'succeeded', error: null, requestId: null }
      })
      .addCase(fetchTasksByProject.rejected, (state, action) => {
        const { projectId } = action.meta.arg
        if (state.byProject[projectId]?.requestId !== action.meta.requestId) return
        state.byProject[projectId] = action.meta.aborted
          ? IDLE_META
          : {
              status: 'failed',
              error: action.payload ?? action.error.message ?? 'Failed to load tasks',
              requestId: null,
            }
      })
      .addCase(createTask.pending, (state) => {
        state.createStatus = 'loading'
        state.createError = null
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.createStatus = 'succeeded'
        tasksAdapter.addOne(state, action.payload)
      })
      .addCase(createTask.rejected, (state, action) => {
        state.createStatus = 'failed'
        state.createError = action.payload ?? 'Failed to create the task'
      })
      .addCase(changeTaskStatus.pending, (state, action) => {
        const { task, status } = action.meta.arg
        state.updatingIds[task.id] = true
        state.mutationError = null
        tasksAdapter.updateOne(state, { id: task.id, changes: { status } }) // optimistic
      })
      .addCase(changeTaskStatus.fulfilled, (state, action) => {
        delete state.updatingIds[action.payload.id]
        tasksAdapter.upsertOne(state, action.payload) // server is the source of truth
      })
      .addCase(changeTaskStatus.rejected, (state, action) => {
        const { task } = action.meta.arg
        delete state.updatingIds[task.id]
        tasksAdapter.updateOne(state, { id: task.id, changes: { status: task.status } }) // rollback
        state.mutationError = action.payload ?? 'Failed to update the task'
      })
  },
})

export const tasksReducer = tasksSlice.reducer

const adapterSelectors = tasksAdapter.getSelectors<TasksRootState>((state) => state.tasks)

/** Memoized: returns the same array reference until tasks of this project change. */
export const selectTasksForProject = createSelector(
  [adapterSelectors.selectAll, (_state: TasksRootState, projectId: string) => projectId],
  (tasks, projectId) => tasks.filter((task) => task.projectId === projectId),
)

export const selectProjectTasksMeta = (state: TasksRootState, projectId: string) =>
  state.tasks.byProject[projectId] ?? IDLE_META
