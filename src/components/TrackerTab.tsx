import { CheckCircle2, Circle } from 'lucide-react'
import { subjectStats, useProgress } from '../hooks/useProgress'
import type { Subject } from '../types'
import { ProgressBar, Ring, Section } from './ui'

export function TrackerTab({ subject }: { subject: Subject }) {
  const { get, toggleCheck, setAllChecks } = useProgress()
  const p = get(subject.id)
  const st = subjectStats(subject, p)
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <Section title="Checklist Indikator Kisi-kisi" right={
        <div className="flex gap-2">
          <button className="btn-ghost !px-3 !py-1 text-xs" onClick={() => setAllChecks(subject.id, subject.checklist.map((c) => c.id), true)}>Centang semua</button>
          <button className="btn-ghost !px-3 !py-1 text-xs" onClick={() => setAllChecks(subject.id, [], false)}>Reset</button>
        </div>
      }>
        <ProgressBar value={st.checklistPct} className="mb-4" />
        <ul className="space-y-1.5">
          {subject.checklist.map((c, i) => {
            const on = !!p.checklist[c.id]
            return (
              <li key={c.id}>
                <button onClick={() => toggleCheck(subject.id, c.id)} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${on ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-500/10' : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'}`}>
                  {on ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />}
                  <span className={on ? 'text-slate-500 line-through decoration-emerald-500/50' : ''}><b className="mr-1 text-slate-400">{i + 1}.</b>{c.text}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Section>
      <aside className="card h-fit space-y-4 p-5 text-center lg:sticky lg:top-20">
        <Ring value={st.readiness} size={120} stroke={10}><span className="text-2xl font-bold">{st.readiness}%</span></Ring>
        <p className="text-sm font-semibold">Kesiapan {subject.short}</p>
        <div className="space-y-1 text-left text-sm">
          <p className="flex justify-between"><span className="text-slate-500">Indikator dikuasai</span><b>{st.done}/{st.total}</b></p>
          <p className="flex justify-between"><span className="text-slate-500">Skor tryout terbaik</span><b>{st.best ?? '–'}</b></p>
        </div>
        <p className="text-xs text-slate-500">Kesiapan = 70% checklist kisi-kisi + 30% skor tryout terbaik.</p>
      </aside>
    </div>
  )
}
