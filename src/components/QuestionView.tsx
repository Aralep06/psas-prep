import { CheckCircle2, XCircle } from 'lucide-react'
import type { Question } from '../types'
import type { Answer, EssayAnswer } from './quiz'

interface Props {
  q: Question
  answer: Answer
  onAnswer: (a: Answer) => void
  reveal: boolean
  /** urutan acak untuk kolom kanan soal menjodohkan */
  matchOrder?: number[]
}

export function QuestionView({ q, answer, onAnswer, reveal, matchOrder }: Props) {
  if (q.type === 'mcq' || q.type === 'case') {
    return (
      <div className="space-y-3">
        {q.type === 'case' && <Stimulus text={q.scenario} />}
        <p className="font-medium leading-relaxed whitespace-pre-line">{q.question}</p>
        <div className="space-y-2">
          {q.options.map((o, i) => {
            const chosen = answer === i
            const correct = i === q.answer
            let cls = 'border-slate-200 hover:border-indigo-400 dark:border-slate-700'
            if (chosen && !reveal) cls = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
            if (reveal && correct) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
            if (reveal && chosen && !correct) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'
            return (
              <div key={i}>
                <button disabled={reveal} onClick={() => onAnswer(i)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${cls}`}>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${chosen ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1">{o.text}</span>
                  {reveal && correct && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />}
                  {reveal && chosen && !correct && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
                </button>
                {reveal && (
                  <p className={`ml-9 mt-1 text-xs leading-relaxed ${correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'}`}>
                    <b>{correct ? 'Benar: ' : 'Kurang tepat: '}</b>{o.why}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (q.type === 'multi') {
    const sel = (answer as number[]) ?? []
    return (
      <div className="space-y-3">
        {q.scenario && <Stimulus text={q.scenario} />}
        <p className="font-medium leading-relaxed whitespace-pre-line">{q.question}</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pilih semua jawaban yang benar (bisa lebih dari satu)</p>
        <div className="space-y-2">
          {q.options.map((o, i) => {
            const chosen = sel.includes(i)
            let cls = 'border-slate-200 hover:border-indigo-400 dark:border-slate-700'
            if (chosen && !reveal) cls = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
            if (reveal) cls = o.correct === chosen ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' : 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'
            return (
              <div key={i}>
                <button disabled={reveal} onClick={() => onAnswer(chosen ? sel.filter((x) => x !== i) : [...sel, i].sort())}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${cls}`}>
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 text-xs font-bold ${chosen ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-400'}`}>{chosen ? '✓' : ''}</span>
                  <span className="flex-1">{o.text}</span>
                  {reveal && (o.correct ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" /> : <XCircle className="h-5 w-5 shrink-0 text-slate-400" />)}
                </button>
                {reveal && (
                  <p className={`ml-8 mt-1 text-xs leading-relaxed ${o.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'}`}>
                    <b>{o.correct ? 'Termasuk jawaban: ' : 'Bukan jawaban: '}</b>{o.why}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (q.type === 'essay') {
    const ea = (answer as EssayAnswer) ?? { text: '' }
    return (
      <div className="space-y-3">
        {q.scenario && <Stimulus text={q.scenario} />}
        <p className="font-medium leading-relaxed whitespace-pre-line">{q.question}</p>
        <textarea className="input min-h-32 leading-relaxed" disabled={reveal} placeholder="Tulis jawaban uraianmu di sini…" value={ea.text} onChange={(e) => onAnswer({ ...ea, text: e.target.value })} />
        {reveal && (
          <div className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed dark:bg-slate-800/60">
            <p className="mb-1 font-semibold">Poin kunci jawaban:</p>
            <ul className="list-disc space-y-1 pl-5">{q.rubric.map((r, i) => <li key={i}>{r}</li>)}</ul>
            <p className="mb-2 mt-3 font-semibold">Nilai jawabanmu sendiri:</p>
            <div className="flex flex-wrap gap-2">
              {[[1, 'Lengkap'], [0.5, 'Sebagian'], [0, 'Belum tepat']].map(([v, l]) => (
                <button key={l} onClick={() => onAnswer({ ...ea, self: v as number })} className={`rounded-full border px-3 py-1 text-xs font-medium ${ea.self === v ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600'}`}>{l as string}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (q.type === 'tf') {
    return (
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tentukan benar atau salah pernyataan berikut</p>
        <p className="rounded-xl bg-slate-100 p-3 font-medium leading-relaxed dark:bg-slate-800">{q.statement}</p>
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((v) => {
            const chosen = answer === v
            const correct = q.answer === v
            let cls = 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
            if (chosen && !reveal) cls = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
            if (reveal && correct) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
            if (reveal && chosen && !correct) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'
            return (
              <button key={String(v)} disabled={reveal} onClick={() => onAnswer(v)} className={`rounded-xl border p-3 text-sm font-semibold transition ${cls}`}>
                {v ? 'BENAR' : 'SALAH'}
              </button>
            )
          })}
        </div>
        {reveal && (
          <p className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed dark:bg-slate-800/60">
            <b>Pembahasan ({q.answer ? 'Benar' : 'Salah'}):</b> {q.explanation}
          </p>
        )}
      </div>
    )
  }

  // match
  const m = (answer as Record<number, number>) ?? {}
  const order = matchOrder ?? q.pairs.map((_, i) => i)
  return (
    <div className="space-y-3">
      <p className="font-medium leading-relaxed">{q.question}</p>
      <div className="space-y-2">
        {q.pairs.map((p, i) => {
          const val = m[i]
          const ok = val === i
          return (
            <div key={i} className={`grid gap-2 rounded-xl border p-3 sm:grid-cols-2 sm:items-center ${reveal ? (ok ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : 'border-rose-400 bg-rose-50 dark:bg-rose-500/10') : 'border-slate-200 dark:border-slate-700'}`}>
              <span className="text-sm font-medium">{i + 1}. {p.left}</span>
              <div>
                <select className="input" disabled={reveal} value={val ?? ''}
                  onChange={(e) => onAnswer({ ...m, [i]: Number(e.target.value) })}>
                  <option value="" disabled>Pilih pasangan…</option>
                  {order.map((r) => (
                    <option key={r} value={r}>{q.pairs[r].right}</option>
                  ))}
                </select>
                {reveal && !ok && <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">Jawaban tepat: {p.right}</p>}
              </div>
            </div>
          )
        })}
      </div>
      {reveal && q.explanation && (
        <p className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed dark:bg-slate-800/60"><b>Pembahasan:</b> {q.explanation}</p>
      )}
    </div>
  )
}

function Stimulus({ text }: { text: string }) {
  const code = /[{};]\s*\n/.test(text)
  return (
    <div className={`rounded-xl border-l-4 border-amber-400 bg-amber-50 p-3 text-sm leading-relaxed dark:bg-amber-500/10 ${code ? 'whitespace-pre-wrap font-mono text-[13px]' : 'whitespace-pre-line'}`}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">Stimulus</span>
      {text}
    </div>
  )
}
