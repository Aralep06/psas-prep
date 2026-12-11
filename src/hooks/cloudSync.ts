/**
 * Sinkronisasi progres antar-perangkat lewat penyimpanan artifact Claude (`db`).
 *
 * Data tiap pengguna disimpan privat di `data/users/<id>/`:
 *   - `s-<idMapel>` : progres satu mapel (+ soal tambahan mapel itu)
 *   - `meta`        : rating & evaluasi ujian
 * Setiap dokumen membawa `updatedAt` (ms). Versi yang lebih baru menang.
 * Di luar artifact (npm run dev / file HTML offline) `window.claude` tidak ada,
 * jadi aplikasi tetap memakai localStorage saja.
 */
import type { ExamEval, ProgressState, Question, QuizAttempt, SubjectProgress } from '../types'
import { API_URL } from '../auth/config'
import { getToken } from '../auth/utils/jwt'

/* ---------- tipe minimal untuk runtime artifact ---------- */
export interface DocSnap { id: string; exists: boolean; data(): Record<string, unknown> | undefined; metadata: { fromCache: boolean; hasPendingWrites: boolean } }
export interface QuerySnap { docs: DocSnap[]; metadata: { fromCache: boolean; hasPendingWrites: boolean } }
export interface DocRef { set(d: Record<string, unknown>): Promise<void>; get(): Promise<DocSnap> }
export interface CollRef { doc(id: string): DocRef; onSnapshot(next: (s: QuerySnap) => void, err?: (e: { code: string; message: string }) => void): () => void }
export interface DB { collection(path: string): CollRef; doc(path: string): DocRef }
interface UserCap { id(): Promise<string | null> }
interface ClaudeRuntime { use(name: string): Promise<unknown> }

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'saving' | 'offline'

let dbPromise: Promise<{ db: DB; uid: string } | null> | null = null

/** db artifact + id akun Claude penonton; null bila bukan di artifact / belum login Claude. */
export function claudeDB(): Promise<{ db: DB; uid: string } | null> {
  const claude = (window as unknown as { claude?: ClaudeRuntime }).claude
  if (!claude?.use) return Promise.resolve(null)
  dbPromise ??= (async () => {
    try {
      const [db, user] = (await Promise.all([claude.use('db'), claude.use('user')])) as [DB | null, UserCap | null]
      if (!db || !user) return null
      const uid = await user.id()
      return uid ? { db, uid } : null
    } catch {
      return null
    }
  })()
  return dbPromise
}

/** Id aman untuk segmen path db. */
export const safeSegment = (id: string) => id.replace(/[^A-Za-z0-9_\-.~:@+]/g, '_').slice(0, 120) || 'x'

/**
 * Koleksi progres untuk satu akun:
 * - dengan backend (VITE_API_URL): REST `/progress` milik server;
 * - di artifact Claude tanpa backend: `data/users/<uidClaude>/acct-<idAkun>/progress`.
 */
export async function connectCloud(accountId: string): Promise<{ coll: CollRef } | null> {
  if (API_URL) return getToken() ? { coll: restCollection() } : null
  const c = await claudeDB()
  if (!c) return null
  try {
    return { coll: c.db.collection(`data/users/${c.uid}/acct-${safeSegment(accountId)}/progress`) }
  } catch {
    return null
  }
}

/** True bila progres akun bisa disinkronkan (backend atau artifact Claude). */
export const canSync = () => !!API_URL || hasRuntime()

/* ---------- adaptor REST (backend sendiri) ---------- */
const POLL_MS = 20000

function restCollection(): CollRef {
  const url = `${API_URL}/progress`
  const headers = (): Record<string, string> => ({ Authorization: `Bearer ${getToken() ?? ''}`, 'Content-Type': 'application/json' })
  const fail = async (res: Response) => {
    const body = (await res.json().catch(() => ({}))) as { message?: string }
    return Object.assign(new Error(body.message ?? `HTTP ${res.status}`), { code: res.status === 401 ? 'revoked' : 'unavailable' })
  }
  return {
    doc: (id: string) => ({
      async set(d) {
        const res = await fetch(url, { method: 'PUT', headers: headers(), body: JSON.stringify({ key: id, doc: d }) })
        if (!res.ok) throw await fail(res)
      },
      async get() {
        const res = await fetch(url, { headers: headers() })
        if (!res.ok) throw await fail(res)
        const d = ((await res.json()) as { docs: Record<string, Record<string, unknown>> }).docs[id]
        return { id, exists: !!d, data: () => d, metadata: { fromCache: false, hasPendingWrites: false } }
      },
    }),
    onSnapshot(next, err) {
      let stopped = false
      let last = ''
      const tick = async () => {
        if (stopped || document.visibilityState === 'hidden') return
        try {
          const res = await fetch(url, { headers: headers(), cache: 'no-store' })
          if (!res.ok) throw await fail(res)
          const docs = ((await res.json()) as { docs: Record<string, Record<string, unknown>> }).docs ?? {}
          const key = JSON.stringify(docs)
          if (stopped || (key === last && last !== '')) return
          last = key
          next({
            metadata: { fromCache: false, hasPendingWrites: false },
            docs: Object.entries(docs).map(([id, d]) => ({ id, exists: true, data: () => d, metadata: { fromCache: false, hasPendingWrites: false } })),
          })
        } catch (e) {
          const code = (e as { code?: string }).code ?? 'unavailable'
          if (code === 'revoked') { stopped = true; err?.({ code, message: (e as Error).message }) }
          // selain itu: coba lagi pada putaran berikutnya
        }
      }
      void tick()
      const iv = window.setInterval(() => void tick(), POLL_MS)
      const onFocus = () => void tick()
      window.addEventListener('focus', onFocus)
      document.addEventListener('visibilitychange', onFocus)
      return () => {
        stopped = true
        window.clearInterval(iv)
        window.removeEventListener('focus', onFocus)
        document.removeEventListener('visibilitychange', onFocus)
      }
    },
  }
}

export const hasRuntime = () => !!(window as unknown as { claude?: ClaudeRuntime }).claude?.use

/* ---------- pemetaan state <-> dokumen ---------- */
export const META = 'meta'
export const subjectKey = (sid: string) => `s-${sid}`

const emptySubject = (): SubjectProgress => ({ checklist: {}, attempts: [], knownCards: {}, lab: {} })
const clean = <T,>(v: T): T => JSON.parse(JSON.stringify(v ?? null)) as T

/** Semua kunci dokumen yang dimiliki state ini. */
export function keysOf(s: ProgressState): string[] {
  const ids = new Set([...Object.keys(s.subjects), ...Object.keys(s.customQuestions)])
  return [META, ...[...ids].map(subjectKey)]
}

export function docFor(s: ProgressState, key: string, updatedAt: number): Record<string, unknown> {
  if (key === META) return { exams: clean(s.exams ?? {}), updatedAt }
  const sid = key.slice(2)
  return { ...clean({ ...emptySubject(), ...s.subjects[sid] }), custom: clean(s.customQuestions[sid] ?? []), updatedAt }
}

/** Menerapkan isi dokumen ke state (tanpa mutasi). */
export function applyDoc(s: ProgressState, key: string, d: Record<string, unknown>): ProgressState {
  if (key === META) return { ...s, exams: (d.exams as Record<string, ExamEval>) ?? {} }
  const sid = key.slice(2)
  const p: SubjectProgress = {
    checklist: (d.checklist as Record<string, boolean>) ?? {},
    attempts: (d.attempts as QuizAttempt[]) ?? [],
    knownCards: (d.knownCards as Record<string, boolean>) ?? {},
    lab: (d.lab as Record<string, unknown>) ?? {},
  }
  const custom = (d.custom as Question[]) ?? []
  const customQuestions = { ...s.customQuestions }
  if (custom.length) customQuestions[sid] = custom
  else delete customQuestions[sid]
  return { ...s, subjects: { ...s.subjects, [sid]: p }, customQuestions }
}

/** Apakah bagian state untuk kunci ini berisi data. */
export function hasData(s: ProgressState, key: string): boolean {
  if (key === META) return Object.keys(s.exams ?? {}).length > 0
  const sid = key.slice(2)
  const p = s.subjects[sid]
  const truthy = (o?: Record<string, unknown>) => !!o && Object.values(o).some(Boolean)
  return !!p && (truthy(p.checklist) || p.attempts.length > 0 || truthy(p.knownCards) || Object.keys(p.lab ?? {}).length > 0) || (s.customQuestions[sid]?.length ?? 0) > 0
}

/**
 * Gabungan untuk data lama (sebelum sinkron) yang bertemu data cloud:
 * checklist/kartu hafal digabung, riwayat tryout disatukan, evaluasi dipilih yang terbaru.
 */
export function mergeLegacy(local: ProgressState, remote: Record<string, unknown>, key: string): ProgressState {
  const fromRemote = applyDoc(local, key, remote)
  if (key === META) {
    const a = local.exams ?? {}
    const b = fromRemote.exams ?? {}
    const exams: Record<string, ExamEval> = { ...a }
    for (const [k, v] of Object.entries(b)) if (!a[k] || (v.updatedAt ?? '') >= (a[k].updatedAt ?? '')) exams[k] = v
    return { ...local, exams }
  }
  const sid = key.slice(2)
  const l = { ...emptySubject(), ...local.subjects[sid] }
  const r = fromRemote.subjects[sid]
  const seen = new Set<string>()
  const attempts = [...r.attempts, ...l.attempts]
    .filter((a) => { const k = `${a.date}|${a.score}|${a.mode}`; if (seen.has(k)) return false; seen.add(k); return true })
    .sort((x, y) => (x.date < y.date ? -1 : 1))
    .slice(-30)
  const orMerge = (x: Record<string, boolean>, y: Record<string, boolean>) => {
    const o = { ...y }
    for (const [k, v] of Object.entries(x)) if (v) o[k] = true
    return o
  }
  const merged: SubjectProgress = {
    checklist: orMerge(l.checklist, r.checklist),
    attempts,
    knownCards: orMerge(l.knownCards as Record<string, boolean>, r.knownCards as Record<string, boolean>),
    lab: { ...l.lab, ...r.lab },
  }
  const lc = local.customQuestions[sid] ?? []
  const rc = fromRemote.customQuestions[sid] ?? []
  const ids = new Set(rc.map((q) => q.id))
  const custom = [...rc, ...lc.filter((q) => !ids.has(q.id))]
  const customQuestions = { ...local.customQuestions }
  if (custom.length) customQuestions[sid] = custom
  return { ...local, subjects: { ...local.subjects, [sid]: merged }, customQuestions }
}
