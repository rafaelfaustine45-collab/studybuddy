'use client';

import {
  parseChatBlocks,
  tokenizeInlineContent,
  tokenizeMathExpression,
} from '@/lib/chat-format';

function renderMathTokens(expr, keyPrefix) {
  const tokens = tokenizeMathExpression(expr);
  return tokens.map((tok, i) => {
    const key = `${keyPrefix}-${i}`;
    if (tok.type === 'sup') {
      return (
        <sup key={key} className="text-[0.72em] leading-none">
          {tok.value}
        </sup>
      );
    }
    if (tok.type === 'sub') {
      return (
        <sub key={key} className="text-[0.72em] leading-none">
          {tok.value}
        </sub>
      );
    }
    return <span key={key}>{tok.value}</span>;
  });
}

function renderInline(text, depth = 0) {
  const tokens = tokenizeInlineContent(text);

  return tokens.map((tok, idx) => {
    if (tok.type === 'bold') {
      return (
        <strong key={idx} className="font-bold text-[var(--ink-primary)]">
          {depth < 2 ? renderInline(tok.value, depth + 1) : tok.value}
        </strong>
      );
    }
    if (tok.type === 'code') {
      return (
        <code
          key={idx}
          className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--accent-ink)]"
        >
          {tok.value}
        </code>
      );
    }
    if (tok.type === 'math') {
      return (
        <span
          key={idx}
          className="inline-block rounded-md bg-[var(--accent-soft)]/55 px-1.5 py-0.5 font-mono text-[0.92em] font-medium text-[var(--ink-primary)]"
        >
          {renderMathTokens(tok.value, `m-${depth}-${idx}`)}
        </span>
      );
    }
    if (tok.type === 'italic') {
      return (
        <em key={idx} className="italic">
          {depth < 2 ? renderInline(tok.value, depth + 1) : tok.value}
        </em>
      );
    }
    return <span key={idx}>{tok.value}</span>;
  });
}

/**
 * Render balasan Markdown AI sebagai elemen React murni
 * (mendukung blok kode, rumus matematika, tabel, blockquote, heading, dan daftar).
 */
export default function ChatMessageContent({ text, compact = false }) {
  const blocks = parseChatBlocks(text);

  return (
    <div
      className={
        compact
          ? 'space-y-2 text-xs leading-relaxed text-[var(--ink-primary)] sm:text-[13px]'
          : 'space-y-2.5 text-sm leading-relaxed text-[var(--ink-primary)]'
      }
    >
      {blocks.map((block, bIdx) => {
        if (block.type === 'codeblock') {
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-[var(--border-paper)] bg-[var(--bg-desk)] p-3 font-mono text-xs text-[var(--ink-primary)]"
            >
              <code>{block.content}</code>
            </pre>
          );
        }

        if (block.type === 'mathblock') {
          return (
            <div
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-center font-mono text-sm font-medium text-[var(--ink-primary)]"
            >
              {renderMathTokens(block.content, `mb-${bIdx}`)}
            </div>
          );
        }

        if (block.type === 'table') {
          return (
            <div
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)]"
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-[var(--border-paper)] bg-[var(--bg-paper-alt)]">
                  <tr>
                    {block.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-3 py-2 font-heading font-bold text-[var(--ink-primary)]"
                      >
                        {renderInline(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-paper)]/70">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[var(--bg-paper-alt)]/60">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3 py-2 align-top text-[var(--ink-secondary)]"
                        >
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'hr') {
          return <hr key={bIdx} className="border-[var(--border-paper)]" />;
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={bIdx}
              className="space-y-1 border-l-2 border-[var(--accent)] pl-3 text-[var(--ink-secondary)] italic"
            >
              {block.lines.map((line, lIdx) => (
                <p key={lIdx}>{renderInline(line)}</p>
              ))}
            </blockquote>
          );
        }

        if (block.type === 'heading') {
          return (
            <p
              key={bIdx}
              className="pt-1 font-heading text-sm font-bold text-[var(--ink-primary)]"
            >
              {renderInline(block.content)}
            </p>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="list-disc space-y-1 pl-5">
              {block.items.map((item, iIdx) => (
                <li key={iIdx}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={bIdx} className="list-decimal space-y-1 pl-5">
              {block.items.map((item, iIdx) => (
                <li key={iIdx}>{renderInline(item)}</li>
              ))}
            </ol>
          );
        }

        return <p key={bIdx}>{renderInline(block.content)}</p>;
      })}
    </div>
  );
}
