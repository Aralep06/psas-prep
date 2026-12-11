import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Feedback, Pill, Section } from '../ui'
import { ClassifyGame } from './common'

const norm = (s: string) => s.toLowerCase().replace(/analyz/g, 'analys').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

const PASSIVE = [
  { active: 'The committee announces the results every year.', tense: 'Simple present: am/is/are + V3', accept: ['The results are announced by the committee every year.', 'The results are announced every year by the committee.', 'The results are announced every year.'] },
  { active: 'Researchers are conducting a new experiment.', tense: 'Present continuous: am/is/are + being + V3', accept: ['A new experiment is being conducted by researchers.', 'A new experiment is being conducted by the researchers.', 'A new experiment is being conducted.'] },
  { active: 'The students have submitted their essays.', tense: 'Present perfect: have/has + been + V3', accept: ['Their essays have been submitted by the students.', 'The essays have been submitted by the students.', 'Their essays have been submitted.'] },
  { active: 'The government built the bridge in 2019.', tense: 'Simple past: was/were + V3', accept: ['The bridge was built by the government in 2019.', 'The bridge was built in 2019 by the government.', 'The bridge was built in 2019.'] },
  { active: 'Scientists will publish the findings next month.', tense: 'Simple future: will + be + V3', accept: ['The findings will be published by scientists next month.', 'The findings will be published next month by scientists.', 'The findings will be published next month.'] },
  { active: 'Students must wear a uniform.', tense: 'Modal: modal + be + V3', accept: ['A uniform must be worn by students.', 'A uniform must be worn.', 'Uniforms must be worn by students.'] },
  { active: 'The team was analysing the data when the power went out.', tense: 'Past continuous: was/were + being + V3', accept: ['The data was being analysed by the team when the power went out.', 'The data were being analysed by the team when the power went out.', 'The data was being analysed when the power went out.', 'The data were being analysed when the power went out.'] },
  { active: 'They had completed the project before the deadline.', tense: 'Past perfect: had + been + V3', accept: ['The project had been completed before the deadline.', 'The project had been completed by them before the deadline.'] },
]

function PassiveTransformer() {
  const [i, setI] = useState(0)
  const [input, setInput] = useState('')
  const [res, setRes] = useState<null | boolean>(null)
  const [score, setScore] = useState<Record<number, boolean>>({})
  const item = PASSIVE[i]
  const check = () => {
    const ok = item.accept.some((a) => norm(a) === norm(input))
    setRes(ok)
    setScore({ ...score, [i]: ok })
  }
  const next = () => { setI((i + 1) % PASSIVE.length); setInput(''); setRes(null) }
  return (
    <Section title="Active → Passive Transformer" right={<span className="text-xs text-slate-500">Benar {Object.values(score).filter(Boolean).length}/{PASSIVE.length}</span>}>
      <div className="mb-3 flex flex-wrap gap-1.5">{PASSIVE.map((_, k) => <Pill key={k} active={k === i} onClick={() => { setI(k); setInput(''); setRes(null) }}>{k + 1}{score[k] === true ? ' ✓' : score[k] === false ? ' ✗' : ''}</Pill>)}</div>
      <p className="rounded-xl bg-slate-50 p-3 text-lg font-medium dark:bg-slate-800/50">{item.active}</p>
      <details className="mt-2 text-sm text-slate-500"><summary className="cursor-pointer">Petunjuk rumus</summary>{item.tense}. Objek aktif menjadi subjek pasif; "by + agent" boleh dihilangkan jika tidak penting.</details>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input className="input" value={input} onChange={(e) => { setInput(e.target.value); setRes(null) }} onKeyDown={(e) => e.key === 'Enter' && input && check()} placeholder="Tulis kalimat pasifnya…" />
        <button className="btn-primary shrink-0" disabled={!input} onClick={check}>Periksa</button>
        <button className="btn-ghost shrink-0" onClick={next}>Berikutnya <ChevronRight className="h-4 w-4" /></button>
      </div>
      {res !== null && (
        <Feedback ok={res}>
          {res ? 'Tepat! ' : 'Belum tepat. '}Contoh jawaban: <b>{item.accept[0]}</b><br /><span className="text-xs">Rumus: {item.tense}</span>
        </Feedback>
      )}
    </Section>
  )
}

const CLAUSES = [
  { text: 'The girl [who won the debate] is my cousin.', cat: 'Adjective clause', why: 'Relative pronoun "who" menerangkan noun "the girl" (defining, tanpa koma).' },
  { text: 'My father, [who works in Jakarta], comes home every weekend.', cat: 'Adjective clause', why: 'Non-defining (diapit koma): informasi tambahan tentang "my father"; tidak boleh memakai "that".' },
  { text: 'This is the school [where my parents met].', cat: 'Adjective clause', why: 'Relative adverb "where" menerangkan noun tempat "the school".' },
  { text: '[What she said] surprised everyone.', cat: 'Noun clause', why: 'Noun clause berfungsi sebagai subject kalimat.' },
  { text: 'I wonder [whether the test will be difficult].', cat: 'Noun clause', why: 'Noun clause (whether/if) berfungsi sebagai object dari "wonder".' },
  { text: 'The problem is [that we do not have enough time].', cat: 'Noun clause', why: 'Noun clause sebagai complement setelah to be.' },
  { text: '[Although it was raining], they continued the match.', cat: 'Adverb clause', why: 'Adverb clause of contrast/concession (although).' },
  { text: 'She studied hard [so that she could pass the exam].', cat: 'Adverb clause', why: 'Adverb clause of purpose (so that).' },
  { text: '[If you heat ice], it melts.', cat: 'Adverb clause', why: 'Adverb clause of condition (if).' },
  { text: '[Because the road was flooded], the bus was late.', cat: 'Adverb clause', why: 'Adverb clause of cause/reason (because).' },
]

const EXPOSITION = [
  { text: 'Schools should provide healthy canteens for every student.', cat: 'Thesis', why: 'Pernyataan posisi penulis di awal teks.' },
  { text: 'First, nutritious food improves concentration. Students who eat balanced meals perform better in class.', cat: 'Argument', why: 'Alasan pendukung (ditandai internal conjunction "First").' },
  { text: 'Furthermore, healthy canteens build good eating habits that last into adulthood.', cat: 'Argument', why: 'Argumen kedua ("Furthermore").' },
  { text: 'Therefore, it is clear that healthy canteens are essential for every school.', cat: 'Reiteration', why: 'Penegasan ulang tesis ("Therefore").' },
]

const DISCUSSION = [
  { text: 'Many people debate whether students should wear school uniforms.', cat: 'Issue', why: 'Memperkenalkan isu yang diperdebatkan.' },
  { text: 'Supporters say uniforms reduce social gaps and create a sense of belonging.', cat: 'Arguments for', why: 'Pendapat pro (supporters).' },
  { text: 'On the other hand, opponents argue that uniforms limit self-expression and cost parents money.', cat: 'Arguments against', why: 'Pendapat kontra ("On the other hand").' },
  { text: 'In my opinion, schools could keep uniforms but allow a free-dress day once a week.', cat: 'Conclusion / Recommendation', why: 'Simpulan dan rekomendasi penulis.' },
]

const NARRATIVE = [
  { text: 'Once upon a time, a clever mouse deer lived near a wide river.', cat: 'Orientation', why: 'Memperkenalkan tokoh, waktu, dan tempat.' },
  { text: 'One day, he wanted to cross the river, but hungry crocodiles were waiting in the water.', cat: 'Complication', why: 'Munculnya masalah/konflik.' },
  { text: 'He tricked the crocodiles into lining up so he could count them, then jumped across their backs to the other side.', cat: 'Resolution', why: 'Penyelesaian masalah.' },
  { text: 'The moral of the story is that intelligence can overcome strength.', cat: 'Coda / Re-orientation', why: 'Pesan moral (opsional).' },
]

const CONDITIONALS = [
  { text: 'If you put oil in water, it floats.', cat: 'Type 0', why: 'Fakta umum: If + simple present, simple present.' },
  { text: 'If the bus comes late again, I will complain to the driver.', cat: 'Type 1', why: 'Mungkin terjadi: If + simple present, will + V1.' },
  { text: 'You can borrow my notes if you need them.', cat: 'Type 1', why: 'Mungkin terjadi: if + simple present, can + V1 (if-clause di belakang).' },
  { text: 'If I were the class leader, I would organise a study group.', cat: 'Type 2', why: 'Tidak nyata sekarang: If + were, would + V1.' },
  { text: 'If she lived closer, she could help us with the essay.', cat: 'Type 2', why: 'Tidak nyata sekarang: If + simple past, could + V1. Fakta: she doesn’t live close.' },
  { text: 'If they had left earlier, they would have arrived on time.', cat: 'Type 3', why: 'Tidak nyata di masa lampau: If + had + V3, would have + V3.' },
  { text: 'If I had known the answer, I would have raised my hand.', cat: 'Type 3', why: 'Tidak nyata di masa lampau. Fakta: I didn’t know the answer.' },
  { text: 'If you mix yellow and blue, you get green.', cat: 'Type 0', why: 'Fakta umum: simple present di kedua klausa.' },
]

export function BingAdvLab() {
  return (
    <div className="space-y-4">
      <PassiveTransformer />
      <ClassifyGame title="Conditional Sentence Identifier: kalimat berikut termasuk type…" intro="Perhatikan tense di if-clause dan main clause." categories={['Type 0', 'Type 1', 'Type 2', 'Type 3']} items={CONDITIONALS} />
      <ClassifyGame title="Clause Identifier: klausa dalam [kurung siku] termasuk…" categories={['Adjective clause', 'Noun clause', 'Adverb clause']} items={CLAUSES} />
      <ClassifyGame title="Text Structure Analyzer · Analytical Exposition" categories={['Thesis', 'Argument', 'Reiteration']} items={EXPOSITION} />
      <ClassifyGame title="Text Structure Analyzer · Discussion Text" categories={['Issue', 'Arguments for', 'Arguments against', 'Conclusion / Recommendation']} items={DISCUSSION} />
      <ClassifyGame title="Text Structure Analyzer · Narrative Text" categories={['Orientation', 'Complication', 'Resolution', 'Coda / Re-orientation']} items={NARRATIVE} />
    </div>
  )
}
