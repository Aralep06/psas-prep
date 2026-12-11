import { ChevronRight, GraduationCap, Target, Trophy } from 'lucide-react'
import { subjectStats, useProgress } from '../hooks/useProgress'
import { SUBJECTS } from '../data'
import type { Category } from '../types'
import { ExamSchedule } from './ExamSchedule'
import { GuestBanner } from '../auth'
import { COLORS, ICONS, ProgressBar, Ring } from './ui'

export function Dashboard({ onOpen }: { onOpen: (id: string) => void }) {
  const { get } = useProgress()
  const stats = SUBJECTS.map((s) => ({ s, st: subjectStats(s, get(s.id)) }))
  const avg = Math.round(stats.reduce((n, x) => n + x.st.readiness, 0) / stats.length)
  const totalInd = stats.reduce((n, x) => n + x.st.total, 0)
  const doneInd = stats.reduce((n, x) => n + x.st.done, 0)
  const tried = stats.filter((x) => x.st.best !== null)
  const weakest = [...stats].sort((a, b) => a.st.readiness - b.st.readiness)[0]

  const group = (cat: Category, title: string) => (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stats.filter((x) => x.s.category === cat).map(({ s, st }) => {
          const c = COLORS[s.color]
          const Icon = ICONS[s.icon]
          return (
            <button key={s.id} onClick={() => onOpen(s.id)} className="card group flex flex-col gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start gap-3">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.soft} ${c.text}`}><Icon className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-tight">{s.name}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{s.topic}</p>
                </div>
                <Ring value={st.readiness} size={48} stroke={5} className={c.ring} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-500"><span>Kisi-kisi {st.done}/{st.total}</span><span>Tryout terbaik: {st.best ?? '–'}</span></div>
                <ProgressBar value={st.checklistPct} color={c.bar} />
              </div>
              <span className={`flex items-center gap-1 text-xs font-medium ${c.text}`}>Buka materi <ChevronRight className="h-3 w-3 transition group-hover:translate-x-0.5" /></span>
            </button>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className="space-y-6">
      <GuestBanner />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-4 bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white sm:col-span-1">
          <Ring value={avg} size={72} stroke={7} className="stroke-white"><span className="text-white">{avg}%</span></Ring>
          <div><p className="text-sm opacity-90">Kesiapan PSAS</p><p className="text-xs opacity-75">rata-rata 10 mapel</p></div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <Target className="h-9 w-9 text-emerald-500" />
          <div><p className="text-2xl font-bold">{doneInd}<span className="text-base text-slate-400">/{totalInd}</span></p><p className="text-xs text-slate-500">indikator kisi-kisi dikuasai</p></div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <Trophy className="h-9 w-9 text-amber-500" />
          <div><p className="text-2xl font-bold">{tried.length}<span className="text-base text-slate-400">/10</span></p><p className="text-xs text-slate-500">mapel sudah dicoba tryout{weakest && <> · fokus berikutnya: <b>{weakest.s.short}</b></>}</p></div>
        </div>
      </div>
      <ExamSchedule onOpen={onOpen} />
      {group('wajib', 'A. Mata Pelajaran Wajib')}
      {group('pilihan', 'B. Mata Pelajaran Pilihan Unggulan')}
      <p className="flex items-center justify-center gap-2 pb-4 text-center text-xs text-slate-500"><GraduationCap className="h-4 w-4" /> Semua progres tersimpan otomatis di browser ini. Gunakan Export untuk cadangan atau pindah perangkat.</p>
    </div>
  )
}
