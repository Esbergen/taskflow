import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useDebounce } from '@/shared/hooks'
import { AsyncView, EmptyState, PageHeader } from '@/shared/ui'
import { NewTaskForm } from '../components/NewTaskForm'
import { TaskBoard } from '../components/TaskBoard'
import { useProjectTasks } from '../hooks/useProjectTasks'
import { useProjects } from '../hooks/useProjects'

/** Container for one project: task board + create task form. */
export function ProjectDetailsPage() {
  const { projectId = '' } = useParams()
  const { projects, status: projectsStatus } = useProjects()
  const project = projects.find((p) => p.id === projectId)
  const {
    tasks,
    status,
    error,
    updatingIds,
    mutationError,
    createStatus,
    createError,
    reload,
    changeStatus,
    addTask,
  } = useProjectTasks(projectId)

  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  const visibleTasks = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()
    return q ? tasks.filter((t) => t.title.toLowerCase().includes(q)) : tasks
  }, [tasks, debouncedQuery])

  if (projectsStatus === 'succeeded' && !project) {
    return <EmptyState message="Project not found" />
  }

  return (
    <>
      <PageHeader
        title={project?.name ?? 'Project'}
        subtitle={project ? `${project.description} · ${project.progress}% done` : undefined}
        actions={
          <Link to="/projects" className="btn btn--ghost">
            ← All projects
          </Link>
        }
      />

      <section className="card section">
        <NewTaskForm
          onSubmit={(input) => void addTask(input)}
          isSubmitting={createStatus === 'loading'}
          error={createError}
        />
      </section>

      <div className="toolbar">
        <input
          className="input"
          type="search"
          placeholder="Filter tasks…"
          aria-label="Filter tasks"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {mutationError && (
          <p className="form-error" role="alert">
            {mutationError} - the change was rolled back.
          </p>
        )}
      </div>

      <AsyncView
        status={status}
        error={error}
        onRetry={() => void reload()}
        hasData={tasks.length > 0}
        loadingLabel="Loading tasks…"
      >
        <TaskBoard
          tasks={visibleTasks}
          updatingIds={updatingIds}
          onStatusChange={(task, newStatus) => void changeStatus(task, newStatus)}
        />
      </AsyncView>
    </>
  )
}
