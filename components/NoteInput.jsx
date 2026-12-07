'use client';

import { useRef, useState } from 'react';
import {
  BookMarked,
  FileUp,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  MAX_WORDS,
  MIN_SENTENCES,
  countSentences,
  countWords,
} from '@/lib/validation';
import { SAMPLE_NOTES } from '@/lib/samples';

export default function NoteInput({
  value,
  onChange,
  onUseSample,
  onClear,
  onSubmit,
  isLoading,
  activeSampleId,
}) {
  const fileInputRef = useRef(null);
  const [extracting, setExtracting] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  const words = countWords(value);
  const sentences = countSentences(value);
  const isEmpty = !value.trim();
  const isTooLong = words > MAX_WORDS;
  const isTooShort = !isEmpty && sentences < MIN_SENTENCES;
  const progressPct = Math.min(100, Math.round((words / MAX_WORDS) * 100));

  const counterColor = isTooLong
    ? 'text-red-600 dark:text-red-400 font-semibold'
    : words > MAX_WORDS * 0.9
      ? 'text-amber-600 dark:text-amber-400 font-medium'
      : 'text-[var(--ink-muted)]';

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadNotice('');

    if (
      file.type === 'text/plain' ||
      file.type === 'text/markdown' ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.md')
    ) {
      try {
        const text = await file.text();
        if (!text.trim()) {
          setUploadNotice('File teks kosong. Pilih file lain atau tempel catatanmu.');
          return;
        }
        onChange(text.trim());
        setUploadNotice(`Berhasil memuat teks dari ${file.name}.`);
      } catch {
        setUploadNotice('Gagal membaca file teks.');
      }
      return;
    }

    if (file.size > 3.5 * 1024 * 1024) {
      setUploadNotice('Ukuran gambar/PDF maksimal 3,5 MB ya.');
      return;
    }

    setExtracting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setUploadNotice(
          payload?.error?.pesan ||
            'Gagal membaca foto/PDF. Pastikan foto jelas atau tempel teks langsung.'
        );
        return;
      }
      onChange(payload.text || '');
      setUploadNotice(`Teks dari ${file.name} berhasil disalin ke kotak catatan.`);
    } catch {
      setUploadNotice('Tidak ada koneksi internet saat membaca file.');
    } finally {
      setExtracting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="studio-card overflow-hidden rounded-2xl">
        {/* Toolbar atas kotak catatan */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2.5">
          <label
            htmlFor="catatan-input"
            className="font-heading text-xs font-bold uppercase tracking-wider text-[var(--ink-secondary)]"
          >
            Isi Catatan
          </label>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.pdf,image/png,image/jpeg,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || extracting}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-50"
            >
              <FileUp className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>{extracting ? 'Membaca…' : 'Upload Foto/PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUploadNotice('');
                onUseSample(SAMPLE_NOTES[0].id);
              }}
              disabled={isLoading || extracting}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-50"
            >
              <BookMarked className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Pakai contoh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setUploadNotice('');
                onClear();
              }}
              disabled={isEmpty || isLoading || extracting}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-paper)] bg-transparent px-2.5 py-1 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </button>
          </div>
        </div>

        {/* Pemilih cepat variasi contoh saat mode contoh aktif */}
        {activeSampleId && (
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto whitespace-nowrap border-b border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs">
            <span className="shrink-0 text-[11px] font-semibold text-[var(--ink-muted)]">
              Contoh:
            </span>
            {SAMPLE_NOTES.map((sample) => {
              const active = sample.id === activeSampleId;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setUploadNotice('');
                    onUseSample(sample.id);
                  }}
                  disabled={isLoading || extracting}
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-2xs'
                      : 'border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {sample.mapel === 'Bahasa Indonesia'
                    ? 'B. Indonesia'
                    : sample.mapel.startsWith('RPL')
                      ? 'RPL'
                      : sample.mapel}
                </button>
              );
            })}
          </div>
        )}

        {uploadNotice && (
          <p
            role="status"
            className="border-b border-[var(--border-paper)] bg-[var(--accent-soft)]/50 px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {uploadNotice}
          </p>
        )}

        <textarea
          id="catatan-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isLoading || extracting}
          rows={5}
          placeholder="Tulis atau tempel catatan pelajaranmu di sini (minimal 3 kalimat). Misalnya materi IPA, Matematika, RPL, Sejarah, atau Bahasa Indonesia..."
          aria-describedby="catatan-counter catatan-privacy"
          className="notebook-lined min-h-[164px] w-full resize-y bg-transparent p-4 text-sm leading-8 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/75 focus:outline-none sm:min-h-[212px] sm:text-[15px]"
        />

        {/* Progress bar panjang kata */}
        <div className="h-1 w-full bg-[var(--bg-muted)]">
          <div
            className={`h-full transition-all ${
              isTooLong ? 'bg-red-500' : 'bg-[var(--accent)]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div
          id="catatan-counter"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-2 text-xs"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={counterColor}>
              {words.toLocaleString('id-ID')} / {MAX_WORDS.toLocaleString('id-ID')} kata
            </span>
            {!isEmpty && (
              <span
                className={
                  isTooShort
                    ? 'font-medium text-amber-700 dark:text-amber-300'
                    : 'text-[var(--ink-muted)]'
                }
              >
                {sentences} kalimat {isTooShort ? '(min. 3)' : ''}
              </span>
            )}
          </div>

          {isTooLong && (
            <span className="font-medium text-red-600 dark:text-red-400">
              Melebihi batas 3.000 kata
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={isEmpty || isLoading || extracting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{isLoading ? 'Sedang membuat…' : 'Buat bahan belajar'}</span>
      </button>

      <p
        id="catatan-privacy"
        className="flex items-start gap-1.5 px-1 text-[11px] text-[var(--ink-muted)]"
      >
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Jangan tempel data pribadi sensitif seperti NIK atau kata sandi.
        </span>
      </p>
    </div>
  );
}
