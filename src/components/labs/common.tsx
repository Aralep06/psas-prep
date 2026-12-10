import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Shuffle, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Feedback, Section, shuffle } from '../ui'

/* ---------------- Menjodohkan (klik kiri lalu kanan) ---------------- */
export interface Pair { left: string; right: string }

export function MatchingGame({ title, pairs, hint }: { title: string; pairs: Pair[]; hint?: string }) {
  const [seed, setSeed] = useState(0)
  const rightOrder = useMemo(() => shuffle(pairs.map((_, i) => i)), [pairs, seed]) // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState<number | null>(null)
  const [map, setMap] = useState<Record<number, number>>({})
  const [checked, setChecked] = useState(false)
  const used = new Set(Object.values(map))
  const correct = pairs.filter((_, i) => map[i] === i).length
  const PALETTE = ['bg-sky-500', 'bg-violet-500', 'bg-amber-500', 'bg-pink-500', 'bg-teal-500', 'bg-orange-500', 'bg-lime-600', 'bg-fuchsia-500']

  const reset = () => { setMap({}); setSel(null); setChecked(false); setSeed((s) => s + 1) }
  const pickRight = (r: number) => {
    if (checked || sel === null) return
    const next = { ...map }
    for (const k of Object.keys(next)) if (next[+k] === r) delete next[+k]
    next[sel] = r
    setMap(next)
    setSel(null)
  }

  return (
    <Section title={title} right={<button className="btn-ghost !px-3 !py-1 text-xs" onClick={reset}><Shuffle className="h-3 w-3" /> Acak ulang</button>}>
      <p className="mb-3 text-sm text-slate-500">{hint ?? 'Klik istilah di kiri, lalu klik pasangannya di kanan.'}</p>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          {pairs.map((p, i) => {
            const m = map[i]
            const color = m !== undefined ? PALETTE[i % PALETTE.length] : ''
            return (
              <button key={i} onClick={() => !checked && setSel(i)} className={`flex w-full items-center gap-2 rounded-xl border p-3 text-left text-sm transition ${sel === i ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-slate-200 dark:border-slate-700'} ${checked ? (m === i ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-rose-50 dark:bg-rose-500/10') : ''}`}>
                <span className={`h-3 w-3 shrink-0 rounded-full ${color || 'bg-slate-300 dark:bg-slate-600'}`} />
                <span className="flex-1 font-medium">{p.left}</span>
                {checked && (m === i ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-rose-500" />)}
              </button>
            )
          })}
        </div>
        <div className="space-y-2">
          {rightOrder.map((r) => {
            const owner = Object.entries(map).find(([, v]) => v === r)?.[0]
            const color = owner !== undefined ? PALETTE[+owner % PALETTE.length] : ''
            return (
              <button key={r} onClick={() => pickRight(r)} className={`flex w-full items-center gap-2 rounded-xl border border-slate-200 p-3 text-left text-sm transition dark:border-slate-700 ${sel !== null && !used.has(r) ? 'hover:border-indigo-400' : ''}`}>
                <span className={`h-3 w-3 shrink-0 rounded-full ${color || 'bg-slate-300 dark:bg-slate-600'}`} />
                <span className="flex-1">{pairs[r].right}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-primary" disabled={Object.keys(map).length < pairs.length || checked} onClick={() => setChecked(true)}>Periksa</button>
        <button className="btn-ghost" onClick={reset}><RotateCcw className="h-4 w-4" /> Ulangi</button>
      </div>
      {checked && (
        <Feedback ok={correct === pairs.length}>
          <b>Skor {correct}/{pairs.length}.</b>
          <ul className="mt-2 space-y-1">
            {pairs.map((p, i) => <li key={i}><b>{p.left}</b> → {p.right}</li>)}
          </ul>
        </Feedback>
      )}
    </Section>
  )
}

/* ---------------- Simulator kasus bertahap ---------------- */
export interface CaseStep { prompt: string; options: { text: string; ok: boolean; why: string }[] }
export interface CaseItem { title: string; story: string; tag?: string; steps: CaseStep[] }

export function CaseSimulator({ title, cases, intro }: { title: string; cases: CaseItem[]; intro?: string }) {
  const [ci, setCi] = useState(0)
  const [picks, setPicks] = useState<Record<string, number>>({})
  const c = cases[ci]
  const totalSteps = cases.reduce((n, x) => n + x.steps.length, 0)
  const score = Object.entries(picks).filter(([k, v]) => {
    const [a, b] = k.split('-').map(Number)
    return cases[a].steps[b].options[v].ok
  }).length
  const answered = Object.keys(picks).length

  return (
    <Section title={title} right={<span className="chip bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Skor {score}/{answered} · {answered}/{totalSteps} langkah</span>}>
      {intro && <p className="mb-3 text-sm text-slate-500">{intro}</p>}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {cases.map((x, i) => {
          const done = x.steps.every((_, j) => picks[`${i}-${j}`] !== undefined)
          return (
            <button key={i} onClick={() => setCi(i)} className={`rounded-lg px-3 py-1 text-xs font-medium ${i === ci ? 'bg-indigo-600 text-white' : done ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' : 'bg-slate-100 dark:bg-slate-800'}`}>Kasus {i + 1}</button>
          )
        })}
      </div>
      <div className="rounded-xl border-l-4 border-amber-400 bg-amber-50 p-4 dark:bg-amber-500/10">
        <p className="font-semibold">{c.title} {c.tag && <span className="chip ml-1 bg-white/70 dark:bg-slate-900/50">{c.tag}</span>}</p>
        <p className="mt-1 text-sm leading-relaxed">{c.story}</p>
      </div>
      <div className="mt-4 space-y-5">
        {c.steps.map((st, j) => {
          const key = `${ci}-${j}`
          const pick = picks[key]
          return (
            <div key={key}>
              <p className="mb-2 text-sm font-medium">Langkah {j + 1}: {st.prompt}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {st.options.map((o, k) => {
                  const chosen = pick === k
                  const show = pick !== undefined
                  let cls = 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  if (show && o.ok) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
                  else if (show && chosen) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'
                  return (
                    <button key={k} disabled={show} onClick={() => setPicks({ ...picks, [key]: k })} className={`rounded-xl border p-3 text-left text-sm transition ${cls}`}>
                      {o.text}
                      {show && (chosen || o.ok) && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{o.why}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-5 flex justify-between">
        <button className="btn-ghost" disabled={ci === 0} onClick={() => setCi(ci - 1)}><ChevronLeft className="h-4 w-4" /> Kasus sebelumnya</button>
        {ci < cases.length - 1 ? (
          <button className="btn-ghost" onClick={() => setCi(ci + 1)}>Kasus berikutnya <ChevronRight className="h-4 w-4" /></button>
        ) : (
          <button className="btn-ghost" onClick={() => { setPicks({}); setCi(0) }}><RotateCcw className="h-4 w-4" /> Ulangi semua</button>
        )}
      </div>
    </Section>
  )
}

/* ---------------- Klasifikasi pernyataan ke kategori ---------------- */
export interface ClassifyItem { text: string; cat: string; why: string }

export function ClassifyGame({ title, intro, categories, items }: { title: string; intro?: string; categories: string[]; items: ClassifyItem[] }) {
  const [picks, setPicks] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const score = items.filter((it, i) => picks[i] === it.cat).length
  return (
    <Section title={title} right={checked ? <span className="chip bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Skor {score}/{items.length}</span> : undefined}>
      {intro && <p className="mb-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{intro}</p>}
      <div className="space-y-3">
        {items.map((it, i) => {
          const ok = picks[i] === it.cat
          return (
            <div key={i} className={`rounded-xl border p-3 ${checked ? (ok ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : 'border-rose-400 bg-rose-50 dark:bg-rose-500/10') : 'border-slate-200 dark:border-slate-700'}`}>
              <p className="mb-2 text-sm">{i + 1}. {it.text}</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button key={c} disabled={checked} onClick={() => setPicks({ ...picks, [i]: c })} className={`rounded-full border px-3 py-1 text-xs font-medium transition ${picks[i] === c ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800'}`}>{c}</button>
                ))}
              </div>
              {checked && <p className="mt-2 text-xs leading-relaxed">{ok ? '✅' : `❌ Jawaban: ${it.cat}.`} {it.why}</p>}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex gap-2">
        <button className="btn-primary" disabled={checked || Object.keys(picks).length < items.length} onClick={() => setChecked(true)}>Periksa ({Object.keys(picks).length}/{items.length})</button>
        <button className="btn-ghost" onClick={() => { setPicks({}); setChecked(false) }}><RotateCcw className="h-4 w-4" /> Ulangi</button>
      </div>
    </Section>
  )
}
