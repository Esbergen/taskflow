import { useState } from 'react'
import type { FormEvent } from 'react'
import { TASK_PRIORITIES } from '../model/types'
import type { NewTaskInput, TaskPriority } from '../model/types'

interface NewTaskFormProps {
  onSubmit: (input: NewTaskInput) => void
  isSubmitting: boolean
  error: string | null
}

export function NewTaskForm({ onSubmit, isSubmitting, error }: NewTaskFormProps) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [assignee, setAssignee] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (title.trim().length < 3) return setValidationError('Title must be at least 3 characters')
    setValidationError(null)
    onSubmit({ title: title.trim(), priority, assignee: assignee.trim() || 'Unassigned' })
    setTitle('')
  }

  const message = validationError ?? error

  return (
    <form className="inline-form" onSubmit={handleSubmit} noValidate>
      <input
        className="input inline-form__grow"
        placeholder="New task title"
        aria-label="New task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        className="input"
        placeholder="Assignee"
        aria-label="Assignee"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
      />
      <select
        className="select"
        aria-label="Priority"
        value={priority}
        onChange={(e) => setPriority(e.target.value as TaskPriority)}
      >
        {TASK_PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
        {isSubmitting ? 'Adding…' : 'Add task'}
      </button>
      {message && (
        <p className="form-error inline-form__error" role="alert">
          {message}
        </p>
      )}
    </form>
  )
}
