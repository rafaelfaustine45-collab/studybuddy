'use client';

import { ALLOWED_JENJANG, ALLOWED_MAPEL } from '@/lib/validation';

export default function OptionsBar({
  mapel,
  jenjang,
  mode,
  onMapelChange,
  onJenjangChange,
  onModeChange,
  disabled,
}) {
  const isSimple = mode === 'sederhana';

  return (
    <div className="studio-card space-y-3 rounded-2xl p-4">
      {/* Baris 1: Mapel & Jenjang */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-1.5">
          <label
            htmlFor="pilih-mapel"
            className="text-xs font-semibold text-[var(--ink-secondary)]"
          >
            Mapel
          </label>
          <select
            id="pilih-mapel"
            value={mapel}
            onChange={(e) => onMapelChange(e.target.value)}
            disabled={disabled}
            className="h-8 max-w-[160px] rounded-lg bg-transparent text-right text-xs font-bold text-[var(--ink-primary)] focus:outline-none disabled:opacity-50"
          >
            {ALLOWED_MAPEL.map((item) => (
              <option key={item} value={item} className="bg-[var(--bg-paper)]">
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-3 py-1.5">
          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
            Jenjang
          </span>
          <div
            role="group"
            aria-label="Pilih jenjang sekolah"
            className="inline-flex rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] p-0.5"
          >
            {ALLOWED_JENJANG.map((item) => {
              const active = jenjang === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => onJenjangChange(item)}
                  className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Baris 2: Mode Umur 10 Tahun */}
      <button
        type="button"
        role="switch"
        aria-checked={isSimple}
        disabled={disabled}
        onClick={() => onModeChange(isSimple ? 'normal' : 'sederhana')}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
          isSimple
            ? 'border-[var(--stabilo-border)] bg-[var(--stabilo)] text-[var(--stabilo-ink)] font-bold'
            : 'border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] font-semibold hover:bg-[var(--bg-muted)]'
        }`}
      >
        <span>Jelaskan seperti aku umur 10 tahun</span>
        <span
          aria-hidden="true"
          className={`inline-flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors ${
            isSimple ? 'bg-[var(--ink-primary)]' : 'bg-[var(--border-paper)]'
          }`}
        >
          <span
            className={`h-3 w-3 rounded-full bg-white transition-transform ${
              isSimple ? 'translate-x-3' : 'translate-x-0'
            }`}
          />
        </span>
      </button>
    </div>
  );
}
