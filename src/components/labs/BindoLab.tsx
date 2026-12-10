import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Feedback, Section } from '../ui'
import { CaseSimulator, type CaseItem } from './common'

type Role = 'S' | 'P' | 'O' | 'Pel' | 'K'
const ROLES: { r: Role; label: string; cls: string }[] = [
  { r: 'S', label: 'Subjek', cls: 'bg-sky-500' },
  { r: 'P', label: 'Predikat', cls: 'bg-rose-500' },
  { r: 'O', label: 'Objek', cls: 'bg-amber-500' },
  { r: 'Pel', label: 'Pelengkap', cls: 'bg-violet-500' },
  { r: 'K', label: 'Keterangan', cls: 'bg-emerald-500' },
]
const roleCls = (r?: Role) => ROLES.find((x) => x.r === r)?.cls ?? 'bg-slate-300 dark:bg-slate-700'

const SENTENCES: { chunks: [string, Role][]; note: string }[] = [
  { chunks: [['Ibu', 'S'], ['membeli', 'P'], ['sayur', 'O'], ['di pasar', 'K'], ['tadi pagi', 'K']], note: '"membeli" verba transitif (me-) sehingga "sayur" adalah Objek: bisa dipasifkan menjadi "Sayur dibeli Ibu".' },
  { chunks: [['Para siswa', 'S'], ['sedang mengerjakan', 'P'], ['soal ujian', 'O'], ['dengan tenang', 'K']], note: 'Penanda aspek "sedang" menempel pada Predikat. "dengan tenang" diawali preposisi sehingga Keterangan cara.' },
  { chunks: [['Ayahnya', 'S'], ['adalah', 'P'], ['seorang dokter', 'Pel']], note: 'Kata setelah kopula (adalah/merupakan/ialah) berfungsi sebagai Pelengkap dan tidak bisa dipasifkan.' },
  { chunks: [['Adik', 'S'], ['belajar', 'P'], ['bahasa Inggris', 'Pel'], ['setiap malam', 'K']], note: '"belajar" verba intransitif (ber-), jadi "bahasa Inggris" Pelengkap, bukan Objek ("Bahasa Inggris dibelajar adik" tidak berterima).' },
  { chunks: [['Pak Budi', 'S'], ['mengirimi', 'P'], ['ibunya', 'O'], ['uang', 'Pel']], note: 'Verba me-i diikuti Objek (ibunya). Unsur setelah Objek ("uang") adalah Pelengkap. Uji pasif: "Ibunya dikirimi uang oleh Pak Budi".' },
  { chunks: [['Di perpustakaan', 'K'], ['kami', 'S'], ['membaca', 'P'], ['buku sejarah', 'O']], note: 'Keterangan bisa berpindah ke awal kalimat. Subjek tidak boleh diawali preposisi.' },
  { chunks: [['Pemerintah', 'S'], ['menaikkan', 'P'], ['harga BBM', 'O'], ['karena anggaran subsidi membengkak', 'K']], note: '"karena…" diawali konjungsi subordinatif, sehingga menjadi Keterangan sebab.' },
  { chunks: [['Andi', 'S'], ['menjadi', 'P'], ['ketua OSIS', 'Pel']], note: '"menjadi" bukan verba transitif yang dapat dipasifkan; "ketua OSIS" melengkapi Predikat → Pelengkap.' },
  { chunks: [['Kakak', 'S'], ['membelikan', 'P'], ['adik', 'O'], ['sepatu baru', 'Pel'], ['kemarin', 'K']], note: 'Pola S-P-O-Pel-K lengkap. "adik" bisa menjadi Subjek pasif: "Adik dibelikan sepatu baru oleh Kakak".' },
  { chunks: [['Pada musim hujan', 'K'], ['sungai itu', 'S'], ['sering meluap', 'P']], note: 'Keterangan waktu di awal kalimat. "sering" ikut dalam frasa Predikat.' },
]

function BedahKalimat() {
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<Record<string, Role>>({})
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [active, setActive] = useState<number | null>(0)
  const s = SENTENCES[i]
  const key = (j: number) => `${i}-${j}`
  const done = s.chunks.every((_, j) => ans[key(j)])
  const correct = s.chunks.filter(([, r], j) => ans[key(j)] === r).length
  const isChecked = !!checked[i]

  const assign = (r: Role) => {
    if (active === null || isChecked) return
    const next = { ...ans, [key(active)]: r }
    setAns(next)
    const nextEmpty = s.chunks.findIndex((_, j) => !next[key(j)])
    setActive(nextEmpty === -1 ? null : nextEmpty)
  }
  const go = (d: number) => { setI((i + d + SENTENCES.length) % SENTENCES.length); setActive(0) }

  return (
    <Section title="Bedah Pola Kalimat (S-P-O-Pel-K)" right={<span className="text-xs text-slate-500">Kalimat {i + 1}/{SENTENCES.length}</span>}>
      <p className="mb-3 text-sm text-slate-500">Pilih sebuah frasa, lalu tentukan fungsinya. Tips uji: S → "Apa/Siapa yang + P?", P → "Mengapa/Bagaimana S?", O → bisa jadi S saat dipasifkan.</p>
      <div className="flex flex-wrap gap-2 rounded-xl bg-slate-50 p-4 text-lg dark:bg-slate-800/50">
        {s.chunks.map(([text, r], j) => {
          const a = ans[key(j)]
          const wrong = isChecked && a !== r
          return (
            <button key={j} onClick={() => !isChecked && setActive(j)} className={`flex flex-col items-center rounded-xl border-2 px-3 py-2 transition ${active === j ? 'border-indigo-500' : 'border-transparent'} ${wrong ? 'bg-rose-100 dark:bg-rose-500/20' : 'bg-white dark:bg-slate-900'}`}>
              <span className="font-medium">{text}</span>
              <span className={`mt-1 min-w-10 rounded-md px-2 py-0.5 text-xs font-bold text-white ${roleCls(a)}`}>{a ?? '?'}</span>
              {wrong && <span className="mt-0.5 text-[10px] font-semibold text-emerald-600">→ {r}</span>}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {ROLES.map((x) => (
          <button key={x.r} disabled={isChecked || active === null} onClick={() => assign(x.r)} className={`btn ${x.cls} text-white hover:opacity-90`}>{x.r} <span className="hidden font-normal sm:inline">· {x.label}</span></button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <button className="btn-primary" disabled={!done || isChecked} onClick={() => setChecked({ ...checked, [i]: true })}>Periksa</button>
          <button className="btn-ghost" onClick={() => { const n = { ...ans }; s.chunks.forEach((_, j) => delete n[key(j)]); setAns(n); setChecked({ ...checked, [i]: false }); setActive(0) }}><RotateCcw className="h-4 w-4" /></button>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => go(-1)}><ChevronLeft className="h-4 w-4" /></button>
          <button className="btn-ghost" onClick={() => go(1)}>Kalimat berikutnya <ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      {isChecked && (
        <Feedback ok={correct === s.chunks.length}>
          <b>{correct}/{s.chunks.length} fungsi tepat.</b> Pola: {s.chunks.map(([, r]) => r).join('-')}. {s.note}
        </Feedback>
      )}
    </Section>
  )
}

const P = ['Kelengkapan & kejelasan struktur', 'Kehematan & ketepatan kata', 'Kelogisan', 'Kecermatan (bebas ambigu)', 'Kesejajaran (paralelisme)']
const opt = (correct: number, why: string) => P.map((t, k) => ({ text: t, ok: k === correct, why: k === correct ? why : 'Bukan syarat utama yang dilanggar kalimat ini.' }))

const KOREKSI: CaseItem[] = [
  { title: '"Di dalam rapat itu membahas rencana pentas seni."', story: 'Perhatikan kalimat di atas.', steps: [
    { prompt: 'Syarat kalimat efektif yang dilanggar…', options: opt(0, 'Preposisi "di dalam" di awal kalimat membuat "rapat itu" menjadi keterangan, sehingga kalimat tidak memiliki Subjek.') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: 'Rapat itu membahas rencana pentas seni.', ok: true, why: 'Preposisi dihapus sehingga "Rapat itu" menjadi Subjek.' },
      { text: 'Di dalam rapat itu dibahas oleh rencana pentas seni.', ok: false, why: 'Struktur makin rancu dan tidak logis.' },
      { text: 'Di dalam rapat itu, membahas tentang rencana pentas seni.', ok: false, why: 'Tetap tanpa Subjek dan "membahas tentang" boros.' },
    ] },
  ] },
  { title: '"Para hadirin dimohon untuk berdiri."', story: 'Perhatikan kalimat di atas.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(1, '"Hadirin" sudah bermakna jamak, sehingga "para" mubazir (pleonasme).') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: 'Hadirin dimohon berdiri.', ok: true, why: 'Hemat dan jelas.' },
      { text: 'Para hadirin-hadirin dimohon berdiri.', ok: false, why: 'Semakin boros.' },
      { text: 'Para hadirin sekalian dimohon untuk berdiri.', ok: false, why: '"Para … sekalian" sama-sama penanda jamak.' },
    ] },
  ] },
  { title: '"Berbagai macam buku tersedia di perpustakaan sekolah."', story: 'Perhatikan kalimat di atas.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(1, '"Berbagai" dan "macam" bersinonim, sehingga berlebihan.') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: 'Berbagai buku tersedia di perpustakaan sekolah.', ok: true, why: 'Cukup satu kata bermakna jamak/ragam.' },
      { text: 'Berbagai macam-macam buku tersedia di perpustakaan sekolah.', ok: false, why: 'Makin boros.' },
    ] },
  ] },
  { title: '"Waktu dan tempat kami persilakan."', story: 'Diucapkan pembawa acara saat mempersilakan kepala sekolah memberi sambutan.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(2, 'Yang dipersilakan adalah orang, bukan waktu dan tempat, sehingga tidak masuk akal.') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: 'Bapak Kepala Sekolah kami persilakan memberikan sambutan.', ok: true, why: 'Yang dipersilakan jelas, yaitu orang.' },
      { text: 'Waktu dan tempatnya kami persilakan kepada Bapak.', ok: false, why: 'Tetap tidak logis.' },
    ] },
  ] },
  { title: '"Mahasiswa perguruan tinggi yang terkenal itu mendapat beasiswa."', story: 'Perhatikan kalimat di atas.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(3, 'Tidak jelas yang terkenal mahasiswanya atau perguruan tingginya (ambigu).') },
    { prompt: 'Perbaikan untuk makna "mahasiswanya yang terkenal"…', options: [
      { text: 'Mahasiswa yang terkenal dari perguruan tinggi itu mendapat beasiswa.', ok: true, why: '"yang terkenal" langsung menerangkan "mahasiswa".' },
      { text: 'Mahasiswa perguruan tinggi terkenal itu mendapat beasiswa.', ok: false, why: 'Kini justru perguruan tinggi yang terkenal.' },
    ] },
  ] },
  { title: '"Kegiatan itu meliputi pendaftaran peserta, membagikan nomor, dan pemeriksaan berkas."', story: 'Perhatikan bentuk kata dalam perincian.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(4, 'Perincian bercampur nomina (pe-an) dan verba (me-kan).') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: '…meliputi pendaftaran peserta, pembagian nomor, dan pemeriksaan berkas.', ok: true, why: 'Semua berbentuk nomina pe-an (sejajar).' },
      { text: '…meliputi mendaftar peserta, pembagian nomor, dan memeriksa berkas.', ok: false, why: 'Masih tidak sejajar.' },
    ] },
  ] },
  { title: '"Dia mengatakan jika besok akan datang terlambat."', story: 'Perhatikan konjungsinya.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(1, 'Ketepatan konjungsi: "jika" menyatakan syarat, sedangkan isi ujaran diperkenalkan dengan "bahwa".') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: 'Dia mengatakan bahwa besok akan datang terlambat.', ok: true, why: '"bahwa" mengantarkan klausa isi.' },
      { text: 'Dia mengatakan kalau besok akan datang terlambat.', ok: false, why: '"kalau" juga konjungsi syarat.' },
    ] },
  ] },
  { title: '"Untuk mempersingkat waktu, acara selanjutnya kita mulai."', story: 'Ungkapan yang sering dipakai pembawa acara.', steps: [
    { prompt: 'Syarat yang dilanggar…', options: opt(2, 'Waktu tidak dapat dipersingkat; yang dimaksud menghemat waktu.') },
    { prompt: 'Perbaikan yang tepat…', options: [
      { text: 'Untuk menghemat waktu, acara selanjutnya kita mulai.', ok: true, why: 'Bermakna logis.' },
      { text: 'Untuk memperpanjang waktu, acara selanjutnya kita mulai.', ok: false, why: 'Tetap tidak logis.' },
    ] },
  ] },
]

export function BindoLab() {
  return (
    <div className="space-y-4">
      <BedahKalimat />
      <CaseSimulator title="Korektor Kalimat Efektif" intro="Tentukan syarat kalimat efektif yang dilanggar, lalu pilih perbaikan terbaik." cases={KOREKSI} />
    </div>
  )
}
