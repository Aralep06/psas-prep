import { CaseSimulator, ClassifyGame, type CaseItem } from './common'

const CASES: CaseItem[] = [
  {
    title: 'Pelajar menerobos lampu merah', tag: 'Lalu lintas',
    story: 'Seorang pelajar kelas 11 yang belum memiliki SIM mengendarai motor tanpa helm, menerobos lampu merah, dan hampir menabrak pejalan kaki di zebra cross.',
    steps: [
      { prompt: 'Kewajiban konstitusional yang diingkari adalah Pasal…', options: [
        { text: 'Pasal 28J ayat (1): wajib menghormati hak asasi orang lain', ok: true, why: 'Pengguna jalan lain berhak atas rasa aman; pelaku mengabaikan kewajiban menghormati hak itu. Aturan teknisnya ada di UU No. 22 Tahun 2009 tentang LLAJ.' },
        { text: 'Pasal 31 ayat (1): hak mendapat pendidikan', ok: false, why: 'Pasal 31 mengatur pendidikan, tidak terkait kasus lalu lintas.' },
        { text: 'Pasal 33 ayat (3): bumi, air, dan kekayaan alam', ok: false, why: 'Pasal 33 mengatur perekonomian dan SDA.' },
      ] },
      { prompt: 'Lembaga yang berwenang menindak…', options: [
        { text: 'Polri (Satuan Lalu Lintas)', ok: true, why: 'Polri bertugas memelihara keamanan & ketertiban serta menegakkan hukum lalu lintas.' },
        { text: 'Ombudsman RI', ok: false, why: 'Ombudsman mengawasi maladministrasi pelayanan publik, bukan pelanggaran lalu lintas.' },
        { text: 'Komisi Yudisial', ok: false, why: 'KY mengawasi perilaku hakim.' },
      ] },
      { prompt: 'Pasangan upaya preventif dan represif yang tepat…', options: [
        { text: 'Preventif: sosialisasi safety riding di sekolah; Represif: penilangan (termasuk ETLE)', ok: true, why: 'Preventif mencegah sebelum terjadi, represif menindak setelah pelanggaran terjadi.' },
        { text: 'Preventif: tilang; Represif: penyuluhan', ok: false, why: 'Terbalik: tilang adalah tindakan represif.' },
      ] },
    ],
  },
  {
    title: 'Korupsi dana bantuan sosial', tag: 'Korupsi',
    story: 'Seorang pejabat memotong dana bantuan sosial untuk warga miskin terdampak bencana dan memakai uang itu untuk kepentingan pribadi.',
    steps: [
      { prompt: 'Hak warga yang paling jelas dilanggar diatur dalam…', options: [
        { text: 'Pasal 34 ayat (1): fakir miskin dan anak terlantar dipelihara oleh negara', ok: true, why: 'Bansos adalah wujud kewajiban negara memelihara fakir miskin; korupsi merampas hak tersebut.' },
        { text: 'Pasal 29 ayat (2): kebebasan beribadah', ok: false, why: 'Tidak berhubungan dengan bantuan sosial.' },
        { text: 'Pasal 30 ayat (1): pertahanan dan keamanan', ok: false, why: 'Pasal 30 mengatur hak dan kewajiban bela negara.' },
      ] },
      { prompt: 'Lembaga yang berwenang menyelidiki dan menyidik…', options: [
        { text: 'KPK, Kejaksaan, atau Polri (penyidikan tindak pidana korupsi)', ok: true, why: 'Ketiganya berwenang menangani tindak pidana korupsi sesuai UU Tipikor; KPK khusus untuk penyelenggara negara dan kasus tertentu.' },
        { text: 'Komnas HAM', ok: false, why: 'Komnas HAM menangani pelanggaran HAM, bukan penyidikan korupsi.' },
        { text: 'Mahkamah Konstitusi', ok: false, why: 'MK menguji undang-undang terhadap UUD, bukan mengadili korupsi (itu Pengadilan Tipikor).' },
      ] },
      { prompt: 'Upaya preventif yang paling tepat…', options: [
        { text: 'Publikasi daftar penerima dan anggaran bansos secara terbuka, serta pendidikan antikorupsi', ok: true, why: 'Transparansi dan edukasi mencegah peluang korupsi.' },
        { text: 'Menjatuhkan hukuman penjara kepada pelaku', ok: false, why: 'Itu upaya represif.' },
      ] },
    ],
  },
  {
    title: 'Perundungan di sekolah', tag: 'Bullying',
    story: 'Seorang siswa kelas 10 terus-menerus diejek, dipalak, dan videonya disebar oleh kakak kelas hingga ia takut masuk sekolah.',
    steps: [
      { prompt: 'Hak korban yang dilanggar terutama diatur dalam…', options: [
        { text: 'Pasal 28B ayat (2): hak anak atas perlindungan dari kekerasan dan diskriminasi', ok: true, why: 'Korban masih usia anak; juga terkait Pasal 28G ayat (1) tentang rasa aman.' },
        { text: 'Pasal 27 ayat (3): bela negara', ok: false, why: 'Tidak relevan dengan perundungan.' },
        { text: 'Pasal 23A: pajak', ok: false, why: 'Pasal 23A mengatur pajak.' },
      ] },
      { prompt: 'Pihak yang tepat dilibatkan…', options: [
        { text: 'Tim Pencegahan dan Penanganan Kekerasan (TPPK) sekolah, KPAI, dan Polri bila ada unsur pidana', ok: true, why: 'Penanganan kekerasan di satuan pendidikan diatur Permendikbudristek No. 46/2023 (TPPK); KPAI mengawasi perlindungan anak.' },
        { text: 'Bawaslu', ok: false, why: 'Bawaslu mengawasi pemilu.' },
      ] },
      { prompt: 'Bentuk partisipasi aktif siswa sebagai warga negara…', options: [
        { text: 'Menjadi agen anti-perundungan: tidak menonton/menyebarkan video, mendampingi korban, melapor ke guru', ok: true, why: 'Warga negara muda ikut aktif melindungi hak orang lain.' },
        { text: 'Diam agar tidak ikut terlibat', ok: false, why: 'Diam membuat perundungan terus berlangsung.' },
      ] },
    ],
  },
  {
    title: 'Kantor layanan tanpa akses kursi roda', tag: 'Hak akses publik',
    story: 'Seorang warga pengguna kursi roda tidak bisa mengurus KTP karena loket berada di lantai dua tanpa lift atau ramp, dan petugas menolak turun melayani.',
    steps: [
      { prompt: 'Hak yang dilanggar sesuai Pasal…', options: [
        { text: 'Pasal 28H ayat (2) dan Pasal 34 ayat (3): kemudahan/perlakuan khusus serta fasilitas pelayanan umum yang layak', ok: true, why: 'Penyandang disabilitas berhak atas aksesibilitas; negara wajib menyediakan pelayanan umum yang layak.' },
        { text: 'Pasal 32: kebudayaan nasional', ok: false, why: 'Tidak berkaitan.' },
      ] },
      { prompt: 'Lembaga yang menerima pengaduan maladministrasi pelayanan publik…', options: [
        { text: 'Ombudsman Republik Indonesia', ok: true, why: 'Ombudsman mengawasi penyelenggaraan pelayanan publik dan dapat mengeluarkan rekomendasi.' },
        { text: 'KPK', ok: false, why: 'Tidak ada unsur korupsi pada kasus ini.' },
      ] },
      { prompt: 'Solusi jangka panjang (preventif)…', options: [
        { text: 'Membangun ramp/lift dan melatih petugas layanan inklusif', ok: true, why: 'Memastikan pelanggaran serupa tidak terulang.' },
        { text: 'Meminta warga disabilitas mewakilkan semua urusan kepada orang lain', ok: false, why: 'Ini mengabaikan hak, bukan solusi.' },
      ] },
    ],
  },
  {
    title: 'Pelarangan ibadah', tag: 'HAM',
    story: 'Sekelompok orang membubarkan paksa ibadah warga di rumah seorang tokoh agama dan mengintimidasi jemaat.',
    steps: [
      { prompt: 'Hak yang dilanggar…', options: [
        { text: 'Pasal 29 ayat (2) dan Pasal 28E ayat (1): kemerdekaan memeluk agama dan beribadah', ok: true, why: 'Negara menjamin kemerdekaan tiap penduduk untuk beribadah menurut agamanya.' },
        { text: 'Pasal 33 ayat (1): perekonomian sebagai usaha bersama', ok: false, why: 'Tidak relevan.' },
      ] },
      { prompt: 'Lembaga yang melakukan pemantauan dan mediasi pelanggaran HAM…', options: [
        { text: 'Komnas HAM (dengan penegakan hukum oleh Polri)', ok: true, why: 'Komnas HAM berfungsi pengkajian, penyuluhan, pemantauan, dan mediasi HAM (UU No. 39/1999).' },
        { text: 'Badan Pemeriksa Keuangan', ok: false, why: 'BPK memeriksa keuangan negara.' },
      ] },
    ],
  },
  {
    title: 'Pengusaha tidak membayar pajak', tag: 'Pengingkaran kewajiban',
    story: 'Pemilik toko besar sengaja melaporkan omzet jauh lebih kecil agar pajaknya rendah, padahal fasilitas umum di sekitarnya dibiayai pajak.',
    steps: [
      { prompt: 'Kewajiban yang diingkari…', options: [
        { text: 'Pasal 23A: pajak dan pungutan lain yang bersifat memaksa diatur dengan undang-undang', ok: true, why: 'Membayar pajak adalah kewajiban warga negara untuk membiayai pembangunan.' },
        { text: 'Pasal 28F: hak berkomunikasi', ok: false, why: 'Tidak relevan.' },
      ] },
      { prompt: 'Faktor penyebab pengingkaran kewajiban ini tergolong…', options: [
        { text: 'Faktor internal: sikap egois dan rendahnya kesadaran berbangsa', ok: true, why: 'Pelaku mendahulukan kepentingan pribadi di atas kepentingan umum.' },
        { text: 'Faktor eksternal: bencana alam', ok: false, why: 'Bencana tidak menjadi penyebab di kasus ini.' },
      ] },
    ],
  },
]

const FACTORS = [
  { text: 'Sikap egois yang mementingkan diri sendiri', cat: 'Internal', why: 'Berasal dari dalam diri pelaku.' },
  { text: 'Rendahnya kesadaran berbangsa dan bernegara', cat: 'Internal', why: 'Kesadaran adalah faktor dari dalam diri.' },
  { text: 'Sikap tidak toleran terhadap perbedaan', cat: 'Internal', why: 'Sikap pribadi pelaku.' },
  { text: 'Penyalahgunaan kekuasaan oleh pejabat', cat: 'Eksternal', why: 'Berasal dari lingkungan/struktur kekuasaan di luar diri korban/pelaku biasa.' },
  { text: 'Ketidaktegasan aparat penegak hukum', cat: 'Eksternal', why: 'Lemahnya penegakan hukum adalah faktor lingkungan.' },
  { text: 'Kesenjangan sosial dan ekonomi yang tinggi', cat: 'Eksternal', why: 'Kondisi sosial di luar diri individu.' },
  { text: 'Penyalahgunaan teknologi (misal: penyebaran hoaks)', cat: 'Eksternal', why: 'Pengaruh perkembangan teknologi dari luar.' },
]

export function PpknLab() {
  return (
    <div className="space-y-4">
      <CaseSimulator title="Simulasi Penyelesaian Kasus Hak & Kewajiban" intro="Analisis setiap kasus: tentukan pasal UUD NRI 1945, lembaga berwenang, serta solusi preventif dan represif." cases={CASES} />
      <ClassifyGame title="Klasifikasi Faktor Penyebab Pelanggaran" categories={['Internal', 'Eksternal']} items={FACTORS} />
    </div>
  )
}
