import { Download, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useProgress } from '../hooks/useProgress'
import { SUBJECTS } from '../data'

async function download(name: string, data: unknown) {
  const text = JSON.stringify(data, null, 2)
  const claude = (window as unknown as { claude?: { use(n: string): Promise<unknown> } }).claude
  if (claude?.use) {
    // Di dalam artifact Claude, unduhan harus lewat kapabilitas `downloads`.
    const dl = (await claude.use('downloads').catch(() => null)) as { save(o: { filename: string; data: string }): Promise<unknown> } | null
    if (dl) { await dl.save({ filename: name, data: text }); return }
  }
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function DataTools({ onClose }: { onClose: () => void }) {
  const { state, sync, importState, resetAll } = useProgress()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [paste, setPaste] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(state))
      setMsg({ ok: true, text: 'JSON progres tersalin. Tempel ke catatan/file untuk cadangan.' })
    } catch {
      setPaste(JSON.stringify(state))
      setMsg({ ok: false, text: 'Clipboard diblokir browser. JSON ditampilkan di kotak di bawah, salin secara manual.' })
    }
  }
  const stamp = new Date().toISOString().slice(0, 10)

  const onFile = async (f: File) => {
    try {
      const text = await f.text()
      setMsg({ ok: true, text: importState(JSON.parse(text)) })
    } catch (e) {
      setMsg({ ok: false, text: `Gagal impor: ${(e as Error).message}` })
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="card w-full max-w-lg p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Export / Import Progres & Soal</h2>
          <button className="btn-ghost !p-2" onClick={onClose}><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-3 text-sm">
          <p className={`rounded-xl p-3 text-xs ${sync === 'local' ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200'}`}>
            {sync === 'local'
              ? 'Versi ini menyimpan progres di perangkat ini saja. Buka lewat link artifact Claude agar progres tersinkron otomatis antar-perangkat.'
              : 'Progres otomatis tersinkron ke akun Claude kamu: buka link yang sama di HP/laptop lain (login akun yang sama) dan progresnya ikut. Export/Import di bawah hanya untuk cadangan.'}
          </p>
          <button className="btn-primary w-full" onClick={() => download(`psas-progres-${stamp}.json`, state).catch(() => setMsg({ ok: false, text: 'Unduhan dibatalkan/diblokir. Pakai tombol Salin di bawah.' }))}>
            <Download className="h-4 w-4" /> Export progres (checklist, skor, flashcard, soal tambahan)
          </button>
          <button className="btn-ghost w-full" onClick={() => void download(`psas-bank-soal-${stamp}.json`, {
            note: 'Bank soal semua mapel. Untuk menambah soal sendiri, salin format soal ke "customQuestions" lalu Import.',
            customQuestions: Object.fromEntries(SUBJECTS.map((s) => [s.id, []])),
            banks: Object.fromEntries(SUBJECTS.map((s) => [s.id, s.questions])),
          })}>
            <Download className="h-4 w-4" /> Export bank soal + templat soal tambahan
          </button>
          <button className="btn-ghost w-full" onClick={copy}><Download className="h-4 w-4" /> Salin progres sebagai teks JSON (jika unduhan diblokir)</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
          <button className="btn-ghost w-full" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import file JSON</button>
          <textarea className="input h-24 font-mono text-xs" placeholder="…atau tempel teks JSON di sini" value={paste} onChange={(e) => setPaste(e.target.value)} />
          <button className="btn-ghost w-full" disabled={!paste.trim()} onClick={() => { try { setMsg({ ok: true, text: importState(JSON.parse(paste)) }) } catch (e) { setMsg({ ok: false, text: `Gagal impor: ${(e as Error).message}` }) } }}><Upload className="h-4 w-4" /> Import dari teks</button>
          <p className="text-xs text-slate-500">Import akan menggantikan progres saat ini (juga di perangkat lain yang tersinkron). Soal di <code>customQuestions</code> (per id mapel: {SUBJECTS.map((s) => s.id).join(', ')}) akan ditambahkan ke Bank Soal.</p>
          {msg && <p className={`rounded-xl p-3 ${msg.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'}`}>{msg.text}</p>}
          <hr className="border-slate-200 dark:border-slate-800" />
          {!confirmReset ? (
            <button className="btn w-full text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10" onClick={() => setConfirmReset(true)}>Hapus semua progres…</button>
          ) : (
            <div className="flex gap-2">
              <button className="btn flex-1 bg-rose-600 text-white" onClick={() => { resetAll(); setConfirmReset(false); setMsg({ ok: true, text: 'Progres dihapus.' }) }}>Ya, hapus</button>
              <button className="btn-ghost flex-1" onClick={() => setConfirmReset(false)}>Batal</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
