export function HeroHeader() {
  return (
    <section id="top" className="pt-5 pb-4 sm:pt-8 sm:pb-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h1 className="text-[28px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#0B1528] sm:text-[36px] sm:leading-[1.1] text-balance">
              Spot the manipulation. Stop the scam.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:mt-2.5 sm:text-base">
              Scams win in the first 60 seconds—the <span className="font-medium text-[#0B1528]">Hook stage</span>—using false urgency, fake authority, or lookalike links before you pause to check. Paste any suspicious contact below to inspect what is happening.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 lg:pb-1">
            <span>No messages stored</span>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span>60-second hook screening</span>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span>India 1930 ready</span>
          </div>
        </div>
      </div>
    </section>
  );
}
