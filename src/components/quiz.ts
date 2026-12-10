import type { Question } from '../types'

export interface EssayAnswer { text: string; self?: number }
export type Answer = number | boolean | Record<number, number> | number[] | EssayAnswer | undefined

export const TYPE_LABEL: Record<Question['type'], string> = {
  mcq: 'Pilihan Ganda',
  multi: 'PG Kompleks',
  case: 'Analisis Kasus',
  tf: 'Benar / Salah',
  match: 'Menjodohkan',
  essay: 'Uraian',
}

/** Skor 0..1 untuk satu soal */
export function scoreQuestion(q: Question, a: Answer): number {
  if (a === undefined) return 0
  switch (q.type) {
    case 'mcq':
    case 'case':
    case 'tf':
      return a === q.answer ? 1 : 0
    case 'match': {
      const m = a as Record<number, number>
      return q.pairs.filter((_, i) => m[i] === i).length / q.pairs.length
    }
    case 'multi': {
      // PG kompleks: skor sebanding dengan jumlah opsi yang diputuskan benar (dipilih/tidak dipilih)
      const sel = new Set(a as number[])
      return q.options.filter((o, i) => o.correct === sel.has(i)).length / q.options.length
    }
    case 'essay':
      return (a as EssayAnswer).self ?? 0
  }
}

export function isAnswered(q: Question, a: Answer) {
  if (a === undefined) return false
  if (q.type === 'match') return Object.keys(a as object).length === q.pairs.length
  if (q.type === 'multi') return (a as number[]).length > 0
  if (q.type === 'essay') return (a as EssayAnswer).text.trim().length > 0
  return true
}
