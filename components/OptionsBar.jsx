'use client';

import SubjectSelect from '@/components/SubjectSelect';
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
    <div className="studio-card relative z-20 space-y-2.5 rounded-2xl p-3 sm:p-3.5">
      {/* Baris 1: Mapel & Jenjang sejajar ringkas */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:gap-2.5">
        <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2.5 py-1.5 sm:px-3">
          <label
            htmlFor="pilih-mapel"
            className="hidden shrink-0 text-xs font-semibold text-[var(--ink-secondary)] sm:inline"
          >
            Mapel
          </label>
          <SubjectSelect
            id="pilih-mapel"
            ariaLabel="Pilih mata pelajaran"
            value={mapel}
            options={ALLOWED_MAPEL}
            onChange={onMapelChange}
            disabled={disabled}
            wrapperClassName="w-full flex-1 min-w-0"
            buttonClassName="h-7 w-full justify-between px-1 text-xs"
            menuWidthClassName="min-w-[245px]"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-2 py-1.5 sm:px-3">
          <span className="hidden text-xs font-semibold text-[var(--ink-secondary)] sm:inline">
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
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors sm:px-3 ${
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
        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs transition-colors sm:px-3.5 ${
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
