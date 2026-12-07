'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  HelpCircle,
  Layers,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import NoteInput from '@/components/NoteInput';
import OptionsBar from '@/components/OptionsBar';
import ResultTabs from '@/components/ResultTabs';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import ErrorMessage from '@/components/ErrorMessage';
import LoginPrompt from '@/components/LoginPrompt';
import TutorChat from '@/components/TutorChat';
import { useApp } from '@/components/AppProvider';
import { SAMPLE_NOTES, getSampleById } from '@/lib/samples';
import { validateAndSanitizeStudyResult, validateNoteInput } from '@/lib/validation';
import { decodeSharePayload } from '@/lib/share';
import { recordStudyAction } from '@/lib/gamification';

export default function StudyWorkspace({ initialSampleId = '' }) {
  const { user, authLoading, clearAuthNotice } = useApp();
  const autoSavedVersionRef = useRef(0);
  const lastQuizAttemptRef = useRef(null);

  const initialSample = initialSampleId ? getSampleById(initialSampleId) : null;

  const [catatan, setCatatan] = useState(initialSample ? initialSample.catatan : '');
  const [mapel, setMapel] = useState(initialSample ? initialSample.mapel : 'IPA');
  const [jenjang, setJenjang] = useState(initialSample ? initialSample.jenjang : 'SMP');
  const [mode, setMode] = useState('normal');
  const [activeSampleId, setActiveSampleId] = useState(
    initialSample ? initialSample.id : ''
  );

  const [result, setResult] = useState(
    initialSample ? initialSample.hasilNormal : null
  );
  const [resultMeta, setResultMeta] = useState(
    initialSample
      ? {
          mapel: initialSample.mapel,
          jenjang: initialSample.jenjang,
          mode: 'normal',
          isSample: true,
        }
      : {}
  );
  const [resultVersion, setResultVersion] = useState(initialSample ? 1 : 0);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [savedId, setSavedId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [promptDismissed, setPromptDismissed] = useState(false);

  const generateStudyPackage = useCallback(
    async ({ noteText, selectedMapel, selectedJenjang, selectedMode }) => {
      setError(null);
      setSaveError('');
      setSavedId('');
      clearAuthNotice();

      const check = validateNoteInput(noteText);
      if (!check.valid) {
        setError({ kode: check.kode, pesan: check.pesan });
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setError({
          kode: 'OFFLINE',
          pesan: 'Tidak ada koneksi internet.',
          hint: 'Periksa Wi-Fi atau data seluler, lalu coba lagi. Kamu juga tetap bisa mencoba contoh bawaan.',
        });
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            catatan: noteText,
            mapel: selectedMapel,
            jenjang: selectedJenjang,
            mode: selectedMode,
          }),
        });

        const payload = await res.json().catch(() => null);

        if (!res.ok) {
          const kode = payload?.error?.kode || 'AI_GAGAL';
          const pesan =
            payload?.error?.pesan || 'Hasil belum berhasil dibuat. Coba lagi.';
          setError({ kode, pesan });
          return;
        }

        setActiveSampleId('');
        setResult(payload);
        setResultMeta({
          mapel: selectedMapel,
          jenjang: selectedJenjang,
          mode: selectedMode,
          isSample: false,
        });
        setResultVersion((v) => v + 1);
        lastQuizAttemptRef.current = null;
        setPromptDismissed(false);
        recordStudyAction('generate');
      } catch {
        setError({
          kode: 'OFFLINE',
          pesan: 'Tidak ada koneksi internet.',
          hint: 'Gagal terhubung ke server. Periksa koneksimu lalu coba lagi.',
        });
      } finally {
        setIsLoading(false);
      }
    },
    [clearAuthNotice]
  );

  // Baca tautan bagikan (#share=...) atau kiriman dari Tanya AI (?from=chat)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'chat') {
      try {
        const rawDraft = window.sessionStorage.getItem('studybuddy-draft-from-chat');
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft);
          const timer = window.setTimeout(() => {
            window.sessionStorage.removeItem('studybuddy-draft-from-chat');
            const nextNote = parsed.catatan || '';
            const nextMapel = parsed.mapel || 'Umum';
            const nextJenjang = parsed.jenjang || 'SMP';
            const nextMode = parsed.mode || 'normal';

            setCatatan(nextNote);
            setMapel(nextMapel);
            setJenjang(nextJenjang);
            setMode(nextMode);
            setActiveSampleId('');
            setError(null);

            if (nextNote.trim()) {
              generateStudyPackage({
                noteText: nextNote,
                selectedMapel: nextMapel,
                selectedJenjang: nextJenjang,
                selectedMode: nextMode,
              });
            }
          }, 0);
          return () => window.clearTimeout(timer);
        }
      } catch {
        // Abaikan jika sessionStorage tidak valid
      }
    }

    const hash = window.location.hash || '';
    if (!hash.startsWith('#share=')) return undefined;

    const token = hash.slice('#share='.length);
    const decoded = decodeSharePayload(token);
    if (!decoded?.result) return undefined;

    const checked = validateAndSanitizeStudyResult(decoded.result);
    if (!checked.valid) return undefined;

    const timer = window.setTimeout(() => {
      if (decoded.catatan) setCatatan(decoded.catatan);
      if (decoded.meta?.mapel) setMapel(decoded.meta.mapel);
      if (decoded.meta?.jenjang) setJenjang(decoded.meta.jenjang);
      if (decoded.meta?.mode) setMode(decoded.meta.mode);
      setActiveSampleId('');
      setResult(checked.data);
      setResultMeta(decoded.meta || {});
      setResultVersion((v) => v + 1);
      setError(null);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [generateStudyPackage]);

  function handleNoteChange(nextText) {
    setCatatan(nextText);
    setActiveSampleId('');
    setError(null);
    setSavedId('');
    setSaveError('');
  }

  function handleUseSample(sampleId = SAMPLE_NOTES[0].id) {
    const sample = getSampleById(sampleId);
    const sampleResult =
      mode === 'sederhana' ? sample.hasilSederhana : sample.hasilNormal;

    setCatatan(sample.catatan);
    setMapel(sample.mapel);
    setJenjang(sample.jenjang);
    setActiveSampleId(sample.id);
    setResult(sampleResult);
    setResultMeta({
      mapel: sample.mapel,
      jenjang: sample.jenjang,
      mode,
      isSample: true,
    });
    setResultVersion((v) => v + 1);
    lastQuizAttemptRef.current = null;
    setError(null);
    setSavedId('');
    setSaveError('');
    setPromptDismissed(false);
  }

  function handleModeChange(nextMode) {
    setMode(nextMode);
    if (activeSampleId) {
      const sample = getSampleById(activeSampleId);
      setResult(
        nextMode === 'sederhana' ? sample.hasilSederhana : sample.hasilNormal
      );
      setResultMeta({
        mapel: sample.mapel,
        jenjang: sample.jenjang,
        mode: nextMode,
        isSample: true,
      });
      setResultVersion((v) => v + 1);
      lastQuizAttemptRef.current = null;
      setSavedId('');
    }
  }

  function handleClear() {
    setCatatan('');
    setActiveSampleId('');
    setResult(null);
    setResultMeta({});
    setError(null);
    setSavedId('');
    setSaveError('');
    lastQuizAttemptRef.current = null;
  }

  async function handleGenerate() {
    await generateStudyPackage({
      noteText: catatan,
      selectedMapel: mapel,
      selectedJenjang: jenjang,
      selectedMode: mode,
    });
  }

  const recordQuizAttempt = useCallback(async (targetId, skor, total) => {
    if (!targetId || targetId === 'saved') return;
    try {
      await fetch(`/api/history/${targetId}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skor, total }),
      });
    } catch {
      // Abaikan diam-diam agar tidak mengganggu pengalaman belajar
    }
  }, []);

  const persistStudySet = useCallback(
    async ({ noteText, optMapel, optJenjang, studyResult }) => {
      setIsSaving(true);
      setSaveError('');

      try {
        const res = await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            catatan: noteText,
            mapel: optMapel,
            jenjang: optJenjang,
            hasil: studyResult,
          }),
        });
        const payload = await res.json().catch(() => null);
        if (!res.ok) {
          setSaveError(
            payload?.error?.pesan || 'Gagal menyimpan ke riwayat. Coba lagi.'
          );
          return;
        }

        const newId = payload?.item?.id || 'saved';
        setSavedId(newId);

        if (lastQuizAttemptRef.current && newId !== 'saved') {
          const { skor, total } = lastQuizAttemptRef.current;
          lastQuizAttemptRef.current = null;
          await recordQuizAttempt(newId, skor, total);
        }
      } catch {
        setSaveError('Tidak ada koneksi internet saat menyimpan riwayat.');
      } finally {
        setIsSaving(false);
      }
    },
    [recordQuizAttempt]
  );

  // Simpan otomatis ke Riwayat setiap kali materi AI baru selesai dibuat saat sudah login
  useEffect(() => {
    if (
      authLoading ||
      !user ||
      !result ||
      resultMeta?.isSample ||
      savedId ||
      isSaving ||
      autoSavedVersionRef.current === resultVersion
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      autoSavedVersionRef.current = resultVersion;
      persistStudySet({
        noteText: catatan,
        optMapel: resultMeta?.mapel || mapel,
        optJenjang: resultMeta?.jenjang || jenjang,
        studyResult: result,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [
    authLoading,
    user,
    result,
    resultMeta,
    resultVersion,
    savedId,
    isSaving,
    catatan,
    mapel,
    jenjang,
    persistStudySet,
  ]);

  async function handleSaveToHistory() {
    if (!user || !result || isSaving || savedId) return;
    await persistStudySet({
      noteText: catatan,
      optMapel: resultMeta.mapel || mapel,
      optJenjang: resultMeta.jenjang || jenjang,
      studyResult: result,
    });
  }

  async function handleQuizComplete(skor, total) {
    recordStudyAction('quiz', { skor, total });
    if (!user) return;
    if (!savedId || savedId === 'saved') {
      lastQuizAttemptRef.current = { skor, total };
      return;
    }
    await recordQuizAttempt(savedId, skor, total);
  }

  return (
    <div className="page-shell space-y-5 py-5 sm:py-6">
      {/* Header Studio */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="mb-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
            Ruang Belajar <span className="stabilo-mark">StudyBuddy</span>
          </h1>
        </div>

        <Link
          href="/contoh"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-muted)]"
        >
          <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span>Jelajahi Bank Contoh</span>
        </Link>
      </div>

      {/* Layout 2 Kolom Desktop / 1 Kolom Mobile */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* KOLOM KIRI: INPUT STUDIO */}
        <section
          aria-label="Panel input catatan"
          className="space-y-4 lg:sticky lg:top-20 lg:col-span-5"
        >
          <OptionsBar
            mapel={mapel}
            jenjang={jenjang}
            mode={mode}
            onMapelChange={setMapel}
            onJenjangChange={setJenjang}
            onModeChange={handleModeChange}
            disabled={isLoading}
          />

          <NoteInput
            value={catatan}
            onChange={handleNoteChange}
            onUseSample={handleUseSample}
            onClear={handleClear}
            onSubmit={handleGenerate}
            isLoading={isLoading}
            activeSampleId={activeSampleId}
          />
        </section>

        {/* KOLOM KANAN: HASIL & TUTOR AI */}
        <section aria-label="Panel hasil belajar" className="space-y-5 lg:col-span-7">
          {error && (
            <ErrorMessage
              error={error}
              onRetry={error.kode !== 'CATATAN_KOSONG' ? handleGenerate : undefined}
              onUseSample={() => handleUseSample(SAMPLE_NOTES[0].id)}
            />
          )}

          {isLoading && <LoadingSkeleton />}

          {!isLoading && result && (
            <div className="space-y-5">
              <ResultTabs
                key={resultVersion}
                result={result}
                meta={resultMeta}
                canSave={Boolean(user)}
                isSaved={Boolean(savedId)}
                isSaving={isSaving}
                saveError={saveError}
                onSave={handleSaveToHistory}
                onQuizComplete={handleQuizComplete}
                shareNote={catatan}
              />

              <TutorChat
                key={`tutor-${resultVersion}`}
                catatan={catatan}
                mapel={resultMeta.mapel || mapel}
                jenjang={resultMeta.jenjang || jenjang}
                mode={resultMeta.mode || mode}
                activeSampleId={activeSampleId}
              />

              {!promptDismissed && (
                <LoginPrompt onDismiss={() => setPromptDismissed(true)} />
              )}
            </div>
          )}

          {/* Keadaan Kosong Studio */}
          {!isLoading && !result && !error && (
            <div className="studio-card rounded-2xl p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-[var(--ink-primary)]">
                    Hasil belajarmu akan muncul di sini
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Tulis atau tempel catatan (minimal 3 kalimat), atau pilih contoh instan di bawah.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 font-heading text-xs font-bold text-[var(--ink-primary)]">
                    <FileText className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>1. Ringkasan Stabilo</span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Poin inti ringkas dengan kata kunci ditandai.
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 font-heading text-xs font-bold text-[var(--ink-primary)]">
                    <HelpCircle className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>2. Kuis Otomatis</span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    5 soal pilihan ganda dengan pembahasan langsung.
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 font-heading text-xs font-bold text-[var(--ink-primary)]">
                    <Layers className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>3. Flashcard + Tutor</span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Kartu hafalan 3D dan ruang tanya jawab AI.
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--border-paper)] pt-4">
                <p className="mb-2.5 text-xs font-bold text-[var(--ink-secondary)]">
                  Mau lihat contoh langsung? Pilih salah satu mapel:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SAMPLE_NOTES.slice(0, 4).map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleUseSample(sample.id)}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 py-2.5 text-left text-xs transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/40"
                    >
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {sample.label}
                      </span>
                      <span className="rounded-md bg-[var(--stabilo)] px-2 py-0.5 text-[10px] font-bold text-[var(--stabilo-ink)]">
                        {sample.jenjang}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
