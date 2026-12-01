# StudyBuddy AI

> **Tempel catatanmu, langsung dapat bahan belajar.**

StudyBuddy AI adalah platform web belajar berbasis AI untuk pelajar SMP kelas 9 hingga SMA yang mengubah catatan pelajaran (teks, foto catatan, maupun PDF) menjadi bahan belajar aktif sekaligus:
1. **Ringkasan inti** (3–5 poin dengan penanda kata kunci stabilo).
2. **Kuis pilihan ganda** (5 soal otomatis, umpan balik langsung, penjelasan, dan skor).
3. **Flashcard interaktif 3D** (kartu istilah bolak-balik dengan pelacakan hafalan).
4. **Tanya Tutor AI** (tanya jawab langsung seputar catatan yang sedang dipelajari).

---

## Halaman Utama

- `/` — Halaman depan (Hero interaktif, daftar fitur, alur 3 langkah, contoh materi, FAQ).
- `/tanya-ai` — Tanya AI Bebas (chat multi-giliran seperti ChatGPT untuk tanya PR, materi sekolah, upload foto soal, dan ngobrol bebas).
- `/belajar` — Ruang Belajar AI (studio 2 kolom untuk tempel teks / unggah foto & PDF, opsi mapel/jenjang/mode umur 10 tahun, hasil 3 tab, dan Tutor AI).
- `/contoh` — Galeri contoh materi siap pakai lintas mapel (IPA, IPS, Bahasa Indonesia, Matematika, Sejarah, PPKn).
- `/riwayat` — Dashboard riwayat materi tersimpan dan statistik skor kuis (opsional login Google via Supabase).
- `/tentang` — Informasi cara kerja AI dan komitmen privasi.

---

## Cara Menjalankan di Lokal

1. **Instal dependensi:**
   ```bash
   npm install
   ```

2. **Siapkan variabel lingkungan:**
   Salin `.env.example` menjadi `.env.local`, lalu isi sesuai kebutuhan:
   ```bash
   GEMINI_API_KEY=isi_api_key_dari_google_ai_studio
   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=isi_publishable_atau_anon_key_supabase
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   - `GEMINI_API_KEY` diperlukan untuk membuat bahan belajar baru, OCR foto/PDF, dan Tutor AI.
   - Halaman `/contoh` dan tombol **"Pakai contoh"** di `/belajar` berjalan instan secara lokal tanpa `GEMINI_API_KEY`.
   - Variabel Supabase opsional untuk mode tamu; wajib jika mengaktifkan Login Google dan simpan riwayat.

3. **Skema Database Supabase:**
   Jalankan isi [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql) di SQL Editor Supabase, aktifkan provider Google di Authentication, lalu atur Redirect URL ke `{SITE_URL}/auth/callback`.

4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

---

## Skrip Tersedia

- `npm run dev` — Jalankan mode pengembangan (`next dev --webpack`)
- `npm run build` — Bangun aplikasi produksi (`next build --webpack`)
- `npm run start` — Jalankan hasil build produksi
- `npm run lint` — Periksa aturan ESLint
- `npm test` — Jalankan pengujian unit otomatis
