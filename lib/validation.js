export const MAX_WORDS = 3000;
export const MIN_SENTENCES = 3;
export const MAX_PAYLOAD_BYTES = 120 * 1024;

export const ALLOWED_JENJANG = ['SMP', 'SMA'];
export const ALLOWED_MODES = ['normal', 'sederhana'];
export const ALLOWED_MAPEL = [
  'Umum',
  'RPL (Rekayasa Perangkat Lunak)',
  'Informatika',
  'Matematika',
  'IPA',
  'Fisika',
  'Kimia',
  'Biologi',
  'IPS',
  'Ekonomi',
  'Geografi',
  'Sosiologi',
  'Sejarah',
  'PPKn',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Bahasa Daerah / Asing',
  'Pendidikan Agama',
  'Seni Budaya',
  'PJOK',
  'PKWU / Kewirausahaan',
];

/**
 * Hitung jumlah kata dalam teks catatan.
 */
export function countWords(text) {
  if (typeof text !== 'string') return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Hitung jumlah kalimat atau poin catatan yang bermakna.
 * Mendukung kalimat berakhiran titik/tanda tanya/seru maupun catatan berpoin per baris.
 */
export function countSentences(text) {
  if (typeof text !== 'string') return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const lines = trimmed.split(/\r?\n+/);
  const segments = [];

  for (const rawLine of lines) {
    // Hapus penanda daftar di awal baris (mis. "1. ", "- ", "* ", "• ") agar tidak dihitung sebagai pemisah kalimat
    const cleanLine = rawLine.replace(/^\s*(?:[-*•]+|\d+[.)])\s+/, '').trim();
    if (!cleanLine) continue;

    // Pisahkan kalimat hanya jika tanda baca diikuti spasi atau akhir baris (melindungi angka seperti 3.000)
    const parts = cleanLine.split(/[.!?]+(?=\s|$)/);
    for (const part of parts) {
      const candidate = part.trim();
      if (!candidate) continue;
      const words = candidate.split(/\s+/).filter((w) => /[a-zA-Z0-9\u00C0-\u024F]/.test(w));
      if (words.length >= 2 || candidate.replace(/[^a-zA-Z0-9]/g, '').length >= 8) {
        segments.push(candidate);
      }
    }
  }

  return segments.length;
}

/**
 * Bersihkan tag HTML berbahaya dari teks tanpa merusak simbol matematika (seperti < atau >).
 */
export function stripHtml(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?\/?>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Bersihkan tag HTML berbahaya sambil tetap menjaga baris baru dan struktur paragraf.
 */
export function stripHtmlPreserveNewlines(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?\/?>/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

/**
 * Validasi input catatan sebelum dikirim ke AI atau saat diterima server.
 */
export function validateNoteInput(catatan) {
  if (typeof catatan !== 'string' || !catatan.trim()) {
    return {
      valid: false,
      status: 400,
      kode: 'CATATAN_KOSONG',
      pesan: 'Tulis atau tempel catatan dulu.',
    };
  }

  const words = countWords(catatan);
  if (words > MAX_WORDS) {
    return {
      valid: false,
      status: 400,
      kode: 'CATATAN_TERLALU_PANJANG',
      pesan: 'Catatan terlalu panjang. Bagi jadi beberapa bagian.',
    };
  }

  const sentences = countSentences(catatan);
  if (sentences < MIN_SENTENCES) {
    return {
      valid: false,
      status: 400,
      kode: 'CATATAN_TERLALU_PENDEK',
      pesan: 'Catatannya masih pendek. Tulis minimal 3 kalimat.',
    };
  }

  return {
    valid: true,
    words,
    sentences,
  };
}

/**
 * Normalisasi dan validasi parameter opsi (mapel, jenjang, mode).
 */
export function normalizeOptions({ mapel, jenjang, mode } = {}) {
  const cleanJenjang = ALLOWED_JENJANG.includes(jenjang) ? jenjang : 'SMP';
  const cleanMode = ALLOWED_MODES.includes(mode) ? mode : 'normal';
  const cleanMapel =
    typeof mapel === 'string' && mapel.trim()
      ? stripHtml(mapel).slice(0, 40)
      : 'Umum';

  return {
    mapel: cleanMapel || 'Umum',
    jenjang: cleanJenjang,
    mode: cleanMode,
  };
}

/**
 * Validasi dan sanitasi JSON hasil keluaran AI sesuai kontrak StudyBuddy.
 */
export function validateAndSanitizeStudyResult(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, reason: 'Payload bukan objek JSON.' };
  }

  // 1. Validasi ringkasan: 3 sampai 5 teks tidak kosong
  if (!Array.isArray(raw.ringkasan)) {
    return { valid: false, reason: 'ringkasan bukan array.' };
  }
  const ringkasan = raw.ringkasan
    .map((item) => stripHtml(typeof item === 'string' ? item : ''))
    .filter(Boolean);

  if (ringkasan.length < 3 || ringkasan.length > 5) {
    return {
      valid: false,
      reason: `Jumlah poin ringkasan tidak sesuai (${ringkasan.length}).`,
    };
  }

  // 2. Validasi kuis: soal non-kosong, 4 opsi unik, jawaban 0..3, alasan non-kosong
  if (!Array.isArray(raw.kuis) || raw.kuis.length < 3 || raw.kuis.length > 8) {
    return { valid: false, reason: 'Jumlah soal kuis tidak sesuai.' };
  }

  const kuis = [];
  for (const item of raw.kuis) {
    if (!item || typeof item !== 'object') {
      return { valid: false, reason: 'Item kuis tidak valid.' };
    }
    const tanya = stripHtml(typeof item.tanya === 'string' ? item.tanya : '');
    const alasan = stripHtml(typeof item.alasan === 'string' ? item.alasan : '');
    if (!tanya || !alasan) {
      return { valid: false, reason: 'Pertanyaan atau alasan kuis kosong.' };
    }

    if (!Array.isArray(item.opsi) || item.opsi.length !== 4) {
      return { valid: false, reason: 'Setiap soal kuis harus memiliki tepat 4 opsi.' };
    }
    const opsi = item.opsi.map((opt) => stripHtml(typeof opt === 'string' ? opt : ''));
    if (opsi.some((o) => !o)) {
      return { valid: false, reason: 'Ada opsi kuis yang kosong.' };
    }

    const uniqueOpsi = new Set(opsi.map((o) => o.toLowerCase()));
    if (uniqueOpsi.size !== 4) {
      return { valid: false, reason: 'Opsi jawaban kuis harus unik.' };
    }

    const jawaban = Number(item.jawaban);
    if (!Number.isInteger(jawaban) || jawaban < 0 || jawaban > 3) {
      return { valid: false, reason: 'Indeks jawaban benar harus 0 sampai 3.' };
    }

    kuis.push({ tanya, opsi, jawaban, alasan });
  }

  // 3. Validasi flashcard: minimal 4 kartu (target 6-8), depan dan belakang tidak kosong
  if (!Array.isArray(raw.flashcard) || raw.flashcard.length < 4 || raw.flashcard.length > 12) {
    return { valid: false, reason: 'Jumlah flashcard tidak sesuai.' };
  }

  const flashcard = [];
  for (const card of raw.flashcard) {
    if (!card || typeof card !== 'object') {
      return { valid: false, reason: 'Item flashcard tidak valid.' };
    }
    const depan = stripHtml(typeof card.depan === 'string' ? card.depan : '');
    const belakang = stripHtml(typeof card.belakang === 'string' ? card.belakang : '');
    if (!depan || !belakang) {
      return { valid: false, reason: 'Sisi depan atau belakang flashcard kosong.' };
    }
    flashcard.push({ depan, belakang });
  }

  return {
    valid: true,
    data: {
      ringkasan,
      kuis,
      flashcard,
    },
  };
}

/**
 * Buat judul otomatis singkat dari catatan atau mapel.
 */
export function generateTitleFromNote(catatan, mapel = 'Umum') {
  const clean = stripHtml(catatan || '');
  if (!clean) return `Catatan ${mapel}`;
  const firstSentence = clean.split(/[.!?\n]+/)[0]?.trim() || clean;
  const words = firstSentence.split(/\s+/).slice(0, 7).join(' ');
  const prefix = mapel && mapel !== 'Umum' ? `${mapel}: ` : '';
  const suffix = firstSentence.split(/\s+/).length > 7 ? '…' : '';
  return `${prefix}${words}${suffix}`.slice(0, 80);
}
