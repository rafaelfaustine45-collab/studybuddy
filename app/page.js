import Link from 'next/link';
import {
  ArrowRight,
  Baby,
  BookMarked,
  Camera,
  CheckCircle2,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import HeroPreview from '@/components/HeroPreview';
import { SAMPLE_NOTES } from '@/lib/samples';

const FEATURES = [
  {
    icon: FileText,
    title: 'Ringkasan Stabilo Otomatis',
    desc: 'Catatan panjang diringkas jadi 3–5 poin inti dengan kata kunci penting yang langsung ditandai stabilo.',
    badge: 'Fokus Inti',
  },
  {
    icon: HelpCircle,
    title: '5 Soal Kuis & Pembahasan',
    desc: 'Uji pemahaman langsung dengan soal pilihan ganda, skor otomatis, dan alasan mengapa jawaban itu benar.',
    badge: 'Active Recall',
  },
  {
    icon: Layers,
    title: 'Flashcard Interaktif 3D',
    desc: 'Kartu istilah bolak-balik lengkap dengan mode acak dan pelacakan kartu yang sudah kamu hafal.',
    badge: 'Hafalan Cepat',
  },
  {
    icon: Camera,
    title: 'Upload Foto Catatan & PDF',
    desc: 'Malas mengetik? Unggah foto buku tulis, tangkapan layar, file PDF, atau berkas teks untuk langsung dibaca.',
    badge: 'OCR AI',
  },
  {
    icon: MessagesSquare,
    title: 'Tanya AI Bebas & Tutor 24/7',
    desc: 'Ngobrol bebas seperti ChatGPT, tanya soal PR langkah demi langkah, kirim foto soal, atau tanya lanjutan seputar catatan.',
    badge: 'Chat Bebas',
  },
  {
    icon: Baby,
    title: 'Mode "Umur 10 Tahun"',
    desc: 'Satu klik ubah materi rumit SMA atau SMP jadi penjelasan bahasa sehari-hari yang super mudah dipahami.',
    badge: 'Anti Bingung',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Tempel atau Upload Catatan',
    desc: 'Tempel teks catatanmu, unggah file/foto catatan buku tulis, atau pilih contoh materi yang sudah tersedia.',
  },
  {
    step: '02',
    title: 'Atur Mapel, Jenjang & Mode',
    desc: 'Pilih mata pelajaran (IPA, IPS, Matematika, dll.), jenjang SMP atau SMA, serta aktifkan Mode Sederhana bila perlu.',
  },
  {
    step: '03',
    title: 'Belajar Aktif dalam Sekejap',
    desc: 'Baca ringkasan ber-stabilo, kerjakan 5 soal kuis, balik flashcard, lalu simpan ke riwayat dengan akun Google.',
  },
];

const FAQS = [
  {
    q: 'Apakah StudyBuddy gratis dan wajib login?',
    a: 'Gratis! Kamu bisa langsung memakai semua fitur utama sebagai tamu tanpa perlu login. Login Google hanya diperlukan kalau kamu ingin menyimpan riwayat belajar dan progres skor kuismu.',
  },
  {
    q: 'Apakah catatan saya aman dan tidak bocor?',
    a: 'Dalam mode tamu, catatanmu tidak disimpan ke database mana pun. Kunci AI hanya berjalan di server, dan akun yang login dilindungi aturan akses per pengguna (Row Level Security).',
  },
  {
    q: 'Bagaimana kalau koneksi atau API AI sedang bermasalah saat presentasi?',
    a: 'Semua materi di halaman Contoh Materi serta tombol "Pakai contoh" di Ruang Belajar berjalan instan secara lokal tanpa bergantung pada panggilan AI eksternal.',
  },
];

export default function HomePage() {
  const featuredSamples = SAMPLE_NOTES.slice(0, 6);

  return (
    <div className="space-y-10 pb-2 sm:space-y-12 sm:pb-4">
      {/* HERO SECTION */}
      <section className="hero-mesh border-b border-[var(--border-paper)]">
        <div className="page-shell grid grid-cols-1 items-center gap-7 py-8 sm:py-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] shadow-2xs">
              <GraduationCap className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Asisten Belajar AI untuk Pelajar SMP &amp; SMA</span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold leading-[1.15] tracking-tight text-[var(--ink-primary)] sm:text-4xl lg:text-[44px]">
              Tempel catatanmu,{' '}
              <span className="stabilo-mark">langsung dapat bahan belajar.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Berhenti sekadar membaca ulang catatan mentah. Ubah foto atau teks catatan sekolah menjadi ringkasan inti, kuis latihan otomatis, flashcard, dan ruang tanya tutor dalam hitungan detik.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/tanya-ai"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--accent-hover)]"
              >
                <MessagesSquare className="h-4 w-4" aria-hidden="true" />
                <span>Tanya AI Bebas</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/belajar"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-5 py-3.5 text-sm font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Ringkas &amp; Buat Kuis</span>
              </Link>

              <Link
                href="/belajar?contoh=ipa-fotosintesis"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-3 text-xs font-bold text-[var(--accent-ink)] hover:underline"
              >
                <BookMarked className="h-4 w-4" aria-hidden="true" />
                <span>Demo Instan</span>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                Hasil dalam &lt; 10 detik
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Bisa langsung pakai tanpa login
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                100% Bahasa Indonesia
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* BENTO FITUR */}
      <section className="page-shell">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]">
            Kenapa StudyBuddy?
          </p>
          <h2 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
            Satu catatan mentah jadi paket belajar lengkap
          </h2>
          <p className="text-sm text-[var(--ink-secondary)]">
            Dirancang khusus untuk metode belajar aktif (active recall) agar materi lebih cepat menempel sebelum ulangan harian maupun ujian sekolah.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.title}
                className="studio-card flex flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[var(--bg-paper-alt)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)] border border-[var(--border-paper)]">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-[var(--ink-primary)]">
                    {feat.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                    {feat.desc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CARA KERJA */}
      <section className="page-shell">
        <div className="studio-card rounded-3xl p-5 sm:p-8">
          <div className="mb-8 max-w-xl space-y-1.5">
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]">
              Alur 3 Langkah
            </p>
            <h2 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
              Dari catatan berantakan ke siap ulangan
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-5"
              >
                <span className="inline-flex rounded-lg bg-[var(--stabilo)] px-2.5 py-1 font-heading text-xs font-extrabold text-[var(--stabilo-ink)]">
                  LANGKAH {item.step}
                </span>
                <h3 className="mt-3 font-heading text-base font-bold text-[var(--ink-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALERI CONTOH MATERI */}
      <section className="page-shell">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]">
              Contoh Materi Siap Pakai
            </p>
            <h2 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)]">
              Coba langsung berbagai mapel sekolah
            </h2>
          </div>

          <Link
            href="/contoh"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-ink)] hover:underline sm:text-sm"
          >
            <span>Lihat semua contoh</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredSamples.map((sample) => (
            <Link
              key={sample.id}
              href={`/belajar?contoh=${sample.id}`}
              className="studio-card group flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="rounded-full bg-[var(--stabilo)] px-2.5 py-0.5 font-bold text-[var(--stabilo-ink)]">
                    {sample.mapel}
                  </span>
                  <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-0.5 font-semibold text-[var(--ink-secondary)]">
                    {sample.jenjang}
                  </span>
                </div>
                <h3 className="font-heading text-base font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-ink)]">
                  {sample.judul}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                  {sample.ringkasSingkat}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-paper)] pt-3 text-xs font-semibold text-[var(--accent-ink)]">
                <span>
                  {sample.hasilNormal.ringkasan.length} poin · 5 kuis · {sample.hasilNormal.flashcard.length} kartu
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ + CTA BAWAH */}
      <section className="page-shell">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)]">
              Pertanyaan yang Sering Ditanyakan
            </h2>
            <div className="space-y-3">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="studio-card rounded-2xl p-4 sm:p-5"
                >
                  <h3 className="font-heading text-sm font-bold text-[var(--ink-primary)]">
                    {item.q}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#5b21b6] to-[#7c3aed] p-5 text-white shadow-lg sm:p-7 lg:col-span-5">
            <div className="space-y-3">
              <span className="inline-flex rounded-full bg-[#dcf97e] px-3 py-1 text-[11px] font-extrabold text-[#13294b]">
                Siap Ulangan Besok?
              </span>
              <h2 className="font-heading text-2xl font-extrabold leading-tight">
                Mulai ubah catatanmu sekarang, tanpa daftar dulu.
              </h2>
              <p className="text-xs leading-relaxed text-violet-100 sm:text-sm">
                Cocok untuk pelajar SMP kelas 9 hingga SMA, maupun guru yang ingin menyiapkan kuis latihan cepat.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/belajar"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-[#4c1d95] transition-colors hover:bg-violet-50 sm:text-sm"
              >
                <span>Buka Ruang Belajar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tentang"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-white/10"
              >
                Pelajari Privasi
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
