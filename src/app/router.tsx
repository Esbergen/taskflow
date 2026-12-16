import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage, ProfilePage, RequireAuth } from '@/features/auth'
import { DashboardPage } from '@/features/dashboard'
import { NotificationsPage } from '@/features/notifications'
import { ProjectDetailsPage, ProjectsPage } from '@/features/projects'
import { SettingsPage } from '@/features/settings'
import { AppLayout } from './layout/AppLayout'
import { NotFoundPage } from './NotFoundPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/:projectId', element: <ProjectDetailsPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
