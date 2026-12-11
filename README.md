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
- `src/hooks/useProgress.tsx` — progres tersimpan otomatis di localStorage per pengguna (`psas_progress_<idUser>`, tamu: `psas_progress_guest`). Data lama `psas-prep-progress-v1` dipindahkan sekali ke profil pertama yang dibuka. Saat dibuka sebagai artifact Claude, progres akun (bukan tamu) juga tersinkron lewat `src/hooks/cloudSync.ts`.
- Kesiapan mapel = 70% checklist kisi-kisi + 30% skor tryout terbaik.

## Autentikasi (`src/auth/`)
- `types.ts` (User, JWTPayload, AuthState), `config.ts` (env), `utils/jwt.ts` (simpan/baca/hapus `psas_access_token`, `decodeJWT`, `isTokenExpired`, `createMockJWT`).
- `services/authService.ts` — `loginWithEmail`, `registerWithEmail`, `loginAsGuest`, `logout`, dan `authFetch` (otomatis `Authorization: Bearer <token>`).
- `context/AuthContext.tsx` + `hooks/useAuth.ts` — state global, pulihkan sesi saat refresh, sign-out otomatis saat token kedaluwarsa.
- `components/` — `LoginPage`, `ProtectedRoute`, `UserMenu`, `GuestBanner`.

Salin `.env.example` ke `.env`:
- `VITE_API_URL` — URL backend. Endpoint: `POST /auth/login {email,password}`, `POST /auth/register {name,email,password}`, `POST /auth/logout`. Respons login: `{ "token": "<JWT berisi sub, email, name, exp>" }`. **Kosong = mode simulasi**: akun disimpan di browser (password di-hash SHA-256 + salt) dan JWT dibuat lokal, berlaku 24 jam. Mode simulasi hanya untuk menguji alur, bukan keamanan sungguhan.

## Backend (Vercel Functions, folder `api/`)
Dipakai oleh situs di Vercel (`VITE_API_URL=/api`). Link artifact Claude tidak bisa memanggil server luar, jadi tetap memakai mode simulasi.
- `POST /api/auth/register` `{name,email,password}` → `{token,user}`
- `POST /api/auth/login` `{email,password}` → `{token,user}`
- `POST /api/auth/logout` (Bearer) → token dicabut di server
- `GET /api/auth/me` (Bearer) → data akun
- `GET /api/progress` / `PUT /api/progress {key,doc}` (Bearer) → progres per akun, versi terbaru menang

Password di-hash dengan scrypt + salt, JWT HS256 ditandatangani server (berlaku 7 hari). Tabel dibuat otomatis.
Environment di Vercel: `JWT_SECRET` (acak, ≥32 karakter), `DATABASE_URL` (dari integrasi Neon), `VITE_API_URL=/api`.
Coba lokal tanpa Vercel/Neon: `npm run api:local` lalu buka http://localhost:8770 (database di memori).

## Menambah soal tanpa mengubah kode
Menu **Export / Import** → "Export bank soal + templat". Isi `customQuestions.<idMapel>` dengan objek soal berformat sama, lalu Import.
