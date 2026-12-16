import { describe, expect, it } from 'vitest'
import { changeTaskStatus, fetchTasksByProject, initialTasksState, tasksReducer } from './tasksSlice'
import type { Task } from './types'

const task: Task = {
  id: 't1',
  projectId: 'p1',
  title: 'Write report',
  status: 'todo',
  priority: 'high',
  assignee: 'Dana',
  dueDate: '2026-12-20T00:00:00.000Z',
  createdAt: '2026-12-01T00:00:00.000Z',
}

describe('tasksSlice', () => {
  it('ignores a stale response when a newer request was started (race condition)', () => {
    let state = tasksReducer(initialTasksState, fetchTasksByProject.pending('req-1', { projectId: 'p1' }))
    state = tasksReducer(state, fetchTasksByProject.pending('req-2', { projectId: 'p1' }))

    // the OLD request finishes last-but-one: it must not overwrite anything
    state = tasksReducer(state, fetchTasksByProject.fulfilled([task], 'req-1', { projectId: 'p1' }))
    expect(state.ids).toEqual([])
    expect(state.byProject.p1?.status).toBe('loading')

    state = tasksReducer(state, fetchTasksByProject.fulfilled([task], 'req-2', { projectId: 'p1' }))
    expect(state.ids).toEqual(['t1'])
    expect(state.byProject.p1?.status).toBe('succeeded')
  })

  it('applies a status change optimistically and rolls it back on failure', () => {
    let state = tasksReducer(initialTasksState, fetchTasksByProject.pending('req-1', { projectId: 'p1' }))
    state = tasksReducer(state, fetchTasksByProject.fulfilled([task], 'req-1', { projectId: 'p1' }))

    const arg = { task, status: 'done' as const }
    state = tasksReducer(state, changeTaskStatus.pending('req-2', arg))
    expect(state.entities.t1?.status).toBe('done') // optimistic
    expect(state.updatingIds.t1).toBe(true)

    state = tasksReducer(state, changeTaskStatus.rejected(null, 'req-2', arg, 'Server error'))
    expect(state.entities.t1?.status).toBe('todo') // rolled back
    expect(state.updatingIds.t1).toBeUndefined()
    expect(state.mutationError).toBe('Server error')
  })
})
