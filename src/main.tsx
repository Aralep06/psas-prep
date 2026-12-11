import { GoogleOAuthProvider } from '@react-oauth/google'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AuthProvider, GOOGLE_CLIENT_ID, ProtectedRoute } from './auth'
import { UserScopedApp } from './UserScopedApp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID || 'dummy-client-id'}>
      <AuthProvider>
        <ProtectedRoute>
          <UserScopedApp />
        </ProtectedRoute>
      </AuthProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
)
