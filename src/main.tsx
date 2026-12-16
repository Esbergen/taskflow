import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { env } from '@/shared/config'
import '@/app/styles/global.css'

/** Starts the Mock Service Worker (mock REST API) before the first request is sent. */
async function enableMocking() {
  if (!env.useMocks) return
  const { worker } = await import('./mocks/browser')
  // Requests without a handler (Vite assets, fonts) go to the network untouched.
  await worker.start({ onUnhandledFrame: 'bypass' })
}

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root was not found')

void enableMocking().then(() => {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
