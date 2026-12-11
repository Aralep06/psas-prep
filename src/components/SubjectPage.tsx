import { ArrowLeft, BookOpen, ClipboardCheck, FlaskConical, ListChecks } from 'lucide-react'
import { useState } from 'react'
import { subjectStats, useProgress } from '../hooks/useProgress'
import type { Subject } from '../types'
import { LABS } from './labs'
import { dayStatus, ExamEvalForm } from './ExamSchedule'
import { examDateOf, formatDate } from '../data/schedule'
import { MaterialTab } from './MaterialTab'
import { QuizTab } from './QuizTab'
import { TrackerTab } from './TrackerTab'
import { COLORS, ICONS, Ring, Tabs } from './ui'

type Tab = 'materi' | 'lab' | 'soal' | 'tracker'

export function SubjectPage({ subject, onBack }: { subject: Subject; onBack: () => void }) {
  const [tab, setTab] = useState<Tab>('materi')
  const { get, state } = useProgress()
  const examDate = examDateOf(subject.id)
  const st = subjectStats(subject, get(subject.id))
  const c = COLORS[subject.color]
  const Icon = ICONS[subject.icon]
  const Lab = LABS[subject.id]
  return (
    <div className="space-y-4">
      <button onClick={onBack} className="btn-ghost !px-3"><ArrowLeft className="h-4 w-4" /> Dashboard</button>
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white ${c.bg}`}><Icon className="h-7 w-7" /></div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{subject.category === 'wajib' ? 'Mata Pelajaran Wajib' : 'Pilihan Unggulan'}</p>
          <h1 className="text-xl font-bold sm:text-2xl">{subject.name}</h1>
          <p className="text-sm text-slate-500">{subject.topic}</p>
          {examDate && <p className="mt-1 flex flex-wrap items-center gap-2 text-xs"><span className="text-slate-500">Ujian: <b className="capitalize">{formatDate(examDate)}</b></span><span className={`chip ${dayStatus(examDate).cls}`}>{dayStatus(examDate).label}</span></p>}
        </div>
        <Ring value={st.readiness} size={64} className={c.ring} />
      </div>
      {examDate && dayStatus(examDate).done && (
        <details className="card p-4" open={!state.exams?.[subject.id]?.rating}>
          <summary className="cursor-pointer text-sm font-semibold">Rating & evaluasi ujian {subject.short}{state.exams?.[subject.id]?.rating ? ` · ${state.exams[subject.id].rating}/10` : ''}</summary>
          <div className="mt-3"><ExamEvalForm subject={subject} /></div>
        </details>
      )}
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { id: 'materi', label: 'Materi & Flashcards', icon: <BookOpen className="h-4 w-4" /> },
        { id: 'lab', label: 'Lab Simulasi', icon: <FlaskConical className="h-4 w-4" /> },
        { id: 'soal', label: 'Bank Soal & Tryout', icon: <ListChecks className="h-4 w-4" /> },
        { id: 'tracker', label: `Tracker (${st.checklistPct}%)`, icon: <ClipboardCheck className="h-4 w-4" /> },
      ]} />
      <div key={tab}>
        {tab === 'materi' && <MaterialTab subject={subject} />}
        {tab === 'lab' && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">{subject.labTitle}</h2>
            {Lab ? <Lab subject={subject} /> : <p className="text-sm text-slate-500">Lab belum tersedia.</p>}
          </div>
        )}
        {tab === 'soal' && <QuizTab subject={subject} />}
        {tab === 'tracker' && <TrackerTab subject={subject} />}
      </div>
    </div>
  )
}
