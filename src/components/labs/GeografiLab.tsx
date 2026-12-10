import { useState } from 'react'
import { Pill, Section } from '../ui'
import { CaseSimulator, type CaseItem } from './common'

const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString('id-ID', { maximumFractionDigits: d }) : '–')

function N({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-xs font-medium text-slate-500">{label}
      <input type="number" min={0} className="input mt-1" value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value)))} />
    </label>
  )
}

const PRESETS = [
  { name: 'Contoh 1 (materi)', P: [100000, 200000, 500000], d: [20, 30, 40] },
  { name: 'Contoh 2 (materi)', P: [20000, 20000, 30000], d: [50, 10, 100] },
]

function Gravity() {
  const [P, setP] = useState([100000, 200000, 500000])
  const [d, setD] = useState([20, 30, 40]) // AB, AC, BC
  const names = ['A', 'B', 'C']
  const pairs = [[0, 1, 0], [0, 2, 1], [1, 2, 2]].map(([i, j, k]) => ({ label: `${names[i]}–${names[j]}`, I: d[k] > 0 ? (P[i] * P[j]) / d[k] ** 2 : 0, i, j, k }))
  const max = Math.max(...pairs.map((p) => p.I), 1)
  const best = pairs.reduce((a, b) => (b.I > a.I ? b : a))
  const pos = [[60, 200], [300, 200], [180, 40]]
  return (
    <Section title="Kalkulator Interaksi Wilayah (Model Gravitasi W.J. Reilly)" right={<div className="flex gap-1">{PRESETS.map((p) => <Pill key={p.name} onClick={() => { setP(p.P); setD(p.d) }}>{p.name}</Pill>)}</div>}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <p className="rounded-xl bg-slate-50 p-3 font-mono text-xs dark:bg-slate-800/50">I<sub>AB</sub> = k · (P<sub>A</sub> · P<sub>B</sub>) / d<sub>AB</sub>²  (k dianggap 1)</p>
          <div className="grid grid-cols-3 gap-2">{names.map((n, i) => <N key={n} label={`Penduduk ${n}`} value={P[i]} onChange={(v) => setP(P.map((x, k) => (k === i ? v : x)))} />)}</div>
          <div className="grid grid-cols-3 gap-2">{['A–B', 'A–C', 'B–C'].map((n, i) => <N key={n} label={`Jarak ${n} (km)`} value={d[i]} onChange={(v) => setD(d.map((x, k) => (k === i ? v : x)))} />)}</div>
          <ul className="space-y-1">
            {pairs.map((p) => (
              <li key={p.label} className={`rounded-lg p-2 ${p === best ? 'bg-emerald-50 font-semibold dark:bg-emerald-500/10' : ''}`}>
                I<sub>{p.label}</sub> = ({fmt(P[p.i], 0)} × {fmt(P[p.j], 0)}) / {d[p.k]}² = <b>{fmt(p.I, 0)}</b>
              </li>
            ))}
          </ul>
          <p>Interaksi terkuat: <b>{best.label}</b>. Semakin besar penduduk dan semakin dekat jarak, semakin kuat interaksi.</p>
        </div>
        <svg viewBox="0 0 360 250" className="w-full">
          {pairs.map((p) => (
            <line key={p.label} x1={pos[p.i][0]} y1={pos[p.i][1]} x2={pos[p.j][0]} y2={pos[p.j][1]} strokeWidth={2 + (p.I / max) * 14} className={p === best ? 'stroke-emerald-500' : 'stroke-slate-300 dark:stroke-slate-600'} strokeLinecap="round" />
          ))}
          {pairs.map((p) => (
            <text key={`t${p.label}`} x={(pos[p.i][0] + pos[p.j][0]) / 2} y={(pos[p.i][1] + pos[p.j][1]) / 2 - 10} textAnchor="middle" className="fill-slate-500 text-[11px]">{d[p.k]} km</text>
          ))}
          {names.map((n, i) => {
            const r = 12 + 18 * Math.sqrt(P[i] / Math.max(...P, 1))
            return (
              <g key={n}>
                <circle cx={pos[i][0]} cy={pos[i][1]} r={r} className="fill-teal-500/80 stroke-white" strokeWidth={2} />
                <text x={pos[i][0]} y={pos[i][1] + 5} textAnchor="middle" className="fill-white text-[14px] font-bold">{n}</text>
              </g>
            )
          })}
        </svg>
      </div>
    </Section>
  )
}

function BreakingPoint() {
  const [pa, setPa] = useState(20000)
  const [pb, setPb] = useState(80000)
  const [dist, setDist] = useState(90)
  const D = pa > 0 ? dist / (1 + Math.sqrt(pb / pa)) : 0
  const ratio = dist > 0 ? D / dist : 0
  return (
    <Section title="Kalkulator Titik Henti (Breaking Point)">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-3 gap-2"><N label="Penduduk kota A" value={pa} onChange={setPa} /><N label="Penduduk kota B" value={pb} onChange={setPb} /><N label="Jarak A–B (km)" value={dist} onChange={setDist} /></div>
          <p className="rounded-xl bg-slate-50 p-3 font-mono text-xs dark:bg-slate-800/50">D<sub>AB</sub> = d<sub>AB</sub> / (1 + √(P<sub>B</sub>/P<sub>A</sub>)) = {dist} / (1 + √({fmt(pb, 0)}/{fmt(pa, 0)})) = {dist} / (1 + {fmt(Math.sqrt(pb / Math.max(pa, 1)), 3)}) = <b>{fmt(D)} km dari A</b></p>
          <p>Titik henti berada <b>{fmt(D)} km dari kota A</b> atau {fmt(dist - D)} km dari kota B. Titik henti selalu lebih dekat ke kota yang penduduknya lebih kecil, karena daerah pengaruh kota besar lebih luas.</p>
          <p className="text-xs text-slate-500">Kegunaan: menentukan lokasi fasilitas seperti SPBU, sekolah, pasar, atau puskesmas di antara dua wilayah. Coba contoh desa A = 114, desa B = 456, jarak 18 km → 6 km dari desa A.</p>
        </div>
        <svg viewBox="0 0 360 140" className="w-full">
          <line x1={40} y1={70} x2={320} y2={70} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={4} />
          <circle cx={40} cy={70} r={12 + 16 * Math.sqrt(pa / Math.max(pa, pb, 1))} className="fill-sky-500" />
          <circle cx={320} cy={70} r={12 + 16 * Math.sqrt(pb / Math.max(pa, pb, 1))} className="fill-violet-500" />
          <text x={40} y={75} textAnchor="middle" className="fill-white text-[13px] font-bold">A</text>
          <text x={320} y={75} textAnchor="middle" className="fill-white text-[13px] font-bold">B</text>
          <g transform={`translate(${40 + ratio * 280} 0)`}>
            <line x1={0} y1={40} x2={0} y2={100} className="stroke-rose-500" strokeWidth={3} strokeDasharray="4 3" />
            <text x={0} y={30} textAnchor="middle" className="fill-rose-600 text-[12px] font-semibold">titik henti</text>
            <text x={0} y={118} textAnchor="middle" className="fill-slate-500 text-[11px]">{fmt(D, 1)} km</text>
          </g>
        </svg>
      </div>
    </Section>
  )
}

const TATA_RUANG: CaseItem[] = [
  { title: 'Perumahan di bantaran sungai', tag: 'Kawasan rawan bencana', story: 'Pengembang ingin membangun perumahan di sempadan sungai yang setiap tahun banjir. Lahan itu dalam RTRW ditetapkan sebagai kawasan lindung.', steps: [
    { prompt: 'Keputusan tata ruang yang tepat…', options: [
      { text: 'Menolak izin karena tidak sesuai RTRW dan menjadikannya ruang terbuka hijau/kawasan lindung', ok: true, why: 'Pengendalian pemanfaatan ruang memastikan pembangunan sesuai rencana dan berbasis mitigasi bencana.' },
      { text: 'Mengizinkan asalkan rumahnya bertingkat', ok: false, why: 'Tetap melanggar fungsi kawasan lindung dan membahayakan warga.' },
    ] },
    { prompt: 'Asas penataan ruang yang paling relevan…', options: [
      { text: 'Perlindungan kepentingan umum dan keberlanjutan', ok: true, why: 'Melindungi keselamatan warga dan daya dukung lingkungan untuk generasi mendatang.' },
      { text: 'Kebersamaan dan kemitraan', ok: false, why: 'Bukan asas utama yang diuji pada kasus ini.' },
    ] },
  ] },
  { title: 'Pusat pertumbuhan dan wilayah sekitarnya', tag: 'Perroux', story: 'Kawasan industri di sebuah kota besar berkembang pesat. Pemuda terdidik dari kabupaten sekitarnya pindah ke kota, sementara pabrik baru juga dibangun di kabupaten tetangga.', steps: [
    { prompt: 'Perpindahan pemuda terdidik ke kota termasuk…', options: [
      { text: 'Backwash effect', ok: true, why: 'Pusat pertumbuhan menyedot SDM dan modal dari wilayah sekitar.' },
      { text: 'Spread effect', ok: false, why: 'Spread effect adalah penyebaran kemajuan ke wilayah sekitar.' },
    ] },
    { prompt: 'Pembangunan pabrik di kabupaten tetangga yang membuka lapangan kerja termasuk…', options: [
      { text: 'Trickling down / spread effect', ok: true, why: 'Kemajuan merembes ke wilayah belakang (hinterland).' },
      { text: 'Backwash effect', ok: false, why: 'Justru kebalikannya.' },
    ] },
  ] },
  { title: 'Lokasi pabrik pengolahan kayu', tag: 'Teori Weber', story: 'Investor ingin membangun pabrik penggergajian kayu. Bahan bakunya (gelondongan kayu) jauh lebih berat daripada produk jadinya (papan).', steps: [
    { prompt: 'Lokasi optimum menurut Weber…', options: [
      { text: 'Dekat sumber bahan baku', ok: true, why: 'Produk kehilangan berat (indeks material > 1), sehingga biaya angkut minimum jika dekat bahan baku.' },
      { text: 'Dekat pasar', ok: false, why: 'Cocok untuk industri yang produknya bertambah berat (misal minuman kemasan).' },
    ] },
  ] },
  { title: 'Pemindahan ibu kota', tag: 'Geostrategi', story: 'Ibu Kota Nusantara (IKN) dibangun di Kalimantan Timur yang relatif aman dari gempa dan tsunami, memiliki lahan luas, dan berada di tengah wilayah Indonesia.', steps: [
    { prompt: 'Pertimbangan "berada di tengah wilayah dan aman dari bencana" merupakan aspek…', options: [
      { text: 'Geostrategi', ok: true, why: 'Strategi nasional yang memanfaatkan kondisi geografis.' },
      { text: 'Agropolitan', ok: false, why: 'Agropolitan terkait integrasi pertanian–kota.' },
    ] },
    { prompt: 'Tujuan geoekonomi IKN…', options: [
      { text: 'Menciptakan pusat pertumbuhan baru dan mengurangi ketimpangan antarwilayah', ok: true, why: 'Pemerataan pembangunan di luar Jawa.' },
      { text: 'Memindahkan seluruh penduduk Jawa', ok: false, why: 'Bukan tujuan pemindahan ibu kota.' },
    ] },
  ] },
  { title: 'Tahapan desa', tag: 'Desa', story: 'Desa X memiliki administrasi digital, bekerja sama dengan bank, mengembangkan UMKM daring, dan menjadi tujuan wisata yang ramai.', steps: [
    { prompt: 'Desa X tergolong desa…', options: [
      { text: 'Swasembada', ok: true, why: 'Desa maju: potensi dikembangkan optimal, terbuka, dan memakai teknologi modern.' },
      { text: 'Swadaya', ok: false, why: 'Desa swadaya masih tradisional dan terisolasi.' },
      { text: 'Swakarya', ok: false, why: 'Desa swakarya sedang berkembang/transisi.' },
    ] },
  ] },
]

export function GeografiLab() {
  return (
    <div className="space-y-4">
      <Gravity />
      <BreakingPoint />
      <CaseSimulator title="Studi Kasus Tata Ruang & Pusat Pertumbuhan" cases={TATA_RUANG} />
    </div>
  )
}
