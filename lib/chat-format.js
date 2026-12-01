/**
 * Helper murni (tanpa JSX/HTML mentah) untuk mem-parsing pesan chat Markdown:
 * mendukung blok kode, blok rumus ($$ / \[), tabel Markdown, blockquote,
 * heading, daftar berurut/tak berurut, serta rumus matematika inline ($ / \().
 */

const LATEX_SYMBOLS = [
  ['\\Rightarrow', '⇒'],
  ['\\rightarrow', '→'],
  ['\\leftarrow', '←'],
  ['\\approx', '≈'],
  ['\\times', '×'],
  ['\\cdot', '·'],
  ['\\div', '÷'],
  ['\\leq', '≤'],
  ['\\geq', '≥'],
  ['\\neq', '≠'],
  ['\\infty', '∞'],
  ['\\Delta', 'Δ'],
  ['\\Sigma', 'Σ'],
  ['\\alpha', 'α'],
  ['\\beta', 'β'],
  ['\\gamma', 'γ'],
  ['\\theta', 'θ'],
  ['\\circ', '°'],
  ['\\pm', '±'],
  ['\\pi', 'π'],
  ['\\le', '≤'],
  ['\\ge', '≥'],
  ['\\ne', '≠'],
  ['\\to', '→'],
  ['\\left', ''],
  ['\\right', ''],
];

function isTableSeparatorLine(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell));
}

function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

/**
 * Mengganti konstruksi \frac{a}{b}, \sqrt{x}, \text{...}, serta simbol LaTeX umum
 * menjadi teks matematika bersih tanpa backslash.
 */
export function normalizeMathText(expr) {
  let out = String(expr || '').trim();

  // Urai konstruksi bersarang bertahap (\text, \sqrt, dan \frac bersama-sama)
  for (let pass = 0; pass < 5; pass += 1) {
    const before = out;
    out = out.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1');
    out = out.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    out = out.replace(
      /\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
      (_m, num, den) => {
        const isSimple = (s) => /^(?:[a-zA-Z]|\d+(?:[.,]\d+)?)$/.test(s);
        const cleanNum = isSimple(num.trim()) ? num.trim() : `(${num.trim()})`;
        const cleanDen = isSimple(den.trim()) ? den.trim() : `(${den.trim()})`;
        return `${cleanNum}/${cleanDen}`;
      }
    );
    if (out === before) break;
  }

  for (const [cmd, symbol] of LATEX_SYMBOLS) {
    out = out.split(cmd).join(symbol);
  }

  out = out.replace(/\\([{}_])/g, '$1');
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Mengubah ekspresi matematika menjadi token aman untuk dirender dengan <sup> dan <sub>.
 */
export function tokenizeMathExpression(expr) {
  const clean = normalizeMathText(expr);
  if (!clean) return [];

  const tokens = [];
  let buffer = '';
  let i = 0;

  function flushBuffer() {
    if (buffer) {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  }

  while (i < clean.length) {
    const ch = clean[i];
    if ((ch === '^' || ch === '_') && i + 1 < clean.length) {
      const kind = ch === '^' ? 'sup' : 'sub';
      if (clean[i + 1] === '{') {
        const closeIdx = clean.indexOf('}', i + 2);
        if (closeIdx !== -1) {
          flushBuffer();
          tokens.push({ type: kind, value: clean.slice(i + 2, closeIdx) });
          i = closeIdx + 1;
          continue;
        }
      } else {
        const match = clean.slice(i + 1).match(/^(-?[0-9]|[a-zA-Z°])/);
        if (match) {
          flushBuffer();
          tokens.push({ type: kind, value: match[1] });
          i += 1 + match[1].length;
          continue;
        }
      }
    }
    buffer += ch;
    i += 1;
  }
  flushBuffer();
  return tokens;
}

/**
 * Memecah teks inline menjadi token bold, italic, code, math, dan plain text.
 * Menghindari false positive untuk angka harga seperti $10.
 */
export function tokenizeInlineContent(text) {
  const input = String(text || '');
  const tokenRegex =
    /(\*\*[^*\n]+\*\*|`[^`\n]+`|\\\([^)\n]+\\\)|\$(?!\s)[^$\n]+?(?<!\s)\$|\*[^*\n]+\*)/g;
  const parts = input.split(tokenRegex);
  const result = [];

  for (const part of parts) {
    if (!part) continue;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      result.push({ type: 'bold', value: part.slice(2, -2) });
    } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      result.push({ type: 'code', value: part.slice(1, -1) });
    } else if (part.startsWith('\\(') && part.endsWith('\\)') && part.length > 4) {
      result.push({ type: 'math', value: part.slice(2, -2) });
    } else if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const inner = part.slice(1, -1).trim();
      // Lindungi pola harga seperti "$10 dan $20" (angka diikuti spasi + kata non-matematika)
      const looksLikeCurrencySpan =
        /^\d+(?:[.,]\d+)?\s+[a-zA-Z]/.test(inner) && !/[=+\-*/^_\\<>×÷±]/.test(inner);
      if (looksLikeCurrencySpan) {
        result.push({ type: 'text', value: part });
      } else {
        result.push({ type: 'math', value: inner });
      }
    } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      result.push({ type: 'italic', value: part.slice(1, -1) });
    } else {
      result.push({ type: 'text', value: part });
    }
  }

  return result;
}

/**
 * Mem-parsing isi pesan Markdown menjadi blok terstruktur untuk dirender React.
 */
export function parseChatBlocks(rawText) {
  const raw = String(rawText || '');
  const segments = raw.split(/(```[\s\S]*?```)/g);
  const output = [];

  for (const segment of segments) {
    if (!segment) continue;

    if (segment.startsWith('```') && segment.endsWith('```') && segment.length >= 6) {
      const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\r?\n/, '');
      output.push({ type: 'codeblock', content: inner.trim() });
      continue;
    }

    const lines = segment.split(/\r?\n/);
    let listBuffer = null;
    let quoteBuffer = null;

    function flushList() {
      if (!listBuffer) return;
      output.push(listBuffer);
      listBuffer = null;
    }

    function flushQuote() {
      if (!quoteBuffer) return;
      output.push(quoteBuffer);
      quoteBuffer = null;
    }

    for (let i = 0; i < lines.length; i += 1) {
      const trimmed = lines[i].trim();

      if (!trimmed) {
        flushList();
        flushQuote();
        continue;
      }

      // Blok rumus satu baris atau multi-baris $$...$$ atau \[...\]
      if (trimmed.startsWith('$$') || trimmed.startsWith('\\[')) {
        flushList();
        flushQuote();
        const closeToken = trimmed.startsWith('$$') ? '$$' : '\\]';
        const openLen = 2;
        if (trimmed.length > openLen * 2 && trimmed.endsWith(closeToken)) {
          output.push({
            type: 'mathblock',
            content: trimmed.slice(openLen, -closeToken.length).trim(),
          });
          continue;
        }
        const collected = [trimmed.slice(openLen)];
        let closed = false;
        while (i + 1 < lines.length) {
          i += 1;
          const nextTrim = lines[i].trim();
          if (nextTrim.endsWith(closeToken)) {
            collected.push(nextTrim.slice(0, -closeToken.length));
            closed = true;
            break;
          }
          collected.push(nextTrim);
        }
        if (closed) {
          output.push({ type: 'mathblock', content: collected.join(' ').trim() });
          continue;
        }
      }

      // Tabel Markdown: baris header berisi | diikuti baris pemisah | --- |
      if (
        trimmed.includes('|') &&
        i + 1 < lines.length &&
        isTableSeparatorLine(lines[i + 1])
      ) {
        flushList();
        flushQuote();
        const headers = splitTableRow(trimmed);
        i += 1; // Lewati baris pemisah ---
        const rows = [];
        while (i + 1 < lines.length) {
          const candidate = lines[i + 1].trim();
          if (!candidate || !candidate.includes('|')) break;
          i += 1;
          const rawCells = splitTableRow(candidate);
          const normalizedRow = headers.map((_h, colIdx) => rawCells[colIdx] || '');
          rows.push(normalizedRow);
        }
        output.push({ type: 'table', headers, rows });
        continue;
      }

      if (/^([-*_])\1{2,}$/.test(trimmed)) {
        flushList();
        flushQuote();
        output.push({ type: 'hr' });
        continue;
      }

      const quoteMatch = trimmed.match(/^>\s?(.*)$/);
      if (quoteMatch) {
        flushList();
        if (!quoteBuffer) {
          quoteBuffer = { type: 'blockquote', lines: [] };
        }
        quoteBuffer.lines.push(quoteMatch[1]);
        continue;
      }
      flushQuote();

      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        flushList();
        output.push({
          type: 'heading',
          level: headingMatch[1].length,
          content: headingMatch[2],
        });
        continue;
      }

      const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (!listBuffer || listBuffer.type !== 'ul') {
          flushList();
          listBuffer = { type: 'ul', items: [] };
        }
        listBuffer.items.push(ulMatch[1]);
        continue;
      }

      const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
      if (olMatch) {
        if (!listBuffer || listBuffer.type !== 'ol') {
          flushList();
          listBuffer = { type: 'ol', items: [] };
        }
        listBuffer.items.push(olMatch[1]);
        continue;
      }

      flushList();
      output.push({ type: 'p', content: trimmed });
    }

    flushList();
    flushQuote();
  }

  return output;
}
