import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <section className="studio-card rounded-3xl p-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--ink-primary)]">
          <StudyBuddyLogo className="h-7 w-9" />
        </div>
        <p className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          Halaman 404
        </p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-[var(--ink-primary)]">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Sepertinya halaman yang kamu cari sudah dipindahkan atau alamatnya salah ketik.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </section>
    </div>
  );
}
