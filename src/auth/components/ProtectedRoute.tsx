import { GraduationCap, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAuth } from '../hooks/useAuth'
import { LoginPage } from './LoginPage'

/** Menampilkan `children` hanya bila sudah login (JWT/Google) atau sedang Mode Tamu. */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, isGuest } = useAuth()
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-slate-500">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white"><GraduationCap className="h-6 w-6" /></span>
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    )
  }
  if (!isAuthenticated && !isGuest) return <LoginPage />
  return <>{children}</>
}
