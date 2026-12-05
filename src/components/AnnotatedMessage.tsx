import { useState } from 'react';
import type { EvidenceSpan, TacticCategory } from '../types/scam';

interface AnnotatedMessageProps {
  text: string;
  spans: EvidenceSpan[];
}

const SPAN_STYLES: Record<
  TacticCategory,
  { dot: string; mark: string; activeMark: string; categoryName: string }
> = {
  urgency: {
    dot: 'bg-amber-600',
    mark: 'bg-amber-100/75 text-[#0B1528] underline decoration-amber-600 decoration-2 underline-offset-4 hover:bg-amber-100',
    activeMark: 'bg-amber-200/85 text-[#0B1528] underline decoration-amber-800 decoration-2 underline-offset-4',
    categoryName: 'Urgency',
  },
  authority: {
    dot: 'bg-rose-600',
    mark: 'bg-rose-100/75 text-[#0B1528] underline decoration-rose-600 decoration-2 underline-offset-4 hover:bg-rose-100',
    activeMark: 'bg-rose-200/85 text-[#0B1528] underline decoration-rose-800 decoration-2 underline-offset-4',
    categoryName: 'Authority pressure',
  },
  isolation: {
    dot: 'bg-red-700',
    mark: 'bg-red-100/75 text-[#0B1528] underline decoration-red-700 decoration-2 underline-offset-4 hover:bg-red-100',
    activeMark: 'bg-red-200/85 text-[#0B1528] underline decoration-red-900 decoration-2 underline-offset-4',
    categoryName: 'Isolation',
  },
  financial_bait: {
    dot: 'bg-blue-700',
    mark: 'bg-blue-100/75 text-[#0B1528] underline decoration-blue-700 decoration-2 underline-offset-4 hover:bg-blue-100',
    activeMark: 'bg-blue-200/85 text-[#0B1528] underline decoration-blue-900 decoration-2 underline-offset-4',
    categoryName: 'Financial bait',
  },
  credential_trap: {
    dot: 'bg-rose-700',
    mark: 'bg-rose-100/75 text-[#0B1528] underline decoration-rose-700 decoration-2 underline-offset-4 hover:bg-rose-100',
    activeMark: 'bg-rose-200/85 text-[#0B1528] underline decoration-rose-900 decoration-2 underline-offset-4',
    categoryName: 'Credential trap',
  },
  link_deception: {
    dot: 'bg-blue-700',
    mark: 'bg-blue-100/75 text-[#0B1528] underline decoration-blue-700 decoration-2 underline-offset-4 hover:bg-blue-100',
    activeMark: 'bg-blue-200/85 text-[#0B1528] underline decoration-blue-900 decoration-2 underline-offset-4',
    categoryName: 'Deceptive link',
  },
};

export function AnnotatedMessage({ text, spans }: AnnotatedMessageProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    spans.length > 0 ? 0 : null,
  );

  if (spans.length === 0) {
    return (
      <div className="rounded-lg border border-slate-900/10 bg-[#f5f7fa] p-4 text-sm leading-relaxed text-slate-700 break-words">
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
    <div className="space-y-2.5">
      <div className="rounded-lg border border-slate-900/10 bg-[#f5f7fa] p-4 text-sm leading-7 text-[#0B1528] break-words">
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
              className={`mx-0.5 inline px-1 py-0.5 text-left font-medium transition-colors duration-150 cursor-pointer ${
                isSelected ? style.activeMark : style.mark
              }`}
            >
              {seg.span.text}
            </button>
          );
        })}
      </div>

      {activeSpan && (
        <div className="rounded-lg border border-slate-900/10 bg-white px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0B1528]">
              <span className={`h-2 w-2 rounded-full ${SPAN_STYLES[activeSpan.category].dot}`} />
              {SPAN_STYLES[activeSpan.category].categoryName}
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-600">{activeSpan.label}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
            <span className="font-medium text-[#0B1528]">Why this phrase is dangerous: </span>
            {activeSpan.explanation}
          </p>
        </div>
      )}

      {spans.length > 1 && (
        <details className="rounded-lg border border-slate-900/10 bg-white px-4 py-2.5 text-xs">
          <summary className="cursor-pointer font-medium text-[#0B1528]">
            View all {spans.length} flagged phrases
          </summary>
          <ul className="mt-2.5 space-y-2 border-t border-slate-900/8 pt-2.5">
            {spans.map((span, idx) => (
              <li key={`${span.start}-${idx}`} className="leading-relaxed text-slate-700">
                <span className="font-medium text-[#0B1528]">&ldquo;{span.text}&rdquo;</span>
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
