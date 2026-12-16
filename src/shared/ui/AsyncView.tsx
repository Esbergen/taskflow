import type { ReactNode } from 'react'
import type { RequestStatus } from '@/shared/model'
import { EmptyState, ErrorState, Spinner } from './Feedback'

interface AsyncViewProps {
  status: RequestStatus
  error: string | null
  /** Already loaded data is kept on screen while a background refresh is running. */
  hasData?: boolean
  isEmpty?: boolean
  emptyMessage?: string
  loadingLabel?: string
  onRetry?: () => void
  children: ReactNode
}

/**
 * One reusable way to render the loading / error / empty / success states of a request,
 * so every feature shows asynchronous state consistently.
 */
export function AsyncView({
  status,
  error,
  hasData = false,
  isEmpty = false,
  emptyMessage = 'Nothing here yet',
  loadingLabel,
  onRetry,
  children,
}: AsyncViewProps) {
  if (status === 'failed' && !hasData) {
    return <ErrorState message={error ?? 'Request failed'} onRetry={onRetry} />
  }
  if ((status === 'idle' || status === 'loading') && !hasData) {
    return <Spinner label={loadingLabel} />
  }
  return (
    <>
      {status === 'failed' && error && (
        <p className="banner banner--error" role="alert">
          {error}
        </p>
      )}
      {isEmpty ? <EmptyState message={emptyMessage} /> : children}
    </>
  )
}
