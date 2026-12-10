import type { Subject } from '../../types'
import { ck, cs, fc, mc, mt, tf } from '../helpers'

const P1 = 'Coral reefs cover less than one percent of the ocean floor, yet they support about a quarter of all marine species. In recent decades, rising sea temperatures have caused widespread coral bleaching, a process in which corals expel the algae that give them colour and food. If temperatures return to normal quickly, corals can recover; if not, they starve and die. Scientists are now experimenting with "heat-resistant" corals grown in nurseries and transplanted to damaged reefs, although critics warn that this approach treats the symptom rather than the cause.'

const P2 = 'For years, students were told that cramming the night before an exam was a poor strategy. Research on "spaced repetition" supports this advice: information reviewed several times over days is remembered far longer than information reviewed many times in one sitting. Interestingly, many students still prefer cramming because it feels productive. The feeling of fluency during a long session, psychologists say, is often mistaken for genuine learning.'

const P3A = 'Text A: Electric scooters offer a cheap, clean way to travel short distances in crowded cities. They reduce car use and help commuters reach train stations quickly.'
const P3B = 'Text B: Since shared e-scooters arrived in our city, hospital records show a sharp rise in head injuries. Many riders ignore traffic rules and leave scooters blocking sidewalks.'

const P4 = 'Forum thread "Is homework still necessary?"\n@Lia: Homework helps me practise what I learned, especially in maths.\n@Rafi: Too much homework leaves no time for sports or family. Quality matters more than quantity.\n@Mr. Hadi (teacher): I agree with Rafi. Short, focused tasks are more effective than long worksheets.'

export const bing: Subject = {
  id: 'bing',
  name: 'Bahasa Inggris (LBE UTBK)',
  short: 'B. Inggris',
  category: 'wajib',
  topic: 'Literasi dalam Bahasa Inggris: strategi reading comprehension UTBK-SNBT',
  color: 'violet',
  icon: 'Languages',
  labTitle: 'UTBK LBE Passage Lab (Evidence Finder)',
  summary: [
    { title: 'Main idea, topic, purpose', points: [
      'Topic = apa yang dibicarakan (1–3 kata). Main idea = pesan utama penulis tentang topik (kalimat lengkap).',
      'Cari di kalimat pertama/terakhir paragraf dan kata yang berulang. Opsi yang terlalu sempit (detail) atau terlalu luas adalah jebakan.',
      'Purpose: to inform, to explain, to persuade, to entertain, to describe, to criticize, to compare. Lihat jenis kata kerja dan nada penulis.',
    ] },
    { title: 'Detail information & True/False/Not Mentioned', points: [
      'Scan kata kunci (nama, angka, tahun, istilah) lalu baca kalimat sekitar dengan teliti.',
      'Waspadai parafrase: jawaban benar biasanya memakai sinonim, bukan kata yang sama persis.',
      'TRUE = sesuai teks; FALSE = bertentangan dengan teks; NOT MENTIONED = tidak dibahas sama sekali (jangan memakai pengetahuan pribadi).',
    ] },
    { title: 'Inference & preceding/following paragraph', points: [
      'Inference = kesimpulan logis yang didukung bukti, bukan tertulis langsung. Pilihan yang terlalu ekstrem (always, never, all) biasanya salah.',
      'Preceding paragraph: lihat kalimat pertama teks (apa yang dirujuk "this", "these", "however"). Following paragraph: lihat kalimat terakhir.',
    ] },
    { title: "Author's attitude/tone & vocabulary in context", points: [
      'Attitude: supportive, critical, objective/neutral, skeptical, optimistic, pessimistic, concerned, indifferent. Perhatikan kata sifat & keterangan (fortunately, unfortunately, surprisingly).',
      'Vocabulary in context: baca kalimat sebelum & sesudah, ganti kata dengan setiap opsi, pilih yang maknanya tetap logis. Makna kamus paling umum belum tentu benar.',
    ] },
    { title: 'Paired passages & thread discussion', points: [
      'Paired passages: tentukan topik bersama, posisi masing-masing (pro/kontra/netral), persamaan, perbedaan, dan bagaimana penulis A menanggapi klaim penulis B.',
      'Thread/forum: identifikasi siapa setuju dengan siapa (penanda: I agree with…, On the contrary…, That’s true, but…), pendapat moderat vs ekstrem.',
    ], note: 'Strategi waktu: baca pertanyaan dulu, lalu cari bukti di teks. Setiap jawaban harus bisa ditunjukkan kalimat buktinya.' },
  ],
  flashcards: fc([
    ['Main idea', 'Gagasan utama penulis tentang topik; biasanya di kalimat pertama/terakhir.'],
    ['Topic', 'Pokok bahasan singkat (kata/frasa).'],
    ['Purpose of the text', 'Tujuan penulis: to inform, persuade, explain, entertain, criticize…'],
    ['Not mentioned', 'Informasi tidak ada di teks, meski terdengar benar.'],
    ['Inference', 'Kesimpulan tersirat yang didukung bukti teks.'],
    ['Preceding paragraph', 'Ditebak dari kalimat pertama teks.'],
    ['Following paragraph', 'Ditebak dari kalimat terakhir teks.'],
    ['Skeptical', 'Ragu/tidak mudah percaya terhadap suatu klaim.'],
    ['Objective', 'Netral, menyajikan fakta tanpa memihak.'],
    ['Concerned', 'Khawatir terhadap suatu masalah.'],
    ['Vocabulary in context', 'Makna kata ditentukan kalimat sekitarnya, bukan arti kamus pertama.'],
    ['Paired passages', 'Bandingkan topik bersama, posisi, persamaan, dan perbedaan dua teks.'],
    ['Signal of contrast', 'however, yet, although, on the other hand, nevertheless'],
    ['Signal of agreement (thread)', 'I agree with…, Exactly, That’s a good point'],
  ]),
  questions: [
    cs('e1', 'Main idea', P1, 'What is the main idea of the passage?', [
      ['Coral reefs cover less than one percent of the ocean floor.', 'Ini detail pembuka, bukan gagasan utama.'],
      ['Rising sea temperatures threaten coral reefs, and scientists are testing a debated solution.', 'Tepat. Mencakup masalah (bleaching) dan solusi beserta kritiknya.'],
      ['Heat-resistant corals have completely solved coral bleaching.', 'Terlalu ekstrem; teks menyebut kritik.'],
      ['Algae are the main cause of rising sea temperatures.', 'Bertentangan dengan teks.'],
    ], 1),
    cs('e2', 'Detail', P1, 'According to the passage, what happens during coral bleaching?', [
      ['Corals grow faster.', 'Tidak disebutkan.'],
      ['Corals expel the algae that provide colour and food.', 'Tepat, parafrase kalimat kedua.'],
      ['Corals move to colder water.', 'Tidak disebutkan.'],
      ['Algae attack corals.', 'Justru koral yang mengeluarkan alga.'],
    ], 1),
    cs('e3', 'Vocabulary', P1, 'The word "expel" in the passage is closest in meaning to…', [
      ['absorb', 'Berlawanan makna.'],
      ['force out', 'Tepat. Expel = mengeluarkan/mengusir.'],
      ['protect', 'Tidak sesuai konteks.'],
      ['feed', 'Tidak sesuai konteks.'],
    ], 1),
    cs('e4', "Author's attitude", P1, 'The critics mentioned in the passage would most likely argue that…', [
      ['transplanting corals is the best long-term solution', 'Bertentangan dengan kritik.'],
      ['the real problem, rising temperatures, must be addressed', 'Tepat. "treats the symptom rather than the cause".'],
      ['coral reefs are not important', 'Tidak didukung teks.'],
      ['nurseries should grow more algae', 'Tidak disebutkan.'],
    ], 1),
    cs('e5', 'True/False/NM', P1, '"Heat-resistant corals have already been transplanted to every reef in the world." Based on the passage, this statement is…', [
      ['True', 'Teks hanya menyebut sedang "experimenting".'],
      ['False', 'Tepat. Teks menyebut masih tahap eksperimen, sehingga klaim "already… every reef" bertentangan.'],
      ['Not mentioned', 'Teks memberi informasi yang cukup untuk menilainya salah.'],
    ], 1),
    cs('e6', 'Purpose', P2, 'The purpose of the passage is to…', [
      ['entertain readers with a story about students', 'Bukan narasi.'],
      ['explain why spaced repetition is more effective than cramming', 'Tepat.'],
      ['advertise a study application', 'Tidak ada promosi.'],
      ['describe the history of exams', 'Tidak dibahas.'],
    ], 1),
    cs('e7', 'Inference', P2, 'It can be inferred from the passage that students who cram…', [
      ['always fail their exams', 'Terlalu ekstrem.'],
      ['may overestimate how much they have learned', 'Tepat. Rasa "fluency" sering disangka belajar sungguhan.'],
      ['use spaced repetition', 'Berlawanan.'],
      ['are advised by psychologists to continue', 'Tidak didukung.'],
    ], 1),
    cs('e8', 'Following paragraph', P2, 'The paragraph following the passage most likely discusses…', [
      ['practical ways to apply spaced repetition', 'Tepat. Teks berakhir dengan masalah persepsi belajar, langkah logis berikutnya adalah solusi praktis.'],
      ['the history of psychology', 'Tidak berkaitan.'],
      ['why cramming is the best method', 'Bertentangan dengan arah teks.'],
      ['exam schedules in other countries', 'Tidak berkaitan.'],
    ], 0),
    cs('e9', 'Vocabulary', P2, 'The word "genuine" in the last sentence means…', [
      ['fake', 'Berlawanan makna.'],
      ['real', 'Tepat.'],
      ['quick', 'Tidak sesuai.'],
      ['difficult', 'Tidak sesuai.'],
    ], 1),
    cs('e10', 'Paired passages', `${P3A}\n${P3B}`, 'Which statement best describes the relationship between the two texts?', [
      ['Both texts strongly support e-scooters.', 'Teks B mengkritik.'],
      ['Text A highlights benefits, while Text B points out safety and public-order problems.', 'Tepat.'],
      ['Text B provides more benefits than Text A.', 'Teks B fokus pada masalah.'],
      ['Both texts are about car accidents.', 'Topiknya e-scooter.'],
    ], 1),
    cs('e11', 'Paired passages', `${P3A}\n${P3B}`, 'How would the author of Text B most likely respond to the claim that e-scooters are "clean" and "cheap"?', [
      ['By agreeing completely and asking for more scooters', 'Tidak sesuai sikap Teks B.'],
      ['By arguing that their safety costs and misuse must also be considered', 'Tepat.'],
      ['By saying scooters are more expensive than cars', 'Tidak disebutkan.'],
      ['By claiming scooters produce more pollution than cars', 'Tidak disebutkan.'],
    ], 1),
    cs('e12', 'Thread', P4, 'Which participants share a similar opinion?', [
      ['Lia and Rafi', 'Lia mendukung PR, Rafi mengkritik jumlah PR.'],
      ['Rafi and Mr. Hadi', 'Tepat. Mr. Hadi menulis "I agree with Rafi".'],
      ['Lia and Mr. Hadi', 'Mr. Hadi tidak menyatakan setuju dengan Lia.'],
      ['All participants disagree', 'Ada kesamaan pendapat.'],
    ], 1),
    cs('e13', 'Thread', P4, 'Mr. Hadi’s attitude toward long worksheets is…', [
      ['enthusiastic', 'Tidak.'],
      ['critical', 'Tepat. Ia menilai tugas pendek lebih efektif.'],
      ['indifferent', 'Ia jelas berpendapat.'],
      ['confused', 'Tidak.'],
    ], 1),
    mc('e14', 'Strategy', 'In a "Not Mentioned" question, you should choose "Not Mentioned" when…', [
      ['the statement contradicts the text', 'Itu FALSE.'],
      ['the statement is supported by the text', 'Itu TRUE.'],
      ['the text gives no information to confirm or contradict the statement', 'Tepat.'],
      ['you personally disagree with the statement', 'Pendapat pribadi tidak dipakai.'],
    ], 2),
    tf('e15', 'Strategy', 'To guess the preceding paragraph, a reader should focus mainly on the last sentence of the passage.', false, 'Salah. Paragraf sebelumnya ditebak dari kalimat PERTAMA; kalimat terakhir untuk paragraf sesudahnya.'),
    tf('e16', 'Strategy', 'An answer choice that uses extreme words such as "always" or "never" is often incorrect in inference questions.', true, 'Benar. Inference yang valid biasanya moderat dan didukung bukti.'),
    mt('e17', 'Tone words', 'Match the tone word with its meaning!', [
      ['Skeptical', 'Doubtful about a claim'],
      ['Optimistic', 'Hopeful about the future'],
      ['Objective', 'Neutral and based on facts'],
      ['Concerned', 'Worried about a problem'],
      ['Critical', 'Pointing out weaknesses'],
    ]),
    mc('e18', 'Main idea', '"Although smartphones have made communication easier, many experts worry that constant notifications reduce our ability to concentrate." The main idea of this sentence is that smartphones…', [
      ['are useless', 'Terlalu ekstrem.'],
      ['make communication easier but may harm concentration', 'Tepat. Memuat dua sisi kalimat.'],
      ['are designed by experts', 'Tidak dibahas.'],
      ['should be banned', 'Tidak dinyatakan.'],
    ], 1),
    mc('e19', 'Vocabulary', '"The new policy was met with fierce opposition from local farmers, who staged protests for weeks." The word "fierce" is closest in meaning to…', [
      ['gentle', 'Berlawanan makna.'],
      ['intense', 'Tepat. Protes berminggu-minggu menunjukkan penolakan kuat.'],
      ['silent', 'Tidak sesuai, karena ada protes.'],
      ['brief', 'Tidak sesuai, karena berminggu-minggu.'],
    ], 1),
    mc('e20', 'Preceding paragraph', '"These measures, however, failed to stop the spread of the disease." The paragraph before this sentence most likely discussed…', [
      ['symptoms of the disease', 'Kurang tepat; "these measures" merujuk pada tindakan.'],
      ['measures taken to control the disease', 'Tepat. "These measures" merujuk ke paragraf sebelumnya.'],
      ['the history of medicine', 'Terlalu umum.'],
      ['how the disease was finally stopped', 'Bertentangan, karena tindakan gagal.'],
    ], 1),
  ],
  checklist: ck('bing', [
    'Menentukan topic dan main idea teks',
    'Menentukan purpose of the text',
    'Menemukan specific/detailed information',
    'Menentukan pernyataan True / False / Not Mentioned',
    'Menarik kesimpulan tersirat (inference / implied meaning)',
    'Memprediksi preceding paragraph',
    'Memprediksi following paragraph',
    "Menganalisis author's attitude / tone",
    'Menentukan vocabulary in context',
    'Membandingkan informasi dua teks (paired passages)',
    'Menganalisis opini dalam utas diskusi (thread/forum)',
  ]),
}
