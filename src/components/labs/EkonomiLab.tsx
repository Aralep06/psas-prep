import { CheckCircle2, Lock, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useProgress } from '../../hooks/useProgress'
import type { Subject } from '../../types'
import { Section, Tabs } from '../ui'

const rp = (n: number) => 'Rp' + Math.abs(n).toLocaleString('id-ID')

type Acc = { code: string; name: string; type: 'Aset' | 'Kontra Aset' | 'Utang' | 'Modal' | 'Prive' | 'Pendapatan' | 'Beban'; normal: 'D' | 'K' }
const ACCOUNTS: Acc[] = [
  { code: '111', name: 'Kas', type: 'Aset', normal: 'D' },
  { code: '112', name: 'Piutang Usaha', type: 'Aset', normal: 'D' },
  { code: '113', name: 'Perlengkapan', type: 'Aset', normal: 'D' },
  { code: '114', name: 'Sewa Dibayar di Muka', type: 'Aset', normal: 'D' },
  { code: '121', name: 'Peralatan', type: 'Aset', normal: 'D' },
  { code: '122', name: 'Akumulasi Penyusutan Peralatan', type: 'Kontra Aset', normal: 'K' },
  { code: '211', name: 'Utang Usaha', type: 'Utang', normal: 'K' },
  { code: '212', name: 'Utang Gaji', type: 'Utang', normal: 'K' },
  { code: '311', name: 'Modal', type: 'Modal', normal: 'K' },
  { code: '312', name: 'Prive', type: 'Prive', normal: 'D' },
  { code: '411', name: 'Pendapatan Jasa', type: 'Pendapatan', normal: 'K' },
  { code: '511', name: 'Beban Gaji', type: 'Beban', normal: 'D' },
  { code: '512', name: 'Beban Sewa', type: 'Beban', normal: 'D' },
  { code: '513', name: 'Beban Perlengkapan', type: 'Beban', normal: 'D' },
  { code: '514', name: 'Beban Penyusutan Peralatan', type: 'Beban', normal: 'D' },
  { code: '515', name: 'Beban Listrik dan Air', type: 'Beban', normal: 'D' },
]

interface Tx { date: string; desc: string; amount: number; d: string; k: string; why: string }
const TXS: Tx[] = [
  { date: '1 Des', desc: 'Bayu menyetor uang tunai sebagai modal awal usaha "Bayu Service Laptop"', amount: 50_000_000, d: '111', k: '311', why: 'Kas (aset) bertambah → debit; Modal bertambah → kredit.' },
  { date: '1 Des', desc: 'Membayar sewa ruko untuk 12 bulan ke depan (dicatat sebagai aset)', amount: 12_000_000, d: '114', k: '111', why: 'Sewa dibayar di muka adalah aset (pendekatan neraca); kas berkurang → kredit.' },
  { date: '2 Des', desc: 'Membeli peralatan servis secara tunai', amount: 20_000_000, d: '121', k: '111', why: 'Peralatan (aset) bertambah, kas berkurang.' },
  { date: '4 Des', desc: 'Membeli perlengkapan (obeng, pasta, kabel) secara kredit', amount: 3_000_000, d: '113', k: '211', why: 'Perlengkapan bertambah; karena kredit, Utang Usaha bertambah → kredit.' },
  { date: '8 Des', desc: 'Menerima pendapatan jasa servis tunai', amount: 8_000_000, d: '111', k: '411', why: 'Kas bertambah; pendapatan bertambah di sisi kredit.' },
  { date: '12 Des', desc: 'Menyelesaikan servis untuk kantor desa, tagihan belum dibayar', amount: 4_000_000, d: '112', k: '411', why: 'Pendapatan diakui saat jasa selesai; muncul Piutang Usaha.' },
  { date: '20 Des', desc: 'Membayar gaji teknisi', amount: 2_500_000, d: '511', k: '111', why: 'Beban bertambah → debit; kas berkurang.' },
  { date: '25 Des', desc: 'Menerima pelunasan sebagian piutang dari kantor desa', amount: 2_000_000, d: '111', k: '112', why: 'Kas bertambah, piutang berkurang → kredit.' },
  { date: '28 Des', desc: 'Membayar sebagian utang usaha kepada toko perlengkapan', amount: 1_000_000, d: '211', k: '111', why: 'Utang berkurang → debit; kas berkurang → kredit.' },
  { date: '30 Des', desc: 'Bayu mengambil uang kas untuk keperluan pribadi', amount: 1_500_000, d: '312', k: '111', why: 'Prive mengurangi modal, saldo normal debit.' },
  { date: '31 Des', desc: 'Membayar tagihan listrik dan air bulan Desember', amount: 500_000, d: '515', k: '111', why: 'Beban listrik bertambah, kas berkurang.' },
]

interface Adj { desc: string; d: string; k: string; amount: number; why: string }
const ADJS: Adj[] = [
  { desc: 'Perlengkapan yang tersisa per 31 Desember Rp1.200.000.', d: '513', k: '113', amount: 1_800_000, why: 'Perlengkapan terpakai = 3.000.000 − 1.200.000 = 1.800.000 → Beban Perlengkapan (D) / Perlengkapan (K).' },
  { desc: 'Sewa ruko yang dibayar 1 Desember (12 bulan) sudah terpakai 1 bulan.', d: '512', k: '114', amount: 1_000_000, why: '12.000.000 ÷ 12 = 1.000.000 → Beban Sewa (D) / Sewa Dibayar di Muka (K).' },
  { desc: 'Penyusutan peralatan bulan Desember Rp250.000.', d: '514', k: '122', amount: 250_000, why: 'Beban Penyusutan (D) / Akumulasi Penyusutan Peralatan (K).' },
  { desc: 'Gaji teknisi 31 Desember yang belum dibayar Rp700.000 (beban akrual).', d: '511', k: '212', amount: 700_000, why: 'Beban yang masih harus dibayar: Beban Gaji (D) / Utang Gaji (K).' },
]

type Entry = { d: string; k: string; amount: number }
function balances(entries: Entry[]) {
  const b: Record<string, number> = {}
  for (const e of entries) { b[e.d] = (b[e.d] ?? 0) + e.amount; b[e.k] = (b[e.k] ?? 0) - e.amount }
  return b // positif = saldo debit
}

function AccSelect({ value, onChange, ok }: { value: string; onChange: (v: string) => void; ok: boolean | null }) {
  return (
    <select className={`input !py-1.5 text-xs ${ok === true ? '!border-emerald-500' : ok === false ? '!border-rose-500' : ''}`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">— pilih akun —</option>
      {ACCOUNTS.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
    </select>
  )
}

type Step = 'jurnal' | 'bukubesar' | 'neraca' | 'penyesuaian' | 'laporan'
interface LabState { j: Record<number, { d: string; k: string }>; ns: Record<string, 'D' | 'K'>; adj: Record<number, { d: string; k: string; amt: string }>; kas: string }

export function EkonomiLab({ subject }: { subject: Subject }) {
  const { get, setLab } = useProgress()
  const saved = (get(subject.id).lab.siklus as LabState | undefined) ?? { j: {}, ns: {}, adj: {}, kas: '' }
  const [st, setSt] = useState<LabState>(saved)
  const [step, setStep] = useState<Step>('jurnal')
  const save = (n: LabState) => { setSt(n); setLab(subject.id, 'siklus', n) }

  const jOk = (i: number) => st.j[i]?.d === TXS[i].d && st.j[i]?.k === TXS[i].k
  const jDone = TXS.every((_, i) => jOk(i))
  const base = balances(TXS)
  const used = ACCOUNTS.filter((a) => base[a.code])
  const nsDone = used.every((a) => st.ns[a.code] === a.normal)
  const aOk = (i: number) => st.adj[i]?.d === ADJS[i].d && st.adj[i]?.k === ADJS[i].k && Number(st.adj[i]?.amt?.replace(/\D/g, '')) === ADJS[i].amount
  const adjDone = ADJS.every((_, i) => aOk(i))
  const adjusted = balances([...TXS, ...ADJS])
  const kasOk = Number(st.kas.replace(/\D/g, '')) === base['111']

  const unlocked: Record<Step, boolean> = { jurnal: true, bukubesar: jDone, neraca: jDone, penyesuaian: jDone && nsDone, laporan: jDone && nsDone && adjDone }
  const icon = (s: Step) => (unlocked[s] ? undefined : <Lock className="h-3 w-3" />)

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Perusahaan jasa <b>"Bayu Service Laptop"</b>, transaksi Desember 2026. Selesaikan tiap tahap; tahap berikutnya terbuka otomatis bila jawabanmu benar. Progres tersimpan otomatis.</p>
      <Tabs<Step> value={step} onChange={(s) => unlocked[s] && setStep(s)} tabs={[
        { id: 'jurnal', label: `1. Jurnal Umum ${jDone ? '✓' : ''}` },
        { id: 'bukubesar', label: '2. Buku Besar', icon: icon('bukubesar') },
        { id: 'neraca', label: `3. Neraca Saldo ${nsDone ? '✓' : ''}`, icon: icon('neraca') },
        { id: 'penyesuaian', label: `4. Jurnal Penyesuaian ${adjDone ? '✓' : ''}`, icon: icon('penyesuaian') },
        { id: 'laporan', label: '5. Laporan & Penutup', icon: icon('laporan') },
      ]} />

      {step === 'jurnal' && (
        <Section title="Jurnal Umum: tentukan akun Debit dan Kredit" right={<span className="text-xs text-slate-500">{TXS.filter((_, i) => jOk(i)).length}/{TXS.length} benar</span>}>
          <div className="space-y-2">
            {TXS.map((t, i) => {
              const a = st.j[i] ?? { d: '', k: '' }
              const filled = a.d && a.k
              return (
                <div key={i} className="grid gap-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 md:grid-cols-[1fr_200px_200px]">
                  <div><span className="chip mr-1 bg-slate-100 dark:bg-slate-800">{t.date}</span>{t.desc} <b className="whitespace-nowrap">{rp(t.amount)}</b>
                    {filled && <p className={`mt-1 flex items-start gap-1 text-xs ${jOk(i) ? 'text-emerald-600' : 'text-rose-600'}`}>{jOk(i) ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <XCircle className="h-3.5 w-3.5 shrink-0" />}{jOk(i) ? t.why : 'Belum tepat. Analisis: akun apa yang bertambah/berkurang dan bagaimana saldo normalnya?'}</p>}
                  </div>
                  <div><span className="text-xs text-slate-500">Debit</span><AccSelect value={a.d} ok={a.d ? a.d === t.d : null} onChange={(v) => save({ ...st, j: { ...st.j, [i]: { ...a, d: v } } })} /></div>
                  <div><span className="text-xs text-slate-500">Kredit</span><AccSelect value={a.k} ok={a.k ? a.k === t.k : null} onChange={(v) => save({ ...st, j: { ...st.j, [i]: { ...a, k: v } } })} /></div>
                </div>
              )
            })}
          </div>
          {jDone && <button className="btn-primary mt-4" onClick={() => setStep('bukubesar')}>Lanjut: auto-posting ke Buku Besar →</button>}
        </Section>
      )}

      {step === 'bukubesar' && (
        <Section title="Buku Besar (bentuk T, hasil auto-posting)">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {used.map((a) => {
              const dr = TXS.filter((t) => t.d === a.code), cr = TXS.filter((t) => t.k === a.code)
              const bal = base[a.code]
              return (
                <div key={a.code} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700">
                  <p className="mb-1 text-center font-semibold">{a.name} <span className="text-slate-400">({a.code})</span></p>
                  <div className="grid grid-cols-2 border-t-2 border-slate-400">
                    <div className="border-r-2 border-slate-400 pr-2 pt-1">{dr.map((t, i) => <p key={i} className="flex justify-between"><span>{t.date}</span><span>{rp(t.amount)}</span></p>)}</div>
                    <div className="pl-2 pt-1">{cr.map((t, i) => <p key={i} className="flex justify-between"><span>{t.date}</span><span>{rp(t.amount)}</span></p>)}</div>
                  </div>
                  {a.code !== '111' || kasOk ? (
                    <p className="mt-2 border-t border-dashed border-slate-300 pt-1 text-right font-semibold dark:border-slate-600">Saldo {bal >= 0 ? 'Debit' : 'Kredit'}: {rp(bal)}</p>
                  ) : (
                    <p className="mt-2 border-t border-dashed border-slate-300 pt-1 text-right text-amber-600 dark:border-slate-600">Hitung saldo Kas di bawah</p>
                  )}
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span>Latihan: berapa saldo akhir akun <b>Kas</b>?</span>
            <input className={`input !w-48 ${st.kas ? (kasOk ? '!border-emerald-500' : '!border-rose-500') : ''}`} placeholder="contoh: 15000000" value={st.kas} onChange={(e) => save({ ...st, kas: e.target.value })} />
            {st.kas && <span className={kasOk ? 'text-emerald-600' : 'text-rose-600'}>{kasOk ? '✓ Benar (total debit − total kredit)' : '✗ Jumlahkan sisi debit lalu kurangi sisi kredit'}</span>}
          </div>
          <button className="btn-primary mt-4" onClick={() => setStep('neraca')}>Lanjut ke Neraca Saldo →</button>
        </Section>
      )}

      {step === 'neraca' && (
        <Section title="Neraca Saldo per 31 Desember 2026: tentukan posisi saldo normal">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 text-left dark:border-slate-700"><th className="py-2">Akun</th><th>Posisi</th><th className="text-right">Debit</th><th className="text-right">Kredit</th></tr></thead>
              <tbody>
                {used.map((a) => {
                  const pick = st.ns[a.code]
                  const ok = pick === a.normal
                  return (
                    <tr key={a.code} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-1.5">{a.code} {a.name}</td>
                      <td>
                        <div className="flex gap-1">{(['D', 'K'] as const).map((p) => (
                          <button key={p} onClick={() => save({ ...st, ns: { ...st.ns, [a.code]: p } })} className={`rounded-md px-2 py-0.5 text-xs font-semibold ${pick === p ? (ok ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white') : 'bg-slate-100 dark:bg-slate-800'}`}>{p === 'D' ? 'Debit' : 'Kredit'}</button>
                        ))}</div>
                      </td>
                      <td className="text-right">{ok && a.normal === 'D' ? rp(base[a.code]) : ''}</td>
                      <td className="text-right">{ok && a.normal === 'K' ? rp(base[a.code]) : ''}</td>
                    </tr>
                  )
                })}
                {nsDone && (
                  <tr className="font-bold"><td className="py-2">Jumlah</td><td />
                    <td className="text-right">{rp(used.filter((a) => a.normal === 'D').reduce((n, a) => n + base[a.code], 0))}</td>
                    <td className="text-right">{rp(used.filter((a) => a.normal === 'K').reduce((n, a) => n - base[a.code], 0))}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">Saldo normal: Aset, Prive, Beban = Debit · Utang, Modal, Pendapatan, Akumulasi Penyusutan = Kredit.</p>
          {nsDone && <p className="mt-2 text-sm text-emerald-600">✓ Neraca saldo seimbang (balance). Lanjutkan ke jurnal penyesuaian.</p>}
          {nsDone && <button className="btn-primary mt-3" onClick={() => setStep('penyesuaian')}>Lanjut →</button>}
        </Section>
      )}

      {step === 'penyesuaian' && (
        <Section title="Jurnal Penyesuaian 31 Desember 2026">
          <div className="space-y-2">
            {ADJS.map((a, i) => {
              const v = st.adj[i] ?? { d: '', k: '', amt: '' }
              const filled = v.d && v.k && v.amt
              return (
                <div key={i} className="grid gap-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 md:grid-cols-[1fr_180px_180px_140px]">
                  <div>{String.fromCharCode(97 + i)}. {a.desc}
                    {filled && <p className={`mt-1 text-xs ${aOk(i) ? 'text-emerald-600' : 'text-rose-600'}`}>{aOk(i) ? `✓ ${a.why}` : '✗ Periksa akun dan nominalnya.'}</p>}
                  </div>
                  <div><span className="text-xs text-slate-500">Debit</span><AccSelect value={v.d} ok={v.d ? v.d === a.d : null} onChange={(x) => save({ ...st, adj: { ...st.adj, [i]: { ...v, d: x } } })} /></div>
                  <div><span className="text-xs text-slate-500">Kredit</span><AccSelect value={v.k} ok={v.k ? v.k === a.k : null} onChange={(x) => save({ ...st, adj: { ...st.adj, [i]: { ...v, k: x } } })} /></div>
                  <div><span className="text-xs text-slate-500">Nominal (Rp)</span><input className="input !py-1.5 text-xs" value={v.amt} placeholder="angka saja" onChange={(e) => save({ ...st, adj: { ...st.adj, [i]: { ...v, amt: e.target.value } } })} /></div>
                </div>
              )
            })}
          </div>
          {adjDone && <button className="btn-primary mt-4" onClick={() => setStep('laporan')}>Susun laporan keuangan →</button>}
        </Section>
      )}

      {step === 'laporan' && <Reports adjusted={adjusted} />}
    </div>
  )
}

function Row({ l, v, b, indent }: { l: string; v: string; b?: boolean; indent?: boolean }) {
  return <p className={`flex justify-between py-0.5 ${b ? 'border-t border-slate-300 font-semibold dark:border-slate-600' : ''} ${indent ? 'pl-4' : ''}`}><span>{l}</span><span>{v}</span></p>
}

function Reports({ adjusted }: { adjusted: Record<string, number> }) {
  const val = (c: string) => Math.abs(adjusted[c] ?? 0)
  const rev = val('411')
  const exps = ACCOUNTS.filter((a) => a.type === 'Beban' && adjusted[a.code])
  const totalExp = exps.reduce((n, a) => n + val(a.code), 0)
  const ni = rev - totalExp
  const modalAkhir = val('311') + ni - val('312')
  const assets = ACCOUNTS.filter((a) => a.type === 'Aset' && adjusted[a.code])
  const totalAssets = assets.reduce((n, a) => n + val(a.code), 0) - val('122')
  const liabs = ACCOUNTS.filter((a) => a.type === 'Utang' && adjusted[a.code])
  const totalLiab = liabs.reduce((n, a) => n + val(a.code), 0)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title="Laporan Laba Rugi (Desember 2026)">
        <div className="text-sm">
          <Row l="Pendapatan Jasa" v={rp(rev)} />
          <p className="mt-2 font-medium">Beban usaha:</p>
          {exps.map((a) => <Row key={a.code} l={a.name} v={rp(val(a.code))} indent />)}
          <Row l="Total beban" v={`(${rp(totalExp)})`} b />
          <Row l={ni >= 0 ? 'Laba Bersih' : 'Rugi Bersih'} v={rp(ni)} b />
        </div>
      </Section>
      <Section title="Laporan Perubahan Modal">
        <div className="text-sm">
          <Row l="Modal awal 1 Des" v={rp(val('311'))} />
          <Row l="Laba bersih" v={rp(ni)} indent />
          <Row l="Prive" v={`(${rp(val('312'))})`} indent />
          <Row l="Modal akhir 31 Des" v={rp(modalAkhir)} b />
        </div>
      </Section>
      <Section title="Neraca (Laporan Posisi Keuangan) 31 Des 2026">
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="font-medium">Aset</p>
            {assets.map((a) => <Row key={a.code} l={a.name} v={rp(val(a.code))} />)}
            <Row l="Akum. Penyusutan Peralatan" v={`(${rp(val('122'))})`} />
            <Row l="Total Aset" v={rp(totalAssets)} b />
          </div>
          <div>
            <p className="font-medium">Utang & Modal</p>
            {liabs.map((a) => <Row key={a.code} l={a.name} v={rp(val(a.code))} />)}
            <Row l="Modal akhir" v={rp(modalAkhir)} />
            <Row l="Total Utang + Modal" v={rp(totalLiab + modalAkhir)} b />
          </div>
        </div>
        <p className={`mt-3 text-sm font-semibold ${totalAssets === totalLiab + modalAkhir ? 'text-emerald-600' : 'text-rose-600'}`}>{totalAssets === totalLiab + modalAkhir ? '✓ Seimbang: Harta = Utang + Modal' : 'Tidak seimbang'}</p>
      </Section>
      <Section title="Jurnal Penutup">
        <ol className="list-decimal space-y-2 pl-5 text-sm">
          <li>Menutup pendapatan: <b>Pendapatan Jasa (D)</b> {rp(rev)} / <b>Ikhtisar Laba Rugi (K)</b></li>
          <li>Menutup beban: <b>Ikhtisar Laba Rugi (D)</b> {rp(totalExp)} / masing-masing akun beban (K)</li>
          <li>Menutup ikhtisar laba rugi: <b>Ikhtisar Laba Rugi (D)</b> {rp(ni)} / <b>Modal (K)</b></li>
          <li>Menutup prive: <b>Modal (D)</b> {rp(val('312'))} / <b>Prive (K)</b></li>
        </ol>
        <p className="mt-3 text-xs text-slate-500">Setelah jurnal penutup, akun nominal (pendapatan, beban, prive) bersaldo nol; yang tersisa hanya akun riil di neraca saldo setelah penutupan.</p>
      </Section>
    </div>
  )
}
