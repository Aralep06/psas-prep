import { ChevronDown, LogIn, LogOut, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import type { AuthProviderKind } from '../types'
import { decodeJWT } from '../utils/jwt'
import { LoginPage } from './LoginPage'

const BADGE: Record<AuthProviderKind, { label: string; cls: string }> = {
  jwt: { label: 'JWT', cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' },
  guest: { label: 'Mode Tamu', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' },
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?'

export function Avatar({ name, src, size = 'h-8 w-8' }: { name: string; src?: string; size?: string }) {
  const [broken, setBroken] = useState(false)
  if (src && /^https:\/\//.test(src) && !broken) {
    return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} className={`${size} rounded-full object-cover`} />
  }
  return <span className={`${size} flex items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white`}>{initials(name)}</span>
}

export function UserMenu({ onResetProgress }: { onResetProgress?: () => void }) {
  const { user, token, isGuest, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [login, setLogin] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  if (!user) return null
  const badge = BADGE[user.provider]
  const exp = decodeJWT(token)?.exp
  const expText = exp ? new Date(exp * 1000).toLocaleString('id-ID', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : null

  return (
    <>
      {isGuest && (
        <button className="btn !px-3 bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => setLogin(true)} title="Login untuk Simpan Permanen">
          <Save className="h-4 w-4" /><span className="hidden md:inline">Login untuk Simpan Permanen</span>
        </button>
      )}
      <div className="relative" ref={ref}>
        <button className="flex items-center gap-2 rounded-xl px-1.5 py-1 hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => { setOpen((o) => !o); setConfirmReset(false) }} aria-haspopup="menu" aria-expanded={open} data-testid="user-menu">
          {isGuest ? <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"><UserRound className="h-4 w-4" /></span> : <Avatar name={user.name} src={user.avatar} />}
          <span className="hidden text-left leading-tight lg:block">
            <span className="block max-w-[10rem] truncate text-sm font-medium">{user.name}</span>
            <span className={`chip !px-1.5 !py-0 text-[10px] ${badge.cls}`}>{badge.label}</span>
          </span>
          <ChevronDown className="hidden h-4 w-4 text-slate-400 lg:block" />
        </button>

        {open && (
          <div role="menu" className="card absolute right-0 top-12 z-50 w-72 p-3 shadow-xl">
            <div className="flex items-center gap-3 p-2">
              {isGuest ? <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"><UserRound className="h-5 w-5" /></span> : <Avatar name={user.name} src={user.avatar} size="h-10 w-10" />}
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                {user.email && <p className="truncate text-xs text-slate-500">{user.email}</p>}
                <span className={`chip mt-1 ${badge.cls}`}>
                  {user.provider === 'jwt' ? <ShieldCheck className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}
                  {badge.label}
                </span>
              </div>
            </div>
            {expText && <p className="px-2 pb-2 text-xs text-slate-500">Sesi berlaku sampai {expText}</p>}
            {isGuest && (
              <button role="menuitem" className="btn-primary mt-1 w-full" onClick={() => { setOpen(false); setLogin(true) }}>
                <LogIn className="h-4 w-4" /> Login untuk Simpan Permanen
              </button>
            )}
            {onResetProgress && (confirmReset ? (
              <div className="mt-2 rounded-xl bg-rose-50 p-2 text-xs text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
                <p className="mb-2">Hapus semua checklist, skor tryout, flashcard, dan evaluasi ujian di akun ini? Tidak bisa dibatalkan.</p>
                <div className="flex gap-2">
                  <button className="btn flex-1 !py-1.5 bg-rose-600 text-white" onClick={() => { onResetProgress(); setConfirmReset(false); setOpen(false) }}>Ya, hapus</button>
                  <button className="btn-ghost flex-1 !py-1.5" onClick={() => setConfirmReset(false)}>Batal</button>
                </div>
              </div>
            ) : (
              <button role="menuitem" className="btn mt-2 w-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => setConfirmReset(true)}>
                <Trash2 className="h-4 w-4" /> Hapus semua progres…
              </button>
            ))}
            <button role="menuitem" className="btn mt-2 w-full text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10" onClick={() => { setOpen(false); void signOut() }}>
              <LogOut className="h-4 w-4" /> {isGuest ? 'Keluar dari Mode Tamu' : 'Sign Out'}
            </button>
          </div>
        )}
      </div>

      {login && isGuest && (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
          <LoginPage onClose={() => setLogin(false)} />
        </div>
      )}
    </>
  )
}
