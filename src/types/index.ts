export type Category = 'wajib' | 'pilihan'

export interface Option {
  text: string
  /** Pembahasan opsi: mengapa benar / salah */
  why: string
}

interface BaseQuestion {
  id: string
  /** Topik / nomor indikator yang diuji */
  topic?: string
}

export interface MCQuestion extends BaseQuestion {
  type: 'mcq'
  question: string
  options: Option[]
  answer: number
}

/** Analisis kasus: soal pilihan ganda dengan stimulus kasus */
export interface CaseQuestion extends BaseQuestion {
  type: 'case'
  scenario: string
  question: string
  options: Option[]
  answer: number
}

export interface TFQuestion extends BaseQuestion {
  type: 'tf'
  statement: string
  answer: boolean
  explanation: string
}

export interface MatchQuestion extends BaseQuestion {
  type: 'match'
  question: string
  pairs: { left: string; right: string }[]
  explanation?: string
}

/** PG Kompleks: boleh lebih dari satu jawaban benar */
export interface MultiQuestion extends BaseQuestion {
  type: 'multi'
  scenario?: string
  question: string
  options: (Option & { correct: boolean })[]
}

/** Uraian: dijawab bebas, lalu dinilai sendiri dengan kunci/rubrik */
export interface EssayQuestion extends BaseQuestion {
  type: 'essay'
  scenario?: string
  question: string
  /** Poin-poin kunci jawaban */
  rubric: string[]
}

export type Question = MCQuestion | CaseQuestion | TFQuestion | MatchQuestion | MultiQuestion | EssayQuestion

export interface Flashcard {
  front: string
  back: string
}

export interface SummarySection {
  title: string
  points: string[]
  /** Catatan / tips singkat */
  note?: string
}

export interface ChecklistItem {
  id: string
  text: string
}

export interface Subject {
  id: string
  name: string
  short: string
  category: Category
  topic: string
  color: string // nama warna tailwind: indigo, emerald, ...
  icon: string // nama ikon lucide
  labTitle: string
  summary: SummarySection[]
  flashcards: Flashcard[]
  questions: Question[]
  checklist: ChecklistItem[]
  /** Sumber/catatan materi */
  sourceNote?: string
}

export interface QuizAttempt {
  score: number // 0-100
  date: string
  mode: 'latihan' | 'ujian'
}

export interface SubjectProgress {
  checklist: Record<string, boolean>
  attempts: QuizAttempt[]
  knownCards: Record<number, boolean>
  lab: Record<string, unknown>
}

export interface ExamEval {
  /** Rating ujian 1–10 */
  rating?: number
  /** Catatan evaluasi setelah ujian */
  note?: string
  updatedAt?: string
}

export interface ProgressState {
  version: 1
  subjects: Record<string, SubjectProgress>
  customQuestions: Record<string, Question[]>
  /** Evaluasi ujian per id mapel */
  exams?: Record<string, ExamEval>
}
