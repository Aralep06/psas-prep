/** Jadwal PSAS XII Humanities (dari file jadwal_pas.xlsx). Tanggal format YYYY-MM-DD. */
export interface ExamDay {
  date: string
  subjects: string[] // id mapel
}

export const SCHEDULE: ExamDay[] = [
  { date: '2026-12-10', subjects: ['mtk', 'ekonomi'] },
  { date: '2026-12-11', subjects: ['bindo', 'geografi'] },
  { date: '2026-12-12', subjects: ['bing', 'pai'] },
  { date: '2026-12-14', subjects: ['informatika'] },
  { date: '2026-12-15', subjects: ['bingadv', 'ppkn'] },
  { date: '2026-12-16', subjects: ['sosiologi'] },
]

/** Tanggal lokal hari ini (bukan UTC) dalam format YYYY-MM-DD */
export function todayLocal(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function examDateOf(subjectId: string) {
  return SCHEDULE.find((d) => d.subjects.includes(subjectId))?.date
}

export function formatDate(iso: string, long = true) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' })
}

/** Selisih hari (tanggal ujian − hari ini) */
export function daysUntil(iso: string, today = todayLocal()) {
  const toUtc = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) }
  return Math.round((toUtc(iso) - toUtc(today)) / 86400000)
}
