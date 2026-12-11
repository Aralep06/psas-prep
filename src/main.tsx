import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AuthProvider, ProtectedRoute } from './auth'
import { UserScopedApp } from './UserScopedApp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ProtectedRoute>
        <UserScopedApp />
      </ProtectedRoute>
    </AuthProvider>
  </StrictMode>,
)
