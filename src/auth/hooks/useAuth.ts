import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import type { AuthContextValue } from '../types'

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}

/** Key localStorage progres untuk pengguna ini. */
export const progressKeyFor = (userId: string, provider: string) =>
  provider === 'guest' ? 'psas_progress_guest' : `psas_progress_${userId}`
