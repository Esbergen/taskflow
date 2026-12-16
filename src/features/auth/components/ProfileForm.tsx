import { useState } from 'react'
import type { FormEvent } from 'react'
import { initials } from '@/shared/lib'
import type { ProfileUpdate, User } from '../model/types'

interface ProfileFormProps {
  user: User
  onSave: (update: ProfileUpdate) => void
  isSaving: boolean
  isSaved: boolean
  error: string | null
}

export function ProfileForm({ user, onSave, isSaving, isSaved, error }: ProfileFormProps) {
  const [name, setName] = useState(user.name)
  const [position, setPosition] = useState(user.position)
  const [validationError, setValidationError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (name.trim().length < 2) return setValidationError('Name must be at least 2 characters')
    setValidationError(null)
    onSave({ name: name.trim(), position: position.trim() })
  }

  const message = validationError ?? error

  return (
    <form className="card profile" onSubmit={handleSubmit} noValidate>
      <div className="profile__header">
        <div className="avatar avatar--lg" aria-hidden="true">
          {initials(user.name)}
        </div>
        <div>
          <div className="profile__name">{user.name}</div>
          <div className="muted">{user.email}</div>
        </div>
      </div>

      <label className="field">
        <span className="field__label">Full name</span>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span className="field__label">Position</span>
        <input className="input" value={position} onChange={(e) => setPosition(e.target.value)} />
      </label>

      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      {isSaved && !message && <p className="form-success">Profile saved</p>}

      <button type="submit" className="btn btn--primary" disabled={isSaving}>
        {isSaving ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  )
}
