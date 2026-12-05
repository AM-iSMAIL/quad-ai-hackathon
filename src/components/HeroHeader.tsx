import { Lock, Radar, ShieldAlert } from 'lucide-react';

export function HeroHeader() {
  return (
    <section
      id="top"
      className="border-b border-slate-200/80 bg-gradient-to-b from-slate-50/75 via-white to-white pt-4 pb-4 sm:pt-9 sm:pb-7"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-[1.65rem] leading-[1.14] font-bold tracking-[-0.03em] text-[#0B1528] sm:text-[2.5rem] sm:leading-[1.12] text-balance">
            Spot the manipulation. Stop the scam.
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-slate-600 sm:mt-3 sm:text-[16.5px]">
            Scams strike in the first 60 seconds — the <strong className="font-semibold text-[#0B1528]">Hook stage</strong> — using manufactured panic, fake authority, or lookalike links before you can think straight. Paste any suspicious message, call script, or URL below to uncover what is really happening.
          </p>
        </div>

        <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] font-medium text-slate-600 sm:mt-5 sm:gap-x-6 sm:gap-y-2 sm:text-[13px]">
          <li className="inline-flex items-center gap-1.5 sm:gap-2">
            <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-700 shrink-0" aria-hidden="true" />
            <span>Private server-side AI screening</span>
          </li>
          <li className="inline-flex items-center gap-1.5 sm:gap-2">
            <Radar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-700 shrink-0" aria-hidden="true" />
            <span>Urgency, impersonation &amp; link checks</span>
          </li>
          <li className="hidden sm:inline-flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
            <span>Plain-language guidance built for stressful moments</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
