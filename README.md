# PSAS Prep Kelas 12

Aplikasi web persiapan PSAS (React + Vite + TypeScript + Tailwind CSS v4 + Lucide).

## Menjalankan
```bash
npm install
npm run dev          # buka http://localhost:5173
npm run build        # build produksi ke dist/
npm run build:single # satu file HTML mandiri ke dist-single/index.html
npm run typecheck
```

## Struktur
- `src/data/subjects/` — 10 file data mapel (ringkasan, flashcard, bank soal, checklist kisi-kisi). Edit di sini untuk memperbarui materi.
- `src/data/helpers.ts` — helper penulisan soal: `mc` (pilihan ganda), `cs` (analisis kasus), `tf` (benar/salah), `mt` (menjodohkan).
- `src/components/labs/` — lab interaktif per mapel + komponen umum (MatchingGame, CaseSimulator, ClassifyGame).
- `src/hooks/useProgress.tsx` — progres tersimpan otomatis di localStorage (`psas-prep-progress-v1`). Saat dibuka sebagai artifact Claude, progres juga tersinkron ke akun Claude lewat `src/hooks/cloudSync.ts` (db privat per pengguna `data/users/<id>/`), jadi bisa dipakai di banyak perangkat.
- Kesiapan mapel = 70% checklist kisi-kisi + 30% skor tryout terbaik.

## Menambah soal tanpa mengubah kode
Menu **Export / Import** → "Export bank soal + templat". Isi `customQuestions.<idMapel>` dengan objek soal berformat sama, lalu Import.
