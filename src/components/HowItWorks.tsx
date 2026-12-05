const KILL_CHAIN = [
  {
    step: '01',
    timing: '0–60 seconds',
    title: 'The Hook',
    active: true,
    detail:
      'A sudden SMS, WhatsApp threat, or link triggers fear, urgency, or curiosity before you think.',
  },
  {
    step: '02',
    timing: 'Minutes later',
    title: 'The Trap',
    active: false,
    detail:
      'Scammers forbid hanging up, isolate you on video calls, or ask you to install screen-sharing apps.',
  },
  {
    step: '03',
    timing: 'Final step',
    title: 'Extraction',
    active: false,
    detail:
      'OTPs, bank credentials, or "safe account" transfers leave your account in seconds.',
  },
];

const EVALUATION_PILLARS = [
  {
    metric: '10 vectors',
    title: 'Psychological hook parsing',
    detail:
      'Inspects authority impersonation, countdown threats, secrecy orders, unrealistic job or investment lures, and OTP traps in plain English.',
  },
  {
    metric: 'URL anatomy',
    title: 'Domain & link forensics',
    detail:
      'Extracts explicit and bare links to spot high-abuse endings (.xyz, .top, .online), URL shorteners, and impersonated Indian bank or government brands.',
  },
  {
    metric: 'Zero storage',
    title: 'Private AI screening + local fallback',
    detail:
      'Submitted messages are wrapped strictly as untrusted data for server-side Gemini screening and never stored or exposed in client code.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-900/10 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#0B1528] sm:text-[28px]">
            Why ScamSathi intervenes at the Hook stage
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Most security tools react after funds move. Stopping the manipulation during the opening contact keeps you out of panic.
          </p>
        </div>

        {/* Kill-Chain Ledger */}
        <div className="mt-8 grid grid-cols-1 divide-y divide-slate-900/10 rounded-xl border border-slate-900/10 bg-[#f5f7fa] md:grid-cols-3 md:divide-x md:divide-y-0">
          {KILL_CHAIN.map((item) => (
            <div
              key={item.step}
              className={`p-5 sm:p-6 ${
                item.active ? 'bg-[#0B1528] text-white md:rounded-l-xl' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className={item.active ? 'text-blue-300' : 'text-slate-500'}>
                  {item.step} · {item.timing}
                </span>
                {item.active && (
                  <span className="rounded bg-blue-700 px-2 py-0.5 font-sans text-xs font-medium text-white">
                    Intervenes here
                  </span>
                )}
              </div>
              <h3
                className={`mt-3 text-base font-semibold ${
                  item.active ? 'text-white' : 'text-[#0B1528]'
                }`}
              >
                {item.title}
              </h3>
              <p
                className={`mt-1.5 text-sm leading-relaxed ${
                  item.active ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Hairline Architectural Pillars */}
        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-slate-900/10 pt-8 md:grid-cols-3">
          {EVALUATION_PILLARS.map((pillar) => (
            <div key={pillar.title}>
              <p className="font-mono text-xs font-medium text-blue-700">
                {pillar.metric}
              </p>
              <h3 className="mt-1.5 text-base font-semibold text-[#0B1528]">
                {pillar.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
