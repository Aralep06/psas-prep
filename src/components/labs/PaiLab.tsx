import { CaseSimulator, MatchingGame, type CaseItem } from './common'

const SET_KISI = [
  { left: 'Tabdzir', right: 'Membelanjakan harta pada jalan maksiat atau hal sia-sia yang tidak dibenarkan syariat' },
  { left: 'Tadlis', right: 'Menyembunyikan cacat barang dagangan sehingga pembeli tertipu' },
  { left: 'Qadzaf', right: 'Menuduh seseorang berzina tanpa mendatangkan empat orang saksi' },
  { left: "Sum'ah", right: 'Memperdengarkan / menceritakan amal ibadah kepada orang lain agar dipuji' },
  { left: 'Muhasabah', right: 'Mengevaluasi dan menghitung amal diri sendiri sebagai langkah memperbaiki diri' },
]

const SET_PENGAYAAN = [
  { left: "Al-qashdu", right: 'Sederhana / pertengahan: tidak boros dan tidak kikir dalam membelanjakan harta' },
  { left: 'Israf', right: 'Berlebihan melampaui batas wajar dalam hal yang mubah (makan, pakaian)' },
  { left: 'Hasad', right: 'Iri yang menginginkan nikmat orang lain hilang' },
  { left: 'Ghibthah', right: 'Ingin memiliki nikmat seperti orang lain tanpa berharap nikmatnya hilang' },
  { left: 'Namimah', right: 'Memindahkan ucapan seseorang kepada orang lain untuk merusak hubungan (adu domba)' },
  { left: "Riya'", right: 'Beribadah agar dilihat dan dipuji manusia (syirik khafi)' },
  { left: 'Ujub', right: 'Bangga dan kagum pada diri sendiri atas amal yang dilakukan' },
  { left: "Ittiba'", right: 'Mengikuti tuntunan Rasulullah SAW dalam beramal' },
]

const CASES: CaseItem[] = [
  {
    title: 'Kunci jawaban di grup kelas', tag: 'Kecurangan',
    story: 'Malam sebelum PSAS, seseorang membagikan "bocoran kunci jawaban" di grup WhatsApp kelas. Teman-temanmu mendesak agar kamu ikut memakainya supaya nilai kelas bagus.',
    steps: [
      { prompt: 'Sikap yang paling sesuai akhlak Islam adalah…', options: [
        { text: 'Ikut memakai karena semua orang juga memakainya', ok: false, why: 'Kecurangan tetap haram meski dilakukan banyak orang. Rasulullah SAW bersabda: "Barang siapa menipu kami, ia bukan golongan kami" (HR Muslim).' },
        { text: 'Menolak, belajar dengan jujur, dan mengingatkan teman dengan santun', ok: true, why: 'Jujur dalam ujian adalah bentuk amanah. Mengingatkan dengan santun termasuk amar ma’ruf nahi munkar.' },
        { text: 'Diam saja lalu menyimpan kuncinya untuk berjaga-jaga', ok: false, why: 'Menyimpan untuk dipakai sama saja berniat curang.' },
        { text: 'Menyebarkannya ke kelas lain agar adil', ok: false, why: 'Ini memperluas kecurangan dan dosanya.' },
      ] },
      { prompt: 'Dampak kecurangan dalam ujian menurut materi ini adalah…', options: [
        { text: 'Hilangnya keberkahan ilmu dan rusaknya kepercayaan', ok: true, why: 'Nilai hasil curang tidak mencerminkan kemampuan, ilmunya tidak berkah, dan merusak kepercayaan guru.' },
        { text: 'Nilai lebih tinggi sehingga tidak ada kerugian', ok: false, why: 'Kerugiannya justru pada diri sendiri: tidak menguasai materi dan berdosa.' },
      ] },
    ],
  },
  {
    title: 'Jual HP bekas', tag: 'Tadlis',
    story: 'Kamu menjual HP bekas lewat marketplace. Ada garis tipis di layar yang hanya terlihat di latar putih. Calon pembeli tidak menanyakannya.',
    steps: [
      { prompt: 'Apa yang sebaiknya kamu lakukan?', options: [
        { text: 'Menjelaskan cacat layar di deskripsi dan menyesuaikan harga', ok: true, why: 'Menjelaskan cacat barang menghindarkan dari tadlis dan membuat jual beli berkah.' },
        { text: 'Memotret HP dengan latar gelap agar garisnya tak terlihat', ok: false, why: 'Ini justru bentuk tadlis: sengaja menyembunyikan cacat.' },
        { text: 'Tidak perlu memberi tahu karena pembeli tidak bertanya', ok: false, why: 'Penjual wajib jujur tentang cacat yang diketahuinya, ditanya ataupun tidak.' },
      ] },
      { prompt: 'Perbuatan menyembunyikan cacat barang disebut…', options: [
        { text: 'Tadlis', ok: true, why: 'Tadlis = menyembunyikan cacat barang dagangan.' },
        { text: 'Tabdzir', ok: false, why: 'Tabdzir adalah membelanjakan harta untuk maksiat/sia-sia.' },
        { text: 'Qadzaf', ok: false, why: 'Qadzaf adalah menuduh zina tanpa bukti.' },
      ] },
    ],
  },
  {
    title: 'Teman juara olimpiade', tag: 'Hasad vs Ghibthah',
    story: 'Rina, teman sebangkumu, menjadi juara olimpiade sains tingkat provinsi. Kamu merasa ingin berprestasi juga.',
    steps: [
      { prompt: 'Perasaan yang dibolehkan (ghibthah) ditunjukkan oleh…', options: [
        { text: 'Berharap Rina gagal di tingkat nasional', ok: false, why: 'Berharap nikmat orang hilang adalah hasad yang menghanguskan kebaikan seperti api memakan kayu bakar (HR Abu Dawud).' },
        { text: 'Belajar lebih giat agar bisa berprestasi tanpa berharap prestasi Rina hilang', ok: true, why: 'Inilah ghibthah: ingin nikmat serupa tanpa mengharapkan nikmat orang lain lenyap.' },
        { text: 'Menyebarkan kabar bahwa Rina juara karena curang', ok: false, why: 'Ini fitnah dan perbuatan hasad yang lebih parah.' },
      ] },
      { prompt: 'Hadits "tidak boleh hasad kecuali dalam dua hal" menunjuk pada…', options: [
        { text: 'Orang yang diberi harta lalu menginfakkannya di jalan kebenaran, dan orang yang diberi ilmu/hikmah lalu mengamalkan serta mengajarkannya', ok: true, why: 'Hadits riwayat Bukhari–Muslim ini menjadi dasar ghibthah yang terpuji.' },
        { text: 'Orang kaya dan orang terkenal', ok: false, why: 'Kekayaan dan popularitas semata bukan yang dimaksud hadits.' },
      ] },
    ],
  },
  {
    title: 'Diejek di media sosial', tag: "Menjaga Al-'Irdh",
    story: 'Seseorang mengunggah foto editan yang mempermalukanmu di media sosial, lalu banyak teman berkomentar mengejek.',
    steps: [
      { prompt: 'Respons pertama yang paling sesuai tuntunan…', options: [
        { text: 'Membalas dengan mengunggah aib pelaku', ok: false, why: 'Membalas keburukan dengan keburukan serupa justru dilarang; QS Fushshilat: 34 memerintahkan menolak keburukan dengan cara yang lebih baik.' },
        { text: 'Menahan amarah, tidak membalas dengan keburukan, lalu menegur baik-baik atau melapor ke pihak berwenang', ok: true, why: 'Menahan amarah (kazhmul ghaizh) dan menempuh jalur yang benar menjaga kehormatan tanpa menambah dosa.' },
        { text: 'Mengancam pelaku di kolom komentar', ok: false, why: 'Ancaman memperkeruh masalah dan bisa melanggar hukum.' },
      ] },
      { prompt: 'Teman-teman yang ikut membicarakan keburukanmu di belakang melakukan…', options: [
        { text: 'Ghibah', ok: true, why: 'Ghibah: membicarakan keburukan orang lain yang tidak disukainya (QS Al-Hujurat: 12).' },
        { text: 'Ghibthah', ok: false, why: 'Ghibthah adalah iri positif, tidak terkait membicarakan aib.' },
      ] },
    ],
  },
  {
    title: 'Uang tabungan lebaran', tag: 'Pengelolaan harta',
    story: 'Kamu mendapat uang lebaran Rp2.000.000. Ada godaan membeli skin game Rp1.500.000, padahal ada teman yang kesulitan membayar SPP.',
    steps: [
      { prompt: 'Sikap al-qashdu (sederhana) adalah…', options: [
        { text: 'Memenuhi kebutuhan secukupnya, menabung, dan menyisihkan sebagian untuk membantu teman', ok: true, why: 'QS Al-Furqan: 67 memuji orang yang tidak berlebihan dan tidak kikir, tetapi di tengah-tengahnya.' },
        { text: 'Menghabiskan semuanya untuk skin game', ok: false, why: 'Menghabiskan harta untuk hal yang tidak bermanfaat cenderung pada pemborosan.' },
        { text: 'Menyimpan seluruhnya dan tidak membantu siapa pun', ok: false, why: 'Terlalu menahan harta hingga enggan berbagi mengarah pada sifat kikir.' },
      ] },
      { prompt: 'Jika uang dipakai untuk berjudi online, perbuatan itu termasuk…', options: [
        { text: 'Tabdzir', ok: true, why: 'Tabdzir: membelanjakan harta pada jalan maksiat. Pelakunya disebut saudara setan (QS Al-Isra: 27).' },
        { text: 'Israf', ok: false, why: 'Israf adalah berlebihan pada hal yang mubah, bukan pada maksiat.' },
      ] },
    ],
  },
  {
    title: 'Sedekah dan kamera', tag: "Ikhlas vs Riya'",
    story: 'OSIS mengadakan bakti sosial. Salah satu panitia ingin semua donasinya difoto dan ditandai namanya agar terkenal sebagai dermawan.',
    steps: [
      { prompt: 'Niat seperti itu termasuk…', options: [
        { text: "Riya' (syirik khafi)", ok: true, why: "Beramal agar dilihat dan dipuji manusia adalah riya', disebut Nabi sebagai syirik kecil (HR Ahmad)." },
        { text: 'Ikhlas', ok: false, why: 'Ikhlas berarti beramal semata-mata mengharap rida Allah.' },
        { text: 'Ittiba’', ok: false, why: "Ittiba' adalah mengikuti tuntunan Rasulullah, bukan soal niat dipuji." },
      ] },
      { prompt: 'Dua syarat diterimanya amal adalah…', options: [
        { text: "Ikhlas karena Allah dan ittiba' (sesuai tuntunan Rasulullah SAW)", ok: true, why: 'Dasarnya antara lain QS Al-Kahfi: 110: beramal saleh dan tidak mempersekutukan Allah.' },
        { text: 'Banyak dan diketahui orang', ok: false, why: 'Kuantitas dan popularitas bukan syarat diterimanya amal.' },
      ] },
    ],
  },
  {
    title: 'Terlewat shalat Subuh', tag: "Syu'abul Iman",
    story: 'Kamu begadang bermain game sampai terlewat shalat Subuh. Saat bangun kamu merasa sangat menyesal dan sedih.',
    steps: [
      { prompt: 'Rasa sedih karena maksiat itu menurut hadits merupakan…', options: [
        { text: 'Tanda keimanan', ok: true, why: '"Siapa yang kebaikannya membuatnya senang dan keburukannya membuatnya sedih, maka ia seorang mukmin" (HR Tirmidzi & Ahmad).' },
        { text: 'Tanda bahwa amalnya pasti ditolak', ok: false, why: 'Penyesalan justru tanda hati yang hidup, pintu taubat terbuka.' },
      ] },
      { prompt: 'Langkah konkret yang tepat…', options: [
        { text: 'Bertaubat, beristighfar, mengqadha shalat, dan bermuhasabah (mengatur ulang waktu tidur)', ok: true, why: 'Sedih yang syar’i diikuti taubat, istighfar, dan muhasabah agar tidak terulang.' },
        { text: 'Putus asa dan merasa tidak pantas beribadah lagi', ok: false, why: 'Berputus asa dari rahmat Allah dilarang (QS Az-Zumar: 53).' },
      ] },
    ],
  },
  {
    title: 'Juara kelas yang merasa paling hebat', tag: 'Bahagia syar’i vs Ujub',
    story: 'Setelah menjadi juara kelas, Dimas merasa paling pintar dan mulai meremehkan teman-temannya.',
    steps: [
      { prompt: 'Sikap Dimas termasuk…', options: [
        { text: 'Ujub', ok: true, why: 'Ujub adalah bangga diri dan merasa amal/prestasi semata karena kehebatan sendiri.' },
        { text: 'Bahagia syar’i atas ketaatan', ok: false, why: 'Bahagia syar’i disertai syukur kepada Allah, bukan merendahkan orang lain.' },
      ] },
      { prompt: 'Bahagia yang benar atas keberhasilan diwujudkan dengan…', options: [
        { text: 'Bersyukur (alhamdulillah), tetap tawadhu, dan membantu teman belajar', ok: true, why: 'Senang atas ketaatan/prestasi disertai syukur dan rendah hati.' },
        { text: 'Memamerkan nilai di media sosial dengan merendahkan yang lain', ok: false, why: 'Ini mengarah pada ujub dan sum’ah.' },
      ] },
    ],
  },
]

export function PaiLab() {
  return (
    <div className="space-y-4">
      <MatchingGame title="Menjodohkan Istilah Akhlak · Indikator 21–25" pairs={SET_KISI} />
      <CaseSimulator title="Simulator Dilema Akhlak" intro="Bacalah situasi sehari-hari berikut, lalu pilih sikap dan konsep yang tepat. Pembahasan muncul setelah memilih." cases={CASES} />
      <MatchingGame title="Menjodohkan Istilah Akhlak · Pengayaan" pairs={SET_PENGAYAAN} />
    </div>
  )
}
