import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="fullscreen-center">
      <div className="state">
        <strong>404 - Page not found</strong>
        <Link to="/dashboard" className="btn btn--primary">
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}
