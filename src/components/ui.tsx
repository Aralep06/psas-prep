import {
  BookText, Calculator, Coins, Cpu, Globe, HeartHandshake, Landmark, Languages, Map, Scale, Users, type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

export const ICONS: Record<string, LucideIcon> = {
  HeartHandshake, Scale, BookText, Calculator, Languages, Cpu, Users, Map, Globe, Coins, Landmark,
}

/** Kelas Tailwind ditulis lengkap agar tidak terhapus saat build. */
export const COLORS: Record<string, { bg: string; text: string; soft: string; bar: string; ring: string }> = {
  emerald: { bg: 'bg-emerald-600', text: 'text-emerald-600 dark:text-emerald-400', soft: 'bg-emerald-50 dark:bg-emerald-500/10', bar: 'bg-emerald-500', ring: 'stroke-emerald-500' },
  rose: { bg: 'bg-rose-600', text: 'text-rose-600 dark:text-rose-400', soft: 'bg-rose-50 dark:bg-rose-500/10', bar: 'bg-rose-500', ring: 'stroke-rose-500' },
  amber: { bg: 'bg-amber-600', text: 'text-amber-600 dark:text-amber-400', soft: 'bg-amber-50 dark:bg-amber-500/10', bar: 'bg-amber-500', ring: 'stroke-amber-500' },
  sky: { bg: 'bg-sky-600', text: 'text-sky-600 dark:text-sky-400', soft: 'bg-sky-50 dark:bg-sky-500/10', bar: 'bg-sky-500', ring: 'stroke-sky-500' },
  violet: { bg: 'bg-violet-600', text: 'text-violet-600 dark:text-violet-400', soft: 'bg-violet-50 dark:bg-violet-500/10', bar: 'bg-violet-500', ring: 'stroke-violet-500' },
  cyan: { bg: 'bg-cyan-600', text: 'text-cyan-600 dark:text-cyan-400', soft: 'bg-cyan-50 dark:bg-cyan-500/10', bar: 'bg-cyan-500', ring: 'stroke-cyan-500' },
  orange: { bg: 'bg-orange-600', text: 'text-orange-600 dark:text-orange-400', soft: 'bg-orange-50 dark:bg-orange-500/10', bar: 'bg-orange-500', ring: 'stroke-orange-500' },
  teal: { bg: 'bg-teal-600', text: 'text-teal-600 dark:text-teal-400', soft: 'bg-teal-50 dark:bg-teal-500/10', bar: 'bg-teal-500', ring: 'stroke-teal-500' },
  fuchsia: { bg: 'bg-fuchsia-600', text: 'text-fuchsia-600 dark:text-fuchsia-400', soft: 'bg-fuchsia-50 dark:bg-fuchsia-500/10', bar: 'bg-fuchsia-500', ring: 'stroke-fuchsia-500' },
  lime: { bg: 'bg-lime-600', text: 'text-lime-700 dark:text-lime-400', soft: 'bg-lime-50 dark:bg-lime-500/10', bar: 'bg-lime-500', ring: 'stroke-lime-500' },
}

export function ProgressBar({ value, color = 'bg-indigo-500', className = '' }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${className}`}>
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

export function Ring({ value, size = 56, stroke = 6, className = 'stroke-indigo-500', children }: { value: number; size?: number; stroke?: number; className?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-slate-200 dark:stroke-slate-800" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} strokeLinecap="round" className={`fill-none transition-all duration-700 ${className}`} strokeDasharray={c} strokeDashoffset={c - (c * Math.max(0, Math.min(100, value))) / 100} />
      </svg>
      <span className="absolute text-xs font-semibold">{children ?? `${value}%`}</span>
    </div>
  )
}

export function Section({ title, children, right }: { title: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; icon?: ReactNode }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${value === t.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Pill({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} className={`rounded-full border px-3 py-1 text-xs font-medium transition ${active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'}`}>
      {children}
    </button>
  )
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Kotak umpan balik benar/salah */
export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div className={`mt-3 rounded-xl border p-3 text-sm ${ok ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-500/10 dark:text-rose-200'}`}>
      {children}
    </div>
  )
}
