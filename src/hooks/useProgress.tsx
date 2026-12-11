import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ExamEval, ProgressState, Question, QuizAttempt, Subject, SubjectProgress } from '../types'
import { useLocalStorage } from './useLocalStorage'
import {
  META, applyDoc, connectCloud, docFor, hasData, hasRuntime, keysOf, mergeLegacy, subjectKey,
  type CollRef, type SyncStatus,
} from './cloudSync'

/** Key lama (sebelum ada akun); dipindahkan sekali ke profil pertama yang dibuka. */
const LEGACY_KEY = 'psas-prep-progress-v1'

function migrateLegacy(storageKey: string) {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy == null) return
    if (localStorage.getItem(storageKey) == null) localStorage.setItem(storageKey, legacy)
    localStorage.setItem(`${LEGACY_KEY}-migrated`, legacy)
    localStorage.removeItem(LEGACY_KEY)
    localStorage.removeItem('psas-prep-stamps-v1')
  } catch { /* */ }
}

const emptySubject = (): SubjectProgress => ({ checklist: {}, attempts: [], knownCards: {}, lab: {} })
const emptyState = (): ProgressState => ({ version: 1, subjects: {}, customQuestions: {}, exams: {} })

interface Ctx {
  state: ProgressState
  sync: SyncStatus
  get: (id: string) => SubjectProgress
  toggleCheck: (subjectId: string, itemId: string) => void
  setAllChecks: (subjectId: string, ids: string[], value: boolean) => void
  addAttempt: (subjectId: string, attempt: QuizAttempt) => void
  setKnown: (subjectId: string, idx: number, value: boolean) => void
  setLab: (subjectId: string, key: string, value: unknown) => void
  setExam: (subjectId: string, patch: ExamEval) => void
  importState: (data: unknown) => string
  resetAll: () => void
}

const ProgressContext = createContext<Ctx | null>(null)

const readStamps = (key: string): Record<string, number> => {
  try { return JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, number> } catch { return {} }
}

interface ProviderProps {
  children: ReactNode
  /** Key localStorage progres, mis. `psas_progress_<id>` atau `psas_progress_guest` */
  storageKey: string
  /** Id akun untuk sinkron cloud; null = hanya lokal (Mode Tamu) */
  cloudAccountId: string | null
}

/** Pasang ulang (prop `key`) setiap kali pengguna berganti. */
export function ProgressProvider({ children, storageKey, cloudAccountId }: ProviderProps) {
  useState(() => migrateLegacy(storageKey))
  const STAMPS_KEY = `${storageKey}__sync`
  const [state, setState] = useLocalStorage<ProgressState>(storageKey, emptyState)
  const [sync, setSync] = useState<SyncStatus>(() => (cloudAccountId && hasRuntime() ? 'connecting' : 'local'))

  // Waktu perubahan terakhir per dokumen (lokal) dan versi yang sudah ada di cloud.
  const stamps = useRef<Record<string, number>>(readStamps(STAMPS_KEY))
  const pushed = useRef<Record<string, number> | null>(null)
  const stateRef = useRef(state)
  const coll = useRef<CollRef | null>(null)
  const flushing = useRef(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => { stateRef.current = state }, [state])

  const saveStamps = useCallback(() => { try { localStorage.setItem(STAMPS_KEY, JSON.stringify(stamps.current)) } catch { /* */ } }, [STAMPS_KEY])
  const touch = useCallback((keys: string[]) => {
    const now = Date.now()
    for (const k of keys) stamps.current[k] = Math.max(now, (stamps.current[k] ?? 0) + 1)
    saveStamps()
  }, [saveStamps])

  /* ---------- kirim perubahan ke cloud ---------- */
  const flush = useCallback(async function run(): Promise<void> {
    const c = coll.current
    const done = pushed.current
    if (!c || !done || flushing.current) return
    flushing.current = true
    try {
      for (;;) {
        const key = Object.keys(stamps.current).find((k) => stamps.current[k] > (done[k] ?? 0))
        if (!key) break
        setSync('saving')
        const at = stamps.current[key]
        await c.doc(key).set(docFor(stateRef.current, key, at))
        done[key] = at
      }
      setSync('synced')
    } catch {
      setSync('offline')
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void run(), 15000)
    } finally {
      flushing.current = false
    }
  }, [])

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => void flush(), 700)
  }, [flush])

  useEffect(() => { if (pushed.current) schedule() }, [state, schedule])

  /* ---------- terima data dari cloud ---------- */
  useEffect(() => {
    if (!cloudAccountId || !hasRuntime()) return
    let unsub: (() => void) | undefined
    let alive = true
    const slow = window.setTimeout(() => { if (alive && !pushed.current) setSync('offline') }, 10000)

    void connectCloud(cloudAccountId).then((c) => {
      if (!alive) return
      if (!c) { window.clearTimeout(slow); setSync('local'); return }
      coll.current = c.coll
      unsub = c.coll.onSnapshot(
        (snap) => {
          const first = !pushed.current && !snap.metadata.fromCache
          let next = stateRef.current
          const remoteAt: Record<string, number> = {}
          for (const d of snap.docs) {
            const body = d.data()
            if (!d.exists || !body) continue
            const at = Number(body.updatedAt) || 0
            remoteAt[d.id] = at
            if (d.metadata.hasPendingWrites) continue
            const local = stamps.current[d.id] ?? 0
            if (first && local === 0 && hasData(next, d.id)) {
              // Data lama di perangkat ini: gabungkan dengan cloud, lalu unggah hasilnya.
              next = mergeLegacy(next, body, d.id)
              stamps.current[d.id] = Date.now()
            } else if (at > local) {
              next = applyDoc(next, d.id, body)
              stamps.current[d.id] = at
            }
          }
          if (first) {
            window.clearTimeout(slow)
            // Data lokal yang belum pernah ada di cloud ikut diunggah (migrasi pertama).
            for (const k of keysOf(next)) if (!(k in remoteAt) && !stamps.current[k] && hasData(next, k)) stamps.current[k] = Date.now()
            pushed.current = { ...remoteAt }
            setSync('synced')
          } else if (pushed.current) {
            for (const [k, at] of Object.entries(remoteAt)) if (at > (pushed.current[k] ?? 0)) pushed.current[k] = at
          }
          saveStamps()
          if (next !== stateRef.current) { stateRef.current = next; setState(next) }
          if (pushed.current) schedule()
        },
        () => { window.clearTimeout(slow); setSync('offline') },
      )
    })
    return () => { alive = false; window.clearTimeout(slow); unsub?.() }
  }, [schedule, setState, cloudAccountId, saveStamps])

  /* ---------- aksi ---------- */
  const update = useCallback(
    (id: string, fn: (s: SubjectProgress) => SubjectProgress) => {
      touch([subjectKey(id)])
      setState((prev) => ({
        ...prev,
        subjects: { ...prev.subjects, [id]: fn({ ...emptySubject(), ...prev.subjects[id] }) },
      }))
    },
    [setState, touch],
  )

  const value = useMemo<Ctx>(
    () => ({
      state,
      sync,
      get: (id) => ({ ...emptySubject(), ...state.subjects[id] }),
      toggleCheck: (sid, item) =>
        update(sid, (s) => ({ ...s, checklist: { ...s.checklist, [item]: !s.checklist[item] } })),
      setAllChecks: (sid, ids, v) =>
        update(sid, (s) => ({ ...s, checklist: Object.fromEntries(ids.map((i) => [i, v])) })),
      addAttempt: (sid, a) => update(sid, (s) => ({ ...s, attempts: [...s.attempts, a].slice(-30) })),
      setKnown: (sid, idx, v) => update(sid, (s) => ({ ...s, knownCards: { ...s.knownCards, [idx]: v } })),
      setLab: (sid, key, v) => update(sid, (s) => ({ ...s, lab: { ...s.lab, [key]: v } })),
      setExam: (sid, patch) => {
        touch([META])
        setState((prev) => ({
          ...prev,
          exams: { ...prev.exams, [sid]: { ...prev.exams?.[sid], ...patch, updatedAt: new Date().toISOString() } },
        }))
      },
      importState: (data) => {
        if (!data || typeof data !== 'object') throw new Error('Format JSON tidak dikenali.')
        const d = data as Partial<ProgressState> & { progress?: Partial<ProgressState> }
        const src = d.progress ?? d
        const subjects = src.subjects && typeof src.subjects === 'object' ? src.subjects : {}
        const custom = src.customQuestions && typeof src.customQuestions === 'object' ? src.customQuestions : {}
        const nQ = Object.values(custom).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0)
        const exams = src.exams && typeof src.exams === 'object' ? src.exams : {}
        const next: ProgressState = { version: 1, subjects, customQuestions: custom, exams }
        touch([...new Set([...keysOf(state), ...keysOf(next)])])
        setState(next)
        return `Progres ${Object.keys(subjects).length} mapel dan ${nQ} soal tambahan berhasil diimpor.`
      },
      resetAll: () => {
        touch(keysOf(state))
        setState(emptyState())
      },
    }),
    [state, sync, update, setState, touch],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress harus di dalam ProgressProvider')
  return ctx
}

/** Statistik ringkas satu mapel. */
// eslint-disable-next-line react-refresh/only-export-components
export function subjectStats(subject: Subject, p: SubjectProgress) {
  const done = subject.checklist.filter((c) => p.checklist[c.id]).length
  const checklistPct = subject.checklist.length ? Math.round((done / subject.checklist.length) * 100) : 0
  const best = p.attempts.length ? Math.max(...p.attempts.map((a) => a.score)) : null
  const last = p.attempts.length ? p.attempts[p.attempts.length - 1].score : null
  // Kesiapan = 70% checklist kisi-kisi + 30% skor tryout terbaik
  const readiness = Math.round(checklistPct * 0.7 + (best ?? 0) * 0.3)
  return { done, total: subject.checklist.length, checklistPct, best, last, readiness }
}

// eslint-disable-next-line react-refresh/only-export-components
export function allQuestions(subject: Subject, custom: Record<string, Question[]>) {
  return [...subject.questions, ...(custom[subject.id] ?? [])]
}
