import Link from 'next/link';
import { ArrowLeft, ArrowRight, Lock, ShieldCheck, Sparkles } from 'lucide-react';

export const metadata = {
  title: 'Tentang & Privasi — StudyBuddy AI',
};

export default function TentangPage() {
  return (
    <div className="page-shell space-y-5 py-6 sm:py-8">
      <div className="space-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>

        <h1 className="font-heading text-2xl font-extrabold text-[var(--ink-primary)] sm:text-3xl">
          Tentang &amp; Privasi StudyBuddy AI
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Penjelasan sederhana mengenai cara kerja AI, keamanan data, dan privasi pelajar di StudyBuddy.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="studio-card rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-base font-bold text-[var(--ink-primary)]">
            Misi Belajar Aktif
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            StudyBuddy membantu pelajar SMP &amp; SMA mengubah catatan mentah menjadi ringkasan ber-stabilo, 5 kuis latihan, flashcard bolak-balik, dan tanya tutor dalam hitungan detik.
          </p>
        </article>

        <article className="studio-card rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--stabilo)] text-[var(--stabilo-ink)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-base font-bold text-[var(--ink-primary)]">
            Privasi Mode Tamu
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Jika kamu memakai StudyBuddy tanpa login, catatanmu hanya diproses sesaat di server untuk menghasilkan bahan belajar dan tidak disimpan ke database kami.
          </p>
        </article>

        <article className="studio-card rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-heading text-base font-bold text-[var(--ink-primary)]">
            Isolasi Data Akun
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Untuk akun Google yang login, riwayat dilindungi Row Level Security (RLS) PostgreSQL sehingga hanya akunmu sendiri yang bisa melihat atau menghapus datanya.
          </p>
        </article>
      </div>

      <section className="studio-card space-y-3 rounded-2xl p-6 text-sm leading-relaxed text-[var(--ink-secondary)]">
        <h2 className="font-heading text-base font-bold text-[var(--ink-primary)]">
          Hal Penting untuk Diingat
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm">
          <li>
            Kunci API AI disimpan sepenuhnya di server dan tidak pernah dikirim ke browser pengguna.
          </li>
          <li>
            Jangan menempel informasi pribadi sensitif seperti nomor identitas (NIK/NISN), alamat rumah, nomor telepon, atau kata sandi ke dalam kotak catatan.
          </li>
          <li>
            Kamu dapat menghapus riwayat belajar kapan saja di halaman{' '}
            <Link href="/riwayat" className="font-semibold text-[var(--accent-ink)] underline">
              Riwayat
            </Link>
            .
          </li>
        </ul>

        <div className="pt-2">
          <Link
            href="/belajar"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span>Mulai di Ruang Belajar</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
