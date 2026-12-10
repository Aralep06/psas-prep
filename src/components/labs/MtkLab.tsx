import { useMemo, useState } from 'react'
import { Pill, Section } from '../ui'

const fmt = (v: number, d = 2) => (Number.isFinite(v) ? Number(v.toFixed(d)).toString() : '–')
const sgn = (v: number) => (v < 0 ? `− ${fmt(-v)}` : `+ ${fmt(v)}`)
const shift = (name: string, v: number) => (v === 0 ? name : `${name} ${v < 0 ? '+' : '−'} ${fmt(Math.abs(v))}`)
const lineEq = (m: number, c: number) => `y = ${Math.abs(m) < 1e-9 ? '' : `${fmt(m) === '1' ? '' : fmt(m) === '-1' ? '−' : fmt(m)}x `}${Math.abs(m) < 1e-9 ? fmt(c) : Math.abs(c) < 1e-9 ? '' : sgn(c)}`.trim()
const sq = (v: number, name: string) => (v === 0 ? `${name}²` : `(${name} ${v < 0 ? '+' : '−'} ${fmt(Math.abs(v))})²`)

function Num({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <label className="block text-xs font-medium text-slate-500">
      {label}
      <input type="number" step={step} className="input mt-1" value={Number.isNaN(value) ? '' : value} onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))} />
    </label>
  )
}

function CircleVisualizer() {
  const [mode, setMode] = useState<'pusat' | 'umum'>('pusat')
  const [a, setA] = useState(2), [b, setB] = useState(-1), [r0, setR] = useState(3)
  const [A, setAA] = useState(-4), [B, setBB] = useState(2), [C, setCC] = useState(-4)
  const [px, setPx] = useState(6), [py, setPy] = useState(2)
  const [lm, setLm] = useState(1), [lc, setLc] = useState(1)
  const [gm, setGm] = useState(2)
  const [show, setShow] = useState({ point: true, line: true, grad: false })

  const cx = mode === 'pusat' ? a : -A / 2
  const cy = mode === 'pusat' ? b : -B / 2
  const r2 = mode === 'pusat' ? r0 * r0 : (A * A) / 4 + (B * B) / 4 - C
  const valid = r2 > 0
  const r = Math.sqrt(Math.max(r2, 0))

  // titik
  const K = (px - cx) ** 2 + (py - cy) ** 2 - r2
  const pos = Math.abs(K) < 1e-9 ? 'pada' : K < 0 ? 'di dalam' : 'di luar'
  const d = Math.hypot(px - cx, py - cy)
  const tangentPts = pos === 'di luar' && valid ? (() => {
    const th = Math.atan2(py - cy, px - cx), al = Math.acos(r / d)
    return [th + al, th - al].map((t) => ({ x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) }))
  })() : []
  const lineThrough = (x1: number, y1: number, x2: number, y2: number) => {
    if (Math.abs(x2 - x1) < 1e-9) return `x = ${fmt(x1)}`
    const m = (y2 - y1) / (x2 - x1)
    return lineEq(m, y1 - m * x1)
  }

  // garis y = mx + c
  const qa = 1 + lm * lm, qb = 2 * (-cx + lm * (lc - cy)), qc = cx * cx + (lc - cy) ** 2 - r2
  const D = qb * qb - 4 * qa * qc
  const lineStatus = Math.abs(D) < 1e-9 ? 'menyinggung (D = 0)' : D > 0 ? 'memotong di dua titik (D > 0)' : 'tidak memotong (D < 0)'

  // garis singgung bergradien m
  const k = r * Math.sqrt(1 + gm * gm)

  const R = Math.min(40, Math.max(6, Math.abs(cx) + r + 1, Math.abs(cy) + r + 1, show.point ? Math.max(Math.abs(px), Math.abs(py)) + 1 : 0))
  const S = 300 / R
  const X = (x: number) => 300 + x * S
  const Y = (y: number) => 300 - y * S
  const seg = (m: number, c: number) => <line x1={X(-R)} y1={Y(m * -R + c)} x2={X(R)} y2={Y(m * R + c)} />

  return (
    <Section title="Visualizer Persamaan Lingkaran" right={
      <div className="flex gap-1"><Pill active={mode === 'pusat'} onClick={() => setMode('pusat')}>Pusat & jari-jari</Pill><Pill active={mode === 'umum'} onClick={() => setMode('umum')}>Bentuk umum</Pill></div>
    }>
      <div className="grid gap-4 lg:grid-cols-[1fr_minmax(0,520px)]">
        <div className="space-y-4 text-sm">
          {mode === 'pusat' ? (
            <div className="grid grid-cols-3 gap-2"><Num label="a (pusat x)" value={a} onChange={setA} /><Num label="b (pusat y)" value={b} onChange={setB} /><Num label="r" value={r0} onChange={(v) => setR(Math.abs(v))} /></div>
          ) : (
            <div className="grid grid-cols-3 gap-2"><Num label="A" value={A} onChange={setAA} /><Num label="B" value={B} onChange={setBB} /><Num label="C" value={C} onChange={setCC} /></div>
          )}
          <div className="rounded-xl bg-slate-50 p-3 font-mono text-xs leading-relaxed dark:bg-slate-800/50">
            {valid ? (<>
              <p>{sq(cx, 'x')} + {sq(cy, 'y')} = {fmt(r2)}</p>
              <p>x² + y² {sgn(-2 * cx)}x {sgn(-2 * cy)}y {sgn(cx * cx + cy * cy - r2)} = 0</p>
              <p className="mt-1 font-sans">Pusat <b>({fmt(cx)}, {fmt(cy)})</b>, jari-jari <b>r = {fmt(r, 3)}</b>{mode === 'umum' && <> · r = √(¼A² + ¼B² − C) = √{fmt(r2)}</>}</p>
            </>) : <p className="font-sans text-rose-600">¼A² + ¼B² − C ≤ 0 → bukan lingkaran nyata.</p>}
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <label className="flex items-center gap-2 font-medium"><input type="checkbox" className="accent-indigo-600" checked={show.point} onChange={(e) => setShow({ ...show, point: e.target.checked })} /> Kedudukan titik & garis singgung melalui titik</label>
            <div className="grid grid-cols-2 gap-2"><Num label="x₁" value={px} onChange={setPx} /><Num label="y₁" value={py} onChange={setPy} /></div>
            <p className="text-xs">K = ({shift(fmt(px), cx)})² + ({shift(fmt(py), cy)})² − {fmt(r2)} = <b>{fmt(K)}</b> → titik <b>{pos}</b> lingkaran.</p>
            {pos === 'pada' && <p className="text-xs">Garis singgung: ({fmt(px - cx)})({shift('x', cx)}) + ({fmt(py - cy)})({shift('y', cy)}) = {fmt(r2)}</p>}
            {tangentPts.length === 2 && <p className="text-xs">Dua garis singgung dari titik luar: <b>{lineThrough(px, py, tangentPts[0].x, tangentPts[0].y)}</b> dan <b>{lineThrough(px, py, tangentPts[1].x, tangentPts[1].y)}</b></p>}
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <label className="flex items-center gap-2 font-medium"><input type="checkbox" className="accent-indigo-600" checked={show.line} onChange={(e) => setShow({ ...show, line: e.target.checked })} /> Kedudukan garis y = mx + c</label>
            <div className="grid grid-cols-2 gap-2"><Num label="m" value={lm} onChange={setLm} step={0.5} /><Num label="c" value={lc} onChange={setLc} /></div>
            <p className="text-xs">Substitusi → {fmt(qa)}x² {sgn(qb)}x {sgn(qc)} = 0; D = b² − 4ac = <b>{fmt(D)}</b> → garis <b>{lineStatus}</b>.</p>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <label className="flex items-center gap-2 font-medium"><input type="checkbox" className="accent-indigo-600" checked={show.grad} onChange={(e) => setShow({ ...show, grad: e.target.checked })} /> Garis singgung bergradien m</label>
            <Num label="m" value={gm} onChange={setGm} step={0.5} />
            <p className="text-xs">{shift('y', cy)} = {fmt(gm)}({shift('x', cx)}) ± {fmt(r)}√(1 + {fmt(gm * gm)}) → <b>{lineEq(gm, cy - gm * cx + k)}</b> dan <b>{lineEq(gm, cy - gm * cx - k)}</b></p>
          </div>
        </div>

        <svg viewBox="0 0 600 600" className="w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
          <g className="stroke-slate-100 dark:stroke-slate-800" strokeWidth={1}>
            {Array.from({ length: 2 * Math.ceil(R) + 1 }, (_, i) => i - Math.ceil(R)).map((t) => (
              <g key={t}><line x1={X(t)} y1={0} x2={X(t)} y2={600} /><line x1={0} y1={Y(t)} x2={600} y2={Y(t)} /></g>
            ))}
          </g>
          <g className="stroke-slate-400" strokeWidth={1.5}><line x1={0} y1={300} x2={600} y2={300} /><line x1={300} y1={0} x2={300} y2={600} /></g>
          <text x={590} y={292} className="fill-slate-400 text-[12px]" textAnchor="end">x</text>
          <text x={308} y={14} className="fill-slate-400 text-[12px]">y</text>
          {valid && <>
            <circle cx={X(cx)} cy={Y(cy)} r={r * S} className="fill-indigo-500/10 stroke-indigo-500" strokeWidth={2.5} />
            <circle cx={X(cx)} cy={Y(cy)} r={4} className="fill-indigo-600" />
            <text x={X(cx) + 6} y={Y(cy) - 6} className="fill-indigo-600 text-[12px] font-semibold">({fmt(cx)}, {fmt(cy)})</text>
          </>}
          {show.line && <g className="stroke-amber-500" strokeWidth={2}>{seg(lm, lc)}</g>}
          {show.grad && valid && <g className="stroke-emerald-500" strokeWidth={2} strokeDasharray="6 4">{seg(gm, cy - gm * cx + k)}{seg(gm, cy - gm * cx - k)}</g>}
          {show.point && <>
            {pos === 'pada' && valid && (Math.abs(py - cy) < 1e-9
              ? <line x1={X(px)} y1={0} x2={X(px)} y2={600} className="stroke-rose-500" strokeWidth={2} />
              : <g className="stroke-rose-500" strokeWidth={2}>{seg(-(px - cx) / (py - cy), py + ((px - cx) / (py - cy)) * px)}</g>)}
            {tangentPts.map((t, i) => {
              const dx = t.x - px, dy = t.y - py, L = Math.hypot(dx, dy) || 1
              return <line key={i} x1={X(px - (dx / L) * 2 * R)} y1={Y(py - (dy / L) * 2 * R)} x2={X(px + (dx / L) * 3 * R)} y2={Y(py + (dy / L) * 3 * R)} className="stroke-rose-500" strokeWidth={2} />
            })}
            {tangentPts.map((t, i) => <circle key={`t${i}`} cx={X(t.x)} cy={Y(t.y)} r={4} className="fill-rose-500" />)}
            <circle cx={X(px)} cy={Y(py)} r={5} className="fill-rose-600" />
            <text x={X(px) + 6} y={Y(py) - 6} className="fill-rose-600 text-[12px] font-semibold">P({fmt(px)}, {fmt(py)})</text>
          </>}
        </svg>
      </div>
    </Section>
  )
}

const fact = (n: number): bigint => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f }
const expand = (n: number, stop = 1) => (n <= stop ? String(Math.max(n, 1)) : Array.from({ length: Math.min(n - stop, 8) }, (_, i) => n - i).join(' × ') + (n - stop > 8 ? ' × …' : stop > 1 ? ` × ${stop}!` : ''))

function CountingCalculator() {
  const [n, setN] = useState(7)
  const [r, setR] = useState(3)
  const [word, setWord] = useState('MATEMATIKA')
  const nn = Math.max(0, Math.min(60, Math.floor(n)))
  const rr = Math.max(0, Math.min(nn, Math.floor(r)))
  const P = fact(nn) / fact(nn - rr)
  const Cc = P / fact(rr)
  const letters = word.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 30)
  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const ch of letters) m[ch] = (m[ch] ?? 0) + 1
    return Object.entries(m).filter(([, v]) => v > 1)
  }, [letters])
  const same = counts.reduce((acc, [, v]) => acc * fact(v), 1n)
  const permSame = fact(letters.length) / same

  return (
    <Section title="Kalkulator Kaidah Pencacahan (langkah demi langkah)">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2"><Num label="n (banyak unsur)" value={n} onChange={setN} /><Num label="r (yang diambil)" value={r} onChange={setR} /></div>
          <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <p><b>Faktorial</b>: {nn}! = {expand(nn)} = <b>{fact(nn).toLocaleString('id-ID')}</b></p>
            <p><b>Permutasi</b> (urutan diperhatikan): P({nn},{rr}) = {nn}! / ({nn}−{rr})! = {rr === 0 ? '1' : Array.from({ length: rr }, (_, i) => nn - i).join(' × ')} = <b>{P.toLocaleString('id-ID')}</b></p>
            <p><b>Kombinasi</b> (urutan tidak diperhatikan): C({nn},{rr}) = {nn}! / ({rr}! · ({nn}−{rr})!) = {P.toLocaleString('id-ID')} / {fact(rr).toLocaleString('id-ID')} = <b>{Cc.toLocaleString('id-ID')}</b></p>
            <p><b>Permutasi siklis</b> {nn} unsur: ({nn} − 1)! = <b>{fact(Math.max(nn - 1, 0)).toLocaleString('id-ID')}</b></p>
          </div>
          <p className="text-xs text-slate-500">Ingat: pilih <b>permutasi</b> jika posisi/jabatan berbeda (ketua-sekretaris), <b>kombinasi</b> jika hanya memilih anggota/tim.</p>
        </div>
        <div className="space-y-3 text-sm">
          <label className="block text-xs font-medium text-slate-500">Permutasi unsur sama: ketik kata
            <input className="input mt-1 uppercase" value={word} onChange={(e) => setWord(e.target.value)} />
          </label>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <p>Jumlah huruf n = <b>{letters.length}</b></p>
            <p>Huruf berulang: {counts.length ? counts.map(([c, v]) => `${c} = ${v}`).join(', ') : 'tidak ada'}</p>
            <p className="mt-1">P = {letters.length}! / {counts.length ? counts.map(([, v]) => `${v}!`).join(' · ') : '1'} = {fact(letters.length).toLocaleString('id-ID')} / {same.toLocaleString('id-ID')} = <b>{permSame.toLocaleString('id-ID')}</b> susunan</p>
          </div>
          <DiceSim />
        </div>
      </div>
    </Section>
  )
}

function DiceSim() {
  const [target, setTarget] = useState(7)
  const [trials, setTrials] = useState(360)
  const [hits, setHits] = useState<number | null>(null)
  const ways = Array.from({ length: 6 }, (_, i) => i + 1).flatMap((x) => Array.from({ length: 6 }, (_, j) => x + j + 1)).filter((s) => s === target).length
  const roll = () => {
    let h = 0
    for (let i = 0; i < trials; i++) if (Math.ceil(Math.random() * 6) + Math.ceil(Math.random() * 6) === target) h++
    setHits(h)
  }
  return (
    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <p className="mb-2 font-medium">Simulasi dua dadu & frekuensi harapan</p>
      <div className="grid grid-cols-2 gap-2"><Num label="Jumlah mata dadu" value={target} onChange={(v) => setTarget(Math.max(2, Math.min(12, v)))} /><Num label="Banyak lemparan" value={trials} onChange={(v) => setTrials(Math.max(1, Math.min(100000, v)))} /></div>
      <p className="mt-2 text-xs">P(jumlah {target}) = {ways}/36 → Frekuensi harapan Fh = P × n = {ways}/36 × {trials} = <b>{fmt((ways / 36) * trials)}</b></p>
      <button className="btn-primary mt-2 w-full" onClick={roll}>Lempar {trials}×</button>
      {hits !== null && <p className="mt-2 text-xs">Hasil simulasi: muncul <b>{hits}</b> kali (frekuensi relatif {fmt(hits / trials, 3)} vs peluang teoretis {fmt(ways / 36, 3)}).</p>}
    </div>
  )
}

export function MtkLab() {
  return (
    <div className="space-y-4">
      <CircleVisualizer />
      <CountingCalculator />
    </div>
  )
}
