import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router/dom'
import { SettingsProvider } from '@/features/settings'
import { router } from './router'
import { store } from './store/store'

/**
 * Provider boundaries:
 *  - Redux store (global domain + server state) wraps everything;
 *  - SettingsProvider (Context API) holds UI preferences such as the theme;
 *  - RouterProvider renders the feature pages.
 */
export function App() {
  return (
    <Provider store={store}>
      <SettingsProvider>
        <RouterProvider router={router} />
      </SettingsProvider>
    </Provider>
  )
}
