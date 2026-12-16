import { PageHeader } from '@/shared/ui'
import { ProfileForm } from '../components/ProfileForm'
import { useAuth } from '../hooks/useAuth'

/** Container for profile management. */
export function ProfilePage() {
  const { user, profileStatus, profileError, updateProfile } = useAuth()
  if (!user) return null

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your personal information" />
      <ProfileForm
        user={user}
        onSave={(update) => void updateProfile(update)}
        isSaving={profileStatus === 'loading'}
        isSaved={profileStatus === 'succeeded'}
        error={profileError}
      />
    </>
  )
}
