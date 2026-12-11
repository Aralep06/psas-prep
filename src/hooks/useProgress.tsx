import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import type { ExamEval, ProgressState, Question, QuizAttempt, Subject, SubjectProgress } from '../types'
import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'psas-prep-progress-v1'

const emptySubject = (): SubjectProgress => ({ checklist: {}, attempts: [], knownCards: {}, lab: {} })
const emptyState = (): ProgressState => ({ version: 1, subjects: {}, customQuestions: {}, exams: {} })

interface Ctx {
  state: ProgressState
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

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useLocalStorage<ProgressState>(STORAGE_KEY, emptyState)

  const update = useCallback(
    (id: string, fn: (s: SubjectProgress) => SubjectProgress) =>
      setState((prev) => ({
        ...prev,
        subjects: { ...prev.subjects, [id]: fn({ ...emptySubject(), ...prev.subjects[id] }) },
      })),
    [setState],
  )

  const value = useMemo<Ctx>(
    () => ({
      state,
      get: (id) => ({ ...emptySubject(), ...state.subjects[id] }),
      toggleCheck: (sid, item) =>
        update(sid, (s) => ({ ...s, checklist: { ...s.checklist, [item]: !s.checklist[item] } })),
      setAllChecks: (sid, ids, v) =>
        update(sid, (s) => ({ ...s, checklist: Object.fromEntries(ids.map((i) => [i, v])) })),
      addAttempt: (sid, a) => update(sid, (s) => ({ ...s, attempts: [...s.attempts, a].slice(-30) })),
      setKnown: (sid, idx, v) => update(sid, (s) => ({ ...s, knownCards: { ...s.knownCards, [idx]: v } })),
      setLab: (sid, key, v) => update(sid, (s) => ({ ...s, lab: { ...s.lab, [key]: v } })),
      setExam: (sid, patch) =>
        setState((prev) => ({
          ...prev,
          exams: { ...prev.exams, [sid]: { ...prev.exams?.[sid], ...patch, updatedAt: new Date().toISOString() } },
        })),
      importState: (data) => {
        if (!data || typeof data !== 'object') throw new Error('Format JSON tidak dikenali.')
        const d = data as Partial<ProgressState> & { progress?: Partial<ProgressState> }
        const src = d.progress ?? d
        const subjects = src.subjects && typeof src.subjects === 'object' ? src.subjects : {}
        const custom = src.customQuestions && typeof src.customQuestions === 'object' ? src.customQuestions : {}
        const nQ = Object.values(custom).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0)
        const exams = src.exams && typeof src.exams === 'object' ? src.exams : {}
        setState({ version: 1, subjects, customQuestions: custom, exams })
        return `Progres ${Object.keys(subjects).length} mapel dan ${nQ} soal tambahan berhasil diimpor.`
      },
      resetAll: () => setState(emptyState()),
    }),
    [state, update, setState],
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
