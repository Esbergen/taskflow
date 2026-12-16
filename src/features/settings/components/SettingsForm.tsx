import type { Theme } from '../model/settingsContext'

interface SettingsFormProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  simulateApiErrors: boolean
  onSimulateApiErrorsChange: (value: boolean) => void
}

export function SettingsForm({
  theme,
  onThemeChange,
  simulateApiErrors,
  onSimulateApiErrorsChange,
}: SettingsFormProps) {
  return (
    <div className="card settings">
      <fieldset className="settings__group">
        <legend className="settings__legend">Appearance</legend>
        {(['light', 'dark'] as const).map((option) => (
          <label key={option} className="radio">
            <input
              type="radio"
              name="theme"
              value={option}
              checked={theme === option}
              onChange={() => onThemeChange(option)}
            />
            {option === 'light' ? 'Light theme' : 'Dark theme'}
          </label>
        ))}
      </fieldset>

      <fieldset className="settings__group">
        <legend className="settings__legend">Developer options</legend>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={simulateApiErrors}
            onChange={(e) => onSimulateApiErrorsChange(e.target.checked)}
          />
          Simulate API errors (mock server returns HTTP 500)
        </label>
        <p className="small muted">
          Use it to demonstrate error states and optimistic-update rollback. Login keeps working.
        </p>
      </fieldset>
    </div>
  )
}
