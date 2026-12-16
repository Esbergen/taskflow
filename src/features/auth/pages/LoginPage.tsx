import { Navigate, useLocation } from 'react-router'
import { LoginForm } from '../components/LoginForm'
import { useAuth } from '../hooks/useAuth'

/** Container: connects the presentational LoginForm to the auth state. */
export function LoginPage() {
  const { isAuthenticated, loginStatus, loginError, login } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  if (isAuthenticated) return <Navigate to={from} replace />

  return (
    <div className="auth-screen">
      <LoginForm
        onSubmit={(credentials) => void login(credentials)}
        isSubmitting={loginStatus === 'loading'}
        error={loginError}
      />
    </div>
  )
}
