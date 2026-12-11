import App from './App.tsx'
import { progressKeyFor, useAuth } from './auth'
import { ProgressProvider } from './hooks/useProgress.tsx'

/** Progres dipisah per pengguna: `psas_progress_<id>` atau `psas_progress_guest`. */
export function UserScopedApp() {
  const { user } = useAuth()
  if (!user) return null
  const key = progressKeyFor(user.id, user.provider)
  return (
    <ProgressProvider key={key} storageKey={key} cloudAccountId={user.provider === 'guest' ? null : user.id}>
      <App />
    </ProgressProvider>
  )
}

