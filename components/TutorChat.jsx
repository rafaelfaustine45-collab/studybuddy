'use client';

import { useState } from 'react';
import { MessageSquareText, Send, User } from 'lucide-react';
import ChatMessageContent from '@/components/ChatMessageContent';
import StudyBuddyLogo from '@/components/StudyBuddyLogo';
import { getSampleById } from '@/lib/samples';
import { recordStudyAction } from '@/lib/gamification';

export default function TutorChat({
  catatan,
  mapel,
  jenjang,
  mode,
  activeSampleId = '',
}) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const samplePresets = activeSampleId
    ? getSampleById(activeSampleId)?.tutorPresets || []
    : [];

  async function askQuestion(textToAsk, presetAnswer = '') {
    const clean = textToAsk.trim();
    if (!clean || loading) return;

    setError('');
    setQuestion('');
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);

    if (presetAnswer) {
      setMessages((prev) => [...prev, { role: 'assistant', text: presetAnswer }]);
      recordStudyAction('ask');
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError('Tidak ada koneksi internet untuk menghubungi Tutor AI.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          catatan,
          pertanyaan: clean,
          mapel,
          jenjang,
          mode,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        setError(payload?.error?.pesan || 'Tutor AI belum bisa menjawab saat ini.');
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: payload.jawaban }]);
      recordStudyAction('ask');
    } catch {
      setError('Gagal terhubung ke server Tutor AI.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    askQuestion(question);
  }

  return (
    <section
      aria-label="Tanya Tutor AI"
      className="studio-card rounded-2xl p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-sm font-bold text-[var(--ink-primary)]">
              Tanya Tutor AI tentang Catatan Ini
            </h3>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Masih bingung bagian tertentu? Tanyakan langsung di sini.
            </p>
          </div>
        </div>
      </div>

      {/* Pertanyaan cepat untuk contoh bawaan */}
      {samplePresets.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {samplePresets.map((preset) => (
            <button
              key={preset.tanya}
              type="button"
              disabled={loading}
              onClick={() => askQuestion(preset.tanya, preset.jawab)}
              className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              {preset.tanya}
            </button>
          ))}
        </div>
      )}

      {/* Riwayat tanya jawab */}
      {messages.length > 0 && (
        <div className="mb-3 max-h-64 space-y-2.5 overflow-y-auto rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 text-xs leading-relaxed sm:text-[13px] ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]">
                  <StudyBuddyLogo className="h-4 w-5" />
                </span>
              )}
              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <ChatMessageContent text={msg.text} compact />
                ) : (
                  msg.text
                )}
              </div>
              {msg.role === 'user' && (
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-muted)] text-[var(--ink-primary)]">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)]">
                <StudyBuddyLogo className="h-3.5 w-4 animate-pulse" />
              </span>
              <span>Tutor AI sedang menyiapkan penjelasan…</span>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mb-2.5 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
          maxLength={350}
          placeholder="Contoh: Jelaskan ulang bagian ini pakai contoh sehari-hari..."
          aria-label="Tulis pertanyaan untuk Tutor AI"
          className="h-10 min-w-0 flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
        />
        <button
          type="submit"
          disabled={!question.trim() || loading}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Tanya</span>
        </button>
      </form>
    </section>
  );
}
