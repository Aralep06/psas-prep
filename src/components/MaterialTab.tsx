import { Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useProgress } from '../hooks/useProgress'
import type { Subject } from '../types'
import { Pill, ProgressBar, Section, shuffle } from './ui'

export function MaterialTab({ subject }: { subject: Subject }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_420px]">
      <Section title="Peta Konsep Ringkas">
        <div className="space-y-2">
          {subject.summary.map((sec, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">{i + 1}</span>
                <span className="flex-1 font-medium">{sec.title}</span>
                <ChevronRight className={`h-4 w-4 transition ${open === i ? 'rotate-90' : ''}`} />
              </button>
              {open === i && (
                <div className="border-t border-slate-200 p-4 dark:border-slate-800">
                  <ul className="space-y-2 text-sm leading-relaxed">
                    {sec.points.map((p, j) => (
                      <li key={j} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" /><span className="whitespace-pre-line">{p}</span></li>
                    ))}
                  </ul>
                  {sec.note && (
                    <p className="mt-3 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"><Lightbulb className="h-4 w-4 shrink-0" />{sec.note}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        {subject.sourceNote && <p className="mt-4 text-xs text-slate-500">{subject.sourceNote}</p>}
      </Section>
      <Flashcards subject={subject} />
    </div>
  )
}

function Flashcards({ subject }: { subject: Subject }) {
  const { get, setKnown } = useProgress()
  const known = get(subject.id).knownCards
  const [order, setOrder] = useState(() => subject.flashcards.map((_, i) => i))
  const [onlyUnknown, setOnlyUnknown] = useState(false)
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const deck = useMemo(() => order.filter((i) => !onlyUnknown || !known[i]), [order, onlyUnknown, known])
  const idx = deck[Math.min(pos, deck.length - 1)]
  const card = idx !== undefined ? subject.flashcards[idx] : null
  const knownCount = subject.flashcards.filter((_, i) => known[i]).length

  const go = (d: number) => { setFlipped(false); setPos((p) => (deck.length ? (p + d + deck.length) % deck.length : 0)) }

  return (
    <Section title="Flashcards" right={<span className="text-xs text-slate-500">Hafal {knownCount}/{subject.flashcards.length}</span>}>
      <ProgressBar value={(knownCount / Math.max(1, subject.flashcards.length)) * 100} color="bg-emerald-500" className="mb-3" />
      <div className="mb-3 flex flex-wrap gap-2">
        <Pill onClick={() => { setOrder(shuffle(order)); setPos(0); setFlipped(false) }}><Shuffle className="mr-1 inline h-3 w-3" />Acak</Pill>
        <Pill active={onlyUnknown} onClick={() => { setOnlyUnknown(!onlyUnknown); setPos(0); setFlipped(false) }}>Hanya yang belum hafal</Pill>
      </div>
      {card ? (
        <>
          <div className="flip h-64 cursor-pointer select-none" onClick={() => setFlipped(!flipped)}>
            <div className={`flip-inner h-full ${flipped ? 'flipped' : ''}`}>
              <div className="flip-face flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-center text-white shadow-lg">
                <span className="mb-2 text-xs uppercase tracking-widest opacity-75">Istilah / Pertanyaan</span>
                <p className="text-lg font-semibold leading-snug">{card.front}</p>
                <span className="absolute bottom-3 text-xs opacity-75">Ketuk untuk membalik</span>
              </div>
              <div className="flip-face flip-back flex flex-col items-center justify-center overflow-y-auto rounded-2xl border-2 border-indigo-200 bg-white p-6 text-center dark:border-indigo-500/30 dark:bg-slate-900">
                <span className="mb-2 text-xs uppercase tracking-widest text-indigo-500">Jawaban</span>
                <p className="text-sm leading-relaxed whitespace-pre-line">{card.back}</p>
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button className="btn-ghost" onClick={() => go(-1)}><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-xs text-slate-500">{Math.min(pos, deck.length - 1) + 1} / {deck.length}</span>
            <button className="btn-ghost" onClick={() => go(1)}><ChevronRight className="h-4 w-4" /></button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button className="btn-ghost" onClick={() => { setKnown(subject.id, idx, false); go(1) }}><RotateCcw className="h-4 w-4" /> Ulangi lagi</button>
            <button className="btn bg-emerald-600 text-white hover:bg-emerald-500" onClick={() => { setKnown(subject.id, idx, true); go(1) }}><Check className="h-4 w-4" /> Sudah hafal</button>
          </div>
        </>
      ) : (
        <p className="rounded-xl bg-emerald-50 p-6 text-center text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">Semua kartu sudah kamu hafal. Mantap! Matikan filter untuk mengulang.</p>
      )}
    </Section>
  )
}
