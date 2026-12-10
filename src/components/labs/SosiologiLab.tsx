import { ClassifyGame, MatchingGame } from './common'

const CASE_TEXT = 'Studi kasus "Desa Sukamaju 2020–2025": Setelah jaringan 4G dan jalan tol masuk, wajah komunitas desa berubah cepat. Perajin bambu mulai menjual produk ke luar negeri lewat marketplace, minimarket waralaba nasional berdiri di dekat pasar, dan pemerintah desa memakai situs web untuk mengumumkan anggaran. Klasifikasikan setiap fakta berikut.'

const ITEMS = [
  { text: 'Jaringan internet 4G dan ponsel pintar murah menjangkau seluruh dusun.', cat: 'Faktor Pendorong', why: 'Perkembangan IPTEK dan komunikasi adalah pendorong utama globalisasi.' },
  { text: 'Jalan tol baru memangkas waktu tempuh ke kota pelabuhan dari 5 jam menjadi 2 jam.', cat: 'Faktor Pendorong', why: 'Kemudahan transportasi mempercepat mobilitas barang dan manusia.' },
  { text: 'Perjanjian perdagangan bebas ASEAN membuat bea masuk produk impor sangat rendah.', cat: 'Faktor Pendorong', why: 'Integrasi ekonomi dunia (liberalisasi perdagangan) mendorong globalisasi.' },
  { text: 'Perajin bambu menerima pesanan dari Jepang melalui marketplace dan media sosial.', cat: 'Dampak Ekonomi', why: 'Ekonomi digital membuka akses pasar global bagi komunitas lokal (dampak positif).' },
  { text: 'Beberapa warung kelontong tutup karena kalah bersaing dengan minimarket waralaba.', cat: 'Dampak Ekonomi', why: 'Persaingan pasar bebas dapat menyingkirkan usaha kecil (dampak negatif).' },
  { text: 'Remaja desa terbiasa belanja daring barang bermerek meski bukan kebutuhan.', cat: 'Dampak Ekonomi', why: 'Konsumerisme merupakan dampak ekonomi (dan budaya) globalisasi.' },
  { text: 'Pabrik milik perusahaan multinasional (MNC) membuka 800 lowongan kerja di kecamatan.', cat: 'Dampak Ekonomi', why: 'Masuknya MNC menambah lapangan kerja dan investasi.' },
  { text: 'Pendapatan warga yang melek digital naik pesat, sementara yang tidak tertinggal.', cat: 'Dampak Ekonomi', why: 'Ketimpangan ekonomi (kesenjangan digital) adalah dampak negatif.' },
  { text: 'Pemerintah desa memublikasikan APBDes di situs web dan warga bebas mengkritisinya.', cat: 'Dampak Politik', why: 'Transparansi dan akuntabilitas pemerintahan meningkat.' },
  { text: 'Warga menggalang petisi daring menolak rencana tambang pasir dan didengar DPRD.', cat: 'Dampak Politik', why: 'Demokratisasi: partisipasi politik warga makin luas melalui media digital.' },
  { text: 'Kabupaten menjalin kerja sama sister city dengan kota di Korea Selatan untuk pelatihan perajin.', cat: 'Dampak Politik', why: 'Kerja sama internasional meluas hingga level daerah.' },
  { text: 'Perda perlindungan pasar tradisional sulit diterapkan karena tekanan jaringan ritel besar.', cat: 'Dampak Politik', why: 'Tantangan kedaulatan lokal: kebijakan daerah dipengaruhi kekuatan ekonomi global.' },
]

const AHLI = [
  { left: 'Anthony Giddens', right: 'Intensifikasi hubungan sosial seluruh dunia yang menghubungkan lokalitas yang berjauhan sehingga peristiwa lokal dipengaruhi peristiwa yang terjadi jauh' },
  { left: 'Malcolm Waters', right: 'Proses sosial yang membuat batas geografis atas tatanan sosial-budaya makin menipis dan orang makin menyadari penipisan itu' },
  { left: 'Martin Albrow', right: 'Proses tergabungnya seluruh penduduk dunia menjadi satu masyarakat dunia (world society/global society)' },
  { left: 'Selo Soemardjan', right: 'Terbentuknya sistem organisasi dan komunikasi antarmasyarakat di seluruh dunia yang mengikuti sistem dan kaidah yang sama' },
  { left: 'Emanuel Richter', right: 'Jaringan kerja global yang mempersatukan masyarakat yang sebelumnya terpencar ke dalam saling ketergantungan dunia' },
  { left: 'Jan Aart Scholte', right: 'Globalisasi dimaknai sebagai internasionalisasi, liberalisasi, universalisasi, westernisasi, dan deteritorialisasi' },
]

export function SosiologiLab() {
  return (
    <div className="space-y-4">
      <ClassifyGame title="Analisis Dampak Globalisasi pada Komunitas" intro={CASE_TEXT} categories={['Faktor Pendorong', 'Dampak Politik', 'Dampak Ekonomi']} items={ITEMS} />
      <MatchingGame title="Jodohkan Pengertian Globalisasi Menurut Ahli" pairs={AHLI} />
    </div>
  )
}
