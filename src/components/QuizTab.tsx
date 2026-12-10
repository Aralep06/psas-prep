import { ChevronLeft, ChevronRight, Flag, Play, RotateCcw, Timer, Trophy } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { allQuestions, useProgress } from '../hooks/useProgress'
import type { Question, Subject } from '../types'
import { QuestionView } from './QuestionView'
import { isAnswered, scoreQuestion, TYPE_LABEL, type Answer } from './quiz'
import { Pill, Section, shuffle } from './ui'

type Mode = 'latihan' | 'ujian'
type Filter = 'all' | Question['type']
const SECONDS_PER_Q = 90

interface Session {
  mode: Mode
  questions: Question[]
  matchOrders: Record<string, number[]>
  answers: Record<string, Answer>
  checked: Record<string, boolean>
  flagged: Record<string, boolean>
  index: number
  endsAt: number | null
  finished: boolean
}

export function QuizTab({ subject }: { subject: Subject }) {
  const { state, get, addAttempt } = useProgress()
  const pool = useMemo(() => allQuestions(subject, state.customQuestions), [subject, state.customQuestions])
  const [mode, setMode] = useState<Mode>('latihan')
  const [filter, setFilter] = useState<Filter>('all')
  const [count, setCount] = useState<number>(0) // 0 = semua
  const [doShuffle, setDoShuffle] = useState(true)
  const [s, setS] = useState<Session | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const saved = useRef(false)

  const filtered = pool.filter((q) => filter === 'all' || q.type === filter)
  const counts = pool.reduce<Record<string, number>>((acc, q) => ((acc[q.type] = (acc[q.type] ?? 0) + 1), acc), {})

  const start = () => {
    let qs = doShuffle ? shuffle(filtered) : filtered
    if (count > 0) qs = qs.slice(0, count)
    const matchOrders: Record<string, number[]> = {}
    qs.forEach((q) => { if (q.type === 'match') matchOrders[q.id] = shuffle(q.pairs.map((_, i) => i)) })
    saved.current = false
    setNow(Date.now())
    setS({ mode, questions: qs, matchOrders, answers: {}, checked: {}, flagged: {}, index: 0, endsAt: mode === 'ujian' ? Date.now() + qs.length * SECONDS_PER_Q * 1000 : null, finished: false })
  }

  const finish = () => setS((p) => (p ? { ...p, finished: true } : p))

  // timer ujian
  const endsAt = s && !s.finished ? s.endsAt : null
  useEffect(() => {
    if (!endsAt) return
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= endsAt) finish()
    }, 1000)
    return () => clearInterval(t)
  }, [endsAt])
  const remaining = s?.endsAt ? Math.max(0, Math.round((s.endsAt - now) / 1000)) : 0

  const total = s ? s.questions.reduce((n, q) => n + scoreQuestion(q, s.answers[q.id]), 0) : 0
  const pct = s && s.questions.length ? Math.round((total / s.questions.length) * 100) : 0

  useEffect(() => {
    if (s?.finished && !saved.current) {
      saved.current = true
      addAttempt(subject.id, { score: pct, date: new Date().toISOString(), mode: s.mode })
    }
  }, [s?.finished, pct, s, addAttempt, subject.id])

  const history = get(subject.id).attempts

  if (!s) {
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        <Section title="Atur Latihan / Tryout">
          <div className="space-y-4 text-sm">
            <div>
              <p className="mb-2 font-medium">Mode</p>
              <div className="grid grid-cols-2 gap-2">
                {(['latihan', 'ujian'] as Mode[]).map((m) => (
                  <button key={m} onClick={() => setMode(m)} className={`rounded-xl border p-3 text-left transition ${mode === m ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-700'}`}>
                    <p className="font-semibold">{m === 'latihan' ? 'Latihan' : 'Simulasi Ujian'}</p>
                    <p className="text-xs text-slate-500">{m === 'latihan' ? 'Pembahasan langsung per soal' : `Timer ${SECONDS_PER_Q} detik/soal, skor di akhir`}</p>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-medium">Jenis soal</p>
              <div className="flex flex-wrap gap-2">
                <Pill active={filter === 'all'} onClick={() => setFilter('all')}>Semua ({pool.length})</Pill>
                {(Object.keys(TYPE_LABEL) as Question['type'][]).filter((t) => counts[t]).map((t) => (
                  <Pill key={t} active={filter === t} onClick={() => setFilter(t)}>{TYPE_LABEL[t]} ({counts[t]})</Pill>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-medium">Jumlah soal</p>
              <div className="flex flex-wrap gap-2">
                {[10, 15, 20, 0].map((n) => (
                  <Pill key={n} active={count === n} onClick={() => setCount(n)}>{n === 0 ? `Semua (${filtered.length})` : n}</Pill>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={doShuffle} onChange={(e) => setDoShuffle(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
              Acak urutan soal
            </label>
            <button className="btn-primary w-full" onClick={start} disabled={!filtered.length}>
              <Play className="h-4 w-4" /> Mulai {mode === 'ujian' ? 'Tryout' : 'Latihan'}
            </button>
          </div>
        </Section>
        <div className="lg:col-span-2">
          <Section title="Riwayat Skor">
            {history.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada percobaan. Skor terbaik akan ikut menghitung kesiapanmu di dashboard.</p>
            ) : (
              <div>
                <div className="flex h-36 items-end gap-1.5">
                  {history.slice(-20).map((a, i) => (
                    <div key={i} className="group relative flex h-full flex-1 flex-col justify-end">
                      <div className={`rounded-t ${a.mode === 'ujian' ? 'bg-indigo-500' : 'bg-sky-400'}`} style={{ height: `${Math.max(4, a.score)}%` }} title={`${a.score} (${a.mode})`} />
                      <span className="mt-1 text-center text-[10px] text-slate-500">{a.score}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500"><span className="mr-1 inline-block h-2 w-2 rounded-full bg-indigo-500" />Ujian <span className="ml-3 mr-1 inline-block h-2 w-2 rounded-full bg-sky-400" />Latihan · Terbaik: <b>{Math.max(...history.map((h) => h.score))}</b></p>
              </div>
            )}
          </Section>
        </div>
      </div>
    )
  }

  const q = s.questions[s.index]
  const setAnswer = (a: Answer) => setS((p) => (p ? { ...p, answers: { ...p.answers, [q.id]: a } } : p))
  const reveal = s.finished || (s.mode === 'latihan' && !!s.checked[q.id])
  const answered = s.questions.filter((x) => isAnswered(x, s.answers[x.id])).length


  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
      <div className="card p-4 sm:p-6">
        {s.finished && (
          <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 text-white">
            <Trophy className="h-10 w-10" />
            <div className="flex-1">
              <p className="text-sm opacity-90">Skor {s.mode === 'ujian' ? 'Tryout' : 'Latihan'}</p>
              <p className="text-3xl font-bold">{pct}</p>
              <p className="text-xs opacity-90">{total.toFixed(1).replace('.0', '')} dari {s.questions.length} soal benar · {pct >= 85 ? 'Luar biasa, siap PSAS!' : pct >= 70 ? 'Bagus, ulangi soal yang salah.' : 'Pelajari lagi ringkasan & flashcard-nya.'}</p>
            </div>
            <button className="btn bg-white/20 hover:bg-white/30" onClick={() => setS(null)}><RotateCcw className="h-4 w-4" /> Ulang</button>
          </div>
        )}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold">Soal {s.index + 1} / {s.questions.length}</span>
          <span className="chip bg-slate-100 dark:bg-slate-800">{TYPE_LABEL[q.type]}{q.topic ? ` · ${q.topic}` : ''}</span>
        </div>
        <QuestionView q={q} answer={s.answers[q.id]} onAnswer={setAnswer} reveal={reveal} matchOrder={s.matchOrders[q.id]} />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <button className="btn-ghost" disabled={s.index === 0} onClick={() => setS({ ...s, index: s.index - 1 })}><ChevronLeft className="h-4 w-4" /> Sebelumnya</button>
          <div className="flex gap-2">
            {s.mode === 'latihan' && !s.finished && !s.checked[q.id] && (
              <button className="btn-primary" disabled={!isAnswered(q, s.answers[q.id])} onClick={() => setS({ ...s, checked: { ...s.checked, [q.id]: true } })}>Cek Jawaban</button>
            )}
            {s.mode === 'ujian' && !s.finished && (
              <button className={`btn-ghost ${s.flagged[q.id] ? 'text-amber-600' : ''}`} onClick={() => setS({ ...s, flagged: { ...s.flagged, [q.id]: !s.flagged[q.id] } })}><Flag className="h-4 w-4" /> Ragu</button>
            )}
            {s.index < s.questions.length - 1 ? (
              <button className="btn-ghost" onClick={() => setS({ ...s, index: s.index + 1 })}>Berikutnya <ChevronRight className="h-4 w-4" /></button>
            ) : !s.finished ? (
              <button className="btn-primary" onClick={finish}>Selesai & Nilai</button>
            ) : null}
          </div>
        </div>
      </div>

      <aside className="card h-fit p-4 lg:sticky lg:top-20">
        {s.endsAt && !s.finished && (
          <div className={`mb-3 flex items-center gap-2 rounded-xl p-3 font-mono text-lg font-bold ${remaining < 60 ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300' : 'bg-slate-100 dark:bg-slate-800'}`}>
            <Timer className="h-5 w-5" /> {String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}
          </div>
        )}
        <p className="mb-2 text-xs text-slate-500">Terjawab {answered}/{s.questions.length}</p>
        <div className="grid grid-cols-6 gap-1.5">
          {s.questions.map((x, i) => {
            const sc = scoreQuestion(x, s.answers[x.id])
            const done = isAnswered(x, s.answers[x.id])
            const showRes = s.finished || (s.mode === 'latihan' && s.checked[x.id])
            let cls = 'bg-slate-100 dark:bg-slate-800'
            if (done) cls = 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
            if (showRes) cls = sc === 1 ? 'bg-emerald-500 text-white' : sc > 0 ? 'bg-amber-400 text-white' : 'bg-rose-500 text-white'
            return (
              <button key={x.id} onClick={() => setS({ ...s, index: i })} className={`relative aspect-square rounded-lg text-xs font-semibold ${cls} ${i === s.index ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900' : ''}`}>
                {i + 1}
                {s.flagged[x.id] && !s.finished && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-500" />}
              </button>
            )
          })}
        </div>
        {!s.finished ? (
          <button className="btn-ghost mt-4 w-full" onClick={() => { if (answered === s.questions.length || confirmFinish(s.questions.length - answered)) finish() }}>Kumpulkan</button>
        ) : (
          <button className="btn-ghost mt-4 w-full" onClick={() => setS(null)}>Kembali ke pengaturan</button>
        )}
      </aside>
    </div>
  )
}

// Hindari dialog bawaan browser saat jawaban belum lengkap: cukup tandai di tombol.
let pendingConfirm = 0
function confirmFinish(left: number) {
  const nowTs = Date.now()
  if (nowTs - pendingConfirm < 4000) return true
  pendingConfirm = nowTs
  const el = document.getElementById('quiz-toast')
  if (el) {
    el.textContent = `Masih ada ${left} soal kosong. Tekan "Kumpulkan" sekali lagi untuk tetap mengumpulkan.`
    el.classList.remove('hidden')
    setTimeout(() => el.classList.add('hidden'), 4000)
  }
  return false
}
