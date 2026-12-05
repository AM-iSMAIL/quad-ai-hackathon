import { useState } from 'react';
import type { EvidenceSpan, TacticCategory } from '../types/scam';

interface AnnotatedMessageProps {
  text: string;
  spans: EvidenceSpan[];
}

const SPAN_STYLES: Record<
  TacticCategory,
  { badge: string; mark: string; activeMark: string; categoryName: string }
> = {
  urgency: {
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    mark: 'bg-amber-100/90 text-amber-950 border-b-2 border-amber-500 hover:bg-amber-200/80',
    activeMark: 'bg-amber-200 text-amber-950 border-b-2 border-amber-700 ring-2 ring-amber-400/50',
    categoryName: 'Urgency',
  },
  authority: {
    badge: 'bg-rose-100 text-rose-900 border-rose-300',
    mark: 'bg-rose-100/90 text-rose-950 border-b-2 border-rose-500 hover:bg-rose-200/80',
    activeMark: 'bg-rose-200 text-rose-950 border-b-2 border-rose-700 ring-2 ring-rose-400/50',
    categoryName: 'Authority Fear',
  },
  isolation: {
    badge: 'bg-red-100 text-red-900 border-red-300',
    mark: 'bg-red-100/90 text-red-950 border-b-2 border-red-600 hover:bg-red-200/80',
    activeMark: 'bg-red-200 text-red-950 border-b-2 border-red-800 ring-2 ring-red-400/50',
    categoryName: 'Isolation',
  },
  financial_bait: {
    badge: 'bg-blue-100 text-blue-900 border-blue-300',
    mark: 'bg-blue-100/90 text-blue-950 border-b-2 border-blue-500 hover:bg-blue-200/80',
    activeMark: 'bg-blue-200 text-blue-950 border-b-2 border-blue-700 ring-2 ring-blue-400/50',
    categoryName: 'Financial Bait',
  },
  credential_trap: {
    badge: 'bg-rose-100 text-rose-900 border-rose-300',
    mark: 'bg-rose-100/90 text-rose-950 border-b-2 border-rose-600 hover:bg-rose-200/80',
    activeMark: 'bg-rose-200 text-rose-950 border-b-2 border-rose-800 ring-2 ring-rose-400/50',
    categoryName: 'Credential Trap',
  },
  link_deception: {
    badge: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    mark: 'bg-indigo-100/90 text-indigo-950 border-b-2 border-indigo-600 hover:bg-indigo-200/80',
    activeMark: 'bg-indigo-200 text-indigo-950 border-b-2 border-indigo-800 ring-2 ring-indigo-400/50',
    categoryName: 'Link Trap',
  },
};

export function AnnotatedMessage({ text, spans }: AnnotatedMessageProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    spans.length > 0 ? 0 : null,
  );

  if (spans.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 break-words">
        {text}
      </div>
    );
  }

  const segments: Array<
    | { kind: 'plain'; text: string; key: string }
    | { kind: 'span'; span: EvidenceSpan; spanIdx: number; key: string }
  > = [];

  let cursor = 0;
  spans.forEach((span, idx) => {
    if (span.start > cursor) {
      segments.push({
        kind: 'plain',
        text: text.slice(cursor, span.start),
        key: `plain-${cursor}`,
      });
    }
    segments.push({
      kind: 'span',
      span,
      spanIdx: idx,
      key: `span-${span.start}-${idx}`,
    });
    cursor = span.end;
  });

  if (cursor < text.length) {
    segments.push({
      kind: 'plain',
      text: text.slice(cursor),
      key: `plain-${cursor}-end`,
    });
  }

  const activeSpan = selectedIndex !== null ? spans[selectedIndex] : undefined;

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-[14px] leading-7 text-slate-800 break-words">
        {segments.map((seg) => {
          if (seg.kind === 'plain') {
            return <span key={seg.key}>{seg.text}</span>;
          }
          const style = SPAN_STYLES[seg.span.category];
          const isSelected = selectedIndex === seg.spanIdx;
          return (
            <button
              key={seg.key}
              type="button"
              onClick={() => setSelectedIndex(seg.spanIdx)}
              aria-pressed={isSelected}
              className={`mx-0.5 inline rounded px-1 py-0.5 text-left font-medium transition-colors duration-150 cursor-pointer ${
                isSelected ? style.activeMark : style.mark
              }`}
            >
              {seg.span.text}
            </button>
          );
        })}
      </div>

      {activeSpan && (
        <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                SPAN_STYLES[activeSpan.category].badge
              }`}
            >
              {SPAN_STYLES[activeSpan.category].categoryName}
            </span>
            <span className="font-semibold text-[#0B1528]">{activeSpan.label}</span>
          </div>
          <p className="font-mono text-[11px] text-slate-600 break-words">
            Flagged phrase: &ldquo;{activeSpan.text}&rdquo;
          </p>
          <p className="text-[13px] leading-relaxed text-slate-700">
            <strong className="font-semibold text-[#0B1528]">Why this phrase is dangerous: </strong>
            {activeSpan.explanation}
          </p>
        </div>
      )}

      {spans.length > 1 && (
        <details className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
          <summary className="cursor-pointer font-semibold text-[#0B1528]">
            View all {spans.length} flagged phrases &amp; explanations
          </summary>
          <ul className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
            {spans.map((span, idx) => (
              <li key={`${span.start}-${idx}`} className="leading-relaxed text-slate-700">
                <span className="font-semibold text-[#0B1528]">&ldquo;{span.text}&rdquo;</span>
                {' — '}
                {span.explanation}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
