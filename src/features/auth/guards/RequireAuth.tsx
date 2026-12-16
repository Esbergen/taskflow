import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Spinner } from '@/shared/ui'
import { useAuth } from '../hooks/useAuth'

/** Route guard: restores the session after reload and redirects anonymous users to /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, sessionStatus, restoreSession } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (sessionStatus === 'idle') void restoreSession()
  }, [sessionStatus, restoreSession])

  if (sessionStatus !== 'succeeded') {
    return (
      <div className="fullscreen-center">
        <Spinner label="Restoring session…" />
      </div>
    )
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <>{children}</>
}
