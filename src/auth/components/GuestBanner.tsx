import { Info, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

/** Banner ringan di dashboard untuk pengguna Mode Tamu. */
export function GuestBanner({ onLogin }: { onLogin?: () => void }) {
  const { user } = useAuth()
  const [hidden, setHidden] = useState(false)
  if (user?.provider !== 'guest' || hidden) return null
  return (
    <div role="status" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1">
        <b>Kamu sedang di Mode Tamu.</b> Progres checklist dan skor tryout saat ini hanya tersimpan sementara di browser ini, dan tidak ikut ke perangkat lain.
        {onLogin && <> <button className="font-semibold underline underline-offset-2" onClick={onLogin}>Masuk atau daftar</button> untuk menyimpannya di akunmu.</>}
      </p>
      <button className="rounded-lg p-1 hover:bg-amber-100 dark:hover:bg-amber-500/20" onClick={() => setHidden(true)} aria-label="Tutup banner"><X className="h-4 w-4" /></button>
    </div>
  )
}
