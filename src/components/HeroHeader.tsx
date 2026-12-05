import { Lock, Radar, ShieldAlert } from 'lucide-react';

export function HeroHeader() {
  return (
    <section
      id="top"
      className="border-b border-slate-200 bg-white pt-4 pb-4 sm:pt-8 sm:pb-6"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-[#0B1528] sm:text-[40px] sm:leading-[1.1] text-balance">
            Spot the manipulation. Stop the scam.
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
            Scams strike in the first 60 seconds — the <strong className="font-semibold text-[#0B1528]">Hook stage</strong> — using manufactured panic, fake authority, or lookalike links before you can think straight. Paste any suspicious message, call script, or URL below to uncover what is happening.
          </p>
        </div>

        <ul className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 sm:mt-4">
          <li className="inline-flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-500 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Private server-side screening</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <Radar className="h-4 w-4 text-slate-500 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Urgency, impersonation, and link checks</span>
          </li>
          <li className="hidden sm:inline-flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-slate-500 shrink-0" strokeWidth={1.6} aria-hidden="true" />
            <span>Plain-language guidance built for stressful moments</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
