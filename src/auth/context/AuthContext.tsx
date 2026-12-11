import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AuthContextValue, AuthResult, AuthState, User } from '../types'
import * as auth from '../services/authService'
import { syncRegistry } from '../services/accountStore'
import { clearToken, getToken, isTokenExpired, saveToken, secondsUntilExpiry, userFromToken } from '../utils/jwt'

export const GUEST_KEY = 'psas_guest_session'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null)

const initial: AuthState = { user: null, token: null, isAuthenticated: false, isGuest: false, isLoading: true }

function stateFor(user: User | null, token: string | null): AuthState {
  return {
    user,
    token,
    isAuthenticated: !!user && user.provider !== 'guest' && !!token,
    isGuest: user?.provider === 'guest',
    isLoading: false,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initial)
  const expiryTimer = useRef<number | undefined>(undefined)

  const signOut = useCallback(async () => {
    window.clearTimeout(expiryTimer.current)
    try { localStorage.removeItem(GUEST_KEY) } catch { /* */ }
    await auth.logout()
    // Progres `psas_progress_<id>` sengaja TIDAK dihapus agar utuh saat login lagi.
    setState(stateFor(null, null))
  }, [])

  const apply = useCallback((res: AuthResult) => {
    if (res.token) {
      saveToken(res.token)
      try { localStorage.removeItem(GUEST_KEY) } catch { /* */ }
    } else {
      clearToken()
      try { localStorage.setItem(GUEST_KEY, '1') } catch { /* */ }
    }
    setState(stateFor(res.user, res.token))
  }, [])

  // Samakan daftar akun dengan cloud (akun yang didaftarkan di sini terunggah, akun dari perangkat lain terunduh).
  useEffect(() => { if (auth.isMockMode()) void syncRegistry() }, [])

  // Pulihkan sesi saat halaman dimuat ulang.
  useEffect(() => {
    const token = getToken()
    let restored: AuthState = stateFor(null, null)
    if (token) {
      const user = userFromToken(token)
      if (user && !isTokenExpired(token)) restored = stateFor(user, token)
      else clearToken() // token rusak / kedaluwarsa
    } else {
      let guest = false
      try { guest = localStorage.getItem(GUEST_KEY) === '1' } catch { /* */ }
      if (guest) restored = stateFor(auth.GUEST_USER, null)
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore sekali saat mount
    setState(restored)
    // Dengan backend: pastikan sesi masih diterima server (mis. belum logout di perangkat lain).
    if (restored.token && !auth.isMockMode()) {
      auth.authFetch('/auth/me').then((r) => { if (r.status === 401) void signOut() }).catch(() => { /* offline: biarkan */ })
    }
  }, [signOut])

  // Sign-out otomatis begitu token kedaluwarsa (timer + cek saat tab aktif lagi).
  useEffect(() => {
    const token = state.token
    if (!token) return
    const check = () => { if (isTokenExpired(token)) void signOut() }
    const ms = Math.min(secondsUntilExpiry(token) * 1000 + 500, 2_147_000_000)
    expiryTimer.current = window.setTimeout(check, ms)
    const iv = window.setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearTimeout(expiryTimer.current)
      window.clearInterval(iv)
      document.removeEventListener('visibilitychange', check)
    }
  }, [state.token, signOut])

  // Sinkron antar-tab: login/logout di tab lain ikut diterapkan.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'psas_access_token' && e.key !== GUEST_KEY) return
      const token = getToken()
      if (token && !isTokenExpired(token)) setState(stateFor(userFromToken(token), token))
      else if (localStorage.getItem(GUEST_KEY) === '1') setState(stateFor(auth.GUEST_USER, null))
      else setState(stateFor(null, null))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn: async (email, password) => apply(await auth.loginWithEmail(email, password)),
      signUp: async (name, email, password) => apply(await auth.registerWithEmail(name, email, password)),
      enterGuestMode: () => apply(auth.loginAsGuest()),
      signOut,
    }),
    [state, apply, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
