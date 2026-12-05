import { BrainCircuit, Cpu, Link2, ShieldCheck } from 'lucide-react';

const LIFECYCLE_STAGES = [
  {
    stage: 'Stage 1 — The Hook',
    badge: 'ScamSathi intercepts here',
    isTarget: true,
    title: 'Fear, urgency, or curiosity makes first contact',
    detail:
      'A sudden SMS about a blocked bank account, a WhatsApp threat from "Cyber Cell", or a deceptive parcel link tries to trigger panic in under 60 seconds.',
  },
  {
    stage: 'Stage 2 — The Trap',
    badge: 'Escalation',
    isTarget: false,
    title: 'Isolation keeps you from verifying',
    detail:
      'Once hooked, scammers demand you stay on a live video call, avoid telling family, or install remote-support software like AnyDesk.',
  },
  {
    stage: 'Stage 3 — Extraction',
    badge: 'Damage',
    isTarget: false,
    title: 'Money, OTPs, or accounts are drained',
    detail:
      'By the time someone enters an OTP or transfers funds to a "safe RBI verification account", recovering money becomes far harder.',
  },
];

const ANALYSIS_LAYERS = [
  {
    icon: BrainCircuit,
    title: 'Psychological Trigger Detection',
    description:
      'Identifies artificial countdowns, government/law-enforcement impersonation scripts, secrecy orders, and windfall hooks directly inside pasted messages or call transcripts.',
  },
  {
    icon: Link2,
    title: 'Link & Domain Forensics',
    description:
      'Extracts full or bare URLs to catch high-abuse domain endings (.xyz, .top, .online), URL shorteners, IP links, and lookalike Indian bank or regulator domains.',
  },
  {
    icon: Cpu,
    title: 'Gemini AI Reasoning + Calm Action Routing',
    description:
      'Evaluates context via a secure server-side Google Gemini API endpoint—treating pasted text strictly as untrusted data—and translates evidence into plain-English next steps.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-200 bg-slate-50/70 py-14 sm:py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1528] sm:text-3xl">
            How ScamSathi stops scams at the Hook stage
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Most tools react after money leaves your account. ScamSathi breaks the spell during the opening contact — before panic takes over.
          </p>
        </div>

        {/* 3-Stage Scam Lifecycle */}
        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {LIFECYCLE_STAGES.map((item) => (
            <div
              key={item.stage}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                item.isTarget
                  ? 'border-blue-600 bg-[#0B1528] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-[#0B1528]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      item.isTarget ? 'text-blue-300' : 'text-slate-500'
                    }`}
                  >
                    {item.stage}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      item.isTarget
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.isTarget && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
                    {item.badge}
                  </span>
                </div>
                <h3
                  className={`mt-3 text-base font-bold leading-snug ${
                    item.isTarget ? 'text-white' : 'text-[#0B1528]'
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    item.isTarget ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 3-Layer Evaluation Breakdown */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
          {ANALYSIS_LAYERS.map((layer) => {
            const Icon = layer.icon;
            return (
              <div
                key={layer.title}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-100">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="max-w-3xl">
                  <h3 className="text-base font-bold text-[#0B1528]">
                    {layer.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {layer.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
