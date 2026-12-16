import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth'
import { NotificationBellContainer } from '@/features/notifications'
import { useSettings } from '@/features/settings'
import { initials } from '@/shared/lib'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/projects', label: 'Projects', icon: '📁' },
  { to: '/notifications', label: 'Notifications', icon: '🔔' },
  { to: '/profile', label: 'Profile', icon: '👤' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

/** Application shell: composes widgets of several features (app layer may know all features). */
export function AppLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useSettings()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    void navigate('/login', { replace: true })
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <Link to="/dashboard" className="sidebar__brand">
          TaskFlow
        </Link>
        <nav className="sidebar__nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="topbar__hint muted small">Project management &amp; analytics</span>
          <div className="topbar__actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <NotificationBellContainer />
            {user && (
              <Link to="/profile" className="user-chip">
                <span className="avatar">{initials(user.name)}</span>
                <span className="user-chip__name">{user.name}</span>
              </Link>
            )}
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
