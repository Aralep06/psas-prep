import { CalendarDays, CheckCircle2, ChevronRight, Clock } from 'lucide-react'
import { useState } from 'react'
import { daysUntil, formatDate, SCHEDULE, todayLocal } from '../data/schedule'
import { getSubject } from '../data'
import { subjectStats, useProgress } from '../hooks/useProgress'
import type { Subject } from '../types'
import { COLORS, ICONS } from './ui'

const ratingColor = (r: number) => (r >= 8 ? 'bg-emerald-500' : r >= 5 ? 'bg-amber-500' : 'bg-rose-500')

export function dayStatus(date: string, today = todayLocal()) {
  const n = daysUntil(date, today)
  if (n < 0) return { label: 'Selesai', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200', done: true }
  if (n === 0) return { label: 'Hari ini', cls: 'bg-indigo-600 text-white', done: true }
  if (n === 1) return { label: 'Besok', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200', done: false }
  return { label: `H-${n}`, cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300', done: false }
}

/** Form rating 1–10 + evaluasi ujian untuk satu mapel (tersimpan otomatis). */
export function ExamEvalForm({ subject, compact }: { subject: Subject; compact?: boolean }) {
  const { state, setExam } = useProgress()
  const ev = state.exams?.[subject.id] ?? {}
  return (
    <div className="space-y-2">
      <div>
        <p className="mb-1 text-xs font-medium text-slate-500">Rating ujian (1 = sangat sulit/buruk, 10 = sangat lancar)</p>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => setExam(subject.id, { rating: ev.rating === n ? undefined : n })}
              className={`h-8 w-8 rounded-lg text-sm font-semibold transition ${ev.rating === n ? `${ratingColor(n)} text-white` : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'}`}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-500">Evaluasi ujian</span>
        <textarea className={`input leading-relaxed ${compact ? 'min-h-20' : 'min-h-28'}`} value={ev.note ?? ''}
          placeholder="Soal yang sulit, materi yang keluar tapi belum dipelajari, kesalahan yang terjadi, dan pelajaran untuk ujian berikutnya…"
          onChange={(e) => setExam(subject.id, { note: e.target.value })} />
      </label>
      {ev.updatedAt && <p className="text-[11px] text-slate-400">Tersimpan otomatis · {new Date(ev.updatedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
    </div>
  )
}

export function ExamSchedule({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, get } = useProgress()
  const today = todayLocal()
  const [open, setOpen] = useState<string | null>(null)
  const next = SCHEDULE.find((d) => daysUntil(d.date, today) > 0)
  const rated = Object.entries(state.exams ?? {}).filter(([, e]) => e.rating)
  const avg = rated.length ? (rated.reduce((n, [, e]) => n + (e.rating ?? 0), 0) / rated.length).toFixed(1) : null
  const doneDays = SCHEDULE.filter((d) => daysUntil(d.date, today) <= 0).length

  return (
    <section className="card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold"><CalendarDays className="h-5 w-5 text-indigo-500" /> Jadwal PSAS XII Humanities</h2>
          <p className="text-xs text-slate-500">
            {doneDays}/{SCHEDULE.length} hari ujian berjalan
            {next && <> · berikutnya: <b>{next.subjects.map((s) => getSubject(s)?.short).join(' & ')}</b> ({formatDate(next.date, false)})</>}
            {avg && <> · rata-rata rating: <b>{avg}</b>/10</>}
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SCHEDULE.map((day) => {
          const st = dayStatus(day.date, today)
          return (
            <div key={day.date} className={`rounded-xl border p-3 ${daysUntil(day.date, today) === 0 ? 'border-indigo-400 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold capitalize">{formatDate(day.date)}</p>
                <span className={`chip ${st.cls}`}>{st.done ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}{st.label}</span>
              </div>
              <div className="space-y-2">
                {day.subjects.map((id) => {
                  const s = getSubject(id)
                  if (!s) return null
                  const c = COLORS[s.color]
                  const Icon = ICONS[s.icon]
                  const ev = state.exams?.[id]
                  const key = `${day.date}-${id}`
                  return (
                    <div key={id} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800/50">
                      <div className="flex items-center gap-2">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${c.soft} ${c.text}`}><Icon className="h-4 w-4" /></span>
                        <button onClick={() => onOpen(id)} className="min-w-0 flex-1 text-left text-sm font-medium hover:underline">{s.short}</button>
                        {st.done ? (
                          <button onClick={() => setOpen(open === key ? null : key)} className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${ev?.rating ? `${ratingColor(ev.rating)} text-white` : 'border border-dashed border-slate-400 text-slate-500'}`}>
                            {ev?.rating ? `${ev.rating}/10` : 'Beri rating'}{ev?.note ? ' · ✎' : ''}
                            <ChevronRight className={`h-3 w-3 transition ${open === key ? 'rotate-90' : ''}`} />
                          </button>
                        ) : (
                          <span className="shrink-0 text-xs text-slate-500">Siap {subjectStats(s, get(id)).readiness}%</span>
                        )}
                      </div>
                      {st.done && open === key && <div className="mt-3"><ExamEvalForm subject={s} compact /></div>}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
