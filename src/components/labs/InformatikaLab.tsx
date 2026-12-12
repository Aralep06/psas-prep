import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Pill, Section } from '../ui'
import { ClassifyGame } from './common'

/* ================= 1. Simulator LED Arduino ================= */

type Step = { on: boolean; ms: number; label: string }
type LedMode = 'blink' | 'sos' | 'custom'

function stepsFor(mode: LedMode, on: number, off: number): Step[] {
  if (mode !== 'sos') return [{ on: true, ms: on, label: `HIGH · delay(${on})` }, { on: false, ms: off, label: `LOW · delay(${off})` }]
  const s: Step[] = []
  const letter = (dur: number, name: string) => {
    for (let i = 0; i < 3; i++) {
      s.push({ on: true, ms: dur, label: `${name}: ${dur === 200 ? 'titik' : 'garis'} ${i + 1} · HIGH ${dur} ms` })
      s.push({ on: false, ms: 200, label: `${name}: jeda · LOW 200 ms` })
    }
  }
  letter(200, 'S'); s.push({ on: false, ms: 400, label: 'Jeda antarhuruf · 400 ms' })
  letter(600, 'O'); s.push({ on: false, ms: 400, label: 'Jeda antarhuruf · 400 ms' })
  letter(200, 'S'); s.push({ on: false, ms: 1400, label: 'Jeda sebelum diulang · 1400 ms' })
  return s
}

function codeFor(mode: LedMode, pin: number, on: number, off: number) {
  if (mode === 'sos') {
    return `const int LED = ${pin};

void kedip(int lama) {
  digitalWrite(LED, HIGH);
  delay(lama);
  digitalWrite(LED, LOW);
  delay(200);
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) kedip(200); // S
  delay(400);
  for (int i = 0; i < 3; i++) kedip(600); // O
  delay(400);
  for (int i = 0; i < 3; i++) kedip(200); // S
  delay(1400);
}`
  }
  return `const int LED = ${pin};

void setup() {
  pinMode(LED, OUTPUT);   // sekali di awal
}

void loop() {             // diulang terus
  digitalWrite(LED, HIGH);
  delay(${on});
  digitalWrite(LED, LOW);
  delay(${off});
}`
}

function LedSimulator() {
  const [mode, setMode] = useState<LedMode>('blink')
  const [pin, setPin] = useState(13)
  const [on, setOn] = useState(1000)
  const [off, setOff] = useState(1000)
  const [playing, setPlaying] = useState(true)
  const [idx, setIdx] = useState(0)
  const steps = useMemo(() => stepsFor(mode, mode === 'blink' ? 1000 : on, mode === 'blink' ? 1000 : off), [mode, on, off])
  const cur = steps[idx % steps.length]

  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setIdx((i) => (i + 1) % steps.length), cur.ms)
    return () => window.clearTimeout(t)
  }, [idx, playing, steps, cur.ms])

  const pick = (m: LedMode) => { setMode(m); setIdx(0); setPlaying(true); if (m === 'sos') setPin(13) }
  const total = steps.reduce((n, s) => n + s.ms, 0)

  return (
    <Section title="Simulator LED Arduino (Blink & S.O.S.)" right={<span className="text-xs text-slate-500">Satu siklus loop() = {(total / 1000).toLocaleString('id-ID')} detik</span>}>
      <div className="mb-3 flex flex-wrap gap-1.5">
        <Pill active={mode === 'blink'} onClick={() => pick('blink')}>Blink standar</Pill>
        <Pill active={mode === 'sos'} onClick={() => pick('sos')}>Kode S.O.S.</Pill>
        <Pill active={mode === 'custom'} onClick={() => pick('custom')}>Modifikasi sendiri</Pill>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="space-y-3">
          <div className="flex items-center gap-4 rounded-xl bg-slate-900 p-4 text-slate-200">
            <svg viewBox="0 0 60 90" className="h-24 w-16 shrink-0" aria-label={cur.on ? 'LED menyala' : 'LED mati'}>
              {cur.on && <circle cx="30" cy="28" r="26" fill="#ef4444" opacity="0.25" />}
              <path d="M14 30 a16 16 0 0 1 32 0 v22 h-32 z" fill={cur.on ? '#ef4444' : '#7f1d1d'} stroke="#fca5a5" strokeWidth="1.5" />
              <rect x="10" y="52" width="40" height="5" rx="1.5" fill="#94a3b8" />
              <line x1="22" y1="57" x2="22" y2="88" stroke="#cbd5e1" strokeWidth="2.5" />
              <line x1="38" y1="57" x2="38" y2="80" stroke="#cbd5e1" strokeWidth="2.5" />
            </svg>
            <div className="min-w-0 text-sm">
              <p className="font-mono text-xs text-slate-400">pin {pin} → resistor 220 Ω → LED → GND</p>
              <p className={`mt-1 text-lg font-semibold ${cur.on ? 'text-red-400' : 'text-slate-400'}`}>{cur.on ? 'HIGH (menyala)' : 'LOW (mati)'}</p>
              <p className="text-xs text-slate-400">{cur.label}</p>
            </div>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={i} style={{ width: `${(s.ms / total) * 100}%` }} className={`${s.on ? 'bg-red-500' : 'bg-transparent'} ${i === idx % steps.length ? 'outline outline-2 outline-indigo-500' : ''}`} />
            ))}
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => setPlaying((p) => !p)}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{playing ? 'Jeda' : 'Jalankan'}</button>
            <button className="btn-ghost" onClick={() => setIdx(0)}><RotateCcw className="h-4 w-4" />Ulang (reset)</button>
          </div>
          {mode === 'custom' && (
            <div className="space-y-3 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
              <label className="block">Nomor pin LED: <b>{pin}</b>
                <input type="range" min={2} max={13} value={pin} onChange={(e) => setPin(+e.target.value)} className="w-full accent-indigo-600" />
              </label>
              <label className="block">delay saat HIGH: <b>{on} ms</b>
                <input type="range" min={100} max={3000} step={100} value={on} onChange={(e) => { setOn(+e.target.value); setIdx(0) }} className="w-full accent-indigo-600" />
              </label>
              <label className="block">delay saat LOW: <b>{off} ms</b>
                <input type="range" min={100} max={3000} step={100} value={off} onChange={(e) => { setOff(+e.target.value); setIdx(0) }} className="w-full accent-indigo-600" />
              </label>
              <p className="text-xs text-slate-500">Semakin kecil nilai delay, semakin cepat LED berkedip. Kedipan per menit ≈ {Math.round(60000 / (on + off))}×.</p>
            </div>
          )}
        </div>
        <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-[13px] leading-relaxed text-emerald-200"><code>{codeFor(mode, pin, mode === 'blink' ? 1000 : on, mode === 'blink' ? 1000 : off)}</code></pre>
      </div>
    </Section>
  )
}

/* ================= 2. Penjelajah topologi ================= */

type Topo = 'bus' | 'ring' | 'star' | 'mesh' | 'tree'
interface Node { id: string; x: number; y: number; hub?: boolean }
interface TopoDef { nodes: Node[]; edges: [string, string][]; backbone?: boolean; note: string; rule: string }

const pcRing = (n: number, cx: number, cy: number, r: number, start = -90): Node[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 / n) * i) * Math.PI) / 180
    return { id: `PC${i + 1}`, x: Math.round(cx + r * Math.cos(a)), y: Math.round(cy + r * Math.sin(a)) }
  })

const TOPOS: Record<Topo, TopoDef> = (() => {
  const ring = pcRing(6, 170, 110, 80)
  const mesh = pcRing(5, 170, 112, 85)
  const meshEdges: [string, string][] = []
  mesh.forEach((a, i) => mesh.slice(i + 1).forEach((b) => meshEdges.push([a.id, b.id])))
  const starPcs = pcRing(6, 170, 110, 85, -60)
  const busPcs: Node[] = [40, 110, 180, 250, 300].map((x, i) => ({ id: `PC${i + 1}`, x, y: i % 2 ? 175 : 45 }))
  return {
    bus: { nodes: busPcs, edges: [], backbone: true, note: 'Semua perangkat menempel pada satu kabel backbone yang diberi terminator di kedua ujung.', rule: 'Satu PC rusak hanya PC itu yang terputus. Jika kabel backbone putus, seluruh jaringan terganggu.' },
    ring: { nodes: ring, edges: ring.map((n, i) => [n.id, ring[(i + 1) % ring.length].id] as [string, string]), note: 'Data berputar dari satu node ke node berikutnya membentuk lingkaran.', rule: 'Satu node atau kabel rusak memutus aliran data sehingga seluruh jaringan terganggu.' },
    star: { nodes: [{ id: 'Switch', x: 170, y: 110, hub: true }, ...starPcs], edges: starPcs.map((n) => ['Switch', n.id] as [string, string]), note: 'Semua perangkat terhubung ke satu pusat (switch/hub).', rule: 'Satu PC rusak tidak memengaruhi yang lain. Jika switch pusat rusak, seluruh jaringan mati.' },
    mesh: { nodes: mesh, edges: meshEdges, note: 'Setiap node terhubung langsung ke semua node lain (full mesh).', rule: 'Satu node rusak hanya node itu yang terputus; yang lain tetap punya banyak jalur.' },
    tree: {
      nodes: [
        { id: 'Router', x: 170, y: 30, hub: true }, { id: 'SW-A', x: 85, y: 105, hub: true }, { id: 'SW-B', x: 255, y: 105, hub: true },
        { id: 'PC1', x: 30, y: 185 }, { id: 'PC2', x: 85, y: 190 }, { id: 'PC3', x: 140, y: 185 }, { id: 'PC4', x: 205, y: 185 }, { id: 'PC5', x: 255, y: 190 }, { id: 'PC6', x: 310, y: 185 },
      ],
      edges: [['Router', 'SW-A'], ['Router', 'SW-B'], ['SW-A', 'PC1'], ['SW-A', 'PC2'], ['SW-A', 'PC3'], ['SW-B', 'PC4'], ['SW-B', 'PC5'], ['SW-B', 'PC6']],
      note: 'Beberapa topologi star disusun bertingkat (hierarki).',
      rule: 'Jika switch cabang rusak, semua PC di bawahnya terputus. Jika perangkat paling atas rusak, antarcabang tidak bisa berkomunikasi.',
    },
  }
})()

function affected(t: Topo, failed: Set<string>, backboneCut: boolean): Set<string> {
  const def = TOPOS[t]
  const all = def.nodes.map((n) => n.id)
  const down = new Set<string>(failed)
  if (t === 'bus' && backboneCut) all.forEach((id) => down.add(id))
  if (t === 'ring' && failed.size) all.forEach((id) => down.add(id))
  if (t === 'star' && failed.has('Switch')) all.forEach((id) => down.add(id))
  if (t === 'tree') {
    const kids = (id: string) => def.edges.filter(([a]) => a === id).map(([, b]) => b)
    const visit = (id: string) => kids(id).forEach((k) => { down.add(k); visit(k) })
    failed.forEach(visit)
  }
  return down
}

function TopologyExplorer() {
  const [t, setT] = useState<Topo>('star')
  const [failed, setFailed] = useState<Set<string>>(new Set())
  const [cut, setCut] = useState(false)
  const def = TOPOS[t]
  const down = affected(t, failed, cut)
  const pos = Object.fromEntries(def.nodes.map((n) => [n.id, n]))
  const pcs = def.nodes.filter((n) => !n.hub)
  const online = pcs.filter((n) => !down.has(n.id)).length
  const cables = def.backbone ? `1 backbone + ${def.nodes.length} kabel cabang` : `${def.edges.length} kabel`
  const choose = (x: Topo) => { setT(x); setFailed(new Set()); setCut(false) }
  const toggle = (id: string) => setFailed((f) => { const n = new Set(f); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <Section title="Penjelajah Topologi: klik perangkat untuk membuatnya rusak" right={<span className="text-xs text-slate-500">{cables}</span>}>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(['bus', 'ring', 'star', 'mesh', 'tree'] as Topo[]).map((x) => <Pill key={x} active={t === x} onClick={() => choose(x)}>{x[0].toUpperCase() + x.slice(1)}</Pill>)}
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <svg viewBox="0 0 340 225" className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/50" role="img" aria-label={`Diagram topologi ${t}`}>
          {def.backbone && (
            <g className="cursor-pointer" onClick={() => setCut((c) => !c)}>
              <line x1="15" y1="110" x2="325" y2="110" stroke={cut ? '#f43f5e' : '#6366f1'} strokeWidth="5" strokeDasharray={cut ? '6 6' : undefined} />
              <rect x="8" y="102" width="8" height="16" fill="#334155" /><rect x="324" y="102" width="8" height="16" fill="#334155" />
              <text x="170" y="128" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.6">{cut ? 'backbone putus (klik untuk sambung)' : 'backbone (klik untuk memutus)'}</text>
            </g>
          )}
          {def.backbone && def.nodes.map((n) => <line key={`b-${n.id}`} x1={n.x} y1={n.y} x2={n.x} y2={110} stroke="#94a3b8" strokeWidth="2" />)}
          {def.edges.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke={down.has(a) || down.has(b) ? '#fda4af' : '#94a3b8'} strokeWidth="2" />
          ))}
          {def.nodes.map((n) => {
            const isFailed = failed.has(n.id)
            const isDown = down.has(n.id)
            return (
              <g key={n.id} className="cursor-pointer" onClick={() => toggle(n.id)}>
                <rect x={n.x - (n.hub ? 24 : 18)} y={n.y - 12} width={n.hub ? 48 : 36} height="24" rx="6"
                  fill={isFailed ? '#64748b' : isDown ? '#fecdd3' : n.hub ? '#c7d2fe' : '#ffffff'} stroke={isDown ? '#f43f5e' : '#6366f1'} strokeWidth="1.5" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill={isFailed ? '#fff' : '#1e293b'}>{isFailed ? '✕ ' : ''}{n.id}</text>
              </g>
            )
          })}
        </svg>
        <div className="space-y-2 text-sm">
          <p>{def.note}</p>
          <p className={`rounded-xl p-3 ${online === pcs.length ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'}`}>
            PC yang masih terhubung: <b>{online}/{pcs.length}</b>
          </p>
          <p className="text-slate-600 dark:text-slate-400"><b>Aturan:</b> {def.rule}</p>
          {(failed.size > 0 || cut) && <button className="btn-ghost" onClick={() => { setFailed(new Set()); setCut(false) }}><RotateCcw className="h-4 w-4" />Perbaiki semua</button>}
        </div>
      </div>
    </Section>
  )
}

/* ================= 3. Pemeriksa IP address ================= */

function analyseIp(raw: string) {
  const parts = raw.trim().split('.')
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || +p > 255)) return { error: 'Format IPv4 harus 4 angka 0–255 dipisah titik, mis. 192.168.1.10.' }
  const [a, b] = parts.map(Number)
  const bin = parts.map((p) => (+p).toString(2).padStart(8, '0')).join('.')
  let cls = '', mask = '', kind = ''
  if (a === 0) return { bin, cls: '—', mask: '—', kind: '0.x.x.x dicadangkan (bukan alamat host).' }
  if (a === 127) return { bin, cls: 'A (khusus)', mask: '255.0.0.0', kind: 'Loopback (localhost): menguji jaringan di komputer sendiri.' }
  if (a <= 126) { cls = 'A'; mask = '255.0.0.0' } else if (a <= 191) { cls = 'B'; mask = '255.255.0.0' } else if (a <= 223) { cls = 'C'; mask = '255.255.255.0' } else if (a <= 239) { cls = 'D'; mask = '—' } else { cls = 'E'; mask = '—' }
  if (cls === 'D') kind = 'Multicast (bukan untuk host biasa).'
  else if (cls === 'E') kind = 'Eksperimen/dicadangkan.'
  else if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) kind = 'Privat: dipakai di jaringan lokal (LAN), tidak dirutekan langsung di internet.'
  else if (a === 169 && b === 254) kind = 'APIPA/link-local: muncul saat perangkat gagal mendapat IP dari DHCP.'
  else kind = 'Publik: bisa dirutekan di internet.'
  return { bin, cls, mask, kind }
}

function IpChecker() {
  const [ip, setIp] = useState('192.168.1.10')
  const r = analyseIp(ip)
  return (
    <Section title="Pemeriksa IP Address (IPv4)">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {['192.168.1.10', '10.20.30.40', '172.20.5.1', '8.8.8.8', '150.10.2.3', '127.0.0.1', '169.254.1.5'].map((x) => <Pill key={x} active={ip === x} onClick={() => setIp(x)}>{x}</Pill>)}
      </div>
      <input className="input font-mono" value={ip} onChange={(e) => setIp(e.target.value)} inputMode="decimal" aria-label="IP address" />
      {'error' in r ? (
        <p className="mt-3 text-sm text-rose-600">{r.error}</p>
      ) : (
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"><dt className="text-xs text-slate-500">Biner (32 bit)</dt><dd className="break-all font-mono">{r.bin}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"><dt className="text-xs text-slate-500">Kelas · subnet mask default</dt><dd className="font-semibold">Kelas {r.cls} · {r.mask}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 sm:col-span-2 dark:bg-slate-800/50"><dt className="text-xs text-slate-500">Jenis alamat</dt><dd>{r.kind}</dd></div>
        </dl>
      )}
    </Section>
  )
}

/* ================= 4–5. Klasifikasi OSI & serangan ================= */

const OSI_ITEMS = [
  { text: 'Kabel UTP, sinyal listrik, dan hub', cat: '1 Physical', why: 'Transmisi bit secara fisik.' },
  { text: 'Switch meneruskan frame berdasarkan MAC address', cat: '2 Data Link', why: 'Pengalamatan fisik (MAC) dan frame.' },
  { text: 'Router memilih rute paket berdasarkan IP address', cat: '3 Network', why: 'Routing dan pengalamatan logis (IP).' },
  { text: 'TCP memastikan segmen sampai berurutan; UDP mengirim tanpa jaminan', cat: '4 Transport', why: 'Pengiriman end-to-end dan port.' },
  { text: 'Membuka, menjaga, dan menutup sesi komunikasi antaraplikasi', cat: '5 Session', why: 'Manajemen sesi.' },
  { text: 'Enkripsi, kompresi, dan konversi format data (JPEG, ASCII)', cat: '6 Presentation', why: 'Penyajian/format data.' },
  { text: 'Browser memakai HTTP/HTTPS; e-mail memakai SMTP', cat: '7 Application', why: 'Layanan langsung bagi pengguna.' },
  { text: 'DNS menerjemahkan nama domain ke IP address', cat: '7 Application', why: 'DNS adalah protokol layanan aplikasi.' },
]

const ATTACKS = [
  { text: 'Muncul pesan WhatsApp "Selamat, Anda menang undian! Klik link ini dan masukkan PIN ATM untuk klaim hadiah."', cat: 'Phishing', why: 'Pesan palsu untuk mencuri data rahasia.' },
  { text: 'Semua file di laptop OSIS berubah ekstensi dan tidak bisa dibuka; muncul pesan meminta pembayaran bitcoin.', cat: 'Ransomware', why: 'File dienkripsi dan korban diminta tebusan.' },
  { text: 'Situs pengumuman kelulusan tidak bisa diakses karena dibanjiri jutaan permintaan dari banyak komputer sekaligus.', cat: 'DDoS', why: 'Membanjiri server dari banyak sumber → mengganggu availability.' },
  { text: 'Di Wi-Fi publik kafe, penyerang menyadap data login pengguna yang membuka situs tanpa HTTPS.', cat: 'Man-in-the-middle', why: 'Penyerang berada di tengah jalur komunikasi dan menyadap.' },
  { text: 'Sebuah program mencoba ribuan kombinasi password per detik pada halaman login e-learning.', cat: 'Brute force', why: 'Mencoba semua kemungkinan password.' },
  { text: 'Program jahat menyebar sendiri ke semua komputer lab melalui jaringan tanpa ada yang membukanya.', cat: 'Worm', why: 'Worm mereplikasi diri lewat jaringan tanpa perlu dijalankan pengguna.' },
]

export function InformatikaLab() {
  return (
    <div className="space-y-4">
      <LedSimulator />
      <TopologyExplorer />
      <IpChecker />
      <ClassifyGame title="OSI Layer Sorter: termasuk lapisan OSI ke berapa?" categories={['1 Physical', '2 Data Link', '3 Network', '4 Transport', '5 Session', '6 Presentation', '7 Application']} items={OSI_ITEMS} />
      <ClassifyGame title="Detektif Serangan Siber: jenis serangan apa ini?" intro="Baca kasusnya, lalu pilih jenis serangan yang paling tepat." categories={['Phishing', 'Ransomware', 'DDoS', 'Man-in-the-middle', 'Brute force', 'Worm']} items={ATTACKS} />
    </div>
  )
}
