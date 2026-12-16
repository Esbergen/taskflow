import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Credentials } from '../model/types'

interface LoginFormProps {
  onSubmit: (credentials: Credentials) => void
  isSubmitting: boolean
  error: string | null
}

/** Presentational: renders the form and validates input, knows nothing about Redux or HTTP. */
export function LoginForm({ onSubmit, isSubmitting, error }: LoginFormProps) {
  const [email, setEmail] = useState('demo@taskflow.dev')
  const [password, setPassword] = useState('demo123')
  const [validationError, setValidationError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setValidationError('Enter a valid email')
    if (password.length < 6) return setValidationError('Password must be at least 6 characters')
    setValidationError(null)
    onSubmit({ email: email.trim(), password })
  }

  const message = validationError ?? error

  return (
    <form className="card auth-card" onSubmit={handleSubmit} noValidate>
      <div className="auth-card__brand">TaskFlow</div>
      <h1 className="auth-card__title">Sign in</h1>
      <p className="muted">Demo account: demo@taskflow.dev / demo123</p>

      <label className="field">
        <span className="field__label">Email</span>
        <input
          className="input"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="field">
        <span className="field__label">Password</span>
        <input
          className="input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}

      <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
