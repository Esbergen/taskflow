import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/model'
import {
  changeTaskStatus,
  createTask,
  fetchTasksByProject,
  selectProjectTasksMeta,
  selectTasksForProject,
} from '../model/tasksSlice'
import type { TasksRootState } from '../model/tasksSlice'
import type { NewTaskInput, Task, TaskStatus } from '../model/types'

/** Everything the task board needs: data, async state and commands. */
export function useProjectTasks(projectId: string) {
  const dispatch = useAppDispatch()
  const tasks = useSelector((state: TasksRootState) => selectTasksForProject(state, projectId))
  const meta = useSelector((state: TasksRootState) => selectProjectTasksMeta(state, projectId))
  const updatingIds = useSelector((state: TasksRootState) => state.tasks.updatingIds)
  const mutationError = useSelector((state: TasksRootState) => state.tasks.mutationError)
  const createStatus = useSelector((state: TasksRootState) => state.tasks.createStatus)
  const createError = useSelector((state: TasksRootState) => state.tasks.createError)

  // Switching projects aborts the previous request, so an old response never overwrites the new one.
  useEffect(() => {
    const request = dispatch(fetchTasksByProject({ projectId }))
    return () => request.abort()
  }, [dispatch, projectId])

  const reload = useCallback(
    () => dispatch(fetchTasksByProject({ projectId, force: true })),
    [dispatch, projectId],
  )
  const changeStatus = useCallback(
    (task: Task, status: TaskStatus) => dispatch(changeTaskStatus({ task, status })),
    [dispatch],
  )
  const addTask = useCallback(
    (input: NewTaskInput) => dispatch(createTask({ projectId, input })),
    [dispatch, projectId],
  )

  return {
    tasks,
    status: meta.status,
    error: meta.error,
    updatingIds,
    mutationError,
    createStatus,
    createError,
    reload,
    changeStatus,
    addTask,
  }
}
