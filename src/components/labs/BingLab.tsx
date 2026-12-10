import { Eye, Highlighter } from 'lucide-react'
import { useState } from 'react'
import { Feedback, Pill, Section } from '../ui'

type Ref = [number, number, number] // [text, paragraph, sentence]
interface Text { title: string; paragraphs: string[][] }
interface LQ { type: string; q: string; options: string[]; answer: number; evidence: Ref[]; why: string }
interface PassageSet { name: string; texts: Text[]; questions: LQ[] }

const SETS: PassageSet[] = [
  {
    name: 'Single passage: Urban farming',
    texts: [{
      title: 'Growing Food Where People Live',
      paragraphs: [
        ['As cities expand, the distance between farms and dinner plates keeps growing.', 'Urban farming, the practice of cultivating food inside city limits, has emerged as one attempt to shorten that distance.', 'Rooftop gardens, vertical farms, and community plots are now common sights in cities from Singapore to Surabaya.'],
        ['Supporters point to several benefits.', 'Fresh vegetables travel only a few kilometres, which reduces transport emissions and keeps produce crisp.', 'Community gardens also give neighbours a reason to meet, and several studies link them to lower stress levels among participants.'],
        ['However, the practice is not without obstacles.', 'Land in city centres is expensive, so many projects depend on grants that may disappear after a few years.', 'Moreover, soil in former industrial areas can contain heavy metals, which means it must be tested before anything is planted.'],
        ['Despite these hurdles, urban farming is unlikely to replace traditional agriculture any time soon.', 'Its real value may lie less in feeding entire cities and more in reconnecting residents with where their food comes from.'],
      ],
    }],
    questions: [
      { type: 'Main idea', q: 'What is the passage mainly about?', options: ['The history of rooftop gardens in Singapore', 'The benefits and limitations of growing food in cities', 'Why traditional agriculture is disappearing', 'How to test soil for heavy metals'], answer: 1, evidence: [[0, 1, 0], [0, 2, 0]], why: 'Paragraf 2 membahas manfaat dan paragraf 3 membahas kendala, jadi gagasan utamanya adalah manfaat sekaligus keterbatasan urban farming. Opsi lain hanya detail kecil.' },
      { type: 'Detailed information', q: 'According to the passage, why must soil in former industrial areas be tested?', options: ['It is usually too dry', 'It may contain heavy metals', 'It is owned by the government', 'It is more expensive'], answer: 1, evidence: [[0, 2, 2]], why: 'Kalimat bukti: "soil in former industrial areas can contain heavy metals, which means it must be tested".' },
      { type: 'True / False / Not mentioned', q: '"Urban farming projects in Surabaya receive more grants than those in Singapore." This statement is…', options: ['True', 'False', 'Not mentioned'], answer: 2, evidence: [[0, 0, 2], [0, 2, 1]], why: 'Teks menyebut Singapura, Surabaya, dan hibah (grants), tetapi tidak pernah membandingkan jumlah hibah kedua kota.' },
      { type: 'Inference', q: 'It can be inferred that many urban farming projects…', options: ['are financially insecure in the long term', 'produce more food than rural farms', 'are banned in industrial areas', 'are run entirely by governments'], answer: 0, evidence: [[0, 2, 1]], why: 'Proyek bergantung pada hibah yang "may disappear after a few years", maka secara tersirat keberlanjutan finansialnya rawan.' },
      { type: 'Vocabulary in context', q: 'The word "hurdles" in paragraph 4 is closest in meaning to…', options: ['benefits', 'obstacles', 'neighbours', 'grants'], answer: 1, evidence: [[0, 3, 0], [0, 2, 0]], why: '"Despite these hurdles" merujuk pada kendala di paragraf 3 yang dibuka dengan kata "obstacles".' },
      { type: "Author's attitude", q: "The author's attitude toward urban farming is best described as…", options: ['strongly opposed', 'balanced and realistic', 'extremely enthusiastic', 'indifferent'], answer: 1, evidence: [[0, 3, 0], [0, 3, 1]], why: 'Penulis menyajikan manfaat dan kendala, lalu menyimpulkan nilainya secara realistis (tidak menggantikan pertanian, tetapi bermakna).' },
      { type: 'Following paragraph', q: 'The paragraph following the passage most likely discusses…', options: ['examples of programmes that help residents learn about their food sources', 'the chemical composition of heavy metals', 'the decline of farming in Singapore', 'how to build a skyscraper'], answer: 0, evidence: [[0, 3, 1]], why: 'Kalimat terakhir menekankan "reconnecting residents with where their food comes from", sehingga paragraf berikutnya logis membahas contoh hal tersebut.' },
    ],
  },
  {
    name: 'Paired passages: Smartphones at school',
    texts: [
      { title: 'Text A', paragraphs: [
        ['A growing number of schools have banned smartphones during lessons.', 'Teachers in these schools report that students pay closer attention and talk to one another more during breaks.', 'A 2023 UNESCO report also warned that excessive screen time can harm learning.'],
        ['Advocates argue that a ban protects students from constant notifications.', 'Without the temptation to check social media, they say, learners can finally focus on deep reading.'],
      ] },
      { title: 'Text B', paragraphs: [
        ['Critics of phone bans argue that the devices are powerful learning tools.', 'Students use them to look up information, record lectures, and access digital textbooks.', 'A total ban, critics say, ignores the reality that young people must learn to manage technology responsibly.'],
        ['Instead of banning phones, these educators propose clear rules about when phones may be used.', 'In their view, guided use teaches self-control better than prohibition.'],
      ] },
    ],
    questions: [
      { type: 'Paired: comparison', q: 'Both texts discuss…', options: ['whether smartphones should be allowed in schools', 'the price of smartphones', 'how to write digital textbooks', 'the benefits of social media'], answer: 0, evidence: [[0, 0, 0], [1, 0, 0]], why: 'Teks A mendukung larangan, teks B mengkritiknya, sehingga topik bersama adalah boleh tidaknya ponsel di sekolah.' },
      { type: 'Paired: point of view', q: 'How would the author of Text B most likely respond to the claim in Text A that a ban helps students focus?', options: ['By fully agreeing that phones should be confiscated', 'By arguing that guided use teaches self-control better', 'By saying students do not need to focus', 'By claiming UNESCO supports phone use'], answer: 1, evidence: [[1, 1, 0], [1, 1, 1]], why: 'Teks B mengusulkan aturan penggunaan yang jelas dan menilai "guided use teaches self-control better than prohibition".' },
      { type: 'Paired: difference', q: 'Unlike Text A, Text B emphasises…', options: ['students paying closer attention', 'the risk of notifications', 'phones as learning tools', 'the UNESCO report'], answer: 2, evidence: [[1, 0, 0], [1, 0, 1]], why: 'Hanya Teks B yang menyebut ponsel sebagai "powerful learning tools".' },
      { type: 'Detail', q: 'Which evidence does Text A use to support its position?', options: ['A survey of parents', 'A report by UNESCO', 'The price of digital textbooks', 'An experiment with recorded lectures'], answer: 1, evidence: [[0, 0, 2]], why: 'Teks A mengutip laporan UNESCO 2023 tentang dampak screen time.' },
    ],
  },
  {
    name: 'Forum thread: AI for homework',
    texts: [{
      title: 'Thread: Should students use AI chatbots for homework?',
      paragraphs: [
        ['@Nadia: I use AI to explain maths steps I don’t understand.', 'It feels like having a tutor available at midnight.'],
        ['@Kevin: The problem is that some classmates just copy the answers.', 'They hand in perfect essays but cannot explain a single sentence in class.'],
        ['@Bu Sari (teacher): Both of you have a point.', 'I allow AI for brainstorming, but final work must be written by students and the AI use must be declared.'],
        ['@Arif: Honestly, I think schools should ban it completely.', 'Students will never learn to think if a machine always thinks for them.'],
      ],
    }],
    questions: [
      { type: 'Opinion in thread', q: 'Whose view is the most moderate?', options: ['Nadia', 'Kevin', 'Bu Sari', 'Arif'], answer: 2, evidence: [[0, 2, 0], [0, 2, 1]], why: 'Bu Sari mengakui kedua sisi dan memberi aturan penggunaan, bukan melarang total atau membolehkan sepenuhnya.' },
      { type: 'Opinion in thread', q: 'Which participant would most likely DISAGREE with Nadia?', options: ['Bu Sari', 'Arif', 'Kevin only partly', 'Nobody'], answer: 1, evidence: [[0, 3, 0]], why: 'Arif ingin AI dilarang total, bertentangan langsung dengan pengalaman positif Nadia.' },
      { type: 'Inference', q: 'Kevin implies that copying AI answers…', options: ['improves speaking skills', 'does not lead to real understanding', 'is allowed by teachers', 'is common only at midnight'], answer: 1, evidence: [[0, 1, 1]], why: 'Siswa "cannot explain a single sentence", artinya tidak benar-benar paham.' },
      { type: 'Vocabulary in context', q: 'The word "declared" in Bu Sari’s post means…', options: ['hidden', 'stated openly', 'forbidden', 'purchased'], answer: 1, evidence: [[0, 2, 1]], why: 'Penggunaan AI harus "declared" = diungkapkan/dinyatakan secara terbuka.' },
    ],
  },
]

export function BingLab() {
  const [si, setSi] = useState(0)
  const [marked, setMarked] = useState<Record<string, boolean>>({})
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [revealed, setRevealed] = useState<Record<number, boolean>>({})
  const [focusQ, setFocusQ] = useState<number | null>(null)
  const set = SETS[si]
  const evidenceKeys = new Set(
    Object.keys(revealed).filter((k) => revealed[+k]).flatMap((k) => (focusQ === null || focusQ === +k ? set.questions[+k].evidence.map((e) => e.join('-')) : [])),
  )
  const switchSet = (i: number) => { setSi(i); setMarked({}); setAnswers({}); setRevealed({}); setFocusQ(null) }
  const score = set.questions.filter((q, i) => revealed[i] && answers[i] === q.answer).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">{SETS.map((s, i) => <Pill key={i} active={i === si} onClick={() => switchSet(i)}>{s.name}</Pill>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title={<span className="flex items-center gap-2"><Highlighter className="h-4 w-4" /> Bacaan</span>} right={<span className="text-xs text-slate-500">Klik kalimat untuk menandai bukti</span>}>
          <div className="space-y-5 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-2">
            {set.texts.map((t, ti) => (
              <article key={ti}>
                <h4 className="mb-2 font-semibold">{t.title}</h4>
                {t.paragraphs.map((p, pi) => (
                  <p key={pi} className="mb-3 text-[15px] leading-relaxed">
                    <span className="mr-1 text-xs text-slate-400">¶{pi + 1}</span>
                    {p.map((s, k) => {
                      const key = `${ti}-${pi}-${k}`
                      const ev = evidenceKeys.has(key)
                      return (
                        <span key={k} onClick={() => setMarked({ ...marked, [key]: !marked[key] })} className={`cursor-pointer rounded px-0.5 transition ${ev ? 'bg-amber-200 dark:bg-amber-500/40' : ''} ${marked[key] ? 'underline decoration-sky-500 decoration-2 underline-offset-4' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>{s} </span>
                      )
                    })}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </Section>
        <Section title="Soal LBE" right={<span className="chip bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">Skor {score}/{set.questions.length}</span>}>
          <div className="space-y-4">
            {set.questions.map((q, i) => (
              <div key={i} className={`rounded-xl border p-3 ${focusQ === i ? 'border-amber-400' : 'border-slate-200 dark:border-slate-700'}`}>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-500">{i + 1}. {q.type}</p>
                <p className="mb-2 text-sm font-medium">{q.q}</p>
                <div className="space-y-1.5">
                  {q.options.map((o, k) => {
                    const r = revealed[i]
                    let cls = 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    if (answers[i] === k && !r) cls = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
                    if (r && k === q.answer) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10'
                    else if (r && answers[i] === k) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/10'
                    return <button key={k} disabled={r} onClick={() => setAnswers({ ...answers, [i]: k })} className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${cls}`}>{String.fromCharCode(65 + k)}. {o}</button>
                  })}
                </div>
                <div className="mt-2 flex gap-2">
                  <button className="btn-primary !py-1.5 text-xs" disabled={answers[i] === undefined || revealed[i]} onClick={() => { setRevealed({ ...revealed, [i]: true }); setFocusQ(i) }}>Cek & tampilkan bukti</button>
                  {revealed[i] && <button className="btn-ghost !py-1.5 text-xs" onClick={() => setFocusQ(focusQ === i ? null : i)}><Eye className="h-3 w-3" /> {focusQ === i ? 'Semua bukti' : 'Fokus bukti soal ini'}</button>}
                </div>
                {revealed[i] && <Feedback ok={answers[i] === q.answer}>{q.why}</Feedback>}
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}
