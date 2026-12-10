import type { CaseQuestion, EssayQuestion, MultiQuestion, ChecklistItem, Flashcard, MatchQuestion, MCQuestion, TFQuestion } from '../types'

/** Opsi ditulis sebagai [teks, pembahasan]. Indeks jawaban mulai dari 0. */
type Opt = [string, string]

export const mc = (id: string, topic: string, question: string, options: Opt[], answer: number): MCQuestion => ({
  id, type: 'mcq', topic, question, answer, options: options.map(([text, why]) => ({ text, why })),
})

export const cs = (id: string, topic: string, scenario: string, question: string, options: Opt[], answer: number): CaseQuestion => ({
  id, type: 'case', topic, scenario, question, answer, options: options.map(([text, why]) => ({ text, why })),
})

export const tf = (id: string, topic: string, statement: string, answer: boolean, explanation: string): TFQuestion => ({
  id, type: 'tf', topic, statement, answer, explanation,
})

export const mt = (id: string, topic: string, question: string, pairs: [string, string][], explanation?: string): MatchQuestion => ({
  id, type: 'match', topic, question, explanation, pairs: pairs.map(([left, right]) => ({ left, right })),
})

export const fc = (pairs: [string, string][]): Flashcard[] => pairs.map(([front, back]) => ({ front, back }))

export const ck = (prefix: string, items: string[]): ChecklistItem[] => items.map((text, i) => ({ id: `${prefix}-${i + 1}`, text }))

/** PG kompleks: opsi ditulis [teks, benar?, pembahasan] */
export const mx = (id: string, topic: string, scenario: string | undefined, question: string, options: [string, boolean, string][]): MultiQuestion => ({
  id, type: 'multi', topic, scenario, question, options: options.map(([text, correct, why]) => ({ text, correct, why })),
})

export const es = (id: string, topic: string, scenario: string | undefined, question: string, rubric: string[]): EssayQuestion => ({
  id, type: 'essay', topic, scenario, question, rubric,
})
