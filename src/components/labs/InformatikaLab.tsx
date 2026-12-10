import { useState } from 'react'
import { Pill, Section } from '../ui'
import { CaseSimulator, type CaseItem } from './common'

type Gate = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR'
const GATES: Gate[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR']
const evalGate = (g: Gate, a: number, b: number) => {
  switch (g) {
    case 'AND': return a & b
    case 'OR': return a | b
    case 'NOT': return a ? 0 : 1
    case 'NAND': return (a & b) ? 0 : 1
    case 'NOR': return (a | b) ? 0 : 1
    case 'XOR': return a ^ b
  }
}
const DESC: Record<Gate, string> = {
  AND: 'Output 1 hanya jika SEMUA input 1 (A·B).',
  OR: 'Output 1 jika MINIMAL SATU input 1 (A+B).',
  NOT: 'Membalik input: 1 → 0, 0 → 1 (A̅).',
  NAND: 'Kebalikan AND: output 0 hanya jika semua input 1.',
  NOR: 'Kebalikan OR: output 1 hanya jika semua input 0.',
  XOR: 'Output 1 jika input BERBEDA (A⊕B).',
}

function Bit({ v, onClick, label }: { v: number; onClick?: () => void; label: string }) {
  return (
    <button onClick={onClick} className={`flex h-14 w-14 flex-col items-center justify-center rounded-xl font-mono text-xl font-bold transition ${v ? 'bg-amber-400 text-amber-950 shadow-[0_0_20px] shadow-amber-400/60' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>
      {v}<span className="text-[10px] font-sans font-medium">{label}</span>
    </button>
  )
}

function GateSymbol({ g }: { g: Gate }) {
  const bubble = g === 'NAND' || g === 'NOR' || g === 'NOT'
  return (
    <svg viewBox="0 0 120 80" className="h-20 w-28">
      <g className="fill-indigo-100 stroke-indigo-600 dark:fill-indigo-500/20" strokeWidth={3}>
        {g === 'NOT' && <path d="M25 10 L85 40 L25 70 Z" />}
        {(g === 'AND' || g === 'NAND') && <path d="M20 10 H55 A30 30 0 0 1 55 70 H20 Z" />}
        {(g === 'OR' || g === 'NOR' || g === 'XOR') && <path d="M20 10 Q60 10 90 40 Q60 70 20 70 Q40 40 20 10 Z" />}
        {g === 'XOR' && <path d="M10 10 Q30 40 10 70" fill="none" />}
        {bubble && <circle cx={g === 'NOT' ? 92 : g === 'NAND' ? 92 : 97} cy={40} r={6} />}
      </g>
    </svg>
  )
}

function LogicSim() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)
  const [c, setC] = useState(1)
  const [g, setG] = useState<Gate>('AND')
  const out = evalGate(g, a, b)
  // rangkaian kombinasi: Y = (A AND B) OR (NOT C)
  const and = a & b, notc = c ? 0 : 1, y = and | notc
  return (
    <Section title="Simulator Gerbang Logika (real-time)">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex flex-wrap gap-1.5">{GATES.map((x) => <Pill key={x} active={g === x} onClick={() => setG(x)}>{x}</Pill>)}</div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-2"><Bit v={a} label="A" onClick={() => setA(a ? 0 : 1)} />{g !== 'NOT' && <Bit v={b} label="B" onClick={() => setB(b ? 0 : 1)} />}</div>
            <GateSymbol g={g} />
            <div className={`flex h-16 w-16 items-center justify-center rounded-full font-mono text-2xl font-bold transition ${out ? 'bg-emerald-500 text-white shadow-[0_0_24px] shadow-emerald-500/60' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>{out}</div>
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{DESC[g]}</p>
          <table className="mt-3 w-full text-center font-mono text-sm">
            <thead><tr className="border-b border-slate-200 dark:border-slate-700"><th>A</th>{g !== 'NOT' && <th>B</th>}<th>{g}</th></tr></thead>
            <tbody>
              {(g === 'NOT' ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]]).map(([x, z]) => {
                const cur = x === a && (g === 'NOT' || z === b)
                return <tr key={`${x}${z}`} className={cur ? 'bg-indigo-50 font-bold dark:bg-indigo-500/10' : ''}><td>{x}</td>{g !== 'NOT' && <td>{z}</td>}<td>{evalGate(g, x, z)}</td></tr>
              })}
            </tbody>
          </table>
        </div>
        <div>
          <p className="mb-2 font-medium">Rangkaian kombinasi: Y = (A AND B) OR (NOT C)</p>
          <div className="flex items-center gap-2 overflow-x-auto">
            <div className="flex flex-col gap-2"><Bit v={a} label="A" onClick={() => setA(a ? 0 : 1)} /><Bit v={b} label="B" onClick={() => setB(b ? 0 : 1)} /><Bit v={c} label="C" onClick={() => setC(c ? 0 : 1)} /></div>
            <div className="flex flex-col gap-6 text-center text-xs">
              <div className={`rounded-lg border-2 px-3 py-2 font-mono ${and ? 'border-emerald-500' : 'border-slate-300 dark:border-slate-700'}`}>A·B = {and}</div>
              <div className={`rounded-lg border-2 px-3 py-2 font-mono ${notc ? 'border-emerald-500' : 'border-slate-300 dark:border-slate-700'}`}>C̅ = {notc}</div>
            </div>
            <div className="rounded-lg border-2 border-indigo-400 px-3 py-2 font-mono text-xs">OR</div>
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-mono text-xl font-bold ${y ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>{y}</div>
          </div>
          <p className="mt-3 text-sm text-slate-500">Tekan kotak A/B/C untuk mengubah input 0/1. Coba temukan kombinasi yang membuat Y = 0 (jawaban: C = 1 dan A·B = 0).</p>
        </div>
      </div>
    </Section>
  )
}

function Converter() {
  const [val, setVal] = useState('202')
  const [base, setBase] = useState(10)
  const clean = val.trim().toUpperCase()
  const validChars = '0123456789ABCDEF'.slice(0, base)
  const valid = clean.length > 0 && clean.length <= 12 && [...clean].every((ch) => validChars.includes(ch))
  const n = valid ? parseInt(clean, base) : NaN
  const steps: string[] = []
  if (valid && n > 0) {
    let x = n
    while (x > 0 && steps.length < 40) { steps.push(`${x} ÷ 2 = ${Math.floor(x / 2)} sisa ${x % 2}`); x = Math.floor(x / 2) }
  }
  const placeVal = valid && base !== 10 ? [...clean].map((ch, i) => `${parseInt(ch, base)}×${base}^${clean.length - 1 - i}`).join(' + ') : ''
  return (
    <Section title="Konverter Bilangan (dengan langkah)">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">{[[2, 'Biner'], [8, 'Oktal'], [10, 'Desimal'], [16, 'Heksadesimal']].map(([b, l]) => <Pill key={b} active={base === b} onClick={() => setBase(b as number)}>{l as string}</Pill>)}</div>
          <input className="input font-mono text-lg" value={val} onChange={(e) => setVal(e.target.value)} placeholder="Masukkan bilangan" />
          {!valid && <p className="text-sm text-rose-600">Digit tidak valid untuk basis {base} (maks. 12 digit).</p>}
          {valid && (
            <div className="grid grid-cols-2 gap-2 font-mono text-sm">
              {[[2, 'BIN'], [8, 'OKT'], [10, 'DES'], [16, 'HEKS']].map(([b, l]) => (
                <div key={b} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"><span className="text-xs text-slate-500">{l} ({b})</span><p className="break-all text-base font-bold">{n.toString(b as number).toUpperCase()}</p></div>
              ))}
            </div>
          )}
        </div>
        <div className="text-sm">
          {valid && base !== 10 && <p className="mb-2"><b>Ke desimal (nilai tempat):</b> {placeVal} = <b>{n}</b></p>}
          {valid && n > 0 && (
            <>
              <p className="mb-1 font-medium">Desimal → biner (bagi 2, baca sisa dari bawah):</p>
              <ol className="max-h-56 overflow-y-auto rounded-xl bg-slate-50 p-3 font-mono text-xs dark:bg-slate-800/50">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
              <p className="mt-2">Hasil: <b className="font-mono">{n.toString(2)}₂</b> · Heksa: kelompokkan biner per 4 bit → <b className="font-mono">{n.toString(2).padStart(Math.ceil(n.toString(2).length / 4) * 4, '0').match(/.{4}/g)?.join(' ')}</b> = <b className="font-mono">{n.toString(16).toUpperCase()}₁₆</b></p>
            </>
          )}
        </div>
      </div>
    </Section>
  )
}

const LICENSE_CASES: CaseItem[] = [
  { title: 'Kode sumber bebas dimodifikasi', story: 'Dina mengunduh aplikasi pengolah dokumen yang kode sumbernya dapat dilihat, dimodifikasi, dan disebarluaskan kembali sesuai lisensi GPL.', steps: [
    { prompt: 'Jenis lisensinya…', options: [
      { text: 'Open Source', ok: true, why: 'Ciri utama open source: kode sumber terbuka dan boleh dimodifikasi/didistribusikan sesuai ketentuan lisensi.' },
      { text: 'Proprietary', ok: false, why: 'Proprietary menutup kode sumber dan membatasi penggunaan.' },
      { text: 'Shareware', ok: false, why: 'Shareware adalah versi uji coba/terbatas, kode sumber tidak dibuka.' },
    ] },
  ] },
  { title: 'Masa uji coba 30 hari', story: 'Sebuah aplikasi edit video bisa dipakai gratis 30 hari dengan fitur terbatas, setelah itu harus membeli lisensi.', steps: [
    { prompt: 'Jenis lisensinya…', options: [
      { text: 'Shareware', ok: true, why: 'Shareware: dibagikan gratis untuk dicoba dalam waktu/fitur terbatas, lalu berbayar.' },
      { text: 'Freeware', ok: false, why: 'Freeware gratis tanpa batas waktu (tetapi kode sumber tertutup).' },
      { text: 'Creative Commons', ok: false, why: 'CC umumnya untuk karya kreatif (gambar, musik, tulisan), bukan masa uji coba software.' },
    ] },
  ] },
  { title: 'Foto dengan lisensi CC BY-NC', story: 'Raka menemukan foto berlisensi CC BY-NC dan ingin memakainya untuk poster tugas sekolah (nonkomersial).', steps: [
    { prompt: 'Yang wajib dilakukan Raka…', options: [
      { text: 'Mencantumkan nama pembuat (atribusi) dan tidak menggunakannya untuk tujuan komersial', ok: true, why: 'BY = wajib atribusi; NC = NonCommercial.' },
      { text: 'Menjual poster tersebut tanpa izin', ok: false, why: 'NC melarang penggunaan komersial.' },
      { text: 'Menghapus nama pembuat agar terlihat rapi', ok: false, why: 'BY mewajibkan atribusi.' },
    ] },
  ] },
  { title: 'Software bajakan', story: 'Teman menawarkan aplikasi desain proprietary versi "crack" gratis.', steps: [
    { prompt: 'Sikap etis dan legal…', options: [
      { text: 'Menolak dan memilih alternatif legal (versi edukasi, freeware, atau open source)', ok: true, why: 'Memakai software bajakan melanggar hak cipta (UU No. 28/2014) dan berisiko malware.' },
      { text: 'Memakai karena hanya untuk belajar', ok: false, why: 'Tujuan belajar tidak menghapus pelanggaran hak cipta.' },
    ] },
  ] },
  { title: 'Pesan "hadiah" mencurigakan', story: 'Kamu menerima pesan: "Selamat! Anda menang hadiah, klik tautan ini dan masukkan kode OTP untuk verifikasi."', steps: [
    { prompt: 'Jenis ancaman siber ini…', options: [
      { text: 'Phishing / social engineering', ok: true, why: 'Pelaku memancing korban memberikan data rahasia (OTP) dengan iming-iming hadiah.' },
      { text: 'Hardware failure', ok: false, why: 'Bukan kerusakan perangkat keras.' },
    ] },
    { prompt: 'Tindakan yang tepat…', options: [
      { text: 'Tidak mengklik tautan, tidak memberikan OTP, lalu melaporkan/memblokir nomor', ok: true, why: 'OTP bersifat rahasia dan tidak boleh dibagikan kepada siapa pun.' },
      { text: 'Membagikan OTP karena pengirim terlihat resmi', ok: false, why: 'Lembaga resmi tidak pernah meminta OTP.' },
    ] },
  ] },
  { title: 'Data pribadi bocor', story: 'Sebuah aplikasi belanja membocorkan nama, NIK, dan nomor HP jutaan pengguna karena sistem keamanannya lemah.', steps: [
    { prompt: 'Regulasi yang paling relevan…', options: [
      { text: 'UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)', ok: true, why: 'UU PDP mewajibkan pengendali data menjaga keamanan data dan memberi notifikasi kegagalan pelindungan.' },
      { text: 'UU tentang Lalu Lintas', ok: false, why: 'Tidak relevan.' },
    ] },
  ] },
]

export function InformatikaLab() {
  return (
    <div className="space-y-4">
      <LogicSim />
      <Converter />
      <CaseSimulator title="Kuis Studi Kasus Lisensi Software & Etika Digital" cases={LICENSE_CASES} />
    </div>
  )
}
