import { PageHeader } from '@/shared/ui'
import { SettingsForm } from '../components/SettingsForm'
import { useSettings } from '../model/useSettings'

export function SettingsPage() {
  const { theme, setTheme, simulateApiErrors, setSimulateApiErrors } = useSettings()

  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are stored in this browser" />
      <SettingsForm
        theme={theme}
        onThemeChange={setTheme}
        simulateApiErrors={simulateApiErrors}
        onSimulateApiErrorsChange={setSimulateApiErrors}
      />
    </>
  )
}
