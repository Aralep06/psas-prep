import { GoogleLogin } from '@react-oauth/google'
import { AlertCircle, ArrowRight, BookOpenCheck, CalendarDays, Eye, EyeOff, GraduationCap, Loader2, Lock, Mail, Moon, Sun, Target, User as UserIcon, UserRound } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useTheme } from '../../hooks/useTheme'
import { useAuth } from '../hooks/useAuth'
import { AuthError, isMockMode, validateEmail, validateName, validatePassword } from '../services/authService'
import { GoogleIcon } from './GoogleIcon'
import { GOOGLE_CLIENT_ID } from '../config'


type Mode = 'login' | 'register'
type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'form', string>>

const message = (e: unknown) => (e instanceof AuthError ? e.message : 'Terjadi kesalahan. Coba lagi sebentar lagi.')

export function LoginPage({ onClose }: { onClose?: () => void }) {
  const { signIn, signUp, signInWithGoogle, enterGuestMode } = useAuth()
  const { theme, toggle } = useTheme()
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState<null | 'form' | 'google'>(null)

  const switchMode = (m: Mode) => { setMode(m); setErrors({}) }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Errors = {}
    if (mode === 'register') {
      const n = validateName(name); if (n) errs.name = n
    }
    const em = validateEmail(email); if (em) errs.email = em
    const pw = validatePassword(password, mode === 'register'); if (pw) errs.password = pw
    if (mode === 'register' && !errs.password && confirm !== password) errs.confirm = 'Konfirmasi password tidak sama.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy('form')
    try {
      if (mode === 'login') await signIn(email, password)
      else await signUp(name, email, password)
    } catch (err) {
      setErrors({ form: message(err) })
    } finally {
      setBusy(null)
    }
  }

  const google = async (credential?: string) => {
    setBusy('google'); setErrors({})
    try { await signInWithGoogle(credential) } catch (err) { setErrors({ form: message(err) }) } finally { setBusy(null) }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/40">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-600/20" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-600/10" />

      <div className="absolute right-4 top-4 flex gap-2">
        {onClose && <button className="btn-ghost !px-3" onClick={onClose}>Kembali</button>}
        <button className="btn-ghost !px-3" onClick={toggle} title="Ganti tema" aria-label="Ganti tema">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
        {/* Sisi kiri: identitas aplikasi */}
        <section className="hidden lg:block">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"><GraduationCap className="h-6 w-6" /></span>
            <div><p className="text-xl font-bold">PSAS Prep</p><p className="text-sm text-slate-500">Kelas 12 SMA/MA</p></div>
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">Siap tempur PSAS,<br /><span className="text-indigo-600 dark:text-indigo-400">satu mapel demi satu mapel.</span></h1>
          <p className="mt-4 max-w-md text-slate-600 dark:text-slate-400">Ringkasan materi, flashcard, lab simulasi, tryout berwaktu, dan tracker kisi-kisi untuk 10 mata pelajaran. Masuk agar progres belajarmu tersimpan di akunmu sendiri.</p>
          <ul className="mt-8 space-y-3 text-sm">
            <Feature icon={<BookOpenCheck className="h-4 w-4" />} text="Bank soal PG, PG Kompleks, menjodohkan, B/S, dan uraian" />
            <Feature icon={<Target className="h-4 w-4" />} text="Skor kesiapan per mapel dari checklist kisi-kisi + tryout" />
            <Feature icon={<CalendarDays className="h-4 w-4" />} text="Jadwal PSAS, rating, dan evaluasi setelah tiap ujian" />
          </ul>
        </section>

        {/* Sisi kanan: kartu login */}
        <section className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><GraduationCap className="h-5 w-5" /></span>
            <p className="text-lg font-bold">PSAS Prep <span className="font-normal text-slate-500">Kelas 12</span></p>
          </div>

          <div className="card p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <h2 className="text-xl font-semibold">{mode === 'login' ? 'Masuk ke akunmu' : 'Buat akun baru'}</h2>
            <p className="mt-1 text-sm text-slate-500">{mode === 'login' ? 'Lanjutkan progres belajar PSAS-mu.' : 'Gratis, progres tersimpan per akun.'}</p>

            <div role="tablist" className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-medium dark:bg-slate-800">
              {(['login', 'register'] as const).map((m) => (
                <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
                  className={`rounded-lg py-2 transition ${mode === m ? 'bg-white shadow-sm dark:bg-slate-950' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                  {m === 'login' ? 'Masuk' : 'Daftar Akun'}
                </button>
              ))}
            </div>

            <form className="mt-5 space-y-4" onSubmit={submit} noValidate>
              {mode === 'register' && (
                <Field label="Nama lengkap" error={errors.name} icon={<UserIcon className="h-4 w-4" />}>
                  <input className="input !pl-9" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama siswa" aria-invalid={!!errors.name} />
                </Field>
              )}
              <Field label="Email" error={errors.email} icon={<Mail className="h-4 w-4" />}>
                <input className="input !pl-9" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" aria-invalid={!!errors.email} />
              </Field>
              <Field label="Password" error={errors.password} icon={<Lock className="h-4 w-4" />} hint={mode === 'register' ? 'Minimal 8 karakter, berisi huruf dan angka.' : undefined}>
                <input className="input !pl-9 !pr-10" type={show ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" aria-invalid={!!errors.password} />
                <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-600" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>
              {mode === 'register' && (
                <Field label="Ulangi password" error={errors.confirm} icon={<Lock className="h-4 w-4" />}>
                  <input className="input !pl-9" type={show ? 'text' : 'password'} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" aria-invalid={!!errors.confirm} />
                </Field>
              )}

              {errors.form && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{errors.form}</p>
              )}

              <button type="submit" className="btn-primary w-full !py-2.5" disabled={!!busy}>
                {busy === 'form' ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                {mode === 'login' ? 'Sign In' : 'Daftar & Masuk'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />atau<span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /></div>

            {GOOGLE_CLIENT_ID ? (
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={(r) => void google(r.credential)}
                  onError={() => setErrors({ form: 'Login Google gagal atau dibatalkan.' })}
                  theme={theme === 'dark' ? 'filled_black' : 'outline'}
                  shape="pill" text="signin_with" width="320"
                />
              </div>
            ) : (
              <button className="btn-ghost w-full !py-2.5" onClick={() => void google()} disabled={!!busy}>
                {busy === 'google' ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
                Sign in with Google <span className="chip bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">demo</span>
              </button>
            )}

            <button
              className="btn mt-4 w-full border-2 border-dashed border-emerald-400 bg-emerald-50 !py-3 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/50 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
              onClick={enterGuestMode} disabled={!!busy}>
              <UserRound className="h-4 w-4" /> Lanjutkan sebagai Tamu (Guest Mode)
            </button>
            <p className="mt-2 text-center text-xs text-slate-500">Tanpa akun. Progres tamu hanya tersimpan di browser ini.</p>
          </div>

          {isMockMode() && (
            <p className="mt-4 text-center text-xs text-slate-500">
              Mode simulasi lokal: belum ada server (<code>VITE_API_URL</code> kosong), jadi token JWT dibuat di browser dan berlaku 24 jam.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}

function Feature({ icon, text }: { icon: ReactNode; text: string }) {
  return <li className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400">{icon}</span>{text}</li>
}

function Field({ label, error, hint, icon, children }: { label: string; error?: string; hint?: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
        {children}
      </span>
      {error ? <span className="mt-1 block text-xs text-rose-600 dark:text-rose-400">{error}</span> : hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  )
}
